// Internal prepared-context binding: a real published unit must never use another chart's snapshot.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizedChartCastOf} from '../src/routes/contextualRoutes.js';
import {createV3Interpreter,defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';

const selection={starId:'tham_lang',palaceId:'tu_tuc'};
const targetId='P2:tham_lang:tu_tuc:4';
// Existing development-only synthetic witnesses, not holdout or supplied user charts.
const grid=JSON.parse(fs.readFileSync(new URL('../../docs/planning/phase14/dot-prep/I-j2616-witnesses.json',import.meta.url),'utf8')).grids.B;
const rows=[];
for(const year of grid.years)for(const gender of grid.genders)
 for(const {month,hour} of grid.monthHours)for(const day of grid.days)rows.push({year,gender,month,hour,day});
const cast=(ordinal)=>normalizedChartCastOf({...rows[ordinal-1],name:''});
const assertBindingFailure=(runtime,c,prepared)=>{
 const trace=runtime.interpretCastIdentified(c,'COMPUTED',selection,prepared);
 assert.equal(trace.response.availability,'not_evaluable');
 assert.equal(trace.response.undetermined,false);
 assert.deepEqual(trace.response.interpretations,[]);
 assert.deepEqual(trace.served,[]);
 assert.deepEqual(trace.undetermined,[]);
 assert.equal(trace.traceStatus,'EVALUATION_FAILED');
 assert.deepEqual(runtime.interpretCast(c,'COMPUTED',selection,prepared),trace.response);
};

test('real published J2:616 unit follows the genuine current cast, never another cast\'s prepared facts',()=>{
 const positive=cast(84), negative=cast(10);
 for(const c of [positive,negative]){
  assert.equal(c.chart.ok,true);
  const palace=c.chart.palaces.find(p=>p.functionId==='tu_tuc');
  assert.equal(palace.branchName,'Mão');
  assert.ok(palace.stars.some(s=>s.starId==='tham_lang'));
  assert.ok(palace.stars.some(s=>s.starId==='tu_vi'));
 }
 assert.ok(negative.chart.palaces.find(p=>p.functionId==='tu_tuc').stars.some(s=>s.starId==='dia_khong'));
 assert.equal(defaultV3Release.readinessStatus(),'ready');
 assert.deepEqual(defaultV3Release.bootDiagnostics(),[]);
 const pp=defaultV3Release.prepareCast(positive), pn=defaultV3Release.prepareCast(negative);
 assert.ok(pp?.valid&&pn?.valid);
 assert.throws(()=>{positive.chart.input.hour=negative.chart.input.hour;},TypeError);
 assert.ok(Object.isFrozen(positive.chart.palaces[0].stars));
 const pos=defaultV3Release.interpretCastIdentified(positive,'COMPUTED',selection,pp);
 const neg=defaultV3Release.interpretCastIdentified(negative,'COMPUTED',selection,pn);
 assert.equal(pos.traceStatus,'COMPLETE');
 assert.equal(neg.traceStatus,'COMPLETE');
 assert.ok(pos.served.some(x=>x.unitId===targetId));
 assert.ok(!neg.served.some(x=>x.unitId===targetId));
 // Existing no-preparation path and repeated exact-handle path are unchanged.
 for(const [c,p,expected] of [[positive,pp,pos],[negative,pn,neg]]){
  assert.deepEqual(defaultV3Release.interpretCastIdentified(c,'COMPUTED',selection),expected);
  assert.deepEqual(defaultV3Release.interpretCastIdentified(c,'COMPUTED',selection,p),expected);
 }
 // Same star/palace on both valid engine charts is not enough to reuse a context.
 assertBindingFailure(defaultV3Release,negative,pp);
 assertBindingFailure(defaultV3Release,positive,pn);
});

test('prepared context is interpreter-local and tied to exact chart and calculation identity references',()=>{
 // Exercise boundary with a deliberately synthetic executor; no official approval or predicate claim.
 const record={candidateId:tokenOf(targetId),contentDigest:'SYNTHETIC',publicContent:{starId:selection.starId,palace:selection.palaceId,paragraphs:['Synthetic only.']},provenance:null};
 let calls=0, prepares=0;
 const create=()=>createV3Interpreter([record],{executorFactory:()=>{
  const run=(_chart,unitId)=>{calls+=1;return {unitId,result:'APPLIES',conventions:[]};};
  run.prepare=()=>{prepares+=1;return Object.freeze({valid:true,handle:Object.freeze({kind:'synthetic'})});};
  return run;
 }});
 const first=create(), second=create(), c=cast(84), other=cast(10);
 const prepared=first.prepareCast(c);
 assert.equal(prepares,1);
 for(let i=0;i<3;i++)assert.equal(first.interpretCast(c,'COMPUTED',selection,prepared).availability,'released');
 assert.equal(calls,3);
 assert.equal(prepares,1,'normal batch reuse does not re-prepare the same cast');
 assertBindingFailure(second,c,prepared);
 assertBindingFailure(first,other,prepared);
 assertBindingFailure(first,c,structuredClone(prepared));
 assertBindingFailure(first,c,{valid:true,handle:prepared.handle});
 assertBindingFailure(first,c,false);
 assertBindingFailure(first,{...c},prepared);
 const initialChart=c.chart;
 c.chart=other.chart;
 assertBindingFailure(first,c,prepared);
 c.chart=initialChart;
 const initialIdentity=c.calculationIdentity;
 c.calculationIdentity=Object.freeze({...initialIdentity});
 assertBindingFailure(first,c,prepared);
 c.calculationIdentity=initialIdentity;
 assert.equal(calls,3,'no evaluator ran on rejected contexts');
 assert.equal(first.interpretCast(c,'COMPUTED',selection,prepared).availability,'released');
 assert.equal(second.interpretCast(c,'COMPUTED',selection).availability,'released');
 assert.equal(first.interpretCast(c,'UNCERTAIN',selection,prepared).availability,'not_evaluable');
 assert.equal(calls,5);
});

test('successful preparation freezes nested facts once even under a shallow-frozen chart root; fresh wrapper fields require fresh preparation',()=>{
 const record={candidateId:tokenOf(targetId),contentDigest:'SYNTHETIC',publicContent:{starId:selection.starId,palace:selection.palaceId,paragraphs:['Synthetic only.']},provenance:null};
 const c=cast(84), other=cast(10), firstHour=c.chart.input.hour;
 assert.notEqual(firstHour,other.chart.input.hour);
 // A shallow parent freeze is not evidence that nested chart facts are immutable.
 Object.freeze(c.chart);
 assert.equal(Object.isFrozen(c.chart.input),false);
 const runtime=createV3Interpreter([record],{executorFactory:()=>{
  const run=(chart,unitId,_certainty,{preparedChart})=>({unitId,result:(preparedChart?.hour??chart.input.hour)===firstHour?'APPLIES':'DOES_NOT_APPLY',conventions:[]});
  run.prepare=chart=>Object.freeze({valid:true,hour:chart.input.hour});
  return run;
 }});
 const original=runtime.prepareCast(c);
 assert.ok(original.valid);
 assert.equal(Object.isFrozen(c.chart.input),true);
 assert.equal(Object.isFrozen(c.chart.palaces),true);
 assert.equal(Object.isFrozen(c.chart.palaces[0].stars[0]),true);
 assert.equal(Object.isFrozen(c),false,'wrapper itself remains replaceable');
 assert.throws(()=>{c.chart.input.hour=other.chart.input.hour;},TypeError);
 assert.equal(c.chart.input.hour,firstHour);
 const originalResult=runtime.interpretCastIdentified(c,'COMPUTED',selection,original);
 assert.equal(originalResult.response.availability,'released');
 assert.deepEqual(runtime.interpretCastIdentified(c,'COMPUTED',selection),originalResult);
 // An ordinary replacement with another genuine server cast is supported after fresh preparation.
 c.chart=other.chart;
 c.calculationIdentity=other.calculationIdentity;
 assertBindingFailure(runtime,c,original);
 const next=runtime.prepareCast(c);
 assert.ok(next.valid);
 const nextResult=runtime.interpretCastIdentified(c,'COMPUTED',selection,next);
 assert.equal(nextResult.response.availability,'no_applicable');
 assert.deepEqual(runtime.interpretCastIdentified(c,'COMPUTED',selection),nextResult);
 assertBindingFailure(runtime,c,original);
});

test('unsuccessful preparation never freezes caller chart or provenance',()=>{
 const record={candidateId:tokenOf(targetId),contentDigest:'SYNTHETIC',publicContent:{starId:selection.starId,palace:selection.palaceId,paragraphs:['Synthetic only.']},provenance:null};
 const c=cast(84);
 c.calculationIdentity={...c.calculationIdentity};
 const runtime=createV3Interpreter([record],{executorFactory:()=>{
  const run=()=>{throw Error('INVALID_PREPARATION_MUST_NOT_EXECUTE');};
  run.prepare=()=>Object.freeze({valid:false,errors:[],handle:null});
  return run;
 }});
 const rejected=runtime.prepareCast(c);
 assert.equal(rejected.valid,false);
 assert.equal(Object.isFrozen(c.chart),false);
 assert.equal(Object.isFrozen(c.calculationIdentity),false);
 assertBindingFailure(runtime,c,rejected);
});

test('preparation refuses to freeze a malformed graph even if a synthetic executor reports valid',()=>{
 const record={candidateId:tokenOf(targetId),contentDigest:'SYNTHETIC',publicContent:{starId:selection.starId,palace:selection.palaceId,paragraphs:['Synthetic only.']},provenance:null};
 const c=cast(84);
 let getterCalls=0;
 Object.defineProperty(c.chart.input,'name',{get(){getterCalls+=1;throw Error('UNSAFE_GETTER');},enumerable:true,configurable:true});
 const runtime=createV3Interpreter([record],{executorFactory:()=>{
  const run=()=>{throw Error('MALFORMED_PREPARATION_MUST_NOT_EXECUTE');};
  run.prepare=()=>Object.freeze({valid:true,handle:{}});
  return run;
 }});
 const rejected=runtime.prepareCast(c);
 assert.equal(rejected.valid,false);
 assert.equal(rejected.handle,null);
 assert.equal(getterCalls,0);
 assert.equal(Object.isFrozen(c.chart),false);
 assert.equal(Object.isFrozen(c.chart.input),false);
 assertBindingFailure(runtime,c,rejected);
});
