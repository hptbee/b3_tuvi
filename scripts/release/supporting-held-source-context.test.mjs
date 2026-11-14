// Synthetic cache fixtures only. No source/provenance claim or canonical review is created.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../../backend/src/app.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {readSupportingInputs} from '../../backend/scripts/buildStarRelease.mjs';
import {requiresFullOriginalContext,withCompleteSourceContext,writeBundle,collectLocators} from './prepare-ai-review.mjs';
function fixture(t) {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'b3-held-section-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const text='Fixture heading\n- Gặp 😀 Âm\nở cùng cung.\n- Adverse fixture.',clause='Gặp 😀 Âm\nở cùng cung.',digest=sha256Hex(text);
 const directory=path.join(root,'.b3/ai-review/source-context');fs.mkdirSync(directory,{recursive:true});const file=path.join(directory,digest+'.txt');fs.writeFileSync(file,text);
 const original={pdfUrl:'https://example.invalid/synthetic',pdfSha256:'1'.repeat(64),pdfPage1Based:4,section:'fixture',sectionLfSha256:digest,
  extractor:'pypdf 6.10.0; SYNTHETIC TEST ONLY',requirement:'FULL_ORIGINAL_PDF_SECTION_REQUIRED_FOR_EDITORIAL_REVIEW; fixture',
  clauseIndex:1,clauseLfSha256:sha256Hex(clause),anchorCodepointOffset:6};
 const citation={source:'FIXTURE',sourceDefinition:{sourceId:'synthetic',editionId:'synthetic-edition',witnessKind:'bounded_original_pdf_anchor_capture',originalContext:original},lines:[{line:1,text:'Âm'}],lfSha256Matches:true};
 const bundle={libraryId:'supporting-stars-v1',contentDigest:'SYNTHETIC_NOT_A_REGISTERED_DIGEST',reviewInputReadiness:'BLOCKED_FULL_ORIGINAL_CONTEXT',currentEvaluation:{checks:{aiVerification:false},reasons:['AI_NO_DECISION']},citations:[citation]};
 return {root,text,file,directory,original,bundle};
}
test('actual Tai and Giai source definitions require full review input without a record-level flag',t=>{
 const packet=JSON.parse(readSupportingInputs().packet),f=fixture(t);
 for(const id of ['thien_tai','giai_than']){
  const r=packet.records.find(r=>r.starId===id);assert.notEqual(r.sourceEvidence?.fullOriginalReviewRequired,true);
  const citations=collectLocators(r).map(({locator})=>({sourceDefinition:packet.sourceFiles[locator.source]}));
  assert.equal(requiresFullOriginalContext(r,citations),true);
  assert.throws(()=>writeBundle(f.root,'supporting',id,{...f.bundle,starId:id}),/Full original source context/);
 }
 assert.equal(requiresFullOriginalContext({},[{sourceDefinition:{originalContext:{requirement:'OTHER'}}}]),false);
});
test('pypdf sections verify exact clause and codepoint anchor without invented parser coordinates',t=>{
 const f=fixture(t),out=withCompleteSourceContext(f.bundle,{root:f.root});
 assert.equal(out.reviewInputReadiness,'COMPLETE_PARSED_SOURCE_CONTEXT');assert.equal(out.contentDigest,f.bundle.contentDigest);assert.deepEqual(out.currentEvaluation,f.bundle.currentEvaluation);
 assert.deepEqual(out.sourceContexts[0].sectionLines,f.text.split('\n').map((text,i)=>({sectionLine:i+1,text})));
 assert.equal(Object.hasOwn(out.sourceContexts[0],'parserLinesInclusive'),false);assert.equal(Object.hasOwn(out.sourceContexts[0],'lines'),false);
 assert.equal(out.sourceContexts[0].verification,'SECTION_TEXT_HASH_ONLY_NOT_AUTHENTICATION');assert.equal(f.bundle.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
 assert.equal(out.citations[0].sourceContextSha256,sha256Hex(f.text));
});
test('pypdf completion rejects missing, changed, oversized, symlinked and hardlinked source input',t=>{
 for(const kind of ['missing','changed','oversized','directory','symlink','hardlink','ancestor']){
  const f=fixture(t);fs.unlinkSync(f.file);
  if(kind==='changed')fs.writeFileSync(f.file,'changed');if(kind==='oversized')fs.writeFileSync(f.file,'x'.repeat(65537));if(kind==='directory')fs.mkdirSync(f.file);
  if(kind==='symlink'||kind==='hardlink'){const other=path.join(f.root,'other');
   // Windows junctions exercise reparse-point refusal without administrator file-symlink privilege.
   if(kind==='symlink'&&process.platform==='win32'){fs.mkdirSync(other);fs.symlinkSync(other,f.file,'junction');}
   else{fs.writeFileSync(other,f.text);if(kind==='symlink')fs.symlinkSync(other,f.file,'file');else fs.linkSync(other,f.file);}}
  if(kind==='ancestor'){fs.rmdirSync(f.directory);const other=path.join(f.root,'outside');fs.mkdirSync(other);fs.writeFileSync(path.join(other,path.basename(f.file)),f.text);fs.symlinkSync(other,f.directory,process.platform==='win32'?'junction':'dir');}
  assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),/SOURCE_CONTEXT_(UNAVAILABLE|HASH)|unsafe review output directory/,kind);
 }
});
test('pypdf section, clause, anchor and declared extraction identity cannot be substituted',t=>{
 const changes=[['sectionLfSha256','../escape','IDENTITY'],['pdfSha256','not-a-hash','IDENTITY'],['pdfPage1Based',0,'IDENTITY'],['extractor','other parser','IDENTITY'],
  ['clauseIndex',-1,'CLAUSE'],['clauseIndex',99,'CLAUSE'],['clauseLfSha256','0'.repeat(64),'CLAUSE'],['anchorCodepointOffset',5,'ANCHOR'],['anchorCodepointOffset',999,'ANCHOR']];
 for(const[key,value,reason]of changes){const f=fixture(t);f.original[key]=value;assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),new RegExp('SOURCE_CONTEXT_'+reason),key);}
 const f=fixture(t);f.bundle.citations[0].lines[0].text='wrong';assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),/SOURCE_CONTEXT_ANCHOR/);
 const g=fixture(t);delete g.original.sectionLfSha256;assert.throws(()=>withCompleteSourceContext(g.bundle,{root:g.root}),/SOURCE_CONTEXT_IDENTITY/);
 const h=fixture(t);h.original.parsedSectionLfSha256=h.original.sectionLfSha256;assert.throws(()=>withCompleteSourceContext(h.bundle,{root:h.root}),/SOURCE_CONTEXT_IDENTITY/);
});
test('deduplicated section hashes still reject contradictory URL, source, edition, extraction and page identity',t=>{
 for(const key of ['pdfUrl','pdfSha256','section','pdfPage1Based','extractor','sourceId','editionId']){
  const f=fixture(t),extra=structuredClone(f.bundle.citations[0]);
  if(['sourceId','editionId'].includes(key))extra.sourceDefinition[key]='different';else extra.sourceDefinition.originalContext[key]=key==='pdfPage1Based'?5:key==='pdfSha256'?'2'.repeat(64):key==='extractor'?'pypdf 6.10.0; different':key==='pdfUrl'?'https://example.invalid/different':'different';
  f.bundle.citations.push(extra);assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),/SOURCE_CONTEXT_IDENTITY/,key);
 }
});

