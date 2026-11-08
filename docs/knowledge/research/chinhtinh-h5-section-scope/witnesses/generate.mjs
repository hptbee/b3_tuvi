// H5 section-scope witnesses: real charts on the frozen 1152-chart grid, production
// engine placement only. Research evidence; no release, no source approval.
// Usage: node generate.mjs [--check]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const out=dirname(fileURLToPath(import.meta.url));
let root=out;while(!existsSync(join(root,'backend/src/engine/tuviRules.mjs'))){const p=dirname(root);assert.notEqual(p,root);root=p;}
const load=p=>import(pathToFileURL(join(root,p)).href);
const {solarToLunar}=await load('backend/src/engine/lunar.js');
const {hourBranchIndex}=await load('backend/src/engine/hourBranch.js');
const {calculateTuVi}=await load('backend/src/engine/tuviRules.mjs');
const {normalizeChart}=await load('backend/src/engine/normalizeChart.js');
const inputs=[];for(let year=1984;year<=1995;year++)for(let month=1;month<=12;month++)for(const hour of [0,6,12,18])for(const gender of [-1,1])inputs.push({day:15,month,year,hour,gender});
const hash=x=>createHash('sha256').update(x).digest('hex');
assert.equal(hash(JSON.stringify(inputs)),'832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
const charts=inputs.map(input=>{const l=solarToLunar(input.day,input.month,input.year);const t=calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,hourBranchIndex(input.hour),input.gender,l.isLeapMonth);const c=normalizeChart({tuviInfo:t,lunarInfo:l,input:{}});assert.equal(c.ok,true);return {input,chart:c};});
const pal=(c,f)=>c.chart.palaces.find(p=>p.functionId===f);
const ids=(c,f)=>pal(c,f).stars.map(s=>s.starId);
const majors=(c,f)=>pal(c,f).stars.filter(s=>s.list==='major').map(s=>s.starId).sort().join('+');
const where=(c,s)=>c.chart.palaces.find(p=>p.stars.some(x=>x.starId===s));
const bright=(c,s)=>where(c,s).stars.find(x=>x.starId===s).brightness;
const SIX=['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep'];
const day=c=>c.input.hour>=6&&c.input.hour<18; // 卯..申 approximation recorded as a limitation
// L601 operands: 羊陀火玲空劫 computable; 忌 = Hóa Kỵ only under D-3 (not adopted); bare 殺 undefined.
const l601=c=>{const s=ids(c,'tu_tuc'),six=SIX.filter(x=>s.includes(x)),ky=s.includes('hoa_ky');
 const computableFires=six.length>0;
 return {six,hoaKyInPalace:ky,
  T_A:'UNRESOLVED',
  T_B:computableFires?'CONDITION_FIRES':'UNRESOLVED (忌 D-3 / bare 殺 undefined: absence not provable)',
  T_C:'NOT_APPLIED (entry tails govern)',
  T_D:computableFires?'UNIT_SHOWN_WITH_L601_NOTICE':(ky?'UNIT_SHOWN; L601 notice UNRESOLVED (D-3)':'UNIT_SHOWN; L601 notice UNRESOLVED (bare 殺 undefined)')};};
const l818=c=>{const pm=ids(c,'phu_mau'),sunIn=pm.includes('thai_duong'),moonIn=pm.includes('thai_am');
 return {sunPalace:where(c,'thai_duong').functionId,moonPalace:where(c,'thai_am').functionId,engineBrightnessNotAdopted:{thai_duong:bright(c,'thai_duong'),thai_am:bright(c,'thai_am')},dayBirthApprox:day(c),
  P_A:'UNRESOLVED (D-1: grade of Sun/Moon anywhere in chart)',
  P_B:(sunIn||moonIn)?'UNRESOLVED (D-1: Sun/Moon in Phụ Mẫu)':'NOT_APPLICABLE',
  P_C:'NOT_APPLIED',
  P_D:(sunIn||moonIn)?'UNIT_SHOWN; L818 notice UNRESOLVED (D-1)':'UNIT_SHOWN; L818 notice UNRESOLVED (D-1, chart-wide locus)'};};
