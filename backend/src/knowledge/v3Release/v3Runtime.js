// Server-side publication gate. A deploy snapshot, like existing release runtimes; no birth/result cache.
import {readV3Inputs,readV3Text,V3_PATHS,deriveV3Release} from '../../../scripts/buildV3Release.mjs';
import {REPO_ROOT} from '../../../scripts/buildStarRelease.mjs';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {canonicalJson} from '../stars/starContent.js';
import {V3_RECORD_IDS,unitIdOf,equal,requiredPairPeerOf,tokenOf} from './v3Content.js';
import {createPublishedP2Executor} from './v3Execution.js';
import {normalizedChartOf} from '../../routes/contextualRoutes.js';
import {convertB3} from '../../calendar/b3Calendar.js';
export const PUBLIC_V3_SCHEMA='b3.v3-public-interpretations/2';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const response=(availability,selection,interpretations=[],undetermined=false)=>freeze({schema:PUBLIC_V3_SCHEMA,availability,selection:{starId:selection.starId,palaceId:selection.palaceId},interpretations,undetermined});
/** Fixtures supply only server-owned input texts, never a frontend allowlist or approval boolean. */
export function createV3ReleaseRuntime(inputs,artifactText,{root=REPO_ROOT,now=Date.now(),executorFactory=createPublishedP2Executor}={}){
 const authorized=new Map();
 try{
  // Shared canonical evaluator derives permission from current exact content, registries, decisions and reports.
  const {artifact,evaluation}=deriveV3Release(inputs,{now});
  if(typeof artifactText!=='string'||!equal(parseStrictJson(artifactText),artifact))throw Error();
  for(const id of V3_RECORD_IDS){const result=evaluation.records.find(r=>r.starId===id),item=artifact.candidates.find(r=>r.candidateId===id);
   if(result?.eligible&&item?.publication==='released')authorized.set(id,freeze(JSON.parse(canonicalJson(item))));}
 }catch{/* malformed/missing/stale evidence always means no permission */}
 return createV3Interpreter(authorized.values(),{root,executorFactory});
}
/**
 * Serves already-authorized records only. Exported so tests can exercise the selection
 * logic with synthetic authorized sets the governance derivation cannot yet produce.
 * Contract /2 (INTERPRETATION_F_PUBLIC_GATEWAY.md): every authorized record of the selected
 * star and function palace is evaluated on the chart; each one whose result is an
 * unconditional, convention-free APPLIES is served, in release (artifact) order.
 * `undetermined` is true only with `released`, when at least one other authorized record of
 * the selection could not be determined on this chart (CONTESTED, UNRESOLVED, a decisive
 * convention, NOT_EVALUABLE or a failed execution). With no APPLIES item, any undetermined
 * record makes the selection `not_evaluable`; otherwise it is `no_applicable`.
 */
export function createV3Interpreter(records,{root=REPO_ROOT,executorFactory=createPublishedP2Executor}={}){
 const all=[...records].map(r=>freeze(structuredClone(r)));
 // Atomic pair: a record whose same-chart pair is read from two entries is served only while its peer is authorized too.
 const ids=new Set(all.map(r=>r.candidateId));
 // A noncanonical id is not a pair member here; the per-selection checks below keep failing it closed as before.
 const peerOf=r=>{try{return requiredPairPeerOf(unitIdOf(r.candidateId));}catch{return null;}};
 const authorized=Object.freeze(all.filter(r=>{const peer=peerOf(r);return peer===null||ids.has(tokenOf(peer));}));let executor=null;
 return Object.freeze({
  releasedCount:()=>authorized.length,
  interpret(input,selection){
   if(!authorized.length)return response('none_released',selection);
   const matches=authorized.filter(r=>r.publicContent.starId===selection.starId&&r.publicContent.palace===selection.palaceId);
   if(!matches.length)return response('no_applicable',selection);
   try{
    const conversion=convertB3(input);
    if(!conversion.ok||conversion.calendar.certainty!=='COMPUTED')return response('not_evaluable',selection);
    const chart=normalizedChartOf({...input,name:''});if(!chart?.ok)return response('not_evaluable',selection);
    const palace=chart.palaces.find(p=>p.functionId===selection.palaceId);
    if(!palace?.stars.some(s=>s.starId===selection.starId))return response('no_applicable',selection);
    // Built once per process. A failed build is cached as an executor that determines nothing (fail closed, logged
    // once) instead of re-loading every pinned wave source on each request.
    if(!executor){try{executor=executorFactory(root);}catch(e){console.error(`V3 executor unavailable: ${e?.message??e}`);executor=()=>null;}}
    const items=[];let undetermined=false;
    for(const released of matches){
     const unitId=unitIdOf(released.candidateId);let actual=null;
     try{actual=executor(chart,unitId,conversion.calendar.certainty);}catch{actual=null;}
     // CONTESTED or convention-dependent results require an independently reviewed typed
     // disclosure contract; the current records authorize only unconditional APPLIES.
     // A negative is determined only when it is convention-free too: a decisive convention (e.g. an EX-1 tail exclusion
     // whose alternative reading applies) leaves the record undetermined, never a settled DOES_NOT_APPLY/EXCLUDED.
     const conventionFree=actual&&actual.unitId===unitId&&Array.isArray(actual.conventions)&&!actual.conventions.length;
     if(conventionFree&&actual.result==='APPLIES')
      items.push({...released.publicContent,applicability:'APPLIES',provenance:released.provenance});
     else if(!(conventionFree&&['DOES_NOT_APPLY','EXCLUDED'].includes(actual.result)))undetermined=true;
    }
    if(!items.length)return response(undetermined?'not_evaluable':'no_applicable',selection);
    const out=response('released',selection,items,undetermined);if(Buffer.byteLength(JSON.stringify(out))>64*1024)return response('not_evaluable',selection);
    return out;
   }catch{return response('not_evaluable',selection);}
  }
 });
}
export const defaultV3Release=createV3ReleaseRuntime(readV3Inputs(),readV3Text(REPO_ROOT,V3_PATHS.artifact));
