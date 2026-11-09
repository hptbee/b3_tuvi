// Source-bound clauses and ENGINE_CAST controls; no canonical, natal-oracle or editorial authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {committedJSON} from './fixtures/supportingRegistrationHistory.mjs';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadP2SupportingLuuHaPhaToaiContext,loadSupportingLuuHaPhaToaiSources,loadSupportingContextSources,loadSupportingThienKhongDaoSources,loadSupportingTueCaiTuongSources} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {chartRefForCast} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {normalizeChart} from '../src/engine/normalizeChart.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {V3_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=file=>fs.readFileSync(root+file,'utf8');
const loaded=loadP2SupportingLuuHaPhaToaiContext(root),ids=['P2:luu_ha:menh:1','P2:luu_ha:menh:2','P2:pha_toai:menh:1'];
const contexts=loaded.sources.contexts.flatMap(entry=>entry.packet.units.map(raw=>({...entry.context,raw})));
const controls=JSON.parse(read('docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json')).observations;
const cells=[{starId:'luu_ha',palaceId:'menh'},{starId:'pha_toai',palaceId:'menh'}],T1='t1-tan-bien-8-31',LEGACY='b3-legacy-initial';
const results=(chart,profile)=>{const p=prepareV3Chart(chart,profile);assert.equal(p.valid,true);const batch=evaluateV3Batch(loaded.handles,p.handle);assert.equal(batch.valid,true);return batch.results;};

test('three exact source-scoped clauses compile with one digest-bound technical identity dependency and no named formation',()=>{
 assert.deepEqual(loaded.inventory.map(row=>row.unitId),ids);assert.equal(loaded.handles.length,3);
 for(const [i,c]of contexts.entries()){
  const compiled=compileP2Placement(c);assert.equal(compiled.valid,true);assert.equal(compiled.sourceFamily,'SUPPORTING_T1');
  assert.equal(compiled.unit.unitId,ids[i]);assert.equal(compiled.unit.statement.clause,c.raw.clause);
  assert.equal(compiled.unit.statement.valence,i===2?'FAVOURABLE':'UNFAVOURABLE');assert.equal(compiled.unit.exclusion,null);
  assert.equal(compiled.unit.condition.op,'and');assert.deepEqual(compiled.dependencies,[{unitId:ids[i],kind:'CALCULATION_IDENTITY',key:'luuHaTable',required:T1}]);
  assert.deepEqual(compiled.unit.condition.items.map(n=>n.op),['star_present',i===2?'star_present':'native_sex']);
  assert(compiled.unit.condition.items.every(n=>n.origin==='SOURCE_STATED'));assert.equal(compiled.unit.status.editorialRelease.state,'WITHHELD');assert.equal(compiled.unit.status.sourceFidelity,'NOT_REVIEWED');
  assert.equal(V3_UNIT_IDS.includes(ids[i]),true,'canonical registration remains explicitly WITHHELD');
 }
 assert.deepEqual(contexts[2].raw.sourceScopeEvidence.unresolvedTerms,[{term:'toán quân lưỡng phá',status:'UNRESOLVED',handling:'RETAIN_LABEL_NOT_EXECUTABLE_NO_FORMATION_ACTIVATION',ownerDecision:'D-2 OPEN'}]);
 assert(loaded.inventory.every(row=>row.compiled&&row.publication==='WITHHELD'&&!row.interpretationAllowed));
});

test('eight real casts preserve male/female/cohost geometry, adverse and favourable clauses, and calendar safety',()=>{
 for(const fixture of controls){
  const cast=castLocalChart(fixture.input),prepared=prepareV3Chart(cast.normalizedChart,chartRefForCast(cast));assert.equal(prepared.valid,true);
  assert.equal(cast.calendar.certainty,fixture.observed.calendarCertainty);assert.equal(cast.normalizedChart.palaces.find(p=>p.functionId==='menh').branchId,fixture.observed.menhBranch);
  const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells,{calendarCertainty:cast.calendar.certainty});assert.equal(out.valid,true);
  for(const [i,key]of ['luu_male','luu_female','luu_pha'].entries()){
   const row=out.cells.flatMap(c=>c.units).find(u=>u.unitId===ids[i]);assert.ok(row);
   assert.equal(row.applicability.result,cast.calendar.certainty!=='COMPUTED'?'NOT_EVALUABLE':fixture.expectedNominalConjunction[key]?'APPLIES':'DOES_NOT_APPLY',fixture.id+':'+ids[i]);assert.equal(row.publication,'WITHHELD');
  }
 }
 // At the male pair-positive, the favourable pair and male adverse clause both apply; no polarity cancellation.
 const positive=controls.find(f=>f.id==='luu-pha-pair-host'),cast=castLocalChart(positive.input),batch=results(cast.normalizedChart,chartRefForCast(cast));
 assert.equal(batch.find(r=>r.unitId===ids[0]).result,'APPLIES');assert.equal(batch.find(r=>r.unitId===ids[2]).result,'APPLIES');
});

