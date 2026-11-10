// Solo-opening variant of ../../v3-p2-palace-units-lib/tools/search-witnesses.mjs for the Điền Trạch batch-4 packet (research tooling;
// no release authority). Same grid and engine oracle; roles are fixed before the search (see ROLES in units.src.mjs).
//   node docs/knowledge/research/v3-p2-dien-trach-units-4/tools/search-witnesses.mjs [--write]
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {loadP2Palaces} from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2Palaces.js';
import {evaluateP2CrossWaveCells} from '../../../../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {MAIN,SAT6} from '../../v3-p2-palace-units-lib/lib.mjs';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const factsOf=(c,palace)=>{const host=c.palaces.find(p=>p.functionId===palace),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
export function roles(u){
 const mains=f=>f.stars.filter(s=>MAIN.includes(s)),r={};
 for(const [role,[pred,expected]] of Object.entries(u.roles))r[role]=[f=>pred(f,mains(f)),expected];
 return r;
}
export function evaluator(palace,ids,root=ROOT){
 const loaded=loadP2Palaces(root);
 return input=>{
  const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  if(!prepared.valid)return {cast,results:null};
  const hosts=[...new Set(loaded.inventory.filter(i=>ids.includes(i.unitId)).map(i=>i.starId))];
  const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,hosts.map(starId=>({starId,palaceId:palace})),{calendarCertainty:cast.calendar.certainty});
  const results={};
  if(out.valid&&out.state==='evaluated')for(const c of out.cells)for(const x of c.units)if(ids.includes(x.unitId))results[x.unitId]=x.applicability;
  return {cast,results};
 };
}
export async function search(dir,root=ROOT){
 const mod=await import(pathToFileURL(resolve(dir,'units.src.mjs')).href);
 const {UNITS,PALACE,ROLE_WHY}=mod;
 const plan=UNITS;
 const ev=evaluator(PALACE,UNITS.map(u=>u.id),root),found=new Map(),want=new Map();
 for(const u of plan)for(const [role,[pred,expected]] of Object.entries(roles(u)))want.set(`${u.id}#${role}`,{u,role,pred,expected});
 want.set(`${PALACE}#vcd`,{u:null,role:'vcd',pred:f=>!f.stars.some(s=>MAIN.includes(s)),expected:null});
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.size)break outer;
  const input={year,month,day,hour,gender};let f;
  try{f=factsOf(castLocalChart(input).normalizedChart,PALACE);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  const hits=[...want].filter(([k,w])=>!found.has(k)&&w.pred(f));if(!hits.length)continue;
  const r=ev(input);if(!r.results||r.cast.calendar.certainty!=='COMPUTED')continue;
  for(const [k,w] of hits){const a=w.u?r.results[w.u.id]:null;
   found.set(k,{id:k,unitId:w.u?.id??null,role:w.role,input,facts:f,expected:w.expected,actual:a?a.result:null,conventions:a?a.conventions:null,why:w.u?ROLE_WHY(w.u,w.role,w.expected):`No main star in the ${PALACE} palace (vô chính diệu): no unit of this packet can apply.`});}
 }
 return [...want.keys()].map(k=>found.get(k)??{id:k,status:'NOT_FOUND'});
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const dir=fileURLToPath(new URL('../',import.meta.url));const cases=await search(dir);let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.conventions),JSON.stringify(c.facts?.stars),JSON.stringify(c.facts?.oppositeStars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[2]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,why:c.why}))},null,2)+'\n');
}
