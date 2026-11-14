// Real server-owned cast metadata at the public interpreter boundary; executor replies below are SYNTHETIC diagnostics only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createV3Interpreter} from '../src/knowledge/v3Release/v3Runtime.js';
const artifact=JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
// Reuse one actual committed RELEASED record; no review or permission is authored by this test.
const pilot=artifact.candidates.find(r=>r.publication==='released'&&r.publicContent.starId==='vu_khuc'&&r.publicContent.palace==='thien_di');
assert.ok(pilot);
const input={year:1993,month:3,day:10,hour:12,gender:1};
const selection={starId:'vu_khuc',palaceId:'thien_di'};
test('public interpreter forwards actual producer identity privately without accepting a client table selector',()=>{
 const calls=[];
 const runtime=createV3Interpreter([pilot],{executorFactory:()=>((chart,unitId,certainty,options)=>{
  calls.push({chart,unitId,certainty,options});return {unitId,result:'DOES_NOT_APPLY',conventions:[]};
 })});
 for(const request of [input,{...input,name:'PRIVATE_NAME_NOT_RETAINED',luuHaTable:'b3-legacy-initial',calculationIdentity:{luuHaTable:'b3-legacy-initial'}}]){
  const dto=runtime.interpret(request,selection),call=calls.at(-1);
  assert.deepEqual(Object.keys(dto).sort(),['availability','interpretations','schema','selection','undetermined']);
  assert.equal(dto.schema,'b3.v3-public-interpretations/2');assert.equal(dto.availability,'no_applicable');assert.deepEqual(dto.interpretations,[]);
  assert.deepEqual(call.options.calculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});
  assert.equal(call.certainty,'COMPUTED');assert.equal(call.chart.input.name,'');
  assert.equal(Object.hasOwn(call.chart,'luuHaTable'),false);assert.equal(Object.hasOwn(call.chart,'calculationIdentity'),false);
  assert.doesNotMatch(JSON.stringify(dto),/luuHaTable|calculationIdentity|PRIVATE_NAME_NOT_RETAINED|b3-legacy-initial|t1-tan-bien-8-31/u);
 }
 assert.equal(calls.length,2);
});
test('calendar uncertainty still closes before metadata or source execution',()=>{
 let calls=0;const runtime=createV3Interpreter([pilot],{executorFactory:()=>{calls++;return ()=>{throw Error('must not execute');};}});
 const dto=runtime.interpret({year:1967,month:7,day:7,hour:18,gender:1},selection);
 assert.equal(dto.availability,'not_evaluable');assert.deepEqual(dto.interpretations,[]);assert.equal(calls,0);
});

test('calendar closure precedes an unavailable supporting selection without computing an interpretation',()=>{
 let calls=0;const runtime=createV3Interpreter([pilot],{executorFactory:()=>{calls++;throw Error('NO_MATCH_MUST_NOT_EXECUTE');}});
 const selected={starId:'luu_ha',palaceId:'menh'};
 const uncertain=runtime.interpret({year:1967,month:7,day:20,hour:6,gender:1},selected);
 assert.equal(uncertain.availability,'not_evaluable');assert.deepEqual(uncertain.interpretations,[]);
 const certain=runtime.interpret({year:1984,month:3,day:10,hour:12,gender:1},selected);
 assert.equal(certain.availability,'no_applicable');assert.deepEqual(certain.interpretations,[]);assert.equal(calls,0);
});
