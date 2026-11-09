// Witness search for the Huynh Đệ d2 packet (research tooling; no release authority). Same grid and engine cast as
// ../../v3-p2-dien-trach-units-4/tools/search-witnesses.mjs. The packet is not registered (palace-registry-pins is shared and not touched),
// so the oracle is the SAME V3 evaluator run on the unit's own condition / exclusion trees (evaluateUnboundV3Condition + classifyApplicability):
// the intrinsic result of the unit as encoded. Under the registered pipeline with MDC-P2SETS/1 not active the decision gate adds
// P2_DECISION_NOT_ACTIVE reasons to this same baseline (domainContractBatch.p2PendingOutcome); alternatives are not evaluated here.
//   node docs/knowledge/research/v3-p2-huynh-de-units-d2/tools/search-witnesses.mjs [--write]
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart,evaluateUnboundV3Condition,classifyApplicability} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {MAIN,clean} from '../../v3-p2-palace-units-lib/lib.mjs';
const factsOf=(c,palace)=>{const host=c.palaces.find(p=>p.functionId===palace),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
export function evaluate(u,input){
 const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
 if(!prepared.valid)return {cast,result:null};
 const c=evaluateUnboundV3Condition(clean(u.condition),prepared.handle,'condition'),x=evaluateUnboundV3Condition(clean(u.exclusion),prepared.handle,'exclusion');
 return {cast,result:c.invalid||x.invalid?'INVALID':classifyApplicability(c.status,x.status)};
}
export async function search(dir){
 const {UNITS,PALACE,ROLE_WHY}=await import(pathToFileURL(resolve(dir,'units.src.mjs')).href);
 const want=new Map(),found=new Map();
 for(const u of UNITS)for(const [role,[pred,expected]] of Object.entries(u.roles))want.set(`${u.id}#${role}`,{u,role,pred:f=>pred(f,f.stars.filter(s=>MAIN.includes(s))),expected});
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.size)break outer;
  const input={year,month,day,hour,gender};let f;
  try{f=factsOf(castLocalChart(input).normalizedChart,PALACE);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  for(const [k,w] of want){if(found.has(k)||!w.pred(f))continue;
   const r=evaluate(w.u,input);if(r.result===null||r.cast.calendar.certainty!=='COMPUTED')continue;
   found.set(k,{id:k,unitId:w.u.id,role:w.role,input,facts:f,expected:w.expected,actual:r.result,why:ROLE_WHY(w.u,w.role,w.expected)});}
 }
 return [...want.keys()].map(k=>found.get(k)??{id:k,status:'NOT_FOUND'});
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const dir=fileURLToPath(new URL('../',import.meta.url));const cases=await search(dir);let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.facts?.stars),JSON.stringify(c.facts?.oppositeStars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[2]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  oracle:'UNBOUND_V3_EVALUATOR_INTRINSIC (decisions encoded explicitly; MDC-P2SETS/1 not active; alternatives not evaluated)',
  registeredPathToday:'UNRESOLVED for every role (pending unit: every determinate result becomes UNRESOLVED / P2_DECISION_PENDING while MDC-P2SETS/1 is inactive, by design); expected = intrinsic decided-semantics result',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,registeredPathToday:'UNRESOLVED',why:c.why}))},null,2)+'\n');
}
