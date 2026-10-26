// Authenticated real server-cast/evaluator transport and client DTO validation, not independent natal evidence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { startLocalPreview } from '../src/knowledge/semantics/interpretationV3/preview/transport.js';
import { castLocalChart,chartDigest,LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { adaptPalacePreview } from '../../frontend/src/tuvi/v3PalacePreview.js';
import { adaptV3Preview } from '../../frontend/src/tuvi/v3Preview.js';
import { V3_PREVIEW_HOST_IDS } from '../../frontend/src/tuvi/v3PreviewHostIds.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const input={day:10,month:3,year:1993,hour:12,gender:1},chart=castLocalChart(input).normalizedChart;
test('all12 actual authenticated palace DTOs; strict mapper rejects contamination, alterations, stale selection and scores',async()=>{
 const service=await startLocalPreview(root);const post=(r,headers={})=>fetch(service.url,{method:'POST',headers:{authorization:`Bearer ${service.token}`,'content-type':'application/json',...headers},body:JSON.stringify(r)});
 try{
  let count=0;const revisions=new Set();
  for(const palace of chart.palaces){
   const selection={kind:'palace',chartId:'ref001-palace',palaceId:palace.functionId},request={selection,input,chartDigest:chartDigest(chart),profile:LOCAL_PROFILE};
   const response=await post(request);assert.equal(response.status,200,palace.functionId);assert.equal(response.headers.get('cache-control'),'no-store');
   const dto=await response.json();assert.equal(adaptPalacePreview(dto,selection).state,'ready',palace.functionId);count+=dto.dossier.unitIds.length;revisions.add(dto.calculationRevision);
   assert.equal(adaptPalacePreview(dto,{...selection,chartId:'another-chart'}).state,'invalid_response');
   for(const mutate of [d=>{d.method='SCORE';},d=>{const f=Object.values(d.formations)[0];if(f)f.rights='CLEARED';else d.method='SCORE';},d=>{d.score=5;},d=>{d.dossier.facts.prediction='FAKE';},d=>{d.chartRef.schoolId='FAKE';},d=>{d.dossier.name={text:'bad'};},
       d=>{if(d.dossier.unitIds.length)d.units[d.dossier.unitIds[0]].applicability.score=99;else d.method='SCORE';},
       d=>{if(d.dossier.unitIds.length)d.units[d.dossier.unitIds[0]].source.evidence.score=99;else d.method='SCORE';},d=>{d.dossier.vcd.borrowedUnitIds=['invented'];},d=>{d.dossier.sections.push({kind:'invented',citedUnits:[]});},
       d=>{if(d.dossier.unitIds.length){d.units[d.dossier.unitIds[0]].applicability.result='FAKE';}else d.publication='RELEASED';},
       d=>{if(d.dossier.unitIds.length)d.units[d.dossier.unitIds[0]].status.sourceAuthentication='CLEARED';else d.publication='RELEASED';},
       d=>{if(d.dossier.unitIds.length)d.units[d.dossier.unitIds[0]].statement.clause={bad:'object'};else d.publication='RELEASED';}]){
    const bad=structuredClone(dto);mutate(bad);assert.equal(adaptPalacePreview(bad,selection).state,'invalid_response');
   }
  }
  assert.equal(count,119);assert.equal(revisions.size,12,'each server recast has isolated calculation identity');
  const request={selection:{kind:'palace',chartId:'ref001-palace',palaceId:'menh'},input,chartDigest:chartDigest(chart),profile:LOCAL_PROFILE};
  for(const mutate of [r=>{r.selection.starId='tu_vi';},r=>{r.selection.kind='unknown';},r=>{r.selection.palaceId='unknown';},r=>{r.profile.brightnessProfile='invented';},r=>{r.chartDigest='0'.repeat(64);},r=>{r.boxes=[];}]){
   const bad=structuredClone(request);mutate(bad);assert.equal((await post(bad)).status,400);
  }
  assert.equal((await post(request,{authorization:''})).status,403);
  assert.equal((await post(request,{origin:'https://evil.test'})).status,403);
  const supporting={...request,selection:{chartId:'ref001-palace',starId:'thien_viet',palaceId:'tai_bach'}};
  const response=await post(supporting);assert.equal(response.status,200);assert.equal(adaptV3Preview(await response.json(),supporting.selection).state,'ready');
  const packet=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',import.meta.url)));
  assert.deepEqual([...V3_PREVIEW_HOST_IDS].sort(),[...new Set(packet.units.map(u=>u.starId).filter(Boolean))].sort());
 }finally{await service.close();}
});
