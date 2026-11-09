// ENGINE_CAST applicability/source controls. No canonical review or approval is fabricated.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {deriveSupportingLuuPhaRecords,V3_SUPPORTING_LUU_PHA_REGISTRATIONS as pins} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_LUU_PHA_UNIT_IDS as ids,tokenOf,validPublicContent} from '../src/knowledge/v3Release/v3Content.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {buildV3Bundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {calculationIdentityFromProducer} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const folder='docs/engineering/release-preparation/supporting-luu-pha-context-1/';
const raw=readV3Inputs();assert.equal(raw.revisionProblem,null);
const packet=JSON.parse(raw.packet),{artifact,evaluation}=deriveV3Release(raw),records=deriveSupportingLuuPhaRecords(read);
const baseline=JSON.parse(read(folder+'baseline.json')),atBase=p=>execFileSync('git',['show',baseline.base+':'+p],{cwd:root,encoding:'utf8'});
const controls=JSON.parse(read('docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json')).observations;
const privatePattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|native_sex|chết ở giữa nơi đường xá|chết khi lâm bồn|dũng mãnh/u;

test('three additive source-bound registrations preserve all64 predecessor identities, digests, ledger rows and publication states',()=>{
 execFileSync('git',['merge-base','--is-ancestor',baseline.base,'HEAD'],{cwd:root});assert.equal(baseline.records.length,64);
 assert.equal(packet.records.length,67);assert.deepEqual(evaluation.fileReasons,[]);
 assert.equal(artifact.candidates.filter(c=>c.publication==='released').length,45);
 for(const old of baseline.records){const r=packet.records.find(r=>r.starId===old.starId);assert.deepEqual(Object.fromEntries(Object.keys(old).map(k=>[k,r[k]])),old);}
 const oldArtifact=JSON.parse(atBase(V3_LIBRARY.paths.artifact));for(const old of oldArtifact.candidates)assert.deepEqual(artifact.candidates.find(c=>c.candidateId===old.candidateId),old);
 const ledger=JSON.parse(raw.aiLedger),oldLedger=JSON.parse(atBase(V3_LIBRARY.paths.aiLedger));
 assert.equal(ledger.entries.length,oldLedger.entries.length+3);for(const old of oldLedger.entries)assert.deepEqual(ledger.entries.find(e=>e.starId===old.starId),old);
 for(const [i,r]of records.entries()){
  assert.equal(r.definition.unitId,ids[i]);assert.equal(validPublicContent(r.publicContent,ids[i]),true);assert.equal(r.publicContent.polarity,i===2?'favourable':'unfavourable');assert.deepEqual(r.definition.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});
  assert.equal(r.definition.exclusion,null);assert.deepEqual(r.definition.conventions,[]);assert.deepEqual(r.definition.alternatives,[]);
  const evaluated=evaluation.records.find(e=>e.starId===r.starId);assert.deepEqual(evaluated.reasons,['AI_NO_DECISION']);assert.deepEqual(evaluated.checks,{integrity:true,regression:true,aiVerification:false});
  assert.deepEqual(ledger.entries.find(e=>e.starId===r.starId).aiVerification,[]);assert.deepEqual(artifact.candidates.find(c=>c.candidateId===r.starId),{candidateId:r.starId,publication:'withheld'});
 }
});

