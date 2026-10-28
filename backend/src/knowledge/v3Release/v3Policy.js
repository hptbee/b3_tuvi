// Additive family base; policy/3 remains the sole publication evaluator.
import {createAiReleaseEvaluator,REASONS} from '../stars/aiReleasePolicy.js';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,V3_RECORD_IDS,V3_UNIT_IDS,recordOf,equal,exact,validPublicContent,servedTexts} from './v3Content.js';
// Versioned registry binding of the sole source definition. Editorial revisions cannot change it.
export const V3_DEFINITION_SHA256='1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7';
const DEFINITIONS=Object.freeze(["1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7","a7b064d6f1bb33b1e121fdc4429a7803a004ba8229f372233cef63d5b3dcf64d","b1bfcc2d2c9ac7cd962f9d83df2be7abe167095f06da0003d147d29d2f20f1c9","57e0a72171a958cbe2dc2fcd2ffc5b53a610068e04b2cead9836281429e0d03e"]);
export const v3Base=Object.freeze({libraryId:V3_LIBRARY_ID,starIds:V3_RECORD_IDS,
 readPacket(source){
  if(source==null)return {reason:REASONS.PACKET_MISSING};
  try{const p=parseStrictJson(source);
   if(!exact(p,['schema','libraryId','records'])||p.schema!==V3_PACKET_SCHEMA||p.libraryId!==V3_LIBRARY_ID||!Array.isArray(p.records)
    ||p.records.length!==V3_RECORD_IDS.length||!p.records.every((r,i)=>r?.starId===V3_RECORD_IDS[i]))throw Error();
   return {value:new Map(p.records.map(r=>[r.starId,r]))};
  }catch{return {reason:REASONS.PACKET_MALFORMED};}
 },
 recordProblem(r){
  if(!r)return REASONS.RECORD_MISSING;
  try{
   if(!exact(r,['recordId','starId','contentDigest','sourceRevision','editorialVersion','definition','editorialDefinition','publicContent'])
    ||!V3_RECORD_IDS.includes(r.starId)||r.definition.unitId!==V3_UNIT_IDS[V3_RECORD_IDS.indexOf(r.starId)]||r.definition.schema!=='b3.v3-publication-definition/1'
    ||r.sourceRevision!==DEFINITIONS[V3_RECORD_IDS.indexOf(r.starId)]||r.definition.scope!=='STAR_PLACEMENT'||!validPublicContent(r.publicContent))return REASONS.RECORD_MALFORMED;
   return equal(recordOf(r.definition,r.editorialDefinition),r)?null:REASONS.CONTENT_DIGEST_INVALID;
  }catch{return REASONS.RECORD_MALFORMED;}
 }
});
export const v3AiReleaseEvaluator=createAiReleaseEvaluator({base:v3Base,servedTexts});
