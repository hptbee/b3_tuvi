// Canonical V3 registration, tamper closure, review-bundle binding, and SYNTHETIC HTTP execution for Kiếp Sát ×2 (§3.53).
// No AI review or approval is fabricated here; committed Kiếp Sát records are RELEASED on their committed approvals (#641),
// which this test only reads.
import {V3_COMMITTED_RELEASED,V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {deriveSupportingKiepSatRecords,V3_SUPPORTING_KIEP_SAT_REGISTRATIONS as pins} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_KIEP_SAT_UNIT_IDS as ids,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,V3_RECORD_IDS,tokenOf,validPublicContent,rightsWordingIn,equal} from '../src/knowledge/v3Release/v3Content.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {buildV3Bundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {HAN} from './fixtures/supportingContextualRelease.mjs';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw=readV3Inputs(V3_LIBRARY,root);assert.equal(raw.revisionProblem,null);
const baseline=JSON.parse(read('docs/engineering/release-preparation/supporting-kiep-sat-context-1/baseline.json'));
const {artifact,evaluation}=deriveV3Release(raw),records=deriveSupportingKiepSatRecords(read);
const CONTROLS=[
 {id:'kiep-sat-menh-positive',input:{year:1984,month:3,day:10,hour:20,gender:1},certainty:'COMPUTED',expected:{menh:'APPLIES',tat_ach:'DOES_NOT_APPLY'}},
 {id:'kiep-sat-tat-ach-positive',input:{year:1984,month:3,day:10,hour:10,gender:1},certainty:'COMPUTED',expected:{menh:'DOES_NOT_APPLY',tat_ach:'APPLIES'}},
 {id:'dia-kiep-at-menh-not-kiep-sat-alias',input:{year:1984,month:3,day:10,hour:4,gender:1},certainty:'COMPUTED',expected:{menh:'DOES_NOT_APPLY',tat_ach:'DOES_NOT_APPLY'}},
 {id:'kiep-sat-uncertain-boundary',input:{year:1967,month:7,day:20,hour:12,gender:1},certainty:'BOUNDARY_UNCERTAIN',expected:{menh:'NOT_EVALUABLE',tat_ach:'NOT_EVALUABLE'}},
];
const internalsPattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-/u;
const privatePattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|Địa Kiếp thứ hai|Tử Vi Đẩu Số Tân Biên/u;

