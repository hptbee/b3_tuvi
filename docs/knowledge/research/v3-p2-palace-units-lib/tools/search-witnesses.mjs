// Deterministic engine-cast witness search for a P2 palace-family packet (research tooling; no release authority).
//   node docs/knowledge/research/v3-p2-palace-units-lib/tools/search-witnesses.mjs <packet-dir> [--write]
// Scans a fixed grid of local births, casts each with the production engine, evaluates the packet's units through the published-style
// registry (complete Ref001/legacy corpus + every pinned palace-family handle) and keeps the first chart per role. The engine is the
// placement oracle; nothing is hand-placed. Each role's expected result is fixed here, before the search; a mismatch fails.
// Roles (u.tailStars = the six-malefic exclusion when the unit carries an own / co-host end tail, else []):
//  positive (APPLIES), excluded_malefic / opposite_only_malefic (tail units), supporting arms (unit.armRoles from units.src.mjs),
//  wrong_host, wrong_cohost, solo_host (DOES_NOT_APPLY).
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {loadP2Palaces} from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2Palaces.js';
import {evaluateP2CrossWaveCells} from '../../../../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {MAIN,SAT6} from '../lib.mjs';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const factsOf=(c,palace)=>{const host=c.palaces.find(p=>p.functionId===palace),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
export function roles(u,support){
 const mains=f=>f.stars.filter(s=>MAIN.includes(s)),own=u.tailStars;
 const pattern=f=>{const ms=mains(f);return ms.includes(u.host)&&ms.includes(u.cohost)&&(!u.branches||u.branches.includes(f.branchId));};
 const cleanHost=f=>!f.stars.some(s=>SAT6.includes(s)||support.includes(s));
 const r={positive:[f=>pattern(f)&&cleanHost(f)&&!f.oppositeStars.some(s=>SAT6.includes(s)),'APPLIES']};
 if(own.length){
  r.excluded_malefic=[f=>pattern(f)&&f.stars.some(s=>own.includes(s)),'EXCLUDED'];
  r.opposite_only_malefic=[f=>pattern(f)&&cleanHost(f)&&f.oppositeStars.some(s=>own.includes(s)),'APPLIES_UNDER_CONVENTION'];
 }
 for(const [role,[pred,expected]] of Object.entries(u.armRoles??{}))r[role]=[f=>pattern(f)&&pred(f),expected];
 r.wrong_host=[f=>!f.stars.includes(u.host)&&mains(f).length>0,'DOES_NOT_APPLY'];
 r.wrong_cohost=[f=>mains(f).includes(u.host)&&!mains(f).includes(u.cohost)&&mains(f).length>1,'DOES_NOT_APPLY'];
 r.solo_host=[f=>mains(f).length===1&&mains(f)[0]===u.host,'DOES_NOT_APPLY'];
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
 const {UNITS,WITNESS_PLAN,PALACE,SUPPORT,ROLE_WHY}=mod;
 const plan=UNITS.map(u=>({...u,...WITNESS_PLAN[u.id]}));
 const ev=evaluator(PALACE,UNITS.map(u=>u.id),root),found=new Map(),want=new Map();
 for(const u of plan)for(const [role,[pred,expected]] of Object.entries(roles(u,SUPPORT)))want.set(`${u.id}#${role}`,{u,role,pred,expected});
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
 const dir=resolve(process.argv[2]);const cases=await search(dir);let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.conventions),JSON.stringify(c.facts?.stars),JSON.stringify(c.facts?.oppositeStars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[3]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,why:c.why}))},null,2)+'\n');
}
