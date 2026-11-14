// Source-bound engineering regressions; real ENGINE_CAST geometry is not independent placement verification.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {loadP2SupportingContext,loadSupportingContextSources} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement,loadP2EncodingInputs} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const loaded=loadP2SupportingContext(root),sourceContext=loaded.sources.contexts[0];
const controls=JSON.parse(fs.readFileSync(path.join(root,'docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json'),'utf8'));
const pins=JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/supporting-context-registry-pins.v1.json',import.meta.url),'utf8'));
const cells=loaded.inventory.map(row=>({palaceId:row.palaceId,starId:row.starId}));
const hash=text=>createHash('sha256').update(text).digest('hex');
const context=()=>({...sourceContext.context,raw:sourceContext.packet.units[0]});
const chartHandle=(chart,input)=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});

test('two separately anchored supporting units compile through existing /3 capabilities and remain withheld',()=>{
 assert.deepEqual(loaded.inventory.map(row=>row.unitId),['P2:giai_than:dien_trach:1','P2:giai_than:tai_bach:1']);
 assert.equal(hash(sourceContext.context.sourceText),'05316a7e2b303d7daf281a89578efb7156074255d3433284d6b722a3207a1bda');
 for(const raw of sourceContext.packet.units){
  const input={...sourceContext.context,raw},compiled=compileP2Placement(input);assert.equal(compiled.valid,true);assert.equal(compiled.sourceFamily,'SUPPORTING_T1');assert.equal(Object.hasOwn(compiled,'wave'),false);
  const unit=compiled.unit;assert.equal(unit.scope,'STAR_PLACEMENT');assert.equal(unit.statement.valence,'UNFAVOURABLE');
  assert.deepEqual(unit.anchors,{stars:[{starId:'giai_than',role:'host'}],palace:{functionPalaceId:raw.palace}});
  assert.equal(unit.status.editorialRelease.state,'WITHHELD');assert.equal(unit.status.sourceFidelity,'NOT_REVIEWED');
  assert.equal(unit.exclusion,null);assert.deepEqual(unit.condition.evidence,unit.binding.sources.map(s=>s.locator));
  assert.deepEqual([unit.binding.sources[0].locator.startLine,unit.binding.sources[0].locator.endLine],[4,5]);
  assert.equal(unit.condition.origin,'SOURCE_STATED');assert.equal(unit.condition.op,'star_present');assert.equal(compiled.dependencies.length,0);
  assert.equal(prepareV3P2Unit(unit,input,loaded.relations).valid,true);
 }
 assert(loaded.inventory.every(row=>row.publication==='WITHHELD'&&row.interpretationAllowed===false));
});

test('source, identity, scope and tree substitutions cannot self-register or forge a preparation handle',()=>{
 const mutations=[
  c=>{c.raw.starId='thien_giai';},c=>{c.raw.palace='menh';},c=>{c.raw.supporting=false;},
  c=>{c.raw.unitId='P2:tu_vi:tai_bach:1';},c=>{c.raw.locator.source='J2';},
  c=>{c.raw.locator.endLine=3;},c=>{c.raw.locator.lfSpanSha256='0'.repeat(64);},
  c=>{c.raw.condition={op:'star_present',target:'menh',starId:'giai_than'};},
  c=>{c.raw.clause=c.raw.clause.replace('Giải Thần','Thiên Giải');},
  c=>{c.sourceText=c.sourceText.replace('Của cải hay bị hao hụt','Của cải không bị hao hụt');},
  c=>{c.source.path='docs/knowledge/fake.txt';},c=>{c.p1Conventions.conventions=[];}
 ];
 for(const mutate of mutations){const c=structuredClone(context());mutate(c);assert.equal(compileP2Placement(c).valid,false);}
 const compiled=compileP2Placement(context()),altered=structuredClone(compiled.unit);altered.status.editorialRelease.state='RELEASED';
 assert.equal(prepareV3P2Unit(altered,context(),loaded.relations).valid,false);
 assert.equal(evaluateV3Batch([{unitId:sourceContext.packet.units[0].unitId}],{}).valid,false);
});

