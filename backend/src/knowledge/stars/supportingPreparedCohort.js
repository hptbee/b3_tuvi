// Exact natal source cohort only; no dynamic discovery, formula, review or publication permission.
import {parseStrictJson} from './starReleaseGates.js';
import {canonicalJson,sha256Hex} from './starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from './supportingStarContent.js';
const fail=s=>{throw Error('descriptor_'+s);};
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
export function appendPreparedSupportingCohort(packet,read,descriptor){
 const text=read(descriptor.path)?.replace(/\r\n/g,'\n');
 if(typeof text!=='string'||sha256Hex(text)!==descriptor.sha256)fail('REGISTRATION_PIN');
 const addition=parseStrictJson(text);
 if(addition.schema!=='b3.supporting-star-cohort-proposal/1'||addition.scope!=='GENERAL_PRIVATE_PROPOSALS'||addition.publicationIdentity!==null
  ||!same(addition.cohort,descriptor.cohortIds??descriptor.ids)||!same(addition.records?.map(r=>r.starId),descriptor.ids)
  ||!same(Object.keys(addition.sources??{}),Object.keys(descriptor.sources)))fail('COHORT');
 const originals={};
 for(const [id,path]of Object.entries(descriptor.sources)){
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
 const selected=descriptor.registeredIds??descriptor.ids;
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(id=>!descriptor.ids.includes(id)))fail('SELECTION');
 const records=addition.records.filter(r=>selected.includes(r.starId)).map(prepared=>{
  if(descriptor.requiredMeaning&&prepared.status?.meaning!==descriptor.requiredMeaning)fail('SOURCE_READINESS');
  // A `recordScope` descriptor registers a star's secondary record `supporting-stars-v1.<starId>.<scope>` (OD-SUP-TQ-01): the
  // star's primary record must already exist and is left untouched. Without it, a star may be registered only once.
  const scope=descriptor.recordScope;
  if(scope!==undefined&&!(typeof scope==='string'&&/^[a-z_][a-z0-9_]{0,31}$/.test(scope)))fail('SCOPE');
  const primaryId='supporting-stars-v1.'+prepared.starId,finalId=scope===undefined?primaryId:primaryId+'.'+scope;
  const taken=scope===undefined?packet.records.some(r=>r.starId===prepared.starId):!packet.records.some(r=>r.recordId===primaryId)||packet.records.some(r=>r.recordId===finalId);
  if(prepared.recordId!==descriptor.recordPrefix+prepared.starId||taken)fail('IDENTITY');visit(prepared);
  const record={...prepared,recordId:finalId,status:{...prepared.status,canonicalRegistration:'REGISTERED_WITHHELD'}};
  const publicContent=buildSupportingPublicContent(record);if(supportingPublicContentProblems(publicContent).length)fail('CONTENT');
  const {editorial,...claims}=record;
  const sourceRevision=sha256Hex(canonicalJson({record:{...claims,themes:claims.themes.map(({labelVi,...t})=>t)},sourceFiles:addition.sources}));
  return {...record,sourceFamilies:[...new Set(Object.values(addition.sources).map(s=>s.family))],sourceRevision,editorialVersion:editorial.version,publicContent,contentDigest:contentDigestOf(publicContent)};
 });
 return JSON.stringify({...packet,sourceFiles:{...packet.sourceFiles,...addition.sources},records:[...packet.records,...records]},null,2)+'\n';
}
