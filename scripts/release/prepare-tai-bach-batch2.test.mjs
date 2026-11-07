// Tài Bạch batch 2 (solo openings): source preparation, real engine-cast applicability through the canonical executor, the actual
// public HTTP surface and privacy. Engineering evidence only; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,preparePalaceCohort} from './prepare-p2-palace-cohort.mjs';
import {TAI_BACH_BATCH2_UNIT_IDS,V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {createApp} from '../../backend/src/app.js';
import {derivePreparedPalaceCohort} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
const COHORT='tai-bach-batch2-cohort',PACKET='docs/knowledge/research/v3-p2-tai-bach-units-2/';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const units=JSON.parse(read(PACKET+'tai-bach-units-2.json'));
const witnesses=JSON.parse(read(PACKET+'witness-inputs.json')).cases;
const artifact=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const records=preparePalaceCohort(ROOT,COHORT).records;
const J2=read('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
const releasedOf=id=>artifact.candidates.find(c=>c.candidateId===tokenOf(id));
const ledger=JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));

test('preparation: four registered solo openings, verbatim clauses, no co-host anchor, full exclusion kept',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),[...TAI_BACH_BATCH2_UNIT_IDS]);
 for(const id of TAI_BACH_BATCH2_UNIT_IDS)assert.ok(V3_UNIT_IDS.includes(id));
 for(const r of records){const u=units.units.find(x=>x.unitId===r.definition.unitId);
  assert.equal(J2[u.locator.line-1].split(u.clause).length,2,u.unitId);
  assert.deepEqual(r.definition.anchors,{hostStarId:u.starId,functionPalaceId:'tai_bach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'});
  assert.equal(r.publicContent.cohostStarIds.length,0);
  const ex=JSON.stringify(u.exclusion);for(const s of ['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep','van_xuong','van_khuc','ta_phu','huu_bat','loc_ton'])assert.ok(ex.includes(s),u.unitId+' '+s);
 }
 // The adverse limb of the Cự Môn opening is never dropped from the served text.
 assert.match(releasedOf('P2:cu_mon:tai_bach:1').publicContent.paragraphs[0],/khí cao chi nhân hoạnh phá/);
});

test('the solo branch cannot leak: pair-shaped anchors in the solo cohort and solo anchors in a pair cohort are refused',()=>{
 const raw=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
 const swap=(cohortFile,fn)=>p=>p===cohortFile?JSON.stringify(fn(JSON.parse(raw(p)))):raw(p);
 const solo='docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json';
 assert.throws(()=>derivePreparedPalaceCohort(swap(solo,c=>{c.candidates[0].anchors={...c.candidates[0].anchors,cohostStarIds:['thien_phu'],cohostMode:'ALL_OF'};return c;}),COHORT),/EDITORIAL_OR_ANCHOR/);
 const pair='docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json';
 assert.throws(()=>derivePreparedPalaceCohort(swap(pair,c=>{c.candidates[0].anchors={...c.candidates[0].anchors,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'};return c;}),'tai-bach-batch1-cohort'),/EDITORIAL_OR_ANCHOR/);
});

test('every role is covered and the canonical executor reproduces each engine-cast outcome',()=>{
 const execute=createPublishedP2Executor(ROOT);
 for(const id of TAI_BACH_BATCH2_UNIT_IDS)for(const role of ['positive','excluded_malefic','opposite_only_malefic','supporting_arm','wrong_host','wrong_cohost'])
  assert.ok(witnesses.some(w=>w.unitId===id&&w.role===role),id+' '+role);
 assert.ok(witnesses.some(w=>w.role==='vcd'));
 for(const w of witnesses.filter(w=>w.unitId)){
  const a=execute(normalizedChartOf(w.input),w.unitId,'COMPUTED');
  assert.ok(a,w.id);assert.equal(a.result,w.expected,w.id);
  if(w.role==='positive')assert.deepEqual(a.conventions,[],w.id);
  if(w.role==='opposite_only_malefic')assert.deepEqual(a.conventions,['B3-ADJ-v1-016'],w.id);
 }
});

test('release state: all four RELEASED; Tử Vi :2 is served only as its REVISIONS-10 successor, its rejected cohort digest stays rejected',()=>{
 const REJECTED='f346e985b8ce847e2bb801cc8f831638637007ee6e8493f73ba441af304e0d6e',REVISED='19441fa07f56ab981e08db8d29d86e1a5d76c1b677fb2bab42d81d9e0b548510';
 assert.equal(records[0].contentDigest,REJECTED);
 for(const r of records){const c=releasedOf(r.definition.unitId);assert.equal(c.publication,'released');assert.equal(c.contentDigest,r.definition.unitId==='P2:tu_vi:tai_bach:2'?REVISED:r.contentDigest);}
 const e=ledger.entries.find(x=>x.starId===tokenOf('P2:tu_vi:tai_bach:2'));
 assert.deepEqual(e.aiVerification.map(d=>[d.decision,d.reviewedDigest]),[['rejected',REJECTED],['approved',REVISED]]);
});

async function api(t){
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((res,rej)=>{server.once('listening',res);server.once('error',rej);});
 t.after(()=>new Promise(res=>server.close(res)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(url,body)=>{const response=await fetch(base+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(response.status,200);
  const text=await response.text();
  assert.doesNotMatch(text,/PRIVATE_TB_SENTINEL|P2:|P2S:|v3u-|docs\/|reviewer|claude|opus|sourceRevision|contentDigest|reviewedDigest|"op"|紫微豐足|天機勞心|天同白手|巨門白手/u);
  return JSON.parse(text);};
 return {selection:(input,starId)=>call('/api/released-interpretations/v3',{input:{...input,name:'PRIVATE_TB_SENTINEL'},selection:{starId,palaceId:'tai_bach'}}),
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
 const vcd=witnesses.find(w=>w.role==='vcd'),batch=await http.chart(vcd.input),palace=batch.palaces.find(p=>p.palaceId==='tai_bach');
 const paras=new Set(records.map(r=>r.publicContent.paragraphs[0]));
 assert.ok(!JSON.stringify(palace??{}).split('"').some(s=>paras.has(s)));
});
