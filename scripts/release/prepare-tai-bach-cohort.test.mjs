// Tài Bạch batch 1: source preparation, real engine-cast applicability and the actual public HTTP surface.
// Engineering evidence only; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,TAI_BACH_COHORT,preparePalaceCohort,preparationSummary} from './prepare-p2-palace-cohort.mjs';
import {TAI_BACH_BATCH1_UNIT_IDS,V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {defaultV3Release} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {createApp} from '../../backend/src/app.js';
const dir='docs/engineering/release-preparation/'+TAI_BACH_COHORT;
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const units=JSON.parse(read('docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json'));
const witnesses=JSON.parse(read('docs/knowledge/research/v3-p2-tai-bach-units/witness-inputs.json')).cases;
const artifact=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const records=preparePalaceCohort(ROOT,TAI_BACH_COHORT).records;
const J2=read('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');

test('two own-entry units: verbatim clauses, host/cohost anchors, favourable polarity, registered in order',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),TAI_BACH_BATCH1_UNIT_IDS);
 const expected={'P2:tu_vi:tai_bach:1':[635,'天府同富足終身保守','thien_phu'],'P2:thien_phu:tai_bach:1':[643,'紫微同巨積','tu_vi']};
 for(const r of records){
  const [line,clause,cohost]=expected[r.definition.unitId],u=units.units.find(x=>x.unitId===r.definition.unitId);
  assert.equal(r.definition.clause,clause);assert.ok(J2[line-1].includes(clause));assert.equal(u.locator.line,line);
  assert.deepEqual(r.definition.anchors.cohostStarIds,[cohost]);assert.equal(r.publicContent.palace,'tai_bach');
  assert.equal(r.publicContent.polarity,'favourable');assert.ok(V3_UNIT_IDS.includes(r.definition.unitId));
  for(const k of ['condition','exclusion','conventions','alternatives'])assert.deepEqual(r.definition[k],u[k]);
 }
 for(const r of records)assert.equal(r.definition.exclusion,null);
 // J2:634 / J2:648 pair units are not authored: the J2:648 tail names 忌 (Hóa Kỵ, no D-3 adoption) and the open 耗.
 assert.deepEqual(units.notAuthored.filter(n=>n.clause).map(n=>n.clause),['天相同財帛蓄積','紫微同財氣橫進']);
 assert.ok(J2[647].includes('加羊陀火鈴空劫耗忌，成敗無積聚'));
 assert.equal(preparationSummary(ROOT,TAI_BACH_COHORT).publication,'WITHHELD');
});

test('real canonical executor reproduces every engine-cast witness outcome',()=>{
 const execute=createPublishedP2Executor(ROOT);
 const roles=new Set(witnesses.map(w=>w.role));
 for(const r of ['positive','positive_with_malefic','negative_wrong_cohost','negative_solo_host','vcd'])assert.ok(roles.has(r),r);
for(const w of witnesses.filter(w=>w.unitId)){
  const a=execute(normalizedChartOf(w.input),w.unitId,'COMPUTED');
  assert.ok(a,w.id);assert.equal(a.result,w.expected,w.id);
  if(w.role==='positive')assert.deepEqual(a.conventions,[],w.id);
 }
});

async function post(t){
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((res,rej)=>{server.once('listening',res);server.once('error',rej);});
 t.after(()=>new Promise(res=>server.close(res)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(url,body)=>{const response=await fetch(base+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(response.status,200);
  const text=await response.text();
  // Privacy: no internal ids, digests, reviewer/model data, source revisions, encoded trees or the private name.
  assert.doesNotMatch(text,/PRIVATE_TB_SENTINEL|P2:|P2S:|v3u-|docs\/|reviewer|claude|opus|sourceRevision|contentDigest|reviewedDigest|"op"|天府同|紫微同|天相同/u);
  return JSON.parse(text);};
 return {
  selection:(input,starId)=>call('/api/released-interpretations/v3',{input:{...input,name:'PRIVATE_TB_SENTINEL'},selection:{starId,palaceId:'tai_bach'}}),
  chart:input=>call('/api/released-interpretations/v3/chart',{input})};
}
const releasedOf=id=>artifact.candidates.find(c=>c.candidateId===tokenOf(id));

test('actual public HTTP: positive witness per released unit; negatives and the withheld unit serve nothing',async t=>{
 const api=await post(t);
for(const w of witnesses.filter(w=>w.unitId)){
  const unit=units.units.find(u=>u.unitId===w.unitId),dto=await api.selection(w.input,unit.starId),released=releasedOf(w.unitId);
  const mine=dto.interpretations.filter(i=>i.cohostStarIds.join()===unit.cohostStarId&&i.paragraphs.join()===released?.publicContent?.paragraphs?.join());
  if(w.role.startsWith('positive')&&released?.publication==='released'){
   assert.equal(dto.availability,'released',w.id);assert.equal(mine.length,1,w.id);
   const {applicability,provenance,...content}=mine[0];assert.equal(applicability,'APPLIES');assert.ok(provenance);assert.deepEqual(content,released.publicContent);
  }else assert.equal(mine.length,0,w.id);
 }
});

test('release state: Tử Vi :1 released at the reviewed digest; Thiên Phủ :1 released only at its REVISIONS-9 successor digest',()=>{
 assert.equal(releasedOf('P2:tu_vi:tai_bach:1').publication,'released');
 assert.equal(releasedOf('P2:tu_vi:tai_bach:1').contentDigest,records[0].contentDigest);
 const tp=releasedOf('P2:thien_phu:tai_bach:1');
 assert.equal(tp.publication,'released');
 assert.equal(tp.contentDigest,'348e8c9a1dd7be37aac503b829ad731a4307731d72fc8c05a8c9d63e94080409');
 assert.notEqual(tp.contentDigest,records[1].contentDigest,'the rejected base digest is never served');
 assert.doesNotMatch(tp.publicContent.relationNoticeVi,/bảo thủ|phú túc/u);
});

test('actual chart-readings HTTP: a Tài Bạch chart with no main star (VCD) shows no Tài Bạch unit',async t=>{
 const api=await post(t),vcd=witnesses.find(w=>w.role==='vcd');assert.ok(vcd,'VCD witness');
 const batch=await api.chart(vcd.input),palace=batch.palaces.find(p=>p.palaceId==='tai_bach');
 const ids=new Set(TAI_BACH_BATCH1_UNIT_IDS.map(id=>releasedOf(id)?.publicContent?.paragraphs?.[0]).filter(Boolean));
 assert.ok(!JSON.stringify(palace??{}).split('"').some(s=>ids.has(s)));
 assert.equal(defaultV3Release.releasedCount(),artifact.candidates.filter(c=>c.publication==='released').length);
});
