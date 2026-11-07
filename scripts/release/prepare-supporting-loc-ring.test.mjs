import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingLocRing} from './prepare-supporting-loc-ring.mjs';
import {resolveStar} from '../../backend/src/engine/starCatalog.js';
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
const text=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const input=JSON.parse(text(DIR+'/candidates.authored.json'));
test('source-comparative literal table clauses and catalog identities stay separate from UI colors',()=>{
 const q=text(input.sources['Q-bac_si'].path).split('\n');
 assert.deepEqual([q[99],q[100],q[101],q[104]],['博士屬水主聰明','力士屬火主權勢','青龍屬木主喜氣','奏書屬金主福祿']);
 assert.deepEqual(input.records.map(r=>[r.starId,r.nameHan,r.attributes.element.values[0],r.sourceDefinition.clause]),[
 ['bac_si','博士','Thủy','博士屬水主聰明'],['luc_si','力士','Hỏa','力士屬火主權勢'],['thanh_long','青龍','Mộc','青龍屬木主喜氣'],['tau_thu','奏書','Kim','奏書屬金主福祿']]);
 for(const r of input.records){assert.equal(resolveStar(r.nameVi).starId,r.starId);assert.deepEqual(r.aliases,[]);assert.equal(r.themes[0].polarity,'favourable');assert.deepEqual(r.conditions,[]);}
});
test('source-comparative natal placement uses independently retained ring and distinct Bac Si anchor',()=>{
 assert.match(text(input.sources['LR1-BAC-ANCHOR'].path),/An Lộc Tồn ở cung nào an Bác Sỹ ở cung đó/);
 assert.match(text(input.sources['LR1-BAC'].path),/theo hàng Can của năm sinh/);
 assert.match(text(input.sources['LR1-BAC'].path),/thứ tự Lực Sỹ,\nThanh Long, Tiểu Hao, Tướng Quân, Tấu Thư/);
 assert.deepEqual(input.records.map(r=>r.placement.ordinal),[0,1,2,5]);
 assert.ok(input.records[0].placement.evidence.some(e=>e.source==='LR1-BAC-ANCHOR'));
 assert.ok(!IDS.some(id=>id.startsWith('quan_phu')));
});
test('engineering integrity binds exact bytes, line spans, attribution, statuses and source-scoped claims',()=>{
 const h=prepareSupportingLocRing();assert.equal(h.records.length,4);assert.equal(new Set(h.records.map(r=>r.contentDigest)).size,4);
 assert.throws(()=>prepareSupportingLocRing(input,()=> 'changed source'),/SOURCE_PIN/);
 for(const mutate of [p=>p.sources['Q-bac_si'].startLine=99,p=>p.sources['LR1-BAC'].sourceAuthentication='AUTHENTICATED',p=>p.sources['LR1-BAC-ANCHOR'].path='../../secret',p=>p.sources['Q-thanh_long'].family='INDEPENDENT_SECOND_WITNESS']){
  const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRing(p),/SOURCE_DEFINITION/);
 }
 for(const mutate of [p=>p.records[0].nameHan='士',p=>p.records[0].placement.ordinal=1,p=>p.records[0].placement.evidence.pop(),p=>p.records[2].attributes.element.values=['Thủy'],p=>p.records[1].themes[0].polarity='neutral',p=>p.records[3].conditions.push({palace:'quan_loc'}),p=>p.records[0].status.publication='RELEASED',p=>p.records[0].status.editorialReview='APPROVED']){
  const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRing(p),/CLAIM_DEFINITION/);
 }
});
test('editorial revision changes content digest without promoting private source research',()=>{
 const before=prepareSupportingLocRing(),p=structuredClone(input);
 p.records[0].editorial.limitationsVi.push('Cần đối chiếu nguyên bản trước khi phê duyệt.');
 const after=prepareSupportingLocRing(p);assert.notEqual(before.records[0].contentDigest,after.records[0].contentDigest);assert.equal(before.records[0].sourceRevision,after.records[0].sourceRevision);
 for(const r of after.records){assert.equal(r.publicationIdentity,null);assert.equal(r.canonicalRegistration,'NOT_REGISTERED');assert.equal(r.editorialReview,'NOT_PERFORMED');assert.equal(r.publication,'WITHHELD');assert.equal(r.releasePermission,'NONE');assert.equal(r.sourceAuthentication,'UNRESOLVED');assert.equal(r.rights,'UNRESOLVED');}
 for(const id of IDS){assert.ok(CANONICAL_SUPPORTING_STAR_IDS.includes(id));assertServedFollowsEvaluator(id);}
 assert.equal(after.newCanonicalRecords+after.newEditorialApprovals+after.newReleased,0);
 p.publicationIdentity='supporting-stars-v1.bac_si';assert.throws(()=>prepareSupportingLocRing(p),/IDENTITY/);
 p.publicationIdentity=null;p.records[0].editorial.overviewVi='Bạn chắc chắn sẽ chết sớm.';assert.throws(()=>prepareSupportingLocRing(p),/REGRESSION/);
});

test('held unverified Ming AI comparison makes Thanh Long element visibly disputed without overwriting Qing Moc',()=>{
 const r=input.records[2],s=input.sources['MING-AI-THANH-LONG'];
 assert.equal(text(s.path).split('\n')[154],'4 青龍屬水主喜氣　大小耗屬火小耗錢財大耗退祖');
 assert.equal(s.sourceAuthentication,'UNVERIFIED_AI_COMPARISON_ONLY');
 const content=buildSupportingPublicContent(r);assert.deepEqual(content.facts.attributes.element,{valuesVi:['Mộc'],disputed:true});
 assert.ok(content.sections.some(s=>s.key==='disputes'&&s.paragraphs.some(t=>t.includes('Thủy')&&t.includes('chưa được kiểm chứng lại với ảnh'))));
 for(const mutate of [p=>p.records[2].disputedReadings=[],p=>p.records[2].disputedReadings[0].affects=[],p=>p.records[2].attributes.element.values=['Thủy'],p=>p.sources['MING-AI-THANH-LONG'].sourceAuthentication='AUTHENTICATED']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRing(p),/CLAIM_DEFINITION|SOURCE_DEFINITION/);}
});
