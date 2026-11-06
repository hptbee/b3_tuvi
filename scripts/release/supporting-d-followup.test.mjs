import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {regressionReasons,supportingServedTexts} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {prepareSupportingCohortD} from './prepare-supporting-cohort-d.mjs';
const dir='docs/engineering/release-preparation/supporting-cohort-d-followup';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../'+dir+'/'+n,import.meta.url)));
const draft=read('drafts.authored.json'),handoff=read('handoff.json');
test('three original Vietnamese drafts retain exact subjects, source locators and unverified evidence limits',()=>{
 assert.deepEqual(draft.cohort,['thai_tue','quan_phu_f9','thieu_am']);assert.equal(draft.publicationIdentity,null);
 for(const r of draft.records){assert.equal(r.placement.origin,'NATAL');assert.equal(r.placement.yearDriver,'BIRTH_YEAR_BRANCH');assert.equal(r.sourceEvidence.sourceLfSha256,null);assert.equal(r.sourceEvidence.localSourcePath,null);assert.equal(r.status.technicalVerification,'BLOCKED_REVIEW_EVIDENCE_CAPTURE');assert.equal(r.status.canonicalRegistration,'NOT_REGISTERED');assert.equal(r.status.editorialReview,'NOT_PERFORMED');assert.equal(r.status.publication,'WITHHELD');assert.equal(r.nameHan,null);}
});
test('all current editorial shapes and regression guards pass without manufacturing source hashes',()=>{
 for(const r of draft.records){const content=buildSupportingPublicContent(r),row=handoff.records.find(x=>x.starId===r.starId);assert.deepEqual(supportingPublicContentProblems(content),[]);assert.deepEqual(regressionReasons(supportingServedTexts(content)),[]);assert.equal(row.proposedContentDigest,contentDigestOf(content));assert.equal(row.sourceRevision,null);assert.equal(row.sourceSpanHash,null);}
 assert.deepEqual([handoff.newCanonicalRecords,handoff.newEditorialApprovals,handoff.newReleased],[0,0,0]);
});
test('source alternative scopes and adverse conditions remain explicit rather than borrowed',()=>{
 const [tue,quan,am]=draft.records;
 assert.match(tue.editorial.unfavourableVi,/chiết giảm phúc thọ/u);assert.match(tue.editorial.unfavourableVi,/Đà, Kỵ/u);assert.match(tue.editorial.conditionsVi,/Mệnh/u);
 const sat=tue.editorial.unfavourableVi.split('Khi gặp Sát tinh')[1];for(const term of ['chiết giảm phúc thọ','công danh','quyền thế','tài lộc','thị phi','kiện cáo','tù tội','bệnh tật','tai nạn','tang thương'])assert.ok(sat.includes(term),term);
 assert.equal(quan.starId,'quan_phu_f9');assert.match(quan.editorial.disputesVi,/hai vòng/u);assert.match(quan.editorial.unfavourableVi,/Liêm, Tang, Hổ/u);
 const tueDaKy=quan.editorial.unfavourableVi.split('Với Tuế, Đà, Kỵ')[1];for(const term of ['công danh','quyền thế','thị phi','kiện cáo','giam cầm'])assert.ok(tueDaKy.includes(term),term);
 assert.equal(am.conditions[0].subjectConnective,'SOURCE_EXPLICIT_OR');assert.equal(am.conditions[0].relationConnective,'SOURCE_EXPLICIT_OR');assert.deepEqual(am.conditions[0].relations,['đồng cung','xung chiếu']);
 assert.ok(am.excludedScopes.some(s=>s.kind==='NHAT_BRIGHT_CLAUSE_BELONGS_TO_THIEU_DUONG_ONLY'));
});
test('locator-only drafts cannot enter the exact source-ready preparation path or promote themselves',()=>{
 assert.throws(()=>prepareSupportingCohortD(draft),/IDENTITY/);
 const forged=structuredClone(draft);forged.publicationIdentity='supporting-stars-v1.thai_tue';forged.records[0].status.publication='RELEASED';assert.throws(()=>prepareSupportingCohortD(forged),/IDENTITY/);
});
