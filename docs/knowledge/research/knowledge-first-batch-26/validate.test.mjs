import '../knowledge-first-batch-25/validate.test.mjs';
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
import {checkHistory,validatePacket} from '../knowledge-first-batch-25/validate.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-26',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch26 preserves actual committed25 and adds nine genuinely new contexts',()=>{
 const e=read(`${dir}/evidence.json`);checkHistory(e,26);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-25/knowledge-records.json'];assert.throws(()=>checkHistory(bad,26));
 const result=validatePacket(26);assert.equal(result.newCells,9);assert.equal(result.contextual,130);
});
