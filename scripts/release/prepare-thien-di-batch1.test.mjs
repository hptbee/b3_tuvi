// Thiên Di batch 1 (Tử Vi + Thiên Phủ / Thiên Tướng pairs; Thái Dương and Thiên Đồng solo openings): source preparation, real engine-cast applicability through the canonical
// executor, the actual public HTTP surface and privacy. Engineering evidence only; never a registered publication review.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT,preparePalaceCohort} from './prepare-p2-palace-cohort.mjs';
import {THIEN_DI_BATCH1_UNIT_IDS,V3_UNIT_IDS,tokenOf} from '../../backend/src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../../backend/src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../../backend/src/routes/contextualRoutes.js';
import {createApp} from '../../backend/src/app.js';
import {derivePreparedPalaceCohort} from '../../backend/src/knowledge/v3Release/v3Inputs.js';
const COHORT='thien-di-batch1-cohort',PACKET='docs/knowledge/research/v3-p2-thien-di-units/';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8').replaceAll('\r\n','\n');
const units=JSON.parse(read(PACKET+'thien-di-units.json'));
const witnesses=JSON.parse(read(PACKET+'witness-inputs.json')).cases;
const artifact=JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const records=preparePalaceCohort(ROOT,COHORT).records;
const J2=read('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
const releasedOf=id=>artifact.candidates.find(c=>c.candidateId===tokenOf(id));

test('preparation: four registered units, verbatim clauses, pair and solo anchors, the six-malefic exclusion and the J2:706 Lộc Tồn arm kept',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),[...THIEN_DI_BATCH1_UNIT_IDS]);
 for(const id of THIEN_DI_BATCH1_UNIT_IDS)assert.ok(V3_UNIT_IDS.includes(id));
 for(const r of records){const u=units.units.find(x=>x.unitId===r.definition.unitId);
  assert.equal(J2[u.locator.line-1].split(u.clause).length,2,u.unitId);
  assert.deepEqual(r.definition.anchors.cohostStarIds,u.cohostStarId?[u.cohostStarId]:[]);
  const ex=JSON.stringify(u.exclusion);for(const s of ['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep','loc_ton'])assert.ok(ex.includes(`"${s}"`),u.unitId+' '+s);
 }
 assert.match(records.find(r=>r.definition.unitId==='P2:thai_duong:thien_di:1').publicContent.paragraphs[0],/bất nại tĩnh thủ/);
});

test('every role is covered and the canonical executor reproduces each engine-cast outcome',()=>{
 const execute=createPublishedP2Executor(ROOT);
 for(const id of THIEN_DI_BATCH1_UNIT_IDS)for(const role of ['positive','excluded_malefic','opposite_only_malefic','wrong_host','wrong_cohost',...(id==='P2:tu_vi:thien_di:2'?[]:['supporting_arm'])])
  assert.ok(witnesses.some(w=>w.unitId===id&&w.role===role),id+' '+role);
 for(const id of ['P2:tu_vi:thien_di:1','P2:tu_vi:thien_di:2'])assert.ok(witnesses.some(w=>w.unitId===id&&w.role==='solo_host'),id);
 assert.ok(witnesses.some(w=>w.unitId==='P2:thai_duong:thien_di:1'&&w.role==='open_cohost_thien_luong'&&w.expected==='UNRESOLVED'));
 for(const w of witnesses.filter(w=>w.unitId)){
  const a=execute(normalizedChartOf(w.input),w.unitId,'COMPUTED');
  assert.ok(a,w.id);assert.equal(a.result,w.expected,w.id);
  if(w.role==='positive')assert.deepEqual(a.conventions,[],w.id);
 }
});

test('mixed cohort: a pair unit with solo anchors is refused',()=>{
 const raw=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
 const file='docs/engineering/release-preparation/thien-di-batch1-cohort/candidates.authored.json';
 const swap=p=>{if(p!==file)return raw(p);const c=JSON.parse(raw(p));c.candidates[0].anchors={...c.candidates[0].anchors,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'};return JSON.stringify(c);};
 assert.throws(()=>derivePreparedPalaceCohort(swap,COHORT),/EDITORIAL_OR_ANCHOR/);
});

test('release state: all four RELEASED at their reviewed digests',()=>{
 for(const r of records){const c=releasedOf(r.definition.unitId);assert.equal(c.publication,'released');assert.equal(c.contentDigest,r.contentDigest);}
});

async function api(t){
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((res,rej)=>{server.once('listening',res);server.once('error',rej);});
 t.after(()=>new Promise(res=>server.close(res)));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(url,body)=>{const response=await fetch(base+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(response.status,200);
  const text=await response.text();
  assert.doesNotMatch(text,/PRIVATE_TD_SENTINEL|P2:|P2S:|v3u-|docs\/|reviewer|claude|opus|sourceRevision|contentDigest|reviewedDigest|"op"|天府同出入|天相同在外|太陽宜出外|天同出外遇/u);
  return JSON.parse(text);};
 return {selection:(input,starId)=>call('/api/released-interpretations/v3',{input:{...input,name:'PRIVATE_TD_SENTINEL'},selection:{starId,palaceId:'thien_di'}}),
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
 const vcd=witnesses.find(w=>w.role==='vcd'),batch=await http.chart(vcd.input),palace=batch.palaces.find(p=>p.palaceId==='thien_di');
 const paras=new Set(records.map(r=>r.publicContent.paragraphs[0]));
 assert.ok(!JSON.stringify(palace??{}).split('"').some(s=>paras.has(s)));
});
