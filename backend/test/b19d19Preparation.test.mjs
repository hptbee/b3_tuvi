import test from 'node:test';
import assert from 'node:assert/strict';
import {checkPreparation,readPreparation,readObservation} from '../scripts/checkB19D19Preparation.mjs';
test('original-image preparation preserves frozen unit and both distinct layers without authority',()=>{
 const result=checkPreparation();assert.equal(result.valid,true,JSON.stringify(result.problems));
 assert.equal(result.adoption,'NONE');assert.equal(result.publication,'WITHHELD');assert.equal(result.unitStatus,'ENCODABLE_PENDING_RESEARCH');
});
test('premature promotion, branch swaps, missing peers and forged authentication fail the preparation check',()=>{
 for(const mutate of [d=>d.status='RESOLVED',d=>d.finalAdoption={adopted:true},d=>d.execution='EXECUTE',d=>d.publication='RELEASED',
  d=>d.proposedUnit.encodeStatus='READY',d=>d.proposedUnit.condition.items[1].branchIds=[10],d=>d.proposedUnit.blockers=[],d=>d.proposedUnit.disputes=[],
  d=>delete d.relatedUnits['M3:menh:thien_dong:04b'],d=>delete d.relatedUnits['M3:menh:thien_dong:13b'],
  d=>d.qaCandidate.contextOnly=false,d=>d.qaCandidate.unitId='M3:menh:thien_dong:qa',d=>d.qaCandidate.branch='亥',d=>d.missingAuthority=[],
  d=>d.compatibility.retirement='APPLIED',d=>d.pins={}]){
  const draft=readPreparation();mutate(draft);assert.equal(checkPreparation(draft).valid,false);
 }
 for(const mutate of [o=>o.humanVerification=true,o=>o.sourceAuthentication='AUTHENTICATED',o=>o.domainReview.ownerAdoption=true,
  o=>o.regions[3].sha256='0'.repeat(64),o=>o.readings[0].exactText='若在酉地庚生人下局',o=>o.readings[0].frames=['0095'],o=>o.contexts=[],o=>o.contexts={},o=>o.readings=[null],o=>o.ownerAdopted=true,o=>o.readings[1].glossVi='Giàu có chắc chắn.',
  o=>o.domainReview.method='HUMAN_AUTHENTICATED',o=>o.contexts[0].url='https://example.invalid/not-w1.jpg',o=>o.contexts[0].sha256='0'.repeat(64),o=>o.edges=[]]){
  const observation=readObservation();mutate(observation);assert.equal(checkPreparation(undefined,observation).valid,false);
 }
});
