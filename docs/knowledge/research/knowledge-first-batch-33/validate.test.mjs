import '../knowledge-first-batch-32/validate.test.mjs';
import test from 'node:test';import fs from 'node:fs';import assert from 'node:assert/strict';
import {checkScreen,checkConsolidation,validatePreflight} from './validate-preflight.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-33',read=p=>JSON.parse(fs.readFileSync(`${dir}/${p}`,'utf8'));
test('screening cannot invent eligibility, missing criteria, quotation edits or independent fixtures',()=>{
 const x=read('source-review-preflight.json');checkScreen(x);
 for(const mutate of [d=>d.eligibleCandidateCount=1,d=>d.screenedScopes[0].criteria.pop(),d=>d.screenedScopes[0].criteria[8].result='PASS',d=>d.screenedScopes[0].exactQuotation+='。',d=>d.screenedScopes[0].fixtureDesignApproaches.expertVerifiedCasesClaimed=1,d=>d.screenedScopes[0].fixtureDesignApproaches.independentDesignCompleted=true,d=>d.screenedScopes[0].sourceIdentity.sourceId='invented']){const d=structuredClone(x);mutate(d);assert.throws(()=>checkScreen(d));}
});
test('consolidation distinguishes readable, layer-analysis and standalone-blocked cells without changing index',()=>{
 const x=read('inventory.json');checkConsolidation(x);for(const mutate of [d=>d.remainingCells.pop(),d=>d.metrics.newIndependentExactComparisons=46,d=>d.metrics.remainingNoStandaloneEvidence=17,d=>d.metrics.eligibleNewCandidates=1]){const d=structuredClone(x);mutate(d);assert.throws(()=>checkConsolidation(d));}
 assert.deepEqual(validatePreflight(),{screenedScopes:4,criteriaEvaluated:40,eligibleCandidates:0,remainingCells:17,canonicalIndexUnchanged:true,newBindings:0});
});
