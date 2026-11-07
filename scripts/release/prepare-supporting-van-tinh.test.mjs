import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingVanTinh} from './prepare-supporting-van-tinh.mjs';
import {resolveStar} from '../../backend/src/engine/starCatalog.js';
import {CANONICAL_SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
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
test('exact parent-observed three-line section retains original heading, element and complete favourable wording',()=>{
 assert.equal(text(input.sources['VT1-T1-MEANING'].path),'3.43. Lưu Niên Văn Tinh (Hỏa)\n- Thông minh, chuộng bằng sắc.\n- Lợi ích cho việc học hành thi cử, cầu công danh.\n');
 const a=JSON.parse(text(DIR+'/acquisition.json'));assert.equal(a.fullPdfBytesRehashed,false);assert.equal(a.imageVerification,'NOT_PERFORMED');assert.deepEqual(a.excerpts.map(e=>[e.pdfPage1Based,e.lineMap]),[[45,[1359,1360,1361]]]);
 const r=input.records[0];assert.deepEqual(r.attributes.element.values,['Hỏa']);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.equal(r.classification.value,'unclassified');assert.ok(r.themes.every(t=>t.polarity==='favourable'));assert.deepEqual(r.conditions,[]);
 const words=['overviewVi','favourableVi','unfavourableVi','conditionsVi'].map(k=>r.editorial[k]).join(' ').split(/\s+/u);assert.ok(words.length<45);
});
test('existing disclosed F01 identity binding makes source name natal van_tinh without inventing annual capabilities',()=>{
 const rules=JSON.parse(text('docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/rules.authored.json'));
 assert.deepEqual(rules.identityBindings.find(b=>b.starId==='van_tinh'),{starId:'van_tinh',sourceName:'Lưu Niên Văn Tinh',basis:'T1§8.33 explicitly uses birth-year stem; no viewed-year/annual meaning inferred'});
 assert.equal(rules.families.find(f=>f.id==='VAN_TINH').primary,'N-T1-STEM');
 const r=input.records[0];assert.equal(r.starId,'van_tinh');assert.equal(resolveStar(r.nameVi).starId,'van_tinh');assert.equal(r.identity.sourceNameVi,'Lưu Niên Văn Tinh');assert.equal(r.placement.anchor,'BIRTH_YEAR_STEM');assert.equal(r.placement.origin,'NATAL');
 assert.match(text(input.sources['VT1-T1-PLACEMENT'].path),/8\.33\. Sao Lưu Niên Văn Tinh\nTùy theo hàng Can của năm sinh/);
});
test('independent literal ten-stem natal table checks reused F01 derivation without engine calls',async()=>{
 const {calculate}=await import('../../docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/derive.mjs');
 const r=JSON.parse(text('docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/rules.authored.json')),kr=JSON.parse(text('docs/knowledge/research/v3-f01-supporting-placement-audit/rules.authored.json'));
 const expected=[5,6,8,9,8,9,11,0,2,3];for(let stem=0;stem<10;stem++)assert.equal(calculate({stem},r,kr,'VAN_TINH','T1_TANBIEN').values.van_tinh,expected[stem]);
 assert.throws(()=>calculate({},r,kr,'VAN_TINH','T1_TANBIEN'),/INPUT_NOT_EVALUABLE/);
});
test('source observation metadata, accepted identity scope and false public promotion reject synthetic mutation',()=>{
 const reader=(changes={})=>p=>Object.hasOwn(changes,p)?changes[p]:text(p);
 assert.throws(()=>prepareSupportingVanTinh(input,reader({[input.sources['VT1-T1-MEANING'].path]:'changed source'})),/SOURCE_PIN/);
 const a=JSON.parse(text(DIR+'/acquisition.json'));a.fullPdfBytesRehashed=true;assert.throws(()=>prepareSupportingVanTinh(input,reader({[DIR+'/acquisition.json']:JSON.stringify(a)})),/ACQUISITION/);
 for(const mutate of [p=>p.records[0].identity.sourceNameVi='Văn Xương',p=>p.records[0].nameHan='文星',p=>p.records[0].aliases=[{name:'Annual Wenxing'}],p=>p.records[0].placement.origin='ANNUAL',p=>p.records[0].placement.anchor='VIEW_YEAR_STEM',p=>p.records[0].attributes.element.values=['Mộc'],p=>p.records[0].themes[0].polarity='unfavourable',p=>p.records[0].status.editorialReview='APPROVED']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingVanTinh(p),/CLAIM_DEFINITION/);}
 const p=structuredClone(input);p.sources['VT1-T1-MEANING'].sourceAuthentication='AUTHENTICATED';assert.throws(()=>prepareSupportingVanTinh(p),/SOURCE_DEFINITION/);
 const h=prepareSupportingVanTinh();assert.deepEqual(h.cohort,IDS);assert.equal(h.records.length,1);assert.equal(h.newCanonicalRecords+h.newEditorialApprovals+h.newReleased,0);assert.equal(h.records[0].publication,'WITHHELD');assert.equal(h.records[0].editorialReview,'NOT_PERFORMED');assert.equal(h.records[0].publicationIdentity,null);assert.equal(h.records[0].releasePermission,'NONE');assert.ok(CANONICAL_SUPPORTING_STAR_IDS.includes('van_tinh'));assertServedFollowsEvaluator('van_tinh');
 p.sources=input.sources;p.records=structuredClone(input.records);p.records[0].editorial.limitationsVi.push('Chưa hoàn tất đối chiếu.');const revised=prepareSupportingVanTinh(p);assert.notEqual(h.records[0].contentDigest,revised.records[0].contentDigest);assert.equal(h.records[0].sourceRevision,revised.records[0].sourceRevision);
});
