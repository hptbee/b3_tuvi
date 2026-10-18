import '../knowledge-first-batch-18/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateInventory} from './validate-inventory.mjs';
import {checkHistory} from '../knowledge-first-batch-18/validate.mjs';
test('Batch20 inventory includes new contexts while keeping authored comparison and approvals separate',()=>{
 assert.deepEqual(validateInventory(),{cells:168,contextual:89,comparisonObjects:104,sourceReviewCandidates:0});
 const a=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-20/assessment-evidence.json','utf8'));
 assert.equal(a.historicallyAttributedAuthoredComparisonObjects,46);assert.equal(a.existingInternalRegistry.publiclyWithheld,14);assert.equal(a.researchSourceReviewStates.not_executed,109);assert.equal(a.dispositions.open,20);assert.equal(a.metrics.cellsWithContradictionFlags,19);
});
test('Batch20 cannot omit the committed Batch19 records or its two newly tracked questions',()=>{
 const e=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-20/evidence.json','utf8'));checkHistory(e,20);
 for(const file of ['knowledge-records.json','dispositions.json']){const bad=structuredClone(e);delete bad.historicalSnapshots[`docs/knowledge/research/knowledge-first-batch-19/${file}`];assert.throws(()=>checkHistory(bad,20));}
});
