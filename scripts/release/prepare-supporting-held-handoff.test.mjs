import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {HELD_IDS,heldHandoff} from './prepare-supporting-held-handoff.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const generated=read('docs/engineering/supporting-campaign/held-review/handoff.generated.json');
const audit={...generated,records:generated.records.map(r=>({...r,release:r.publication,handoff:r.defaultHandoff}))};
test('held handoff binds exact current canonical ledger identities without publishing review input',()=>{
 const result=heldHandoff(audit),ledger=read('docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json');
 const artifact=read('backend/src/knowledge/stars/supporting-star-release.v1.json');
 assert.deepEqual(result.records.map(r=>r.starId),HELD_IDS);
 assert.deepEqual(artifact.stars.filter(r=>HELD_IDS.includes(r.starId)&&r.publication==='withheld').map(r=>r.starId).sort(),[...HELD_IDS].sort());
 for(const row of result.records){
  const entry=ledger.entries.find(r=>r.starId===row.starId);
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],entry[key],row.starId+':'+key);
  assert.equal(row.publication,'withheld');assert.equal(row.source.authentication,'UNRESOLVED');assert.equal(row.source.rights,'UNRESOLVED');
  assert.equal(Object.hasOwn(row,'publicContent'),false);assert.equal(Object.hasOwn(row,'citations'),false);
 }
 assert.equal(result.reviewerExecution,'REVIEW_NOT_PERFORMED');
});
test('existing rejections, missing full source and malformed content remain separate review blockers',()=>{
 const rows=heldHandoff(audit).records,at=id=>rows.find(r=>r.starId===id);
 for(const id of ['thien_tai','giai_than']){
  if(at(id).currentDecisions.length){assert.ok(['REVISION_REQUIRED','SOURCE_BLOCKED'].includes(at(id).classification));assert.equal(at(id).currentDecisions.at(-1).decision,'rejected');}
  else {assert.equal(at(id).classification,'SOURCE_BLOCKED');assert.ok(at(id).blockers.includes('BLOCKED_FULL_ORIGINAL_CONTEXT'));}
 }
 for(const id of ['thai_tue','quan_phu_f9','thieu_am','tuong_quan','dau_quan','pha_toai']){
  assert.equal(at(id).classification,'SOURCE_BLOCKED');assert.ok(at(id).blockers.includes('BLOCKED_FULL_ORIGINAL_CONTEXT'));
 }
 assert.ok(at('tuong_quan').blockers.includes('RECORD_MALFORMED'));
 assert.deepEqual(rows.filter(r=>r.classification==='REVIEW_READY').map(r=>r.starId),['thien_quan','phuong_cac','long_tri','thien_phuc','thien_khong','dao_hoa']);
});
test('missing, duplicated or newly released cohort identities cannot silently produce a held handoff',()=>{
 for(const change of [a=>a.records.splice(a.records.findIndex(r=>r.starId==='dao_hoa'),1),a=>a.records.push(structuredClone(a.records.find(r=>r.starId==='dao_hoa'))),a=>a.records.find(r=>r.starId==='dao_hoa').release='released']){
  const mutant=structuredClone(audit);change(mutant);assert.throws(()=>heldHandoff(mutant),/HELD_COHORT_STATE:dao_hoa/);
 }
});
