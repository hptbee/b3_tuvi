import '../knowledge-first-batch-26/validate.test.mjs';
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
import {checkHistory,checkNewCells,validatePacket} from '../knowledge-first-batch-25/validate.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-27',read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
test('Batch27 protects committed26 and cannot drop DươngPhúc continuation or expand excluded cells',()=>{
 const e=read(`${dir}/evidence.json`);checkHistory(e,27);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-26/knowledge-records.json'];assert.throws(()=>checkHistory(bad,27));
 const rs=read(`${dir}/knowledge-records.json`).records,base=read('docs/knowledge/research/knowledge-first-batch-26/index-snapshot.json'),cut=structuredClone(rs);cut.find(r=>r.subject.starId==='thai_duong').sourceReferences[0].location.endLine=792;assert.throws(()=>checkNewCells(cut,base));
 assert.equal(validatePacket(27).contextual,140);for(const cell of ['tai_bach:that_sat','dien_trach:that_sat','tat_ach:tham_lang'])assert.ok(!read(`${dir}/index-snapshot.json`).cells.some(c=>c.cellId===cell));
});
