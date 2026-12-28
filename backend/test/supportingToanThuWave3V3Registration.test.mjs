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

const RELEASED=['P2:da_la:phu_mau:1','P2:da_la:tat_ach:1','P2:linh_tinh:phu_mau:1'],REJECTED=[];

test('the three units are registered; all three Toàn Thư quyển 2 units are RELEASED on approvals of their effective digests; historical 189 baseline records stay unchanged outside REVISIONS-*',()=>{
 const packet=JSON.parse(raw.packet),ledger=JSON.parse(raw.aiLedger);
 assert.equal(packet.records.length,V3_RECORD_IDS.length);
 assert.equal(baseline.base,'4ce19f3144836a95dffd1311c1e311fb6169e7e0');assert.equal(baseline.records.length,189);
 const revisedIds=new Set(Object.values(raw.revisions).flatMap(t=>(JSON.parse(t).revisions??[]).map(rv=>rv.starId)));
 const replacedOutsideRevisions=new Map([
  ['v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ','fbcde21cba9928c4701e41e85889077dc4fe5297156273c81e62b885cba8445f'], // M3:menh:that_sat:19 isolated successor (OD-THAT-SAT-19-ISOLATED-01)
  ['v3u-UDI6dHVfdmk6cXVhbl9sb2M6MQ','d8d2e6e1dac3d40ad12296c87cdc089b4d225b54e3015b97c82da126a641b363'], // P2:tu_vi:quan_loc:1 Phase B3 r2 successor (quan-loc-tu-vi-r2-cohort)
  ['v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6MQ','d94afc5739bb4d6a2cd555a83687cbd0264af41e78c7aaf836d8898185028f88'], // P2:that_sat:quan_loc:1 Phase 5D r2 successor (quan-loc-that-sat-1-r2-cohort)
  ['v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzox','e9f1c7cfc5cb28b9ac3628fbec42305abc52698410fbecd6cac055d43392a9e3'], // P2:thai_am:quan_loc:1 Phase 5D r2 successor (quan-loc-thai-am-1-r2-cohort)
  ['v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzox','189282a25df561385051424b78402855e97052268e9cceff1b11836170d2acb1'], // P2:liem_trinh:quan_loc:1 W12-1 r2 successor (quan-loc-liem-trinh-1-r2-cohort)
 ]);
 for(const b of baseline.records){
  if(revisedIds.has(b.starId))continue;
  const r=packet.records.find(x=>x.starId===b.starId);
  assert.ok(r,b.starId);
  if(replacedOutsideRevisions.has(b.starId)){
   assert.equal(r.contentDigest,replacedOutsideRevisions.get(b.starId),b.starId);
   assert.notEqual(r.contentDigest,b.contentDigest,b.starId);
   continue;
  }
  assert.equal(equal({starId:r.starId,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,contentDigest:r.contentDigest},b),true,b.starId);
 }
 for(const id of ids)assert.ok(packet.records.some(r=>r.starId===tokenOf(id)),id);
 assert.equal(artifact.candidates.filter(c=>c.publication==='released').length,V3_COMMITTED_RELEASED.length);
 // The committed fixtures name exactly this split; all three units are now RELEASED.
 assert.deepEqual(ids.filter(id=>SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(id)),RELEASED);
 assert.deepEqual(ids.filter(id=>SUPPORTING_CONTEXTUAL_REJECTED_UNIT_IDS.includes(id)),REJECTED);
 // The released records cite no AUTHORITY_V2 decision: served by the v1 lane.
 for(const id of RELEASED)assert.equal(V3_COMMITTED_V2_CITED.includes(tokenOf(id)),false,id);
 const artifactText=JSON.stringify(artifact);
 for(const [i,r]of records.entries()){
  const token=tokenOf(ids[i]),[star,palace]=IDENTITY[ids[i]],eff=packet.records.find(x=>x.starId===token);
  assert.equal(r.starId,token);assert.equal(r.definition.unitId,ids[i]);
  assert.equal(eff.editorialDefinition.servedUnder,undefined,`${ids[i]}: no servedUnder`);
  // Non-revised records match the derived packet record identically; Đà La × Tật Ách :1 carries its REVISIONS-26 successor.
  if(!revisedIds.has(token))assert.deepEqual(eff,r,ids[i]);
  else assert.deepEqual(eff.definition,r.definition,ids[i]);
  assert.equal(validPublicContent(eff.publicContent,ids[i]),true);
  assert.deepEqual([eff.publicContent.starId,eff.publicContent.palace,eff.publicContent.polarity],[star,palace,'unfavourable']);
  assert.deepEqual(eff.publicContent.cohostStarIds,[]);
  // Exact public identity: any other host, palace, cohost or polarity is not this record's identity.
  for(const k of [{starId:'hoa_tinh'},{palace:'phuc_duc'},{cohostStarIds:['thai_duong']},{polarity:'favourable'}])assert.equal(validPublicContent({...eff.publicContent,...k},ids[i]),false,JSON.stringify(k));
  assert.deepEqual(eff.definition.anchors,{hostStarId:star,functionPalaceId:palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'});
  assert.deepEqual(eff.definition.condition,{op:'star_present',target:palace,starId:star});
  assert.equal(eff.definition.exclusion,null);assert.deepEqual(eff.definition.conventions,[]);assert.deepEqual(eff.definition.alternatives,[]);
  assert.equal(rightsWordingIn(eff.publicContent),false);
  assert.doesNotMatch(JSON.stringify(eff.publicContent),HAN);
  if(SECTION_SCOPE_NOTICES[palace])assert.ok(eff.publicContent.relationNoticeVi.includes(SECTION_SCOPE_NOTICES[palace].text),`${ids[i]}: OD-H5-SCOPE-01 notice`);
  if(RELEASED.includes(ids[i])){
   assertGenuinelyReleased({record:eff,evaluation,ledger,artifact});
   const entry=ledger.entries.find(e=>e.starId===token),candidate=artifact.candidates.find(c=>c.candidateId===token);
   const expectedDecisions=ids[i]==='P2:da_la:tat_ach:1'
    ?[['rejected','36904ccc6d14c6a6ffcc83a8d429c79fb0d39d3f6209bb4ea9a8a282a1ad9470'],['approved',eff.contentDigest]]
    :[['approved',eff.contentDigest]];
   assert.deepEqual(entry.aiVerification.map(d=>[d.decision,d.reviewedDigest]),expectedDecisions,ids[i]);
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
 const effRecords=JSON.parse(raw.packet).records;
 for(const base of records){
  const r=effRecords.find(x=>x.starId===base.starId),bundle=buildV3Bundle(r.starId,{root});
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

test('committed runtime serves the three RELEASED Toàn Thư units only where they apply, ignores client flags, and hides source/review files',async t=>{
 const execute=createPublishedP2Executor(root),executed=[],effPacket=JSON.parse(raw.packet).records;
 const effOf=id=>effPacket.find(x=>x.starId===tokenOf(id));
 const runtime=createV3ReleaseRuntime(raw,read(V3_LIBRARY.paths.artifact),{root,executorFactory:()=>(chart,unitId,...rest)=>{executed.push(unitId);return execute(chart,unitId,...rest);}});
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 const rejectedTexts=records.filter(r=>REJECTED.includes(r.definition.unitId)).flatMap(r=>[...r.publicContent.paragraphs,r.publicContent.conditionVi]);
 assert.equal(rejectedTexts.length,0);
 const served=new Set(),notServed=new Set();
 for(const fixture of CONTROLS){
  assert.equal(castLocalChart(fixture.input).calendar.certainty,fixture.certainty,fixture.id);
  for(const [i,unitId]of ids.entries()){
   const [starId,palaceId]=IDENTITY[unitId],label=`${fixture.id}:${unitId}`,eff=effOf(unitId);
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
     assert.deepEqual(body.interpretations[0].paragraphs,eff.publicContent.paragraphs,label);
     assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1,label);
     served.add(unitId);
    }else{
     assert.deepEqual(body.interpretations,[],label);
     for(const p of eff.publicContent.paragraphs)assert.equal(text.includes(p),false,label);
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
 assert.equal(reports.length,4);
 for(const p of [pins[0].cohort,pins[0].units,...new Set(cohort.sources.map(s=>s.path)),...ids.map(id=>'.b3/ai-review/v3/'+tokenOf(id)+'.json'),...reports]){
  assert.equal((await fetch(url+'/'+p)).status,404,p);
 }
});
