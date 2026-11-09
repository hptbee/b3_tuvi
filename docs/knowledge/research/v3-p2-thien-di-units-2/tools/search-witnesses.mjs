// Deterministic engine-cast witness search for the Thiên Di batch-2 packet (copied from the batch-1 tool, with the OPEN/EX4 modes) (research tooling; no release authority).
//   node docs/knowledge/research/v3-p2-thien-di-units-2/tools/search-witnesses.mjs <packet-dir> [--write]
// Scans a fixed grid of local births, casts each with the production engine, evaluates the packet's units through the published-style
// registry (complete Ref001/legacy corpus + every pinned Thiên Di handle) and keeps the first chart per role. The engine is the
// placement oracle; nothing is hand-placed. Each role's expected result is fixed here, before the search; a mismatch fails.
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {loadP2TaiBach} from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2TaiBach.js';
import {evaluateP2CrossWaveCells} from '../../../../../backend/src/knowledge/semantics/interpretationV3/crossWave.js';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart} from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../../../../../backend/src/engine/hourBranch.js';
import {MAIN,SAT6} from '../lib.mjs';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const SUPPORT=['van_xuong','van_khuc','ta_phu','huu_bat','loc_ton'];
const factsOf=c=>{const host=c.palaces.find(p=>p.functionId==='thien_di'),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
/** Role predicates on observed facts. `u.exclusionStars` = the unit's own malefic list; `u.openCohosts` = UNRESOLVED co-hosts. */
export function roles(u){
 const mains=f=>f.stars.filter(s=>MAIN.includes(s)),own=u.exclusionStars;
 const pattern=f=>{const ms=mains(f);if(!ms.includes(u.host))return false;
  if(u.cohost)return ms.includes(u.cohost)&&(!u.branches||u.branches.includes(f.branchId));
  return ms.length===1&&(!u.branches||u.branches.includes(f.branchId));};
 const cleanHost=f=>!f.stars.some(s=>SAT6.includes(s)||SUPPORT.includes(s));
 const r={
  positive:[f=>pattern(f)&&cleanHost(f)&&!f.oppositeStars.some(s=>own.includes(s)),'APPLIES'],
  excluded_malefic:[f=>pattern(f)&&f.stars.some(s=>own.includes(s)),'EXCLUDED'],
  opposite_only_malefic:[f=>pattern(f)&&cleanHost(f)&&f.oppositeStars.some(s=>own.includes(s)),'APPLIES_UNDER_CONVENTION'],
  supporting_arm:[f=>pattern(f)&&!f.stars.some(s=>SAT6.includes(s))&&f.stars.some(s=>['loc_ton'].includes(s)),'UNRESOLVED'],
  wrong_host:[f=>!f.stars.includes(u.host)&&mains(f).length>0,'DOES_NOT_APPLY'],
 };
 // Batch 2 modes. OPEN: no exclusion-type own tail, six malefics UNRESOLVED (CO-1), opposite palace irrelevant. EX4: four-malefic tail;
 // Không/Kiếp alone in the host APPLIES; with Văn Xương or Hữu Bật they are UNRESOLVED (J2:702/705 arm).
 if(u.mode==='OPEN'){delete r.excluded_malefic;r.malefic_open=[f=>pattern(f)&&f.stars.some(s=>SAT6.includes(s)),'UNRESOLVED'];r.opposite_only_malefic[1]='APPLIES';}
 if(u.mode==='EX4'){const KK=['dia_khong','dia_kiep'],OWN4=f=>f.stars.some(s=>own.includes(s));
  r.khong_kiep_only=[f=>pattern(f)&&!OWN4(f)&&f.stars.some(s=>KK.includes(s))&&!f.stars.some(s=>SUPPORT.includes(s))&&!f.oppositeStars.some(s=>own.includes(s)),'APPLIES'];
  r.khong_kiep_support=[f=>pattern(f)&&!OWN4(f)&&f.stars.some(s=>KK.includes(s))&&f.stars.some(s=>['van_xuong','huu_bat'].includes(s))&&!f.stars.includes('loc_ton'),'UNRESOLVED'];}
 if(u.cohost)r.wrong_cohost=[f=>mains(f).includes(u.host)&&!mains(f).includes(u.cohost)&&mains(f).length>1,'DOES_NOT_APPLY'];
 else if(u.openCohosts.length<3)r.wrong_cohost=[f=>mains(f).includes(u.host)&&mains(f).length>1&&!u.openCohosts.some(s=>mains(f).includes(s)),'DOES_NOT_APPLY'];
 if(u.cohost)r.solo_host=[f=>mains(f).length===1&&mains(f)[0]===u.host,'DOES_NOT_APPLY'];
 if(u.branches&&u.wrongBranch)r.wrong_branch=[f=>mains(f).includes(u.host)&&(!u.cohost||mains(f).includes(u.cohost))&&!u.branches.includes(f.branchId)&&!f.stars.some(s=>SAT6.includes(s)),'DOES_NOT_APPLY'];
 // Lộc Tồn never sits at Thìn/Tuất/Sửu/Mùi, so a pair unit fixed there has no reachable supporting-arm chart.
 if(u.noSupportingArm)delete r.supporting_arm;
 for(const s of u.openCohosts??[])r[`open_cohost_${s}`]=[f=>mains(f).includes(u.host)&&mains(f).includes(s)&&cleanHost(f)&&!f.oppositeStars.some(x=>own.includes(x)),'UNRESOLVED'];
 return r;
}
export function evaluator(root=ROOT,ids){
 const loaded=loadP2TaiBach(root);
 return input=>{
  const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  if(!prepared.valid)return {cast,results:null};
  const hosts=[...new Set(loaded.inventory.filter(i=>ids.includes(i.unitId)).map(i=>i.starId))];
  const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,hosts.map(starId=>({starId,palaceId:'thien_di'})),{calendarCertainty:cast.calendar.certainty});
  const results={};
  if(out.valid&&out.state==='evaluated')for(const c of out.cells)for(const x of c.units)if(ids.includes(x.unitId))results[x.unitId]=x.applicability;
  return {cast,results};
 };
}
export async function search(dir,root=ROOT){
 const {UNITS,WITNESS_PLAN}=await import(pathToFileURL(resolve(dir,'units.src.mjs')).href);
 const plan=UNITS.map(u=>({...u,...WITNESS_PLAN[u.id]}));
 const ev=evaluator(root,UNITS.map(u=>u.id)),found=new Map(),want=new Map();
 for(const u of plan)for(const [role,[pred,expected]] of Object.entries(roles(u)))want.set(`${u.id}#${role}`,{u,role,pred,expected});
 want.set('thien_di#vcd',{u:null,role:'vcd',pred:f=>!f.stars.some(s=>MAIN.includes(s)),expected:null});
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.size)break outer;
  const input={year,month,day,hour,gender};let f;
  try{f=factsOf(castLocalChart(input).normalizedChart);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  const hits=[...want].filter(([k,w])=>!found.has(k)&&w.pred(f));if(!hits.length)continue;
  const r=ev(input);if(!r.results||r.cast.calendar.certainty!=='COMPUTED')continue;
  for(const [k,w] of hits){const a=w.u?r.results[w.u.id]:null;
   found.set(k,{id:k,unitId:w.u?.id??null,role:w.role,input,facts:f,expected:w.expected,actual:a?a.result:null,conventions:a?a.conventions:null,why:w.u?WHY(w):VCD});}
 }
 return [...want.keys()].map(k=>found.get(k)??{id:k,status:'NOT_FOUND'});
}
const VCD='Thiên Di holds no main star (vô chính diệu): no unit of this packet can apply.';
const WHY=({u,role,expected})=>({
 positive:`${u.cohost?'Host and co-host share':'The host is alone among main stars in'} Thiên Di${u.branches?' at a stated branch':''}, with none of its exclusion stars there or opposite and none of the supporting stars of the CO-1 arms: ${expected}, convention-free.`,
 excluded_malefic:`The host pattern holds and one of the unit's exclusion stars is in Thiên Di: ${expected}.`,
 malefic_open:'The host pattern holds with one of the six malefics in Thiên Di: the entry has no exclusion-type tail and the CO-1 malefic lines are live (J2:707/708 grade-keyed, D-1), so the unit is UNRESOLVED and withheld.',
 khong_kiep_only:'The host pattern holds with Địa Không or Địa Kiếp in Thiên Di, none of the four malefics of the own tail and no CO-1 supporting star: the four-malefic tail does not name 空劫, so the unit APPLIES.',
 khong_kiep_support:'The host pattern holds with Địa Không or Địa Kiếp and Văn Xương or Hữu Bật in Thiên Di: the CO-1 arm J2:702/705 加…空劫 is not subsumed and not reconciled, so the unit is UNRESOLVED.',
 opposite_only_malefic:u.mode==='OPEN'?'The host pattern holds; a malefic sits only in the opposite palace. The unit has no own malefic exclusion to extend, so it APPLIES.':'The host pattern holds; an exclusion star sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.',
 supporting_arm:'The host pattern holds with Lộc Tồn in Thiên Di and no malefic there: the CO-1 arm (J2:706 會, zone not encoded) is UNRESOLVED, so the unit is withheld.',
 wrong_host:'The host star is not in Thiên Di: the unit does not apply.',
 wrong_cohost:u.cohost?'The host is in Thiên Di with another main star, not the named co-host: the unit does not apply.':'The host shares Thiên Di with a main star for which its entry lists a pair clause: that clause governs (SCOPE-1 REPLACE), so the opening does not apply.',
 solo_host:'The host is alone among main stars in Thiên Di: the pair unit does not apply.',
 wrong_branch:'The host pattern holds at a branch the clause does not state: the unit does not apply.',
}[role]??`The host shares Thiên Di with a main star for which its entry lists no variant: the reach of the opening is open (SCOPE-1), ${expected}.`);
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const dir=resolve(process.argv[2]);const cases=await search(dir);let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.conventions),JSON.stringify(c.facts?.stars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[3]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,why:c.why}))},null,2)+'\n');
}
