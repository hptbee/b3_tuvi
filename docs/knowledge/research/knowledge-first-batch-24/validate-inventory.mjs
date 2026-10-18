// Bounded consolidation adapter; frozen Batch17 census/preparation contracts reused.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {checkCensus,checkPreparation} from '../knowledge-first-batch-17/validate-inventory.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-24';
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
export function checkSupporting(data){
 assert.equal(data.indexedRecordsAdded,0);assert.equal(data.majorStarDenominator,168);assert.equal(data.findings.length,8);assert.equal(new Set(data.findings.map(f=>f.findingId)).size,8);
 for(const f of data.findings){assert.equal(f.sourceReview,'not_executed');assert.equal(f.runtimeApproval,'not_requested');assert.equal(f.publicRelease,'withheld_closed');assert.equal(f.sourceRelationship,'SAME_SOURCE_FAMILY');assert.ok(f.meaningVi&&f.unknowns);}
}