test('actual public HTTP cannot reveal completed Tai/Giai inputs or honor source-completion query flags',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const served=JSON.parse(fs.readFileSync(new URL('../../backend/src/knowledge/stars/supporting-star-release.v1.json',import.meta.url),'utf8'));
 for(const id of ['thien_tai','giai_than']){
  const response=await fetch(`${base}/api/supporting-stars/${id}?completeSourceContext=1&includeDraft=1`),body=await response.json();
  const plain=await (await fetch(`${base}/api/supporting-stars/${id}`)).json();
  // Source-completion flags change nothing: the body is exactly the committed artifact item's public view.
  const item=served.stars.find(s=>s.starId===id);
  assert.equal(response.status,200);assert.deepEqual(body,plain);assert.equal(body.publication.state,item.publication);
  if(item.publication==='released'){assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});}
  else assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
  assert.doesNotMatch(JSON.stringify(body),/sourceContext|sectionLines|COMPLETE_PARSED_SOURCE_CONTEXT|BLOCKED_FULL_ORIGINAL_CONTEXT|originalContext|pdfSha256|sectionLfSha256|contentDigest|reportPath|\.b3\//);
 }
 for(const suffix of ['supporting/thien_tai.json','supporting/giai_than.json','source-context/'+ '0'.repeat(64)+'.txt'])assert.equal((await fetch(base+'/.b3/ai-review/'+suffix)).status,404);
});
