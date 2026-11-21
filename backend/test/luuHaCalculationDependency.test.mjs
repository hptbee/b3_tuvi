// Synthetic compiler/Rule E controls in an isolated runtime copy, never source authorization.
import test from 'node:test';
import {unitTests,integrationTests} from '../scripts/runTests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {calculationDependencies,missingCalculationDependencies,absenceCalculationBlocked} from '../src/knowledge/semantics/interpretationV3/calculationDependencies.js';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {loadSupportingTueCaiTuongSources} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement,loadP2EncodingInputs} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),table='t1-tan-bien-8-31';
const raw={unitId:'SYNTHETIC:LH',starId:'luu_ha',condition:{op:'star_present',starId:'luu_ha',target:'menh'},requiredCalculationIdentity:{luuHaTable:table}};

test('closed explicit table dependency catches anchors, nested alternatives and invalid or missing requirements',()=>{
 const dependencies=calculationDependencies(raw);assert.equal(dependencies[0].kind,'CALCULATION_IDENTITY');
 for(const ref of [{},{luuHaTable:'b3-legacy-initial'},{luuHaTable:'unknown'}])assert.equal(missingCalculationDependencies(dependencies,ref).length,1);
 assert.deepEqual(missingCalculationDependencies(dependencies,{luuHaTable:table}),[]);
 for(const requirement of [undefined,null,{},[],{luuHaTable:'b3-legacy-initial'},{luuHaTable:table,schoolId:'guess'}])assert.throws(()=>calculationDependencies({...raw,requiredCalculationIdentity:requirement}),/REQUIREMENT_INVALID/);
 assert.deepEqual(calculationDependencies({starId:'tu_vi',condition:{op:'star_present',starId:'tu_vi'}}),[]);
 assert.throws(()=>calculationDependencies({starId:'tu_vi',alternatives:[{exclusion:{op:'same_palace',starIds:['tu_vi','luu_ha']}}]}),/REQUIREMENT_INVALID/);
 assert.throws(()=>calculationDependencies({...raw,starId:'tu_vi',condition:{op:'star_present',starId:'tu_vi'}}),/OPERAND_MISMATCH/);
 assert.equal(absenceCalculationBlocked(raw,{}),true);assert.equal(absenceCalculationBlocked(raw,{luuHaTable:table}),false);
 assert.equal(absenceCalculationBlocked({...raw,requiredCalculationIdentity:undefined},{luuHaTable:table}),true);
});

test('current source-bound units retain empty calculation dependencies and reject requirement injection without registration',()=>{
 const inputs=loadSupportingTueCaiTuongSources(root);
 for(const {packet,context}of inputs.contexts){
  const raw=packet.units[0],compiled=compileP2Placement({...context,raw});assert.equal(compiled.valid,true);assert.deepEqual(compiled.dependencies,[]);
  assert.equal(compiled.unit.provenance.dependencyDigest,reviewedDigest([]));
  assert.equal(compileP2Placement({...context,raw:{...raw,requiredCalculationIdentity:{luuHaTable:table}}}).valid,false);
 }
 const {packet,...base}=loadP2EncodingInputs(root);
 for(const raw of packet.units.filter(u=>u.source!=='SPECS')){
  const output=compileP2Placement({...base,raw});if(output.valid)assert(output.dependencies.every(d=>d.kind!=='CALCULATION_IDENTITY'));
 }
});

