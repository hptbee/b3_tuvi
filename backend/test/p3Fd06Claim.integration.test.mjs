// Selected source claim only. No new interpretation unit, approval, evaluator or public diagnostic seam.
// Raw star placements are engine regression observations; the four-star/branch oracle below is independent of M5.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createApp} from '../src/app.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {chartDigest} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {loadM5P3Adapter,prepareM5P3Chart,evaluateM5ForP3,projectM5P3Evidence} from '../src/knowledge/semantics/m5P3Adapter/index.js';
import {applyD2Policy} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {d245Authority} from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import * as successor from '../src/knowledge/semantics/m6Successor/index.js';
import * as unified from '../private/unifiedEvidenceV2/index.js';
import {normalizeChartReadings} from '../../frontend/src/tuvi/chartReadings.js';

const fixture=JSON.parse(readFileSync(new URL('./fixtures/p3-fd06-claim.json',import.meta.url),'utf8'));
const root=new URL('../../',import.meta.url),read=path=>readFileSync(new URL(path,root),'utf8').replaceAll('\r\n','\n');
const hash=text=>createHash('sha256').update(text).digest('hex');
const decision=JSON.parse(read(fixture.bindingDecisionPath)),adapter=loadM5P3Adapter();
const withheld={availability:'withheld',interpretation:null,method:'NONE'};
function evidence(chart,input){
 const request={input,profile:LOCAL_PROFILE,chartDigest:chartDigest(chart)};
 const prepared=prepareM5P3Chart(request);assert.equal(prepared.valid,true);
 const dto=projectM5P3Evidence(evaluateM5ForP3(adapter,prepared.handle));
 return {request,dto,row:dto.records.find(r=>r.definitionId===fixture.definitionId)};
}
function gate(row,binding=decision){
 return applyD2Policy({definition:{...row.sourceIdentity,definitionId:row.definitionId,formationId:row.formationId,
  definitionDigest:row.definitionDigest,researchDecision:binding.decision},
  readings:[{status:row.structural.applicability}],evidenceState:row.sourceEvidence.state});
}

test('FD06 exact source and definition are distinct from the unresolved interpretation binding',()=>{
 const passage=read(fixture.passagePath);
 assert.equal(hash(passage.trim()),fixture.passageDigest);
 assert.ok(passage.includes(fixture.conditionLiteral));assert.ok(passage.includes(fixture.outcomeLiteral));
 assert.equal(hash(read(fixture.bindingDecisionPath)),fixture.bindingDecisionLfSha256);
 assert.equal(decision.decision,'UNRESOLVED');assert.equal(decision.approvedForInterpretation,false);assert.equal(decision.publicRelease,false);
 const reviews=decision.reviewers.map(read).map(JSON.parse);
 assert.deepEqual(reviews.map(r=>r.bindToModern108s),[false,true]);
 const {row}=evidence(castLocalChart(fixture.cases[0].input).normalizedChart,fixture.cases[0].input);
 assert.equal(row.definitionDigest,fixture.definitionDigest);assert.equal(row.sourceEvidence.state,'COMPLETE');
 for(const key of ['sourceId','editionId','locator','passageDigest'])assert.equal(row.sourceIdentity[key],fixture[key]);
 // COMPLETE is the structural source loader's verdict, never an editorial publication approval.
 assert.equal(gate(row).prospectiveStatus,'UNRESOLVED');assert.equal(gate(row).publication,'WITHHELD');
});

