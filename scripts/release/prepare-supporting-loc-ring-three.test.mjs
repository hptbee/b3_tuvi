import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingLocRingThree} from './prepare-supporting-loc-ring-three.mjs';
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
test('literal individual Benh Phu clause has adverse meaning and no source element',()=>{
 const r=input.records[0],s=input.sources['LR3-Q-BENH'];assert.equal(text(s.path).split('\n')[108],'病符主病');
 assert.equal(r.starId,'benh_phu');assert.equal(resolveStar(r.nameVi).starId,r.starId);assert.equal(r.nameHan,'病符');assert.deepEqual(r.attributes,{});assert.equal(r.themes[0].polarity,'unfavourable');assert.deepEqual(r.conditions,[]);
 const content=buildSupportingPublicContent(r);assert.ok(!Object.hasOwn(content.facts.attributes,'element'));assert.ok(content.sections.find(s=>s.key==='unfavourable').paragraphs[0].includes('chủ bệnh'));
});
test('keyed name correspondence and retained natal order support ordinal8 independently of colors',()=>{
 const zh=text(input.sources['LR3-M-ZH'].path),vi=text(input.sources['LR3-M-VI'].path),ring=text(input.sources['LR3-T1-BAC'].path);
 assert.match(zh,/bingfu: '病符'/);assert.match(vi,/bingfu: 'Bệnh Phù'/);assert.match(ring,/Phi Liêm, Hỷ Thần, Bệnh Phù/);
 assert.match(ring,/theo hàng Can của năm sinh/);assert.equal(input.records[0].placement.ordinal,8);assert.equal(input.records[0].placement.origin,'NATAL');
 const modern='docs/knowledge/research/fortune/modern-decadal-mutagen/',manifest=JSON.parse(text(modern+'manifest.json'));for(const key of ['LR3-M-ZH','LR3-M-VI']){const s=input.sources[key];assert.equal(s.fileLfSha256,manifest.files[s.path.slice(modern.length)]);}
});
test('Quan Phu candidate records irreducible identity dispute without authoring or conflating the two catalog IDs',()=>{
 const b=input.blockedRecords[0];assert.equal(resolveStar('Quan Phủ').starId,'quan_phu_1ee7');assert.equal(resolveStar('Quan Phù').starId,'quan_phu_f9');
 assert.equal(text(input.sources['LR3-Q-QUAN'].path).split('\n')[109],'官府主官符');assert.match(text(input.sources['LR3-T1-BAC'].path),/Đại Hao, Phục Binh, Quan Phù\./);
 assert.match(text(input.sources['LR3-M-ZH'].path),/guanfu: '官府'/);assert.match(text(input.sources['LR3-M-VI'].path),/guanfu: 'Quan Phủ'/);
 assert.equal(b.generalMeaning,null);assert.equal(b.status,'BLOCKED_IDENTITY');assert.equal(b.candidateOrdinal,11);
 const handoff=prepareSupportingLocRingThree();assert.equal(handoff.records.length,1);assert.equal(handoff.blockedRecords[0].placement,'SOURCE_PROFILE_IDENTITY_AMBIGUOUS');assert.equal(handoff.blockedRecords[0].generalMeaning,null);
});
test('source pin and synthetic disease, element, identity, profile and false-promotion changes fail closed',()=>{
 assert.throws(()=>prepareSupportingLocRingThree(input,()=> 'changed source'),/SOURCE_PIN/);
 for(const mutate of [p=>p.sources['LR3-Q-BENH'].startLine=108,p=>p.sources['LR3-T1-BAC'].sourceAuthentication='AUTHENTICATED',p=>p.sources['LR3-M-ZH'].family='INDEPENDENT_CLASSICAL_WITNESS']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRingThree(p),/SOURCE_DEFINITION/);}
 for(const mutate of [p=>p.records[0].attributes.element={values:['Thổ']},p=>p.records[0].placement.ordinal=9,p=>p.records[0].placement.origin='ANNUAL',p=>p.records[0].themes[0].polarity='favourable',p=>p.records[0].conditions.push({disease:'specific'}),p=>p.records[0].status.publication='RELEASED']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRingThree(p),/CLAIM_DEFINITION/);}
 for(const mutate of [p=>p.blockedRecords[0].starId='quan_phu_f9',p=>p.blockedRecords[0].generalMeaning='官府主官符',p=>p.blockedRecords[0].status='VERIFIED']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingLocRingThree(p),/BLOCKED_DEFINITION/);}
 const p=structuredClone(input);p.records[0].editorial.unfavourableVi='Bạn chắc chắn sẽ mắc bệnh.';assert.throws(()=>prepareSupportingLocRingThree(p),/REGRESSION/);
});
test('one private authored draft and one blocked candidate create no canonical record, review or public permission',()=>{
 const h=prepareSupportingLocRingThree();assert.deepEqual(h.cohort,IDS);assert.equal(h.newCanonicalRecords+h.newEditorialApprovals+h.newReleased,0);
 for(const r of [...h.records,...h.blockedRecords]){assert.equal(r.publication,'WITHHELD');assert.equal(r.editorialReview,'NOT_PERFORMED');}
 assert.equal(h.records[0].publicationIdentity,null);assert.equal(h.records[0].canonicalRegistration,'NOT_REGISTERED');assert.equal(h.records[0].releasePermission,'NONE');
 // Both cohort identities are now canonical (Quan Phủ via its own later cohort, OD-SUP-QPHU-01); their served state follows only the evaluator.
 for(const id of IDS){assert.ok(CANONICAL_SUPPORTING_STAR_IDS.includes(id));assertServedFollowsEvaluator(id);}
 // Historical fact: this ring's handoff still records Quan Phủ only as a blocked candidate, so its registration grants this proposal nothing.
 assert.deepEqual(h.blockedRecords.map(b=>[b.starId,b.placement,b.publication]),[['quan_phu_1ee7','SOURCE_PROFILE_IDENTITY_AMBIGUOUS','WITHHELD']]);
 const p=structuredClone(input);p.records[0].editorial.limitationsVi.push('Cần đối chiếu nguyên bản.');const revised=prepareSupportingLocRingThree(p);assert.notEqual(h.records[0].contentDigest,revised.records[0].contentDigest);assert.equal(h.records[0].sourceRevision,revised.records[0].sourceRevision);
});
