// SOURCE_COMPARATIVE clause anchors and ENGINE_CAST controls; no editorial or public authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {loadP2SupportingThienKhongDaoContext,loadSupportingThienKhongDaoSources,loadP2SupportingContext} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3Chart,evaluateV3Batch,evaluateV3Condition,evaluateV3Applicability} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {V3_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>fs.readFileSync(root+file,'utf8');
const loaded=loadP2SupportingThienKhongDaoContext(root),source=loaded.sources.contexts[0],raw=source.packet.units[0];
const controlFile='docs/engineering/supporting-campaign/thien-khong-menh/engine-controls.json';
const controls=JSON.parse(read(controlFile)).observations;
const cells=[{starId:'thien_khong',palaceId:'menh'}];
const prepare=(chart,input)=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
const input=()=>({...source.context,raw});

test('the one exact source-stated Khong/Dao conjunction uses the existing /3 compiler and remains private',()=>{
 assert.deepEqual(loaded.inventory.map(r=>r.unitId),['P2:thien_khong:menh:1']);assert.equal(V3_UNIT_IDS.includes(raw.unitId),true,'the separate canonical successor registers only WITHHELD metadata; the private AST grants no release');
 const result=compileP2Placement(input());assert.equal(result.valid,true);assert.equal(result.sourceFamily,'SUPPORTING_T1');
 assert.equal(result.unit.unitId,raw.unitId);assert.equal(result.unit.statement.valence,'MIXED');
 assert.deepEqual(result.unit.anchors,{stars:[{starId:'thien_khong',role:'host'}],palace:{functionPalaceId:'menh'}});
 assert.equal(result.unit.condition.op,'and');
 assert.deepEqual(result.unit.condition.items.map(n=>[n.op,n.target,n.starId,n.origin]),[['star_present','menh','thien_khong','SOURCE_STATED'],['star_present','menh','dao_hoa','SOURCE_STATED']]);
 assert.equal(result.unit.exclusion,null);assert.deepEqual(result.dependencies,[]);assert.equal(result.unit.statement.clause,raw.clause);
 assert(result.unit.condition.items.every(n=>n.evidence[0].startLine===3&&n.evidence[0].endLine===3));
 assert.equal(result.unit.status.sourceFidelity,'NOT_REVIEWED');assert.equal(result.unit.status.editorialRelease.state,'WITHHELD');
 assert(loaded.inventory.every(r=>r.publication==='WITHHELD'&&!r.interpretationAllowed));
});

test('real reachable cohosts, absent cohost, pair outside Menh, sex and actual uncertainty preserve source geometry',()=>{
 for(const fixture of controls){
  const cast=castLocalChart(fixture.input),context=prepare(cast.normalizedChart,fixture.input);assert.equal(context.valid,true,fixture.id);
  const result=evaluateP2CrossWaveCells([loaded.registry],context.handle,cells,{calendarCertainty:cast.calendar.certainty});assert.equal(result.valid,true);
  const row=result.cells[0].units.find(r=>r.unitId===raw.unitId);assert.ok(row,fixture.id);
  const expected=cast.calendar.certainty!=='COMPUTED'?'NOT_EVALUABLE':fixture.expectedStructuralMatch.dao_hoa?'APPLIES':'DOES_NOT_APPLY';
  assert.equal(row.applicability.result,expected,fixture.id);assert.equal(row.publication,'WITHHELD');
 }
 // An absent cohost in a valid, complete chart is FALSE, never manufactured UNKNOWN.
 const negative=controls.find(c=>c.id==='host-without-either-cohost'),chart=castLocalChart(negative.input).normalizedChart;
 assert.equal(evaluateV3Condition(raw.condition,prepare(chart,negative.input).handle).status,'NO_MATCH');
});

