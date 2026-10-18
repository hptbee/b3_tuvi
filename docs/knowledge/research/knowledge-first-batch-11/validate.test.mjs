// Reuse fifteen historical research integrity/regression tests unchanged.
import '../knowledge-first-batch-10/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory} from './validate.mjs';
import {buildIndex} from './refresh-index.mjs';
test('Batch11 protects the actual Batch10 checkpoint, not an invented hash manifest',()=>{
 const e=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-11/evidence.json','utf8'));checkHistory(e,11);
 const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-10/knowledge-records.json'];assert.throws(()=>checkHistory(bad,11));
 const falseBase=structuredClone(e);falseBase.originalBaseCommit='0'.repeat(40);assert.throws(()=>checkHistory(falseBase,11));
});
test('new checkpoint builder preserves duplicate-cell and non-cell accounting',()=>{
 const make=(batch,id,subject)=>({file:`docs/knowledge/research/knowledge-first-batch-${batch}/knowledge-records.json`,record:{recordId:id,subject,status:{research:'CONTEXT_MAPPED'},contradicts:[]}});
 const loaded=[make(10,'KRB10-OLD',{starId:'vu_khuc',palaceId:'quan_loc'}),make(11,'KRB11-SAME',{starId:'vu_khuc',palaceId:'quan_loc'}),make(11,'KRB11-METHOD',{terms:['test']})];
 const i=buildIndex(loaded,{},11);assert.equal(i.metrics.newBatch11Records,2);assert.equal(i.metrics.newBatch11Cells,0);assert.throws(()=>buildIndex(loaded,{},13));
});
