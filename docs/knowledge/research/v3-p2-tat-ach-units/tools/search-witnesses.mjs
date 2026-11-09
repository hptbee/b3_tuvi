// Deterministic engine-cast witness search for the Tật Ách batch-1 packet (solo openings; adapted from the Thiên Di batch-2 tool, evaluated
// through the palace-family registry like ../../v3-p2-palace-units-lib/tools/search-witnesses.mjs). Research tooling; no release authority.
//   node docs/knowledge/research/v3-p2-tat-ach-units/tools/search-witnesses.mjs <packet-dir> [--write]
// Scans a fixed grid of local births, casts each with the production engine, evaluates the packet's units through the published-style
// registry and keeps the first chart per role. The engine is the placement oracle; each role's expected result is fixed before the search.
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {evaluator} from '../../v3-p2-palace-units-lib/tools/search-witnesses.mjs';
import {castLocalChart} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {MAIN,SAT6} from '../../v3-p2-palace-units-lib/lib.mjs';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const PALACE='tat_ach',SUPPORT=['van_xuong','van_khuc','ta_phu','huu_bat','loc_ton'];
const factsOf=c=>{const host=c.palaces.find(p=>p.functionId===PALACE),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
/** Role predicates on observed facts. u.tailStars = own-tail exclusion stars (FAVOURABLE units), [] for OPEN units. */
export function roles(u){
 const mains=f=>f.stars.filter(s=>MAIN.includes(s)),own=u.tailStars,fav=own.length>0;
 const pattern=f=>{const ms=mains(f);return ms.length===1&&ms[0]===u.host;};
 const cleanHost=f=>!f.stars.some(s=>SAT6.includes(s)||SUPPORT.includes(s));
 const r={positive:[f=>pattern(f)&&cleanHost(f)&&!f.oppositeStars.some(s=>own.includes(s)),'APPLIES']};
 if(fav){
  r.excluded_malefic=[f=>pattern(f)&&f.stars.some(s=>own.includes(s)),'EXCLUDED'];
  r.opposite_only_malefic=[f=>pattern(f)&&cleanHost(f)&&f.oppositeStars.some(s=>own.includes(s)),'APPLIES_UNDER_CONVENTION'];
  r.supporting_arm=[f=>pattern(f)&&!f.stars.some(s=>own.includes(s))&&f.stars.includes('loc_ton'),'UNRESOLVED'];
  r.support_agrees=[f=>pattern(f)&&!f.stars.some(s=>SAT6.includes(s)||s==='loc_ton')&&f.stars.some(s=>SUPPORT.includes(s))&&!f.oppositeStars.some(s=>own.includes(s)),'APPLIES'];
  const rest=SAT6.filter(s=>!own.includes(s));
  if(rest.length)r.unnamed_malefic=[f=>pattern(f)&&!f.stars.some(s=>own.includes(s))&&f.stars.some(s=>rest.includes(s)),'UNRESOLVED'];
 }else{
  r.malefic_open=[f=>pattern(f)&&f.stars.some(s=>SAT6.includes(s)),'UNRESOLVED'];
  r.supporting_arm=[f=>pattern(f)&&!f.stars.some(s=>SAT6.includes(s))&&f.stars.some(s=>SUPPORT.includes(s)),'UNRESOLVED'];
  r.opposite_only_malefic=[f=>pattern(f)&&cleanHost(f)&&f.oppositeStars.some(s=>SAT6.includes(s)),'APPLIES'];
 }
 r.wrong_host=[f=>!f.stars.includes(u.host)&&mains(f).length>0,'DOES_NOT_APPLY'];
 r.listed_cohost=[f=>mains(f).includes(u.host)&&mains(f).length>1&&!u.openCohosts.some(s=>mains(f).includes(s)),'DOES_NOT_APPLY'];
 for(const s of u.openCohosts)r[`open_cohost_${s}`]=[f=>mains(f).includes(u.host)&&mains(f).includes(s)&&cleanHost(f)&&!f.oppositeStars.some(x=>own.includes(x)),'UNRESOLVED'];
 return r;
}
const VCD='Tật Ách holds no main star (vô chính diệu): no unit of this packet can apply.';
const WHY=({u,role,expected})=>({
 positive:`The host is alone among main stars in Tật Ách, with none of the six malefics or the supporting stars there${u.tailStars.length?' and none of its exclusion stars opposite':''}: ${expected}, convention-free.`,
 excluded_malefic:'The host is alone and one of the stars of its own tail is in Tật Ách: EXCLUDED.',
 opposite_only_malefic:u.tailStars.length?'The host is alone; an exclusion star sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.':'The host is alone; a malefic sits only in the opposite palace. The unit has no own malefic exclusion to extend, so it APPLIES.',
 supporting_arm:u.tailStars.length?'The host is alone with Lộc Tồn in Tật Ách (J2:682 少年多災, not reconciled) and no own-tail star: UNRESOLVED, withheld.':'The host is alone with a supporting star in Tật Ách and no malefic: the CO-1 lines J2:678-682 are live and not reconciled: UNRESOLVED, withheld.',
 support_agrees:'The host is alone with Văn Xương, Văn Khúc, Tả Phù or Hữu Bật (災少 / 平和 / 逢災有救, agreeing) and no malefic or Lộc Tồn: no arm fires, APPLIES.',
 unnamed_malefic:'The host is alone with a malefic its own tail does not name (Đà La J2:683, Hỏa Tinh) in Tật Ách: the CO-1 arm is not reconciled: UNRESOLVED, withheld.',
 malefic_open:'The host is alone with one of the six malefics in Tật Ách: the opening has no exclusion-type tail and the CO-1 malefic lines are live, so the unit is UNRESOLVED and withheld.',
 wrong_host:'The host star is not in Tật Ách: the unit does not apply.',
 listed_cohost:'The host shares Tật Ách with a main star for which its entry lists a pair clause: that clause governs (SCOPE-1 REPLACE), so the opening does not apply.',
}[role]??`The host shares Tật Ách with a main star for which its entry lists no variant: the reach of the opening is open (SCOPE-1), ${expected}.`);
export async function search(dir,root=ROOT){
 const {UNITS,WITNESS_PLAN}=await import(pathToFileURL(resolve(dir,'units.src.mjs')).href);
 const plan=UNITS.map(u=>({...u,...WITNESS_PLAN[u.id]}));
 const ev=evaluator(PALACE,UNITS.map(u=>u.id),root),found=new Map(),want=new Map();
 for(const u of plan)for(const [role,[pred,expected]] of Object.entries(roles(u)))want.set(`${u.id}#${role}`,{u,role,pred,expected});
 want.set(`${PALACE}#vcd`,{u:null,role:'vcd',pred:f=>!f.stars.some(s=>MAIN.includes(s)),expected:null});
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
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const dir=resolve(process.argv[2]);const cases=await search(dir);let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),c.actual,JSON.stringify(c.conventions),JSON.stringify(c.facts?.stars));
  if(c.status||c.expected!==c.actual){bad++;console.error('MISMATCH',c.id,c.status??c.actual,'expected',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[3]==='--write')writeFileSync(resolve(dir,'witness-inputs.json'),JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.expected,why:c.why}))},null,2)+'\n');
}
