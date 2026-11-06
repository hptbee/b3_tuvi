import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingCohortD} from './prepare-supporting-cohort-d.mjs';
import {CANONICAL_SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const input=JSON.parse(read(DIR+'/candidates.authored.json'));
test('three individual bounded subjects preserve natal identity, conditions and genuine source uncertainty',()=>{
 assert.deepEqual(input.records.map(r=>[r.starId,r.placement.offset]),[['thieu_duong',1],['tue_pha',6],['dieu_khach',10]]);
 for(const r of input.records){assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.equal(r.placement.origin,'NATAL');assert.equal(r.placement.yearDriver,'BIRTH_YEAR_BRANCH');}
 const [duong,pha,dieu]=input.records;
 assert.deepEqual(duong.conditions[0].requirements,['SOURCE_NHAT_BRIGHT','SAME_PALACE']);assert.equal(duong.themes[0].conditional,true);
 assert.equal(pha.conditions[0].bodyNotFunctionalPalace,true);assert.equal(pha.conditions[0].connective,'UNRESOLVED_SOURCE_PUNCTUATION');
 assert.equal(dieu.conditions[0].meaning,'UNRESOLVED_TEXTUAL_NEGATION');assert.match(read(input.sources.D_DIEU_KHACH.path),/gây ra không sự chẳng lành/);
 assert.deepEqual(prepareSupportingCohortD(),JSON.parse(read(DIR+'/handoff.generated.json')));
});
test('source authority, annual driver, wrong identity, guessed binding and dropped qualifiers fail closed',()=>{
 for(const change of [p=>p.records[0].starId='thai_duong',p=>p.records[0].conditions[0].requirements.pop(),p=>p.records[0].conditions[0].operandBinding='APPROVED',p=>p.records[1].placement.yearDriver='VIEWING_YEAR_BRANCH',p=>p.records[2].disputedReadings=[],p=>p.records[2].themes[0].polarity='favourable',p=>p.records[1].aliases.push('annual-tue-pha'),p=>p.records[1].status.publication='RELEASED']){const p=structuredClone(input);change(p);assert.throws(()=>prepareSupportingCohortD(p),/IDENTITY|CLAIM_DEFINITION/);}
});
test('all exact source file/spans and capture metadata are required',()=>{
 for(const source of Object.values(input.sources))for(const bad of [null,read(source.path)+'changed'])assert.throws(()=>prepareSupportingCohortD(input,p=>p===source.path?bad:read(p)),/SOURCE_PIN/);
 for(const change of [p=>p.sources.D_THIEU_DUONG.path='../../private',p=>p.sources.D_THIEU_DUONG.captureScope='FULL_ENTRY',p=>p.sources.D_TUE_PHA.sourceAuthentication='AUTHENTICATED']){const p=structuredClone(input);change(p);assert.throws(()=>prepareSupportingCohortD(p),/SOURCE_DEFINITION/);}
});
test('blocked subjects and future OR relations cannot be silently promoted or collapsed',()=>{
 for(const n of ['blocked.authored.json','future-context.authored.json','identity-placement.json','acquisition.json'])assert.throws(()=>prepareSupportingCohortD(input,p=>p===DIR+'/'+n?read(p).replace(/UNRESOLVED|WITHHELD|NATAL|NOT_PERFORMED/,'APPROVED'):read(p)),/SIDECAR_PIN/);
 const blocked=JSON.parse(read(DIR+'/blocked.authored.json')).records;assert.equal(blocked.length,4);assert.ok(blocked.every(r=>r.generalMeaning===null&&r.publication==='WITHHELD'));
 const future=JSON.parse(read(DIR+'/future-context.authored.json')).records,khoa=future.find(r=>r.id==='D-THIEU-KHOA');
 assert.equal(khoa.subjectAlternative,'SOURCE_EXPLICIT_OR');assert.equal(khoa.relationConnective,'SOURCE_EXPLICIT_OR');assert.deepEqual(khoa.relationAlternative,['đồng cung','xung chiếu']);assert.ok(future.every(r=>r.execution==='NONE'&&r.interpretation===null));
});
test('editorial wording changes create a new digest without review permission or source change',()=>{
 const before=prepareSupportingCohortD(),p=structuredClone(input);p.records[0].editorial.limitationsVi.push('Chỉ là bản nháp theo câu nguồn đã dẫn.');const after=prepareSupportingCohortD(p);
 assert.notEqual(before.records[0].contentDigest,after.records[0].contentDigest);assert.equal(before.records[0].sourceRevision,after.records[0].sourceRevision);
 assert.equal(after.newReleased,0);assert.equal(after.newEditorialApprovals,0);assert.ok(after.records.every(r=>r.editorialReview==='NOT_PERFORMED'&&r.publication==='WITHHELD'));
 const ids=[...CANONICAL_SUPPORTING_STAR_IDS];prepareSupportingCohortD();assert.deepEqual([...CANONICAL_SUPPORTING_STAR_IDS],ids);
});
test('unsafe prediction and fabricated publication/reviewer fields are refused',()=>{
 for(const change of [p=>p.records[1].editorial.unfavourableVi='Bạn chắc chắn mắc bệnh và chết sớm.',p=>p.records[0].editorial.approvedBy='fake',p=>p.publicationIdentity='supporting-stars-v1.thieu_duong']){const p=structuredClone(input);change(p);assert.throws(()=>prepareSupportingCohortD(p),/REGRESSION|EDITORIAL_IDENTITY|IDENTITY/);}
 assert.deepEqual(prepareSupportingCohortD().cohort,IDS);
});
