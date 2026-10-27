// Additive family base; policy/3 remains the sole publication evaluator.
import {createAiReleaseEvaluator,REASONS} from '../stars/aiReleasePolicy.js';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,V3_RECORD_IDS,PILOT_UNIT_ID,PILOT_TOKEN,recordOf,equal,exact,validPublicContent,servedTexts} from './v3Content.js';
// Versioned registry binding of the sole source definition. Editorial revisions cannot change it.
export const V3_DEFINITION_SHA256='1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7';
export const v3Base=Object.freeze({libraryId:V3_LIBRARY_ID,starIds:V3_RECORD_IDS,
 readPacket(source){
  if(source==null)return {reason:REASONS.PACKET_MISSING};
  try{const p=parseStrictJson(source);
   if(!exact(p,['schema','libraryId','records'])||p.schema!==V3_PACKET_SCHEMA||p.libraryId!==V3_LIBRARY_ID||!Array.isArray(p.records)
    ||p.records.length!==1||p.records[0]?.starId!==PILOT_TOKEN)throw Error();
   return {value:new Map(p.records.map(r=>[r.starId,r]))};
  }catch{return {reason:REASONS.PACKET_MALFORMED};}
 },
 recordProblem(r){
  if(!r)return REASONS.RECORD_MISSING;
  try{
   if(!exact(r,['recordId','starId','contentDigest','sourceRevision','editorialVersion','definition','editorialDefinition','publicContent'])
    ||r.starId!==PILOT_TOKEN||r.definition.unitId!==PILOT_UNIT_ID||r.definition.schema!=='b3.v3-publication-definition/1'
    ||r.sourceRevision!==V3_DEFINITION_SHA256||r.definition.scope!=='STAR_PLACEMENT'||!validPublicContent(r.publicContent))return REASONS.RECORD_MALFORMED;
   return equal(recordOf(r.definition,r.editorialDefinition),r)?null:REASONS.CONTENT_DIGEST_INVALID;
  }catch{return REASONS.RECORD_MALFORMED;}
 }
});
export const v3AiReleaseEvaluator=createAiReleaseEvaluator({base:v3Base,servedTexts});