test('LF/CRLF source transport is neutral and missing or changed pinned files fail closed',()=>{
 const c={...context(),sourceText:sourceContext.context.sourceText.replaceAll('\n','\r\n')};assert.equal(compileP2Placement(c).valid,true);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-supporting-context-'));
 try{
  for(const file of Object.keys(pins.files)){const dest=path.join(temp,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);}
  assert.equal(loadSupportingContextSources(temp).contexts.length,1);
  const file=path.join(temp,sourceContext.context.source.path);fs.appendFileSync(file,'\nforged');assert.throws(()=>loadSupportingContextSources(temp),/FILE_HASH_MISMATCH/);
  fs.rmSync(file);assert.throws(()=>loadSupportingContextSources(temp),/ENOENT/);
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});

test('real positive, negative and uncertain engine casts preserve exact source anchors and calendar closure',()=>{
 for(const [file,digest] of Object.entries(controls.enginePins))assert.equal(hash(fs.readFileSync(path.join(root,file))),digest,file);
 for(const fixture of controls.cases){
  assert.equal(fixture.kind,'ENGINE_CAST');
  const cast=castLocalChart(fixture.input),p=cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='giai_than'));
  assert.deepEqual({calendarCertainty:cast.calendar.certainty,branchId:p.branchId,palaceId:p.functionId,stars:p.stars.map(s=>s.starId)},fixture.observed,fixture.id);
  const prepared=chartHandle(cast.normalizedChart,fixture.input);assert.equal(prepared.valid,true);
  const result=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells,{calendarCertainty:cast.calendar.certainty});assert.equal(result.valid,true);
  for(const cell of result.cells){
   assert.equal(cell.publication,'WITHHELD');assert.equal(cell.starId,'giai_than');assert.equal(cell.units.length,1);
   const row=cell.units[0];assert.equal(row.applicability.result,fixture.expected[row.unitId],`${fixture.id}:${row.unitId}`);assert.equal(row.publication,'WITHHELD');
  }
 }
});

test('unknown calendar and synthetic missing natal input remain non-evaluable, never false APPLIES',()=>{
 const fixture=controls.cases[0],cast=castLocalChart(fixture.input),prepared=chartHandle(cast.normalizedChart,fixture.input);
 const unknown=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells);
 assert(unknown.cells.every(c=>c.units.every(u=>u.applicability.result==='NOT_EVALUABLE')));
 const synthetic=structuredClone(cast.normalizedChart);synthetic.input.day=null;
 const missing=chartHandle(synthetic,fixture.input);assert.equal(missing.valid,true);
 const actual=evaluateV3Batch(loaded.handles,missing.handle);assert.equal(actual.valid,true);
 assert(actual.results.every(row=>row.result==='NOT_EVALUABLE'));
});

