import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_DAI_HAO_PATH,SUPPORTING_DAI_HAO_SOURCES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedDaiHao} from '../src/knowledge/stars/supportingDaiHaoAddition.js';
import {buildSupportingPublicContent,contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {currentThuongCorrection,prepareThuongCorrection,THUONG_BASE_DIGEST,THUONG_SENTENCE,THUONG_REPLACEMENT} from '../../scripts/release/prepare-supporting-thuong-correction.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// Canonical identity is the composed packet BEFORE per-record editorial revisions; the effective packet applies them.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.canonicalPacket),record=packet.records.find(r=>r.starId==='dai_hao');
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];
const original=JSON.parse(read(SUPPORTING_DAI_HAO_PATH)).records.find(r=>r.starId==='dai_hao');
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,p.records.findIndex(r=>r.starId==='dai_hao'));for(const key of Object.keys(SUPPORTING_DAI_HAO_SOURCES))delete p.sourceFiles[key];for(const key of ['D_TUE_PHA','D_DIEU_KHACH','D_NATAL_RING','D_THIEU_DUONG','C_DUONG','C_HOA','C_PLACE_DUONG','C_PLACE_HOA'])delete p.sourceFiles[key];return p;};

test('only the source-ready individual natal Đại Hao record is registered, preserving original adverse prose',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 assert.equal(record.recordId,'supporting-stars-v1.dai_hao');assert.equal(record.nameHan,'大耗');assert.deepEqual(record.aliases,[]);
 assert.deepEqual(record.editorial,original.editorial);assert.deepEqual(record.themes,original.themes);assert.deepEqual(record.conditions,[]);
 assert.equal(record.sourceDefinition.clause,'大耗退祖');assert.equal(record.placement.origin,'NATAL');assert.equal(record.placement.ordinal,9);
 assert.equal(record.themes[0].polarity,'unfavourable');
 assert.equal(record.contentDigest,contentDigestOf(buildSupportingPublicContent(original)));
 assert.deepEqual(JSON.parse(appendPreparedDaiHao(before(),read)).records,packet.records.slice(0,18));
 for(const id of ['tieu_hao','tang_mon','bach_ho','co_than','qua_tu','thien_khoc','thien_hu'])assert.ok(!packet.records.some(r=>r.starId===id));
 // Revisions patch only the records they name; every other effective record is the canonical one.
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
 for(const id of ['tieu_hao','tang_mon','bach_ho','co_than','qua_tu','thien_khoc','thien_hu'])assert.ok(!effective.records.some(r=>r.starId===id));
});

test('missing, tampered, substituted or promoted registration is rejected before source reads',()=>{
 for(const change of [()=>null,s=>s+' ',s=>s.replace('dai_hao','tieu_hao'),s=>s.replace('unfavourable','favourable'),s=>s.replace('NATAL','ANNUAL')]){
  const seen=[];assert.throws(()=>appendPreparedDaiHao(before(),p=>{seen.push(p);return p===SUPPORTING_DAI_HAO_PATH?change(read(p)):read(p);}),/REGISTRATION_PIN/);
  assert.deepEqual(seen,[SUPPORTING_DAI_HAO_PATH]);
 }
 assert.throws(()=>appendPreparedDaiHao(packet,read),/IDENTITY/);
 const collision=before();collision.sourceFiles['Q-HAO']={};assert.throws(()=>appendPreparedDaiHao(collision,read),/SOURCE_COLLISION/);
});

test('source file and exact spans are pinned; the canonical root loader rejects missing inputs',()=>{
 for(const path of Object.values(SUPPORTING_DAI_HAO_SOURCES))for(const bad of [null,read(path)+'changed'])assert.throws(()=>appendPreparedDaiHao(before(),p=>p===path?bad:read(p)),/SOURCE_PIN/);
});

