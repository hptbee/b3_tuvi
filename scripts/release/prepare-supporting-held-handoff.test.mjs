import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {HELD_IDS,heldHandoff} from './prepare-supporting-held-handoff.mjs';
import {readSupportingInputs,deriveSupportingStarRelease,servedResultOf} from '../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../backend/src/knowledge/stars/recordRevisions.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const generated=read('docs/engineering/supporting-campaign/held-review/handoff.generated.json');
const inputs=readSupportingInputs(fileURLToPath(new URL('../../',import.meta.url)));
const audit={...generated,records:generated.records.map(r=>({...r,release:r.publication,handoff:r.defaultHandoff}))};
// The handoff file is the committed metadata snapshot taken while these records were held. Records may since have
// advanced only through committed, rejection-motivated revisions and report-backed decisions; publication follows the
// evaluator. No literal release counts or post-review digests.
// A revision is motivated by a committed rejection of its base digest: the ledger-recorded rejection it cites, or (only
// for a post-release correction of an approved digest, e.g. REVISIONS-11) the ledger-recorded approval it cites plus a
// committed, sha256-pinned rejection of that exact base digest listed as unrecorded (reports are never rewritten, so a
// post-release rejection of an approved digest is committed beside the ledger and never counts as a ledger decision).
const readText=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const UNRECORDED_REVIEWS=JSON.parse(readText('docs/engineering/release-preparation/supporting-release-audit/unrecorded-reviews/INDEX.json')).reports;
function assertRejectionMotivated(rev,entry,id){
 const m=rev.motivatedBy,text=inputs.reports[m.reportPath];assert.equal(typeof text,'string',m.reportPath);const rep=JSON.parse(text);
 assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[id,rev.base.contentDigest,m.decision],id);
 assert.ok(entry.aiVerification.some(x=>x.reportPath===m.reportPath&&x.reviewedDigest===rev.base.contentDigest&&x.decision===m.decision),id);
 if(m.decision==='rejected')return;
 assert.equal(m.decision,'approved',id);
 const post=UNRECORDED_REVIEWS.filter(u=>u.record===rev.base.recordId&&u.starId===id&&u.reviewedDigest===rev.base.contentDigest&&u.decision==='rejected'&&u.recordedInLedger===false);
 assert.ok(post.length>0,id+': an approval-motivated revision needs a committed post-release rejection of its base digest');
 for(const u of post){const t=readText(u.file);assert.equal(sha256Hex(t),u.lfSha256,u.file);const r=JSON.parse(t);assert.deepEqual([r.libraryId,r.starId,r.reviewedDigest,r.decision],['supporting-stars-v1',id,rev.base.contentDigest,'rejected'],u.file);}
}
const revisions=Object.entries(inputs.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,x])=>JSON.parse(x).revisions);
const identityOf=r=>({recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion});
test('held handoff binds exact current canonical ledger identities without publishing review input',()=>{
 const result=heldHandoff(audit),ledger=JSON.parse(inputs.aiLedger),packet=JSON.parse(inputs.packet);
 const artifact=read('backend/src/knowledge/stars/supporting-star-release.v1.json'),derived=deriveSupportingStarRelease(inputs);
 assert.deepEqual(artifact,derived.artifact);
 assert.deepEqual(ledger,read('docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json'));
 assert.deepEqual(result.records.map(r=>r.starId),HELD_IDS);
 for(const row of result.records){
  // Held rows are primary records (`supporting-stars-v1.<starId>`); a star may also have a secondary record (OD-SUP-TQ-01).
  const entry=ledger.entries.find(r=>r.recordId===row.recordId),record=packet.records.find(r=>r.recordId===row.recordId);
  const ev=derived.evaluation.records.find(r=>(r.recordKey??r.starId)===row.starId),item=artifact.stars.find(r=>r.starId===row.starId);
  assert.equal(row.recordId,'supporting-stars-v1.'+row.starId);
  assert.deepEqual(identityOf(entry),identityOf(record),row.starId);
  // Identity at handoff, then any later identity only through a contiguous committed revision chain from it.
  const own=revisions.filter(r=>r.starId===row.starId),k=own.findIndex(r=>JSON.stringify(r.base)===JSON.stringify(identityOf(row)));
  if(k<0)assert.deepEqual(identityOf(entry),identityOf(row),row.starId);
  else{
   const chain=own.slice(k);
   for(let i=1;i<chain.length;i++)assert.equal(chain[i].base.editorialVersion,chain[i-1].editorialVersion,row.starId);
   assert.equal(entry.editorialVersion,chain.at(-1).editorialVersion,row.starId);assert.equal(entry.recordId,row.recordId);
   for(const rev of chain)assertRejectionMotivated(rev,entry,row.starId);
  }
  // Decisions at handoff are preserved; every decision is a committed report with the pinned sha256.
  assert.deepEqual(entry.aiVerification.slice(0,row.currentDecisions.length),row.currentDecisions,row.starId);
  for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string',d.reportPath);assert.equal(sha256Hex(text),d.reportSha256,d.reportPath);
   const rep=JSON.parse(text);assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[row.starId,d.reviewedDigest,d.decision]);}
  assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
  // Publication only by the evaluator: release requires an approval of the exact current digest.
  // The star is served from its only eligible record; this primary record is served only when it is that record.
  const served=servedResultOf(derived.evaluation.records,row.starId);
  assert.equal(item.publication,served?'released':'withheld',row.starId);
  if(ev.eligible&&served===ev){assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===record.contentDigest),row.starId);assert.equal(item.contentDigest,record.contentDigest);}
  else if(served){assert.notEqual(item.contentDigest,record.contentDigest,row.starId);assert.equal(item.contentDigest,served.contentDigest,row.starId);}
  else assert.deepEqual(item,{starId:row.starId,publication:'withheld'});
  // The handoff itself never carries review input or publishes anything.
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
