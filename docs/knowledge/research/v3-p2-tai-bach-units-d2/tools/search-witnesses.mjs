// Engine-cast witness search for the Tài Bạch d2 packet (research tooling; no release authority). Same grid as
// ../../v3-p2-palace-units-lib/tools/search-witnesses.mjs, but the oracle is the repo evaluator run directly on each unit's primary
// condition / exclusion trees (applicability.evaluateUnboundV3Condition, school guard ON, + classifyApplicability): these units are
// not registered (palace-registry-pins is a shared file), so the registry path cannot evaluate them. Decisions are NOT active and
// convention alternatives / the P2_DECISION_PENDING downgrade are not evaluated: expected = the primary intrinsic result today.
// Roles and expected results are fixed before the search (units.src.mjs); a mismatch fails.
//   node docs/knowledge/research/v3-p2-tai-bach-units-d2/tools/search-witnesses.mjs [--write]
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart,evaluateUnboundV3Condition,evaluateV3Condition,classifyApplicability} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {MAIN,clean} from '../../v3-p2-palace-units-lib/lib.mjs';
import {UNITS,PALACE,ROLE_WHY} from '../units.src.mjs';
const factsOf=(c,palace)=>{const host=c.palaces.find(p=>p.functionId===palace),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
export function evaluate(u,input){
 const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
 if(!prepared.valid)return {cast,result:null};
 const c=evaluateUnboundV3Condition(clean(u.condition),prepared.handle,'condition'),e=evaluateUnboundV3Condition(clean(u.exclusion),prepared.handle,'exclusion');
 const ci=evaluateV3Condition(clean(u.condition),prepared.handle),ei=evaluateV3Condition(clean(u.exclusion),prepared.handle);
 return {cast,result:classifyApplicability(ci.status,ei.status),today:classifyApplicability(c.status,e.status)};
}
export function search(){
 const want=new Map(),found=new Map();
 for(const u of UNITS)for(const [role,[pred,expected]] of Object.entries(u.roles))want.set(`${u.id}#${role}`,{u,role,pred:(f,i)=>pred(f,f.stars.filter(s=>MAIN.includes(s)),i),expected});
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.size)break outer;
  const input={year,month,day,hour,gender};let f,cast;
  try{cast=castLocalChart(input);f=factsOf(cast.normalizedChart,PALACE);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  if(cast.calendar.certainty!=='COMPUTED')continue;
  for(const [k,w] of want){if(found.has(k)||!w.pred(f,input))continue;
   const r=evaluate(w.u,input);if(!r.result)continue;
   found.set(k,{id:k,unitId:w.u.id,role:w.role,input,facts:f,expected:w.expected,actual:r.result,primaryTreeToday:r.today,why:ROLE_WHY(w.u,w.role,w.expected)});}
 }
 return [...want.keys()].map(k=>found.get(k)??{id:k,status:'NOT_FOUND'});
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const dir=fileURLToPath(new URL('../',import.meta.url));const cases=search();let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.facts?.stars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[2]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  oracle:'INTRINSIC_DECIDED_SEMANTICS (primary trees, Hóa Kỵ leaf as host presence, non-庚 years where it decides); primaryTreeToday = school guard on, decisions inactive; registeredPathToday = UNRESOLVED / P2_DECISION_PENDING for every role by design',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,primaryTreeToday:c.primaryTreeToday,registeredPathToday:'UNRESOLVED',why:c.why}))},null,2)+'\n');
}
