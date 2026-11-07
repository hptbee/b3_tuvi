import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingLocRingTwo} from './prepare-supporting-loc-ring-two.mjs';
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
test('literal source clauses preserve both adversity and the unresolved full Tuong Quan qualification',()=>{
 const q=text(input.sources['Q-tuong_quan'].path).split('\n');
 assert.deepEqual([q[103],q[105],q[106],q[107]],['將軍屬木主威猛欠合','飛廉屬火主孤','喜神屬火主喜氣','伏兵屬火主口舌']);
 assert.deepEqual(input.records.map(r=>[r.starId,r.placement.ordinal,r.themes[0].polarity]),[['tuong_quan',4,'neutral'],['phi_liem',6,'unfavourable'],['hi_than',7,'favourable'],['phuc_binh',10,'unfavourable']]);
 assert.equal(input.records[0].status.meaning,'SOURCE_LIMITED');
 assert.ok(buildSupportingPublicContent(input.records[0]).facts.themes.every(t=>t.disputed));
 for(const r of input.records){assert.equal(resolveStar(r.nameVi).starId,r.starId);assert.deepEqual(r.aliases,[]);assert.deepEqual(r.conditions,[]);}
});
test('name correspondence pins distinguish natal Fly Lian and Xi Shen without guessing aliases',()=>{
 const zh=text(input.sources['M-ZH'].path),vi=text(input.sources['M-VI'].path),aliases=text(input.sources['M-ALIASES'].path);
 assert.match(zh,/faylian: '飛廉'/);assert.match(vi,/faylian: 'Phi Liêm'/);assert.match(aliases,/'Phi Liêm\(飛廉\)': 'faylian'/);assert.match(aliases,/'Phi Liêm\(蜚廉\)': 'feilian'/);
 assert.match(zh,/xishen: '喜神'/);assert.match(vi,/xishen: 'Hỷ Thần'/);assert.match(zh,/tianxi: '天喜'/);
 const modern='docs/knowledge/research/fortune/modern-decadal-mutagen/';
 const manifest=JSON.parse(text(modern+'manifest.json'));
 for(const key of ['M-ZH','M-VI','M-ALIASES','M-TIANXI']){const s=input.sources[key];assert.equal(s.fileLfSha256,manifest.files[s.path.slice(modern.length)]);}
 assert.match(input.records[1].identity.note,/No 飛簾 equivalence established/);
 assert.match(input.records[2].identity.note,/Distinct from tianxi/);
 assert.ok(!IDS.some(id=>id.startsWith('quan_phu')));
});
test('pinned source attribution, natal scope and meaningful adverse claims reject synthetic mutations',()=>{
 assert.equal(prepareSupportingLocRingTwo().records.length,4);
 assert.throws(()=>prepareSupportingLocRingTwo(input,()=> 'changed'),/SOURCE_PIN/);
 for(const mutate of [p=>p.sources['M-ALIASES'].startLine=21,p=>p.sources['Q-phi_liem'].family='INDEPENDENT_CORROBORATION',p=>p.sources['LR2-BAC'].sourceAuthentication='AUTHENTICATED',p=>p.sources['M-VI'].path='../../secret']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRingTwo(p),/SOURCE_DEFINITION/);}
 for(const mutate of [p=>p.records[1].nameHan='蜚廉',p=>p.records[1].nameHan='飛簾',p=>p.records[2].starId='thien_hy',p=>p.records[2].nameHan='天喜',p=>p.records[0].sourceDefinition.clause='將軍屬木主威猛',p=>p.records[0].disputedReadings=[],p=>p.records[3].themes[0].polarity='favourable',p=>p.records[1].placement.origin='ANNUAL',p=>p.records[2].placement.ordinal=6,p=>p.records[0].status.meaning='VERIFIED',p=>p.records[3].status.publication='RELEASED']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRingTwo(p),/IDENTITY|CLAIM_DEFINITION/);}
});
test('private content digests bind rewording independently of source revision and cannot authorize publication',()=>{
 const before=prepareSupportingLocRingTwo(),p=structuredClone(input);p.records[3].editorial.limitationsVi.push('Cần đối chiếu nguyên bản.');const after=prepareSupportingLocRingTwo(p);
 assert.notEqual(before.records[3].contentDigest,after.records[3].contentDigest);assert.equal(before.records[3].sourceRevision,after.records[3].sourceRevision);
 for(const r of after.records){assert.equal(r.publicationIdentity,null);assert.equal(r.publication,'WITHHELD');assert.equal(r.editorialReview,'NOT_PERFORMED');assert.equal(r.canonicalRegistration,'NOT_REGISTERED');assert.equal(r.releasePermission,'NONE');assert.equal(r.rights,'UNRESOLVED');}
 // tuong_quan was later registered canonically by its own pathway; every id now served follows only the evaluator.
 // A private draft digest (before or after rewording) is never the current effective canonical digest and never carries
 // an approval (a draft digest may legitimately appear only as an earlier rejected pre-revision review), so the draft
 // can never stand in for a reviewed record.
 for(const id of IDS){
  const priv=[before,after].map(x=>x.records.find(r=>r.starId===id).contentDigest);
  if(CANONICAL_SUPPORTING_STAR_IDS.includes(id)){
   assertServedFollowsEvaluator(id);
   const canonicalRecord=effectiveSupportingPacket.records.find(r=>r.starId===id);
   for(const digest of priv)assert.notEqual(digest,canonicalRecord.contentDigest,id);
   assert.ok(supportingAiLedger.entries.find(e=>e.starId===id).aiVerification.every(d=>!(d.decision==='approved'&&priv.includes(d.reviewedDigest))),id);
  }else{assert.ok(id==='tuong_quan',id);assert.equal(defaultSupportingStarRelease.entry(id),null);}
 }
 assert.equal(after.newCanonicalRecords+after.newEditorialApprovals+after.newReleased,0);
 p.publicationIdentity='supporting-stars-v1.phuc_binh';assert.throws(()=>prepareSupportingLocRingTwo(p),/IDENTITY/);
 p.publicationIdentity=null;p.records[1].editorial.overviewVi='Bạn chắc chắn sẽ chết sớm.';assert.throws(()=>prepareSupportingLocRingTwo(p),/REGRESSION/);
});

test('unverified Ming AI 欠和 comparison cannot silently resolve the full Qing 欠合 clause',()=>{
 const s=input.sources['MING-AI-TUONG-QUAN'];assert.equal(text(s.path).split('\n')[155],'5 將軍屬木主威猛欠和');assert.equal(s.sourceAuthentication,'UNVERIFIED_AI_COMPARISON_ONLY');
 assert.equal(input.records[0].sourceDefinition.clause,'將軍屬木主威猛欠合');assert.match(input.records[0].editorial.disputesVi,/未|Chưa/);
 const p=structuredClone(input);p.sources['MING-AI-TUONG-QUAN'].sourceAuthentication='AUTHENTICATED';assert.throws(()=>prepareSupportingLocRingTwo(p),/SOURCE_DEFINITION/);
});
