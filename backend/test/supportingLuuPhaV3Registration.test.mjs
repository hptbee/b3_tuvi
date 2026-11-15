// ENGINE_CAST applicability/source controls. No canonical review or approval is fabricated.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {assertHistoricalRegistration} from './fixtures/supportingRegistrationHistory.mjs';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {deriveSupportingLuuPhaRecords,V3_SUPPORTING_LUU_PHA_REGISTRATIONS as pins,V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS as successorPins} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_LUU_PHA_UNIT_IDS as ids,tokenOf,validPublicContent} from '../src/knowledge/v3Release/v3Content.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {buildV3Bundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {calculationIdentityFromProducer} from '../src/knowledge/semantics/interpretationV3/calculationIdentity.js';
import {assertCommittedState,assertEffectiveRecord,SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS as releasedUnits,INTERNALS,HAN} from './fixtures/supportingContextualRelease.mjs';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const folder='docs/engineering/release-preparation/supporting-luu-pha-context-1/';
const raw=readV3Inputs();assert.equal(raw.revisionProblem,null);
// records: the current derivation before revisions (Lưu Hà :1/:2 as registered; Phá Toái :1 is its r2 successor registration,
// supporting-pha-toai-context-2, which replaced the never-reviewed base in place). effective: the committed packet record, i.e. that
// plus the committed revision chain (Lưu Hà :1/:2 carry the governed post-release correction V3-QA-03/V3-QA-04, REVISIONS-19).
const {artifact,evaluation}=deriveV3Release(raw),records=deriveSupportingLuuPhaRecords(read);
const effectiveOf=r=>JSON.parse(raw.packet).records.find(x=>x.starId===r.starId);
const controls=JSON.parse(read('docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json')).observations;
const privatePattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|native_sex|chết ở giữa nơi đường xá|chết khi lâm bồn|dũng mãnh/u;

test('original 3 registrations preserve all 64 predecessor identities, digests, ledger rows and publication states',()=>{
 assertHistoricalRegistration(root,{commit:'50b375ab00857cbb4af516addbb7723c23ae9de9',folder,predecessors:64,added:3,starIds:records.map(r=>r.starId)});
 assert.deepEqual(evaluation.fileReasons,[]);
 const ledger=JSON.parse(raw.aiLedger);
 for(const [i,r]of records.entries()){
  assert.equal(r.definition.unitId,ids[i]);assert.equal(validPublicContent(r.publicContent,ids[i]),true);assert.equal(r.publicContent.polarity,i===2?'favourable':'unfavourable');assert.deepEqual(r.definition.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});
  assert.equal(r.definition.exclusion,null);assert.deepEqual(r.definition.conventions,[]);assert.deepEqual(r.definition.alternatives,[]);
  // Registered WITHHELD (assertHistoricalRegistration above) at exactly this base, which is the pre-revision packet record.
  // Lưu Hà :1/:2 are now released by genuine committed approvals of their current effective digest (the verified corrected base
  // approvals stay as history); Phá Toái :1 is released as its r2 successor, on approvals of the successor digest only.
  const effective=effectiveOf(r);assertEffectiveRecord(r,effective,raw.postReleaseBases);
  assertCommittedState({record:effective,evaluation,ledger,artifact,postReleaseBases:raw.postReleaseBases});
 }
});

