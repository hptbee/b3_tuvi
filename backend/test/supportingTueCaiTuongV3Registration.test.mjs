// ENGINE_CAST applicability/source controls. No canonical review or approval is fabricated.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {assertHistoricalRegistration,assertCurrentSupportingMerge} from './fixtures/supportingRegistrationHistory.mjs';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {deriveSupportingTueCaiTuongRecords,V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS as pins} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_TUE_CAI_TUONG_UNIT_IDS as ids,tokenOf,validPublicContent} from '../src/knowledge/v3Release/v3Content.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {loadP2SupportingTueCaiTuongContext} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {buildV3Bundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {assertGenuinelyReleased,INTERNALS,HAN} from './fixtures/supportingContextualRelease.mjs';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const folder='docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/';
const raw=readV3Inputs();assert.equal(raw.revisionProblem,null);
const {artifact,evaluation}=deriveV3Release(raw),records=deriveSupportingTueCaiTuongRecords(read);
const controls=JSON.parse(read('docs/engineering/supporting-campaign/tue-cai-tuong-menh/engine-controls.json')).observations;
const privatePattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|native_sex|ăn nói kiêu kỳ|hay ghen tuông|lấn át chồng/u;

test('original 2 registrations preserve all 62 predecessor identities, digests, ledger rows and publication states',()=>{
 assertHistoricalRegistration(root,{commit:'36373b79a72bd934a8a10ad0fb52a139ffe1014b',folder,predecessors:62,added:2,starIds:records.map(r=>r.starId)});
 assert.deepEqual(evaluation.fileReasons,[]);
 const ledger=JSON.parse(raw.aiLedger);
 for(const [i,r]of records.entries()){
  assert.equal(r.definition.unitId,ids[i]);assert.equal(validPublicContent(r.publicContent,ids[i]),true);assert.equal(r.publicContent.polarity,'unfavourable');
  assert.equal(r.definition.exclusion,null);assert.deepEqual(r.definition.conventions,[]);assert.deepEqual(r.definition.alternatives,[]);
  // Registered WITHHELD (assertHistoricalRegistration above), now released by genuine committed approvals of this exact digest.
  assertGenuinelyReleased({record:r,evaluation,ledger,artifact});
 }
 assert.deepEqual(records[0].definition.anchors,{hostStarId:'thai_tue',functionPalaceId:'menh',cohostStarIds:['hoa_cai'],cohostMode:'NAMED_IN_CONDITION'});
 assert.deepEqual(records[1].definition.anchors,{hostStarId:'tuong_quan',functionPalaceId:'menh',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'});
 assert.deepEqual(records[0].definition.condition.items.map(n=>[n.op,n.target,n.starId]),[['star_present','menh','thai_tue'],['star_present','menh','hoa_cai']]);
 assert.deepEqual(records[1].definition.condition.items.map(n=>[n.op,n.target??null,n.starId??null,n.sex??null]),[['star_present','menh','tuong_quan',null],['native_sex',null,null,'female']]);
});

test('accepted main 127 rows and eight source-bound additions (seven now released, Phá Toái withheld) retain exact current merge parity',()=>{
 // OD-CU-MON-TU-TUC-RETIRE-01 subtractively withholds P2:cu_mon:tu_tuc:1 once P2:cu_mon:tu_tuc:2 is released, without changing its ledger/packet row.
 const retiredId='v3u-UDI6Y3VfbW9uOnR1X3R1Yzox',successorId='v3u-UDI6Y3VfbW9uOnR1X3R1Yzoy';
 assert.deepEqual(artifact.candidates.find(c=>c.candidateId===retiredId),{candidateId:retiredId,publication:'withheld'});
 assert.equal(artifact.candidates.find(c=>c.candidateId===successorId)?.publication,'released');
 // M3:menh:that_sat:19 was replaced in place by its isolated successor (OD-THAT-SAT-19-ISOLATED-01) outside REVISIONS-*.
 const thatSat19Id='v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ';
 assert.equal(JSON.parse(raw.packet).records.find(r=>r.starId===thatSat19Id)?.contentDigest,'fbcde21cba9928c4701e41e85889077dc4fe5297156273c81e62b885cba8445f');
 assertCurrentSupportingMerge(root,raw,artifact);
});

test('complete source contexts, scoped identities and current-digest review bundles reject changed or missing evidence',()=>{
 for(const [i,pin]of pins.entries()){
  const cohort=JSON.parse(read(pin.cohort)),r=records[i],bundle=buildV3Bundle(r.starId,{root});
  assert.equal(bundle.contentDigest,r.contentDigest);assert.equal(bundle.sourceRevision,r.sourceRevision);assert.deepEqual(bundle.citations,r.definition.lineage.sourceRefs);
  assert.equal(bundle.currentEvaluation.checks.aiVerification,true);assert.deepEqual(bundle.currentEvaluation.reasons,[]);
  const contexts=bundle.citations.filter(c=>c.id.endsWith('-CONTEXT'));assert.deepEqual(contexts.map(c=>[c.startLine,c.endLine]),i===0?[[1,7],[1,14]]:[[1,9]]);
  for(const f of [pin.cohort,pin.units,...cohort.sources.map(s=>s.path)])for(const changed of [null,read(f)+'changed'])assert.throws(()=>deriveSupportingTueCaiTuongRecords(p=>p===f?changed:read(p)));
  for(const m of r.editorialDefinition.sentenceMap)assert.deepEqual(m.sourceIds,cohort.sources.map(s=>s.id));
 }
 assert.deepEqual(deriveSupportingTueCaiTuongRecords(p=>p.endsWith('.txt')?read(p).replaceAll('\n','\r\n'):read(p)),records);
});

test('real-engine source conditions retain same-palace cohost, female/male distinction and uncertain natal closure',()=>{
 const loaded=loadP2SupportingTueCaiTuongContext(root),cells=records.map(r=>({starId:r.definition.anchors.hostStarId,palaceId:'menh'}));
 for(const f of controls){const cast=castLocalChart(f.input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(f.input.hour)});assert.equal(prepared.valid,true);
  const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells,{calendarCertainty:cast.calendar.certainty});assert.equal(out.valid,true);
  for(const [i,key]of ['tue_cai','tuong_female'].entries()){const actual=out.cells.flatMap(c=>c.units).find(u=>u.unitId===ids[i]).applicability;
   assert.equal(actual.result,cast.calendar.certainty!=='COMPUTED'?'NOT_EVALUABLE':f.expectedNominalConjunction[key]?'APPLIES':'DOES_NOT_APPLY',f.id+':'+ids[i]);}
 }
 const female=controls.find(c=>c.id==='tuong-female-host-positive'),cast=castLocalChart(female.input),missing=structuredClone(cast.normalizedChart);missing.input.gender=null;missing.amDuong=null;
 const prepared=prepareV3Chart(missing,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(female.input.hour)});assert.equal(prepared.valid,true);
 assert.equal(evaluateV3Batch(loaded.handles,prepared.handle).results.find(r=>r.unitId===ids[1]).result,'UNRESOLVED','synthetic missing sex is not a reachable ENGINE_CAST witness');
});

