import test from 'node:test';
import {readHistoricalArtifact,readHistoricalLedger,NEW_CANDIDATE_IDS,assertWithheldOnlySuccessor} from '../private/integrationHub/phase13ReleaseCheckpoint.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {deriveP13fJ1DraftRecords,P13F_J1_DRAFT_REGISTRATIONS,verifyP13fJ1DraftCandidate,cohortRecords,servedUnderOf} from '../src/knowledge/v3Release/v3Inputs.js';
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const J1='MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01';
const REF='DECISION-RECORD:CT13-06-J1-SUP';
const SHA='5fa8492efaefcf1413cd8f1987f95118a0628484c3b50708d861fc6f334267ff';
const ids=['P2:ta_phu:menh:5','P2:huu_bat:menh:4','P2:huu_bat:menh:5','P2:hoa_tinh:thien_di:4','P2:linh_tinh:thien_di:3','P2:dia_khong:phuc_duc:2','P2:dia_kiep:phuc_duc:2'];
test('derive only seven exact draft source records, retaining all approval and rights holds',()=>{
 const releasePath='backend/src/knowledge/v3Release/v3-release.v1.json', before=read(releasePath);
 const complementPath='docs/engineering/release-preparation/p13f-scope009-units/complement-revisions.draft.json', complement=read(complementPath);
 const historical=readHistoricalArtifact();
 const records=deriveP13fJ1DraftRecords(read);
 assert.deepEqual(records.map(r=>r.definition.unitId),ids);
 for(const r of records){
  const {definition:d,editorialDefinition:e}=r;
  assert.equal(d.sourceAuthentication,'UNRESOLVED');assert.equal(d.rights,'UNRESOLVED');
  assert.equal(d.lineage.sourceRefs.find(s=>s.id===REF).sha256,SHA);
  assert.ok(e.servedUnder.decisions.includes(J1));
  assert.match(r.sourceRevision,/^[a-f0-9]{64}$/); assert.match(r.contentDigest,/^[a-f0-9]{64}$/);
  assert.ok(!historical.candidates.some(x=>x.candidateId===r.starId));
  assert.deepEqual(JSON.parse(before).candidates.find(x=>x.candidateId===r.starId),{candidateId:r.starId,publication:'withheld'});
 }
 assert.match(JSON.parse(complement).status,/^DRAFT_AWAITING_/);
 assert.ok(complement.includes('P2:dia_khong:phuc_duc:1'));
 assert.ok(complement.includes('P2:dia_kiep:phuc_duc:1'));
 assert.equal(read(releasePath),before);
 assert.equal(read(complementPath),complement);
});
test('exact J1 decision applies neither to unrelated or mutated units nor to a wrong source or registry',()=>{
 for(const pin of P13F_J1_DRAFT_REGISTRATIONS){
  const packet=JSON.parse(read(pin.cohort)), units=JSON.parse(read(pin.units)).units;
  for(const [i,u] of units.entries()){
   const c=packet.candidates[i], refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(id=>packet.sources.find(s=>s.id===id));
   verifyP13fJ1DraftCandidate(read,u,c,refs,packet.sources,pin);
   const verify=(u,c,refs,p=pin)=>verifyP13fJ1DraftCandidate(read,u,c,refs,packet.sources,p);
   const bad=structuredClone(u);bad.palace='quan_loc';
   assert.throws(()=>verify(bad,c,refs),/V3_P13F_J1_DRAFT_SCOPE/);
   assert.throws(()=>servedUnderOf(read,c,bad,new Map(packet.sources.map(s=>[s.id,s]))));
   assert.throws(()=>verify(u,c,refs.filter(s=>s.id!==REF)),/V3_P13F_J1_DRAFT_SCOPE/);
   assert.throws(()=>verify(u,c,refs.map(s=>s.id===REF?{...s,sha256:'0'.repeat(64)}:s)),/V3_P13F_J1_DRAFT_SCOPE/);
   assert.throws(()=>verify(u,{...c,editorialVersion:'unreviewed'},refs),/V3_P13F_J1_DRAFT_SCOPE/);
   assert.throws(()=>verify(u,c,refs,{...pin,sourceFamily:'other'}),/V3_P13F_J1_DRAFT_SCOPE/);
   assert.throws(()=>cohortRecords(p=>p===pin.units?read(p)+' ':read(p),pin));
  }
 }
});

