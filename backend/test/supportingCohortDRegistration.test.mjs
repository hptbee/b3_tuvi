import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,SUPPORTING_PATHS} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_COHORT_D,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedCohortD} from '../src/knowledge/stars/supportingCohortDAddition.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// Canonical identity is the composed packet BEFORE per-record editorial revisions; the effective packet applies them.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.canonicalPacket),ids=['thieu_duong','tue_pha','dieu_khach'];
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];
const source=JSON.parse(read(SUPPORTING_COHORT_D.path));
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,20);for(const id of Object.keys(SUPPORTING_COHORT_D.sources))delete p.sourceFiles[id];return p;};
test('three canonical D records preserve every previous full record, source semantics and current content',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 // Engineering checkpoint from unchanged 18-record baseline at main2118c710; not an astrological golden.
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,18))),'98576f6e8574a68f3678e4bc1d60ccbdf3833fdeaf233d8a66313d0d4abc2fd4');
 for(const id of ids){const r=packet.records.find(r=>r.starId===id),p=source.records.find(r=>r.starId===id);assert.equal(r.recordId,'supporting-stars-v1.'+id);assert.deepEqual(r.editorial,p.editorial);assert.deepEqual(r.conditions,p.conditions);assert.deepEqual(r.themes,p.themes);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.equal(r.conditions[0].kind.startsWith('SOURCE_PROSE_ONLY'),true);}
 assert.deepEqual(JSON.parse(appendPreparedCohortD(before(),read)).records,packet.records.slice(0,23));
 for(const id of ['thai_tue','quan_phu_f9','thieu_am','tu_phu','truc_phu','long_duc','phuc_duc'])assert.ok(!packet.records.some(r=>r.starId===id));
 // Revisions patch only the records they name; every other effective record is the canonical one.
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
});
test('changed/forged/missing cohort is refused before source reads, with no dynamic research loading',()=>{
 for(const mutation of [()=>null,s=>s+' ',s=>s.replace('thieu_duong','thai_duong'),s=>s.replace('unfavourable','favourable'),s=>s.replace('NOT_REGISTERED','RELEASED')]){
  const seen=[];assert.throws(()=>appendPreparedCohortD(before(),p=>{seen.push(p);return p===SUPPORTING_COHORT_D.path?mutation(read(p)):read(p);}),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_COHORT_D.path]);
 }
 assert.throws(()=>appendPreparedCohortD(packet,read),/IDENTITY|SOURCE_COLLISION/);
});
test('all exact source captures/placement pins are mandatory and immutable',()=>{
 for(const p of Object.values(SUPPORTING_COHORT_D.sources))for(const bad of [null,read(p)+'changed'])assert.throws(()=>appendPreparedCohortD(before(),f=>f===p?bad:read(f)),/SOURCE_PIN/);
 assert.deepEqual(source.sources.D_THIEU_DUONG.webParserLineMap,[1447]);assert.equal(source.sources.D_THIEU_DUONG.captureScope,'FIRST_COMPLETE_SENTENCE_ONLY_OF_PARSER_LINE');
 assert.ok(Object.values(source.sources).every(s=>s.pdfBytesIndependentlyRehashedThisSession===false&&s.imageVerification==='NOT_PERFORMED_THIS_SESSION'&&s.sourceAuthentication==='UNRESOLVED'&&s.rights==='UNRESOLVED'));
});
test('exact current-content review bundles carry capture limitations; only recorded decisions on exact digests release',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-d-canonical/intake.json'));
 const artifact=deriveSupportingStarRelease(inputs).artifact;assert.equal(artifact.stars.length,37);
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  const e=effective.records.find(r=>r.starId===id),decisions=decisionsOf(id),served=artifact.stars.find(s=>s.starId===id);
  // The bundle carries the effective record: the canonical one unless a revision names it.
  assert.equal(b.contentDigest,e.contentDigest);if(!revisedIds.has(id))assert.equal(b.contentDigest,r.contentDigest);
  assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  if(row.contentDigest!==undefined)assert.equal(row.contentDigest,r.contentDigest);
  if(decisions.length===0){
   // No decision recorded yet: the registration-time snapshot is still exactly current.
   assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
   assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});assert.deepEqual(row.currentEvaluation,b.currentEvaluation);
  }else{
   // The first recorded review reviewed exactly the canonical digest the intake handed off. The intake bundle hash bound
   // the pre-review bundle, whose currentEvaluation necessarily changes once a decision is recorded.
   assert.equal(decisions[0].reviewedDigest,r.contentDigest);assert.match(row.canonicalBundleSha256,/^[a-f0-9]{64}$/);
   assert.deepEqual(b.currentEvaluation.checks,{integrity:true,regression:true,aiVerification:served.publication==='released'});
  }
  if(served.publication==='released'){
   // Only an approved review of exactly the served (effective) digest releases it.
   assert.equal(served.contentDigest,e.contentDigest);assert.deepEqual(served.publicContent,e.publicContent);
   assert.ok(decisions.some(d=>d.decision==='approved'&&d.reviewedDigest===e.contentDigest));
  }else assert.equal(Object.hasOwn(served,'publicContent'),false);
  const entry=JSON.parse(inputs.aiLedger).entries.find(r=>r.starId===id);assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 }
 assert.ok(artifact.stars.every(s=>s.publication==='released'||!Object.hasOwn(s,'publicContent')));
});
test('canonical source loader rejects a new capture reached through a symlink',{skip:process.platform==='win32'},t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-d-'));t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 for(const p of [SUPPORTING_PATHS.packet,...SUPPORTING_ADDITION_FILES]){fs.mkdirSync(path.dirname(path.join(tmp,p)),{recursive:true});fs.writeFileSync(path.join(tmp,p),read(p));}
 const capture=SUPPORTING_COHORT_D.sources.D_THIEU_DUONG;fs.unlinkSync(path.join(tmp,capture));fs.symlinkSync(path.join(root,capture),path.join(tmp,capture));
 const result=readSupportingInputs(tmp);assert.equal(result.packet,'{}');assert.match(result.revisionProblem,/SOURCE_PIN/);
});
test('real canonical API serves exactly the committed publication state; query/alias/private-source requests do not disclose drafts',async t=>{
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const served=artifact.stars.find(s=>s.starId===id);assert.equal(body.publication.state,served.publication);
  assert.deepEqual(Object.keys(body).sort(),served.publication==='released'?RELEASED_KEYS:WITHHELD_KEYS);
  assert.doesNotMatch(JSON.stringify(body),/reviewer|reviewedDigest|reportTemplate|sourceRevision|sourceDefinition|contentDigest|[㐀-鿿]{5,}/u);
  // Draft prose never appears while withheld; once released, exactly the committed content is served, adverse readings included.
  if(served.publication==='withheld')assert.doesNotMatch(JSON.stringify(body),/ngang ngược|Nhật sáng|khinh người/);else assert.deepEqual(body.content,served.publicContent);
 }
 for(const target of ['/api/supporting-stars/thai_tue','/api/supporting-stars/quan_phu','/.b3/ai-review/supporting/thieu_duong.json','/'+SUPPORTING_COHORT_D.sources.D_THIEU_DUONG])assert.equal((await fetch(base+target)).status,404);
});
