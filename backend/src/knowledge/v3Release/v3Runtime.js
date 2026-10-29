// Server-side publication gate. A deploy snapshot, like existing release runtimes; no birth/result cache.
import {readV3Inputs,readV3Text,V3_PATHS,deriveV3Release} from '../../../scripts/buildV3Release.mjs';
import {REPO_ROOT} from '../../../scripts/buildStarRelease.mjs';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {canonicalJson} from '../stars/starContent.js';
import {V3_RECORD_IDS,unitIdOf,equal} from './v3Content.js';
import {createPublishedP2Executor} from './v3Execution.js';
import {normalizedChartOf} from '../../routes/contextualRoutes.js';
import {convertB3} from '../../calendar/b3Calendar.js';
export const PUBLIC_V3_SCHEMA='b3.v3-public-interpretations/1';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const response=(availability,selection,interpretations=[])=>freeze({schema:PUBLIC_V3_SCHEMA,availability,selection:{starId:selection.starId,palaceId:selection.palaceId},interpretations});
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
 * Contract /1 carries at most one item per selection; more than one authorized match is
 * ambiguous and fails closed as `not_evaluable` (the contract's "cannot evaluate" state)
 * without disclosing which or how many records matched. Multi-result output needs a
 * new, explicitly versioned contract.
 */
export function createV3Interpreter(records,{root=REPO_ROOT,executorFactory=createPublishedP2Executor}={}){
 const authorized=Object.freeze([...records].map(r=>freeze(structuredClone(r))));let executor=null;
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
    const released=matches[0],c=released.publicContent;
    const palace=chart.palaces.find(p=>p.functionId===selection.palaceId);
    if(!palace?.stars.some(s=>s.starId===selection.starId))return response('no_applicable',selection);
    // Checked only after the chart/occupancy outcomes shared with the single-match path,
    // so the response for an ambiguous selection never differs by cardinality alone.
    if(matches.length!==1)return response('not_evaluable',selection);
    executor??=executorFactory(root);const unitId=unitIdOf(released.candidateId),actual=executor(chart,unitId);
    if(!actual||actual.unitId!==unitId)return response('not_evaluable',selection);
    // CONTESTED or convention-dependent responses require an independently reviewed typed
    // disclosure contract; the current bounded records authorize only unconditional APPLIES.
    if(actual.result!=='APPLIES'||actual.conventions.length)return response(['DOES_NOT_APPLY','EXCLUDED'].includes(actual.result)?'no_applicable':'not_evaluable',selection);
    const item={...c,applicability:'APPLIES',provenance:released.provenance};
    const out=response('released',selection,[item]);if(Buffer.byteLength(JSON.stringify(out))>64*1024)return response('not_evaluable',selection);
    return out;
   }catch{return response('not_evaluable',selection);}
  }
 });
}
export const defaultV3Release=createV3ReleaseRuntime(readV3Inputs(),readV3Text(REPO_ROOT,V3_PATHS.artifact));