test('canonical current-content bundles and recorded decisions alone determine release',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-b-2/intake.json'));
 for(const id of ['dai_hao','thien_su','thien_thuong']){
  const b=buildBundle('supporting',id,{root}),row=intake.records.find(r=>r.starId===id),decisions=decisionsOf(id);
  if(row.contentDigest!==undefined)assert.equal(row.contentDigest,packet.records.find(r=>r.starId===id).contentDigest);
  if(decisions.length===0){
   // No decision recorded yet: the registration-time snapshot is still exactly current.
   assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));assert.deepEqual(row.currentEvaluation,b.currentEvaluation);
  }else{
   // The first recorded review reviewed exactly the canonical digest the intake handed off. The intake bundle hash
   // bound the pre-review bundle, whose currentEvaluation necessarily changes once a decision is recorded.
   assert.equal(decisions[0].reviewedDigest,packet.records.find(r=>r.starId===id).contentDigest);
   assert.match(row.canonicalBundleSha256,/^[a-f0-9]{64}$/);
  }
  assert.equal(b.contentDigest,effective.records.find(r=>r.starId===id).contentDigest);
  assert.equal(b.currentEvaluation.checks.integrity,true);
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 }
 const a=deriveSupportingStarRelease(inputs).artifact;assert.equal(a.stars.length,37);
 const b=buildBundle('supporting','dai_hao',{root}),served=a.stars.find(s=>s.starId==='dai_hao');
 assert.equal(decisionsOf('dai_hao')[0].reviewedDigest,record.contentDigest);
 assert.deepEqual(b.currentEvaluation.checks,{integrity:true,regression:true,aiVerification:served.publication==='released'});
 for(const s of a.stars){
  if(s.publication==='released'){
   // Only an approved review of exactly the served digest releases it.
   const e=effective.records.find(r=>r.starId===s.starId);
   assert.equal(s.contentDigest,e.contentDigest);assert.deepEqual(s.publicContent,e.publicContent);
   assert.ok(decisionsOf(s.starId).some(d=>d.decision==='approved'&&d.reviewedDigest===e.contentDigest),s.starId);
  }else assert.equal(Object.hasOwn(s,'publicContent'),false);
 }
});

test('Thương proposal fixes only the false-positive disclaimer; canonical digest/gates remain unchanged',()=>{
 const r=packet.records.find(r=>r.starId==='thien_thuong'),snapshot=canonicalJson(r),proposal=currentThuongCorrection();
 assert.equal(canonicalJson(r),snapshot);assert.equal(proposal.canonicalApplied,false);assert.equal(proposal.canonicalContentDigest,THUONG_BASE_DIGEST);
 assert.deepEqual(proposal.diagnostic.findings.map(f=>f.kind),['READER_ADDRESSED_TRIPLE','ADDRESS_WITH_TOPIC']);
 assert.equal(proposal.proposedEditorial.unfavourableVi,r.editorial.unfavourableVi.replace(THUONG_SENTENCE,THUONG_REPLACEMENT));
 assert.match(proposal.proposedEditorial.unfavourableVi,/Thiên Thương thêm ác diệu.*Trọng Ni tuyệt lương và Đặng Thông vong/u);
 assert.deepEqual(proposal.proposedRegressionReasons,[]);assert.notEqual(proposal.proposedContentDigest,THUONG_BASE_DIGEST);
 assert.equal(proposal.registeredReview,'NOT_PERFORMED');assert.equal(proposal.publication,'WITHHELD');assert.deepEqual(proposal.blockers,['GENUINE_REGISTERED_BASE_REVIEW_REQUIRED']);
 assert.deepEqual(proposal,JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-b-2/thuong-correction.json')));
 for(const change of [x=>x.starId='thien_su',x=>x.contentDigest='a'.repeat(64),x=>x.editorial.unfavourableVi+='changed']){const x=structuredClone(r);change(x);assert.throws(()=>prepareThuongCorrection(x),/BASE_MISMATCH/);}
});

test('actual canonical HTTP with query toggles serves exactly the committed publication state',async t=>{
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url=`http://127.0.0.1:${server.address().port}`;
 for(const id of ['dai_hao','thien_su','thien_thuong'])for(const query of ['', '?released=true&includeDraft=1']){
  const response=await fetch(url+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const committed=artifact.stars.find(s=>s.starId===id).publication;
  assert.equal(body.publication.state,committed);
  assert.deepEqual(Object.keys(body).sort(),committed==='released'?RELEASED_KEYS:WITHHELD_KEYS);
  assert.doesNotMatch(JSON.stringify(body),/contentDigest|sourceRevision|reviewer|reviewedDigest|reportTemplate|Trọng Ni|RETIRE|退祖|[㐀-鿿]{5,}/u);
  // Draft prose never appears while withheld; once released, the adverse reading is published, not softened.
  if(committed==='withheld')assert.doesNotMatch(JSON.stringify(body),/thoái tổ/u);
  else if(id==='dai_hao')assert.match(JSON.stringify(body.content),/thoái tổ/u);
 }
 assert.equal((await fetch(url+'/api/supporting-stars/tieu_hao')).status,404);
});
