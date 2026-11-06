// Tài Bạch batch 3 (Phá Quân entry and its Tử Vi pair): source preparation, real engine-cast applicability through the canonical
// executor, the actual public HTTP surface and privacy. Engineering evidence only; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,preparePalaceCohort} from './prepare-p2-palace-cohort.mjs';
import {TAI_BACH_BATCH3_UNIT_IDS,V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {createApp} from '../../backend/src/app.js';
import {derivePreparedPalaceCohort} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
import {castLocalChart} from '../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
const COHORT='tai-bach-batch3-cohort',PACKET='docs/knowledge/research/v3-p2-tai-bach-units-3/';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const units=JSON.parse(read(PACKET+'tai-bach-units-3.json'));
const witnesses=JSON.parse(read(PACKET+'witness-inputs.json')).cases;
const artifact=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const records=preparePalaceCohort(ROOT,COHORT).records;
const J2=read('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
const releasedOf=id=>artifact.candidates.find(c=>c.candidateId===tokenOf(id));

test('preparation: three registered units, verbatim clauses, solo and pair anchors, the Không/Kiếp tail and the CO-1 arms kept',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),[...TAI_BACH_BATCH3_UNIT_IDS]);
 for(const id of TAI_BACH_BATCH3_UNIT_IDS)assert.ok(V3_UNIT_IDS.includes(id));
 for(const r of records){const u=units.units.find(x=>x.unitId===r.definition.unitId);
  assert.equal(J2[u.locator.line-1].split(u.clause).length,2,u.unitId);
  assert.deepEqual(r.definition.anchors.cohostStarIds,u.cohostStarId?[u.cohostStarId]:[]);
  const ex=JSON.stringify(u.exclusion);for(const s of ['dia_khong','dia_kiep','van_xuong','van_khuc','ta_phu','huu_bat','loc_ton','kinh_duong','da_la','hoa_tinh','linh_tinh'])assert.ok(ex.includes(`"${s}"`),u.unitId+' '+s);
 }
 assert.match(releasedOf('P2:pha_quan:tai_bach:1').publicContent.exclusionVi,/cực nghèo/);
});

test('every role is covered and the canonical executor reproduces each engine-cast outcome; a lone 羊陀火鈴 star is UNRESOLVED',()=>{
 const execute=createPublishedP2Executor(ROOT);
 for(const id of TAI_BACH_BATCH3_UNIT_IDS)for(const role of ['positive','excluded_malefic','opposite_only_malefic','supporting_arm','wrong_host','wrong_cohost'])
  assert.ok(witnesses.some(w=>w.unitId===id&&w.role===role),id+' '+role);
 assert.ok(witnesses.some(w=>w.unitId==='P2:pha_quan:tai_bach:1'&&w.role==='wrong_branch'));
 for(const w of witnesses.filter(w=>w.unitId)){
  const a=execute(normalizedChartOf(w.input),w.unitId,'COMPUTED');
  assert.ok(a,w.id);assert.equal(a.result,w.expected,w.id);
  if(w.role==='positive')assert.deepEqual(a.conventions,[],w.id);
 }
 // Grade-keyed arm (J2:657-660): Phá Quân at Tý/Ngọ with exactly one of 羊陀火鈴 and nothing else of the arms in Tài Bạch.
 let found=null;
 for(let y=1960;y<1964&&!found;y++)for(let m=1;m<=12&&!found;m++)for(let d=1;d<=28&&!found;d+=3)for(let h=0;h<24&&!found;h+=2){
  const input={year:y,month:m,day:d,hour:h,gender:1};const c=castLocalChart(input).normalizedChart,p=c.palaces.find(x=>x.functionId==='tai_bach'),s=p.stars.map(x=>x.starId);
  if(s.includes('pha_quan')&&[1,7].includes(p.branchId)&&s.filter(x=>['kinh_duong','da_la','hoa_tinh','linh_tinh'].includes(x)).length===1&&!s.some(x=>['dia_khong','dia_kiep','van_xuong','van_khuc','ta_phu','huu_bat','loc_ton'].includes(x)))found=input;
 }
 assert.ok(found,'grade-arm witness');
 assert.equal(execute(normalizedChartOf(found),'P2:pha_quan:tai_bach:1','COMPUTED').result,'UNRESOLVED');
});

test('mixed cohort: a pair unit with solo anchors, or the solo unit with pair anchors, is refused',()=>{
 const raw=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
 const file='docs/engineering/release-preparation/tai-bach-batch3-cohort/candidates.authored.json';
 const swap=(i,anchors)=>p=>{if(p!==file)return raw(p);const c=JSON.parse(raw(p));c.candidates[i].anchors={...c.candidates[i].anchors,...anchors};return JSON.stringify(c);};
 assert.throws(()=>derivePreparedPalaceCohort(swap(1,{cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}),COHORT),/EDITORIAL_OR_ANCHOR/);
 assert.throws(()=>derivePreparedPalaceCohort(swap(0,{cohostStarIds:['tu_vi'],cohostMode:'ALL_OF'}),COHORT),/EDITORIAL_OR_ANCHOR/);
});

test('release state: all three RELEASED at their reviewed digests',()=>{
 for(const r of records){const c=releasedOf(r.definition.unitId);assert.equal(c.publication,'released');assert.equal(c.contentDigest,r.contentDigest);}
});

async function api(t){
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((res,rej)=>{server.once('listening',res);server.once('error',rej);});
 t.after(()=>new Promise(res=>server.close(res)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(url,body)=>{const response=await fetch(base+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(response.status,200);
  const text=await response.text();
  assert.doesNotMatch(text,/PRIVATE_TB_SENTINEL|P2:|P2S:|v3u-|docs\/|reviewer|claude|opus|sourceRevision|contentDigest|reviewedDigest|"op"|破軍在子午|紫微同先去|破軍同先難/u);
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