test('actual T1 versus legacy tables remain discriminated for all ten stems including seven identical-placement charts',()=>{
 const fixtures=JSON.parse(read('docs/knowledge/research/v3-luu-ha-source-authority/fixtures.json'));let same=0,different=0;
 for(const fixture of fixtures){
  const[year,month,day]=fixture.solar.split('-').map(Number),input={name:'',year,month,day,hour:fixture.civilHour,gender:fixture.sex==='male'?1:-1},lunarInfo=convertB3(input).lunar;
  const cast=table=>{const tuviInfo=calculateTuVi(lunarInfo.canIndex,lunarInfo.chiIndex,lunarInfo.lunarDay,lunarInfo.lunarMonth,hourBranchIndex(input.hour),input.gender,lunarInfo.isLeapMonth,{luuHaTable:table});return {tuviInfo,normalizedChart:normalizeChart({tuviInfo,lunarInfo,input})};};
  const actual=cast(T1),legacy=cast(LEGACY),a=results(actual.normalizedChart,chartRefForCast(actual)),b=results(legacy.normalizedChart,chartRefForCast(legacy));
  assert(a.every(row=>row.result!=='NOT_EVALUABLE'),fixture.id+':current table evaluates source facts');assert(b.every(row=>row.result==='NOT_EVALUABLE'&&row.errors.some(e=>e.code==='CALCULATION_IDENTITY_UNAVAILABLE')),fixture.id+':legacy table must not evaluate even a false host');
  const unknown=results(actual.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});assert(unknown.every(row=>row.result==='NOT_EVALUABLE'));
  const branch=c=>c.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId==='luu_ha')).branchId;
  if(branch(actual)===branch(legacy)){same++;assert.deepEqual(actual.normalizedChart,legacy.normalizedChart);}else different++;
 }
 assert.equal(same,7);assert.equal(different,3);
});

test('missing or conflicting sex is unresolved only under known T1; missing date/calendar never fabricates a match',()=>{
 const fixture=controls[0],cast=castLocalChart(fixture.input),profile=chartRefForCast(cast),missing=structuredClone(cast.normalizedChart);missing.input.gender=null;missing.amDuong=null;
 const withT1=results(missing,profile);assert.equal(withT1[0].result,'UNRESOLVED');assert.equal(withT1[1].result,'UNRESOLVED');assert.equal(withT1[2].result,'DOES_NOT_APPLY');
 for(const ref of [{...LOCAL_PROFILE,hourBranch:hourBranchIndex(fixture.input.hour)},{...profile,luuHaTable:LEGACY}])assert(results(missing,ref).every(r=>r.result==='NOT_EVALUABLE'));
 const conflicting=structuredClone(cast.normalizedChart);conflicting.input.gender=-1;assert(results(conflicting,profile).slice(0,2).every(r=>r.result==='UNRESOLVED'));
 const noDate=structuredClone(cast.normalizedChart);noDate.input.day=null;assert(results(noDate,profile).every(r=>r.result==='NOT_EVALUABLE'));
 const prepared=prepareV3Chart(cast.normalizedChart,profile);for(const certainty of [undefined,'UNKNOWN','BOUNDARY_UNCERTAIN']){const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells,{calendarCertainty:certainty});assert(out.cells.every(c=>c.units.every(u=>u.applicability.result==='NOT_EVALUABLE')));}
});

