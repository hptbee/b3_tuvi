// Canonical V3 registration of the three SUPPORTING_TOAN_THU (J2) units and their committed release state: Đà La × Phụ Mẫu :1 and
// Linh Tinh × Phụ Mẫu :1 RELEASED on the committed wave-3 approvals of their digests (873b85e1); Đà La × Tật Ách :1 WITHHELD on the
// recorded rejection of its digest (AI_REJECTED). Exact public identity, the main records unchanged, cohort-level span checks
// (tampered span, wrong file, wrong line, cross-star), review-bundle binding, and the committed runtime over real casts (released
// units only where they apply, the rejected unit never, no internals, no Han, review/source files 404). No AI review or approval is
// recorded or fabricated here; this test only reads the committed ledger and artifact.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {deriveSupportingToanThuWave3Records,verifyToanThu3Candidate,V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS as pins,V3_TOAN_THU_J2_SOURCE,V3_TOAN_THU_WAVE3_CELLS,tt3CodeOf} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS as ids,V3_RECORD_IDS,tokenOf,validPublicContent,rightsWordingIn,equal} from '../src/knowledge/v3Release/v3Content.js';
import {SECTION_SCOPE_NOTICES} from '../src/knowledge/v3Release/sectionScopeNotices.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {createApp} from '../src/app.js';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';
import {buildV3Bundle} from '../../scripts/release/prepare-ai-review.mjs';
import {V3_COMMITTED_RELEASED,V3_COMMITTED_V2_CITED} from './fixtures/v3CommittedRelease.mjs';
import {HAN,INTERNALS,SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS,SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS,assertGenuinelyReleased,assertRejectedWithheld} from './fixtures/supportingContextualRelease.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw=readV3Inputs(V3_LIBRARY,root);assert.equal(raw.revisionProblem,null);
const {artifact,evaluation}=deriveV3Release(raw),records=deriveSupportingToanThuWave3Records(read);
const baseline=JSON.parse(read('docs/engineering/release-preparation/supporting-toan-thu-wave3-context-1/baseline.json'));
const cohort=JSON.parse(read(pins[0].cohort)),units=JSON.parse(read(pins[0].units));
const IDENTITY={'P2:da_la:phu_mau:1':['da_la','phu_mau'],'P2:da_la:tat_ach:1':['da_la','tat_ach'],'P2:linh_tinh:phu_mau:1':['linh_tinh','phu_mau']};

const RELEASED=['P2:da_la:phu_mau:1','P2:linh_tinh:phu_mau:1'],REJECTED=['P2:da_la:tat_ach:1'];

