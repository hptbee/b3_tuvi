// Witness search for the Điền Trạch decision-gated batch D2 (research tooling; no release authority). Same grid and engine casts as
// ../../v3-p2-dien-trach-units-4/tools/search-witnesses.mjs. These units are not registered (registration is outside this packet), so
// the oracle evaluates each unit's own condition / exclusion tree on the engine cast with evaluateV3Condition (no Tứ Hóa school
// guard: Hóa Kỵ read from the cast; roles that touch Hóa Kỵ avoid the disputed 庚 stem) and classifyApplicability. Expected values are the
// INTRINSIC results under the decided semantics; registeredToday records the registered path with the decisions inactive (UNRESOLVED).
//   node docs/knowledge/research/v3-p2-dien-trach-units-d2/tools/search-witnesses.mjs [--write]
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart,evaluateV3Condition,classifyApplicability} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {MAIN} from '../../v3-p2-palace-units-lib/lib.mjs';
const factsOf=(c,palace)=>{const host=c.palaces.find(p=>p.functionId===palace),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
const ST={MATCH:'MATCH',NO_MATCH:'NO_MATCH',UNRESOLVED:'UNRESOLVED'};
export function evaluate(units,input){
 const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
 if(!prepared.valid)return {cast,results:null};
 const results={};
 for(const u of units){const c=evaluateV3Condition(u.condition,prepared.handle),x=evaluateV3Condition(u.exclusion,prepared.handle);
  if(c.invalid||x.invalid)throw Error(`INVALID_TREE:${u.unitId}`);
  results[u.unitId]=classifyApplicability(c.status,x.status);}
 return {cast,results};
}
export async function search(dir){
 const mod=await import(pathToFileURL(resolve(dir,'units.src.mjs')).href),{build}=await import(pathToFileURL(resolve(dir,'build-units.mjs')).href);
 const {UNITS,PALACE,ROLE_WHY}=mod,built=build().units,found=new Map(),want=new Map();
 for(const u of UNITS)for(const [role,[pred,expected]] of Object.entries(u.roles))want.set(`${u.id}#${role}`,{u,role,pred:f=>pred(f,f.stars.filter(s=>MAIN.includes(s))),expected});
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.size)break outer;
  const input={year,month,day,hour,gender};let f;
  try{f=factsOf(castLocalChart(input).normalizedChart,PALACE);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  const fy={...f,year};const hits=[...want].filter(([k,w])=>!found.has(k)&&w.pred(fy));if(!hits.length)continue;
  const r=evaluate(built,input);if(!r.results||r.cast.calendar.certainty!=='COMPUTED')continue;
  for(const [k,w] of hits)found.set(k,{id:k,unitId:w.u.id,role:w.role,input,facts:f,expected:w.expected,actual:r.results[w.u.id],registeredToday:'UNRESOLVED',why:ROLE_WHY(w.u,w.role,w.expected)});
 }
 return [...want.keys()].map(k=>found.get(k)??{id:k,status:'NOT_FOUND'});
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const dir=fileURLToPath(new URL('../',import.meta.url));const cases=await search(dir);let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.facts?.stars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[2]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  evaluationState:'expected = INTRINSIC (decided semantics: encoded trees evaluated without the Tứ Hóa school guard, Hóa Kỵ from the cast on non-disputed stems); registeredToday = registered path with the decisions inactive (UNRESOLVED / P2_DECISION_PENDING for every role, by design)',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,registeredToday:c.registeredToday,why:c.why}))},null,2)+'\n');
}
