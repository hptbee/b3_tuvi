import '../knowledge-first-batch-25/validate.test.mjs';
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import {checkMissingAudit} from './validate-audit.mjs';import {checkHistory,checkNewCells} from './validate.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-31',read=p=>JSON.parse(fs.readFileSync(`${dir}/${p}`,'utf8'));
test('full baseline28 audit cannot omit, duplicate or promote a cohost-only cell',()=>{
 const d=read('missing-cell-audit.json');assert.deepEqual(checkMissingAudit(d),{audited:28,selected:11,remaining:17});
 const missing=structuredClone(d);missing.cells.pop();assert.throws(()=>checkMissingAudit(missing));const bad=structuredClone(d);bad.cells.find(c=>c.cellId==='tai_bach:that_sat').classification='READABLE_STANDALONE_READY';assert.throws(()=>checkMissingAudit(bad));
 const wrong=structuredClone(d);wrong.cells[0].newContextualRecordAdded=true;assert.throws(()=>checkMissingAudit(wrong));
});
test('Batch31 preserves merged30 and cannot duplicate or transplant a different source star',()=>{
 const e=read('evidence.json');checkHistory(e,31);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-30/quality-dimensions.json'];assert.throws(()=>checkHistory(bad,31));
 const rs=read('knowledge-records.json').records,base=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-30/index-snapshot.json','utf8'));checkNewCells(rs,base);const shifted=structuredClone(rs);shifted[0].sourceReferences[0].location=rs[1].sourceReferences[0].location;assert.throws(()=>checkNewCells(shifted,base));assert.throws(()=>checkNewCells(rs,read('index-snapshot.json')));
});