test('the three units are appended; the two Phụ Mẫu units are RELEASED on approvals of their digests, Đà La × Tật Ách is AI_REJECTED; the 189 main records are unchanged',()=>{
 const packet=JSON.parse(raw.packet),ledger=JSON.parse(raw.aiLedger);
 assert.equal(packet.records.length,V3_RECORD_IDS.length);
 assert.equal(baseline.base,'4ce19f3144836a95dffd1311c1e311fb6169e7e0');assert.equal(baseline.records.length,189);
 for(const [i,b]of baseline.records.entries()){const r=packet.records[i];
  assert.equal(equal({starId:r.starId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,contentDigest:r.contentDigest},b),true,b.starId);}
 assert.deepEqual(packet.records.slice(-3).map(r=>r.starId),ids.map(tokenOf));
 assert.equal(artifact.candidates.filter(c=>c.publication==='released').length,V3_COMMITTED_RELEASED.length);
 // The committed fixtures name exactly this split; every unit is either released or rejected.
 assert.deepEqual(ids.filter(id=>SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(id)),RELEASED);
 assert.deepEqual(ids.filter(id=>SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS.includes(id)),REJECTED);
 // The released records cite no AUTHORITY_V2 decision: served by the v1 lane.
 for(const id of RELEASED)assert.equal(V3_COMMITTED_V2_CITED.includes(tokenOf(id)),false,id);
 const artifactText=JSON.stringify(artifact);
 for(const [i,r]of records.entries()){
  const token=tokenOf(ids[i]),[star,palace]=IDENTITY[ids[i]];
  assert.equal(r.starId,token);assert.equal(r.definition.unitId,ids[i]);
  assert.equal(r.editorialDefinition.servedUnder,undefined,`${ids[i]}: no servedUnder`);
  // The derived record is exactly the committed packet record.
  assert.deepEqual(packet.records.find(x=>x.starId===token),r,ids[i]);
  assert.equal(validPublicContent(r.publicContent,ids[i]),true);
  assert.deepEqual([r.publicContent.starId,r.publicContent.palace,r.publicContent.polarity],[star,palace,'unfavourable']);
  assert.deepEqual(r.publicContent.cohostStarIds,[]);
  // Exact public identity: any other host, palace, cohost or polarity is not this record's identity.
  for(const k of [{starId:'hoa_tinh'},{palace:'phuc_duc'},{cohostStarIds:['thai_duong']},{polarity:'favourable'}])assert.equal(validPublicContent({...r.publicContent,...k},ids[i]),false,JSON.stringify(k));
  assert.deepEqual(r.definition.anchors,{hostStarId:star,functionPalaceId:palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'});
  assert.deepEqual(r.definition.condition,{op:'star_present',target:palace,starId:star});
  assert.equal(r.definition.exclusion,null);assert.deepEqual(r.definition.conventions,[]);assert.deepEqual(r.definition.alternatives,[]);
  assert.equal(rightsWordingIn(r.publicContent),false);
  assert.doesNotMatch(JSON.stringify(r.publicContent),HAN);
  if(SECTION_SCOPE_NOTICES[palace])assert.ok(r.publicContent.relationNoticeVi.includes(SECTION_SCOPE_NOTICES[palace].text),`${ids[i]}: OD-H5-SCOPE-01 notice`);
  if(RELEASED.includes(ids[i])){
   assertGenuinelyReleased({record:r,evaluation,ledger,artifact});
   const entry=ledger.entries.find(e=>e.starId===token),candidate=artifact.candidates.find(c=>c.candidateId===token);
   // Exactly one committed decision: an approval bound to the current digest.
   assert.deepEqual(entry.aiVerification.map(d=>[d.decision,d.reviewedDigest]),[['approved',r.contentDigest]]);
   assert.deepEqual(Object.keys(candidate).sort(),['candidateId','contentDigest','provenance','publicContent','publication']);
   assert.deepEqual(candidate.provenance.noteVi,PROVENANCE_NOTE_VI);
   assert.doesNotMatch(JSON.stringify(candidate),HAN);
   assert.doesNotMatch(JSON.stringify(candidate.publicContent),INTERNALS);
  }else{
   assert.ok(REJECTED.includes(ids[i]),ids[i]);
   assertRejectedWithheld({record:r,evaluation,ledger,artifact});
   // No text or digest of the rejected record reaches the artifact.
   for(const p of [...r.publicContent.paragraphs,r.publicContent.conditionVi])assert.equal(artifactText.includes(p),false,ids[i]);
   assert.equal(artifactText.includes(r.contentDigest),false,`${ids[i]}: the rejected digest is not in the artifact`);
  }
 }
});

// The candidate-level check, exercised directly with the committed cohort (the cohort file SHA-256 pin would otherwise stop first).
const refsOf=(c,sources)=>[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(id=>sources.find(s=>s.id===id));
const ctx=i=>{const c=structuredClone(cohort.candidates[i]),u=structuredClone(units.units.find(x=>x.unitId===c.unitId)),sources=structuredClone(cohort.sources);return {c,u,sources};};
const check=({c,u,sources},reader=read)=>verifyToanThu3Candidate(reader,u,c,refsOf(c,sources),sources);

test('cohort spans: the committed candidates pass; tampered span, wrong file, wrong line and cross-star fail closed',()=>{
 for(const i of [0,1,2])assert.doesNotThrow(()=>check(ctx(i)),ids[i]);
 const own=i=>tt3CodeOf(...IDENTITY[ids[i]]);
 const cases={
  tamperedSpanOriginal:(x,i)=>{x.sources.find(s=>s.id===own(i)+'-CLAUSE').original+='。';},
  tamperedSpanHash:(x,i)=>{x.sources.find(s=>s.id===own(i)+'-CLAUSE').sha256='0'.repeat(64);},
  tamperedContext:(x,i)=>{const s=x.sources.find(s=>s.id===own(i)+'-CONTEXT');s.endLine-=1;},
  wrongFilePath:(x,i)=>{x.sources.find(s=>s.id===own(i)+'-CLAUSE').path='docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';},
  wrongFileHash:(x,i)=>{x.sources.find(s=>s.id===own(i)+'-CLAUSE').fullFileSha256='0'.repeat(64);},
  wrongSourceId:(x,i)=>{x.sources.find(s=>s.id===own(i)+'-CLAUSE').sourceId='thai-thu-lang-tan-bien';},
  wrongLine:(x,i)=>{const s=x.sources.find(s=>s.id===own(i)+'-CLAUSE'),lines=read(V3_TOAN_THU_J2_SOURCE.path).replaceAll('\r\n','\n').split('\n');s.startLine-=1;s.endLine-=1;s.original=lines[s.startLine-1];s.sha256=null;},
  wrongLocatorLine:(x)=>{x.u.locator.line-=1;x.u.locator.endLine-=1;},
  multiLineLocator:(x)=>{x.u.locator.endLine+=1;},
  t1Locator:(x)=>{x.u.locator.source='T1';},
  j3Locator:(x)=>{x.u.locator.source='J3';},
  crossStarCitation:(x,i)=>{const other=own((i+1)%3);for(const m of x.c.sentenceMap)m.sourceIds=[...m.sourceIds,other+'-CLAUSE'];},
  crossStarSwap:(x,i)=>{const other=own((i+1)%3);for(const m of x.c.sentenceMap)m.sourceIds=m.sourceIds.map(s=>s===own(i)+'-CLAUSE'?other+'-CLAUSE':s);},
  crossStarHost:(x)=>{x.u.starId=x.u.starId==='da_la'?'kinh_duong':'hoa_tinh';x.c.anchors.hostStarId=x.u.starId;x.u.condition.starId=x.u.starId;},
  cohostAdded:(x)=>{x.c.anchors.cohostStarIds=['thai_duong'];},
  exclusionAdded:(x)=>{x.u.exclusion={op:'unresolved',operand:'AUSPICIOUS_SET_UNDEFINED'};},
  conditionWidened:(x)=>{x.u.condition={op:'and',items:[x.u.condition,{op:'unresolved',operand:'COSTAR_RELATION_SCOPE'}]};},
  foreignSpanInCohort:(x)=>{x.sources.push({...structuredClone(x.sources[0]),id:'TT3-HOA_TINH-PHUC_DUC-CLAUSE',startLine:813,endLine:813});},
 };
 for(const i of [0,1,2])for(const [name,change]of Object.entries(cases)){
  const x=ctx(i);change(x,i);
  assert.throws(()=>check(x),/V3_SUPPORTING_TOAN_THU_/,`${ids[i]}:${name}`);
 }
 // A forged J2 file never verifies, even with otherwise exact spans.
 assert.throws(()=>check(ctx(0),p=>p===V3_TOAN_THU_J2_SOURCE.path?read(p)+'forged':read(p)),/V3_SUPPORTING_TOAN_THU_FILE/);
 assert.deepEqual(Object.keys(V3_TOAN_THU_WAVE3_CELLS),[...ids]);
});

test('pinned cohort, units and every cited file are tamper closed; CRLF checkouts of the same bytes still derive',()=>{
 for(const f of [pins[0].cohort,pins[0].units,...new Set(cohort.sources.map(s=>s.path))]){
  for(const changed of [null,read(f)+'changed'])assert.throws(()=>deriveSupportingToanThuWave3Records(p=>p===f?changed:read(p)),f);
 }
 assert.deepEqual(deriveSupportingToanThuWave3Records(p=>p.endsWith('.txt')?read(p).replaceAll('\n','\r\n'):read(p)),records);
});

test('review bundles bind the current digest, definition and citations',()=>{
 for(const r of records){
  const bundle=buildV3Bundle(r.starId,{root});
  assert.equal(bundle.contentDigest,r.contentDigest);
  assert.equal(bundle.editorialVersion,r.editorialVersion);
  assert.equal(bundle.sourceRevision,r.sourceRevision);
  assert.deepEqual(bundle.publicContent,r.publicContent);
  assert.deepEqual(bundle.definition,r.definition);
  assert.deepEqual(bundle.citations,r.definition.lineage.sourceRefs);
  assert.deepEqual(bundle.currentEvaluation.reasons,RELEASED.includes(r.definition.unitId)?[]:['AI_REJECTED'],r.definition.unitId);
 }
});

// Real ENGINE_CAST controls (the family's own, as in supportingToanThuWave3P2.test.mjs): expected applicability of
// [Đà La × Phụ Mẫu, Đà La × Tật Ách, Linh Tinh × Phụ Mẫu] on each chart.
const CONTROLS=[
 {id:'da-la-phu-mau-positive',input:{year:1984,month:3,day:10,hour:6,gender:1},certainty:'COMPUTED',expected:['APPLIES','DOES_NOT_APPLY','DOES_NOT_APPLY']},
 {id:'da-la-tat-ach-positive',input:{year:1984,month:3,day:10,hour:18,gender:1},certainty:'COMPUTED',expected:['DOES_NOT_APPLY','APPLIES','DOES_NOT_APPLY']},
 {id:'linh-tinh-phu-mau-positive',input:{year:1985,month:3,day:10,hour:6,gender:1},certainty:'COMPUTED',expected:['DOES_NOT_APPLY','DOES_NOT_APPLY','APPLIES']},
 {id:'hosts-absent',input:{year:1984,month:3,day:10,hour:12,gender:1},certainty:'COMPUTED',expected:['DOES_NOT_APPLY','DOES_NOT_APPLY','DOES_NOT_APPLY']},
 {id:'uncertain-calendar',input:{year:1967,month:7,day:20,hour:12,gender:1},certainty:'BOUNDARY_UNCERTAIN',expected:['NOT_EVALUABLE','NOT_EVALUABLE','NOT_EVALUABLE']},
];
const SENTINEL='PRIVATE_BIRTH_SENTINEL';
const forbidden=new RegExp(`${SENTINEL}|${INTERNALS.source}|reviewer|"year"|"month"|"day"|"hour"|"gender"`,'u');

test('committed runtime serves the two RELEASED Phụ Mẫu units only where they apply, never the rejected Tật Ách unit, ignores client flags, and hides source/review files',async t=>{
 const execute=createPublishedP2Executor(root),executed=[];
 const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>(chart,unitId,...rest)=>{executed.push(unitId);return execute(chart,unitId,...rest);}});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 const rejectedTexts=records.filter(r=>REJECTED.includes(r.definition.unitId)).flatMap(r=>[...r.publicContent.paragraphs,r.publicContent.conditionVi]);
 assert.ok(rejectedTexts.length>0&&rejectedTexts.every(s=>typeof s==='string'&&s.length>20));
 const served=new Set(),notServed=new Set();
 for(const fixture of CONTROLS){
  assert.equal(castLocalChart(fixture.input).calendar.certainty,fixture.certainty,fixture.id);
  for(const [i,unitId]of ids.entries()){
   const [starId,palaceId]=IDENTITY[unitId],label=`${fixture.id}:${unitId}`;
   const res=await fetch(url+'/api/released-interpretations/v3?approved=1&includeDraft=1&source=1',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:{...fixture.input,name:SENTINEL},selection:{starId,palaceId}})});
   assert.equal(res.status,200,label);assert.equal(res.headers.get('cache-control'),'no-store',label);
   const text=await res.text(),body=JSON.parse(text);
   // The approved/includeDraft/source query flags never widen the payload: no internals, no birth data, no Han, no rejected text.
   assert.doesNotMatch(text,forbidden,label);
   assert.doesNotMatch(text,HAN,label);
   for(const s of rejectedTexts)assert.equal(text.includes(s),false,`${label}: no text of the rejected unit`);
   if(RELEASED.includes(unitId)){
    const expected=fixture.certainty!=='COMPUTED'?'not_evaluable':fixture.expected[i]==='APPLIES'?'released':'no_applicable';
    assert.equal(body.availability,expected,label);
    if(expected==='released'){
     const c=artifact.candidates.find(x=>x.candidateId===tokenOf(unitId));
     assert.deepEqual(body.interpretations,[{...c.publicContent,applicability:'APPLIES',provenance:c.provenance}],label);
     assert.deepEqual(body.interpretations[0].paragraphs,records[i].publicContent.paragraphs,label);
     assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1,label);
     served.add(unitId);
    }else{
     assert.deepEqual(body.interpretations,[],label);
     for(const p of records[i].publicContent.paragraphs)assert.equal(text.includes(p),false,label);
     notServed.add(unitId);
    }
   }else{
    // The rejected unit is never served, even on its own matching chart.
    assert.notEqual(body.availability,'released',label);
    assert.deepEqual(body.interpretations,[],label);
   }
  }
 }
 for(const unitId of RELEASED){
  assert.ok(served.has(unitId),`${unitId} served on a matching chart`);
  assert.ok(notServed.has(unitId),`${unitId} not served on a non-matching chart`);
  assert.ok(executed.includes(unitId),`${unitId}: RELEASED unit is executed on computed casts`);
 }
 const reports=JSON.parse(raw.aiLedger).entries.filter(e=>ids.map(tokenOf).includes(e.starId)).flatMap(e=>e.aiVerification.map(d=>d.reportPath));
 assert.equal(reports.length,ids.length);
 for(const p of [pins[0].cohort,pins[0].units,...new Set(cohort.sources.map(s=>s.path)),...ids.map(id=>'.b3/ai-review/v3/'+tokenOf(id)+'.json'),...reports]){
  assert.equal((await fetch(url+'/'+p)).status,404,p);
 }
});
