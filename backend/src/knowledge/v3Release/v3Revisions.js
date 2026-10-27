// Text-only successor revisions. No mutation of a frozen source packet or prior report.
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {readReport,aiReportPath,RELEASE_POLICY} from '../stars/aiReleasePolicy.js';
import {V3_LIBRARY_ID,PILOT_TOKEN,recordOf,exact,equal,validEditorial,EDITORIAL_FIELDS,digestOf} from './v3Content.js';
export const V3_REVISIONS_SCHEMA='b3.v3-editorial-revisions/1';
export function applyV3Revisions(packet,files,reports,verifyMotivation){
 let record=packet.records[0];const superseded=new Set();
 for(const text of files){
  const f=parseStrictJson(text);
  if(!exact(f,['schema','libraryId','policy','revisions'])||f.schema!==V3_REVISIONS_SCHEMA||f.libraryId!==V3_LIBRARY_ID||f.policy!==RELEASE_POLICY||!Array.isArray(f.revisions)||!f.revisions.length)throw Error('V3_REVISION_MALFORMED');
  for(const rev of f.revisions){
   if(!exact(rev,['starId','baseDigest','revision','motivatedBy','editorial','sentenceMap','rationale'])||rev.starId!==PILOT_TOKEN||rev.baseDigest!==record.contentDigest
    ||!Number.isInteger(rev.revision)||rev.revision!==superseded.size+1||typeof rev.rationale!=='string'||!rev.rationale.trim()||!validEditorial(rev.editorial))throw Error('V3_REVISION_BASE_OR_PATCH_INVALID');
   if(rev.motivatedBy!==aiReportPath(V3_LIBRARY_ID,PILOT_TOKEN,record.contentDigest))throw Error('V3_REVISION_REPORT_MISMATCH');
   const parsed=readReport(reports[rev.motivatedBy]);const report=parsed.value;
   if(parsed.reason||report.libraryId!==V3_LIBRARY_ID||report.starId!==PILOT_TOKEN||report.reviewedDigest!==record.contentDigest||report.decision!=='rejected')throw Error('V3_REVISION_REPORT_MISMATCH');
   if(typeof verifyMotivation!=='function'||!verifyMotivation(rev.motivatedBy,record.contentDigest))throw Error('V3_REVISION_UNREGISTERED_REPORT');
   if(!Array.isArray(rev.sentenceMap)||rev.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(rev.sentenceMap.map(m=>m.field)).size!==EDITORIAL_FIELDS.length
    ||!rev.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(rev.editorial[m.field])
     &&Array.isArray(m.sourceIds)&&m.sourceIds.every(id=>record.definition.lineage.sourceRefs.some(s=>s.id===id))))throw Error('V3_REVISION_SENTENCE_MAP_INVALID');
   superseded.add(record.contentDigest);
   record=recordOf(record.definition,{candidateVersion:`${record.editorialDefinition.candidateVersion}+r${rev.revision}`,editorial:rev.editorial,
    sentenceMap:rev.sentenceMap,revision:{revision:rev.revision,baseDigest:rev.baseDigest,motivatedBy:rev.motivatedBy,rationale:rev.rationale}});
  }
 }
 return {packet:{...packet,records:[record]},superseded};
}
