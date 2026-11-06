// Independent Tân Biên natal-ring order; no production placement table used as oracle.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {getStarById,resolveStar} from '../src/engine/starCatalog.js';
const source=JSON.parse(fs.readFileSync(new URL('../../docs/engineering/release-preparation/supporting-cohort-d-1/identity-placement.json',import.meta.url)));
const wrap=n=>((n-1)%12+12)%12+1;
const rows=[['thai_tue','Thái Tuế',0],['thieu_duong','Thiếu Dương',1],['thieu_am','Thiếu Âm',3],['quan_phu_f9','Quan Phù',4],['tu_phu','Tử Phù',5],['tue_pha','Tuế Phá',6],['long_duc','Long Đức',7],['phuc_duc','Phúc Đức',9],['dieu_khach','Điếu Khách',10],['truc_phu','Trực Phù',11]];
test('ten assigned identities use source-defined forward natal order across twelve branches and both sexes',()=>{
 const text=fs.readFileSync(new URL('../../'+source.sourcePath,import.meta.url),'utf8').replace(/\r\n/g,'\n');
 assert.equal(createHash('sha256').update(text).digest('hex'),source.sourceFileLfSha256);
 assert.deepEqual(source.records.map(r=>[r.starId,r.nameVi,r.offset]),rows);
 assert.equal(source.origin,'NATAL');assert.equal(source.yearDriver,'BIRTH_YEAR_BRANCH');
 for(let yearBranch=1;yearBranch<=12;yearBranch++)for(const sex of [1,-1])for(const [month,hour]of [[1,1],[12,12]]){
  const chart=calculateTuVi((yearBranch-1)%2,yearBranch,15,month,hour,sex,false);
  for(const [id,name,offset]of rows){assert.equal(getStarById(id).displayName,name);assert.deepEqual(findStarOnChart(chart.boxes,name).map(r=>r.index),[wrap(yearBranch+offset)],`${id}:year${yearBranch},sex${sex},hour${hour}`);}
 }
});
test('Quan Phù/Phủ, Phúc Đức star/palace and natal/annual identities stay separate',()=>{
 assert.equal(getStarById('quan_phu_f9').displayName,'Quan Phù');assert.equal(getStarById('quan_phu_1ee7').displayName,'Quan Phủ');assert.equal(getStarById('quan_phu'),null);
 assert.notEqual(resolveStar('Quan Phù').starId,resolveStar('Quan Phủ').starId);
 assert.equal(getStarById('phuc_duc').category,'phu_tinh');assert.equal(getStarById('long_duc').displayName,'Long Đức');
 assert.notEqual(getStarById('phuc_duc').starId,getStarById('long_duc').starId);
 // Star ID alone supplies no temporal authorization. Only the committed natal source driver is audited here.
 assert.equal(source.excludedTemporalScope.includes('annual Thái Tuế'),true);
});
