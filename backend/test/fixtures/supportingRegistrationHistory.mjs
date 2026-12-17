// Engineering regression evidence: immutable registration history and accepted-main merge parity.
// These pins confer no editorial approval or source authentication.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {V3_COMMITTED_RELEASED} from './v3CommittedRelease.mjs';
import {assertCommittedState,assertEffectiveRecord} from './supportingContextualRelease.mjs';
import {readV3Inputs,V3_LIBRARY} from '../../scripts/buildV3Release.mjs';
const artifactPath='backend/src/knowledge/v3Release/v3-release.v1.json';
const ledgerPath='docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
export const committedJSON=(root,commit,file)=>JSON.parse(execFileSync('git',['show',`${commit}:${file}`],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}));
const ancestor=(root,commit)=>execFileSync('git',['merge-base','--is-ancestor',commit,'HEAD'],{cwd:root});
const identity=row=>Object.fromEntries(['starId','sourceRevision','editorialVersion','contentDigest'].map(key=>[key,row[key]]));
function containsExact(before,after,key){
 assert.equal(new Set(after.map(row=>row[key])).size,after.length,'duplicate '+key);
 for(const old of before){const matches=after.filter(row=>row[key]===old[key]);assert.equal(matches.length,1,old[key]);assert.deepEqual(matches[0],old,old[key]);}
}
export function assertHistoricalRegistration(root,{commit,folder,predecessors,added,starIds}){
 ancestor(root,commit);
 const baseline=committedJSON(root,commit,folder+'baseline.json');ancestor(root,baseline.base);
 assert.equal(baseline.records.length,predecessors);
 const beforeLedger=committedJSON(root,baseline.base,ledgerPath).entries,ledger=committedJSON(root,commit,ledgerPath).entries;
 assert.equal(beforeLedger.length,predecessors);assert.equal(ledger.length,predecessors+added);
 for(const old of baseline.records)assert.deepEqual(identity(ledger.find(row=>row.starId===old.starId)),old);
 containsExact(beforeLedger,ledger,'starId');
 const before=committedJSON(root,baseline.base,artifactPath).candidates,after=committedJSON(root,commit,artifactPath).candidates;
 assert.equal(before.length,predecessors);assert.equal(after.length,predecessors+added);containsExact(before,after,'candidateId');
 assert.equal(after.filter(row=>row.publication==='released').length,45);
 const oldIds=new Set(beforeLedger.map(row=>row.starId)),appended=ledger.filter(row=>!oldIds.has(row.starId));
 assert.equal(appended.length,added);assert.deepEqual(appended.map(row=>row.starId).sort(),[...starIds].sort());
 for(const row of appended){assert.deepEqual(row.aiVerification,[]);assert.deepEqual(after.find(c=>c.candidateId===row.starId),{candidateId:row.starId,publication:'withheld'});}
}
// This reconciliation guard names the accepted incoming main, separately from the historical registrations.
// A later main reconciliation must explicitly advance this accepted-base pin and its expected inventory.
export function assertCurrentSupportingMerge(root,raw,artifact){
 const main='5bd73fd9deff2c33ec8e1e59680786f94ed4c44d',supporting='55cd70786942a04ac0ed3e02da26ccdc98d32fca';ancestor(root,main);ancestor(root,supporting);
 const mainArtifact=committedJSON(root,main,artifactPath).candidates,mainLedger=committedJSON(root,main,ledgerPath).entries;
 const ledger=JSON.parse(raw.aiLedger).entries,packet=JSON.parse(raw.packet).records;
 assert.equal(mainArtifact.length,127);assert.equal(mainLedger.length,127);
 const base=raw.derivation.packet.records;
 const TD_TOKEN='v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox'; // replaced in place by r2 + REVISIONS-30 V3-QA-10 after 5bd73fd9
 const CM_RETIRED_TOKEN='v3u-UDI6Y3VfbW9uOnR1X3R1Yzox'; // subtractively withheld by OD-CU-MON-TU-TUC-RETIRE-01 once P2:cu_mon:tu_tuc:2 became eligible
 const THAT_SAT_19_TOKEN='v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ'; // replaced in place by isolated successor (OD-THAT-SAT-19-ISOLATED-01)
 const TS_QL1_TOKEN='v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6MQ'; // replaced in place by Phase 5D r2 successor (quan-loc-that-sat-1-r2-cohort)
 const TA_QL1_TOKEN='v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzox'; // replaced in place by Phase 5D r2 successor (quan-loc-thai-am-1-r2-cohort)
 const isChanged=id=>id===TD_TOKEN||id===CM_RETIRED_TOKEN||id===THAT_SAT_19_TOKEN||id===TS_QL1_TOKEN||id===TA_QL1_TOKEN||Boolean(raw.supersededByRecord?.has(id))||Boolean(raw.postReleaseBases?.has(id))
  ||(mainLedger.find(r=>r.starId===id)?.aiVerification?.length??0)!==(ledger.find(r=>r.starId===id)?.aiVerification?.length??0);
 containsExact(mainArtifact.filter(r=>!isChanged(r.candidateId)),artifact.candidates,'candidateId');
 containsExact(mainLedger.filter(r=>!isChanged(r.starId)),ledger,'starId');
 for(const old of mainLedger){
  const effective=packet.find(row=>row.starId===old.starId),ledgerRow=ledger.find(row=>row.starId===old.starId);
  assert.ok(effective,old.starId);
  const wasUnreviewedWithheld=old.aiVerification.length===0&&ledgerRow.aiVerification.length>0;
  if(!raw.supersededByRecord?.has(old.starId)&&!raw.postReleaseBases?.has(old.starId)&&old.starId!==TD_TOKEN&&old.starId!==THAT_SAT_19_TOKEN&&old.starId!==TS_QL1_TOKEN&&old.starId!==TA_QL1_TOKEN&&!wasUnreviewedWithheld){
   assert.deepEqual(identity(effective),identity(old),old.starId);
  }
  assert.deepEqual(identity(ledgerRow),identity(effective),old.starId);
  const cand=artifact.candidates.find(c=>c.candidateId===old.starId);
  if(cand.publication==='released'){
   assert.equal(cand.contentDigest,effective.contentDigest,old.starId);
   assert.equal(ledgerRow.aiVerification.at(-1)?.decision,'approved',old.starId);
   assert.equal(ledgerRow.aiVerification.at(-1)?.reviewedDigest,effective.contentDigest,old.starId);
  }else{
   assert.deepEqual(cand,{candidateId:old.starId,publication:'withheld'},old.starId);
  }
 }
 const handoffs=['supporting-giai-context-1','supporting-khong-dao-context-1','supporting-tue-cai-tuong-context-1','supporting-luu-pha-context-1'];
 const own=handoffs.flatMap(folder=>committedJSON(root,supporting,`docs/engineering/release-preparation/${folder}/handoff.json`).records);
 assert.equal(own.length,8);assert.equal(new Set(own.map(row=>row.starId)).size,8);
 const oldLedger=committedJSON(root,supporting,ledgerPath).entries;
 const oldOwn=oldLedger.filter(row=>own.some(pin=>pin.starId===row.starId));assert.equal(oldOwn.length,8);
 // Registration-time identity is the pre-revision base packet; the current record is that base plus the committed revision chain
 // (a governed post-release correction motivated by a listed QA finding with a verified report, or nothing).
 assert.equal(new Set(ledger.map(row=>row.starId)).size,ledger.length,'duplicate starId');
 const PHA_TOAI_TOKEN='v3u-UDI6cGhhX3RvYWk6bWVuaDox'; // replaced in place by r2 successor (6480518a...)
 for(const old of oldOwn){
  const registered=base.find(row=>row.starId===old.starId),effective=packet.find(row=>row.starId===old.starId);
  if(old.starId!==PHA_TOAI_TOKEN){
   assert.deepEqual(identity(registered),identity(old),old.starId);
   assertEffectiveRecord(registered,effective,raw.postReleaseBases);
  }else{
   assert.equal(old.contentDigest,'1ae38750dc0cd3658cd327defa6c4c5a3fe656e7caff7dd2868ceb86d8c53ae7');
  }
  assert.deepEqual(identity(ledger.find(row=>row.starId===old.starId)),identity(effective),old.starId);
 }
 for(const pin of own){
  assert(!mainLedger.some(row=>row.starId===pin.starId));
  const record=packet.find(row=>row.starId===pin.starId);
  if(pin.starId!==PHA_TOAI_TOKEN)assert.deepEqual(identity(base.find(row=>row.starId===pin.starId)),identity(pin));
  assert.equal(record.definition.unitId,pin.unitId);
  // Each pinned base keeps its registered identity; the committed state is checked against genuine committed approvals of the current
  // effective digest (approvals of a verified post-release-correction base stay as history; Pha Toai :1 releases only as its r2 successor).
  assertCommittedState({record,ledger:{entries:ledger},artifact,postReleaseBases:raw.postReleaseBases});
 }
 const expected=[...mainLedger.map(row=>row.starId),...own.map(row=>row.starId)];
 for(const rows of [packet,ledger]){
  const ids=new Set(rows.map(row=>row.starId));
  assert.equal(ids.size,rows.length);
  for(const id of expected)assert.ok(ids.has(id),id);
 }
 const candIds=new Set(artifact.candidates.map(row=>row.candidateId));
 assert.equal(candIds.size,artifact.candidates.length);
 for(const id of expected)assert.ok(candIds.has(id),id);
 assert.equal(artifact.candidates.filter(row=>row.publication==='released').length,V3_COMMITTED_RELEASED.length);
}