import {v3Base,v3AiReleaseEvaluator,j1SupComplementsUpgraded,PRE_J1_SUP_COMPLEMENT_DIGESTS} from '../src/knowledge/v3Release/v3Policy.js';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';
test('seven canonical definition pins validate exact derived records, with no ledger approval',()=>{
 const ledger=JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
 const historical=readHistoricalLedger();
 for(const r of deriveP13fJ1DraftRecords(read)){
  assert.equal(v3Base.recordProblem(r),null);
  assert.ok(!historical.entries.some(e=>e.starId===r.starId));
  const registered=ledger.entries.find(e=>e.starId===r.starId);
  assert.ok(registered);assert.equal(registered.contentDigest,r.contentDigest);
  assert.deepEqual(registered.aiVerification,[]);
  assert.deepEqual(registered.sourceAuthentication,{status:'UNRESOLVED'});
  assert.deepEqual(registered.rights,{status:'UNRESOLVED'});
  const bad={...r,sourceRevision:'0'.repeat(64)};
  assert.ok(v3Base.recordProblem(bad));
 }
});
test('both independently eligible revised complements are required; draft/old/missing/overlong/absence cases fail closed',()=>{
 // Test gate inputs are synthetic, never persisted as review or approval evidence.
 const evaluated=new Map(),packet=new Map(),approved={};
 for(const [uid,old] of Object.entries(PRE_J1_SUP_COMPLEMENT_DIGESTS)){
  const key=tokenOf(uid),digest=uid.includes('khong')?'a'.repeat(64):'b'.repeat(64);
  const publicContent={paragraphs:['Điều kiện được nêu rõ.'],conditionVi:'Điều kiện được nêu rõ.',exclusionVi:'Điều kiện được nêu rõ.',cautionVi:'Điều kiện được nêu rõ.',sourceExplanationVi:'Điều kiện được nêu rõ.',relationNoticeVi:'Điều kiện được nêu rõ.',attributionVi:'Điều kiện được nêu rõ.',sourceDisclosureVi:'Điều kiện được nêu rõ.'};
  approved[uid]=digest;
  evaluated.set(key,{eligible:true,contentDigest:digest});
  packet.set(key,{definition:{unitId:uid},contentDigest:digest,editorialDefinition:{revision:{baseDigest:old,revision:1}},publicContent});
 }
 assert.equal(j1SupComplementsUpgraded(evaluated,packet),false,'production evidence registry remains empty');
 assert.equal(j1SupComplementsUpgraded(evaluated,packet,approved),true);
 for(const [uid,old] of Object.entries(PRE_J1_SUP_COMPLEMENT_DIGESTS)){
  const key=tokenOf(uid),r=packet.get(key),e=evaluated.get(key);
  const missing=new Map(packet);missing.delete(key);
  assert.equal(j1SupComplementsUpgraded(evaluated,missing,approved),false);
  assert.equal(j1SupComplementsUpgraded(new Map(evaluated).set(key,{...e,eligible:false}),packet,approved),false);
  assert.equal(j1SupComplementsUpgraded(new Map(evaluated).set(key,{...e,contentDigest:old}),new Map(packet).set(key,{...r,contentDigest:old}),approved),false);
  assert.equal(j1SupComplementsUpgraded(evaluated,new Map(packet).set(key,{...r,editorialDefinition:{}}),approved),false);
  assert.equal(j1SupComplementsUpgraded(evaluated,new Map(packet).set(key,{...r,publicContent:{...r.publicContent,sourceExplanationVi:'Chưa có câu riêng mười hai cung'}}),approved),false);
  assert.equal(j1SupComplementsUpgraded(evaluated,new Map(packet).set(key,{...r,publicContent:{...r.publicContent,paragraphs:['dài '.repeat(600)]}}),approved),false);
 }
});

