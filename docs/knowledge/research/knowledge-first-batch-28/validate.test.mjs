import '../knowledge-first-batch-27/validate.test.mjs';
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
import {checkHistory} from '../knowledge-first-batch-25/validate.mjs';import {checkMethod} from './validate-method.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-28',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch28 zero-record methods preserve prior research checkpoint',()=>{
 const e=read(`${dir}/evidence.json`);checkHistory(e,28);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-27/QUALITY_AUDIT.md'];assert.throws(()=>checkHistory(bad,28));assert.equal(e.metricsAfter.persistedRecords,160);assert.equal(e.metricsAfter.newBatch28Cells,0);
});
test('methodology cannot inflate denominator, approve outcomes, lose unknowns or forge span',()=>{
 const d=read(`${dir}/supporting-context-evidence.json`);checkMethod(d,28);assert.equal(d.findings.length,13);
 for(const [k,v]of [['majorStarDenominator',200],['indexedRecordsAdded',14]]){const b=structuredClone(d);b[k]=v;assert.throws(()=>checkMethod(b,28));}
 for(const [k,v]of [['runtimeApproval','approved'],['unknowns',''],['sourceRelationship','INDEPENDENT']]){const b=structuredClone(d);b.findings[0][k]=v;assert.throws(()=>checkMethod(b,28));}
 const b=structuredClone(d);b.findings[0].selected.sha256='0'.repeat(64);assert.throws(()=>checkMethod(b,28));
});
