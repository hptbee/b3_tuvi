// Source-bound literal clauses and ENGINE_CAST controls; no canonical or editorial authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadP2SupportingTueCaiTuongContext,loadSupportingTueCaiTuongSources,loadP2SupportingContext,loadP2SupportingThienKhongDaoContext} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3Chart,evaluateV3Condition,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {V3_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=file=>fs.readFileSync(root+file,'utf8');
const loaded=loadP2SupportingTueCaiTuongContext(root),ids=['P2:thai_tue:menh:1','P2:tuong_quan:menh:1'];
const controls=JSON.parse(read('docs/engineering/supporting-campaign/tue-cai-tuong-menh/engine-controls.json')).observations;
const cells=[{starId:'thai_tue',palaceId:'menh'},{starId:'tuong_quan',palaceId:'menh'}];
const prepare=(chart,input)=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
const input=index=>{const entry=loaded.sources.contexts[index];return {...entry.context,raw:entry.packet.units[0]};};

test('two separately source-bound clauses use existing and/native_sex preparation and remain private WITHHELD',()=>{
 assert.deepEqual(loaded.inventory.map(row=>row.unitId),ids);assert.equal(loaded.handles.length,2);
 for(const [i,id]of ids.entries()){
  const result=compileP2Placement(input(i));assert.equal(result.valid,true);assert.equal(result.sourceFamily,'SUPPORTING_T1');
  assert.equal(result.unit.unitId,id);assert.equal(result.unit.statement.valence,'UNFAVOURABLE');
  assert.equal(result.unit.condition.op,'and');assert.equal(result.unit.exclusion,null);assert.deepEqual(result.dependencies,[]);
  assert.equal(result.unit.statement.clause,input(i).raw.clause);assert(result.unit.condition.items.every(n=>n.origin==='SOURCE_STATED'));
  assert.equal(result.unit.status.editorialRelease.state,'WITHHELD');assert.equal(result.unit.status.sourceFidelity,'NOT_REVIEWED');
  assert.equal(V3_UNIT_IDS.includes(id),true,'canonical registration is separate; private compiler still grants no publication');
 }
 assert.deepEqual(compileP2Placement(input(0)).unit.condition.items.map(n=>[n.op,n.target,n.starId]),[['star_present','menh','thai_tue'],['star_present','menh','hoa_cai']]);
 assert.deepEqual(compileP2Placement(input(1)).unit.condition.items.map(n=>[n.op,n.starId??null,n.sex??null]),[['star_present','tuong_quan',null],['native_sex',null,'female']]);
 assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&row.interpretationAllowed===false));
});

test('all eight reachable real casts exercise cohosts, same palace, female/male hosts and actual uncertain positives',()=>{
 for(const fixture of controls){
  const cast=castLocalChart(fixture.input),handle=prepare(cast.normalizedChart,fixture.input);assert.equal(handle.valid,true,fixture.id);
  const menh=cast.normalizedChart.palaces.find(p=>p.functionId==='menh');assert.equal(menh.branchId,fixture.observed.menhBranch,fixture.id);
  assert.deepEqual(menh.stars.map(s=>s.starId),fixture.observed.menhStarIds,fixture.id);assert.equal(cast.calendar.certainty,fixture.observed.calendarCertainty);
  const out=evaluateP2CrossWaveCells([loaded.registry],handle.handle,cells,{calendarCertainty:cast.calendar.certainty});assert.equal(out.valid,true);
  for(const [i,key]of ['tue_cai','tuong_female'].entries()){
   const row=out.cells.flatMap(c=>c.units).find(u=>u.unitId===ids[i]);assert.ok(row,ids[i]);
   const expected=cast.calendar.certainty!=='COMPUTED'?'NOT_EVALUABLE':fixture.expectedNominalConjunction[key]?'APPLIES':'DOES_NOT_APPLY';
   assert.equal(row.applicability.result,expected,fixture.id+':'+ids[i]);assert.equal(row.publication,'WITHHELD');
  }
 }
 const male=controls.find(c=>c.id==='tuong-male-host-sex-negative');assert.equal(male.observed.nativeSex,'male');assert(male.observed.menhStarIds.includes('tuong_quan'));
});