test('full contexts, technical identity and exact review bundles remain bound and tamper closed',()=>{
 for(const r of records){const pin=pins.find(p=>p.unitIds.includes(r.definition.unitId)),cohort=JSON.parse(read(pin.cohort)),bundle=buildV3Bundle(r.starId,{root});
  assert.equal(bundle.contentDigest,r.contentDigest);assert.equal(bundle.sourceRevision,r.sourceRevision);assert.deepEqual(bundle.citations,r.definition.lineage.sourceRefs);
  assert.deepEqual(bundle.currentEvaluation.reasons,['AI_NO_DECISION']);
  assert.deepEqual(bundle.citations.filter(c=>c.id.endsWith('-CONTEXT')).map(c=>[c.startLine,c.endLine]),[[1,5],[1,5]]);
  assert.equal(r.definition.requiredCalculationIdentity.luuHaTable,'t1-tan-bien-8-31');
  for(const m of r.editorialDefinition.sentenceMap)assert.deepEqual(m.sourceIds,cohort.sources.map(s=>s.id));
 }
 for(const pin of pins){const cohort=JSON.parse(read(pin.cohort));for(const f of [pin.cohort,pin.units,...cohort.sources.map(s=>s.path)])for(const changed of [null,read(f)+'changed'])assert.throws(()=>deriveSupportingLuuPhaRecords(p=>p===f?changed:read(p)));}
 assert.deepEqual(deriveSupportingLuuPhaRecords(p=>p.endsWith('.txt')?read(p).replaceAll('\n','\r\n'):read(p)),records);
 assert.match(records[0].publicContent.paragraphs.join(' '),/chết ở giữa nơi đường xá/);assert.match(records[1].publicContent.paragraphs.join(' '),/chết khi lâm bồn/);
});
test('actual canonical WITHHELD HTTP never calls applicability or exposes prose, private AST, source scope or reviewer material',async t=>{
 let executions=0;const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>{executions++;throw Error('WITHHELD_EXECUTION_FORBIDDEN');}});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));const url='http://127.0.0.1:'+server.address().port;
 for(const f of controls)for(const starId of ['luu_ha','pha_toai']){
  const response=await fetch(url+'/api/released-interpretations/v3?approved=1&includeDraft=1&source=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:f.input,selection:{starId,palaceId:'menh'}})});
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const body=await response.json();assert.deepEqual(body.interpretations,[]);assert.doesNotMatch(JSON.stringify(body),privatePattern);
 }
 assert.equal(executions,0);
 for(const p of pins.flatMap(p=>[p.cohort,p.units,...JSON.parse(read(p.cohort)).sources.map(s=>s.path),'.b3/ai-review/v3/'+tokenOf(p.unitIds[0])+'.json']))assert.equal((await fetch(url+'/'+p)).status,404);
});

test('SYNTHETIC future publication preserves actual table, sex and cohost gates with no source-family warmup',async t=>{
 const fake=aiFixtureTexts(V3_LIBRARY,raw.packet,{approve:ids.map(tokenOf)}),derived=deriveV3Release(fake);
 assert.deepEqual(derived.evaluation.eligibleStarIds,ids.map(tokenOf));
 // Existing shared major preparation is outside this first-supporting-request measurement.
 // It remains a documented cold-start cost; no supporting source is prepared here.
 const execute=createPublishedP2Executor(root);
 const runtime=createV3ReleaseRuntime(fake,JSON.stringify(derived.artifact,null,2)+'\n',{root,executorFactory:()=>execute});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 let first=true;
 for(const fixture of controls)for(const starId of ['luu_ha','pha_toai']){
  const cast=castLocalChart(fixture.input),start=performance.now();
  const response=await fetch(url+'/api/released-interpretations/v3',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:fixture.input,selection:{starId,palaceId:'menh'}})});
  assert.equal(response.status,200);const body=await response.json();
  if(first){const firstMs=performance.now()-start;assert.ok(firstMs<8000,'first supporting HTTP must fit the unchanged client deadline after shared preparation');first=false;}
  const matching=starId==='luu_ha'?(fixture.expectedNominalConjunction.luu_male||fixture.expectedNominalConjunction.luu_female):fixture.expectedNominalConjunction.luu_pha;
  const expected=cast.calendar.certainty!=='COMPUTED'?'not_evaluable':matching?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id+':'+starId);assert.equal(body.interpretations.length,expected==='released'?1:0);
  assert.doesNotMatch(JSON.stringify(body),/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|native_sex|luuHaTable|CALCULATION_IDENTITY/u);
  if(expected==='released'){
   const record=records.find(r=>r.publicContent.starId===starId&&(starId!=='luu_ha'||r.definition.condition.items.some(n=>n.op==='native_sex'&&n.sex===(fixture.input.gender===1?'male':'female'))));
   assert.deepEqual(body.interpretations[0].paragraphs,record.publicContent.paragraphs);
  }
 }
 const cast=castLocalChart(controls[0].input);
 for(const id of ids){
  const known=execute(cast.normalizedChart,id,'COMPUTED',{calculationIdentity:calculationIdentityFromProducer(cast.tuviInfo)});
  assert.notEqual(known.result,'NOT_EVALUABLE');
  for(const identity of [undefined,{}, {luuHaTable:'b3-legacy-initial'}]){
   const blocked=execute(cast.normalizedChart,id,'COMPUTED',{calculationIdentity:identity});
   assert.equal(blocked.result,'NOT_EVALUABLE');assert.ok(blocked.errors.some(e=>e.code==='CALCULATION_IDENTITY_UNAVAILABLE'));
  }
  assert.equal(execute(cast.normalizedChart,id,'COMPUTED',{underDecision:true}),null);
 }
});
