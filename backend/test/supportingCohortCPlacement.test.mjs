// Tân Biên source-comparative natal controls for the two new meaning candidates.
// Expected cells are independently counted literals, never read from engine tables.
import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {getStarById} from '../src/engine/starCatalog.js';
const at=(chart,name)=>findStarOnChart(chart.boxes,name).map(s=>s.index);
test('Đường Phù uses the natal Lộc Tồn anchor and eighth reverse inclusive count for ten stems',()=>{
 // T1 §8.17: Lộc Tồn is position1, count backward to8; stems Giáp..Quý, Tý1.
 const expected=[8,9,11,12,11,12,2,3,5,6];
 for(let stem=0;stem<10;stem++)for(const [month,hour]of [[1,1],[12,12]]){
  const c=calculateTuVi(stem,stem%2+1,15,month,hour,1,false);
  assert.deepEqual(at(c,'Đường Phù'),[expected[stem]],`stem=${stem}`);
  assert.notDeepEqual(at(c,'Đường Phù'),at(c,'Quốc Ấn'),'separate identities and ordinals');
 }
 assert.equal(getStarById('duong_phu').displayName,'Đường Phù');
});
test('Hoa Cái preserves four source triads across all twelve birth-year branches',()=>{
 // T1 §8.30, Tý1: Thân/Tý/Thìn->Thìn; Tỵ/Dậu/Sửu->Sửu;
 // Dần/Ngọ/Tuất->Tuất; Hợi/Mão/Mùi->Mùi.
 const expected=[5,2,11,8,5,2,11,8,5,2,11,8];
 for(let branch=1;branch<=12;branch++)for(const gender of [1,-1]){
  const c=calculateTuVi((branch-1)%2,branch,1,1,1,gender,false);
  assert.deepEqual(at(c,'Hoa Cái'),[expected[branch-1]],`branch=${branch},gender=${gender}`);
 }
 assert.equal(getStarById('hoa_cai').displayName,'Hoa Cái');
});