test('isolated synthetic pinned units: missing identity stays NE and cannot become peer absence; old NE behavior unchanged',async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-lh-guard-'));
 try{
  fs.mkdirSync(path.join(temp,'backend'));fs.cpSync(path.join(root,'backend/src'),path.join(temp,'backend/src'),{recursive:true});
  fs.writeFileSync(path.join(temp,'package.json'),JSON.stringify({type:'module'}));
  fs.symlinkSync(fs.realpathSync(path.join(root,'backend/node_modules')),path.join(temp,'backend/node_modules'),process.platform==='win32'?'junction':'dir');
  const dir=path.join(temp,'backend/src/knowledge/semantics/interpretationV3'),read=file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8')),write=(file,data)=>fs.writeFileSync(path.join(dir,file),JSON.stringify(data));
  const source=loadSupportingTueCaiTuongSources(root),contexts=source.contexts.map(c=>({...structuredClone(c.context),raw:structuredClone(c.packet.units[0])}));
  const a=contexts[0].raw,b=contexts[1].raw;
  // These mutations are deliberately NOT traditional meanings or real registrations.
  a.starId='luu_ha';a.condition=raw.condition;a.requiredCalculationIdentity=raw.requiredCalculationIdentity;b.starId='thien_tai';b.condition={op:'native_sex',sex:'male'};
  for(const r of [a,b]){r.nodes=[{side:'condition',path:'$',op:r.condition.op,origin:'SOURCE_STATED',conventions:[]}];r.exclusion=null;r.alternatives=[];r.conventions=[];r.notComputable=[];}
  const pins=read('supporting-tue-cai-tuong-context-registry-pins.v1.json');
  for(const r of [a,b]){const family=pins.families.find(f=>Object.hasOwn(f.units,r.unitId));family.units[r.unitId]=reviewedDigest(r);family.stars.push(r.starId);}
  write('supporting-tue-cai-tuong-context-registry-pins.v1.json',pins);
  const relation={id:'SYNTHETIC-REL',left:a.unitId,right:b.unitId,type:'TEST_ONLY',status:'TEST_ONLY',peerEffect:'LIVE_PEER',anchors:{functionPalace:'menh',stars:[]},absenceGuards:{[a.unitId]:{condition:a.condition,requiredCalculationIdentity:a.requiredCalculationIdentity,source:'SYNTHETIC_TEST_ONLY'}}};
  const relations={relations:[relation],cellDisputes:[]},rp=read('reviewed-registry-pins.v1.json');rp.relations=reviewedDigest(relations);write('reviewed-registry-pins.v1.json',rp);
  const module=file=>import(pathToFileURL(path.join(dir,file)).href);
  const enc=await module('p2Encoding.js'),prep=await module('p2Preparation.js'),api=await module('applicability.js');
  const handles=contexts.map(context=>{const c=enc.compileP2Placement(context);assert.equal(c.valid,true,JSON.stringify(c.errors));const p=prep.prepareV3P2Unit(c.unit,context,relations);assert.equal(p.valid,true,JSON.stringify(p.errors));return p.handle;});
  const compiled=enc.compileP2Placement(contexts[0]);assert.equal(compiled.unit.provenance.dependencyDigest,reviewedDigest(compiled.dependencies));
  const forged=structuredClone(compiled.unit);forged.provenance.dependencyDigest=reviewedDigest([]);assert.equal(prep.prepareV3P2Unit(forged,contexts[0],relations).valid,false);
  const input={day:10,month:3,year:1984,hour:12,gender:1},cast=castLocalChart(input);
  for(const value of [undefined,'b3-legacy-initial',table]){
   const chart=api.prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour),...(value?{luuHaTable:value}:{})});assert.equal(chart.valid,true);
   const out=api.evaluateV3Batch(handles,chart.handle);assert.equal(out.valid,true);
   assert.equal(out.results[0].result,value===table?'CONTESTED':'NOT_EVALUABLE');
   assert.equal(out.results[1].result,'CONTESTED');assert.equal(out.results[1].peers[0].result,value===table?'APPLIES':'UNRESOLVED');
  }
  const negative={...input,hour:0},negativeCast=castLocalChart(negative);
  for(const value of [undefined,'b3-legacy-initial',table]){
   const chart=api.prepareV3Chart(negativeCast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(negative.hour),...(value?{luuHaTable:value}:{})});
   const both=api.evaluateV3Batch(handles,chart.handle);assert.equal(both.results[0].result,value===table?'DOES_NOT_APPLY':'NOT_EVALUABLE');
   const out=api.evaluateV3Batch([handles[1]],chart.handle);assert.equal(out.valid,true);
   assert.equal(out.results[0].result,value===table?'APPLIES':'CONTESTED');
   assert.equal(out.results[0].peers[0].result,value===table?'DOES_NOT_APPLY':'UNRESOLVED');
  }
  // Missing chart input is the existing global NE, not this new profile-specific peer projection.
  const missing=structuredClone(cast.normalizedChart);missing.input.day=null;
  const chart=api.prepareV3Chart(missing,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour),luuHaTable:table});
  assert(api.evaluateV3Batch(handles,chart.handle).results.every(r=>r.result==='NOT_EVALUABLE'&&r.peers[0].result==='NOT_EVALUABLE'));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});

// Registration, unlike scheduling exclusions, determines whether canonical validation executes these guards.
test('all calculation-identity regressions are present exactly once in the executed registry',()=>{
 const registry=[...unitTests,...integrationTests];
 for(const name of ['luuHaCalculationDependency','luuHaPublishedIdentity','luuHaCalculationIdentity','luuHaPublicIdentity']){
  assert.equal(registry.filter(file=>file===`test/${name}.test.mjs`).length,1,name);
 }
});
