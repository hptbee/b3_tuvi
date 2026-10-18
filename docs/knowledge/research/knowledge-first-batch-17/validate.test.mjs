import '../knowledge-first-batch-13/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkCensus,checkPreparation,validateInventory} from './validate-inventory.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-17';
const read=p=>JSON.parse(fs.readFileSync(`${dir}/${p}`,'utf8'));
test('consolidation reconciles all cells, comparisons and separate internal claim metadata',()=>{assert.deepEqual(validateInventory(),{cells:168,contextual:79,comparisonObjects:94,sourceReviewCandidates:0});});
test('maturity view cannot omit cells, duplicate identities or promote research approval',()=>{
 const index=read('index-snapshot.json'),census=read('cell-maturity.json');checkCensus(index,census);
 const duplicate=structuredClone(census);duplicate.cells[0]=structuredClone(duplicate.cells[1]);assert.throws(()=>checkCensus(index,duplicate));
 const missing=structuredClone(census);missing.cells.pop();assert.throws(()=>checkCensus(index,missing));
 const promoted=structuredClone(census);promoted.cells[0].sourceReviewedResearch=true;assert.throws(()=>checkCensus(index,promoted));
});
test('screening a scope cannot silently create a selected candidate or reviewer verdict',()=>{
 const p=read('source-review-preparation.json');checkPreparation(p);
 const bad=structuredClone(p);bad.screenedScopes[0].reviewVerdict='APPROVED';assert.throws(()=>checkPreparation(bad));
 const activated=structuredClone(p);activated.activation=true;assert.throws(()=>checkPreparation(activated));
});
