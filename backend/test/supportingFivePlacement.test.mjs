// Literal source/profile expectations, never production-map or chart-derived oracles.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import pins from './fixtures/supportingFiveSourcePins.json' with {type:'json'};
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {normalizeChart} from '../src/engine/normalizeChart.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
const names={dao_hoa:'Đào Hoa',hong_loan:'Hồng Loan',thien_hy:'Thiên Hỷ'};
const at=(c,n)=>findStarOnChart(c.boxes,n).map(s=>s.index);

test('all exact placement/Q&A excerpts preserve independent line and file hashes',()=>{
 for(const p of pins.pins){const text=fs.readFileSync(new URL('../../'+p.path,import.meta.url),'utf8').replaceAll('\r\n','\n');assert.equal(hash(text),p.fileLfSha256,p.id);assert.equal(hash(text.split('\n').slice(p.startLine-1,p.endLine).join('\n')),p.lfSha256,p.id);assert.equal(p.sourceAuthentication,'UNRESOLVED');}
});
test('Đào Hoa and Thiên Hỷ cover all birth-year branches, independent of stem, month, hour, sex and leap switch',()=>{
 for(let year=1;year<=12;year++)for(const stemOffset of [0,2])for(const month of [1,12])for(const hour of [1,12])for(const sex of [1,-1])for(const leap of [false,true]){
  const stem=((year-1)%2+stemOffset)%10,c=calculateTuVi(stem,year,16,month,hour,sex,leap);
  for(const [id,name] of Object.entries(names))assert.deepEqual(at(c,name),[pins.yearExpectations[id][year-1]],`${name}: year${year}`);
  assert.equal((at(c,'Thiên Hỷ')[0]-at(c,'Hồng Loan')[0]+12)%12,6);
 }
});
test('normalization retains separate Đào/Hồng/Hỷ identities including colocated Đào and Hỷ',()=>{
 const c=calculateTuVi(0,1,1,1,1,1,false),n=normalizeChart({tuviInfo:c,lunarInfo:{canIndex:0,chiIndex:1}});
 const positions=id=>n.palaces.flatMap(p=>p.stars.filter(s=>s.starId===id).map(()=>p.branchId));
 assert.deepEqual(positions('dao_hoa'),[10]);assert.deepEqual(positions('thien_hy'),[10]);assert.deepEqual(positions('hong_loan'),[4]);
 assert.equal(n.palaces.find(p=>p.branchId===10).stars.filter(s=>['dao_hoa','thien_hy'].includes(s.starId)).length,2);
 const h=calculateTuVi(1,2,1,1,1,1,false);assert.notDeepEqual(at(h,'Thiên Hình'),at(h,'Thiên Hỷ'),'Hình’s 天喜神 epithet is not the Hỷ position');
});
test('near-Tết birth-year change is explicit; uncertain or malformed date is never an independent golden',()=>{
 const cases=[{day:21,yearChi:3,dao:4,hong:2,hy:8},{day:22,yearChi:4,dao:1,hong:1,hy:7}];
 for(const f of cases){const c=castLocalChart({year:2023,month:1,day:f.day,hour:0,gender:1});assert.equal(c.calendar.certainty,'COMPUTED');assert.equal(c.lunarInfo.chiIndex,f.yearChi);for(const [name,value] of [['Đào Hoa',f.dao],['Hồng Loan',f.hong],['Thiên Hỷ',f.hy]])assert.deepEqual(at(c.tuviInfo,name),[value]);}
 assert.equal(castLocalChart({year:1967,month:7,day:20,hour:0,gender:1}).calendar.certainty,'BOUNDARY_UNCERTAIN');assert.throws(()=>castLocalChart({year:2023,month:2,day:30,hour:0,gender:1}),/INVALID_BIRTH_INPUT/);
});