test('Kiếp Sát ×2 preserve all 168 predecessor identities/digests and are RELEASED on approvals of their digests (#641)',()=>{
 const packet=JSON.parse(raw.packet),ledger=JSON.parse(raw.aiLedger);
 // Later registrations (Tat Ach g1, P2-BR #640) are inserted before the supporting records, so the predecessors are checked by
 // identity and relative order rather than by absolute position; the Kiếp Sát pair stays contiguous, followed only by the later supporting registrations.
 assert.equal(packet.records.length,V3_RECORD_IDS.length);
 assert.deepEqual(packet.records.map(r=>r.starId),[...V3_RECORD_IDS]);
 // The three SUPPORTING_TOAN_THU (J2) units registered later are appended after the pair, which stays contiguous right before them.
 assert.deepEqual(packet.records.slice(-records.length-SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS.length,-SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS.length).map(r=>r.starId),ids.map(tokenOf));
 assert.deepEqual(packet.records.slice(-SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS.length).map(r=>r.starId),SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS.map(tokenOf));
 const position=new Map(packet.records.map((r,i)=>[r.starId,i]));
 let previous=-1;
 for(const b of baseline.records){
  assert.ok(position.has(b.starId),b.starId);
  const r=packet.records[position.get(b.starId)];
  assert.equal(equal({starId:r.starId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,contentDigest:r.contentDigest},b),true,b.starId);
  assert.ok(position.get(b.starId)>previous,`${b.starId}: predecessor order preserved`);previous=position.get(b.starId);
 }
 assert.equal(baseline.records.length,168);
 assert.deepEqual(evaluation.fileReasons,[]);
 const baseArtifact=JSON.parse(execFileSync('git',['show','1ad9754b:backend/src/knowledge/v3Release/v3-release.v1.json'],{cwd:root,encoding:'utf8'}));
 assert.equal(baseArtifact.candidates.length,168);
 // Every predecessor candidate is byte-identical by identity and keeps its relative order.
 const byId=new Map(artifact.candidates.map((c,i)=>[c.candidateId,i]));previous=-1;
 for(const c of baseArtifact.candidates){
  assert.ok(byId.has(c.candidateId),c.candidateId);
  assert.deepEqual(artifact.candidates[byId.get(c.candidateId)],c,c.candidateId);
  assert.ok(byId.get(c.candidateId)>previous,`${c.candidateId}: candidate order preserved`);previous=byId.get(c.candidateId);
 }
 assert.equal(artifact.candidates.filter(c=>c.publication==='released').length,V3_COMMITTED_RELEASED.length);
 assert.equal(artifact.candidates.filter(c=>c.publication==='withheld').length,artifact.candidates.length-V3_COMMITTED_RELEASED.length);
 for(const [i,r]of records.entries()){
  const token=tokenOf(ids[i]);
  assert.equal(r.starId,token);
  assert.equal(r.definition.unitId,ids[i]);
  assert.equal(validPublicContent(r.publicContent,ids[i]),true);
  assert.equal(r.publicContent.starId,'kiep_sat');
  assert.equal(r.publicContent.palace,i===0?'menh':'tat_ach');
  assert.equal(r.publicContent.polarity,'unfavourable');
  assert.equal(r.definition.exclusion,null);
  assert.deepEqual(r.definition.conventions,[]);
  assert.deepEqual(r.definition.alternatives,[]);
  assert.equal(rightsWordingIn(r.publicContent),false);
  const candidate=artifact.candidates.find(c=>c.candidateId===token);
  assert.equal(candidate?.publication,'released');
  assert.equal(candidate.contentDigest,r.contentDigest);
  assert.equal(V3_COMMITTED_RELEASED_DIGESTS[token],r.contentDigest);
  assert.deepEqual(candidate.publicContent,r.publicContent);
  const ledgerEntry=ledger.entries.find(e=>e.starId===token);
  assert.equal(ledgerEntry?.contentDigest,r.contentDigest);
  // Exactly one committed decision: an approval bound to the current digest.
  assert.deepEqual(ledgerEntry.aiVerification.map(d=>[d.decision,d.reviewedDigest]),[['approved',r.contentDigest]]);
  const res=evaluation.records.find(e=>e.starId===token);
  assert.equal(res?.checks.integrity,true);
  assert.equal(res?.checks.regression,true);
  assert.equal(res?.checks.aiVerification,true);
  assert.deepEqual(res?.reasons,[]);
 }
});

test('source contexts, editorial digests, and exact review bundles remain bound and tamper closed',()=>{
 for(const r of records){
  const cohort=JSON.parse(read(pins[0].cohort)),bundle=buildV3Bundle(r.starId,{root});
  assert.equal(bundle.contentDigest,r.contentDigest);
  assert.equal(bundle.editorialVersion,r.editorialVersion);
  assert.equal(bundle.sourceRevision,r.sourceRevision);
  assert.deepEqual(bundle.publicContent,r.publicContent);
  assert.deepEqual(bundle.definition,r.definition);
  assert.deepEqual(bundle.citations,r.definition.lineage.sourceRefs);
  assert.deepEqual(bundle.currentEvaluation.reasons,[]);
  assert.deepEqual(bundle.citations.filter(c=>c.id==='T1-KIEP-CONTEXT').map(c=>[c.startLine,c.endLine]),[[1,4]]);
  for(const m of r.editorialDefinition.sentenceMap)assert.deepEqual(m.sourceIds,cohort.sources.map(s=>s.id));
 }
 const cohort=JSON.parse(read(pins[0].cohort));
 for(const f of [pins[0].cohort,pins[0].units,...cohort.sources.map(s=>s.path).filter(p=>typeof p==='string')]){
  for(const changed of [null,read(f)+'changed'])assert.throws(()=>deriveSupportingKiepSatRecords(p=>p===f?changed:read(p)));
 }
 assert.deepEqual(deriveSupportingKiepSatRecords(p=>p.endsWith('.txt')?read(p).replaceAll('\n','\r\n'):read(p)),records);
});

