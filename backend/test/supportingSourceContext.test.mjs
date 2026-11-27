import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sha256Hex} from '../src/knowledge/stars/starContent.js';
import {withCompleteSourceContext,runPrepare,buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {readSupportingInputs,deriveSupportingStarRelease,servedResultOf} from '../scripts/buildStarRelease.mjs';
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
  if(kind==='file'){try{fs.symlinkSync(external,f.file);}catch(err){if(process.platform==='win32'&&err?.code==='EPERM'){t.diagnostic('File symlink case NOT_RUN: EPERM');continue;}throw err;}}
  else if(kind==='hardlink')fs.linkSync(external,f.file);
  else{fs.rmdirSync(f.directory);const outside=path.join(f.root,'external');fs.mkdirSync(outside);fs.writeFileSync(path.join(outside,path.basename(f.file)),f.text);fs.symlinkSync(outside,f.directory,process.platform==='win32'?'junction':'dir');}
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
test('six real handoff identities/digests/source pins match canonical lineage (five revised and released, tuong_quan withheld primary)',()=>{
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const h=JSON.parse(fs.readFileSync(path.join(root,'docs/engineering/release-preparation/supporting-complete-source-handoffs/handoff.json'),'utf8'));
 const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ledger=JSON.parse(inputs.aiLedger);
 const {artifact,evaluation}=deriveSupportingStarRelease(inputs);
 assert.deepEqual(h.records.map(r=>r.starId),['thai_tue','quan_phu_f9','thieu_am','tuong_quan','dau_quan','pha_toai']);
 const revisedReleased=new Set(['thai_tue','quan_phu_f9','thieu_am','dau_quan','pha_toai']);
 for(const row of h.records){
  // The handoff names each star's primary record at pre-review intake (commit 16aff555).
  const r=packet.records.find(r=>r.recordId===`supporting-stars-v1.${row.starId}`),e=ledger.entries.find(x=>x.recordId===r.recordId);
  assert.equal(row.recordId,r.recordId);
  assert.deepEqual(row.sourceContextSha256,[r.sourceEvidence.completeParsedSectionLfSha256]);
  assert.equal(row.privateBundle,`.b3/ai-review/supporting/${row.starId}.json`);assert.match(row.canonicalBundleSha256,/^[a-f0-9]{64}$/);
  assert.equal(row.registeredReview,'REVIEW_NOT_PERFORMED');assert.equal(row.publication,'WITHHELD');assert.equal(row.sourceAuthentication,'UNRESOLVED');assert.equal(row.rights,'UNRESOLVED');
  const ev=evaluation.records.find(x=>x.recordKey===row.starId);
  const item=artifact.stars.find(s=>s.starId===row.starId),other=servedResultOf(evaluation.records,row.starId);
  if(revisedReleased.has(row.starId)){
   // Legitimately revised and approved after the 16aff555 handoff (commit 21f6f330).
   assert.notEqual(r.contentDigest,row.contentDigest);
   assert.ok(r.editorialVersion.startsWith(row.editorialVersion+'+'));
   assert.ok(e.aiVerification.some(v=>v.decision==='rejected'&&v.reviewedDigest===row.contentDigest));
   assert.equal(e.aiVerification.at(-1)?.decision,'approved');
   assert.equal(e.aiVerification.at(-1)?.reviewedDigest,r.contentDigest);
   assert.equal(ev.eligible,true);
   assert.equal(item.publication,'released');
   assert.equal(item.contentDigest,r.contentDigest);
   continue;
  }
  for(const key of ['contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],r[key]);
  assert.deepEqual(e.aiVerification,[]);
  assert.equal(ev.eligible,false);
  // This record is never served: the star's item is withheld, or served from another (declared secondary) eligible record.
  assert.ok(other);
  assert.notEqual(other.recordKey,row.starId);assert.equal(item.contentDigest,other.contentDigest);assert.notEqual(item.contentDigest,r.contentDigest);
  // Release boundary: Han-bearing public content is not intact, so no review bundle is ever built or written.
  assert.ok(/\p{Script=Han}/u.test(JSON.stringify(r.publicContent)));
  assert.deepEqual(ev.reasons,['RECORD_MALFORMED']);assert.equal(ev.checks.integrity,false);
  assert.throws(()=>buildBundle('supporting',row.starId,{root}),/RECORD_MALFORMED/);
  assert.throws(()=>runPrepare(['--library','supporting','--star',row.starId],{root}),/RECORD_MALFORMED/);
 }
 // Publication follows the evaluator for every record; withheld records stay metadata-only.
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of artifact.stars){const ev=servedResultOf(evaluation.records,s.starId),r=ev&&packet.records.find(x=>x.recordId===`supporting-stars-v1.${ev.recordKey}`);
  if(ev){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
  else assert.deepEqual(s,{starId:s.starId,publication:'withheld'});}
});
test('real HTTP cannot expose private completed inputs or enable source completion via query flags',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 const response=await fetch(base+'/api/supporting-stars/tuong_quan?completeSourceContext=1&includeDraft=1');const body=await response.json();assert.equal(response.status,200);
 // Query flags change nothing: the response is exactly the committed artifact item. Tướng Quân is served from its released
 // Toàn Thư secondary record (OD-SUP-TQ-01); the Han-bearing Tân Biên primary record with the completed source stays withheld.
 assert.deepEqual(body,await (await fetch(base+'/api/supporting-stars/tuong_quan')).json());
 const root=fileURLToPath(new URL('../../',import.meta.url)),inputs=readSupportingInputs(root),item=deriveSupportingStarRelease(inputs).artifact.stars.find(s=>s.starId==='tuong_quan');
 const primary=JSON.parse(inputs.packet).records.find(r=>r.recordId==='supporting-stars-v1.tuong_quan');
 assert.equal(body.publication.state,item.publication);
 // Pinned: released from the secondary record, never from the primary.
 const secondary=JSON.parse(inputs.packet).records.find(r=>r.recordId==='supporting-stars-v1.tuong_quan.toan_thu');
 assert.equal(item.publication,'released');assert.equal(item.contentDigest,secondary.contentDigest);
 if(item.publication==='released'){assert.notEqual(item.contentDigest,primary.contentDigest);assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});}
 else assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
 assert.doesNotMatch(JSON.stringify(body),/\p{Script=Han}|sourceContext|completeParsed|contentDigest|sourceRevision|\.b3\//u);
 for(const url of ['/.b3/ai-review/supporting/tuong_quan.json','/.b3/ai-review/source-context/'+ '0'.repeat(64)+'.txt','/scripts/release/prepare-ai-review.mjs','/docs/engineering/release-preparation/supporting-complete-source-handoffs/handoff.json'])assert.equal((await fetch(base+url)).status,404);
});
