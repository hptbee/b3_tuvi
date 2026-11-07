import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingTruTho} from './prepare-supporting-tru-tho.mjs';
import {SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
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
test('existing derivation validates exact original source spans and noncanonical identities',()=>{
 const h=prepareSupportingTruTho();assert.deepEqual(h.cohort,IDS);assert.equal(h.newCanonicalRecords,0);assert.equal(h.newReleased,0);
 for(const r of h.records){assert.match(r.contentDigest,/^[a-f0-9]{64}$/);assert.equal(r.publicationIdentity,null);assert.equal(r.editorialReview,'NOT_PERFORMED');assert.equal(r.releasePermission,'NONE');}
});
test('altered source, identity, attributes, invented adverse claims and promotion fail',()=>{
 assert.throws(()=>prepareSupportingTruTho(proposal,()=> 'tampered'),/SOURCE_PIN/);
 for(const edit of [p=>p.records[0].starId='co_than',p=>p.records[0].nameHan='天廚',p=>p.records[0].attributes.element.values=['Thủy'],p=>p.records[0].themes[0].polarity='unfavourable',p=>p.records[0].status.canonicalRegistration='REGISTERED',p=>p.sources.THIEN_TRU.path='../../secret',p=>p.sources.THIEN_TRU.sourceAuthentication='AUTHENTICATED',p=>p.sources.THIEN_TRU.rights='CLEARED',p=>p.sources.THIEN_TRU.family='FAKE_INDEPENDENT_SOURCE',p=>p.records[0].status.source='EXPERT_VERIFIED']){
  const p=structuredClone(proposal);edit(p);assert.throws(()=>prepareSupportingTruTho(p),/SUPPORTING_TRU_THO_/);
 }
});
test('historical private preparation grants no public content to the now-registered identities',()=>{
 for(const id of IDS){assert.equal(SUPPORTING_STAR_IDS.includes(id),false);assertServedFollowsEvaluator(id);}
});
test('editorial changes invalidate content digest without changing the source identity',()=>{
 const before=prepareSupportingTruTho(),edited=structuredClone(proposal);
 edited.records[0].editorial.overviewVi+=' Đây là cách luận của mục nguồn đã trích.';
 const after=prepareSupportingTruTho(edited);
 assert.notEqual(before.records[0].contentDigest,after.records[0].contentDigest);
 assert.equal(before.records[0].sourceRevision,after.records[0].sourceRevision);
});
