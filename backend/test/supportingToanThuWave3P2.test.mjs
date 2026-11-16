// SUPPORTING_TOAN_THU (J2) source family: three host-only Toàn Thư quyển 2 supporting clauses (Đà La × Phụ Mẫu, Đà La × Tật Ách,
// Linh Tinh × Phụ Mẫu). Pins, exact single-line integrity, J2/J3/T1 family separation, tamper closure and ENGINE_CAST controls.
// No canonical or editorial authority is granted or recorded here: the private compiler status stays WITHHELD / NOT_REVIEWED even
// though the committed canonical release now releases the two Phụ Mẫu units (and records a rejection of Đà La × Tật Ách); canonical
// release state is checked only from the committed artifact and ledger (supportingToanThuWave3V3Registration.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {
 loadP2SupportingToanThuWave3Context,
 loadSupportingToanThuWave3Sources,
 loadPublishedP2SupportingToanThuWave3Context,
 loadP2SupportingKiepSatContext,
 loadP2SupportingContext,
 loadP2SupportingThienKhongDaoContext,
 loadP2SupportingTueCaiTuongContext,
 loadP2SupportingLuuHaPhaToaiContext,
} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement,TOAN_THU_J2_SOURCE} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWaveCells} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {V3_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),read=file=>fs.readFileSync(root+file,'utf8');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const PINS='backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-wave3-context-registry-pins.v1.json';
const J2=TOAN_THU_J2_SOURCE.path;
const ids=['P2:da_la:phu_mau:1','P2:da_la:tat_ach:1','P2:linh_tinh:phu_mau:1'];
const CELLS=[['da_la','phu_mau',842],['da_la','tat_ach',683],['linh_tinh','phu_mau',844]];
const cells=CELLS.map(([starId,palaceId])=>({starId,palaceId}));
const loaded=loadP2SupportingToanThuWave3Context(root);
const input=index=>{const entry=loaded.sources.contexts[0];return structuredClone({...entry.context,raw:entry.packet.units[index]});};
const prepare=(chart,i)=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(i.hour)});
const CONTROLS=[
 {id:'da-la-phu-mau-positive',input:{year:1984,month:3,day:10,hour:6,gender:1},certainty:'COMPUTED',da:'phu_mau',linh:'tat_ach',expected:['APPLIES','DOES_NOT_APPLY','DOES_NOT_APPLY']},
 {id:'da-la-tat-ach-positive',input:{year:1984,month:3,day:10,hour:18,gender:1},certainty:'COMPUTED',da:'tat_ach',linh:'tat_ach',expected:['DOES_NOT_APPLY','APPLIES','DOES_NOT_APPLY']},
 {id:'linh-tinh-phu-mau-positive',input:{year:1985,month:3,day:10,hour:6,gender:1},certainty:'COMPUTED',da:'phuc_duc',linh:'phu_mau',expected:['DOES_NOT_APPLY','DOES_NOT_APPLY','APPLIES']},
 {id:'hosts-absent',input:{year:1984,month:3,day:10,hour:12,gender:1},certainty:'COMPUTED',da:'quan_loc',linh:'tat_ach',expected:['DOES_NOT_APPLY','DOES_NOT_APPLY','DOES_NOT_APPLY']},
 {id:'uncertain-calendar',input:{year:1967,month:7,day:20,hour:12,gender:1},certainty:'BOUNDARY_UNCERTAIN',da:'quan_loc',linh:'dien_trach',expected:['NOT_EVALUABLE','NOT_EVALUABLE','NOT_EVALUABLE']},
];

