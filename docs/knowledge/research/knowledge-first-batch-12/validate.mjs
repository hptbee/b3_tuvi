// Selected-entry research guard only; manual full-context review is still required.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {validatePacket} from '../knowledge-first-batch-11/validate.mjs';
import {validateSelectedEntries} from '../knowledge-first-batch-10/validate.mjs';
export function validateStandaloneEntries(records){
 validateSelectedEntries(records);
 const {stars}=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-2/major-star-palace-index.json','utf8'));
 for(const r of records){
  const loc=r.sourceReferences[0].location;
  const name=stars.find(s=>s.starId===r.subject.starId)?.name;
  const line=fs.readFileSync(loc.path,'utf8').split(/\r?\n/)[loc.startLine-1].trim();
  assert.ok(!line.startsWith(`${name}同`),`Cohost continuation is not standalone:${r.recordId}:${loc.startLine}`);
 }
}
export function validateBatch12(){
 const records=JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-first-batch-12/knowledge-records.json','utf8')).records;
 validateStandaloneEntries(records);return validatePacket(12);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validateBatch12()));
