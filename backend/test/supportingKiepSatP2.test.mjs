// Source-bound literal clauses and ENGINE_CAST controls for Kiếp Sát (§3.53); no canonical or editorial authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {
 loadP2SupportingKiepSatContext,
 loadSupportingKiepSatSources,
 loadPublishedP2SupportingKiepSatContext,
 loadP2SupportingContext,
 loadP2SupportingThienKhongDaoContext,
 loadP2SupportingTueCaiTuongContext,
 loadP2SupportingLuuHaPhaToaiContext,
} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3Chart,evaluateV3Condition,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {V3_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),read=file=>fs.readFileSync(root+file,'utf8');
const loaded=loadP2SupportingKiepSatContext(root),ids=['P2:kiep_sat:menh:1','P2:kiep_sat:tat_ach:1'];
const cells=[{starId:'kiep_sat',palaceId:'menh'},{starId:'kiep_sat',palaceId:'tat_ach'}];
const prepare=(chart,input)=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
const input=index=>{const entry=loaded.sources.contexts[0];return {...entry.context,raw:entry.packet.units[index]};};

const CONTROLS=[
 {id:'kiep-sat-menh-positive',input:{year:1984,month:3,day:10,hour:20,gender:1},certainty:'COMPUTED',ksPal:'menh',dkPal:'quan_loc',expected:{menh:'APPLIES',tat_ach:'DOES_NOT_APPLY'}},
 {id:'kiep-sat-tat-ach-positive',input:{year:1984,month:3,day:10,hour:10,gender:1},certainty:'COMPUTED',ksPal:'tat_ach',dkPal:'thien_di',expected:{menh:'DOES_NOT_APPLY',tat_ach:'APPLIES'}},
 {id:'dia-kiep-at-menh-not-kiep-sat-alias',input:{year:1984,month:3,day:10,hour:4,gender:1},certainty:'COMPUTED',ksPal:'quan_loc',dkPal:'menh',expected:{menh:'DOES_NOT_APPLY',tat_ach:'DOES_NOT_APPLY'}},
 {id:'kiep-sat-uncertain-boundary',input:{year:1967,month:7,day:20,hour:12,gender:1},certainty:'BOUNDARY_UNCERTAIN',ksPal:'tat_ach',dkPal:'quan_loc',expected:{menh:'NOT_EVALUABLE',tat_ach:'NOT_EVALUABLE'}},
];

test('two separately anchored §3.53 clauses compile with SUPPORTING_T1 and remain WITHHELD / NOT_REVIEWED',()=>{
 assert.deepEqual(loaded.inventory.map(row=>row.unitId),ids);
 assert.equal(loaded.handles.length,2);
 for(const [i,palace]of ['menh','tat_ach'].entries()){
  const id=ids[i],result=compileP2Placement(input(i));
  assert.equal(result.valid,true);
  assert.equal(result.sourceFamily,'SUPPORTING_T1');
  assert.equal(result.unit.unitId,id);
  assert.equal(result.unit.statement.valence,'UNFAVOURABLE');
  assert.equal(result.unit.condition.op,'star_present');
  assert.equal(result.unit.condition.target,palace);
  assert.equal(result.unit.condition.starId,'kiep_sat');
  assert.equal(result.unit.condition.origin,'SOURCE_STATED');
  assert.equal(result.unit.exclusion,null);
  assert.deepEqual(result.dependencies,[]);
  assert.equal(result.unit.statement.clause,input(i).raw.clause);
  assert.equal(result.unit.status.editorialRelease.state,'WITHHELD');
  assert.equal(result.unit.status.sourceFidelity,'NOT_REVIEWED');
  assert.equal(V3_UNIT_IDS.includes(id),true,'canonical registration is separate; private compiler still grants no publication');
 }
 assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&row.interpretationAllowed===false));
 const pub=loadPublishedP2SupportingKiepSatContext(root);
 assert.equal(pub.handles.length,2);
 assert.deepEqual(pub.closure,{unitIds:ids,relationCount:0,cellDisputeIds:[]});
 assert(pub.inventory.every(row=>row.publication==='WITHHELD'&&row.interpretationAllowed===false));
});

test('real ENGINE_CAST controls distinguish Mệnh, Tật Ách, Địa Kiếp non-alias, and uncertain calendar',()=>{
 for(const fixture of CONTROLS){
  const cast=castLocalChart(fixture.input),handle=prepare(cast.normalizedChart,fixture.input);
  assert.equal(handle.valid,true,fixture.id);
  assert.equal(cast.calendar.certainty,fixture.certainty,fixture.id);
  const ksPal=cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='kiep_sat'))?.functionId;
  const dkPal=cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='dia_kiep'))?.functionId;
  assert.equal(ksPal,fixture.ksPal,fixture.id);
  assert.equal(dkPal,fixture.dkPal,fixture.id);
  const out=evaluateP2CrossWaveCells([loaded.registry],handle.handle,cells,{calendarCertainty:cast.calendar.certainty});
  assert.equal(out.valid,true,fixture.id);
  for(const [i,palace]of ['menh','tat_ach'].entries()){
   const row=out.cells.flatMap(c=>c.units).find(u=>u.unitId===ids[i]);
   assert.ok(row,ids[i]);
   assert.equal(row.applicability.result,fixture.expected[palace],`${fixture.id}:${ids[i]}`);
   assert.equal(row.publication,'WITHHELD');
  }
 }
});

