// Guard: the rights status is internal (RELEASE_GOVERNANCE_V2 OD-REL-03, section 9.1) and no public V3 string may state or hint at it.
// When the source is unverified the only public provenance wording is the canonical PROVENANCE_NOTE_VI, shown once.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readV3Inputs,V3_LIBRARY} from '../scripts/buildV3Release.mjs';
import {v3AiReleaseEvaluator,RIGHTS_WORDING_SERVED} from '../src/knowledge/v3Release/v3Policy.js';
import {PUBLIC_RIGHTS_WORDING,rightsWordingIn,servedTexts,recordOf,tokenOf,QUAN_LOC_BATCH1_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED} from './fixtures/v3CommittedRelease.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const artifact=JSON.parse(fs.readFileSync(root+'backend/src/knowledge/v3Release/v3-release.v1.json','utf8'));
const NOW=Date.parse('2026-11-06T00:00:00Z');
const strings=v=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(strings):v&&typeof v==='object'?Object.values(v).flatMap(strings):[];

test('the rights pattern flags Vietnamese and English rights wording and nothing in the canonical note',()=>{
 for(const t of ['quyền sử dụng nguồn chưa được xác nhận','Bản quyền chưa rõ','Giấy phép sử dụng','Rights are unresolved','copyright','License unknown'])assert.ok(PUBLIC_RIGHTS_WORDING.test(t),t);
 for(const t of [PROVENANCE_NOTE_VI,'Vũ Khúc đồng, quyền quý','quyền thế và địa vị sang quý','brightness upright'])assert.ok(!PUBLIC_RIGHTS_WORDING.test(t),t);
});

test('every released V3 record serves no rights wording and carries the canonical provenance note',()=>{
 const released=artifact.candidates.filter(c=>c.publication==='released');
 assert.deepEqual(released.map(c=>c.candidateId).sort(),[...V3_COMMITTED_RELEASED].sort());
 for(const c of released){
  for(const s of strings(c.publicContent))assert.ok(!PUBLIC_RIGHTS_WORDING.test(s),`${c.candidateId}: ${s.slice(0,60)}`);
  assert.deepEqual(c.provenance,{sourceAuthentication:'unverified',noteVi:PROVENANCE_NOTE_VI},c.candidateId);
  assert.ok(!servedTexts(c.publicContent).some(s=>PUBLIC_RIGHTS_WORDING.test(s)),c.candidateId);
 }
});

test('the seven Quan Lộc candidates use exactly the canonical note as source disclosure and name no rights',()=>{
 const records=JSON.parse(readV3Inputs(V3_LIBRARY,root).packet).records;
 for(const id of QUAN_LOC_BATCH1_UNIT_IDS){
  const r=records.find(x=>x.starId===tokenOf(id));
  assert.equal(r.publicContent.sourceDisclosureVi,PROVENANCE_NOTE_VI,id);
  assert.equal(rightsWordingIn(r.publicContent),false,id);
 }
});

test('policy withholds an otherwise approved record whose served text states the rights status (tamper)',()=>{
 const real=readV3Inputs(V3_LIBRARY,root),packet=JSON.parse(real.packet);
 const star=tokenOf('P2:thai_duong:quan_loc:1'),i=packet.records.findIndex(r=>r.starId===star),r=packet.records[i];
 const clean=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[star]});
 assert.equal(v3AiReleaseEvaluator.evaluate({...clean,now:NOW}).records.find(x=>x.starId===star).eligible,true,'control: eligible when approved at its current digest');
 for(const [field,text] of [['sourceDisclosureVi','Nội dung diễn giải từ sách cổ; quyền sử dụng nguồn chưa được xác nhận.'],['cautionVi','Bản quyền của nguồn chưa rõ. Đây không phải dự đoán.']]){
  const tampered=recordOf(r.definition,{...r.editorialDefinition,editorial:{...r.editorialDefinition.editorial,[field]:text}});
  const p={...packet,records:packet.records.map((x,j)=>j===i?tampered:x)};
  const texts=aiFixtureTexts(V3_LIBRARY,JSON.stringify(p),{approve:[star]});
  const out=v3AiReleaseEvaluator.evaluate({...texts,now:NOW}).records.find(x=>x.starId===star);
  assert.equal(out.eligible,false,field);assert.ok(out.reasons.includes(RIGHTS_WORDING_SERVED),field);
 }
});