const pick=(label,pred,palace,f)=>{const c=charts.find(pred);return c?{id:'h5-'+label,label,input:c.input,palace,majors:majors(c,palace),stars:ids(c,palace).filter(s=>SIX.includes(s)||['hoa_ky','thai_duong','thai_am'].includes(s)),evaluation:f(c)}:{id:'h5-'+label,label,unreachableInFrozenGrid:true};};
const tt=(m)=>c=>majors(c,'tu_tuc')===m, pm=(m)=>c=>majors(c,'phu_mau')===m;
const six=c=>SIX.some(s=>ids(c,'tu_tuc').includes(s)), ky=c=>ids(c,'tu_tuc').includes('hoa_ky');
const sm=c=>['thai_duong','thai_am'].some(s=>ids(c,'phu_mau').includes(s));
const fixtures=[
 pick('tu_tuc-thien_phu-solo-six-present',c=>tt('thien_phu')(c)&&six(c),'tu_tuc',l601),
 pick('tu_tuc-thien_phu-solo-six-absent-ky-absent',c=>tt('thien_phu')(c)&&!six(c)&&!ky(c),'tu_tuc',l601),
 pick('tu_tuc-any-host-six-absent-ky-present',c=>!six(c)&&ky(c),'tu_tuc',l601),
 pick('tu_tuc-liem_trinh+thien_phu-six-absent-ky-absent',c=>tt('liem_trinh+thien_phu')(c)&&!six(c)&&!ky(c),'tu_tuc',l601),
 pick('tu_tuc-liem_trinh+thien_phu-six-present',c=>tt('liem_trinh+thien_phu')(c)&&six(c),'tu_tuc',l601),
 pick('phu_mau-thien_phu-solo-sun-moon-outside-day',c=>pm('thien_phu')(c)&&!sm(c)&&day(c),'phu_mau',l818),
 pick('phu_mau-thien_phu-solo-sun-moon-outside-night',c=>pm('thien_phu')(c)&&!sm(c)&&!day(c),'phu_mau',l818),
 pick('phu_mau-tu_vi-solo-sun-moon-outside',c=>pm('tu_vi')(c)&&!sm(c),'phu_mau',l818),
 pick('phu_mau-thai_am+thien_dong-moon-in-palace',c=>pm('thai_am+thien_dong')(c),'phu_mau',l818),
];
const counts={tu_tuc_six_present:charts.filter(six).length,tu_tuc_hoa_ky:charts.filter(ky).length,tu_tuc_neither:charts.filter(c=>!six(c)&&!ky(c)).length,phu_mau_sun_or_moon_in_palace:charts.filter(sm).length,total:charts.length};
const payload={classification:'Real fixed-grid chart witnesses for H5 scope options; engineering evidence only; no release, no source approval, no adopted decision',gridSha256:hash(JSON.stringify(inputs)),limitations:['Placement by production engine; brightness labels are engine output, D-1 NOT adopted, shown only for context.','Day/night uses clock hour 06-17 as day; the source does not define the boundary.','Bare 殺 in L601 has no adopted definition; 忌 maps to Hóa Kỵ only if D-3 is adopted.','Option outcomes are what each option WOULD yield; none is adopted.'],counts,fixtures};
const enc=JSON.stringify(payload,null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(readFileSync(join(out,'fixtures.json'),'utf8'),enc);else writeFileSync(join(out,'fixtures.json'),enc);
console.log(JSON.stringify({sha256:hash(enc),counts,reachable:fixtures.filter(f=>!f.unreachableInFrozenGrid).length,unreachable:fixtures.filter(f=>f.unreachableInFrozenGrid).map(f=>f.id)}));