test('pins: fixed J2 witness, exact cells, one family of sourceKind TOAN_THU_J2, every pinned file at its hash',()=>{
 const pins=JSON.parse(read(PINS));
 assert.equal(pins.schema,'b3.supporting-p2-registration/1');
 assert.equal(pins.families.length,1);
 const [f]=pins.families;
 assert.equal(f.sourceKind,'TOAN_THU_J2');
 assert.deepEqual(f.cells,['da_la:phu_mau','da_la:tat_ach','linh_tinh:phu_mau']);
 assert.deepEqual(Object.keys(f.units),ids);
 assert.equal(pins.files[J2],TOAN_THU_J2_SOURCE.fileLfSha256);
 for(const [file,digest] of Object.entries(pins.files))assert.equal(sha(read(file).replaceAll('\r\n','\n')),digest,file);
 assert.deepEqual([...SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS],ids);
});

test('three host-only clauses compile as SUPPORTING_TOAN_THU, one exact J2 line each, WITHHELD / NOT_REVIEWED',()=>{
 assert.deepEqual(loaded.inventory.map(r=>r.unitId),ids);
 const lines=read(J2).replaceAll('\r\n','\n').split('\n');
 for(const [i,[star,palace,line]]of CELLS.entries()){
  const c=input(i),result=compileP2Placement(c);
  assert.equal(result.valid,true,ids[i]);
  assert.equal(result.sourceFamily,'SUPPORTING_TOAN_THU');
  assert.deepEqual(c.raw.condition,{op:'star_present',target:palace,starId:star});
  assert.equal(result.unit.exclusion,null);
  assert.deepEqual(result.dependencies,[]);
  assert.deepEqual(c.raw.conventions,[]);assert.deepEqual(c.raw.alternatives,[]);
  assert.equal(c.raw.locator.source,'J2');assert.equal(c.raw.locator.line,line);assert.equal(c.raw.locator.endLine,line);
  assert.equal(c.raw.clause,lines[line-1]);assert.equal(sha(c.raw.clause),c.raw.locator.lfSpanSha256);
  const loc=result.unit.binding.sources[0].locator;
  assert.deepEqual([loc.file,loc.startLine,loc.endLine,loc.hash],[J2,line,line,c.raw.locator.lfSpanSha256]);
  assert.equal(result.unit.binding.sources[0].sourceId,TOAN_THU_J2_SOURCE.sourceId);
  assert.equal(result.unit.status.editorialRelease.state,'WITHHELD');
  assert.equal(result.unit.status.sourceFidelity,'NOT_REVIEWED');
  assert.equal(V3_UNIT_IDS.includes(ids[i]),true,'canonical registration is separate; private compilation grants no publication');
 }
 assert(loaded.inventory.every(r=>r.compiled&&r.publication==='WITHHELD'&&r.interpretationAllowed===false));
 const pub=loadPublishedP2SupportingToanThuWave3Context(root);
 assert.deepEqual(pub.closure,{unitIds:ids,relationCount:0,cellDisputeIds:[]});
});

test('tampered span, wrong file, wrong line and cross-star mutations fail closed',()=>{
 const mutations={
  tamperedClause:c=>{c.raw.clause=c.raw.clause.replace('，','、');},
  tamperedSpanHash:c=>{c.raw.locator.lfSpanSha256='0'.repeat(64);},
  tamperedSourceText:c=>{c.sourceText=c.sourceText.replace(c.raw.clause,c.raw.clause+'。');},
  wrongFileLocator:c=>{c.raw.locator.path='docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';},
  wrongFileSource:c=>{c.source.path='docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';},
  wrongFileHash:c=>{c.source.fileLfSha256='0'.repeat(64);},
  wrongLine:c=>{c.raw.locator.line-=1;c.raw.locator.endLine-=1;},
  multiLine:c=>{c.raw.locator.endLine+=1;},
  crossStarHost:c=>{c.raw.starId=c.raw.starId==='da_la'?'kinh_duong':'hoa_tinh';},
  crossStarCondition:c=>{c.raw.condition.starId=c.raw.condition.starId==='da_la'?'kinh_duong':'hoa_tinh';},
  crossPalace:c=>{c.raw.palace=c.raw.palace==='phu_mau'?'tat_ach':'phu_mau';c.raw.condition.target=c.raw.palace;},
  valenceFlip:c=>{c.raw.valence='FAVOURABLE';},
 };
 for(const i of [0,1,2])for(const [name,change]of Object.entries(mutations)){
  const c=input(i);change(c);
  assert.equal(compileP2Placement(c).valid,false,`${ids[i]}:${name}`);
 }
 const crlf=input(0);crlf.sourceText=crlf.sourceText.replaceAll('\n','\r\n');
 assert.equal(compileP2Placement(crlf).valid,true,'CRLF checkout of the same LF bytes still compiles');
});

