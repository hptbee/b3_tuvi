import '../knowledge-first-batch-17/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory,checkTransportObservation} from './validate.mjs';
import {buildIndex} from './refresh-index.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch18 must preserve merged Batch17 evidence and all-cell maturity snapshot',()=>{
 const e=read('docs/knowledge/research/knowledge-first-batch-18/evidence.json');checkHistory(e,18);
 const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-17/cell-maturity.json'];assert.throws(()=>checkHistory(bad,18));
});
test('new zero-record checkpoint preserves baseline counts and uses actual checkpoint date',()=>{
 const old=read('docs/knowledge/research/knowledge-first-batch-17/index-snapshot.json');const loaded=old.recordFiles.flatMap(file=>read(file).records.map(record=>({file,record})));
 const index=buildIndex(loaded,old,18);assert.equal(index.metrics.persistedRecords,99);assert.equal(index.metrics.contextualCells,79);assert.equal(index.metrics.newBatch18Records,0);assert.equal(index.updatedAt,'2026-10-18');assert.throws(()=>buildIndex(loaded,old,21));
});
test('CONNECT denial cannot be represented as an origin response or inspected body',()=>{
 const r={error:'Tunnel connection failed: 403 Forbidden',originHttpStatus:null,bodyObserved:false};checkTransportObservation(r);
 assert.throws(()=>checkTransportObservation({...r,originHttpStatus:403}));assert.throws(()=>checkTransportObservation({...r,bodyObserved:true}));
});