import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {syncAiLedger,serialize} from '../scripts/buildStarRelease.mjs';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {J1_SUP_COMPLEMENT_HELD} from '../src/knowledge/v3Release/v3Policy.js';
test('canonical packet permits WITHHELD registration only; actual ledger sync projection is unapproved and complements cannot be bypassed',()=>{
 const inputs=readV3Inputs(V3_LIBRARY,root);
 assert.equal(inputs.revisionProblem,null);
 const packet=JSON.parse(inputs.packet),original=JSON.parse(inputs.aiLedger);
 const historical=readHistoricalLedger();
 const next=syncAiLedger(V3_LIBRARY,inputs.packet,serialize(historical));
 // A live re-sync is independently idempotent.
 assert.deepEqual(syncAiLedger(V3_LIBRARY,inputs.packet,inputs.aiLedger),original);
 assert.deepEqual(next,original);
 const before=new Map(historical.entries.map(e=>[e.starId,e]));
 for(const e of next.entries){
  if(before.has(e.starId)){
   const prev=before.get(e.starId);
   assert.deepEqual(e.aiVerification,prev.aiVerification);
   assert.deepEqual(e.sourceAuthentication,prev.sourceAuthentication);
   assert.deepEqual(e.rights,prev.rights);
  }
 }
 const projected=deriveV3Release({...inputs,aiLedger:serialize(next)});
 const committed=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
 assert.deepEqual(projected.artifact.candidates.filter(c=>c.publication==='released').map(c=>c.candidateId).sort(),committed.candidates.filter(c=>c.publication==='released').map(c=>c.candidateId).sort());
 const newRows=next.entries.filter(e=>!before.has(e.starId));
 assert.deepEqual(newRows.map(r=>r.starId).sort(),[...NEW_CANDIDATE_IDS].sort());
 assert.deepEqual(projected.artifact,committed);
 assertWithheldOnlySuccessor(committed,next);
 for(const e of newRows){
  assert.deepEqual(e.aiVerification,[]);
  assert.equal(e.sourceAuthentication.status,'UNRESOLVED');
  assert.equal(e.rights.status,'UNRESOLVED');
  assert.deepEqual(projected.artifact.candidates.find(c=>c.candidateId===e.starId),{candidateId:e.starId,publication:'withheld'});
 }
 for(const id of ids){
  const token=tokenOf(id),r=packet.records.find(r=>r.starId===token),e=next.entries.find(e=>e.starId===token);
  assert.ok(r);assert.equal(e.contentDigest,r.contentDigest);
  assert.deepEqual(e.aiVerification,[]);assert.equal(e.sourceAuthentication.status,'UNRESOLVED');assert.equal(e.rights.status,'UNRESOLVED');
  assert.deepEqual(projected.artifact.candidates.find(c=>c.candidateId===token),{candidateId:token,publication:'withheld'});
 }
 // Synthetic fixture demonstrates subtractive complement hold even if
 // editorial base evaluation considers the exact new digest eligible.
 const newTargets=ids.slice(-2).map(tokenOf);
 const oldTargets=Object.keys(PRE_J1_SUP_COMPLEMENT_DIGESTS).map(tokenOf);
 const control=tokenOf(ids[0]);
 const fixture=aiFixtureTexts(V3_LIBRARY,inputs.packet,{approve:[control,...newTargets,...oldTargets]});
 const res=new Map(v3AiReleaseEvaluator.evaluate({...fixture,now:Date.parse('2026-12-31T00:00:00Z')}).records.map(r=>[r.starId,r]));
 assert.equal(res.get(control).eligible,true);
 for(const t of oldTargets)assert.equal(res.get(t).eligible,true);
 for(const t of newTargets){assert.equal(res.get(t).eligible,false);assert.ok(res.get(t).reasons.includes(J1_SUP_COMPLEMENT_HELD));}
 assert.equal(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'),inputs.aiLedger);
 console.log('WITHHELD projection only',JSON.stringify({oldLedger:historical.entries.length,projectedLedger:next.entries.length,projectedReleased:projected.artifact.candidates.filter(c=>c.publication==='released').length,projectedWithheld:projected.artifact.candidates.filter(c=>c.publication==='withheld').length}));
});