test('source, identity, sex, cohost, adverse wording and technical-dependency mutations fail closed',()=>{
 const mutations=[c=>delete c.raw.requiredCalculationIdentity,c=>c.raw.requiredCalculationIdentity.luuHaTable=LEGACY,c=>c.raw.starId='thien_ha',c=>c.raw.palace='than',c=>c.raw.condition.items.pop(),c=>c.raw.valence='NEUTRAL',c=>c.raw.clause+='changed',c=>c.sourceText+='changed',c=>c.raw.sourceScopeEvidence.scopedOperandBindings[0].starId='luu_thai_tue'];
 for(const c of contexts)for(const mutate of mutations){const changed=structuredClone(c);mutate(changed);assert.equal(compileP2Placement(changed).valid,false);}
 const pins=JSON.parse(read('backend/src/knowledge/semantics/interpretationV3/supporting-luu-ha-pha-toai-context-registry-pins.v1.json')),directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-luu-pha-'));
 try{
  for(const file of Object.keys(pins.files)){const target=path.join(directory,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(root+file,target);}
  assert.equal(loadSupportingLuuHaPhaToaiSources(directory).contexts.length,2);
  for(const file of Object.keys(pins.files)){const target=path.join(directory,file),bytes=fs.readFileSync(target);fs.appendFileSync(target,'changed');assert.throws(()=>loadSupportingLuuHaPhaToaiSources(directory),/FILE_HASH_MISMATCH/);fs.unlinkSync(target);assert.throws(()=>loadSupportingLuuHaPhaToaiSources(directory),/ENOENT/);fs.writeFileSync(target,bytes);}
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
 for(const c of contexts)assert.equal(compileP2Placement({...c,sourceText:c.sourceText.replaceAll('\n','\r\n')}).valid,true);
});

test('all five earlier private definitions retain compiler parity and original private registration preserved 64 canonical rows',async t=>{
 const relative='backend/src/knowledge/semantics/interpretationV3/p2Encoding.js',url=pathToFileURL(root+relative),require=createRequire(url);let previous=execFileSync('git',['show',`e413d0745f31a366fd27bb4a00c7cc63cf200dc2:${relative}`],{cwd:root,encoding:'utf8'});
 previous=previous.replace(/from (['"])([^'"]+)\1/g,(match,quote,specifier)=>specifier.startsWith('.')?`from ${JSON.stringify(new URL(specifier,url).href)}`:specifier==='ajv'?`from ${JSON.stringify(pathToFileURL(require.resolve('ajv')).href)}`:match).replaceAll('import.meta.url',JSON.stringify(url.href));
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-support-before-luu-'));t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));const filename=path.join(directory,'baseline.mjs');fs.writeFileSync(filename,previous);const baseline=await import(pathToFileURL(filename).href);let count=0;
 for(const load of [loadSupportingContextSources,loadSupportingThienKhongDaoSources,loadSupportingTueCaiTuongSources])for(const entry of load(root).contexts)for(const raw of entry.packet.units){const c={...entry.context,raw};assert.deepEqual(compileP2Placement(c),baseline.compileP2Placement(c),raw.unitId);count++;}assert.equal(count,5);
 execFileSync('git',['merge-base','--is-ancestor','e413d0745f31a366fd27bb4a00c7cc63cf200dc2','783d7a1d7e0cd33cdf563fd9468c9c4a2819df02'],{cwd:root});
 execFileSync('git',['merge-base','--is-ancestor','783d7a1d7e0cd33cdf563fd9468c9c4a2819df02','HEAD'],{cwd:root});
 const artifactFile='backend/src/knowledge/v3Release/v3-release.v1.json',ledgerFile='docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
 for(const [file,key,id]of [[artifactFile,'candidates','candidateId'],[ledgerFile,'entries','starId']]){
  const before=JSON.parse(execFileSync('git',['show',`e413d0745f31a366fd27bb4a00c7cc63cf200dc2:${file}`],{cwd:root,encoding:'utf8'})),after=committedJSON(root,'783d7a1d7e0cd33cdf563fd9468c9c4a2819df02',file);
  assert.equal(before[key].length,64);assert.equal(after[key].length,64);for(const old of before[key]){const current=after[key].filter(row=>row[id]===old[id]);assert.equal(current.length,1);assert.deepEqual(current[0],old,old[id]);}
 }
 const artifact=committedJSON(root,'783d7a1d7e0cd33cdf563fd9468c9c4a2819df02',artifactFile);assert.equal(artifact.candidates.length,64);assert.equal(artifact.candidates.filter(c=>c.publication==='released').length,45);
});