test('missing sex/chart/calendar are unresolved or non-evaluable, never a fabricated source match',()=>{
 const fixture=controls.find(c=>c.id==='tuong-female-host-positive'),cast=castLocalChart(fixture.input),prepared=prepare(cast.normalizedChart,fixture.input);
 const noCalendar=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells);assert(noCalendar.cells.every(c=>c.units.every(u=>u.applicability.result==='NOT_EVALUABLE')));
 // Existing native-sex resolution may use consistent amDuong when input.gender is absent.
 const fallback=structuredClone(cast.normalizedChart);fallback.input.gender=null;const fallbackHandle=prepare(fallback,fixture.input);assert.equal(fallbackHandle.valid,true);assert.equal(evaluateV3Condition({op:'native_sex',sex:'female'},fallbackHandle.handle).status,'MATCH');
 // SYNTHETIC unavailable natal operand. Remove both sources; this is not a reachable cast.
 const missing=structuredClone(cast.normalizedChart);missing.input.gender=null;missing.amDuong=null;
 const handle=prepare(missing,fixture.input);assert.equal(handle.valid,true);
 assert.equal(evaluateV3Condition({op:'native_sex',sex:'female'},handle.handle).status,'UNRESOLVED');
 const batch=evaluateV3Batch(loaded.handles,handle.handle);assert.equal(batch.results.find(r=>r.unitId===ids[1]).result,'UNRESOLVED');
 const noDate=structuredClone(cast.normalizedChart);noDate.input.day=null;const noDateHandle=prepare(noDate,fixture.input);assert.equal(noDateHandle.valid,true);assert(evaluateV3Batch(loaded.handles,noDateHandle.handle).results.every(r=>r.result==='NOT_EVALUABLE'));
 const inconsistent=structuredClone(cast.normalizedChart);inconsistent.input.gender=1;const conflicting=prepare(inconsistent,fixture.input);assert.equal(conflicting.valid,true);assert.equal(evaluateV3Condition({op:'native_sex',sex:'female'},conflicting.handle).status,'UNRESOLVED');
 assert.equal(evaluateV3Condition(input(1).raw.condition,null).status,'UNRESOLVED');
});

test('pinned identity, source, sex, cohost, conditions and full-context substitutions fail closed',()=>{
 const mutations=[c=>{c.raw.starId='thien_tuong';},c=>{c.raw.palace='than';},c=>{c.raw.condition.items.pop();},c=>{c.raw.sourceScopeEvidence.scopedOperandBindings[0].starId='thien_tuong';},c=>{c.raw.valence='FAVOURABLE';},c=>{c.raw.clause+='changed';},c=>{c.sourceText+='changed';}];
 for(const i of [0,1])for(const change of mutations){const c=structuredClone(input(i));change(c);assert.equal(compileP2Placement(c).valid,false);}
 for(const [i,change]of [[0,c=>{c.raw.starId='luu_thai_tue';}],[0,c=>{c.raw.condition.items[1].starId='long_tri';}],[1,c=>{c.raw.condition.items[1].sex='male';}]]){const c=structuredClone(input(i));change(c);assert.equal(compileP2Placement(c).valid,false);}
 const pins=JSON.parse(read('backend/src/knowledge/semantics/interpretationV3/supporting-tue-cai-tuong-context-registry-pins.v1.json'));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-tue-tuong-'));
 try{
  for(const file of Object.keys(pins.files)){const dest=path.join(directory,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(root+file,dest);}
  assert.equal(loadSupportingTueCaiTuongSources(directory).contexts.length,2);
  const alias='docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.44.txt';
  fs.appendFileSync(path.join(directory,alias),'forged');assert.throws(()=>loadSupportingTueCaiTuongSources(directory),/FILE_HASH_MISMATCH/);
  fs.rmSync(path.join(directory,alias));assert.throws(()=>loadSupportingTueCaiTuongSources(directory),/ENOENT/);
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
 const c={...input(0),sourceText:input(0).sourceText.replaceAll('\n','\r\n')};assert.equal(compileP2Placement(c).valid,true);
});

test('three existing supporting units and both frozen descriptor/validator contracts remain exact',async t=>{
 const descriptors=['supporting-context-registry-pins.v1.json','supporting-thien-khong-context-registry-pins.v1.json'];
 for(const name of descriptors){const file='backend/src/knowledge/semantics/interpretationV3/'+name;assert.equal(read(file),execFileSync('git',['show',`5dee88db:${file}`],{cwd:root,encoding:'utf8'}));}
 for(const folder of ['v3-p2-supporting-giai-than','v3-p2-supporting-thien-khong-dao']){
  execFileSync(process.execPath,[`docs/knowledge/research/${folder}/build-pins.mjs`,'--check'],{cwd:root});
  execFileSync(process.execPath,[`docs/knowledge/research/${folder}/validate.mjs`],{cwd:root});
 }
 const relative='backend/src/knowledge/semantics/interpretationV3/p2Encoding.js',url=pathToFileURL(root+relative),require=createRequire(url);
 let previous=execFileSync('git',['show',`5dee88db:${relative}`],{cwd:root,encoding:'utf8'});
 previous=previous.replace(/from (['"])([^'"]+)\1/g,(match,quote,specifier)=>specifier.startsWith('.')?`from ${JSON.stringify(new URL(specifier,url).href)}`:specifier==='ajv'?`from ${JSON.stringify(pathToFileURL(require.resolve('ajv')).href)}`:match).replaceAll('import.meta.url',JSON.stringify(url.href));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-support-before-tue-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 const filename=path.join(directory,'baseline.mjs');fs.writeFileSync(filename,previous);const baseline=await import(pathToFileURL(filename).href);
 let count=0;
 for(const old of [loadP2SupportingContext(root),loadP2SupportingThienKhongDaoContext(root)])for(const entry of old.sources.contexts)for(const raw of entry.packet.units){const c={...entry.context,raw};assert.deepEqual(compileP2Placement(c),baseline.compileP2Placement(c),raw.unitId);count++;}
 assert.equal(count,3);
});
