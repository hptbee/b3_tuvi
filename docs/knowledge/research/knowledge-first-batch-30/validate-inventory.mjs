// Bounded consolidation adapter; frozen Batch17 census/preparation contracts reused.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {checkCensus,checkPreparation} from '../knowledge-first-batch-17/validate-inventory.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-30';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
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
export function checkDimensions(data,index,census){
 const nav=read('docs/knowledge/research/knowledge-first-batch-2/major-star-palace-index.json');assert.equal(data.rows.length,26);assert.equal(new Set(data.rows.map(r=>`${r.kind}:${r.id}`)).size,26);
 const all=index.recordFiles.flatMap(file=>read(file).records);
 for(const [kind,items,key,axis,den]of [['star',nav.stars,'starId',1,12],['palace',nav.palaces,'palaceId',0,14]])for(const item of items){
  const r=data.rows.find(r=>r.kind===kind&&r.id===item[key]);assert.ok(r);const cells=census.cells.filter(c=>c.cellId.split(':')[axis]===item[key]);const ids=cells.flatMap(c=>c.recordIds),records=all.filter(x=>ids.includes(x.recordId));
  assert.deepEqual(r.A_contextCoverage,{contextual:cells.filter(c=>c.recordIds.length).length,denominator:den});assert.equal(r.B_semanticDocumentation.cellsWithConditionModifierExceptionFields,cells.filter(c=>c.qualities.includes('CONDITIONAL_CONTEXT_DOCUMENTED_NOT_SEMANTICALLY_APPROVED')).length);assert.equal(r.B_semanticDocumentation.acceptedSemanticCompleteness,'NOT_DERIVABLE_FROM_FIELD_PRESENCE');
  assert.equal(r.C_sourceComparison.historicallyAttributedComparedCells,cells.filter(c=>c.qualities.includes('HISTORICALLY_AUTHORED_COMPARED_WITH_IDENTITY_AND_SCOPE_LIMITS')).length);assert.equal(r.C_sourceComparison.independentExactTotal,null);assert.equal(r.D_newInterpretationReadiness.eligibleNewCandidates,0);
  assert.equal(r.E_conflicts.historicalConflictingStatusCells,cells.filter(c=>c.qualities.includes('HISTORICAL_CONFLICTING_STATUS')).length);assert.equal(r.E_conflicts.questionFlaggedCells,cells.filter(c=>c.qualities.includes('HAS_HISTORICAL_QUESTION_FLAGS')).length);
  assert.equal(r.F_researchVerification.records,records.length);assert.equal(r.F_researchVerification.sourceReviewNotExecuted,records.filter(r=>r.status.sourceReview==='not_executed').length);assert.equal(r.F_researchVerification.runtimeNotRequested,records.filter(r=>r.status.runtimeApproval==='not_requested').length);
 }
}
export function validateSupplement(){
 const index=read(`${dir}/index-snapshot.json`),census=read(`${dir}/cell-maturity.json`),a=read(`${dir}/assessment-evidence.json`);checkDimensions(read(`${dir}/quality-dimensions.json`),index,census);
 const records=index.recordFiles.flatMap(file=>read(file).records),flagged=records.filter(r=>r.contradicts.length).map(r=>r.recordId);assert.deepEqual(a.questionFlaggedRecordIds,flagged);assert.equal(a.questionFlaggedRecords,flagged.length);assert.equal(a.historicalIndependentExactComparisonTotal,null);assert.equal(a.newIndependentExactAuthoredComparisons,0);
 const registry=read('docs/knowledge/sources.json'),s=read(`${dir}/source-independence-evidence.json`);assert.equal(s.sourceCount,registry.sources.length);assert.equal(s.editionCount,registry.editions.length);assert.deepEqual(s.editionsAsStored,registry.editions.map(e=>({editionId:e.editionId,authenticated:e.authenticated??null,originalEditionAuthenticated:e.originalEditionAuthenticated??null,textCollatedAgainstOriginal:e.textCollatedAgainstOriginal??null})));assert.equal(s.newSources,0);
 const domain=read(`${dir}/domain-readiness-evidence.json`);assert.equal(domain.domains.length,17);assert.equal(new Set(domain.domains.map(d=>d.domain)).size,17);for(const d of domain.domains)for(const k of ['calculationOrImplementation','researchDocumentation','sourceReviewState','runtimeState','publicState','basis'])assert.ok(d[k]);
 return {dimensions:26,domainRows:17,questionFlaggedRecords:flagged.length};
}
