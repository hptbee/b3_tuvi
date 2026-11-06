import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DIR,IDS,prepareSupportingCohortC} from './prepare-supporting-cohort-c.mjs';
import {buildSupportingPublicContent,CANONICAL_SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {getStarById} from '../../backend/src/engine/starCatalog.js';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const proposal=JSON.parse(read(DIR+'/candidates.authored.json'));
test('exact retained source captures support individual identity, source-only elements and both polarities',()=>{
 assert.deepEqual(proposal.records.map(r=>[r.starId,r.nameHan,r.attributes.element.values,r.themes.map(t=>t.polarity)]),[['duong_phu',null,['Mộc'],['favourable','unfavourable']],['hoa_cai',null,['Kim'],['favourable','unfavourable']]]);
 for(const r of proposal.records){assert.equal(getStarById(r.starId).displayName,r.nameVi);assert.equal(getStarById(r.starId).element,null);assert.deepEqual(r.aliases,[]);assert.equal(r.themes[1].conditional,true);assert.equal(r.conditions[0].kind,'SOURCE_PROSE_ONLY');assert.equal(r.conditions[0].operandBinding,'NOT_EXECUTABLE');}
 assert.match(read(proposal.sources.C_DUONG.path).split('\n')[3],/Hổ đồng cung.*bắt bớ, tù đày/u);
 assert.match(read(proposal.sources.C_HOA.path).split('\n')[3],/Mộc, Riêu hội hợp.*dâm đãng/u);
 assert.deepEqual(proposal.sources.C_HOA.webParserLineMap,[1362,1363,1364,1367]);
 assert.deepEqual(prepareSupportingCohortC(),JSON.parse(read(DIR+'/handoff.generated.json')));
});
test('changed source identity, capture metadata, spans and missing/altered bytes fail closed',()=>{
 for(const change of [p=>p.sources.C_HOA.sourceAuthentication='AUTHENTICATED',p=>p.sources.C_HOA.webParserLineMap[3]=1365,p=>p.sources.C_DUONG.path='../../secret',p=>p.sources.C_PLACE_DUONG.editionId='annual-school']){const p=structuredClone(proposal);change(p);assert.throws(()=>prepareSupportingCohortC(p),/SOURCE_DEFINITION/);}
 for(const source of Object.values(proposal.sources))for(const bad of [null,read(source.path)+'changed'])assert.throws(()=>prepareSupportingCohortC(proposal,p=>p===source.path?bad:read(p)),/SOURCE_PIN/);
});
test('identity substitutions, dropped adversity, invented aliases/classification and operand certainty are refused',()=>{
 for(const change of [p=>p.records[0].starId='quoc_an',p=>p.records[0].aliases.push('堂符'),p=>p.records[1].nameHan='華蓋',p=>p.records[0].classification.value='cat_tinh',p=>p.records[0].themes.pop(),p=>p.records[1].themes[1].conditional=false,p=>p.records[1].conditions[0].connective='AND',p=>p.records[1].disputedReadings[0].note='Tấn means Tấu',p=>p.records[0].status.publication='RELEASED']){const p=structuredClone(proposal);change(p);assert.throws(()=>prepareSupportingCohortC(p),/IDENTITY|CLAIM_DEFINITION/);}
});
test('group boundaries, unresolved source tokens, natal/temporal distinctions and private future evidence cannot be promoted',()=>{
 for(const name of ['blocked.authored.json','future-context.authored.json','acquisition.json'])assert.throws(()=>prepareSupportingCohortC(proposal,p=>p===DIR+'/'+name?read(p).replace(/UNRESOLVED|SOURCE_LIMITED|NOT_PERFORMED/,'APPROVED'):read(p)),/SIDECAR_PIN/);
 const rows=JSON.parse(read(DIR+'/blocked.authored.json')).records;assert.equal(rows.length,8);assert.equal(new Set(rows.map(r=>r.starId)).size,8);assert.ok(rows.every(r=>r.generalMeaning===null&&r.publication==='WITHHELD'));
 const future=JSON.parse(read(DIR+'/future-context.authored.json')).records;assert.ok(future.every(r=>r.execution==='NONE'&&r.interpretation===null&&r.publication==='WITHHELD'));
 assert.deepEqual(future.find(r=>r.classification==='FUTURE_P2_BLOCKED_UNRESOLVED_TAN_TOKEN').sourceTokens,['Cái','Tấn']);
 const registry=[...CANONICAL_SUPPORTING_STAR_IDS];prepareSupportingCohortC();assert.deepEqual([...CANONICAL_SUPPORTING_STAR_IDS],registry);
});
test('editorial changes alter content digest without claiming a review or changing source identity',()=>{
 const p=structuredClone(proposal),before=prepareSupportingCohortC();p.records[0].editorial.limitationsVi.push('Chỉ là bản nháp theo nguồn đã dẫn.');const after=prepareSupportingCohortC(p);
 assert.notEqual(before.records[0].contentDigest,after.records[0].contentDigest);assert.equal(before.records[0].sourceRevision,after.records[0].sourceRevision);
 assert.equal(after.newReleased,0);assert.equal(after.newEditorialApprovals,0);assert.ok(after.records.every(r=>r.editorialReview==='NOT_PERFORMED'&&r.publication==='WITHHELD'));
 const content=buildSupportingPublicContent(p.records[1]);assert.equal(content.facts.themes[1].polarity,'unfavourable');
});
test('unsafe personal prediction, unrecognized editorial shape and publication identity are refused',()=>{
 for(const change of [p=>p.records[0].editorial.unfavourableVi='Bạn chắc chắn sẽ bị bắt và chết sớm.',p=>p.records[0].editorial.reviewedBy='invented',p=>p.publicationIdentity='supporting-stars-v1.duong_phu']){const p=structuredClone(proposal);change(p);assert.throws(()=>prepareSupportingCohortC(p),/REGRESSION|EDITORIAL_IDENTITY|IDENTITY/);}
 assert.deepEqual(prepareSupportingCohortC().cohort,IDS);
});
