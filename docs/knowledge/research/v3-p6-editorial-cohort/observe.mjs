// Explicit post-checkpoint engine observation; never writes authored expectations.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inputs,validate,sha,IDS} from './validate.mjs';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const HERE=fileURLToPath(new URL('.',import.meta.url));
const BASE='6ae2d02cc9f2e12fbbec48eb838e7577782a49bc', CHECKPOINT='8b7a19fa10afff6089597f30956dd5dfb38471c7';
const git=(...args)=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8'}).trim();
export function checkReceipt(o,w=inputs().witnesses){
 assert.equal(o.class,'ENGINE_CAST'); assert.equal(o.baseline,BASE); assert.equal(o.sourceCheckpoint,CHECKPOINT);
 assert.equal(o.calendarConvention,w.calendarConvention); assert.equal(o.sourceProfile,'ziwei-quanshu-iztro-transcription'); assert.equal(o.engineVersion,'b3-normalized-natal-v1');
 assert.equal(o.publication,'INTERNAL_ONLY_WITHHELD'); assert.equal(o.registeredReviewCompleted,false);
 assert.deepEqual(o.charts.map(x=>x.id),w.inputs.map(x=>x.id));
 for(const [i,c] of o.charts.entries()){
  const x=w.inputs[i]; assert.equal(c.solar,x.solar); assert.equal(c.hour,x.civilHour); assert.deepEqual(c.lunar,x.lunar); assert.equal(c.school,'vn-tam-hop-default'); assert.match(c.chartSha256,/^[a-f0-9]{64}$/);
  assert.deepEqual(c.expectedFacts,x.expectedFacts); assert.deepEqual(c.observedFacts,x.expectedFacts);
 }
 assert.deepEqual(o.results.map(x=>x.unitId),IDS);
 for(const [i,r] of o.results.entries()){
  const c=w.candidateExpectations[i]; assert.equal(r.positive.inputId,c.positiveInputId); assert.equal(r.negative.inputId,c.negativeInputId);
  assert.equal(r.disposition,'EXECUTABLE'); assert.ok(['APPLIES','APPLIES_UNDER_CONVENTION'].includes(r.positive.actual)); assert.equal(r.negative.actual,'DOES_NOT_APPLY');
 }
 return true;
}
export async function capture(){
 validate(); assert.equal(git('merge-base','--is-ancestor',CHECKPOINT,'HEAD'),'');
 assert.equal(git('diff','--name-only',BASE,'--','backend/src','docs/knowledge/research/v3-p2-ref001-star-specs','docs/knowledge/research/v3-p3-source-fixture-verification'),'');
 const [{loadP2ExecutionCorpus},{castChart},{prepareP2Chart},{evaluateV3Batch},{convertB3}]=await Promise.all([
  import('../../../../backend/src/knowledge/semantics/interpretationV3/p2Corpus.js'),import('../v3-p2-ref001-star-specs/tools/verify-lib.mjs'),import('../../../../backend/src/knowledge/semantics/interpretationV3/p2Report.js'),import('../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js'),import('../../../../backend/src/calendar/b3Calendar.js')]);
 const w=inputs().witnesses, corpus=loadP2ExecutionCorpus(ROOT),charts=[],resultsByChart=new Map();
 for(const x of w.inputs){
  const [year,month,day]=x.solar.split('-').map(Number), birth={day,month,year,hour:x.civilHour,gender:1};
  const l=convertB3(birth).lunar; const lunar={year:l.lunarYear,month:l.lunarMonth,day:l.lunarDay,leap:l.isLeapMonth};
  const chart=castChart(birth), prepared=prepareP2Chart(chart); assert.equal(prepared.valid,true); const batch=evaluateV3Batch(corpus.entries.map(e=>e.handle),prepared.handle); assert.equal(batch.valid,true);
  const expectedFacts=x.expectedFacts, observedFacts={};
  for(const key of ['menh','than']) observedFacts[key]=chart.palaces.find(p=>p[key==='menh'?'isMenh':'isThan']).branchId-1;
  // Cục is checked through the chart's own declared field below.
  observedFacts.cuc=chart.cuc?.number ?? chart.cuc;
  observedFacts.palaces=Object.fromEntries(Object.keys(expectedFacts.palaces).map(k=>[k,chart.palaces.find(p=>p.functionId===k).branchId-1]));
  observedFacts.main=Object.fromEntries(Object.keys(expectedFacts.main).map(k=>[k,chart.palaces.find(p=>p.stars.some(s=>s.starId===k&&s.category==='chinh_tinh')).branchId-1]));
  charts.push({id:x.id,solar:x.solar,hour:x.civilHour,lunar,school:chart.schoolId,chartSha256:sha(JSON.stringify(chart)),expectedFacts,observedFacts}); resultsByChart.set(x.id,new Map(batch.results.map(r=>[r.unitId,r.result])));
 }
 const results=w.candidateExpectations.map(c=>({unitId:c.unitId,disposition:corpus.authored.find(x=>x.id===c.unitId).disposition,positive:{inputId:c.positiveInputId,actual:resultsByChart.get(c.positiveInputId).get(c.unitId)},negative:{inputId:c.negativeInputId,actual:resultsByChart.get(c.negativeInputId).get(c.unitId)}}));
 const o={schema:'b3.sprint-s-engine-observation/1',class:'ENGINE_CAST',baseline:BASE,sourceCheckpoint:git('rev-parse',CHECKPOINT),calendarConvention:w.calendarConvention,sourceProfile:'ziwei-quanshu-iztro-transcription',engineVersion:'b3-normalized-natal-v1',publication:'INTERNAL_ONLY_WITHHELD',registeredReviewCompleted:false,charts,results};
 checkReceipt(o,w); return o;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {const o=await capture();writeFileSync(resolve(HERE,'engine-observed.json'),JSON.stringify(o,null,2)+'\n');console.log(JSON.stringify(o.results));}