test('missing calendar certainty, missing date, and null handle fail closed',()=>{
 const fixture=CONTROLS[0],cast=castLocalChart(fixture.input),prepared=prepare(cast.normalizedChart,fixture.input);
 const noCalendar=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells);
 assert(noCalendar.cells.every(c=>c.units.every(u=>u.applicability.result==='NOT_EVALUABLE')));
 const noDate=structuredClone(cast.normalizedChart);noDate.input.day=null;
 const noDateHandle=prepare(noDate,fixture.input);assert.equal(noDateHandle.valid,true);
 assert(evaluateV3Batch(loaded.handles,noDateHandle.handle).results.every(r=>r.result==='NOT_EVALUABLE'));
 assert.equal(evaluateV3Condition(input(0).raw.condition,null).status,'UNRESOLVED');
});

test('pinned identity, source, palace, alias substitution, and hash tampering fail closed',()=>{
 const mutations=[
  c=>{c.raw.starId='dia_kiep';},
  c=>{c.raw.palace='than';},
  c=>{c.raw.condition.starId='dia_kiep';},
  c=>{c.raw.condition.target='than';},
  c=>{c.raw.valence='FAVOURABLE';},
  c=>{c.raw.clause+='changed';},
  c=>{c.sourceText+='changed';},
 ];
 for(const i of [0,1])for(const change of mutations){
  const c=structuredClone(input(i));change(c);
  assert.equal(compileP2Placement(c).valid,false);
 }
 const pins=JSON.parse(read('backend/src/knowledge/semantics/interpretationV3/supporting-kiep-sat-context-registry-pins.v1.json'));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-kiep-sat-'));
 try{
  for(const file of Object.keys(pins.files)){
   const dest=path.join(directory,file);fs.mkdirSync(path.dirname(dest),{recursive:true});
   fs.copyFileSync(root+file,dest);
  }
  assert.equal(loadSupportingKiepSatSources(directory).contexts.length,1);
  const evidence='docs/knowledge/research/v3-p2-supporting-kiep-sat/evidence/t1-section-3.53.txt';
  fs.appendFileSync(path.join(directory,evidence),'forged');
  assert.throws(()=>loadSupportingKiepSatSources(directory),/FILE_HASH_MISMATCH/);
  fs.rmSync(path.join(directory,evidence));
  assert.throws(()=>loadSupportingKiepSatSources(directory),/ENOENT/);
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
 const crlf={...input(0),sourceText:input(0).sourceText.replaceAll('\n','\r\n')};
 assert.equal(compileP2Placement(crlf).valid,true);
});

test('all prior supporting descriptors remain exact and compileP2Placement preserves 1ad9754b parity',async t=>{
 const descriptors=[
  'supporting-context-registry-pins.v1.json',
  'supporting-thien-khong-context-registry-pins.v1.json',
  'supporting-tue-cai-tuong-context-registry-pins.v1.json',
  'supporting-luu-ha-pha-toai-context-registry-pins.v1.json',
 ];
 for(const name of descriptors){
  const file='backend/src/knowledge/semantics/interpretationV3/'+name;
  assert.equal(read(file),execFileSync('git',['show',`1ad9754b:${file}`],{cwd:root,encoding:'utf8'}));
 }
 const relative='backend/src/knowledge/semantics/interpretationV3/p2Encoding.js',url=pathToFileURL(root+relative),require=createRequire(url);
 let previous=execFileSync('git',['show',`1ad9754b:${relative}`],{cwd:root,encoding:'utf8'});
 previous=previous
  .replace(/from (['"])([^'"]+)\1/g,(match,quote,specifier)=>specifier.startsWith('.')?`from ${JSON.stringify(new URL(specifier,url).href)}`:specifier==='ajv'?`from ${JSON.stringify(pathToFileURL(require.resolve('ajv')).href)}`:match)
  .replaceAll('import.meta.url',JSON.stringify(url.href));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-support-before-kiep-'));
 t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 const filename=path.join(directory,'baseline.mjs');fs.writeFileSync(filename,previous);
 const baseline=await import(pathToFileURL(filename).href);
 let count=0;
 for(const old of [
  loadP2SupportingContext(root),
  loadP2SupportingThienKhongDaoContext(root),
  loadP2SupportingTueCaiTuongContext(root),
  loadP2SupportingLuuHaPhaToaiContext(root),
 ]){
  for(const entry of old.sources.contexts)for(const raw of entry.packet.units){
   const c={...entry.context,raw};
   assert.deepEqual(compileP2Placement(c),baseline.compileP2Placement(c),raw.unitId);
   count++;
  }
 }
 assert.equal(count,8);
});