// The expectations below come from actual before-change compiler bytes in the accepted base,
// not from the modified compiler calling itself. Temporary code never enters the product tree.
test('representative existing J2 encodings remain byte-equivalent to the actual baseline compiler',async t=>{
 const base='a6dff186940d905e3b55be2ca0dbfa5af9681389',relative='backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
 const url=pathToFileURL(path.join(root,relative)),require=createRequire(url);
 let source=execFileSync('git',['show',`${base}:${relative}`],{cwd:root,encoding:'utf8'});
 source=source.replace(/from (['"])([^'"]+)\1/g,(match,quote,specifier)=>{
  if(specifier.startsWith('.'))return `from ${JSON.stringify(new URL(specifier,url).href)}`;
  if(specifier==='ajv')return `from ${JSON.stringify(pathToFileURL(require.resolve('ajv')).href)}`;
  return match;
 }).replaceAll('import.meta.url',JSON.stringify(url.href));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-previous-p2-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 const filename=path.join(directory,'previous.mjs');fs.writeFileSync(filename,source);
 const previous=await import(pathToFileURL(filename).href),{packet,...context}=loadP2EncodingInputs(root);
 const ids=['tu_vi','thien_co','thai_duong','vu_khuc','thien_dong','liem_trinh','thien_phu','thai_am','tham_lang','cu_mon','thien_tuong','thien_luong','that_sat','pha_quan'];
 let valid=0;const refused=[];
 for(const id of ids){
  const raw=packet.units.find(u=>u.starId===id);assert.ok(raw,id);
  const old=previous.compileP2Placement({...context,raw}),current=compileP2Placement({...context,raw});
  assert.equal(JSON.stringify(current),JSON.stringify(old),id);
  if(old.valid)valid++;else{refused.push(id);assert.equal(old.errors[0].code,'P2_REGISTRY_MISMATCH',id);}
 }
 assert.equal(valid,11,'the compatibility control must exercise actual successful old encodings');
 assert.deepEqual(refused,['tu_vi','thien_dong','thien_phu'],'preserve the three known CSI migration refusals');
});

test('supporting source marker preserves both exact pre-namespace encoded units',async t=>{
 const relative='backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
 const url=pathToFileURL(path.join(root,relative)),require=createRequire(url);
 let source=execFileSync('git',['show',`1172691632cc840f03f6abcee9c77c48318aa414:${relative}`],{cwd:root,encoding:'utf8'});
 source=source.replace(/from (['"])([^'"]+)\1/g,(match,quote,specifier)=>{
  if(specifier.startsWith('.'))return `from ${JSON.stringify(new URL(specifier,url).href)}`;
  if(specifier==='ajv')return `from ${JSON.stringify(pathToFileURL(require.resolve('ajv')).href)}`;
  return match;
 }).replaceAll('import.meta.url',JSON.stringify(url.href));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-pre-namespace-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 const filename=path.join(directory,'previous.mjs');fs.writeFileSync(filename,source);
 const previous=await import(pathToFileURL(filename).href);
 for(const raw of sourceContext.packet.units){
  const input={...sourceContext.context,raw},old=previous.compileP2Placement(input),current=compileP2Placement(input);
  assert.equal(old.valid,true);assert.equal(current.valid,true);
  assert.deepEqual(current.unit,old.unit,raw.unitId);assert.deepEqual(current.dependencies,old.dependencies,raw.unitId);
  assert.deepEqual(current.sourceArchive,old.sourceArchive,raw.unitId);
  assert.equal(old.wave,5);assert.equal(Object.hasOwn(current,'wave'),false);
  assert.equal(current.sourceFamily,'SUPPORTING_T1');
 }
});

test('source loader rejects redirected, hardlinked, nonregular and oversized source files',t=>{
 const target=sourceContext.context.source.path;
 for(const kind of ['file-link','ancestor-link','hardlink','directory','oversized']){
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-supporting-source-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  for(const file of Object.keys(pins.files)){const dest=path.join(temp,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);}
  const file=path.join(temp,target);
  if(kind==='ancestor-link'){
   const directory=path.dirname(file),other=path.join(temp,'outside');fs.renameSync(directory,other);
   fs.symlinkSync(other,directory,process.platform==='win32'?'junction':'dir');
  }else{
   fs.unlinkSync(file);const other=path.join(temp,'other');
   if(kind==='file-link'){
    // Windows junctions exercise real reparse-point refusal without privileged file links.
    if(process.platform==='win32'){fs.mkdirSync(other);fs.symlinkSync(other,file,'junction');}
    else fs.symlinkSync(path.join(root,target),file,'file');
   }else if(kind==='hardlink'){fs.writeFileSync(other,sourceContext.context.sourceText);fs.linkSync(other,file);}
   else if(kind==='directory')fs.mkdirSync(file);
   else{const fd=fs.openSync(file,'w');fs.ftruncateSync(fd,(8<<20)+1);fs.closeSync(fd);}
  }
  assert.throws(()=>loadSupportingContextSources(temp),/NONREGULAR_SOURCE|SOURCE_LIMIT/,kind);
 }
});
