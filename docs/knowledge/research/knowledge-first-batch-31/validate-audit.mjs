import fs from 'node:fs';import assert from 'node:assert/strict';
import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
export function checkMissingAudit(data){
 const root='docs/knowledge/research',base=JSON.parse(fs.readFileSync(`${root}/knowledge-first-batch-30/index-snapshot.json`,'utf8')),nav=JSON.parse(fs.readFileSync(`${root}/knowledge-first-batch-2/major-star-palace-index.json`,'utf8')),records=JSON.parse(fs.readFileSync(`${root}/knowledge-first-batch-31/knowledge-records.json`,'utf8')).records;
 const expected=nav.cells.filter(c=>!base.cells.some(b=>b.cellId===c.cellId)).map(c=>c.cellId).sort();assert.equal(data.baselineContextual,140);assert.equal(data.baselineMissing,28);assert.deepEqual(data.cells.map(c=>c.cellId).sort(),expected);
 const selected=records.map(r=>`${r.subject.palaceId}:${r.subject.starId}`);assert.equal(new Set(data.cells.map(c=>c.cellId)).size,28);
 for(const c of data.cells){assert.ok(['READABLE_STANDALONE_READY','READABLE_BUT_SEMANTICALLY_INCOMPLETE','COHOST_ONLY','NO_STANDALONE_ENTRY_FOUND_IN_INSPECTED_SECTION','SOURCE_ACCESS_REQUIRED','CONFLICTING_SOURCE_SCOPE','ALREADY_COVERED_OR_DUPLICATE'].includes(c.classification));assert.deepEqual(c.existingRecordIds,[]);assert.equal(c.newContextualRecordAdded,selected.includes(c.cellId));assert.ok(c.conditionsAndUncertainty&&c.recovery&&c.rights);assert.equal(c.sourceRelationship,'SAME_SOURCE_FAMILY');assert.equal(c.runtimeApproval,'not_requested');checkEmbeddedSpans(c);
  if(c.newContextualRecordAdded){assert.equal(c.classification,'READABLE_STANDALONE_READY');assert.equal(c.standalone,true);}
 }
 for(const [id,kind]of [['tai_bach:that_sat','COHOST_ONLY'],['tat_ach:tham_lang','COHOST_ONLY'],['dien_trach:that_sat','NO_STANDALONE_ENTRY_FOUND_IN_INSPECTED_SECTION']]){const c=data.cells.find(c=>c.cellId===id);assert.equal(c.classification,kind);assert.equal(c.standalone,false);assert.equal(c.newContextualRecordAdded,false);}
 return {audited:28,selected:selected.length,remaining:28-selected.length};
}
