import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingYKiep} from './prepare-supporting-y-kiep.mjs';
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
test('literal parent-observed parsed captures preserve complete sections and explicit observation limits',()=>{
 assert.equal(text(input.sources['YK1-T1-Y'].path),'3.49. Thiên Y (Thủy)\nSạch sẽ, cẩn thận, cứu giải bệnh tật.\n');
 assert.equal(text(input.sources['YK1-T1-KIEP'].path),'3.53. Kiếp Sát (Hỏa)\n- Sát phạt giết chóc, gây tai họa. Chủ sự đâm chém, mổ cắt, châm chích.\n- Tọa thủ cung Mệnh hay cung Tật Ách, có đặc tính như Địa Kiếp, thường\ngọi là Địa Kiếp thứ hai.\n');
 const a=JSON.parse(text(DIR+'/acquisition.json'));assert.equal(a.fullPdfBytesRehashed,false);assert.equal(a.imageVerification,'NOT_PERFORMED');assert.equal(a.pdfPages,277);assert.equal(a.parserLines,9861);assert.deepEqual(a.excerpts.map(e=>[e.pdfPage1Based,e.lineMap]),[[45,[1384,1385]],[46,[1404,1405,1406,1407]]]);
});
test('exact Vietnamese identities do not manufacture Han, aliases, classification or temporal scope',()=>{
 for(const r of input.records){assert.equal(resolveStar(r.nameVi).starId,r.starId);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.equal(r.classification.value,'unclassified');assert.equal(r.placement.origin,'NATAL');assert.deepEqual(r.conditions,[]);}
 assert.deepEqual(input.records.map(r=>r.attributes.element.values),[['Thủy'],['Hỏa']]);assert.ok(input.records[1].themes.every(t=>t.polarity==='unfavourable'));
 const f=JSON.parse(text(DIR+'/future-context.authored.json')).records[0];assert.equal(f.starId,'kiep_sat');assert.equal(f.alias,false);assert.equal(f.conditionProse,'Tọa thủ cung Mệnh hay cung Tật Ách');assert.equal(f.execution,'NONE');assert.equal(f.interpretation,null);assert.equal(f.publication,'WITHHELD');
});
test('independent literal four-triad source fixture reuses F01 reference derivation without engine calls',async()=>{
 const {calculate}=await import('../../docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/derive.mjs');
 const r=JSON.parse(text('docs/knowledge/research/v3-f01-final-placement-and-boundary-audit/rules.authored.json')),kr=JSON.parse(text('docs/knowledge/research/v3-f01-supporting-placement-audit/rules.authored.json'));
 const groups=[[[5,9,1],2],[[2,6,10],11],[[11,3,7],8],[[8,0,4],5]];
 for(const [branches,expected] of groups)for(const branch of branches)assert.equal(calculate({branch},r,kr,'KIEP_SAT','T1_TANBIEN').values.kiep_sat,expected);
 assert.match(text(input.sources['YK1-P-Y'].path),/Thiên Y: Thiên Riêu ở cung nào an Thiên Y ngay ở cung đó/);
 assert.equal(input.records[0].placement.leapMonthConvention,'UNRESOLVED_SOURCE_SILENT');
 // The existing F01 "allmonth cells forHình/Riêu/Y" fixture already tests all12 months; no duplicate month oracle here.
});
test('source, observation map and private contextual-comparison mutations fail closed',()=>{
 assert.equal(prepareSupportingYKiep().records.length,2);
 const reader=(changes={})=>p=>Object.hasOwn(changes,p)?changes[p]:text(p);
 assert.throws(()=>prepareSupportingYKiep(input,reader({[input.sources['YK1-T1-Y'].path]:'changed'})),/SOURCE_PIN/);
 const acq=JSON.parse(text(DIR+'/acquisition.json'));acq.imageVerification='VERIFIED';assert.throws(()=>prepareSupportingYKiep(input,reader({[DIR+'/acquisition.json']:JSON.stringify(acq)})),/ACQUISITION/);
 const future=JSON.parse(text(DIR+'/future-context.authored.json'));future.records[0].alias=true;assert.throws(()=>prepareSupportingYKiep(input,reader({[DIR+'/future-context.authored.json']:JSON.stringify(future)})),/FUTURE_CONTEXT/);
 for(const mutate of [p=>p.records[0].nameHan='天醫',p=>p.records[1].aliases=[{name:'Địa Kiếp thứ hai'}],p=>p.records[1].themes[0].polarity='neutral',p=>p.records[0].placement.leapMonthConvention='B3_DEFAULT',p=>p.records[1].placement.origin='ANNUAL',p=>p.records[1].conditions.push({palace:'ANY'}),p=>p.records[0].status.editorialReview='APPROVED']){const p=structuredClone(input);mutate(p);assert.throws(()=>prepareSupportingYKiep(p),/CLAIM_DEFINITION/);}
 const p=structuredClone(input);p.sources['YK1-T1-Y'].sourceAuthentication='AUTHENTICATED';assert.throws(()=>prepareSupportingYKiep(p),/SOURCE_DEFINITION/);
});
test('concise drafts create no canonical publication permission and rewording changes exact content digest',()=>{
 const h=prepareSupportingYKiep();assert.deepEqual(h.cohort,IDS);assert.equal(h.newCanonicalRecords+h.newEditorialApprovals+h.newReleased,0);
 for(const r of h.records){assert.equal(r.publication,'WITHHELD');assert.equal(r.editorialReview,'NOT_PERFORMED');assert.equal(r.publicationIdentity,null);assert.equal(r.releasePermission,'NONE');}
 for(const id of IDS){assert.ok(CANONICAL_SUPPORTING_STAR_IDS.includes(id));assertServedFollowsEvaluator(id);}
 for(const r of input.records){const sourceParaphrase=['overviewVi','favourableVi','unfavourableVi','conditionsVi'].map(k=>r.editorial[k]).join(' ');assert.ok(sourceParaphrase.split(/\s+/u).length<90);}
 const p=structuredClone(input);p.records[0].editorial.limitationsVi.push('Chưa hoàn tất đối chiếu.');const revised=prepareSupportingYKiep(p);assert.notEqual(h.records[0].contentDigest,revised.records[0].contentDigest);assert.equal(h.records[0].sourceRevision,revised.records[0].sourceRevision);
 p.records[1].editorial.unfavourableVi='Bạn chắc chắn sẽ chết sớm.';assert.throws(()=>prepareSupportingYKiep(p),/REGRESSION/);
});
