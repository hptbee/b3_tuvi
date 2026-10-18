// Bounded consolidation integrity checks, not source approval or a runtime registry.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const root='docs/knowledge/research',dir=`${root}/knowledge-first-batch-17`;
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sorted=a=>[...a].sort();
export function checkCensus(index,census){
 const nav=read(`${root}/knowledge-first-batch-2/major-star-palace-index.json`).cells;
 assert.equal(census.cells.length,nav.length);assert.equal(new Set(census.cells.map(c=>c.cellId)).size,nav.length,'Duplicate maturity cell');
 assert.deepEqual(sorted(census.cells.map(c=>c.cellId)),sorted(nav.map(c=>c.cellId)));
 for(const cell of census.cells){
  const ids=index.cells.find(c=>c.cellId===cell.cellId)?.recordIds??[];
  assert.deepEqual(sorted(cell.recordIds),sorted(ids));
  assert.equal(cell.qualities.includes('LOCATOR_ONLY'),ids.length===0);
  assert.equal(cell.qualities.includes('CONTEXT_MAPPED'),ids.length>0);
  assert.equal(cell.reviewCandidate,false);assert.equal(cell.sourceReviewedResearch,false);assert.equal(cell.publicPermission,'unchanged_closed');
 }
}
export function checkPreparation(p){
 assert.equal(p.status,'NO_ELIGIBLE_CANDIDATE');assert.equal(p.candidateCount,0);assert.equal(p.proposedClaimId,null);assert.equal(p.newSourceApprovals,0);assert.equal(p.activation,false);
 assert.equal(p.screenedScopes.length,2);
 for(const scope of p.screenedScopes){assert.equal(scope.eligible,false);assert.equal(scope.reviewVerdict,null);assert.equal(scope.entryCriteria.length,10);assert.deepEqual(sorted(scope.entryCriteria.map(c=>c.criterion)),sorted([1,2,3,4,5,6,7,8,9,10]));assert.ok(scope.entryCriteria.some(c=>c.result==='NOT_MET'));}
}
export function validateInventory(){
 const index=read(`${dir}/index-snapshot.json`),census=read(`${dir}/cell-maturity.json`),assessment=read(`${dir}/assessment-evidence.json`);
 checkCensus(index,census);checkPreparation(read(`${dir}/source-review-preparation.json`));assert.deepEqual(assessment.metrics,index.metrics);
 const records=index.recordFiles.flatMap(p=>read(p).records);assert.equal(records.length,assessment.metrics.persistedRecords);
 const counts=values=>Object.fromEntries([...new Set(values)].map(v=>[v,values.filter(x=>x===v).length]));
 assert.deepEqual(assessment.qualityCountsNonExclusive,counts(census.cells.flatMap(c=>c.qualities)));
 const contextual=census.cells.filter(c=>c.recordIds.length);
 assert.deepEqual(assessment.starContextualCells,counts(contextual.map(c=>c.cellId.split(':')[1])));assert.deepEqual(assessment.palaceContextualCells,counts(contextual.map(c=>c.cellId.split(':')[0])));
 assert.deepEqual(assessment.researchSourceReviewStates,counts(records.map(r=>r.status.sourceReview)));assert.deepEqual(assessment.researchRuntimeApprovalStates,counts(records.map(r=>r.status.runtimeApproval)));
 const comps=index.recordFiles.flatMap(p=>read(p.replace('knowledge-records.json','comparisons.json')).comparisons.map(c=>({file:p.replace('knowledge-records.json','comparisons.json'),c})));
 const inventory=read(`${dir}/comparison-inventory.json`).comparisons;
 assert.equal(inventory.length,comps.length);assert.equal(new Set(inventory.map(c=>`${c.file}:${c.comparisonId}`)).size,comps.length);
 for(const {file,c}of comps){const match=inventory.find(x=>x.file===file&&x.comparisonId===c.comparisonId);assert.ok(match);assert.deepEqual(match.recordIds,c.recordIds);assert.equal(match.kindAsStored,c.kind??null);}
 assert.equal(assessment.comparisonObjects,comps.length);assert.deepEqual(assessment.comparisonKindsAsStored,counts(comps.map(({c})=>c.kind??'LEGACY_UNTYPED')));
 assert.equal(assessment.historicallyAttributedAuthoredComparisonObjects,comps.filter(({c})=>c.kind==='authored_comparison'||c.status?.startsWith('COMPARED_')).length);
 const claims=read('docs/knowledge/interpretation-claims.json').claims;
 assert.deepEqual(assessment.existingInternalRegistry,{claims:claims.length,AI_CROSS_REVIEWED:claims.filter(c=>c.sourceReviewStatus==='AI_CROSS_REVIEWED').length,approvedForInterpretation:claims.filter(c=>c.approvedForInterpretation===true).length,publiclyWithheld:claims.filter(c=>c.releasePermission==='withheld').length,expertVerified:claims.filter(c=>c.expertVerified===true).length});
 for(const {file,sha256LF}of read(`${dir}/architecture-read-evidence.json`).files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')).digest('hex'),sha256LF);
 return {cells:census.cells.length,contextual:contextual.length,comparisonObjects:comps.length,sourceReviewCandidates:0};
}
