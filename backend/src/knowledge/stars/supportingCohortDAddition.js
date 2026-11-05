// Exact natal source cohort only; no dynamic discovery, formula, review or publication permission.
import {parseStrictJson} from './starReleaseGates.js';
import {canonicalJson,sha256Hex} from './starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from './supportingStarContent.js';
import {SUPPORTING_COHORT_D} from './supportingRegistrations.js';
const fail=s=>{throw Error('SUPPORTING_COHORT_D_'+s);};
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
export function appendPreparedCohortD(packet,read){
 const text=read(SUPPORTING_COHORT_D.path)?.replace(/\r\n/g,'\n');
 if(typeof text!=='string'||sha256Hex(text)!==SUPPORTING_COHORT_D.sha256)fail('REGISTRATION_PIN');
 const addition=parseStrictJson(text);
 if(addition.schema!=='b3.supporting-star-cohort-proposal/1'||addition.scope!=='GENERAL_PRIVATE_PROPOSALS'||addition.publicationIdentity!==null
  ||!same(addition.cohort,SUPPORTING_COHORT_D.ids)||!same(addition.records?.map(r=>r.starId),SUPPORTING_COHORT_D.ids)
  ||!same(Object.keys(addition.sources??{}),Object.keys(SUPPORTING_COHORT_D.sources)))fail('COHORT');
 const originals={};
 for(const [id,path]of Object.entries(SUPPORTING_COHORT_D.sources)){
  const source=addition.sources[id];if(Object.hasOwn(packet.sourceFiles,id))fail('SOURCE_COLLISION');
  if(source.path!==path)fail('SOURCE_PATH');
  const text=read(path)?.replace(/\r\n/g,'\n');
  if(typeof text!=='string'||sha256Hex(text)!==source.fileLfSha256)fail('SOURCE_PIN');originals[id]=text;
 }
 const visit=value=>{
  if(!value||typeof value!=='object')return;
  if(Object.hasOwn(value,'source')&&(Object.hasOwn(value,'startLine')||Object.hasOwn(value,'endLine'))){
   const text=originals[value.source];
   if(!text||!Number.isInteger(value.startLine)||!Number.isInteger(value.endLine)||value.startLine<1||value.endLine<value.startLine
    ||value.endLine>text.trimEnd().split('\n').length||sha256Hex(text.split('\n').slice(value.startLine-1,value.endLine).join('\n'))!==value.lfSha256)fail('LOCATOR');
  }
  Object.values(value).forEach(visit);
 };
 const records=addition.records.map(prepared=>{
  if(prepared.recordId!=='proposal.supporting-cohort-d.'+prepared.starId||packet.records.some(r=>r.starId===prepared.starId))fail('IDENTITY');visit(prepared);
  const record={...prepared,recordId:'supporting-stars-v1.'+prepared.starId,status:{...prepared.status,canonicalRegistration:'REGISTERED_WITHHELD'}};
  const publicContent=buildSupportingPublicContent(record);if(supportingPublicContentProblems(publicContent).length)fail('CONTENT');
  const {editorial,...claims}=record;
  const sourceRevision=sha256Hex(canonicalJson({record:{...claims,themes:claims.themes.map(({labelVi,...t})=>t)},sourceFiles:addition.sources}));
  return {...record,sourceFamilies:[...new Set(Object.values(addition.sources).map(s=>s.family))],sourceRevision,editorialVersion:editorial.version,publicContent,contentDigest:contentDigestOf(publicContent)};
 });
 return JSON.stringify({...packet,sourceFiles:{...packet.sourceFiles,...addition.sources},records:[...packet.records,...records]},null,2)+'\n';
}
