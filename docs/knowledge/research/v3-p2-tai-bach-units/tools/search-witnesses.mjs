// Deterministic engine-cast witness search for the Tài Bạch batch-1 units (research tooling; no release authority).
//   node docs/knowledge/research/v3-p2-tai-bach-units/tools/search-witnesses.mjs [--write]
// Scans a fixed seeded grid of local births, casts each with the production engine, evaluates the four units through the
// published-style registry (complete Ref001/legacy corpus + the Tài Bạch handles) and keeps the first chart per role.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadP2TaiBach} from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2TaiBach.js';
import {evaluateP2CrossWaveCells} from '../../../../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {UNITS} from '../units.src.mjs';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const MALEFICS=['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep'];
export function evaluator(root=ROOT){
 const loaded=loadP2TaiBach(root);
 return input=>{
  const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  if(!prepared.valid)return {cast,results:null};
  const host=cast.normalizedChart.palaces.find(p=>p.functionId==='tai_bach');
  const opp=cast.normalizedChart.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
  const cells=[...new Set(UNITS.map(u=>u.host))].map(starId=>({starId,palaceId:'tai_bach'}));
  const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,cells,{calendarCertainty:cast.calendar.certainty});
  const results={};
  if(out.valid&&out.state==='evaluated')for(const c of out.cells)for(const u of c.units)if(UNITS.some(x=>x.id===u.unitId))results[u.unitId]=u.applicability;
  const facts={branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};
  return {cast,facts,results,state:out.state};
 };
}
// Role predicates on the observed facts (the engine is the placement oracle; nothing is hand-placed).
const ROLES={
 positive:(u,f)=>f.stars.includes(u.host)&&f.stars.includes(u.cohost)&&!f.stars.some(s=>MALEFICS.includes(s)),
 positive_with_malefic:(u,f)=>f.stars.includes(u.host)&&f.stars.includes(u.cohost)&&f.stars.some(s=>MALEFICS.includes(s)),
 negative_wrong_cohost:(u,f)=>f.stars.includes(u.host)&&!f.stars.includes(u.cohost)&&f.stars.some(s=>s!==u.host&&['tu_vi','thien_phu','thien_tuong','vu_khuc','liem_trinh','tham_lang','that_sat','pha_quan','thien_co','thai_am','thai_duong','thien_dong','cu_mon','thien_luong'].includes(s)),
 negative_solo_host:(u,f)=>f.stars.includes(u.host)&&!f.stars.some(s=>s!==u.host&&['tu_vi','thien_phu','thien_tuong','vu_khuc','liem_trinh','tham_lang','that_sat','pha_quan','thien_co','thai_am','thai_duong','thien_dong','cu_mon','thien_luong'].includes(s)),
};
const factsOf=input=>{const c=castLocalChart(input).normalizedChart,host=c.palaces.find(p=>p.functionId==='tai_bach'),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
const MAIN=['tu_vi','thien_phu','thien_tuong','vu_khuc','liem_trinh','tham_lang','that_sat','pha_quan','thien_co','thai_am','thai_duong','thien_dong','cu_mon','thien_luong'];
export function search(root=ROOT){
 const ev=evaluator(root),found=new Map();
 const want=[...UNITS.flatMap(u=>Object.keys(ROLES).map(r=>`${u.id}#${r}`)),'tai_bach#vcd'];
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.length)break outer;
  const input={year,month,day,hour,gender};let f;try{f=factsOf(input);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  const hits=[];for(const u of UNITS)for(const [role,pred] of Object.entries(ROLES)){const key=`${u.id}#${role}`;if(want.includes(key)&&!found.has(key)&&pred(u,f))hits.push([u,role,key]);}
  const vcd=!found.has('tai_bach#vcd')&&!f.stars.some(s=>MAIN.includes(s));
  if(!hits.length&&!vcd)continue;
  const r=ev(input);if(!r.results||r.cast.calendar.certainty!=='COMPUTED')continue;
  if(vcd)found.set('tai_bach#vcd',{id:'tai_bach#vcd',unitId:null,role:'vcd',input,facts:f,actual:null,conventions:null});
  for(const [u,role,key] of hits){const a=r.results[u.id];found.set(key,{id:key,unitId:u.id,role,input,facts:f,actual:a?a.result:null,conventions:a?a.conventions.map(c=>c.id??c.convention??c):null});console.error('found',key,a?.result);}
 }
 return {want,cases:want.map(k=>found.get(k)??{id:k,status:'NOT_FOUND'})};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const r=search();
 for(const c of r.cases)console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.conventions),JSON.stringify(c.facts?.stars));
 const EXPECT={positive:'APPLIES',positive_with_malefic:'APPLIES',negative_wrong_cohost:'DOES_NOT_APPLY',negative_solo_host:'DOES_NOT_APPLY',vcd:null};
 const WHY={positive:'Host and co-host share Tài Bạch: the clause holds (no exclusion is stated).',positive_with_malefic:'Host and co-host share Tài Bạch with a malefic present: the clause states no exclusion, so it still holds.',
  negative_wrong_cohost:'The host is in Tài Bạch with another main star, not the named co-host: the clause does not apply.',negative_solo_host:'The host is alone among main stars in Tài Bạch: the clause does not apply.',
  vcd:'Tài Bạch holds no main star (vô chính diệu): no Tài Bạch batch-1 unit can apply.'};
 for(const c of r.cases){if(c.status)throw Error('WITNESS_MISSING:'+c.id);if(EXPECT[c.role]!==c.actual)throw Error('WITNESS_EXPECTATION:'+c.id+':'+c.actual);}
 if(process.argv[2]==='--write')writeFileSync(new URL('../witness-inputs.json',import.meta.url),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  cases:r.cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:EXPECT[c.role],why:WHY[c.role]}))},null,2)+'\n');
}
