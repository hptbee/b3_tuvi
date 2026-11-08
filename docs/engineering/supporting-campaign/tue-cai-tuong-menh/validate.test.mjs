import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validate} from './validate.mjs';
import {buildControls,serializeControls,root,DIR} from './build-controls.mjs';
import {castLocalChart} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
const read=file=>fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n');
const packet=JSON.parse(read(DIR+'/candidates.authored.json'));
test('three complete source sections, exact source-scoped conditions and private status are deterministic',()=>{
 assert.deepEqual(validate(),{sourceFiles:3,privateProposals:2,preciseCells:2,engineCastControls:8,newCanonicalRegistrations:0,editorialApprovals:0,released:0,nativeSexMissing:'UNRESOLVED_NOT_FALSE'});
 assert.equal(serializeControls(buildControls()),read(DIR+'/engine-controls.json'));
 assert(packet.records[0].sourceClause.includes('Tuế, Cái tọa thủ đồng cung: ăn nói kiêu kỳ.'));
 assert(packet.records[1].sourceClause.includes('Đàn bà mà cung Mệnh có tướng tọa thủ: hay ghen tuông, hay lấn át chồng.'));
 assert(packet.records.every(r=>r.sourceClause.endsWith(' ')),'original physical trailing space remains source-significant');
});
test('changed source bytes or spans fail and CRLF transport never rewrites source content',()=>{
 const sources=JSON.parse(read(DIR+'/sources.json'));
 for(const source of Object.values(sources.sources))assert.throws(()=>validate(p=>p===source.path?read(p)+'\n':read(p),{verifyEngine:false}),/SOURCE_HASH/);
 assert.equal(validate(p=>read(p).replaceAll('\n','\r\n'),{verifyEngine:false}).sourceFiles,3);
});
test('identity, sex, cohost, palace, condition, valence and authority mutations cannot promote proposals',()=>{
 const mutations=[r=>r.records[0].cohostStarIds=['thien_cai'],r=>r.records[0].starId='luu_thai_tue',r=>r.records[1].starId='thien_tuong',r=>r.records[1].predicateProposal.items[1].sex='male',r=>r.records[1].predicateProposal.items.pop(),r=>r.records[1].palaceId='phu_the',r=>r.records[0].exclusion={op:'star_present',target:'menh',starId:'hoa_tinh'},r=>r.records[0].valenceProposal.value='FAVOURABLE',r=>r.records[1].editorial.interpretationVi='Invented',r=>r.records[0].status.publication='RELEASED',r=>r.newEditorialApprovals=1];
 for(const mutate of mutations){const p=structuredClone(packet);mutate(p);assert.throws(()=>validate(file=>file===DIR+'/candidates.authored.json'?JSON.stringify(p):read(file),{verifyEngine:false}),/DEFINITION_PIN/);}
});
test('reachable controls isolate cohost, host palace, female gate and real uncertain nominal positives',()=>{
 const rows=buildControls().observations,at=id=>rows.find(r=>r.id===id);
 assert.equal(at('tue-cai-positive').expectedFutureSourceResult.tue_cai,'TRUE');
 const outside=at('tue-cai-pair-outside-menh');assert.equal(outside.observed.namedStarBranches.thai_tue,outside.observed.namedStarBranches.hoa_cai);assert.notEqual(outside.observed.menhBranch,outside.observed.namedStarBranches.thai_tue);assert.equal(outside.expectedNominalConjunction.tue_cai,false);
 const absent=at('tue-host-without-cai');assert.equal(absent.expectedSourceGeometry.thai_tue,true);assert.equal(absent.expectedSourceGeometry.hoa_cai,false);
 const male=at('tuong-male-host-sex-negative');assert.equal(male.expectedSourceGeometry.tuong_quan,true);assert.equal(male.observed.nativeSex,'male');assert.equal(male.expectedNominalConjunction.tuong_female,false);
 assert.equal(at('tuong-female-host-positive').expectedNominalConjunction.tuong_female,true);assert.equal(at('tuong-female-nonhost').expectedNominalConjunction.tuong_female,false);
 for(const [id,key]of [['uncertain-tue-cai-nominal-positive','tue_cai'],['uncertain-tuong-female-nominal-positive','tuong_female']]){const r=at(id);assert.equal(r.observed.calendarCertainty,'BOUNDARY_UNCERTAIN');assert.equal(r.expectedNominalConjunction[key],true);assert.equal(r.expectedFutureSourceResult[key],'NOT_EVALUABLE');}
 assert(rows.every(r=>r.class==='ENGINE_CAST'&&r.actualInterpretationEvaluation==='NOT_IMPLEMENTED'));
});
test('missing sex is an explicit synthetic unknown requirement, not an invented reachable natal cast',()=>{
 const controls=buildControls();assert.equal(controls.syntheticMissingSex.requiredLeafStatus,'UNKNOWN_OR_UNRESOLVED');
 const input={...controls.observations.find(r=>r.id==='tuong-female-host-positive').input};delete input.gender;
 assert.throws(()=>castLocalChart(input),/INVALID_BIRTH_INPUT/);
 assert.equal(packet.records[1].predicateProposal.onUnknownOperand,'UNKNOWN');assert.equal(packet.records[1].predicateProposal.onUncertainNatalCalendar,'NOT_EVALUABLE');
});