test('actual canonical RELEASED HTTP serves only matching computed charts and never exposes private AST, source scope or reviewer material',async t=>{
 const execute=createPublishedP2Executor(root),executed=new Set();
 const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>(chart,unitId,...rest)=>{executed.add(unitId);return execute(chart,unitId,...rest);}});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));const url='http://127.0.0.1:'+server.address().port;
 const internals=new RegExp(privatePattern.source.split('|').filter(p=>!/ăn nói|ghen tuông|lấn át/u.test(p)).join('|'),'u');
 for(const f of controls)for(const [i,key]of ['tue_cai','tuong_female'].entries()){
  const starId=records[i].publicContent.starId,cast=castLocalChart(f.input);
  const response=await fetch(url+'/api/released-interpretations/v3?approved=1&includeDraft=1&source=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:f.input,selection:{starId,palaceId:'menh'}})});
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const body=await response.json(),text=JSON.stringify(body);
  assert.doesNotMatch(text,internals);assert.doesNotMatch(text,INTERNALS);
  const expected=cast.calendar.certainty!=='COMPUTED'?'not_evaluable':f.expectedNominalConjunction[key]?'released':'no_applicable';
  assert.equal(body.availability,expected,f.id+':'+ids[i]);assert.equal(body.interpretations.length,expected==='released'?1:0,f.id+':'+ids[i]);
  if(expected==='released'){const [item]=body.interpretations;assert.equal(item.starId,starId);assert.equal(item.palace,'menh');assert.deepEqual(item.cohostStarIds,records[i].publicContent.cohostStarIds);
   assert.deepEqual(item.paragraphs,records[i].publicContent.paragraphs);assert.doesNotMatch(item.paragraphs.join(' '),HAN);assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1,f.id);}
  else assert.doesNotMatch(text,privatePattern,f.id+':'+ids[i]+' serves no prose');
 }
 // Both released units were actually evaluated by the published executor (not served from a cached or fabricated result).
 for(const id of ids)assert.ok(executed.has(id),id);
 for(const p of pins.flatMap(p=>[p.cohort,p.units,...JSON.parse(read(p.cohort)).sources.map(s=>s.path),'.b3/ai-review/v3/'+tokenOf(p.unitIds[0])+'.json']))assert.equal((await fetch(url+'/'+p)).status,404);
});

test('SYNTHETIC in-memory future approvals reuse actual published execution and public privacy gates',async t=>{
 const fake=aiFixtureTexts(V3_LIBRARY,raw.packet,{approve:ids.map(tokenOf)}),derived=deriveV3Release(fake);
 assert.deepEqual(derived.evaluation.eligibleStarIds,ids.map(tokenOf));
 const execute=createPublishedP2Executor(root);
 const runtime=createV3ReleaseRuntime(fake,JSON.stringify(derived.artifact,null,2)+'\n',{root,executorFactory:()=>execute});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 for(const fixture of controls)for(const [i,key]of ['tue_cai','tuong_female'].entries()){
  const cast=castLocalChart(fixture.input),starId=records[i].publicContent.starId;
  const row=execute(cast.normalizedChart,ids[i],cast.calendar.certainty);
  if(cast.calendar.certainty!=='COMPUTED')assert.equal(row,null,fixture.id);
  else assert.equal(row.result,fixture.expectedNominalConjunction[key]?'APPLIES':'DOES_NOT_APPLY',fixture.id+':'+ids[i]);
  const response=await fetch(url+'/api/released-interpretations/v3',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:fixture.input,selection:{starId,palaceId:'menh'}})});
  assert.equal(response.status,200);const body=await response.json();
  const expected=cast.calendar.certainty!=='COMPUTED'?'not_evaluable':fixture.expectedNominalConjunction[key]?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id+':'+ids[i]);
  assert.equal(body.interpretations.length,expected==='released'?1:0);
  assert.doesNotMatch(JSON.stringify(body),/contentDigest|sourceRevision|editorialVersion|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|native_sex/u);
  if(expected==='released')assert.deepEqual(body.interpretations[0].paragraphs,records[i].publicContent.paragraphs);
 }
 const positive=castLocalChart(controls[0].input).normalizedChart;
 for(const id of ids)assert.equal(execute(positive,id,'COMPUTED',{underDecision:true}),null);
});