test('committed runtime serves RELEASED Kiếp Sát only where it applies, ignores client flags, and hides source/review artifacts',async t=>{
 const execute=createPublishedP2Executor(root),executed=[];
 const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>(chart,unitId,...rest)=>{executed.push(unitId);return execute(chart,unitId,...rest);}});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 for(const fixture of CONTROLS)for(const palaceId of ['menh','tat_ach']){
  const res=await fetch(url+'/api/released-interpretations/v3?approved=1&includeDraft=1&source=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:fixture.input,selection:{starId:'kiep_sat',palaceId}})});
  assert.equal(res.status,200);
  const body=await res.json(),text=JSON.stringify(body);
  const i=palaceId==='menh'?0:1;
  const expected=fixture.certainty!=='COMPUTED'?'not_evaluable':fixture.expected[palaceId]==='APPLIES'?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id+':'+palaceId);
  // The approved/includeDraft/source query flags never widen the payload: no internals on any response.
  assert.doesNotMatch(text,internalsPattern);
  if(expected==='released'){
   assert.equal(body.interpretations.length,1,fixture.id);
   const [item]=body.interpretations;
   assert.equal(item.starId,'kiep_sat');assert.equal(item.palace,palaceId);assert.equal(item.polarity,'unfavourable');assert.equal(item.applicability,'APPLIES');
   assert.deepEqual(item.paragraphs,records[i].publicContent.paragraphs);
   assert.doesNotMatch(item.paragraphs.join(' '),HAN);
   assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1);
   // Only the selected palace's unit is served.
   for(const p of records[1-i].publicContent.paragraphs)assert.equal(text.includes(p),false,fixture.id);
  }else{
   assert.deepEqual(body.interpretations,[]);
   assert.doesNotMatch(text,privatePattern);
   for(const r of records)for(const p of r.publicContent.paragraphs)assert.equal(text.includes(p),false,fixture.id);
  }
 }
 for(const id of ids)assert.ok(executed.includes(id),`${id}: RELEASED Kiếp Sát unit is executed on computed casts`);
 for(const p of [pins[0].cohort,pins[0].units,...JSON.parse(read(pins[0].cohort)).sources.map(s=>s.path),'.b3/ai-review/v3/'+tokenOf(ids[0])+'.json','.b3/ai-review/v3/'+tokenOf(ids[1])+'.json']){
  assert.equal((await fetch(url+'/'+p)).status,404);
 }
});

test('SYNTHETIC future publication serves Kiếp Sát ×2 cleanly across Mệnh, Tật Ách, Địa Kiếp negative, and uncertain calendar',async t=>{
 const fake=aiFixtureTexts(V3_LIBRARY,raw.packet,{approve:ids.map(tokenOf)}),derived=deriveV3Release(fake);
 assert.deepEqual(derived.evaluation.eligibleStarIds,ids.map(tokenOf));
 const execute=createPublishedP2Executor(root);
 const runtime=createV3ReleaseRuntime(fake,JSON.stringify(derived.artifact,null,2)+'\n',{root,executorFactory:()=>execute});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 for(const fixture of CONTROLS)for(const [i,palaceId]of ['menh','tat_ach'].entries()){
  const cast=castLocalChart(fixture.input);
  const row=execute(cast.normalizedChart,ids[i],cast.calendar.certainty);
  if(cast.calendar.certainty!=='COMPUTED')assert.equal(row,null,fixture.id);
  else assert.equal(row.result,fixture.expected[palaceId],fixture.id+':'+ids[i]);
  const res=await fetch(url+'/api/released-interpretations/v3',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:fixture.input,selection:{starId:'kiep_sat',palaceId}})});
  assert.equal(res.status,200);
  const body=await res.json(),text=JSON.stringify(body);
  const expected=cast.calendar.certainty!=='COMPUTED'?'not_evaluable':fixture.expected[palaceId]==='APPLIES'?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id+':'+palaceId);
  assert.equal(body.interpretations.length,expected==='released'?1:0);
  assert.doesNotMatch(text,internalsPattern);
  if(expected==='released'){
   const [item]=body.interpretations;
   assert.equal(item.starId,'kiep_sat');
   assert.equal(item.palace,palaceId);
   assert.equal(item.polarity,'unfavourable');
   assert.equal(item.applicability,'APPLIES');
   assert.deepEqual(item.paragraphs,records[i].publicContent.paragraphs);
   assert.doesNotMatch(item.paragraphs.join(' '),HAN);
   assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1);
  }
 }
 const positive=castLocalChart(CONTROLS[0].input).normalizedChart;
 for(const id of ids)assert.equal(execute(positive,id,'COMPUTED',{underDecision:true}),null);
});