test('J2 / J3 / T1 family separation: a Toàn Thư unit never takes a T1 or J3 locator, a T1 unit never takes J2',()=>{
 for(const i of [0,1,2])for(const source of ['T1','J3','J1']){
  const c=input(i);c.raw.locator.source=source;
  assert.equal(compileP2Placement(c).valid,false,`${ids[i]}:${source}`);
 }
 const kiep=loadP2SupportingKiepSatContext(root).sources.contexts[0];
 const t1={...structuredClone(kiep.context),raw:structuredClone(kiep.packet.units[0])};
 assert.equal(compileP2Placement(t1).sourceFamily,'SUPPORTING_T1');
 t1.raw.locator.source='J2';
 assert.equal(compileP2Placement(t1).valid,false,'T1 family rejects a J2 locator');
 // A T1 descriptor's units compile only as SUPPORTING_T1; this family's only as SUPPORTING_TOAN_THU.
 let count=0;
 for(const loader of [loadP2SupportingContext,loadP2SupportingThienKhongDaoContext,loadP2SupportingTueCaiTuongContext,loadP2SupportingLuuHaPhaToaiContext,loadP2SupportingKiepSatContext])
  for(const entry of loader(root).sources.contexts)for(const raw of entry.packet.units){assert.equal(compileP2Placement({...entry.context,raw}).sourceFamily,'SUPPORTING_T1',raw.unitId);count++;}
 assert.equal(count,10);
});

test('loader: a tampered or missing pinned J2 file fails closed',()=>{
 const pins=JSON.parse(read(PINS)),directory=fs.mkdtempSync(path.join(os.tmpdir(),'b3-toan-thu-w3-'));
 try{
  for(const file of Object.keys(pins.files)){const dest=path.join(directory,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(root+file,dest);}
  assert.equal(loadSupportingToanThuWave3Sources(directory).contexts.length,1);
  fs.appendFileSync(path.join(directory,J2),'forged');
  assert.throws(()=>loadSupportingToanThuWave3Sources(directory),/FILE_HASH_MISMATCH/);
  fs.rmSync(path.join(directory,J2));
  assert.throws(()=>loadSupportingToanThuWave3Sources(directory),/ENOENT/);
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
});

test('real ENGINE_CAST controls: each host present, hosts absent, and the uncertain 1967-07-20 calendar',()=>{
 for(const fixture of CONTROLS){
  const cast=castLocalChart(fixture.input),handle=prepare(cast.normalizedChart,fixture.input);
  assert.equal(handle.valid,true,fixture.id);
  assert.equal(cast.calendar.certainty,fixture.certainty,fixture.id);
  const at=star=>cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId===star))?.functionId;
  assert.equal(at('da_la'),fixture.da,fixture.id);assert.equal(at('linh_tinh'),fixture.linh,fixture.id);
  const out=evaluateP2CrossWaveCells([loaded.registry],handle.handle,cells,{calendarCertainty:cast.calendar.certainty});
  assert.equal(out.valid,true,fixture.id);
  for(const [i,id]of ids.entries()){
   const row=out.cells.flatMap(c=>c.units).find(u=>u.unitId===id);
   assert.ok(row,id);
   assert.equal(row.applicability.result,fixture.expected[i],`${fixture.id}:${id}`);
   assert.equal(row.publication,'WITHHELD');
  }
 }
});
