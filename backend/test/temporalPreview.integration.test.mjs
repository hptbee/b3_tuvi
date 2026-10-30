import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { startLocalPreview } from '../src/knowledge/semantics/interpretationV3/preview/transport.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { temporalPreviewProfiles } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),input={day:10,month:3,year:1993,hour:12,gender:1};
const chart=castLocalChart(input).normalizedChart;
const request=(p,view)=>({input,chartDigest:chartDigest(chart),profile:{...LOCAL_PROFILE},selection:{kind:'temporal',chartId:'committed-Ref001',requestId:'period-1',period:{
 schemaVersion:'b3.temporal-context-request/1',periodKind:p.periodKind,calculationProfileId:p.calculationProfileId,sourceProfileId:p.sourceProfileId,
 view:{timezone:'Asia/Ho_Chi_Minh',...view},conventions:{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'}}}});
test('existing authenticated worker serves real calculation-only temporal contexts, rejects bypasses and preserves old protocols',{timeout:90000},async()=>{
 const service=await startLocalPreview(root);
 const send=(body,extra={})=>fetch(service.url,{method:'POST',headers:{authorization:`Bearer ${service.token}`,'content-type':'application/json',...extra},body:JSON.stringify(body)});
 try{
  const profiles=temporalPreviewProfiles(),expected=[7,8,7,4],ids=[];
  for(const [i,p]of profiles.entries()){
   const r=request(p,p.periodKind==='luu_thai_tue'?{date:{year:2024,month:2,day:10}}:{nominalAge:13}),response=await send(r);assert.equal(response.status,200);
   assert.equal(response.headers.get('cache-control'),'no-store');const dto=await response.json();assert.deepEqual(dto.selection,r.selection);assert.equal(dto.context.physicalBranch.index,expected[i]);
   assert.equal(dto.context.publicRelease,'WITHHELD');assert.equal(dto.context.interpretation,null);assert.equal(dto.context.method,'NONE');assert.equal(dto.context.natal.revision,r.chartDigest);ids.push(dto.context.contextId);
  }
  assert.equal(new Set(ids).size,4);
  for(const [day,index]of [[9,3],[10,4]]){const response=await send(request(profiles[3],{date:{year:2024,month:2,day}}));assert.equal((await response.json()).context.physicalBranch.index,index);}
  for(const alter of [r=>r.chartDigest='0'.repeat(64),r=>r.profile.schoolId='other',r=>r.selection.period.sourceProfileId='P7-C-T1-MENH',r=>r.selection.period.periodKind='annual_star',r=>r.selection.context={interpretation:'INJECTED'}]){
   const r=request(profiles[0],{nominalAge:13});alter(r);const response=await send(r);assert.equal(response.status,400);assert.deepEqual(await response.json(),{error:'LOCAL_PREVIEW_UNAVAILABLE'});
  }
  for(const headers of [{authorization:'Bearer wrong'},{origin:'http://127.0.0.1'}]){const response=await send(request(profiles[0],{nominalAge:13}),headers);assert.equal(response.status,403);}
  assert.equal((await fetch(service.url,{headers:{authorization:`Bearer ${service.token}`}})).status,400);
  const old=await send({input,chartDigest:chartDigest(chart),profile:LOCAL_PROFILE,selection:{chartId:'old-star',starId:'thien_phu',palaceId:'menh'}});
  assert.equal(old.status,200);assert.equal((await old.json()).schemaVersion,'v3-preview/1');
 }finally{await service.close();}
});

test('readiness diagnostics require local authorization and never return clause meaning or birth data',{timeout:90000},async()=>{
 const service=await startLocalPreview(root);
 const send=(body,headers={})=>fetch(service.url,{method:'POST',headers:{authorization:`Bearer ${service.token}`,'content-type':'application/json',...headers},body:JSON.stringify(body)});
 try {
  const body=request(temporalPreviewProfiles()[3],{date:{year:2024,month:7,day:1}});
  body.selection.kind='temporal-readiness'; body.selection.candidateId='P7-T01';
  const response=await send(body); assert.equal(response.status,200); const result=await response.json();
  assert.equal(result.calculationReadiness,'READY'); assert.equal(result.executionReadiness,'DENIED'); assert.equal(result.interpretation,null);
  assert.ok(!JSON.stringify(result).includes('1993')); assert.ok(!JSON.stringify(result).includes('operands'));
  body.selection.period.view={timezone:'Asia/Ho_Chi_Minh',yearBranch:'Tí'};
  const missing=await send(body); assert.equal(missing.status,200); const blocked=await missing.json();
  assert.equal(blocked.calculationReadiness,'BLOCKED'); assert.equal(blocked.executionReadiness,'DENIED');
  assert.equal(blocked.interpretation,null); assert.equal(blocked.publicRelease,'WITHHELD'); assert.equal(blocked.method,'NONE');
  body.selection.period.view={timezone:'Asia/Ho_Chi_Minh',date:{year:2024,month:7,day:1}};
  body.selection.candidateId='P7-T05'; const annual=await (await send(body)).json(); assert.equal(annual.calculationReadiness,'BLOCKED');
  assert.equal((await send(body,{authorization:'Bearer wrong'})).status,403);
  assert.equal((await send(body,{origin:'http://127.0.0.1'})).status,403);
  body.selection.annualStar={originLayer:'ANNUAL'}; assert.equal((await send(body)).status,400);
  delete body.selection.annualStar;body.selection.selectedBranch=2;
  Object.assign(body.selection.period,{periodKind:'annual_star',sourceProfileId:'tan-bien-annual-ma-working-edition-v1',calculationProfileId:'P7-C-T1-ANNUAL'});
  const proposed=await send(body);assert.equal(proposed.status,200);const p=await proposed.json();
  assert.equal(p.calculationReadiness,'BLOCKED');assert.equal(p.proposedAnnual.instance.physicalBranch,2);assert.equal(p.proposedAnnual.instance.functionId,'no_boc');
  assert.equal(p.executionReadiness,'DENIED');assert.equal(p.interpretation,null);assert.equal(p.publicRelease,'WITHHELD');assert.equal(p.method,'NONE');
  assert.equal((await send(body,{authorization:'Bearer wrong'})).status,403);
  body.selection.kind='temporal';delete body.selection.candidateId;delete body.selection.selectedBranch;assert.equal((await send(body)).status,400);
 } finally { await service.close(); }
});
