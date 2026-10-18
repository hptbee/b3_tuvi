import '../knowledge-first-batch-12/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory} from './validate.mjs';
import {buildIndex} from './refresh-index.mjs';
test('Batch13 must protect the actually merged Batch12 packet',()=>{
 const e=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-13/evidence.json','utf8'));checkHistory(e,13);
 const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-12/source-review-preparation.json'];assert.throws(()=>checkHistory(bad,13));
});
test('zero-record research checkpoints preserve counts without inventing coverage',()=>{
 const old=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-12/index-snapshot.json','utf8'));
 const loaded=old.recordFiles.flatMap(file=>JSON.parse(fs.readFileSync(file,'utf8')).records.map(record=>({file,record})));
 const index=buildIndex(loaded,old,13);assert.equal(index.metrics.persistedRecords,85);assert.equal(index.metrics.contextualCells,65);assert.equal(index.metrics.newBatch13Cells,0);assert.equal(index.metrics.newBatch13Records,0);
 assert.throws(()=>buildIndex(loaded,old,18));
});

import {checkConflictPairs} from './validate.mjs';
test('comparison audit rejects duplicated witness locators and undocumented unavailable counterparts',()=>{
 const audit=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-13/conflict-scope-audit.json','utf8'));checkConflictPairs(audit);
 const bad=structuredClone(audit);bad.cases[0].counterpart=structuredClone(bad.cases[0].primary);assert.throws(()=>checkConflictPairs(bad),/Identical paired spans/);
 const missing=structuredClone(audit);missing.cases[0].counterpart=null;assert.throws(()=>checkConflictPairs(missing),/Missing unavailable/);
});
