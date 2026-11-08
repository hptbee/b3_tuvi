// Nô Bộc batch 2 (Thất Sát solo opening, J2:725): source preparation, real engine-cast applicability through the canonical
// executor, the actual public HTTP surface and privacy. Engineering evidence only; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,preparePalaceCohort} from './prepare-p2-palace-cohort.mjs';
import {NO_BOC_BATCH2_UNIT_IDS,V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {createApp} from '../../backend/src/app.js';
import {derivePreparedPalaceCohort} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
const COHORT='no-boc-batch2-cohort',PACKET='docs/knowledge/research/v3-p2-no-boc-units-2/';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const units=JSON.parse(read(PACKET+'no-boc-units-2.json'));
const witnesses=JSON.parse(read(PACKET+'witness-inputs.json')).cases;
const artifact=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const records=preparePalaceCohort(ROOT,COHORT).records;
const J2=read('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
const releasedOf=id=>artifact.candidates.find(c=>c.candidateId===tokenOf(id));

test('preparation: one registered unit, verbatim clause, solo anchors, the six-malefic exclusion and the J2:728-731 arms kept',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),[...NO_BOC_BATCH2_UNIT_IDS]);
 for(const id of NO_BOC_BATCH2_UNIT_IDS)assert.ok(V3_UNIT_IDS.includes(id));
 for(const r of records){const u=units.units.find(x=>x.unitId===r.definition.unitId);
  assert.equal(J2[u.locator.line-1].split(u.clause).length,2,u.unitId);
  assert.deepEqual(r.definition.anchors.cohostStarIds,u.cohostStarId?[u.cohostStarId]:[]);
  const ex=JSON.stringify(u.exclusion);for(const s of ['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep','loc_ton','van_khuc','ta_phu','huu_bat'])assert.ok(ex.includes(`"${s}"`),u.unitId+' '+s);
 }
 assert.match(records[0].publicContent.paragraphs[0],/đa đạo gia tài/);
});

test('every role is covered and the canonical executor reproduces each engine-cast outcome',()=>{
 const execute=createPublishedP2Executor(ROOT);
 for(const id of NO_BOC_BATCH2_UNIT_IDS)for(const role of ['positive','excluded_malefic','opposite_only_malefic','wrong_host','wrong_cohost','supporting_arm'])
  assert.ok(witnesses.some(w=>w.unitId===id&&w.role===role),id+' '+role);
 assert.ok(witnesses.some(w=>w.unitId==='P2:that_sat:no_boc:1'&&w.role==='open_cohost_tu_vi'&&w.expected==='UNRESOLVED'));
 for(const w of witnesses.filter(w=>w.unitId)){
  const a=execute(normalizedChartOf(w.input),w.unitId,'COMPUTED');
  assert.ok(a,w.id);assert.equal(a.result,w.expected,w.id);
  if(w.role==='positive')assert.deepEqual(a.conventions,[],w.id);
 }
});

test('release state: the revised successor RELEASED at its reviewed digest',()=>{
 // The cohort record is the base (rejected) digest; REVISIONS-13 revision 1 is the released, reviewed successor.
 assert.equal(records[0].contentDigest,'2cc4f7719d5287f5453bcdb7359ba67f82d468f34919fe21e968de82d765f813');
 const c=releasedOf(records[0].definition.unitId);assert.equal(c.publication,'released');assert.equal(c.contentDigest,'bfe98744736bd32014f92c94cf0ff1188029a916affa398b6e82ccf52865d104');
});

async function api(t){
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((res,rej)=>{server.once('listening',res);server.once('error',rej);});
 t.after(()=>new Promise(res=>server.close(res)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(url,body)=>{const response=await fetch(base+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(response.status,200);
  const text=await response.text();
  assert.doesNotMatch(text,/PRIVATE_NB_SENTINEL|P2:|P2S:|v3u-|docs\/|reviewer|claude|opus|sourceRevision|contentDigest|reviewedDigest|"op"|七殺欺主|剛強之仆|多盜家財/u);
  return JSON.parse(text);};
 return {selection:(input,starId)=>call('/api/released-interpretations/v3',{input:{...input,name:'PRIVATE_NB_SENTINEL'},selection:{starId,palaceId:'no_boc'}}),
  chart:input=>call('/api/released-interpretations/v3/chart',{input})};
}

test('actual public HTTP: only positive witnesses serve the exact released content; every other role serves nothing',async t=>{
 const http=await api(t);
 for(const w of witnesses.filter(w=>w.unitId)){
  const u=units.units.find(x=>x.unitId===w.unitId),released=releasedOf(w.unitId),dto=await http.selection(w.input,u.starId);
  const mine=dto.interpretations.filter(i=>i.paragraphs.join()===released.publicContent.paragraphs.join());
  if(w.role==='positive'){assert.equal(dto.availability,'released',w.id);assert.equal(mine.length,1,w.id);
   const {applicability,provenance,...content}=mine[0];assert.equal(applicability,'APPLIES');assert.ok(provenance);assert.deepEqual(content,released.publicContent);}
  else assert.equal(mine.length,0,w.id);
 }
 const vcd=witnesses.find(w=>w.role==='vcd'),batch=await http.chart(vcd.input),palace=batch.palaces.find(p=>p.palaceId==='no_boc');
 const paras=new Set(records.map(r=>r.publicContent.paragraphs[0]));
 assert.ok(!JSON.stringify(palace??{}).split('"').some(s=>paras.has(s)));
});