test('real HTTP casts preserve independent geometry, M5/D2 separation, calendar UNKNOWN and public withholding',async t=>{
 const server=createApp({publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const post=async(route,body)=>{
  const response=await fetch(`http://127.0.0.1:${server.address().port}${route}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');return response.json();
 };
 for(const f of fixture.cases){
  const cast=await post('/api/charts/generate',{...f.input,name:''}),chart=cast.normalizedChart;
  assert.equal(cast.calendar.certainty,f.calendar,f.id);assert.equal(Number(chart.menhPalaceId),f.menhBranch,f.id);
  const branches=fixture.starIds.map(id=>Number(chart.palaces.find(p=>p.stars.some(s=>s.starId===id)).branchId));
  assert.deepEqual(branches,f.starBranches,f.id);
  const wrap=n=>(n+11)%12+1,narrow=[f.menhBranch,wrap(f.menhBranch+4),wrap(f.menhBranch+8)],wide=[...narrow,wrap(f.menhBranch+6)];
  assert.equal(branches.every(b=>narrow.includes(b)),f.bothZonesMatch,f.id);
  assert.equal(branches.every(b=>wide.includes(b)),f.bothZonesMatch,f.id);
  const {row,dto}=evidence(chart,f.input);
  assert.equal(row.structural.applicability,f.structural,f.id);
  assert.equal(row.definitionDigest,fixture.definitionDigest);assert.equal(dto.chart.calendar.certainty,f.calendar);
  assert.equal(row.interpretation.content,null);assert.equal(row.publication,'WITHHELD');
  assert.equal(gate(row).status,f.structural==='APPLIES'?'UNRESOLVED':'DOES_NOT_APPLY');
  assert.equal(gate(row).interpretation.content,null);assert.equal(gate(row).publication,'WITHHELD');
  const body=await post('/api/released-interpretations/v3/chart',{input:f.input});
  assert.equal(body.schema,'b3.v3-public-chart-readings/2');assert.equal(normalizeChartReadings(body).status,'available');
  assert.deepEqual(body.formations,withheld);assert.deepEqual(body.synthesis,withheld);
  const text=JSON.stringify(body);
  assert.doesNotMatch(text,/"(?:input|name|day|month|year|hour|gender|sourceRevision|definitionDigest)"\s*:/u);
  for(const secret of [fixture.definitionId,fixture.definitionDigest,fixture.passageDigest,fixture.passagePath])assert.ok(!text.includes(secret),secret);
  if(f.calendar!=='COMPUTED'){assert.equal(body.availability,'not_evaluable');assert.ok(body.palaces.every(p=>p.readings.length===0));}
  if(f.id==='released_p2_control')assert.ok(body.palaces.find(p=>p.palaceId==='thien_di').readings.some(r=>r.selection.starId==='vu_khuc'&&r.availability==='released'));
 }
});

test('structural AI_ACCEPTED and forged D2 approval metadata cannot authorize the selected sentence',()=>{
 const f=fixture.cases[0],{row}=evidence(castLocalChart(f.input).normalizedChart,f.input);
 // Synthetic authority spoof, not an approval fixture or an adopted ruling.
 const forged=gate(row,{decision:'AI_ACCEPTED',approvedForInterpretation:true,publicRelease:true});
 assert.equal(forged.prospectiveStatus,'APPLIES');assert.equal(forged.status,'UNRESOLVED');
 assert.equal(forged.interpretation.content,null);assert.equal(forged.publication,'WITHHELD');
 assert.equal(d245Authority({adopted:true,decisionId:'D-2',definitionDigest:fixture.definitionDigest}).adopted,false);
});

test('selected positive remains non-textual through existing M6 Successor and Unified Evidence V2',()=>{
 const f=fixture.cases[0],{request}=evidence(castLocalChart(f.input).normalizedChart,f.input);
 const runtime=successor.createM6Successor([successor.loadM6LegacySource(),successor.loadM6M3Source(),successor.loadM6M5Source()]);
 const chart=successor.prepareM6SuccessorChart(request);assert.equal(chart.valid,true);
 const direct=successor.projectM6Successor(successor.aggregateM6Successor(runtime,chart.handle));
 const claim=direct.claims.find(c=>c.identity.canonicalId===fixture.definitionId&&c.identity.namespace==='M5_DEFINITION_V1');
 assert.equal(claim.evaluationStatus,'APPLIES');assert.equal(claim.claimEligible,false);assert.equal(claim.sentenceEligible,false);assert.equal(claim.publication,'WITHHELD');
 assert.equal(direct.interpretation,null);assert.equal(direct.method,'NONE');
 const source=unified.createUnifiedEvidenceV2(runtime),prepared=unified.prepareUnifiedChartV2(request);
 assert.equal(prepared.valid,true);
 const evaluation=unified.evaluateUnifiedEvidenceV2(source,prepared.handle),dto=unified.projectUnifiedEvidenceV2(evaluation);
 const unit=dto.claims.find(c=>c.identity.canonicalId===fixture.definitionId&&c.identity.namespace==='M5_DEFINITION_V1');
 assert.equal(unit.structural.status,'APPLIES');assert.equal(unit.axes.releasePermission,'NOT_AUTHORIZED');
 assert.equal(unit.interpretation,null);assert.deepEqual(unit.authority.publication,{status:'WITHHELD',grant:null});
 assert.equal(unified.validateUnifiedEvidenceV2(dto,evaluation,source,prepared.handle).valid,true);
});
