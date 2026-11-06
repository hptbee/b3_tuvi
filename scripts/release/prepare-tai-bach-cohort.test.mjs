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

test('four own-entry units: verbatim clauses, host/cohost anchors, favourable polarity, registered in order',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),TAI_BACH_BATCH1_UNIT_IDS);
 const expected={'P2:tu_vi:tai_bach:1':[635,'天府同富足終身保守','thien_phu'],'P2:thien_phu:tai_bach:1':[643,'紫微同巨積','tu_vi'],
  'P2:tu_vi:tai_bach:2':[634,'天相同財帛蓄積','thien_tuong'],'P2:thien_tuong:tai_bach:1':[648,'紫微同財氣橫進','tu_vi']};
 for(const r of records){
  const [line,clause,cohost]=expected[r.definition.unitId],u=units.units.find(x=>x.unitId===r.definition.unitId);
  assert.equal(r.definition.clause,clause);assert.ok(J2[line-1].includes(clause));assert.equal(u.locator.line,line);
  assert.deepEqual(r.definition.anchors.cohostStarIds,[cohost]);assert.equal(r.publicContent.palace,'tai_bach');
  assert.equal(r.publicContent.polarity,'favourable');assert.ok(V3_UNIT_IDS.includes(r.definition.unitId));
  for(const k of ['condition','exclusion','conventions','alternatives'])assert.deepEqual(r.definition[k],u[k]);
 }
 // Units 1-2 state no exclusion; units 3-4 carry the J2:648 tail fail-closed (named malefics, Hóa Kỵ, UNRESOLVED 耗 arm).
 for(const id of TAI_BACH_BATCH1_UNIT_IDS.slice(0,2))assert.equal(records.find(r=>r.definition.unitId===id).definition.exclusion,null);
 for(const id of TAI_BACH_BATCH1_UNIT_IDS.slice(2)){
  const ex=JSON.stringify(records.find(r=>r.definition.unitId===id).definition.exclusion);
  for(const s of ['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep','hoa_ky','dai_hao','tieu_hao','pha_quan','"unresolved"'])assert.ok(ex.includes(s),id+' '+s);
 }
 assert.ok(J2[647].includes('加羊陀火鈴空劫耗忌，成敗無積聚'));
 assert.equal(preparationSummary(ROOT,TAI_BACH_COHORT).publication,'WITHHELD');
});

test('real canonical executor reproduces every engine-cast witness outcome',()=>{
 const execute=createPublishedP2Executor(ROOT);
 const roles=new Set(witnesses.map(w=>w.role));
 for(const r of ['positive','negative_wrong_cohost','negative_solo_host','excluded_tail'])assert.ok(roles.has(r),r);
 for(const w of witnesses){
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

test('actual public HTTP: positive witness per released unit; negatives, excluded tail and convention cases serve nothing',async t=>{
 const api=await post(t);
 for(const w of witnesses){
  const unit=units.units.find(u=>u.unitId===w.unitId),dto=await api.selection(w.input,unit.starId),released=releasedOf(w.unitId);
  const mine=dto.interpretations.filter(i=>i.cohostStarIds.join()===unit.cohostStarId&&i.paragraphs.join()===released?.publicContent?.paragraphs?.join());
  if(w.role==='positive'&&released?.publication==='released'){
   assert.equal(dto.availability,'released',w.id);assert.equal(mine.length,1,w.id);
   const {applicability,provenance,...content}=mine[0];assert.equal(applicability,'APPLIES');assert.ok(provenance);assert.deepEqual(content,released.publicContent);
  }else assert.equal(mine.length,0,w.id);
 }
});

test('actual chart-readings HTTP: a Tài Bạch chart with no main star (VCD) shows no Tài Bạch unit',async t=>{
 const api=await post(t),vcd=witnesses.find(w=>w.role==='vcd');assert.ok(vcd,'VCD witness');
 const batch=await api.chart(vcd.input),palace=batch.palaces.find(p=>p.palaceId==='tai_bach');
 const ids=new Set(TAI_BACH_BATCH1_UNIT_IDS.map(id=>releasedOf(id)?.publicContent?.paragraphs?.[0]).filter(Boolean));
 assert.ok(!JSON.stringify(palace??{}).split('"').some(s=>ids.has(s)));
 assert.equal(defaultV3Release.releasedCount(),artifact.candidates.filter(c=>c.publication==='released').length);
});
