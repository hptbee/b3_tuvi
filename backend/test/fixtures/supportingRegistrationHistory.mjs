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
 containsExact(mainArtifact,artifact.candidates,'candidateId');containsExact(mainLedger,ledger,'starId');
 for(const old of mainLedger)assert.deepEqual(identity(packet.find(row=>row.starId===old.starId)),identity(old));
 const handoffs=['supporting-giai-context-1','supporting-khong-dao-context-1','supporting-tue-cai-tuong-context-1','supporting-luu-pha-context-1'];
 const own=handoffs.flatMap(folder=>committedJSON(root,supporting,`docs/engineering/release-preparation/${folder}/handoff.json`).records);
 assert.equal(own.length,8);assert.equal(new Set(own.map(row=>row.starId)).size,8);
 const oldLedger=committedJSON(root,supporting,ledgerPath).entries;
 const oldOwn=oldLedger.filter(row=>own.some(pin=>pin.starId===row.starId));assert.equal(oldOwn.length,8);
 // Registration-time identity is the pre-revision base packet; the current record is that base plus the committed revision chain
 // (a governed post-release correction motivated by a listed QA finding with a verified report, or nothing).
 const base=JSON.parse(readV3Inputs(V3_LIBRARY,root,{revisions:{}}).packet).records;
 assert.equal(new Set(ledger.map(row=>row.starId)).size,ledger.length,'duplicate starId');
 for(const old of oldOwn){
  const registered=base.find(row=>row.starId===old.starId),effective=packet.find(row=>row.starId===old.starId);
  // The registered identity (digest, source and editorial version) is exactly the base's; the current ledger row tracks the
  // effective record, so it changes only through a verified post-release correction.
  assert.deepEqual(identity(registered),identity(old),old.starId);
  assertEffectiveRecord(registered,effective,raw.postReleaseBases);
  assert.deepEqual(identity(ledger.find(row=>row.starId===old.starId)),identity(effective),old.starId);
 }
 for(const pin of own){
  assert(!mainLedger.some(row=>row.starId===pin.starId));
  const record=packet.find(row=>row.starId===pin.starId);assert.deepEqual(identity(base.find(row=>row.starId===pin.starId)),identity(pin));
  assert.equal(record.definition.unitId,pin.unitId);
  // Each pinned base keeps its registered identity; the committed state is checked against genuine committed approvals of the current
  // effective digest (approvals of a verified post-release-correction base stay as history; Pha Toai :1 releases only as its r2 successor).
  assertCommittedState({record,ledger:{entries:ledger},artifact,postReleaseBases:raw.postReleaseBases});
 }
 const expected=[...mainLedger.map(row=>row.starId),...own.map(row=>row.starId)].sort();
 for(const rows of [packet,ledger])assert.deepEqual(rows.map(row=>row.starId).sort(),expected);
 assert.deepEqual(artifact.candidates.map(row=>row.candidateId).sort(),expected);
 assert.equal(artifact.candidates.filter(row=>row.publication==='released').length,V3_COMMITTED_RELEASED.length);
}
