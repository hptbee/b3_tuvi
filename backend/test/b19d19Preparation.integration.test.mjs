// Real engine witnesses. Source necessary predicates are literal; frozen runtime literals remain the historical baseline; successor expectations follow the resolved prose predicate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createApp} from '../src/app.js';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCell} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {readPreparation,checkPreparation} from '../scripts/checkB19D19Preparation.mjs';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/b19d19-real-casts.json',import.meta.url),'utf8'));
const root=fileURLToPath(new URL('../../',import.meta.url)),w1=loadP2Wave1(root),w2=loadP2Wave2(root,w1);
const id=n=>`M3:menh:thien_dong:${n}`;
const released04a=JSON.parse(fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json',import.meta.url),'utf8')).candidates.find(c=>c.candidateId==='v3u-TTM6bWVuaDp0aGllbl9kb25nOjA0YQ');
test('Hợi/Canh prose and Dậu/Canh context remain distinct; male and female unresolved peers survive',()=>{
 assert.equal(checkPreparation().valid,true);
 for(const f of fixture.cases){
  const c=castLocalChart(f.input),p=c.normalizedChart.palaces.find(p=>p.functionId==='menh');
  assert.equal(c.calendar.certainty,'COMPUTED');assert.equal(p.branchId,f.branchId);assert.equal(c.normalizedChart.lunar.canName,f.birthStem);
  const host=p.stars.some(s=>s.starId==='thien_dong'&&s.list==='major');assert.equal(host,true);
  assert.equal(host&&p.branchId===12&&c.normalizedChart.lunar.canName==='Canh',f.proseNecessaryMatch);
  // Necessary context facts only: NOT Q&A applicability, registration or an interpretation verdict.
  assert.equal(host&&p.branchId===10&&c.normalizedChart.lunar.canName==='Canh',f.qaNecessaryMatch);
  const prepared=prepareV3Chart(c.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(f.input.hour)});assert.equal(prepared.valid,true);
  const cell=evaluateP2CrossWaveCell([w1.registry,w2.registry],prepared.handle,'menh','thien_dong',{calendarCertainty:c.calendar.certainty});
  assert.equal(cell.valid,true);assert.equal(cell.state,'evaluated');
  for(const n of ['04a','04b','13b']){
   const rows=cell.units.filter(u=>u.unitId===id(n));assert.equal(rows.length,1,`${f.id}: keep ${n} once`);
   if(f[`runtime${n}`])assert.equal(rows[0].applicability.result,n==='04a'&&f.proseNecessaryMatch?'APPLIES':f[`runtime${n}`],`${f.id}: ${n}`);
  }
  if(f.id==='hoi_canh_male_peer'){
   const peer=cell.units.find(u=>u.unitId===id('04a')).applicability.peers.find(r=>r.unitId===id('13b'));
   assert.equal(peer.availability,'EVALUATED');assert.equal(peer.result,'UNRESOLVED');assert.equal(peer.peerEffect,'SHOWN_TOGETHER');
   // live=false is relation semantics, not evidence that the favourable source statement is absent.
  }
 }
 const draft=readPreparation();assert.equal(draft.compatibility.retirement,'NOT_APPLIED');
 assert.equal(w2.inventory.filter(u=>u.unitId===id('04a')).length,1);
 const row=w2.inventory.find(u=>u.unitId===id('04a'));assert.equal(row.interpretationAllowed,true);assert.equal(row.encodeStatus,'READY');
 assert.ok(!w2.inventory.some(u=>u.unitId===draft.qaCandidate.candidateId));
});
test('published matching stage uses the same successor and fails closed on uncertain charts; this grants no editorial release',()=>{
 const execute=createPublishedP2Executor(root);
 for(const f of fixture.cases){
  const {normalizedChart,calendar}=castLocalChart(f.input);
  assert.equal(calendar.certainty,'COMPUTED');
  const result=execute(normalizedChart,id('04a'),'COMPUTED');
  assert.equal(result.result,f.proseNecessaryMatch?'APPLIES':'DOES_NOT_APPLY',f.id);
  if(f.id==='hoi_canh_male_peer'){
   const peer=result.peers.find(p=>p.unitId===id('13b'));
   assert.equal(peer.availability,'EVALUATED');assert.equal(peer.result,'UNRESOLVED');assert.equal(peer.peerEffect,'SHOWN_TOGETHER');
  }
  assert.equal(execute(normalizedChart,id('04a'),'UNCERTAIN'),null,f.id);
 }
});
test('real mounted HTTP serves the corrected 04a reading on exactly its Hợi/Canh prose charts, and never copies private peer/source details',async t=>{
 const server=createApp({publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 for(const f of fixture.cases){
  const response=await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3/chart`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input:f.input})});
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const body=await response.json();assert.equal(body.schema,'b3.v3-public-chart-readings/2');
   const td=body.palaces.flatMap(p=>p.readings).filter(r=>r.selection.starId==='thien_dong');
  // M3:menh:thien_dong:04a was held by the V3_PUBLIC_RIGHTS_WORDING gate (#387) until its post-release correction (86241e6e) was
  // re-reviewed and released. It is now served, as its exact released public content, only on the Hợi/Canh prose charts.
  assert.equal(released04a.publication,'released',f.id);
  const served=td.filter(r=>r.availability==='released');
  if(f.proseNecessaryMatch){
   assert.equal(served.length,1,f.id);
   assert.deepEqual(served[0].interpretations,[{...released04a.publicContent,applicability:'APPLIES',provenance:released04a.provenance}],f.id);
  }else{
   assert.equal(served.length,0,f.id);
   assert.ok(!JSON.stringify(body).includes(released04a.publicContent.paragraphs[0]),f.id);
  }
  assert.deepEqual(body.formations,{availability:'withheld',interpretation:null,method:'NONE'});
  assert.doesNotMatch(JSON.stringify(body),/B19D19|M3:menh:thien_dong|若在亥地|不宜六庚|sourceRevision|"input"|"name"/u);
 }
});
