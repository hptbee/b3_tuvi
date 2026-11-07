import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingHaoTangBach} from './prepare-supporting-hao-tang-bach.mjs';
import {buildSupportingPublicContent,CANONICAL_SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {defaultSupportingStarRelease} from '../../backend/src/knowledge/stars/supportingStarRelease.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../../backend/scripts/buildStarRelease.mjs';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
// Private preparation grants no public permission: the served state of a canonical record follows only the release
// evaluator over committed review evidence. A record is released iff the evaluator finds its exact effective digest eligible
// (an approval of that digest backed by a committed report whose sha256 matches); otherwise it is metadata-only.
const supportingInputs=readSupportingInputs(),effectiveSupportingPacket=JSON.parse(supportingInputs.packet),supportingAiLedger=JSON.parse(supportingInputs.aiLedger);
const derivedSupportingRelease=deriveSupportingStarRelease(supportingInputs);
function assertServedFollowsEvaluator(id){
 const entry=defaultSupportingStarRelease.entry(id),ev=derivedSupportingRelease.evaluation.records.find(x=>x.starId===id),item=derivedSupportingRelease.artifact.stars.find(x=>x.starId===id),r=effectiveSupportingPacket.records.find(x=>x.starId===id);
 assert.ok(entry&&ev&&item&&r,id);
 if(ev.eligible){
  const approval=supportingAiLedger.entries.find(e=>e.starId===id).aiVerification.find(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest);
  assert.ok(approval,id);assert.equal(typeof supportingInputs.reports[approval.reportPath],'string');assert.equal(sha256Hex(supportingInputs.reports[approval.reportPath]),approval.reportSha256);
  assert.equal(item.publication,'released');assert.equal(item.contentDigest,r.contentDigest);
  assert.equal(entry.publication.state,'released');assert.deepEqual(entry.content,{sections:r.publicContent.sections,facts:r.publicContent.facts});
 }else{assert.deepEqual(item,{starId:id,publication:'withheld'});assert.equal(entry.publication.state,'withheld');assert.equal(Object.hasOwn(entry,'content'),false);}
}
const proposal=JSON.parse(fs.readFileSync(new URL('../../'+DIR+'/candidates.authored.json',import.meta.url)));
const text=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');

test('retained independent clauses distinguish Hao meanings and Tang/Bach element-only limits',()=>{
 const q=text(proposal.sources['Q-HAO'].path).split('\n');
 assert.equal(q[102],'大小耗屬火小耗錢財大耗退祖');
 assert.equal(q[110],'喪門木');assert.equal(q[112],'白虎金');
 assert.deepEqual(proposal.records.map(r=>[r.starId,r.sourceDefinition.clause,r.themes[0].polarity]),[['dai_hao','大耗退祖','unfavourable'],['tieu_hao','小耗錢財','neutral']]);
 assert.equal(proposal.records[1].status.meaning,'SOURCE_LIMITED');
 assert.equal(buildSupportingPublicContent(proposal.records[1]).facts.themes.find(t=>t.key==='financial_reference').disputed,true,'incomplete source predicate remains visibly disputed');
 assert.deepEqual(proposal.blockedRecords.map(r=>[r.starId,r.generalMeaning,r.status]),[['tang_mon',null,'SOURCE_LIMITED'],['bach_ho',null,'SOURCE_LIMITED']]);
});
test('exact proposal integrity and existing content schema yield separate digests without registration',()=>{
 const h=prepareSupportingHaoTangBach();assert.deepEqual(h.cohort,IDS);
 assert.equal(h.records.length,2);assert.equal(h.blockedRecords.length,2);
 assert.notEqual(h.records[0].contentDigest,h.records[1].contentDigest);
 for(const r of h.records){assert.match(r.contentDigest,/^[a-f0-9]{64}$/);assert.match(r.sourceRevision,/^[a-f0-9]{64}$/);assert.equal(r.publicationIdentity,null);assert.equal(r.editorialReview,'NOT_PERFORMED');assert.equal(r.releasePermission,'NONE');}
 assert.equal(h.newCanonicalRecords,0);assert.equal(h.newEditorialApprovals,0);assert.equal(h.newReleased,0);
});
test('source bytes, spans, profile, school-family and authentication mutations fail closed',()=>{
 assert.throws(()=>prepareSupportingHaoTangBach(proposal,()=> 'altered source'),/SOURCE_PIN/);
 for(const mutate of [p=>p.sources['Q-HAO'].startLine=102,p=>p.sources['Q-HAO'].path='../../secret',p=>p.sources['Q-HAO'].fileLfSha256='0'.repeat(64),p=>p.sources['Q-HAO'].family='INDEPENDENT_SECOND_WITNESS',p=>p.sources['T1-BAC'].sourceAuthentication='AUTHENTICATED',p=>p.sources['T1-TUE'].rights='CLEARED']){
  const p=structuredClone(proposal);mutate(p);assert.throws(()=>prepareSupportingHaoTangBach(p),/SOURCE_DEFINITION/);
 }
});
test('identity, annual substitution, changed natal anchor, invented condition and false promotion fail',()=>{
 for(const mutate of [p=>p.records[0].starId='tham_lang',p=>p.records[0].nameHan='耗',p=>p.records[0].placement.origin='ANNUAL',p=>p.records[0].placement.anchor='VIEW_YEAR_BRANCH',p=>p.records[0].placement.ordinal=3,p=>p.records[0].themes[0].polarity='favourable',p=>p.records[1].themes[0].polarity='unfavourable',p=>p.records[1].conditions.push({star:'bach_ho'}),p=>p.records[0].attributes.element.values=['Thủy'],p=>p.records[0].status.canonicalRegistration='REGISTERED',p=>p.records[0].status.publication='RELEASED',p=>p.blockedRecords[0].generalMeaning='invented',p=>p.blockedRecords[1].status='VERIFIED']){
  const p=structuredClone(proposal);mutate(p);assert.throws(()=>prepareSupportingHaoTangBach(p),/IDENTITY|CLAIM_DEFINITION|BLOCKED_DEFINITION/);
 }
});
test('editorial revision invalidates content digest without rewriting the source definition',()=>{
 const before=prepareSupportingHaoTangBach(),p=structuredClone(proposal);
 p.records[0].editorial.limitationsVi.push('Đây là nội dung nguồn được lưu, chưa phải công bố.');
 const after=prepareSupportingHaoTangBach(p);
 assert.notEqual(before.records[0].contentDigest,after.records[0].contentDigest);
 assert.equal(before.records[0].sourceRevision,after.records[0].sourceRevision);
});
test('private preparation cannot create public records or upgrade a withheld candidate',()=>{
 const registry=[...CANONICAL_SUPPORTING_STAR_IDS];
 prepareSupportingHaoTangBach();assert.deepEqual([...CANONICAL_SUPPORTING_STAR_IDS],registry);
 for(const id of IDS){const entry=defaultSupportingStarRelease.entry(id);if(registry.includes(id))assertServedFollowsEvaluator(id);else assert.equal(entry,null);}
 const p=structuredClone(proposal);p.publicationIdentity='supporting-stars-v1.dai_hao';assert.throws(()=>prepareSupportingHaoTangBach(p),/IDENTITY/);
 p.publicationIdentity=null;p.records[0].editorial.overviewVi='Bạn chắc chắn sẽ mất tiền và chết sớm.';assert.throws(()=>prepareSupportingHaoTangBach(p),/REGRESSION/);
});
