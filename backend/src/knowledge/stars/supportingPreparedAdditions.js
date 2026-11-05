// Explicit bounded prepared cohorts, appended through the existing canonical chain.
// No discovery, existing-record revision, editorial rewrite or review grant.
import {parseStrictJson} from './starReleaseGates.js';
import {canonicalJson,sha256Hex} from './starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from './supportingStarContent.js';
import {SUPPORTING_TRU_THO_PATH,SUPPORTING_TRU_THO_SHA256,SUPPORTING_TRU_THO_SOURCES,SUPPORTING_COHORT_C} from './supportingRegistrations.js';
const fail=s=>{throw Error('SUPPORTING_ADDITION_'+s);};
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
export function appendPreparedTruTho(packet,read){
 return appendPrepared(packet,read,{path:SUPPORTING_TRU_THO_PATH,sha256:SUPPORTING_TRU_THO_SHA256,ids:['thien_tru','thien_tho'],prefix:'proposal.supporting-tru-tho.',sources:SUPPORTING_TRU_THO_SOURCES});
}
export function appendPreparedCohortC(packet,read){return appendPrepared(packet,read,SUPPORTING_COHORT_C);}
// Private helper; descriptors are fixed in code, never selected from a request or research ID.
function appendPrepared(packet,read,descriptor){
 const text=read(descriptor.path)?.replace(/\r\n/g,'\n');
 if(typeof text!=='string'||sha256Hex(text)!==descriptor.sha256)fail('REGISTRATION_PIN');
 const addition=parseStrictJson(text),{ids}=descriptor;
 if(addition.schema!=='b3.supporting-star-cohort-proposal/1'||addition.scope!=='GENERAL_PRIVATE_PROPOSALS'||addition.publicationIdentity!==null
  ||!same(addition.cohort,ids)||!same(addition.records?.map(r=>r.starId),ids)||!same(Object.keys(addition.sources??{}),Object.keys(descriptor.sources)))fail('COHORT');
 const originals={};
 for(const [key,path]of Object.entries(descriptor.sources)){
  const source=addition.sources[key];
  if(Object.hasOwn(packet.sourceFiles,key))fail('SOURCE_COLLISION');
  if(source.path!==path)fail('SOURCE_PATH'); // before any read
  const raw=read(path)?.replace(/\r\n/g,'\n');
  if(typeof raw!=='string'||sha256Hex(raw)!==source.fileLfSha256)fail('SOURCE_PIN');
  originals[key]=raw;
 }
 const visit=value=>{
  if(!value||typeof value!=='object')return;
  if(Object.hasOwn(value,'source')&&(Object.hasOwn(value,'startLine')||Object.hasOwn(value,'endLine'))){
   const original=originals[value.source];
   if(!original||!Number.isInteger(value.startLine)||!Number.isInteger(value.endLine)||value.startLine<1||value.endLine<value.startLine
    ||value.endLine>original.trimEnd().split('\n').length||sha256Hex(original.split('\n').slice(value.startLine-1,value.endLine).join('\n'))!==value.lfSha256)fail('LOCATOR');
  }
  Object.values(value).forEach(visit);
 };
 const records=addition.records.map(prepared=>{
  if(prepared.recordId!==descriptor.prefix+prepared.starId||packet.records.some(r=>r.starId===prepared.starId))fail('IDENTITY');
  visit(prepared);
  const record={...prepared,recordId:'supporting-stars-v1.'+prepared.starId,status:{...prepared.status,canonicalRegistration:'REGISTERED_WITHHELD'}};
  const publicContent=buildSupportingPublicContent(record);if(supportingPublicContentProblems(publicContent).length)fail('CONTENT');
  const {editorial,...claims}=record;
  const sourceRevision=sha256Hex(canonicalJson({record:{...claims,themes:claims.themes.map(({labelVi,...t})=>t)},sourceFiles:addition.sources}));
  return {...record,sourceFamilies:[...new Set(Object.values(addition.sources).map(s=>s.family))],sourceRevision,
   editorialVersion:editorial.version,publicContent,contentDigest:contentDigestOf(publicContent)};
 });
 return JSON.stringify({...packet,sourceFiles:{...packet.sourceFiles,...addition.sources},records:[...packet.records,...records]},null,2)+'\n';
}