test('missing chart or cohost bindings stay unresolved/non-evaluable and missing calendar cannot yield false APPLIES',()=>{
 const fixture=controls.find(c=>c.id==='dao-positive'),cast=castLocalChart(fixture.input),prepared=prepare(cast.normalizedChart,fixture.input);
 const noCalendar=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells);assert.equal(noCalendar.cells[0].units[0].applicability.result,'NOT_EVALUABLE');
 // SYNTHETIC malformed operand: tests the existing unknown/invalid boundary, not an alternative source rule.
 const missingCohost={op:'star_present',target:'menh'};
 const unknown=evaluateV3Condition(missingCohost,prepared.handle);assert.equal(unknown.status,'UNRESOLVED');assert.equal(unknown.invalid,true);
 assert.equal(evaluateV3Condition(raw.condition,null).status,'UNRESOLVED');
 assert.equal(evaluateV3Applicability(loaded.handles[0],null).result,'NOT_EVALUABLE');
 const missing=structuredClone(cast.normalizedChart);missing.input.day=null;const handle=prepare(missing,fixture.input);assert.equal(handle.valid,true);
 const results=evaluateV3Batch(loaded.handles,handle.handle);assert.equal(results.results.length,1);assert.equal(results.results[0].result,'NOT_EVALUABLE');
});

test('source, scoped alias, condition and Hong substitutions cannot self-register or widen the pinned clause',()=>{
 const mutations=[c=>{c.raw.starId='dia_khong';},c=>{c.raw.palace='phu_the';},c=>{c.raw.condition.items[1].starId='hong_loan';},c=>{c.raw.condition.items.pop();},c=>{c.raw.unitId='P2:thien_khong:menh:hong';},c=>{c.raw.sourceScopeEvidence.scopedOperandBindings[1].starId='hong_loan';},c=>{c.raw.valence='FAVOURABLE';},c=>{c.raw.exclusion={op:'star_present',target:'menh',starId:'hoa_tinh'};},c=>{c.raw.clause=c.raw.clause.replace('xảo trá','hiền lành');},c=>{c.sourceText+='forged';}];
 for(const change of mutations){const c=structuredClone(input());change(c);assert.equal(compileP2Placement(c).valid,false);}
 const pins=JSON.parse(read('backend/src/knowledge/semantics/interpretationV3/supporting-thien-khong-context-registry-pins.v1.json'));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-khong-dao-'));
 try{
  for(const file of Object.keys(pins.files)){const dest=path.join(directory,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(root+file,dest);}
  assert.equal(loadSupportingThienKhongDaoSources(directory).contexts.length,1);
  const bridge='docs/engineering/supporting-campaign/thien-khong-menh/evidence/t1-section-3.36.txt';
  fs.appendFileSync(path.join(directory,bridge),'modified');assert.throws(()=>loadSupportingThienKhongDaoSources(directory),/FILE_HASH_MISMATCH/);
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
});

test('frozen Giai descriptor and research validator remain unchanged, and both old encoded units are exact',async t=>{
 const descriptor='backend/src/knowledge/semantics/interpretationV3/supporting-context-registry-pins.v1.json';
 assert.equal(read(descriptor),execFileSync('git',['show',`e76bddfb:${descriptor}`],{cwd:root,encoding:'utf8'}));
 execFileSync(process.execPath,['docs/knowledge/research/v3-p2-supporting-giai-than/build-pins.mjs','--check'],{cwd:root});
 execFileSync(process.execPath,['docs/knowledge/research/v3-p2-supporting-giai-than/validate.mjs'],{cwd:root});
 const relative='backend/src/knowledge/semantics/interpretationV3/p2Encoding.js',url=pathToFileURL(root+relative),require=createRequire(url);
 let previous=execFileSync('git',['show',`e76bddfb:${relative}`],{cwd:root,encoding:'utf8'});
 previous=previous.replace(/from (['"])([^'"]+)\1/g,(match,quote,specifier)=>specifier.startsWith('.')?`from ${JSON.stringify(new URL(specifier,url).href)}`:specifier==='ajv'?`from ${JSON.stringify(pathToFileURL(require.resolve('ajv')).href)}`:match).replaceAll('import.meta.url',JSON.stringify(url.href));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-giai-before-khong-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const file=path.join(dir,'baseline.mjs');fs.writeFileSync(file,previous);const baseline=await import(pathToFileURL(file).href);
 const giai=loadP2SupportingContext(root);assert.equal(giai.handles.length,2);
 for(const entry of giai.sources.contexts)for(const r of entry.packet.units){const ctx={...entry.context,raw:r};assert.deepEqual(compileP2Placement(ctx),baseline.compileP2Placement(ctx),r.unitId);}
});
