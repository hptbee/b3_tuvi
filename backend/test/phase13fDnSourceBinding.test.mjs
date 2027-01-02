import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { cohortRecords, servedUnderOf, verifyMajorCt13ExplicitCandidate } from '../src/knowledge/v3Release/v3Inputs.js';
import { MAJOR_COMPLETION_COHORTS } from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import { reviewedDigest } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';

const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const pin=MAJOR_COMPLETION_COHORTS.find(x=>x.cohortId==='major-p13f-p2br-dn-ext-4');
const cohort=JSON.parse(read(pin.cohort));
const units=JSON.parse(read(pin.units)).units;
const EXPECTED={
 "P2:thai_duong:phu_the:4": [
  "192306340942a5582b3e183a2d5496b893926f70354b7e29c967f5d8efbdcfaf",
  "027f33364548b8cdb8480539774042a8fbbbdc3d309c2c282e1f2b41e43a68ba",
  "359fc7ce30f07e55e72b8447ac9b374611726b30f5133ce6a4e70b37ac2392c2",
  "cf6d367eb14721e4180bbe1cdd50251cec88783b4aa41e7af1351350407bfe4a"
 ],
 "P2:thai_duong:dien_trach:4": [
  "0583511dbf181086747a6f384cf0069ff62cb848a0a57f5c50760c6cb2cba912",
  "1bf1b4783ee59df71f05fc3854da5e46bd26a94b4ba127e2812673a9542ae061",
  "5ba8c9b5b1e71abedede9db0bb3cb2626a8f9a21aba9b4be4e65c5e3825f6ab9",
  "83e461eb248ebd47d32067ff4b460e0d4e89d2663d152653006e125751cf6006"
 ],
 "P2:thai_duong:phu_mau:3": [
  "69ae9ca78cb48dcefbb39cd2b5578e49a862d9de73a195aae5bc06936ce9718c",
  "fa2d7b920b565dc61a00c47bea8fe65fc7bd8ccbb32a35e4aabd98afdcd64d0e",
  "f191a12cb0b382cd31e047b5192a183dc24537eec67b20247d2afac96fd57790",
  "072e03cc650c937e0eb84527864e20a4f3ee201b12b8b180bcad4e1671289faa"
 ],
 "P2:thai_duong:phu_mau:4": [
  "a2bf92648c2c09a30efa2a57258b86a5e8b5e8df10d3206021df90cf831f6d54",
  "aad94316efddd609cfa2b20f672ba7e84f2dc81d7d83cffb48d0e6f23367cbf7",
  "ac58b70b2e872aef2d9522e3d04d066ecf879bdfa025288590e3af16dc64d512",
  "f6380ee925527256f753caceb4d9ecda5fdedbab75fa9c9af57ae6a88af7c276"
 ]
};
const DN_KEY='MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01';
const DN_REF='DECISION-RECORD:P2BR-DN-EXT';
const DN_SHA='93c8eb6ec0cbd95df4de66aa5b24c23dc489af366eb1d2bb4043816df8286ccd';
const refsOf=c=>[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(id=>cohort.sources.find(s=>s.id===id));
test('exact four pinned draft source units derive served-under citations without publication or authority changes',()=>{
 const archive='backend/src/knowledge/v3Release/v3-release.v1.json';
 const before=read(archive);
 const records=cohortRecords(read,pin);
 assert.deepEqual(records.map(r=>r.definition.unitId),pin.unitIds);
 for(const [i,u] of units.entries()){
  const r=records[i], c=cohort.candidates[i];
  const [sourceRevision,contentDigest,staleSourceRevision,staleContentDigest]=EXPECTED[u.unitId];
  assert.equal(r.sourceRevision,sourceRevision);
  assert.equal(r.contentDigest,contentDigest);
  assert.equal(pin.definitions[u.unitId],sourceRevision);
  assert.equal(pin.contentDigests[u.unitId],contentDigest);
  assert.notEqual(r.sourceRevision,staleSourceRevision);
  assert.notEqual(r.contentDigest,staleContentDigest);
  assert.deepEqual(r.editorialDefinition.servedUnder,c.servedUnder);
  assert.ok(r.editorialDefinition.servedUnder.decisions.includes(DN_KEY));
  assert.ok(r.editorialDefinition.servedUnder.adoptionRecordSha256s.includes(DN_SHA));
  assert.equal(r.definition.sourceAuthentication,'UNRESOLVED');
  assert.equal(r.definition.rights,'UNRESOLVED');
  assert.equal(r.definition.lineage.sourceRefs.find(x=>x.id===DN_REF).sha256,DN_SHA);
 }
 // Candidate source derivation performs no write to the public release.
 assert.equal(read(archive),before);
});
test('wrong scope, grade, host pair, raw AST, decision key and source hash remain rejected',()=>{
 const u=units[0],c=cohort.candidates[0],refs=refsOf(c);
 const verify=(u,c,refs,p=pin)=>verifyMajorCt13ExplicitCandidate(read,u,c,refs,cohort.sources,p);
 verify(u,c,refs);
 for(const mutate of [
  x=>{x.palace='quan_loc';},
  x=>{x.condition.items[1].grades=['M'];},
  x=>{x.condition.items[0].stars.push('thai_am');},
  x=>{x.blockers[0]='MDC-P2BR-DN-EXT/1#UNKNOWN';},
  x=>{x.blockers[0]='MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01';},
  x=>{x.notes='changed input';}
 ]){
  const bad=structuredClone(u);mutate(bad);
  assert.notEqual(reviewedDigest(bad),reviewedDigest(u));
  assert.throws(()=>verify(bad,c,refs),/V3_MAJOR_CT13_SCOPE/);
 }
 assert.throws(()=>verify(u,c,refs,{...pin,cohortId:'other'}),/V3_MAJOR_CT13_SCOPE/);
 assert.throws(()=>verify(u,c,refs.filter(r=>r.id!==DN_REF)),/V3_MAJOR_CT13_SOURCE_SCOPE/);
 const badRef=refs.map(r=>r.id===DN_REF?{...r,sha256:'a'.repeat(64)}:r);
 assert.throws(()=>verify(u,c,badRef),/V3_MAJOR_CT13_SOURCE_SCOPE/);
 const badPath=refs.map(r=>r.id===DN_REF?{...r,path:'docs/planning/adoption/v2/CT13-06-J1-SUP.ai-delegated.v2.json'}:r);
 assert.throws(()=>verify(u,c,badPath),/V3_MAJOR_CT13_SOURCE_SCOPE/);
 // Scope-009 mapping cannot make a mutated raw unit serve under the adopted key.
 const bad=structuredClone(u);bad.condition.items[1].grades=['M'];
 assert.throws(()=>servedUnderOf(read,c,bad,new Map(cohort.sources.map(s=>[s.id,s]))));
});
test('Phụ Mẫu J2:818 and exact section-scope notice cannot be dropped',()=>{
 const u=units.find(x=>x.palace==='phu_mau'),c=cohort.candidates.find(x=>x.unitId===u.unitId),refs=refsOf(c);
 verifyMajorCt13ExplicitCandidate(read,u,c,refs,cohort.sources,pin);
 assert.throws(()=>verifyMajorCt13ExplicitCandidate(read,u,c,refs.filter(r=>r.id!=='J2-818'),cohort.sources,pin),/V3_MAJOR_CT13_SOURCE_SCOPE/);
 const bad=structuredClone(c);bad.editorial.relationNoticeVi='Không có thông báo.';
 assert.throws(()=>verifyMajorCt13ExplicitCandidate(read,u,bad,refs,cohort.sources,pin),/V3_MAJOR_CT13_SOURCE_SCOPE/);
});
