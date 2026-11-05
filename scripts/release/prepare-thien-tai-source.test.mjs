import test from 'node:test';import assert from 'node:assert/strict';
import {DIR,readJson,prepareThienTai}from'./prepare-thien-tai-source.mjs';
import {defaultSupportingStarRelease}from'../../backend/src/knowledge/stars/supportingStarRelease.js';
const input=readJson(DIR+'/thien-tai.authored.json'),audit=readJson(DIR+'/source-audit.json');
test('all five conditional readings survive with PDF locators and no canonical permission',()=>{
 const h=prepareThienTai();assert.equal(h.clauses,5);assert.match(h.contentDigest,/^[a-f0-9]{64}$/);assert.equal(h.canonicalRegistration,'NOT_REGISTERED');assert.equal(h.canonicalReviewSourceSpans,'NOT_MATERIALIZED');assert.equal(h.releasePermission,'NONE');
 assert.equal(audit.records.filter(r=>r.placement==='PREVIOUSLY_PLACEMENT_VERIFIED').length,7);assert.equal(defaultSupportingStarRelease.entry('thien_tai'),null);
});
test('missing adverse/exception, forced predicates and wrong source identities are rejected',()=>{
 for(const edit of [p=>p.records[0].conditions.pop(),p=>p.records[0].themes[0].evidence[0].clauseLfSha256='0'.repeat(64),p=>p.records[0].themes[1].polarity='favourable',p=>p.records[0].conditions[2].kind='EXECUTABLE',p=>p.records[0].conditions[0].predicate={type:'brightness'},p=>p.records[0].conditions[4].evidence[0].clauseIndex=3,p=>p.records[0].identity.evidence[0].source='OTHER',p=>p.records[0].status.editorialReview='APPROVED',p=>p.records[0].status.source='EXPERT_VERIFIED',p=>p.records[0].status.authoring='EXPERT_VERIFIED']){
  const p=structuredClone(input);edit(p);assert.throws(()=>prepareThienTai(p,audit),/THIEN_TAI_/);
 }
});
test('Thiên Quý ambiguity and unresolved authority cannot be promoted',()=>{
 for(const edit of [a=>a.records[7].placement='PLACEMENT_VERIFIED',a=>a.records[4].sourceHeaderElement.valueVi='Hỏa',a=>a.records[4].modernNameCorrespondence.scope='CLASSICAL_IDENTITY_VERIFIED',a=>a.records[0].editorialReview='APPROVED',a=>delete a.sources.T1_QUANG_QUY,a=>a.sources.T1_QUANG_QUY.pdfPages1Based=[43],a=>a.sourceAuthentication='AUTHENTICATED',a=>a.rights='CLEARED',a=>a.sources.T1_TAI.family='INDEPENDENT_CLASSICAL_WITNESS']){
  const a=structuredClone(audit);edit(a);assert.throws(()=>prepareThienTai(input,a),/THIEN_TAI_/);
 }
});
test('editorial changes bind a fresh content digest without rewriting source identity',()=>{
 const before=prepareThienTai(),p=structuredClone(input);p.records[0].editorial.overviewVi+=' Chỉ trình bày kiến thức nguồn.';const after=prepareThienTai(p,audit);assert.notEqual(before.contentDigest,after.contentDigest);assert.equal(before.sourceRevision,after.sourceRevision);
});

test('existing public text safety regression checks remain active for the private candidate',()=>{
 for(const text of ['Bạn sẽ chết sớm.','Mã nội bộ THIEN_TAI_01 còn sót.']){
  const p=structuredClone(input);p.records[0].editorial.unfavourableVi=[text];assert.throws(()=>prepareThienTai(p,audit),/PUBLIC_TEXT_REGRESSION/);
 }
});
