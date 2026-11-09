// SOURCE_COMPARATIVE table expectations; constructed real-date casts are ENGINE_CAST, not natal oracles.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Ajv from 'ajv';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {normalizeChart} from '../src/engine/normalizeChart.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {normalizedChartOf,normalizedChartCastOf} from '../src/routes/contextualRoutes.js';
import {LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {calculationIdentityFromProducer,chartRefForCast} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
import {prepareV3Chart,inspectV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
const read=path=>JSON.parse(fs.readFileSync(new URL('../../'+path,import.meta.url),'utf8'));
const authority='docs/knowledge/research/v3-luu-ha-source-authority/';
const fixtures=read(authority+'fixtures.json'),source=read(authority+'contract.json');
const T1='t1-tan-bien-8-31',LEGACY='b3-legacy-initial';
function cast(fixture,table){
 const [year,month,day]=fixture.solar.split('-').map(Number),input={name:'',year,month,day,hour:fixture.civilHour,gender:fixture.sex==='male'?1:-1};
 const lunarInfo=convertB3(input).lunar;
 assert.equal(lunarInfo.canIndex,fixture.stem,'independently recorded fixture birth stem');
 const tuviInfo=calculateTuVi(lunarInfo.canIndex,lunarInfo.chiIndex,lunarInfo.lunarDay,lunarInfo.lunarMonth,hourBranchIndex(input.hour),input.gender,lunarInfo.isLeapMonth,{luuHaTable:table});
 return {tuviInfo,normalizedChart:normalizeChart({tuviInfo,lunarInfo,input})};
}
const branch=cast=>cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='luu_ha')).branchId-1;

test('all ten source-derived fixtures retain distinct actual table identities, including seven coincident placements',()=>{
 const differences=[],coincident=[];
 for(const f of fixtures){
  const current=cast(f,T1),legacy=cast(f,LEGACY);
  assert.equal(branch(current),source.sourceTable[f.stem],f.id);assert.equal(branch(legacy),source.legacyTable[f.stem],f.id);
  const a=chartRefForCast(current),b=chartRefForCast(legacy);
  assert.equal(a.luuHaTable,T1);assert.equal(b.luuHaTable,LEGACY);assert.notDeepEqual(a,b);
  const aPrepared=prepareV3Chart(current.normalizedChart,a),bPrepared=prepareV3Chart(legacy.normalizedChart,b);
  assert.equal(aPrepared.valid,true);assert.equal(bPrepared.valid,true);
  assert.deepEqual(inspectV3Chart(aPrepared.handle).chartRef,a);assert.deepEqual(inspectV3Chart(bPrepared.handle).chartRef,b);
  if(branch(current)===branch(legacy)){coincident.push(f.stem);assert.deepEqual(current.normalizedChart,legacy.normalizedChart);}
  else differences.push(f.stem);
 }
 assert.deepEqual(differences.sort((a,b)=>a-b),source.disputedStemIndices);
 assert.equal(coincident.length,7);
});

test('unidentified producers remain unidentified even when normalization and current default are unchanged',()=>{
 const actual=cast(fixtures[0],T1),tuviInfo={...actual.tuviInfo};delete tuviInfo.luuHaTable;
 const unknown={...actual,tuviInfo};assert.equal(Object.hasOwn(chartRefForCast(unknown),'luuHaTable'),false);
 const old={...LOCAL_PROFILE,hourBranch:hourBranchIndex(actual.normalizedChart.input.hour)};
 const prepared=prepareV3Chart(actual.normalizedChart,old);assert.equal(prepared.valid,true);
 assert.deepEqual(inspectV3Chart(prepared.handle).chartRef,old,'old seven-key references stay valid, not silently tagged T1');
 assert.equal(Object.hasOwn(actual.normalizedChart,'luuHaTable'),false);
 for(const producer of [undefined,null,[],new Date(),{}, {luuHaTable:'unknown'},Object.create({luuHaTable:T1})])assert.deepEqual(calculationIdentityFromProducer(producer),{});
 let calls=0;const getter={};Object.defineProperty(getter,'luuHaTable',{get(){calls++;return T1;}});
 assert.deepEqual(calculationIdentityFromProducer(getter),{});assert.equal(calls,0);
 const proxy=new Proxy({luuHaTable:T1},{getPrototypeOf(){throw Error('must not execute proxy');}});
 assert.deepEqual(calculationIdentityFromProducer(proxy),{});
 assert.deepEqual(Object.keys(calculationIdentityFromProducer(actual.tuviInfo)),['luuHaTable'],'no birth or star data is retained in the sidecar');
});

test('optional eighth reference field is closed to known table IDs and does not relax existing reference validation',()=>{
 const c=cast(fixtures[0],T1),old={...LOCAL_PROFILE,hourBranch:hourBranchIndex(c.normalizedChart.input.hour)};
 const ajv=new Ajv({strict:true});ajv.addSchema(read('backend/src/knowledge/semantics/interpretationV3/schemas/common.v2.schema.json'));
 const check=ajv.compile({$ref:'urn:b3:interpretation-v3:common:2#/definitions/chartRef'});
 assert.equal(check(old),true);
 for(const value of [T1,LEGACY]){const ref={...old,luuHaTable:value};assert.equal(check(ref),true);assert.equal(prepareV3Chart(c.normalizedChart,ref).valid,true);}
 for(const value of [null,'','unknown','T1-TAN-BIEN-8-31','__proto__',1]){
  const ref={...old,luuHaTable:value};assert.equal(check(ref),false);assert.equal(prepareV3Chart(c.normalizedChart,ref).valid,false);
 }
 assert.equal(prepareV3Chart(c.normalizedChart,{...old,luuHaTable:undefined}).valid,false,'undefined is not JSON data and cannot be an explicit producer identity');
 assert.equal(prepareV3Chart(c.normalizedChart,{...old,luuHaTable:T1,clientTable:T1}).valid,false);
 const missing={...old,luuHaTable:T1};delete missing.engineVersion;assert.equal(check(missing),false);assert.equal(prepareV3Chart(c.normalizedChart,missing).valid,false);
});


test('server producer sidecar preserves normalized public shape and cannot select a client-claimed table',()=>{
 const f=fixtures[0],[year,month,day]=f.solar.split('-').map(Number),input={name:'',year,month,day,hour:f.civilHour,gender:f.sex==='male'?1:-1};
 const produced=normalizedChartCastOf({...input,luuHaTable:LEGACY,calculationIdentity:{luuHaTable:LEGACY}});
 assert.deepEqual(produced.chart,normalizedChartOf(input));assert.deepEqual(produced.chart,cast(f,T1).normalizedChart);
 assert.deepEqual(produced.calculationIdentity,{luuHaTable:T1},'only actual server engine metadata is carried');
 assert.deepEqual(Object.keys(produced).sort(),['calculationIdentity','chart']);
 assert.equal(Object.hasOwn(produced.chart,'luuHaTable'),false);assert.equal(Object.hasOwn(produced.chart,'calculationIdentity'),false);
});
