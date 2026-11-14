// Source-comparative placement regression: complete natal Thái Tuế ring, not new meaning authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {getStarById} from '../src/engine/starCatalog.js';
import {buildPlacementCoverage,checkedInputs,serialize} from '../../docs/engineering/supporting-campaign/placement/build.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const sourcePath='docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-tue.txt';
const sourceNames=['Thái Tuế','Thiếu Dương','Tang Môn','Thiếu Âm','Quan Phù','Tử Phù','Tuế Phá','Long Đức','Bạch Hổ','Phúc Đức','Điếu Khách','Trực Phù'];
const ids=['thai_tue','thieu_duong','tang_mon','thieu_am','quan_phu_f9','tu_phu','tue_pha','long_duc','bach_ho','phuc_duc','dieu_khach','truc_phu'];
const wrap=n=>(n-1)%12+1;

test('all79 identities have an explicit bounded evidence disposition and reproducible pins',()=>{
 const report=buildPlacementCoverage();
 assert.equal(new Set(report.rows.map(r=>r.starId)).size,79);
 assert.equal(report.summary.archivedSourceComparisonIdentities,68);
 assert.equal(report.summary.writtenRuleOnlyIdentities,11);
 for(const r of report.rows){
  assert.ok(r.archivedComparisons.length||r.currentOracleScopes.length,r.starId);
  assert.equal(r.profileOrFormulaChange,'NONE');assert.equal(r.interpretationOrReleaseAuthority,'NONE');
 }
 assert.equal(report.rows.find(r=>r.starId==='thien_quy').currentOracleLimit.startsWith('SOURCE_AMBIGUOUS_NOT_VERIFIED'),true);
 assert.match(report.rows.find(r=>r.starId==='luu_ha').currentOracleLimit,/Current T1 table is implemented/);
 assert.equal(fs.readFileSync(new URL('../../docs/engineering/supporting-campaign/placement/coverage.generated.json',import.meta.url),'utf8').replaceAll('\r\n','\n'),serialize(report));
});

test('complete12star natal order is anchored to the exact retained source, including omitted Tang Môn and Bạch Hổ',()=>{
 const inputs=checkedInputs(),text=inputs.get(sourcePath).toString('utf8');
 assert.match(text,/Thái Tuế ở cung có tên hàng Chi của năm sinh/u);
 assert.match(text,/dù là nam số hay nữ số, cứ theo chiều thuận/u);
 const orderedTail=text.slice(text.indexOf('thứ tự:')+'thứ tự:'.length).replace(/\s+/gu,' ').trim();
 assert.equal(orderedTail,sourceNames.slice(1).join(', ')+'.');
 for(let branch=1;branch<=12;branch++)for(const sex of [1,-1])for(const [month,hour]of [[1,1],[12,12]]){
  // Valid sexagenary parity; independent expectation counts the source-defined forward ordinal.
  const chart=calculateTuVi((branch-1)%2,branch,15,month,hour,sex,false);
  for(const [offset,name]of sourceNames.entries()){
   assert.equal(getStarById(ids[offset]).displayName,name);
   const positions=findStarOnChart(chart.boxes,name).map(s=>s.index);
   assert.deepEqual(positions,[wrap(branch+offset)],`${ids[offset]} natalbranch${branch} sex${sex} month${month} hour${hour}`);
   assert.notDeepEqual(positions,[wrap(branch+(offset+1)%12)],'off-by-one counterexample');
  }
 }
 assert.notEqual(getStarById('quan_phu_f9').starId,getStarById('quan_phu_1ee7').starId);
});

test('changed source bytes, altered source hashes and path escapes are rejected rather than repinned',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-placement-source-'));
 try{
  const pins=JSON.parse(fs.readFileSync(new URL('../../docs/engineering/supporting-campaign/placement/input-pins.json',import.meta.url),'utf8')).inputs;
  const pin=pins.find(p=>p.path===sourcePath),dest=path.join(temp,pin.path);
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,pin.path),dest);
  assert.equal(checkedInputs(temp,[pin]).size,1);
  fs.appendFileSync(dest,'\nchanged');assert.throws(()=>checkedInputs(temp,[pin]),/PIN_MISMATCH/);
  fs.copyFileSync(path.join(root,pin.path),dest);assert.throws(()=>checkedInputs(temp,[{...pin,sha256:'0'.repeat(64)}]),/PIN_MISMATCH/);
  assert.throws(()=>checkedInputs(temp,[{...pin,path:'../outside.txt'}]),/UNSAFE_INPUT_PATH/);
  const policyPin=pins.find(p=>p.hashMode==='LF_TEXT'),policyDest=path.join(temp,policyPin.path);
  fs.mkdirSync(path.dirname(policyDest),{recursive:true});
  fs.writeFileSync(policyDest,fs.readFileSync(path.join(root,policyPin.path),'utf8').replaceAll('\r\n','\n').replaceAll('\n','\r\n'));
  assert.equal(checkedInputs(temp,[policyPin]).size,1,'checkout CRLF does not change the LF policy reference digest');
  assert.throws(()=>checkedInputs(temp,[{...policyPin,hashMode:'guess'}]),/UNKNOWN_HASH_MODE/);
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
