import '../knowledge-first-batch-20/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory,checkNewCells} from './validate.mjs';
import {buildIndex} from './refresh-index.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-22',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch22 retains Batch21 immutable packet and exact historical canonical version',()=>{
 const e=read(`${dir}/evidence.json`);checkHistory(e,22);
 for(const key of ['historicalCanonicalIndex','historicalSnapshots']){const bad=structuredClone(e);bad[key]={};assert.throws(()=>checkHistory(bad,22));}
 const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-21/segmentation-hypotheses.json'];assert.throws(()=>checkHistory(bad,22));
});
test('new context cannot duplicate coverage, borrow another star or change literal evidence',()=>{
 const records=read(`${dir}/knowledge-records.json`).records;const baseline=read('docs/knowledge/research/knowledge-first-batch-21/index-snapshot.json');checkNewCells(records,baseline);
 assert.throws(()=>checkNewCells([records[0],records[0]],baseline));assert.throws(()=>checkNewCells(records,read(`${dir}/index-snapshot.json`)));
 const bad=structuredClone(records);bad[0].sourceReferences[0].location=records[1].sourceReferences[0].location;assert.throws(()=>checkNewCells(bad,baseline));
 const wrongPalace=structuredClone(records);wrongPalace[0].subject.palaceId='no_boc';assert.throws(()=>checkNewCells(wrongPalace,baseline));
 const omitted=structuredClone(records);omitted[2].sourceReferences[0].location.endLine=614;assert.throws(()=>checkNewCells(omitted,baseline));
 const changed=structuredClone(records);changed[0].originalTerms[0]+='。';assert.throws(()=>checkNewCells(changed,baseline));
});
test('bounded expansion builder includes empty Batch21 without inflating 168 denominator',()=>{
 const index=read(`${dir}/index-snapshot.json`),loaded=index.recordFiles.flatMap(file=>read(file).records.map(record=>({file,record})));
 assert.deepEqual(buildIndex(loaded,index,22),index);assert.equal(index.metrics.newBatch21Records,0);assert.equal(index.metrics.indexedCells,168);assert.equal(index.metrics.newBatch22Cells,8);assert.throws(()=>buildIndex(loaded,index,25));
});