test('full contexts, technical identity and exact review bundles remain bound and tamper closed',()=>{
 for(const r of records){const pin=[...successorPins,...pins].find(p=>p.unitIds.includes(r.definition.unitId)),cohort=JSON.parse(read(pin.cohort)),bundle=buildV3Bundle(r.starId,{root});
  // The review bundle is of the current effective record; its definition, source and citations are the registered base's.
  const effective=effectiveOf(r);assertEffectiveRecord(r,effective,raw.postReleaseBases);
  assert.equal(bundle.contentDigest,effective.contentDigest);assert.equal(bundle.editorialVersion,effective.editorialVersion);assert.deepEqual(bundle.publicContent,effective.publicContent);
  assert.equal(bundle.sourceRevision,r.sourceRevision);assert.deepEqual(bundle.definition,r.definition);assert.deepEqual(bundle.citations,r.definition.lineage.sourceRefs);
  assert.deepEqual(bundle.currentEvaluation.reasons,releasedUnits.includes(r.definition.unitId)?[]:['AI_NO_DECISION']);
  assert.deepEqual(bundle.citations.filter(c=>c.id.endsWith('-CONTEXT')).map(c=>[c.startLine,c.endLine]),[[1,5],[1,5]]);
  assert.equal(r.definition.requiredCalculationIdentity.luuHaTable,'t1-tan-bien-8-31');
  for(const m of [...r.editorialDefinition.sentenceMap,...effective.editorialDefinition.sentenceMap])assert.deepEqual(m.sourceIds,cohort.sources.map(s=>s.id));
 }
 for(const pin of [...pins,...successorPins]){const cohort=JSON.parse(read(pin.cohort));for(const f of [pin.cohort,pin.units,...cohort.sources.map(s=>s.path).filter(p=>typeof p==='string')])for(const changed of [null,read(f)+'changed'])assert.throws(()=>deriveSupportingLuuPhaRecords(p=>p===f?changed:read(p)));}
 assert.deepEqual(deriveSupportingLuuPhaRecords(p=>p.endsWith('.txt')?read(p).replaceAll('\n','\r\n'):read(p)),records);
 assert.match(records[0].publicContent.paragraphs.join(' '),/chết ở giữa nơi đường xá/);assert.match(records[1].publicContent.paragraphs.join(' '),/chết khi lâm bồn/);
});
test('actual canonical HTTP serves released Lưu Hà only on matching computed charts, Phá Toái never on the Lưu–Phá pair alone, and never exposes private material',async t=>{
 const execute=createPublishedP2Executor(root),executed=new Set();
 const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>(chart,unitId,...rest)=>{executed.add(unitId);return execute(chart,unitId,...rest);}});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));const url='http://127.0.0.1:'+server.address().port;
 const internals=new RegExp(privatePattern.source.split('|').filter(p=>!/chết|dũng mãnh/u.test(p)).join('|'),'u'),phaText=records[2].publicContent.paragraphs;
 for(const f of controls)for(const starId of ['luu_ha','pha_toai']){
  const cast=castLocalChart(f.input);
  const response=await fetch(url+'/api/released-interpretations/v3?approved=1&includeDraft=1&source=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:f.input,selection:{starId,palaceId:'menh'}})});
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const body=await response.json(),text=JSON.stringify(body);
  assert.doesNotMatch(text,internals);assert.doesNotMatch(text,INTERNALS);assert.ok(phaText.every(p=>!text.includes(p)),f.id+': no Phá Toái prose (no control has Phá Quân in Mệnh)');
  const sex=f.input.gender===1?'male':'female';
  const matching=starId==='luu_ha'&&f.expectedNominalConjunction['luu_'+sex];
  // The released Phá Toái r2 successor needs Phá Quân in Mệnh too: on the Lưu–Phá pair alone it is UNRESOLVED (not evaluable).
  const menh=cast.normalizedChart.palaces.find(p=>p.functionId==='menh').stars.map(s=>s.starId);
  assert.equal(menh.includes('pha_quan')&&menh.includes('pha_toai')&&menh.includes('luu_ha'),false,f.id);
  const pair=starId==='pha_toai'&&menh.includes('pha_toai')&&menh.includes('luu_ha');
  const expected=cast.calendar.certainty!=='COMPUTED'||pair?'not_evaluable':matching?'released':'no_applicable';
  assert.equal(body.availability,expected,f.id+':'+starId);
  assert.equal(body.interpretations.length,expected==='released'?1:0,f.id+':'+starId);
  if(expected==='released'){
   const record=records.find(r=>r.publicContent.starId==='luu_ha'&&r.definition.condition.items.some(n=>n.op==='native_sex'&&n.sex===sex));
   const other=records.find(r=>r!==record&&r.publicContent.starId==='luu_ha');
   const [item]=body.interpretations;assert.equal(item.starId,'luu_ha');assert.equal(item.palace,'menh');
   assert.deepEqual(item.paragraphs,record.publicContent.paragraphs);assert.ok(!text.includes(other.publicContent.paragraphs[0]),'the other-sex reading is not served');
   assert.doesNotMatch(item.paragraphs.join(' '),HAN);assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1,f.id);
  }else assert.doesNotMatch(text,privatePattern,f.id+':'+starId+' serves no prose');
 }
 assert.ok(executed.has(ids[0])&&executed.has(ids[1]),'released Lưu Hà units are evaluated');
 assert.ok(executed.has(ids[2]),'the released Phá Toái successor is evaluated');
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
  // The Phá Toái r2 successor applies only with Phá Quân also in Mệnh; on the Lưu Hà + Phá Toái pair alone it is UNRESOLVED (undetermined).
  const phaQuan=cast.normalizedChart.palaces.find(p=>p.functionId==='menh').stars.some(s=>s.starId==='pha_quan');
  const matching=starId==='luu_ha'?(fixture.expectedNominalConjunction.luu_male||fixture.expectedNominalConjunction.luu_female):fixture.expectedNominalConjunction.luu_pha&&phaQuan;
  const undetermined=starId==='pha_toai'&&fixture.expectedNominalConjunction.luu_pha&&!phaQuan;
  const expected=cast.calendar.certainty!=='COMPUTED'||undetermined?'not_evaluable':matching?'released':'no_applicable';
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
