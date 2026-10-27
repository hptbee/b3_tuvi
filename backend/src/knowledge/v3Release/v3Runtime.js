// Server-side publication gate. A deploy snapshot, like existing release runtimes; no birth/result cache.
import {readV3Inputs,readV3Text,V3_PATHS,deriveV3Release} from '../../../scripts/buildV3Release.mjs';
import {REPO_ROOT} from '../../../scripts/buildStarRelease.mjs';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {canonicalJson} from '../stars/starContent.js';
import {PILOT_TOKEN,PILOT_UNIT_ID,equal} from './v3Content.js';
import {createPublishedP2Executor} from './v3Execution.js';
import {normalizedChartOf} from '../../routes/contextualRoutes.js';
export const PUBLIC_V3_SCHEMA='b3.v3-public-interpretations/1';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const response=(availability,selection,interpretations=[])=>freeze({schema:PUBLIC_V3_SCHEMA,availability,selection:{starId:selection.starId,palaceId:selection.palaceId},interpretations});
/** Fixtures supply only server-owned input texts, never a frontend allowlist or approval boolean. */
export function createV3ReleaseRuntime(inputs,artifactText,{root=REPO_ROOT,now=Date.now(),executorFactory=createPublishedP2Executor}={}){
 const authorized=new Map();let executor=null;
 try{
  // Shared canonical evaluator derives permission from current exact content, registries, decisions and reports.
  const {artifact,evaluation}=deriveV3Release(inputs,{now});
  if(typeof artifactText!=='string'||!equal(parseStrictJson(artifactText),artifact))throw Error();
  const result=evaluation.records.find(r=>r.starId===PILOT_TOKEN),item=artifact.candidates.find(r=>r.candidateId===PILOT_TOKEN);
  if(result?.eligible&&item?.publication==='released')authorized.set(item.candidateId,freeze(JSON.parse(canonicalJson(item))));
 }catch{/* malformed/missing/stale evidence always means no permission */}
 return Object.freeze({
  releasedCount:()=>authorized.size,
  interpret(input,selection){
   const released=authorized.get(PILOT_TOKEN);
   if(!released)return response('none_released',selection);
   try{
    const chart=normalizedChartOf({...input,name:''});if(!chart?.ok)return response('not_evaluable',selection);
    const c=released.publicContent;
    if(selection.starId!==c.starId||selection.palaceId!==c.palace)return response('no_applicable',selection);
    const palace=chart.palaces.find(p=>p.functionId===selection.palaceId);
    if(!palace?.stars.some(s=>s.starId===selection.starId))return response('no_applicable',selection);
    executor??=executorFactory(root);const actual=executor(chart);
    if(!actual||actual.unitId!==PILOT_UNIT_ID)return response('not_evaluable',selection);
    // v1 registers one convention-free clause. A CONTESTED or convention-dependent response needs its own
    // independently reviewed typed disclosure contract; this pilot's SCOPE-1 notice does not authorize one.
    if(actual.result!=='APPLIES'||actual.conventions.length)return response(['DOES_NOT_APPLY','EXCLUDED'].includes(actual.result)?'no_applicable':'not_evaluable',selection);
    const item={...c,applicability:'APPLIES',provenance:released.provenance};
    const out=response('released',selection,[item]);if(Buffer.byteLength(JSON.stringify(out))>64*1024)return response('not_evaluable',selection);
    return out;
   }catch{return response('not_evaluable',selection);}
  }
 });
}
export const defaultV3Release=createV3ReleaseRuntime(readV3Inputs(),readV3Text(REPO_ROOT,V3_PATHS.artifact));
