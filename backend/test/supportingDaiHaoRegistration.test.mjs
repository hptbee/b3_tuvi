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
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),record=packet.records.find(r=>r.starId==='dai_hao');
const original=JSON.parse(read(SUPPORTING_DAI_HAO_PATH)).records.find(r=>r.starId==='dai_hao');
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,p.records.findIndex(r=>r.starId==='dai_hao'));for(const key of Object.keys(SUPPORTING_DAI_HAO_SOURCES))delete p.sourceFiles[key];for(const key of ['D_TUE_PHA','D_DIEU_KHACH','D_NATAL_RING','D_THIEU_DUONG','C_DUONG','C_HOA','C_PLACE_DUONG','C_PLACE_HOA'])delete p.sourceFiles[key];return p;};

test('only the source-ready individual natal Đại Hao record is registered, preserving original adverse prose',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,39);
 assert.equal(record.recordId,'supporting-stars-v1.dai_hao');assert.equal(record.nameHan,'大耗');assert.deepEqual(record.aliases,[]);
 assert.deepEqual(record.editorial,original.editorial);assert.deepEqual(record.themes,original.themes);assert.deepEqual(record.conditions,[]);
 assert.equal(record.sourceDefinition.clause,'大耗退祖');assert.equal(record.placement.origin,'NATAL');assert.equal(record.placement.ordinal,9);
 assert.equal(record.themes[0].polarity,'unfavourable');
 assert.equal(record.contentDigest,contentDigestOf(buildSupportingPublicContent(original)));
 assert.deepEqual(JSON.parse(appendPreparedDaiHao(before(),read)).records,packet.records.slice(0,18));
 for(const id of ['tieu_hao','tang_mon','bach_ho','co_than','qua_tu','thien_khoc','thien_hu'])assert.ok(!packet.records.some(r=>r.starId===id));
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

test('canonical current-content bundles and empty decisions never release new content',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-b-2/intake.json'));
 for(const id of ['dai_hao','thien_su','thien_thuong']){
  const b=buildBundle('supporting',id,{root}),row=intake.records.find(r=>r.starId===id);
  assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));assert.deepEqual(row.currentEvaluation,b.currentEvaluation);
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 }
 const b=buildBundle('supporting','dai_hao',{root});assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
 const ledger=JSON.parse(inputs.aiLedger);assert.deepEqual(ledger.entries.at(-1).aiVerification,[]);
 const a=deriveSupportingStarRelease(inputs).artifact;assert.equal(a.stars.length,39);assert.ok(a.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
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

test('actual canonical HTTP with query toggles exposes withheld metadata only',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url=`http://127.0.0.1:${server.address().port}`;
 for(const id of ['dai_hao','thien_su','thien_thuong'])for(const query of ['', '?released=true&includeDraft=1']){
  const response=await fetch(url+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.equal(body.publication.state,'withheld');
  assert.doesNotMatch(JSON.stringify(body),/contentDigest|sourceRevision|reviewer|thoái tổ|Trọng Ni|RETIRE|退祖/u);
 }
 assert.equal((await fetch(url+'/api/supporting-stars/tieu_hao')).status,404);
});
