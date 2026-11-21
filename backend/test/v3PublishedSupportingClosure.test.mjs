// Source-comparative closure and ENGINE_CAST parity; no editorial or publication authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as loaders from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {preparedP2Data} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {p2RegistryMembers} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {chartRefForCast} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {normalizeChart} from '../src/engine/normalizeChart.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=ref=>JSON.parse(fs.readFileSync(path.join(root,ref),'utf8'));
const families=[
 ['','supporting-context-registry-pins.v1.json','docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json'],
 ['ThienKhongDao','supporting-thien-khong-context-registry-pins.v1.json','docs/engineering/supporting-campaign/thien-khong-menh/engine-controls.json'],
 ['TueCaiTuong','supporting-tue-cai-tuong-context-registry-pins.v1.json','docs/engineering/supporting-campaign/tue-cai-tuong-menh/engine-controls.json'],
 ['LuuHaPhaToai','supporting-luu-ha-pha-toai-context-registry-pins.v1.json','docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json']
].map(([name,pin,controls])=>({name,pins:read('backend/src/knowledge/semantics/interpretationV3/'+pin),controls:read(controls),
 load:loaders[`loadPublishedP2Supporting${name}Context`],privateLoad:loaders[`loadP2Supporting${name}Context`]}));
const published=families.map(f=>f.load(root));
const raws=published.map(r=>r.sources.contexts.flatMap(c=>c.packet.units));
const byId=rows=>[...rows].sort((a,b)=>a.unitId.localeCompare(b.unitId));

for(const [index,family] of families.entries())test(`fixed ${family.name||'GiaiThan'} published family retains full preparation and real-chart applicability`,t=>{
 const bounded=published[index],full=family.privateLoad(root),ids=new Set(raws[index].map(u=>u.unitId));
 assert.deepEqual(bounded.sources,full.sources);assert.deepEqual(bounded.relations,full.relations);assert.deepEqual(bounded.inventory,full.inventory);
 assert.deepEqual(bounded.handles.map(preparedP2Data),full.handles.map(preparedP2Data));
 assert.deepEqual(bounded.closure,{unitIds:[...ids],relationCount:0,cellDisputeIds:[]});
 assert.ok(bounded.handles.every(h=>preparedP2Data(h).relations.length===0&&preparedP2Data(h).disputes.length===0));
 const states=new Set();let count=0;
 const compare=(chart,ref)=>{
  const prepared=prepareV3Chart(chart,ref);assert.equal(prepared.valid,true);
  const expected=evaluateV3Batch(p2RegistryMembers(full.registry).handles,prepared.handle),actual=evaluateV3Batch(bounded.handles,prepared.handle);
  assert.equal(expected.valid,true);assert.equal(actual.valid,true);
  assert.deepEqual(byId(actual.results),byId(expected.results.filter(row=>ids.has(row.unitId))));
  actual.results.forEach(row=>states.add(row.result));count++;
 };
 const controls=family.controls.cases??family.controls.observations;
 for(const fixture of controls){const cast=castLocalChart(fixture.input);compare(cast.normalizedChart,chartRefForCast(cast));}
 const cast=castLocalChart(controls[0].input),unidentified={...chartRefForCast(cast)};delete unidentified.luuHaTable;
 compare(cast.normalizedChart,unidentified);
 if(family.name==='LuuHaPhaToai'){
  const missing=structuredClone(cast.normalizedChart);missing.input.gender=null;missing.amDuong=null;compare(missing,chartRefForCast(cast));
  for(const fixture of read('docs/knowledge/research/v3-luu-ha-source-authority/fixtures.json')){
   const[year,month,day]=fixture.solar.split('-').map(Number),input={name:'',year,month,day,hour:fixture.civilHour,gender:fixture.sex==='male'?1:-1},lunarInfo=convertB3(input).lunar;
   for(const table of ['t1-tan-bien-8-31','b3-legacy-initial']){
    const tuviInfo=calculateTuVi(lunarInfo.canIndex,lunarInfo.chiIndex,lunarInfo.lunarDay,lunarInfo.lunarMonth,hourBranchIndex(input.hour),input.gender,lunarInfo.isLeapMonth,{luuHaTable:table});
    const alternate={tuviInfo,normalizedChart:normalizeChart({tuviInfo,lunarInfo,input})};compare(alternate.normalizedChart,chartRefForCast(alternate));
   }
  }
  assert.ok(states.has('NOT_EVALUABLE'));assert.ok(states.has('UNRESOLVED'));
 }
 assert.ok(states.has('APPLIES'));assert.ok(states.has('DOES_NOT_APPLY'));
 assert.deepEqual(evaluateV3Batch(bounded.handles,null),evaluateV3Batch(full.handles,null));
 t.diagnostic(`${count} chart/reference controls; ${[...states].sort().join(',')}`);
});

