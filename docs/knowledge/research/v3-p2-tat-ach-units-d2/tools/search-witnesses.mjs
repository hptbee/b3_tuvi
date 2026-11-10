// Deterministic engine-cast witness search for the Tật Ách d2 packet (decision-gated Cự Môn opening; adapted from
// ../../v3-p2-tat-ach-units/tools/search-witnesses.mjs). Research tooling; no release authority; writes nothing outside this packet.
//   node docs/knowledge/research/v3-p2-tat-ach-units-d2/tools/search-witnesses.mjs [--write]
// Registered as family tatachd2 (palace-registry-pins.v1.json). Each evaluation runs in a child process that
// serves an in-memory registration of this packet beside the pinned families (fs.readFileSync overlay, syncBuiltinESMExports), so the
// production compiler, preparation and evaluator run unchanged:
//   - variant 'pending': the packet as built (READY_PENDING_DECISION, blockers [MDC-D3/1#L-10]); no decision key is active on this branch,
//     so this is what the repo computes today -> `expected`.
//   - variant 'decided': the same unit with encodeStatus READY / blockers [] (the would-be result once the key is active) ->
//     `expectedWhenDecided`. Activation itself never happens here.
import {writeFileSync,readFileSync} from 'node:fs';
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const ROOT=fileURLToPath(new URL('../../../../../',import.meta.url));
const DIR=fileURLToPath(new URL('../',import.meta.url));
const PACKET_REF='docs/knowledge/research/v3-p2-tat-ach-units-d2/tat-ach-units.json';
const PALACE='tat_ach',SUPPORT=['van_xuong','van_khuc','ta_phu','huu_bat','loc_ton'];
const SAT6=['kinh_duong','da_la','hoa_tinh','linh_tinh','dia_khong','dia_kiep'];
const MAIN=['tu_vi','thien_phu','thien_tuong','vu_khuc','liem_trinh','tham_lang','that_sat','pha_quan','thien_co','thai_am','thai_duong','thien_dong','cu_mon','thien_luong'];
const factsOf=c=>{const host=c.palaces.find(p=>p.functionId===PALACE),opp=c.palaces.find(p=>p.branchId===(host.branchId+5)%12+1);
 return {branchId:host.branchId,stars:host.stars.map(s=>s.starId),oppositeBranchId:opp.branchId,oppositeStars:opp.stars.map(s=>s.starId)};};
