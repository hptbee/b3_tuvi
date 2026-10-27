// P5 source-comparative organization, independently covered P217/P218 natal subsets, synthetic integrity mutations.
// No whole-chart golden, source authentication or domain-method approval.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {loadWholeChartRuntime,buildWholeChartDossier,validateWholeChartDossier} from '../src/knowledge/semantics/interpretationV3/wholeChartDossier.js';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {resolveStar} from '../src/engine/starCatalog.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>JSON.parse(readFileSync(join(root,p)));
const corpus=loadP2ExecutionCorpus(root),runtime=loadWholeChartRuntime(root,corpus);
const prepare=chart=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(chart.input.hour)}).handle;
const cast=castLocalChart({day:10,month:3,year:1993,hour:12,gender:1}),handle=prepare(cast.normalizedChart),dossier=buildWholeChartDossier(runtime,handle);
const fact=(d,id)=>d.facts.find(f=>f.factId===id);
test('Ref001: CHART_SYNTHESIS119 unique existing units,26 canonical blockers,12 palaces and no fabricated synthesis',()=>{
 assert.deepEqual(buildWholeChartDossier(runtime,handle),dossier,'same prepared calculation has deterministic evidence without a result cache');
 assert.equal(dossier.scope,'CHART_SYNTHESIS');assert.equal(dossier.method,'NONE');assert.equal(dossier.publication,'WITHHELD');
 assert.equal(validateWholeChartDossier(dossier,dossier,handle).valid,true);
 assert.equal(Object.keys(dossier.units).length,119);assert.equal(dossier.palaces.length,12);
 assert.equal(new Set(dossier.palaces.flatMap(p=>p.unitIds)).size,119);
 assert.deepEqual(Object.values(dossier.units).reduce((out,u)=>{out[u.disposition]=(out[u.disposition]??0)+1;return out;},{}),
  {EXECUTABLE:41,EXECUTABLE_WITH_UNRESOLVED_OPERANDS:52,BLOCKED_MIGRATION:11,BLOCKED_SOURCE:2,BLOCKED_DOMAIN:13});
 for(const section of dossier.sections){assert.ok(section.citedUnits.length);assert.equal(new Set(section.citedUnits).size,section.citedUnits.length);for(const id of section.citedUnits)assert.ok(dossier.units[id]);assert.equal(Object.hasOwn(section,'text'),false);}
 assert.equal(dossier.gaps.filter(g=>g.status==='NO_UNIT').length,3);
 assert.deepEqual(dossier.gaps.find(g=>g.gapId==='P5-G-CUC').coveredUnitIds,['H-MC-01','H-MC-02','H-MC-03']);
 assert.equal(dossier.gaps.find(g=>g.gapId==='P5-G-CUC').status,'PARTIAL_SOURCE_COVERAGE');assert.equal(dossier.candidates.length,6);
 assert.ok(dossier.candidates.every(c=>!c.executableUnit&&['UNRESOLVED','NOT_EVALUABLE'].includes(c.result)));
 assert.ok(!('score' in dossier));assert.ok(!('overallVerdict' in dossier));
 assert.equal(dossier.units['CSI-v1-tu_vi-phu_the-05'].applicability.result,'CONTESTED');
 assert.equal(dossier.units['CSI-v1-tu_vi-phu_the-06'].applicability.result,'CONTESTED');
 const di=dossier.palaces.find(d=>d.palaceId==='thien_di');assert.ok(di.sections.find(s=>s.kind==='favourable'));assert.ok(di.sections.find(s=>s.kind==='unfavourable'));
 assert.equal(dossier.formations['P3-F-PT-REGISTRY'].applicability.result,'UNRESOLVED');assert.equal(dossier.formations['P3-F-TA-REGISTRY'].applicability.result,'UNRESOLVED');
 for(const id of ['tai_bach','huynh_de']){const p=dossier.palaces.find(p=>p.palaceId===id);assert.equal(p.vcd.isVcd,true);assert.deepEqual(p.vcd.borrowedUnitIds,[]);assert.deepEqual(p.vcd.borrowedMainStarIds,[]);}
 assert.equal(dossier.palaces.find(p=>p.palaceId==='huynh_de').unitIds.length,0);
});
test('actual seven-field chartRef and per-fact provenance: year/Mệnh thuận lý is not hour parity or a meaning',()=>{
 assert.deepEqual(dossier.chartRef,{...LOCAL_PROFILE,hourBranch:7});
 assert.deepEqual(fact(dossier,'menhElement').value,{napAm:'Kiếm Phong Kim',element:'Kim'});
 assert.equal(fact(dossier,'cuc').value.element,'Mộc');assert.equal(fact(dossier,'menhCucRelation').value,'Mệnh khắc Cục');
 assert.equal(fact(dossier,'yinYangSex').value,'Âm Nam');assert.equal(fact(dossier,'thuanLy').value,'Âm Dương thuận lý');
 assert.equal(fact(dossier,'menhThanColocation').value,true);assert.deepEqual(fact(dossier,'hourMenhBranches').value,{hourBranchId:7,menhBranchId:10});
 for(const f of dossier.facts){assert.ok(['CALCULATED','SCHOOL_SPECIFIC','UNSOURCED'].includes(f.factStatus));assert.deepEqual(f.provenance.profile,dossier.chartRef);assert.equal(f.provenance.calculationRevision,dossier.calculationRevision);}
 assert.equal(fact(dossier,'chuMenh').factStatus,'SCHOOL_SPECIFIC');assert.equal(fact(dossier,'chuThan').factStatus,'SCHOOL_SPECIFIC');
 assert.equal(fact(dossier,'mainStarBrightness').operandEligible,false);assert.equal(fact(dossier,'mainStarBrightness').factStatus,'SCHOOL_SPECIFIC');
 assert.equal(fact(dossier,'hoaBrightness').factStatus,'UNSOURCED');assert.equal(fact(dossier,'hoaBrightness').operandEligible,false);
 assert.equal(fact(dossier,'tuHoaTable').operandEligible,false);assert.ok(fact(dossier,'tuHoaTable').value.carriers.every(c=>c.operandBinding==='RUNTIME_ASSOCIATION_NOT_SOURCE_BINDING'));
});
test('independently authored P217 F02-F03-PT natal subset: separated body, different yearChi/menhChi lord identities; no overlay',()=>{
 const fixture=read('docs/knowledge/research/v3-p3-source-fixture-verification/fixtures.authored.json').find(f=>f.fixtureId==='F02-F03-PT');
 const [year,month,day]=fixture.solar.split('-').map(Number),input={day,month,year,hour:fixture.hourIndex*2,gender:1};
 const actual=castLocalChart(input),chart=actual.normalizedChart,d=buildWholeChartDossier(runtime,prepare(chart));
 assert.equal(chart.palaces.find(p=>p.functionId==='menh').branchId,fixture.facts.menh+1);
 assert.equal(chart.palaces.find(p=>p.isThan).branchId,fixture.facts.than+1);
 assert.equal(fact(d,'menhThanColocation').value,false);assert.equal(fact(d,'bodyPalace').meaningStatus,'NO_UNIT_FOR_BODY_PALACE_MEANING');assert.equal(fact(d,'bodyPalace').value.palaceId,'phuc_duc');
 assert.equal(resolveStar(fact(d,'chuMenh').value).starId,fixture.facts.chuMenh.yearChi);
 const l=actual.lunarInfo,alternate=calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,hourBranchIndex(input.hour),1,l.isLeapMonth,{chuMenhBy:'menhChi'});
 assert.equal(resolveStar(alternate.chuMenh).starId,fixture.facts.chuMenh.menhChi);
 assert.notEqual(actual.tuviInfo.chuMenh,alternate.chuMenh);
 // Existing calculation alternative is audit-only, never a newly approved V3 execution school.
 assert.equal(prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour),chuMenhBy:'menhChi'}).valid,false);
 for(const [starId,branch] of Object.entries(fixture.facts.main))assert.equal(chart.palaces.find(p=>p.stars.some(s=>s.starId===starId)).branchId,branch+1,starId);
 assert.deepEqual(d.palaces.map(p=>p.unitIds),dossier.palaces.map(p=>p.unitIds),'body separation never moves or duplicates local units');
 assert.ok(d.gaps.some(g=>g.gapId==='P5-G-LORD'&&g.status==='NO_UNIT'));
});
test('P218 independently recorded covered carrier/branch subset stays school-bound, never C001 authorization or complete F01',()=>{
 const external=read('docs/knowledge/research/v3-f01-independent-placement-audit/evidence/external-observed.json').fixtures.find(f=>f.fixtureId==='REF001');
 const names={'祿':'hoa_loc','權':'hoa_quyen','科':'hoa_khoa','忌':'hoa_ky'},carrierNames={'破軍':'pha_quan','巨門':'cu_mon','太陰':'thai_am','貪狼':'tham_lang'};
 for(const [slot,expected] of Object.entries(external.carriers)){
  const actual=fact(dossier,'tuHoaTable').value.carriers.find(c=>c.starId===names[slot]);
  assert.ok(actual,slot);assert.equal(actual.sourceStarId,carrierNames[expected.name]);
  assert.equal(cast.normalizedChart.palaces.find(p=>p.functionId===actual.palaceId).branchId,expected.branch+1);
 }
 assert.equal(fact(dossier,'tuHoaTable').factStatus,'SCHOOL_SPECIFIC');assert.equal(fact(dossier,'tuHoaTable').operandEligible,false);
 assert.equal(dossier.units['P2:thai_duong:tat_ach:3'].applicability.result,'UNRESOLVED');
});
test('missing calculation metadata is NOT_EVALUABLE per fact; known Mệnh remains available, domain meanings stay NO_UNIT',()=>{
 const missing=structuredClone(cast.normalizedChart);missing.lunar.chiIndex=null;missing.banMenh=null;missing.chuThan=null;
 const d=buildWholeChartDossier(runtime,prepare(missing));
 for(const id of ['chuMenh','chuThan','menhElement']){assert.equal(fact(d,id).availability,'NOT_EVALUABLE');assert.equal(fact(d,id).value,null);}
 assert.equal(fact(d,'menhBranch').availability,'AVAILABLE');assert.equal(fact(d,'cuc').availability,'AVAILABLE');
 assert.ok(d.gaps.some(g=>g.gapId==='P5-G-CUC'&&g.status==='PARTIAL_SOURCE_COVERAGE'));
});
test('source/condition/ruling/nested provenance, duplicated/missing citations, scores, borrowed stars and cross-chart forgeries reject',()=>{
 const id=Object.keys(dossier.units)[0];
 for(const mutate of [d=>{d.units[id].source.evidence.lfSha256='0'.repeat(64);},d=>{d.units[id].condition={op:'true'};},d=>{d.facts[0].provenance.profile.schoolId='FAKE';},
  d=>{d.sections[0].citedUnits.push('P5-C-HOUR-PARITY');},d=>{d.sections[0].citedUnits.pop();},d=>{d.method='SCORE';},d=>{d.score=null;},d=>{d.overallVerdict='GOOD';},
  d=>{d.palaces[0].vcd.borrowedMainStarIds=['tu_vi'];},d=>{d.rights='CLEARED';},d=>{d.formations['P3-F-TA-REGISTRY'].applicability.result='APPLIES';}]){
   const bad=structuredClone(dossier);mutate(bad);assert.equal(validateWholeChartDossier(bad,dossier,handle).valid,false);
 }
 assert.equal(validateWholeChartDossier(dossier,structuredClone(dossier),handle).valid,false);
 assert.equal(validateWholeChartDossier(dossier,dossier,prepare(cast.normalizedChart)).valid,false);
 assert.throws(()=>buildWholeChartDossier(runtime,cast.normalizedChart),/UNPREPARED/);
 let reads=0;const bad=new Proxy({}, {ownKeys(){reads++;throw Error();}});assert.equal(validateWholeChartDossier(bad,dossier,handle).valid,false);assert.equal(reads,0);
});
test('P5 full input/pointer pins are checked against actual files; frozen packets are never rewritten',()=>{
 const packet=read('docs/knowledge/research/v3-p5-ref001-whole-chart/chart-synthesis.json'),temp=mkdtempSync(join(tmpdir(),'p5-pins-'));
 try{
  for(const p of ['docs/knowledge/research/v3-p5-ref001-whole-chart/chart-synthesis.json',...packet.inputs.map(p=>p.path)]){
   const target=join(temp,p);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,readFileSync(join(root,p)));
  }
  const source=join(temp,packet.sources[0].path);writeFileSync(source,'corrupted source');
  assert.throws(()=>loadWholeChartRuntime(temp,corpus),/P5_INPUT_PIN_MISMATCH/);
 }finally{rmSync(temp,{recursive:true,force:true});}
});
