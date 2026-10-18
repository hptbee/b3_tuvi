import '../knowledge-first-batch-22/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHistory,checkNewCells,validatePacket} from '../knowledge-first-batch-22/validate.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-23',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch23 must preserve committed Batch22 and exact inherited canonical identity',()=>{
 const e=read(`${dir}/evidence.json`);checkHistory(e,23);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-22/knowledge-records.json'];assert.throws(()=>checkHistory(bad,23));
 const forged=structuredClone(e);forged.historicalCanonicalIndex.sha256LF='0'.repeat(64);assert.throws(()=>checkHistory(forged,23));
});
test('Tướng child continuation and same-family comparison remain intact',()=>{
 const records=read(`${dir}/knowledge-records.json`).records,base=read('docs/knowledge/research/knowledge-first-batch-22/index-snapshot.json');checkNewCells(records,base);
 const bad=structuredClone(records),target=bad.find(r=>r.subject.starId==='thien_tuong'&&r.subject.palaceId==='tu_tuc');target.sourceReferences[0].location.endLine=618;assert.throws(()=>checkNewCells(bad,base));
 const result=validatePacket(23);assert.equal(result.records,10);assert.equal(result.contextual,107);
});
