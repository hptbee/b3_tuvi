import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {SUPPORTING_INDIVIDUAL_SUCCESSORS as d,SUPPORTING_SOURCE_CLOSURE_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {buildBundle,runPrepare} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-individual-successors/';
const t=readSupportingInputs(root),p=JSON.parse(t.packet),baseline=JSON.parse(read(dir+'baseline.json'));
const throughIndividual=structuredClone(p);throughIndividual.records=throughIndividual.records.slice(0,45);for(const k of Object.keys(SUPPORTING_SOURCE_CLOSURE_1.sources))delete throughIndividual.sourceFiles[k];
const before=()=>{const b=structuredClone(throughIndividual);b.records=b.records.slice(0,42);for(const k of Object.keys(d.sources))delete b.sourceFiles[k];return b;};
test('three independent source-scoped additions preserve every previous42 complete record and decision',()=>{
 assert.equal(t.revisionProblem,null);assert.equal(p.records.length,49);
 assert.equal(sha256Hex(canonicalJson(p.records.slice(0,42))),baseline.recordsSha256);
 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,p.sourceFiles[k]])))),baseline.sourcesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(t.aiLedger).entries.slice(0,42))),baseline.ledgerEntriesSha256);
 const a=deriveSupportingStarRelease(t).artifact;assert.equal(sha256Hex(canonicalJson(a.stars.slice(0,42))),baseline.artifactEntriesSha256);assert.ok(a.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
 assert.equal(appendPreparedSupportingCohort(before(),read,d),JSON.stringify(throughIndividual,null,2)+'\n');
});
test('intact digest-bound inspection is distinct from a complete editorial bundle or approval',()=>{
 for(const row of JSON.parse(read(dir+'intake.json')).records){
  const r=p.records.find(r=>r.starId===row.starId),b=buildBundle('supporting',row.starId,{root});
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(row[k],r[k]);
  assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  assert.equal(b.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');assert.throws(()=>runPrepare(['--library','supporting','--star',row.starId],{root}),/Full original source context/);
  const e=JSON.parse(t.aiLedger).entries.find(e=>e.starId===row.starId);assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('conditional tails, adverse meanings, natal identity and unresolved variants stay explicit',()=>{
 const [tuong,dau,pha]=d.ids.map(id=>p.records.find(r=>r.starId===id));
 for(const term of ['Tuần, Triệt','truất giáng','bãi cách','dao súng','sát hại','đàn bà','Mệnh'])assert.ok(tuong.editorial.unfavourableVi.toLowerCase().includes(term.toLowerCase()),term);
 assert.equal(tuong.conditions[0].binding,'UNRESOLVED_SOURCE_NAME_SEGMENTATION');assert.equal(tuong.conditions[1].connective,'UNRESOLVED_SOURCE_PUNCTUATION');assert.equal(tuong.conditions[2].sex,'FEMALE');assert.ok(tuong.disputedReadings.every(x=>!x.affects.length));assert.match(tuong.editorial.disputesVi,/chưa kiểm ảnh/u);
 assert.match(dau.editorial.unfavourableVi,/sinh nở/u);assert.equal(dau.conditions[1].palaceToken,'Quan Lộc');assert.match(dau.editorial.favourableVi,/Tử, Phủ/u);
 assert.equal(pha.themes[1].conditional,true);assert.equal(pha.conditions[0].sourceSubject,'Lưu Hà');assert.equal(pha.conditions[0].palaceToken,'Mệnh');assert.equal(pha.conditions[0].scope,'PAIR_ONLY');assert.equal(pha.conditions[0].schoolBinding,'LUU_HA_PROFILE_UNRESOLVED_NOT_EXECUTABLE');
 for(const r of [tuong,dau,pha])assert.ok(r.conditions.every(c=>c.kind==='SOURCE_PROSE_ONLY'));
});
test('missing/forged source, altered condition and duplicate identity never enter canonical composition',()=>{
 for(const path of [d.path,...new Set(Object.values(d.sources))])for(const value of [null,read(path)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===path?value:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 const bad=read(d.path).replace('PAIR_ONLY','UNCONDITIONAL');assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?bad:read(f),d),/REGISTRATION_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(p,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('actual HTTP exposes only withheld metadata, never source tails, private packets or annual substitutions',async task=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});task.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of d.ids)for(const q of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+q),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');assert.equal(body.starId,id);assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);}
 for(const path of [d.path,...new Set(Object.values(d.sources))])assert.equal((await fetch(base+'/'+path)).status,404);
 for(const id of ['annual_dau_quan','luu_nien_tuong_quan','thien_tuong_quan'])assert.equal((await fetch(base+'/api/supporting-stars/'+id)).status,404);
});
