import '../knowledge-first-batch-22/validate.test.mjs';
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {checkHistory,checkNewCells} from './validate.mjs';
import {buildIndex} from './refresh-index.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-25',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch25 preserves merged24 and historical canonical version without re-freezing mutable index',()=>{
 const e=read(`${dir}/evidence.json`);checkHistory(e,25);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-24/supporting-context-evidence.json'];assert.throws(()=>checkHistory(bad,25));
 const forged=structuredClone(e);forged.historicalCanonicalIndex.sha256LF='0'.repeat(64);assert.throws(()=>checkHistory(forged,25));
});
test('Mệnh keeps all natal layers and cannot absorb 入限 or substitute another star block',()=>{
 const records=read(`${dir}/knowledge-records.json`).records,base=read('docs/knowledge/research/knowledge-first-batch-24/index-snapshot.json');checkNewCells(records,base);
 const bad=structuredClone(records);bad[0].sourceReferences[0].location.endLine=181;assert.throws(()=>checkNewCells(bad,base));
 const other=structuredClone(records);other[0].governingContext.location=other[1].governingContext.location;assert.throws(()=>checkNewCells(other,base));assert.throws(()=>checkNewCells([records[0],records[0]],base));
});
test('method-only future checkpoint adds no cells or records and keeps denominator168',()=>{
 const i=read(`${dir}/index-snapshot.json`),loaded=i.recordFiles.flatMap(file=>read(file).records.map(record=>({file,record})));
 const copy=structuredClone(i),later=buildIndex(loaded,i,30);assert.deepEqual(i,copy);assert.equal(later.metrics.persistedRecords,i.metrics.persistedRecords);assert.equal(later.metrics.newBatch28Cells,0);assert.equal(later.metrics.indexedCells,168);assert.throws(()=>buildIndex(loaded,i,31));
});