/** Role predicates on observed facts (fixed before the search) and the would-be result once MDC-D3/1#L-10 is active. */
export function roles(u){
 const mains=f=>f.stars.filter(s=>MAIN.includes(s));
 const pattern=f=>{const ms=mains(f);return ms.length===1&&ms[0]===u.host;};
 const cleanHost=f=>!f.stars.some(s=>SAT6.includes(s)||SUPPORT.includes(s));
 const ji=f=>f.stars.includes('hoa_ky');
 const r={
  positive:[f=>pattern(f)&&cleanHost(f)&&!ji(f),'APPLIES'],
  ji_on_host:[f=>pattern(f)&&cleanHost(f)&&ji(f),'UNRESOLVED'],
  malefic_open:[f=>pattern(f)&&f.stars.some(s=>SAT6.includes(s))&&!ji(f),'UNRESOLVED'],
  tail_yang_huo:[f=>pattern(f)&&f.stars.some(s=>s==='kinh_duong'||s==='hoa_tinh')&&!ji(f),'UNRESOLVED'],
  supporting_arm:[f=>pattern(f)&&!f.stars.some(s=>SAT6.includes(s))&&f.stars.some(s=>SUPPORT.includes(s))&&!ji(f),'UNRESOLVED'],
  opposite_only_malefic:[f=>pattern(f)&&cleanHost(f)&&!ji(f)&&f.oppositeStars.some(s=>SAT6.includes(s)),'APPLIES'],
  opposite_only_ji:[f=>pattern(f)&&cleanHost(f)&&!ji(f)&&f.oppositeStars.includes('hoa_ky'),'APPLIES'],
  wrong_host:[f=>!f.stars.includes(u.host)&&mains(f).length>0,'DOES_NOT_APPLY'],
  listed_cohost:[f=>mains(f).includes(u.host)&&mains(f).length>1&&!u.openCohosts.some(s=>mains(f).includes(s)),'DOES_NOT_APPLY'],
 };
 for(const s of u.openCohosts)r[`open_cohost_${s}`]=[f=>mains(f).includes(u.host)&&mains(f).includes(s)&&cleanHost(f)&&!ji(f),'UNRESOLVED'];
 return r;
}
const WHY={
 positive:'Cự Môn is alone among main stars in Tật Ách with no malefic, no supporting star and no Hóa Kỵ there: once MDC-D3/1#L-10 is active the opening APPLIES (convention-free).',
 ji_on_host:'Cự Môn is alone and clean, and a star in Tật Ách carries natal Hóa Kỵ (all registered tables agree for this stem): the end tail 加忌有耳目之憂 fires and the unit is UNRESOLVED, withheld (the ear/eye reading is not weakened into the plain opening).',
 malefic_open:'Cự Môn is alone with one of the six malefics in Tật Ách: the opening has no exclusion-type tail and the CO-1 malefic lines are live: UNRESOLVED, withheld.',
 tail_yang_huo:'Cự Môn is alone with Kình Dương or Hỏa Tinh in Tật Ách: the own tail 加羊火酒免之疾 intensifies and is not encoded: UNRESOLVED, withheld.',
 supporting_arm:'Cự Môn is alone with a supporting star and no malefic in Tật Ách: the CO-1 lines J2:678-682 are live and not reconciled: UNRESOLVED, withheld.',
 opposite_only_malefic:'Cự Môn is alone and clean; a malefic sits only in the opposite palace. The unit has no own malefic exclusion to extend, so it APPLIES once decided.',
 opposite_only_ji:'Cự Môn is alone and clean; Hóa Kỵ sits only in the opposite palace. 加忌 is a host-palace tail (加 = in the palace), so the unit APPLIES once decided.',
 wrong_host:'Cự Môn is not in Tật Ách: the unit does not apply.',
 listed_cohost:'Cự Môn shares Tật Ách with Thái Dương or Thiên Đồng, for which its entry lists a pair clause: that clause governs (SCOPE-1 REPLACE), so the opening does not apply.',
 open_cohost_thien_co:'Cự Môn shares Tật Ách with Thiên Cơ, for which its entry lists no variant: the reach of the opening is open (SCOPE-1): UNRESOLVED.',
};
const VCD='Tật Ách holds no main star (vô chính diệu): no unit of this packet can apply.';
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
/** Child process: install the registration overlay, then evaluate the listed inputs. */
async function child(variant,inputs){
 const {build}=await import(pathToFileURL(DIR+'build-units.mjs').href);
 const {reviewedDigest}=await import(pathToFileURL(ROOT+'backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js').href);
 const packet=build({decided:variant==='decided'}),text=JSON.stringify(packet,null,2)+'\n';
 const pinsPath=ROOT+'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json';
 const pins=JSON.parse(readFileSync(pinsPath,'utf8')),base=pins.families.find(f=>f.palace===PALACE);
 pins.files[PACKET_REF]=sha(text);
 pins.families=pins.families.filter(f=>f.packetRef!==PACKET_REF);
 pins.families.push({...base,id:'tatachd2',packetRef:PACKET_REF,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),packet:reviewedDigest(packet),
  units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))});
 const orig=fs.readFileSync,norm=p=>String(p instanceof URL?fileURLToPath(p):p).replaceAll('\\','/');
 fs.readFileSync=function(p,...a){const n=norm(p);
  if(n.endsWith('interpretationV3/palace-registry-pins.v1.json')){const s=JSON.stringify(pins);return a.length?s:Buffer.from(s);}
  if(n.endsWith(PACKET_REF))return a.length?text:Buffer.from(text);
  return orig.call(this,p,...a);};
 syncBuiltinESMExports();
 const B=ROOT+'backend/src/';
 const {loadP2Palaces}=await import(pathToFileURL(B+'knowledge/semantics/interpretationV3/p2Palaces.js').href);
 const {evaluateP2CrossWaveCells}=await import(pathToFileURL(B+'knowledge/semantics/interpretationV3/crossWave.js').href);
 const {castLocalChart,LOCAL_PROFILE}=await import(pathToFileURL(B+'knowledge/semantics/interpretationV3/natalCast.js').href);
 const {prepareV3Chart}=await import(pathToFileURL(B+'knowledge/semantics/interpretationV3/applicability.js').href);
 const {hourBranchIndex}=await import(pathToFileURL(B+'engine/hourBranch.js').href);
 const loaded=loadP2Palaces(ROOT),ids=packet.units.map(u=>u.unitId);
 return inputs.map(input=>{
  const cast=castLocalChart(input),prepared=prepareV3Chart(cast.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  if(!prepared.valid)return null;
  const out=evaluateP2CrossWaveCells([loaded.registry],prepared.handle,packet.units.map(u=>({starId:u.starId,palaceId:PALACE})),{calendarCertainty:cast.calendar.certainty});
  const res={};if(out.valid&&out.state==='evaluated')for(const c of out.cells)for(const x of c.units)if(ids.includes(x.unitId))res[x.unitId]=x.applicability.result;
  return res;
 });
}
const run=(variant,inputs)=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--child',variant],{input:JSON.stringify(inputs),encoding:'utf8',maxBuffer:64<<20}));
export async function search(){
 const {UNITS,WITNESS_PLAN}=await import(pathToFileURL(DIR+'units.src.mjs').href);
 const {castLocalChart}=await import(pathToFileURL(ROOT+'backend/src/knowledge/semantics/interpretationV3/natalCast.js').href);
 const plan=UNITS.map(u=>({...u,...WITNESS_PLAN[u.id]})),want=new Map(),found=new Map();
 for(const u of plan)for(const [role,[pred,expected]] of Object.entries(roles(u)))want.set(`${u.id}#${role}`,{u,role,pred,expected});
 want.set(`${PALACE}#vcd`,{u:null,role:'vcd',pred:f=>!f.stars.some(s=>MAIN.includes(s)),expected:null});
 outer:for(let year=1960;year<=2010;year++)for(let month=1;month<=12;month++)for(let day=1;day<=28;day+=3)for(let hour=0;hour<24;hour+=2)for(const gender of [1,-1]){
  if(found.size>=want.size)break outer;
  const input={year,month,day,hour,gender};let f,cast;
  try{cast=castLocalChart(input);f=factsOf(cast.normalizedChart);}catch(e){if(e.message!=='INVALID_CALENDAR_INPUT')throw e;continue;}
  if(cast.calendar.certainty!=='COMPUTED')continue;
  for(const [k,w] of want)if(!found.has(k)&&w.pred(f))found.set(k,{id:k,unitId:w.u?.id??null,role:w.role,input,facts:f,expectedWhenDecided:w.expected,why:w.u?WHY[w.role]:VCD});
 }
 const cases=[...want.keys()].map(k=>found.get(k)??{id:k,status:'NOT_FOUND'});
 const inputs=cases.map(c=>c.input??{year:2000,month:1,day:1,hour:0,gender:1});
 const today=run('pending',inputs),decided=run('decided',inputs);
 return cases.map((c,i)=>c.status?c:{...c,expected:c.unitId?today[i]?.[c.unitId]??null:null,actualWhenDecided:c.unitId?decided[i]?.[c.unitId]??null:null});
}
if(process.argv[2]==='--child'){
 const inputs=JSON.parse(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(await child(process.argv[3],inputs)));
}else if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const cases=await search();let bad=0;
 for(const c of cases){console.log(c.id,c.status??'',JSON.stringify(c.input??null),'today',c.expected,'decided',c.actualWhenDecided,JSON.stringify(c.facts?.stars));
  if(c.status||c.expectedWhenDecided!==c.actualWhenDecided||(c.unitId&&c.expected!=='UNRESOLVED')){bad++;console.error('MISMATCH',c.id,c.status??c.actualWhenDecided,'expected',c.expectedWhenDecided,'today',c.expected);}}
 if(bad)process.exit(1);
 if(process.argv[2]==='--write')writeFileSync(DIR+'witness-inputs.json',JSON.stringify({schema:'b3.p2-engine-cast-witnesses/1',evidenceClass:'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
  state:'expected = intrinsic result under the decided semantics (overlay evaluation with the unit READY); registeredToday = registered-path result today (MDC-D3/1#L-10 not active: every determinate result is UNRESOLVED / P2_DECISION_PENDING)',
  cases:cases.map(c=>({id:c.id,unitId:c.unitId,role:c.role,input:c.input,facts:c.facts,expected:c.unitId?c.expectedWhenDecided:null,registeredToday:c.expected,why:c.why}))},null,2)+'\n');
}