test('every fixed scope rejects incoming, outgoing, nested/unknown peer references and any newly touching dispute',()=>{
 for(const [index,bounded]of published.entries()){
  const raw=raws[index],id=raw[0].unitId,cell=raw[0].starId+':'+raw[0].palace;
  for(const edge of [{left:id,right:'external'},{left:'external',right:id},{left:'external',right:'other',absenceGuards:{[id]:{condition:{}}}},
   {left:'external',right:'other',externalIdentity:{resolvesTo:[id]}},{left:'external',right:'other',futureDependency:{unit:id}}]){
   const changed=structuredClone(bounded.relations);changed.relations.push(edge);
   assert.throws(()=>loaders.verifySupportingPublishedClosure(changed,raw),/PEER_CLOSURE_REQUIRED/);
  }
  for(const dispute of [{id:'NEW',kind:'structural_parse_note',cells:[cell],summary:'new disclosure'},
   {id:'NEW',kind:'future',cells:['external:menh'],futureDependency:{unit:id}}]){
   const changed=structuredClone(bounded.relations);changed.cellDisputes.push(dispute);
   assert.throws(()=>loaders.verifySupportingPublishedClosure(changed,raw),/DISPUTE_CLOSURE_REQUIRED/);
  }
  for(const units of [raw.slice(1),[...raw,raw[0]],raw.map((u,i)=>i?u:{...u,unitId:'P2:foreign:menh:1'}),raw.map((u,i)=>i?u:{...u,starId:'tu_vi'})])
   assert.throws(()=>loaders.verifySupportingPublishedClosure(bounded.relations,units),/UNIT_SCOPE/);
 }
});

test('all fixed published loaders retain every existing source-pin and nonregular-path boundary',t=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-published-supporting-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));let pins=0;
 for(const [index,family]of families.entries()){
  for(const ref of Object.keys(family.pins.files)){const target=path.join(directory,ref);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,ref),target);}
  for(const ref of Object.keys(family.pins.files)){
   const target=path.join(directory,ref),bytes=fs.readFileSync(target);fs.unlinkSync(target);assert.throws(()=>family.load(directory),/ENOENT/);
   fs.writeFileSync(target,Buffer.concat([bytes,Buffer.from('\nchanged')]));assert.throws(()=>family.load(directory),/FILE_HASH_MISMATCH/);
   fs.writeFileSync(target,bytes);pins++;
  }
  assert.deepEqual(family.load(directory).inventory,published[index].inventory);
  const ref=Object.keys(family.pins.files)[0],target=path.join(directory,ref),bytes=fs.readFileSync(target);
  fs.unlinkSync(target);
  try{
   fs.symlinkSync(path.join(root,ref),target);
   assert.throws(()=>family.load(directory),/NONREGULAR_SOURCE/);
   fs.unlinkSync(target);
   fs.writeFileSync(target,bytes);
  }catch(error){
   if(process.platform!=='win32'||!['EPERM','EACCES'].includes(error?.code))throw error;
   // Windows without Developer Mode blocks file symlinks; verify non-regular directory & junction rejection.
   fs.mkdirSync(target);
   try{assert.throws(()=>family.load(directory),/NONREGULAR_SOURCE/);}
   finally{fs.rmSync(target,{recursive:true,force:true});}
   fs.writeFileSync(target,bytes);
   const parent=path.dirname(target),realParent=path.join(directory,`_real-parent-${index}`);
   fs.renameSync(parent,realParent);
   fs.symlinkSync(realParent,parent,'junction');
   try{assert.throws(()=>family.load(directory),/NONREGULAR_SOURCE/);}
   finally{fs.unlinkSync(parent);fs.renameSync(realParent,parent);}
  }
 }
 t.diagnostic(`${pins} per-family pinned source checks, including shared inputs`);
});
