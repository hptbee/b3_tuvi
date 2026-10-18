import '../knowledge-first-batch-23/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory} from '../knowledge-first-batch-22/validate.mjs';
import {validateInventory,checkSupporting} from './validate-inventory.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-24',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('final census reconciles all168cells and independent/internal approvals separately',()=>{
 assert.deepEqual(validateInventory(),{cells:168,contextual:113,comparisonObjects:128,sourceReviewCandidates:0});
 const e=read(`${dir}/evidence.json`);checkHistory(e,24);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-23/knowledge-records.json'];assert.throws(()=>checkHistory(bad,24));
 const a=read(`${dir}/assessment-evidence.json`);assert.equal(a.existingInternalRegistry.publiclyWithheld,14);assert.equal(a.researchSourceReviewStates.not_executed,133);assert.equal(a.researchRuntimeApprovalStates.not_requested,133);assert.equal(a.dispositions.open,20);
});
test('supporting-star documentation cannot add cells, alter denominator or approve research',()=>{
 const d=read(`${dir}/supporting-context-evidence.json`);checkSupporting(d);
 for(const [key,value]of [['indexedRecordsAdded',8],['majorStarDenominator',176]]){const bad=structuredClone(d);bad[key]=value;assert.throws(()=>checkSupporting(bad));}
 const bad=structuredClone(d);bad.findings[0].runtimeApproval='approved';assert.throws(()=>checkSupporting(bad));
});
