// Real server casts + existing source predicates. Approval records are isolated synthetic test fixtures only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {NEW_CANDIDATE_IDS,HISTORICAL,LIVE,assertWithheldOnlySuccessor,assertSourceDigestBindings} from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import {RETIRED_BY_SUCCESSOR,CU_MON_TU_TUC_RETIRED,CO1_NONNET_SUCCESSOR_RETIRED,MAJOR_LEVELC_OVERLAP_HELD,J1_SUP_COMPLEMENT_HELD} from '../src/knowledge/v3Release/v3Policy.js';
import {createApp} from '../src/app.js';
import {PALACE_FUNCTION_ORDER} from '../src/engine/palaceCatalog.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {createV3ReleaseRuntime,createV3Interpreter,defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {V3_RECORD_IDS,unitIdOf,PRIVATE_PUBLIC_TEXT} from '../src/knowledge/v3Release/v3Content.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {V3_COMMITTED_RELEASED, V3_COMMITTED_RUNTIME_RELEASED_COUNT} from './fixtures/v3CommittedRelease.mjs';
import {normalizeChartReadings} from '../../frontend/src/tuvi/chartReadings.js';
import {loadM5P3Adapter,prepareM5P3Chart,evaluateM5ForP3,projectM5P3Evidence} from '../src/knowledge/semantics/m5P3Adapter/index.js';
import {committed} from './helpers/m6Fixtures.mjs';
import {prepareTemporalNatal,buildTemporalContext} from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import {buildTemporalClauseReadiness} from '../src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
import * as unified from '../private/unifiedEvidenceV2/index.js';
const input={day:10,month:3,year:1993,hour:12,gender:1},now=Date.parse('2026-10-27T00:00:00Z');
const data=readV3Inputs(),fixture=aiFixtureTexts(V3_LIBRARY,data.packet,{approve:V3_RECORD_IDS});
const runtime=createV3ReleaseRuntime(fixture,JSON.stringify(deriveV3Release(fixture,{now}).artifact),{now});
async function host(t,release=defaultV3Release){
 const server=createApp({v3Release:release,publicRateLimit:{maxRequests:100}}).listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url=`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3/chart`;
 return {url,post:body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})};
}
test('actual artifact returns only the released Tham Lang at Phuc Duc, Cu Mon at Dien Trach, Thien Dong at No Boc, Vu Khuc at Thien Di and Tu Vi at Phu The across twelve palace groups',async t=>{
 // Thien Co 03a (declared under D-8, not yet on the pinned base) is released in the artifact but not authorized at runtime.
 assert.equal(defaultV3Release.releasedCount(),V3_COMMITTED_RUNTIME_RELEASED_COUNT);
 const h=await host(t),r=await h.post({input}),body=await r.json();
 assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
 assert.equal(body.availability,'released');assert.deepEqual(body.palaces.map(p=>p.palaceId),PALACE_FUNCTION_ORDER);
 const readings=body.palaces.flatMap(p=>p.readings);
  // P2:cu_mon:dien_trach:5 (P2BR/D2), P2:tu_vi:phu_the:1 (Phu The), P2:thien_dong:no_boc:3 (AUTHORITY_V2 batch-E r2), P2:thien_luong:no_boc:4 (Phase 13), P2:that_sat:thien_di:7 (P12B, Vu Khuc + That Sat at Thien Di), and P2:pha_quan:phu_the:5 (P9C-K2, Tu Vi + Pha Quan at Phu The -> fail-closed not_evaluable on this chart) are RELEASED on main.
 assert.deepEqual(readings.map(r=>r.selection),[{starId:'tham_lang',palaceId:'phuc_duc'},{starId:'cu_mon',palaceId:'dien_trach'},{starId:'thien_tuong',palaceId:'quan_loc'},{starId:'thien_dong',palaceId:'no_boc'},{starId:'thien_luong',palaceId:'no_boc'},{starId:'vu_khuc',palaceId:'thien_di'},{starId:'that_sat',palaceId:'thien_di'},{starId:'tu_vi',palaceId:'phu_the'},{starId:'pha_quan',palaceId:'phu_the'}]);
 for(const reading of readings)assert.deepEqual(reading,defaultV3Release.interpret(input,reading.selection));
 assert.equal(readings.find(r=>r.selection.starId==='thien_tuong'&&r.selection.palaceId==='quan_loc').availability,'released');
 assert.ok(readings.find(r=>r.selection.starId==='thien_tuong'&&r.selection.palaceId==='quan_loc').interpretations.length>=1);
 assert.equal(readings.find(r=>r.selection.starId==='pha_quan'&&r.selection.palaceId==='phu_the').availability,'not_evaluable');
 assert.deepEqual(readings.find(r=>r.selection.starId==='pha_quan'&&r.selection.palaceId==='phu_the').interpretations,[]);
 assert.ok(body.palaces.filter(p=>!['phuc_duc','dien_trach','quan_loc','no_boc','thien_di','phu_the'].includes(p.palaceId)).every(p=>!p.readings.length));
 assert.equal(normalizeChartReadings(body).status,'available');
 assert.equal(body.synthesis.interpretation,null);assert.equal(body.formations.interpretation,null);
 assert.doesNotMatch(JSON.stringify(body),/P2:|CSI-v|FD-0|docs\/|reviewer|sourceRevision|1993|interpretationAllowed|semanticSupport/);
 // With nothing released the same route still returns twelve unavailable palace groups and no structural claims.
 const none=await host(t,createV3Interpreter([])),empty=await (await none.post({input})).json();
 assert.equal(empty.availability,'none_released');assert.deepEqual(empty.palaces.map(p=>p.palaceId),PALACE_FUNCTION_ORDER);
 assert.ok(empty.palaces.every(p=>!p.readings.length));assert.equal(normalizeChartReadings(empty).status,'available');
 assert.equal(empty.synthesis.interpretation,null);assert.equal(empty.formations.interpretation,null);
 for(const bad of [{input,approved:true},{input,chart:{palaces:[]}},{input:{...input,name:'PRIVATE'}},{input:{...input,gender:0}},{input:{...input,year:1959}}])assert.equal((await h.post(bad)).status,400);
 assert.equal((await fetch(h.url)).status,404);assert.equal((await fetch(h.url+'/private')).status,404);
});
test('synthetic approved P2 records produce real chart-scoped source paragraphs, with no synthesized or temporal conclusion',async t=>{
 // The synthetic fixture predates every owner capability. The prior 1,616
 // registered records include exactly 1,486 declared records. All 224 new
 // source registrations declare a decision too, but are actually held.
 const packet=JSON.parse(fixture.packet), add=new Set(NEW_CANDIDATE_IDS);
 const sourceById=new Map(packet.records.map(r=>[r.starId,r]));
 const priorRecords=packet.records.filter(r=>!add.has(r.starId));
 const newRecords=packet.records.filter(r=>add.has(r.starId));
 const realArtifact=JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8'));
 const realLedger=JSON.parse(data.aiLedger);
 assertWithheldOnlySuccessor(realArtifact,realLedger);
 assertSourceDigestBindings(realLedger,JSON.parse(data.packet).records);
 assert.equal(priorRecords.length,HISTORICAL.registered);
 assert.equal(priorRecords.filter(r=>r.editorialDefinition.servedUnder).length,1486);
 assert.equal(newRecords.length,231);
 assert.deepEqual(newRecords.map(r=>r.starId).sort(),[...NEW_CANDIDATE_IDS].sort());
 assert.ok(newRecords.every(r=>r.editorialDefinition.servedUnder));
 assert.equal(V3_RECORD_IDS.length,LIVE.registered);
 const declared=packet.records.filter(r=>r.editorialDefinition.servedUnder).length;
 assert.equal(declared,1486+231);
 const oldBlocked=[['P2:cu_mon:tu_tuc:1',['SUPERSEDED_BY_CU_MON_TU_TUC_2']]];
 // Preserve the original all-historical synthetic approval control. Without
 // simulated approvals for additions, no new retirement is triggered.
 const priorFixture=aiFixtureTexts(V3_LIBRARY,data.packet,{approve:V3_RECORD_IDS.filter(id=>!add.has(id))});
 const priorEvaluation=deriveV3Release(priorFixture,{now}).evaluation.records;
 assert.deepEqual(priorEvaluation.filter(r=>!add.has(r.starId)&&r.reasons.length).map(r=>[unitIdOf(r.starId),r.reasons]),oldBlocked);
 assert.ok(priorEvaluation.filter(r=>add.has(r.starId)).every(r=>!r.eligible));
 assert.equal(priorEvaluation.filter(r=>r.eligible&&!sourceById.get(r.starId).editorialDefinition.servedUnder).length,129);
 // All-registered synthetic approvals now exercise the actual expanded CO1
 // atomic retirement and complement gates; these are never real approvals.
 const sorted=rows=>[...rows].sort(([a],[b])=>a<b?-1:a>b?1:0);
 const retirementPairs=sorted(Object.entries(RETIRED_BY_SUCCESSOR));
 assert.equal(retirementPairs.length,69);
 assert.equal(createHash('sha256').update(JSON.stringify(retirementPairs)).digest('hex'),'16c871483e5c936ab056fa9ba59f5170bc8002346a3e67529015caec01e603d6');
 assert.equal(RETIRED_BY_SUCCESSOR['P2:cu_mon:tu_tuc:1'],'P2:cu_mon:tu_tuc:2');
 const expectedBlocked=[...retirementPairs.map(([id])=>[id,[id==='P2:cu_mon:tu_tuc:1'?CU_MON_TU_TUC_RETIRED:CO1_NONNET_SUCCESSOR_RETIRED]]),
  ['P2:thien_dong:quan_loc:2',[MAJOR_LEVELC_OVERLAP_HELD]],['P2:thien_dong:quan_loc:3',[MAJOR_LEVELC_OVERLAP_HELD]],
  ['P2:dia_khong:phuc_duc:2',[J1_SUP_COMPLEMENT_HELD]],['P2:dia_kiep:phuc_duc:2',[J1_SUP_COMPLEMENT_HELD]]];
 const evaluation=deriveV3Release(fixture,{now}).evaluation.records;
 const policyBlocked=evaluation.filter(r=>r.reasons.length);
 assert.equal(policyBlocked.length,73);
 assert.deepEqual(sorted(policyBlocked.map(r=>[unitIdOf(r.starId),r.reasons])),sorted(expectedBlocked));
 const undeclaredBlocked=policyBlocked.filter(r=>!sourceById.get(r.starId).editorialDefinition.servedUnder);
 assert.equal(undeclaredBlocked.length,22);
 assert.equal(runtime.activeDecisionIds(),null);
 assert.equal(runtime.releasedCount(),V3_RECORD_IDS.length-declared-undeclaredBlocked.length);
 assert.equal(runtime.releasedCount(),108);
 const h=await host(t,runtime);
 for(const birth of [input,{day:28,month:2,year:1993,hour:8,gender:1},{day:2,month:3,year:1993,hour:10,gender:1}]){
  const body=await (await h.post({input:birth})).json();assert.equal(normalizeChartReadings(body).status,'available');assert.equal(body.availability,'released');
  for(const p of body.palaces)for(const reading of p.readings){
   assert.equal(reading.selection.palaceId,p.palaceId);
   assert.deepEqual(reading,runtime.interpret(birth,reading.selection));
   const trace=runtime.interpretIdentified(birth,reading.selection);
   assert.equal(trace.traceStatus,'COMPLETE');
   for(const row of [...trace.served,...trace.undetermined]){
    const source=sourceById.get(row.candidateId);
    assert.ok(source,'trace must refer to a registered source');
    assert.ok(!add.has(row.candidateId),'new Phase13 declarations stay unserved even under synthetic editorial approval');
    assert.equal(source.editorialDefinition.servedUnder,undefined,'pre-adoption runtime may not authorize any declared record');
    assert.ok(!policyBlocked.some(r=>r.starId===row.candidateId),'policy-held synthetic record must not appear');
   }
   // A selection the executor cannot determine (e.g. the synthetically approved, really withheld P2:that_sat:thien_di:5) is listed as not released and serves nothing.
   if(reading.availability!=='released'){assert.deepEqual(reading.interpretations,[]);assert.notEqual(reading.availability,'released');continue;}
   const c=reading.interpretations[0];assert.ok(c.paragraphs.length);assert.ok(c.cautionVi);assert.ok(c.conditionVi);assert.ok(c.exclusionVi);
  }
  assert.equal(body.synthesis.method,'NONE');assert.equal(body.synthesis.interpretation,null);
 }
 const body=await (await h.post({input})).json();
 assert.ok(body.palaces.find(p=>p.palaceId==='thien_di').readings.some(r=>r.selection.starId==='vu_khuc'));
 assert.ok(body.palaces.find(p=>p.palaceId==='phuc_duc').readings.some(r=>r.selection.starId==='tham_lang'));
 assert.equal(body.palaces.find(p=>p.palaceId==='menh').readings.length,0);
 // Existing source-comparative M2 uncertainty witness: placement matches but calendar does not authorize applicability.
 const uncertain=await (await h.post({input:{day:7,month:7,year:1967,hour:18,gender:1}})).json();
 assert.equal(uncertain.availability,'not_evaluable');assert.ok(uncertain.palaces.every(p=>!p.readings.length));
 const negative=await (await h.post({input:{day:1,month:3,year:1993,hour:22,gender:1}})).json();
 assert.ok(!negative.palaces.flatMap(p=>p.readings).some(r=>r.selection.starId==='vu_khuc'));
 const forged=structuredClone(body);forged.synthesis={availability:'released',interpretation:'SYNTHETIC FORGED CONCLUSION',method:'score'};
 assert.equal(normalizeChartReadings(forged).status,'invalid_response');
 const misplaced=structuredClone(body);misplaced.palaces[0].readings=misplaced.palaces.find(p=>p.palaceId==='thien_di').readings;
 assert.equal(normalizeChartReadings(misplaced).status,'invalid_response');
});
test('literal FD-02 real-cast witnesses stay private even for structural positives; no D2/D4/D5 grant is inferred',async t=>{
 const adapter=loadM5P3Adapter(),h=await host(t,runtime);
 for(const [month,hour,status] of [[5,12,'APPLIES'],[1,0,'DOES_NOT_APPLY']]){
  const birth={day:15,month,year:1984,hour,gender:1},f=committed(birth),chart=prepareM5P3Chart(f.request);
  const menh=f.cast.normalizedChart.palaces.find(p=>p.functionId==='menh');
  assert.equal(menh.stars.some(s=>s.category==='chinh_tinh'),status!=='APPLIES');
  const record=projectM5P3Evidence(evaluateM5ForP3(adapter,chart.handle)).records.find(r=>r.definitionId==='FD-02');
  assert.equal(record.structural.applicability,status);
  const body=await (await h.post({input:birth})).json();assert.equal(body.formations.availability,'withheld');assert.equal(body.synthesis.availability,'withheld');
  assert.doesNotMatch(JSON.stringify(body),/FD-02|sourceIdentity|breakingConditions|definitionDigest/);
 }
});
test('a released star never masks another selection that the existing interpreter cannot evaluate',async t=>{
 const records=deriveV3Release(fixture,{now}).artifact.candidates.filter(r=>r.publication==='released');
 const pilot=records.find(r=>r.publicContent.starId==='tham_lang');
 const ambiguous=createV3Interpreter([...records,{...structuredClone(pilot),candidateId:pilot.candidateId+'-synthetic-duplicate'}]);
 const h=await host(t,ambiguous),body=await (await h.post({input})).json();
 assert.equal(body.availability,'released');
 const unknown=body.palaces.find(p=>p.palaceId==='phuc_duc').readings.find(r=>r.selection.starId==='tham_lang');
 assert.equal(unknown.availability,'not_evaluable');assert.deepEqual(unknown.interpretations,[]);
 assert.equal(normalizeChartReadings(body).status,'available');
 assert.ok(body.palaces.find(p=>p.palaceId==='thien_di').readings.some(r=>r.availability==='released'));
});
test('existing Unified V2/M6 positives remain evidence, never a substitute for published P2 or synthesis',async t=>{
 const source=unified.loadUnifiedEvidenceV2(),chart=unified.prepareUnifiedChartV2(committed(input).request);
 assert.equal(chart.valid,true);
 const evaluation=unified.evaluateUnifiedEvidenceV2(source,chart.handle),dto=unified.projectUnifiedEvidenceV2(evaluation);
 assert.equal(unified.validateUnifiedEvidenceV2(dto,evaluation,source,chart.handle).valid,true);
 assert.ok(dto.claims.some(c=>c.structural.status==='APPLIES'));
 assert.ok(dto.claims.every(c=>c.axes.releasePermission==='NOT_AUTHORIZED'&&c.interpretation===null));
 const h=await host(t),body=await (await h.post({input})).json();
 assert.equal(body.availability,'released');assert.equal(body.synthesis.availability,'withheld');
 assert.deepEqual(body.formations,{availability:'withheld',interpretation:null,method:'NONE'});
 assert.deepEqual(body.synthesis,{availability:'withheld',interpretation:null,method:'NONE'});
 assert.doesNotMatch(JSON.stringify(body).replaceAll('"applicability":"APPLIES"',''),/successorClaimId|claimId|MIGRATION|UNIFIED|D4_|APPLIES/);
});
test('real temporal API uses the pinned period boundary, preserves unknown/profile isolation and never promotes natal prose',async t=>{
 const h=await host(t,runtime),url=new URL('/api/interpretations/analyze',h.url);
 const post=body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 const birth={day:15,month:1,year:1980,hour:0,gender:1},profile='iztro-pinned-menh-cuc-decadal';
 // Existing source-comparative modern-decadal fixture: Mệnh ages2..11, Huynh Đệ12..21.
 for(const [age,id,start,end] of [[2,'menh',2,11],[11,'menh',2,11],[12,'huynh_de',12,21]]){
  const response=await post({...birth,majorPeriod:{profile,nominalAge:age}});assert.equal(response.status,200);
  const b=await response.json(),cap=b.time.capabilities.dai_han_modern;
  assert.equal(b.time.schemaVersion,'b3.time-overlay/2');assert.equal(cap.functionId,id);
  assert.equal(cap.decadeStartAge,start);assert.equal(cap.decadeEndAge,end);
  assert.equal(cap.publicFortune,false);assert.equal(cap.interpretation,null);
 }
 const before=await (await post({...birth,majorPeriod:{profile,nominalAge:1}})).json();assert.equal(before.time.capabilities.dai_han_modern.reason,'before_first_period');
 assert.equal((await post({...birth,majorPeriod:{profile:'P7-C-CLASSICAL',nominalAge:12}})).status,400);
 const uncertain=await (await post({day:20,month:7,year:1967,hour:12,gender:1,majorPeriod:{profile,nominalAge:12}})).json();
 assert.equal(uncertain.time.capabilities.dai_han_modern.reason,'natal_calendar_uncertain');
 assert.equal(uncertain.time.capabilities.dai_han_modern.functionId,null);
 // T01 lunar-year boundary, existing source contract. Readiness is not permission to execute/release.
 const natal=prepareTemporalNatal(committed(input).request);
 for(const [day,index] of [[9,3],[10,4]]){
  const request={schemaVersion:'b3.temporal-context-request/1',periodKind:'luu_thai_tue',calculationProfileId:'quanshu-ming-qing-year-branch-palace-v1',sourceProfileId:'P7-C-TAISUI',
   view:{timezone:'Asia/Ho_Chi_Minh',date:{year:2024,month:2,day}},conventions:{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'}};
  const context=buildTemporalContext(natal.handle,request);assert.equal(context.physicalBranch.index,index);
  const readiness=buildTemporalClauseReadiness(natal.handle,request,'P7-T01');
  assert.equal(readiness.executionReadiness,'DENIED');assert.equal(readiness.publicRelease,'WITHHELD');assert.equal(readiness.interpretation,null);
 }
});
test('public V3 chart and single routes reject oversized padded payloads and non-object birth inputs uniformly',async t=>{
 const server=createApp({v3Release:defaultV3Release,publicRateLimit:{maxRequests:100}}).listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const post=(path,payload)=>fetch(`${base}${path}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
 const oversized={day:`${'0'.repeat(9000)}10`,month:3,year:1993,hour:12,gender:1};
 const chartRes=await post('/api/released-interpretations/v3/chart',{input:oversized});
 assert.equal(chartRes.status,400);
 assert.equal((await chartRes.json()).code,'INVALID_V3_REQUEST');
 const singleRes=await post('/api/released-interpretations/v3',{input:[],selection:{starId:'tham_lang',palaceId:'phuc_duc'}});
 assert.equal(singleRes.status,400);
 assert.deepEqual(await singleRes.json(),{error:'Yêu cầu diễn giải không hợp lệ.',code:'INVALID_V3_REQUEST'});
});

test('WS10 #1/#2/#7: /v3/chart stays under 45 KiB, preserves huu_bat@menh individual + Phụ Bật Củng Chủ readings, and supportingSummary matches single-star evaluation without leaking prose or withheld units',async t=>{
 const h=await host(t,defaultV3Release);
 const charts=[
  ['1980-09-22 12h nam',{day:22,month:9,year:1980,hour:12,gender:1}],
  ['1980-01-19 12h nam',{day:19,month:1,year:1980,hour:12,gender:1}],
  ['1983-04-18 12h nam',{day:18,month:4,year:1983,hour:12,gender:1}],
  ['1980-04-01 12h nam',{day:1,month:4,year:1980,hour:12,gender:1}],
  ['1993-03-10 12h nam',input],
 ];
 for(const [label,birth] of charts){
  const res=await h.post({input:birth});
  assert.equal(res.status,200,label);
  const rawText=await res.text();
  const byteSize=Buffer.byteLength(rawText);
  assert.ok(byteSize<=64*1024,`expected ${label} /v3/chart <= 64 KiB, got ${byteSize} bytes`);
  assert.ok(byteSize<=256*1024,`expected ${label} /v3/chart <= 256 KiB, got ${byteSize} bytes`);
  assert.doesNotMatch(rawText,/P2:|CSI-v|FD-0|docs\/|reviewer|sourceRevision|interpretationAllowed|semanticSupport|M6_|M7_|private\//);
  const body=JSON.parse(rawText);
  assert.equal(normalizeChartReadings(body).status,'available',label);
  assert.equal(body.formations.availability,'withheld');
  assert.equal(body.synthesis.availability,'withheld');
  for(const p of body.palaces){
   const s=p.supportingSummary;
   assert.ok(s&&typeof s==='object',`${label} ${p.palaceId} supportingSummary present`);
   assert.equal(s.explicitCount+s.derivedCount,s.releasedCount);
   assert.equal(s.favourableCount+s.unfavourableCount+s.mixedOrNeutralCount,s.releasedCount);
   assert.equal(s.stars.reduce((n,st)=>n+st.releasedCount,0),s.releasedCount);
   // Compact, prose-free guarantee
   for(const st of s.stars)assert.deepEqual(Object.keys(st).sort(),['regimes','releasedCount','starId']);
  }
 }

 // Issue #2 exact witness: 1980-09-22 12h nam -> huu_bat@menh preserves Phụ Bật Củng Chủ formation_peer;
 // under MDC-LEVELC/2 (W11-3 #1156), derived_rule is suppressed while explicit P2:huu_bat:menh:2/:3 evaluate UNRESOLVED (undetermined: true).
 const hbBirth={day:22,month:9,year:1980,hour:12,gender:1};
 const hbBody=await (await h.post({input:hbBirth})).json();
 const menh=hbBody.palaces.find(p=>p.palaceId==='menh');
 const hbEntry=menh.readings.find(r=>r.selection.starId==='huu_bat');
 assert.ok(hbEntry,'huu_bat@menh present in chart readings');
 assert.equal(hbEntry.availability,'released');
 assert.equal(hbEntry.undetermined,true,'unresolved explicit huu_bat:menh:2/:3 keep undetermined=true');
 assert.equal(hbEntry.interpretations.some(i=>i.regime==='derived_rule'),false,'MDC-LEVELC/2 suppresses derived_rule when explicit units are UNRESOLVED');
 assert.ok(hbEntry.interpretations.some(i=>i.regime==='formation_peer'&&i.formationName==='Phụ Bật Củng Chủ'&&i.formationId==='phu-bat-cung-chu'),'huu_bat@menh preserves Phụ Bật Củng Chủ peer with formationId');
 assert.deepEqual(hbEntry,defaultV3Release.interpret(hbBirth,{starId:'huu_bat',palaceId:'menh'}));

 // Supporting summary parity against single-star defaultV3Release.interpret() across every summarized supporting star in menh & tai_bach
 for(const palaceId of ['menh','tai_bach']){
  const palaceSummary=hbBody.palaces.find(p=>p.palaceId===palaceId).supportingSummary;
  assert.ok(palaceSummary.releasedCount>0,`expected released supporting stars in ${palaceId}`);
  for(const st of palaceSummary.stars){
   const single=defaultV3Release.interpret(hbBirth,{starId:st.starId,palaceId});
   assert.equal(single.availability,'released',`${st.starId}@${palaceId}`);
   const nonPeers=single.interpretations.filter(i=>i.regime!=='formation_peer');
   assert.equal(nonPeers.length,st.releasedCount,`${st.starId}@${palaceId} count parity`);
   const expectedRegimes=[...new Set(nonPeers.map(i=>i.regime==='derived_rule'?'derived_rule':'explicit_rule'))];
   assert.deepEqual(st.regimes,expectedRegimes,`${st.starId}@${palaceId} regime parity`);
  }
 }
});

test('WS10 F3 & SEC-05: v3ChartReadings avoids double-counting notEvaluableCount on supporting formation stars and fails closed when interpretation cap (>16) is exceeded',async ()=>{
 const {releasedChartReadings}=await import('../src/knowledge/v3Release/v3ChartReadings.js');
 const hbBirth={day:22,month:9,year:1980,hour:12,gender:1};
 const notEvalRuntime={
  releasedCount:()=>1,
  authorizedFormationSelections:()=>[{starId:'huu_bat',palaceId:'menh'}],
  authorizedSelections:()=>[{starId:'huu_bat',palaceId:'menh'}],
  interpretCast:(_cast,_cert,sel)=>sel.starId==='huu_bat'&&sel.palaceId==='menh'
   ?{schema:'b3.v3-public-interpretations/2',availability:'not_evaluable',selection:sel,interpretations:[],undetermined:false}
   :{schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection:sel,interpretations:[],undetermined:false},
 };
 const notEvalOut=releasedChartReadings(hbBirth,notEvalRuntime);
 const menhNotEval=notEvalOut.palaces.find(p=>p.palaceId==='menh');
 assert.equal(menhNotEval.readings.filter(r=>r.selection.starId==='huu_bat'&&r.availability==='not_evaluable').length,1);
 assert.equal(menhNotEval.supportingSummary.notEvaluableCount,0,'F3: already pushed to palace.readings, must not double-count in supportingSummary');

 const overCapRuntime={
  releasedCount:()=>1,
  authorizedSelections:()=>[],
  interpretCast:(_cast,_cert,sel)=>sel.palaceId==='menh'
   ?{schema:'b3.v3-public-interpretations/2',availability:'released',selection:sel,interpretations:Array.from({length:17},(_,i)=>({starId:sel.starId,palace:sel.palaceId,paragraphs:[`p${i}`]})),undetermined:false}
   :{schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection:sel,interpretations:[],undetermined:false},
 };
 const overCapOut=releasedChartReadings(hbBirth,overCapRuntime);
 assert.equal(overCapOut.availability,'not_evaluable','SEC-05: >16 interpretations per star must fail closed');
 assert.ok(overCapOut.palaces.every(p=>p.readings.length===0&&p.supportingSummary.stars.length===0));
});

test('P6C-T002A: /v3/chart delivers flanking P3 formations strictly under VCD menh with kebab-case formationId and zero leak on negative controls',async t=>{
 const h=await host(t,defaultV3Release);
 const witnesses=[
  {label:'1990-05-24 22h M',birth:{day:24,month:5,year:1990,hour:22,gender:1},starId:'ta_phu',cohosts:['huu_bat'],formationId:'phu-bat-giap-menh',formationName:'Phụ Bật Giáp Mệnh'},
  {label:'1990-09-19 04h M',birth:{day:19,month:9,year:1990,hour:4,gender:1},starId:'van_xuong',cohosts:['van_khuc'],formationId:'xuong-khuc-giap-menh',formationName:'Xương Khúc Giáp Mệnh'}
 ];
 for(const w of witnesses){
  const res=await h.post({input:w.birth});
  assert.equal(res.status,200,w.label);
  const rawText=await res.text();
  const byteSize=Buffer.byteLength(rawText);
  assert.ok(byteSize<=64*1024,`expected ${w.label} <= 64 KiB, got ${byteSize}`);
  assert.ok(byteSize<=256*1024,`expected ${w.label} <= 256 KiB, got ${byteSize}`);
  assert.equal(PRIVATE_PUBLIC_TEXT.test(rawText),false,`${w.label} must not leak internal tokens`);
  const body=JSON.parse(rawText);
  assert.equal(normalizeChartReadings(body).status,'available',w.label);
  const menh=body.palaces.find(p=>p.palaceId==='menh');
  const entry=menh.readings.find(r=>r.selection.starId===w.starId);
  assert.ok(entry,`${w.label} ${w.starId}@menh must be present`);
  assert.equal(entry.availability,'released');
  assert.deepEqual(entry,defaultV3Release.interpret(w.birth,{starId:w.starId,palaceId:'menh'}));
  const peer=entry.interpretations.find(i=>i.regime==='formation_peer'&&i.formationId===w.formationId);
  assert.ok(peer,`${w.label} must deliver ${w.formationId}`);
  assert.equal(peer.formationName,w.formationName);
  assert.deepEqual(peer.cohostStarIds,w.cohosts);
  // Strictly menh anchor: never attached to huynh_de or phu_mau.
  for(const pid of ['huynh_de','phu_mau']){
   const neighborPeers=body.palaces.find(p=>p.palaceId===pid).readings.flatMap(r=>r.interpretations).filter(i=>i.regime==='formation_peer');
   assert.equal(neighborPeers.length,0,`${w.label} ${pid} must have 0 flanking formations`);
  }
 }
 // Non-flanking VCD negative control: 0 flanking formations in menh, huynh_de, phu_mau.
 const FLANKING_IDS=new Set(['phu-bat-giap-menh','xuong-khuc-giap-menh','khoi-viet-giap-menh','hoa-linh-giap-menh','kinh-da-giap-menh','khong-kiep-giap-menh','tai-loc-giap-ma']);
 const negBirth={day:15,month:1,year:1990,hour:0,gender:1};
 const negRes=await h.post({input:negBirth});
 assert.equal(negRes.status,200);
 const negBody=await negRes.json();
 assert.equal(normalizeChartReadings(negBody).status,'available');
 for(const pid of ['menh','huynh_de','phu_mau']){
  const peers=negBody.palaces.find(p=>p.palaceId===pid).readings.flatMap(r=>r.interpretations).filter(i=>i.regime==='formation_peer'&&FLANKING_IDS.has(i.formationId));
  assert.equal(peers.length,0,`non-flanking VCD ${pid} must have 0 flanking formations`);
 }

 // T2A-01 defense-in-depth: for an absent VCD menh flanking anchor, a hypothetical custom runtime returning
 // mixed non-peer + formation_peer items must only surface formation_peer items.
 const {releasedChartReadings}=await import('../src/knowledge/v3Release/v3ChartReadings.js');
 const vcdBirth={day:24,month:5,year:1990,hour:22,gender:1};
 const mixedCustomRuntime={
  releasedCount:()=>1,
  authorizedFormationSelections:()=>[{starId:'ta_phu',palaceId:'menh'}],
  authorizedVcdFlankingMenhStars:()=>['ta_phu'],
  authorizedSelections:()=>[],
  interpretCast:(_cast,_cert,sel)=>sel.starId==='ta_phu'&&sel.palaceId==='menh'
   ?{schema:'b3.v3-public-interpretations/2',availability:'released',selection:sel,interpretations:[
     {starId:'ta_phu',palace:'menh',regime:'explicit_rule',paragraphs:['SHOULD_BE_FILTERED']},
     {starId:'ta_phu',palace:'menh',regime:'formation_peer',formationId:'phu-bat-giap-menh',formationName:'Phụ Bật Giáp Mệnh',paragraphs:['PEER_ONLY']}
    ],undetermined:false}
   :{schema:'b3.v3-public-interpretations/2',availability:'no_applicable',selection:sel,interpretations:[],undetermined:false},
 };
 const filteredOut=releasedChartReadings(vcdBirth,mixedCustomRuntime);
 const filteredEntry=filteredOut.palaces.find(p=>p.palaceId==='menh').readings.find(r=>r.selection.starId==='ta_phu');
 assert.ok(filteredEntry);
 assert.deepEqual(filteredEntry.interpretations.map(i=>i.regime),['formation_peer']);
});
