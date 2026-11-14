// Only applies the two genuine rejection-motivated revisions in memory. No ledger/artifact is written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {REPO_ROOT,readSupportingInputs} from '../../backend/scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../../backend/src/knowledge/stars/supportingAdditions.js';
import {effectiveLibraryText,applyRecordRevisions,recordLocatorIds} from '../../backend/src/knowledge/stars/recordRevisions.js';
import {buildSupportingPublicContent,contentDigestOf} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
const file='docs/knowledge/releases/supporting-stars-v1/revisions/REVISIONS-7.json';
const read=p=>fs.readFileSync(path.join(REPO_ROOT,p),'utf8');
const inputs=readSupportingInputs();
assert.equal(inputs.revisionProblem,null);
const raw=composeSupportingPacket(inputs.rawPacket,p=>read(p));
const earlier=Object.entries(inputs.revisions).filter(([p])=>p!==file).sort(([a],[b])=>a.localeCompare(b)).map(([,text])=>text);
const beforeText=effectiveLibraryText(raw,earlier,{reports:inputs.reports});
const before=JSON.parse(beforeText),proposal=JSON.parse(read(file));
const apply=revision=>applyRecordRevisions(beforeText,JSON.stringify(revision),{reports:inputs.reports});

test('two genuine rejection-driven wording revisions change only their current content and preserve structured authority',()=>{
 const result=apply(proposal);assert.equal(result.reason,undefined,result.detail);const after=JSON.parse(result.text);
 assert.deepEqual(proposal.revisions.map(r=>r.starId),['thien_tai','giai_than']);
 for(const original of before.records){
  const next=after.records.find(r=>r.recordId===original.recordId); // by record: a star may also have a secondary record (OD-SUP-TQ-01)
  if(!['thien_tai','giai_than'].includes(original.starId)){assert.deepEqual(next,original,original.starId);continue;}
  assert.notEqual(next.contentDigest,original.contentDigest);assert.equal(next.contentDigest,contentDigestOf(next.publicContent));
  assert.deepEqual(next.publicContent,buildSupportingPublicContent(next));
  for(const key of Object.keys(original).filter(k=>!['editorial','editorialVersion','sourceRevision','publicContent','contentDigest'].includes(k)))assert.deepEqual(next[key],original[key],original.starId+':'+key);
  const revision=proposal.revisions.find(r=>r.starId===original.starId),report=JSON.parse(inputs.reports[revision.motivatedBy.reportPath]);
  assert.equal(report.decision,'rejected');assert.equal(report.reviewedDigest,original.contentDigest);assert.equal(report.starId,original.starId);
  assert.ok(revision.citationsUsed.every(c=>recordLocatorIds(original).has(c)));
  const ledger=JSON.parse(inputs.aiLedger).entries.find(r=>r.recordId===original.recordId);
  assert.ok(ledger.aiVerification.some(d=>d.decision==='rejected'&&d.reviewedDigest===original.contentDigest&&d.reportPath===revision.motivatedBy.reportPath));
  // The revision itself grants nothing: any decision on the new digest is a separately committed genuine report of exactly
  // that digest (sha256, star, digest and decision bound), never inherited from the rejected base.
  for(const d of ledger.aiVerification.filter(d=>d.reviewedDigest===next.contentDigest)){
   const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string','new digest has no invented approval');assert.equal(sha256Hex(text),d.reportSha256);
   const review=JSON.parse(text);assert.deepEqual([review.starId,review.reviewedDigest,review.decision],[original.starId,next.contentDigest,d.decision]);
   assert.notEqual(d.reportPath,revision.motivatedBy.reportPath);
  }
  const texts=JSON.stringify(next.publicContent);
  assert.doesNotMatch(texts,/tình trạng quyền|xác thực bản in|xác thực nguyên bản|không đòi hỏi cả Nhật|không phải kết luận nghèo/iu);
 }
 const tai=after.records.find(r=>r.starId==='thien_tai'),giai=after.records.find(r=>r.starId==='giai_than');
 assert.equal(tai.conditions.length,5);assert.equal(tai.editorial.favourableVi.length,3);assert.equal(tai.editorial.unfavourableVi.length,2);
 assert.match(giai.editorial.unfavourableVi,/Điền Trạch hoặc Tài Bạch.*không thể giàu có lớn.*hao hụt/u);
 assert.match(giai.editorial.favourableVi[0],/Thiên Giải, Địa Giải và Giải Thần/u);
 // The source records still carry minimal-anchor definitions. Wording changes do not supply full review input.
 for(const id of ['thien_tai','giai_than']){
  const record=after.records.find(r=>r.starId===id),sources=new Set([...recordLocatorIds(record)].map(c=>c.split(':')[0]));
  assert.ok([...sources].some(id=>before.sourceFiles[id]?.originalContext?.requirement?.startsWith('FULL_ORIGINAL_PDF_SECTION_REQUIRED')));
 }
});

test('stale bases, cross-record report substitution, unknown source and structural patch attempts fail closed',()=>{
 const mutants=[
  [r=>r.revisions[0].base.contentDigest='0'.repeat(64),'REVISION_BASE_STALE'],
  [r=>r.revisions[0].motivatedBy.reportPath=r.revisions[1].motivatedBy.reportPath,'REVISION_REPORT_MISMATCH'],
  [r=>r.revisions[0].citationsUsed.push('NOT_A_RETAINED_SOURCE:1-1'),'REVISION_CITATION_UNKNOWN'],
  [r=>r.revisions[0].patch.conditions=[],'REVISION_PATCH_NOT_ALLOWED'],
  [r=>r.revisions[0].patch.sourceEvidence={fullOriginalReviewRequired:false},'REVISION_PATCH_NOT_ALLOWED']
 ];
 for(const [mutate,reason]of mutants){const r=structuredClone(proposal);mutate(r);assert.equal(apply(r).reason,reason);}
 const rejected=proposal.revisions[0].motivatedBy.reportPath;
 const missing=applyRecordRevisions(beforeText,JSON.stringify(proposal),{reports:{...inputs.reports,[rejected]:undefined}});assert.equal(missing.reason,'REVISION_REPORT_MISSING');
});
