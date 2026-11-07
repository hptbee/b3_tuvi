import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sha256Hex} from '../src/knowledge/stars/starContent.js';
import {withCompleteSourceContext,runPrepare,buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {createApp} from '../src/app.js';
function fixture(t) {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'b3-source-context-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const text='Synthetic header\nMệnh Âm fixture\nSynthetic tail',clause='Mệnh Âm fixture\nSynthetic tail',digest=sha256Hex(text),directory=path.join(root,'.b3/ai-review/source-context');
 fs.mkdirSync(directory,{recursive:true});const file=path.join(directory,digest+'.txt');fs.writeFileSync(file,text,{mode:0o600});
 const original={url:'https://example.invalid/synthetic-only',section:'fixture',pdfPage1Based:1,parserLinesInclusive:[10,12],parsedSectionLfSha256:digest,clauseParserLinesInclusive:[11,12],parsedClauseLfSha256:sha256Hex(clause),anchorUtf8Offset:Buffer.byteLength('Mệnh '),anchorUtf8Length:Buffer.byteLength('Âm')};
 const bundle={libraryId:'supporting-stars-v1',contentDigest:'SYNTHETIC_NOT_A_REGISTERED_RECORD',reviewInputReadiness:'BLOCKED_FULL_ORIGINAL_CONTEXT',currentEvaluation:{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}},citations:[{source:'FIXTURE',sourceDefinition:{witnessKind:'PARSED_PDF_TEXT_MINIMAL_ANCHOR',originalContext:original},lines:[{line:1,text:'Âm'}],lfSha256Matches:true}]};
 return {root,text,directory,file,bundle,original};
}
test('complete hash-pinned parsed context is private review input, never approval or authentication',t=>{
 const f=fixture(t),out=withCompleteSourceContext(f.bundle,{root:f.root});
 assert.equal(out.reviewInputReadiness,'COMPLETE_PARSED_SOURCE_CONTEXT');assert.equal(out.sourceContexts.length,1);
 assert.deepEqual(out.sourceContexts[0].lines,[{line:10,text:'Synthetic header'},{line:11,text:'Mệnh Âm fixture'},{line:12,text:'Synthetic tail'}]);
 assert.equal(out.sourceContexts[0].verification,'PARSED_TEXT_HASH_ONLY_NOT_AUTHENTICATION');assert.equal(out.citations[0].sourceContextSha256,sha256Hex(f.text));
 assert.deepEqual(out.currentEvaluation,f.bundle.currentEvaluation);assert.equal(out.contentDigest,f.bundle.contentDigest);assert.equal(f.bundle.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
});
test('missing, stale, oversized and nonregular source files fail before any text is returned',t=>{
 for(const kind of ['missing','changed','oversized','directory']){const f=fixture(t);fs.unlinkSync(f.file);if(kind==='changed')fs.writeFileSync(f.file,'wrong source');if(kind==='oversized')fs.writeFileSync(f.file,'x'.repeat(65537));if(kind==='directory')fs.mkdirSync(f.file);assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),/SOURCE_CONTEXT_UNAVAILABLE|SOURCE_CONTEXT_HASH/,kind);}
});
test('symlinked files, ancestor links and hardlinks cannot supply private review inputs',t=>{
 for(const kind of ['file','directory','hardlink']){const f=fixture(t),external=path.join(f.root,'external.txt');fs.writeFileSync(external,f.text);fs.unlinkSync(f.file);
  if(kind==='file')fs.symlinkSync(external,f.file);else if(kind==='hardlink')fs.linkSync(external,f.file);else{fs.rmdirSync(f.directory);const outside=path.join(f.root,'external');fs.mkdirSync(outside);fs.writeFileSync(path.join(outside,path.basename(f.file)),f.text);fs.symlinkSync(outside,f.directory);}
  assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),/SOURCE_CONTEXT_UNAVAILABLE|unsafe review output directory/,kind);
 }
});
test('full-section, clause, range and UTF8 anchor provenance are all mandatory',t=>{
 const changes=[['parsedSectionLfSha256','../escape','IDENTITY'],['parserLinesInclusive',[10,200],'RANGE'],['clauseParserLinesInclusive',[9,11],'CLAUSE'],['parsedClauseLfSha256','0'.repeat(64),'CLAUSE'],['anchorUtf8Offset',6,'ANCHOR'],['anchorUtf8Length',999,'ANCHOR']];
 for(const [key,value,reason]of changes){const f=fixture(t);f.original[key]=value;assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),new RegExp('SOURCE_CONTEXT_'+reason),key);}
 const f=fixture(t);delete f.original.parsedSectionLfSha256;assert.throws(()=>withCompleteSourceContext(f.bundle,{root:f.root}),/SOURCE_CONTEXT_IDENTITY/);
});
test('deduplication cannot mask a conflicting source profile, period or citation anchor',t=>{
 const f=fixture(t);for(const key of ['url','section','pdfPage1Based']){const b=structuredClone(f.bundle),extra=structuredClone(b.citations[0]);extra.sourceDefinition.originalContext[key]='wrong';b.citations.push(extra);assert.throws(()=>withCompleteSourceContext(b,{root:f.root}),/SOURCE_CONTEXT_IDENTITY/);}
 const b=structuredClone(f.bundle);b.citations[0].lines[0].text='wrong';assert.throws(()=>withCompleteSourceContext(b,{root:f.root}),/SOURCE_CONTEXT_ANCHOR/);
});
test('the option cannot complete other libraries, a nonblocked bundle or an empty evidence set',t=>{
 const f=fixture(t);for(const change of [{libraryId:'star-library-v2'},{reviewInputReadiness:'COMPLETE_PARSED_SOURCE_CONTEXT'},{citations:[]}])assert.throws(()=>withCompleteSourceContext({...f.bundle,...change},{root:f.root}),/SOURCE_CONTEXT_SELECTION|SOURCE_CONTEXT_MISSING/);
 assert.throws(()=>runPrepare(['--library','supporting','--star','thai_tue','--complete-source-context','--complete-source-context']),/Usage/);
 assert.throws(()=>runPrepare(['--library','main','--star','tu_vi','--complete-source-context','--dry-run']),/SOURCE_CONTEXT_SELECTION/);
});
test('six real handoff identities/digests/source pins match current canonical records and grant nothing',()=>{
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const h=JSON.parse(fs.readFileSync(path.join(root,'docs/engineering/release-preparation/supporting-complete-source-handoffs/handoff.json'),'utf8'));
 const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ledger=JSON.parse(inputs.aiLedger);
 const {artifact,evaluation}=deriveSupportingStarRelease(inputs);
 assert.deepEqual(h.records.map(r=>r.starId),['thai_tue','quan_phu_f9','thieu_am','tuong_quan','dau_quan','pha_toai']);
 for(const row of h.records){
  const r=packet.records.find(r=>r.starId===row.starId),e=ledger.entries.find(r=>r.starId===row.starId);
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],r[key]);
  assert.deepEqual(row.sourceContextSha256,[r.sourceEvidence.completeParsedSectionLfSha256]);
  assert.equal(row.privateBundle,`.b3/ai-review/supporting/${row.starId}.json`);assert.match(row.canonicalBundleSha256,/^[a-f0-9]{64}$/);
  assert.equal(row.registeredReview,'REVIEW_NOT_PERFORMED');assert.equal(row.publication,'WITHHELD');assert.equal(row.sourceAuthentication,'UNRESOLVED');assert.equal(row.rights,'UNRESOLVED');assert.deepEqual(e.aiVerification,[]);
  const ev=evaluation.records.find(x=>x.starId===row.starId);assert.equal(ev.eligible,false);
  assert.deepEqual(artifact.stars.find(s=>s.starId===row.starId),{starId:row.starId,publication:'withheld'});
  if(/\p{Script=Han}/u.test(JSON.stringify(r.publicContent))){
   // Release boundary: Han-bearing public content is not intact, so no review bundle is ever built or written.
   assert.deepEqual(ev.reasons,['RECORD_MALFORMED']);assert.equal(ev.checks.integrity,false);
   assert.throws(()=>buildBundle('supporting',row.starId,{root}),/RECORD_MALFORMED/);
   assert.throws(()=>runPrepare(['--library','supporting','--star',row.starId],{root}),/RECORD_MALFORMED/);
   continue;
  }
  // Even a local complete-source cache never silently changes default preparation.
  assert.throws(()=>runPrepare(['--library','supporting','--star',row.starId],{root}),/Full original source context/);
 }
 // Publication follows the evaluator for every record; withheld records stay metadata-only.
 for(const s of artifact.stars){const ev=evaluation.records.find(x=>x.starId===s.starId),r=packet.records.find(x=>x.starId===s.starId);
  if(ev.eligible){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
  else assert.deepEqual(s,{starId:s.starId,publication:'withheld'});}
});
test('real HTTP cannot expose private completed inputs or enable source completion via query flags',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 const response=await fetch(base+'/api/supporting-stars/tuong_quan?completeSourceContext=1&includeDraft=1');const body=await response.json();assert.equal(response.status,200);assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
 for(const url of ['/.b3/ai-review/supporting/tuong_quan.json','/.b3/ai-review/source-context/'+ '0'.repeat(64)+'.txt','/scripts/release/prepare-ai-review.mjs','/docs/engineering/release-preparation/supporting-complete-source-handoffs/handoff.json'])assert.equal((await fetch(base+url)).status,404);
});
