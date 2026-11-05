// Explicit natal Đại Hao registration only. Proposal siblings and temporal meanings stay out.
import {parseStrictJson} from './starReleaseGates.js';
import {canonicalJson,sha256Hex} from './starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from './supportingStarContent.js';
import {SUPPORTING_DAI_HAO_PATH,SUPPORTING_DAI_HAO_SHA256,SUPPORTING_DAI_HAO_SOURCES} from './supportingRegistrations.js';
const fail=s=>{throw Error('SUPPORTING_DAI_HAO_'+s);};
export function appendPreparedDaiHao(packet,read){
 const text=read(SUPPORTING_DAI_HAO_PATH)?.replace(/\r\n/g,'\n');
 if(typeof text!=='string'||sha256Hex(text)!==SUPPORTING_DAI_HAO_SHA256)fail('REGISTRATION_PIN');
 const prepared=parseStrictJson(text).records.find(r=>r.starId==='dai_hao');
 if(prepared?.recordId!=='proposal.supporting-hao-tang-bach.dai_hao'||packet.records.some(r=>r.starId==='dai_hao'))fail('IDENTITY');
 const sources=parseStrictJson(text).sources,sourceFiles={};
 for(const [id,path]of Object.entries(SUPPORTING_DAI_HAO_SOURCES)){
  const source=sources[id];
  if(Object.hasOwn(packet.sourceFiles,id))fail('SOURCE_COLLISION');
  if(source?.path!==path)fail('SOURCE_PATH');
  const original=read(path)?.replace(/\r\n/g,'\n');
  if(typeof original!=='string'||sha256Hex(original)!==source.fileLfSha256
   ||sha256Hex(original.split('\n').slice(source.startLine-1,source.endLine).join('\n'))!==source.lfSha256)fail('SOURCE_PIN');
  sourceFiles[id]=source;
 }
 const visit=value=>{
  if(!value||typeof value!=='object')return;
  if(Object.hasOwn(value,'source')&&(Object.hasOwn(value,'startLine')||Object.hasOwn(value,'endLine'))){
   const s=sourceFiles[value.source];
   if(!s||value.startLine!==s.startLine||value.endLine!==s.endLine||value.lfSha256!==s.lfSha256)fail('LOCATOR');
  }
  Object.values(value).forEach(visit);
 };
 visit(prepared);
 const record={...prepared,recordId:'supporting-stars-v1.dai_hao',status:{...prepared.status,canonicalRegistration:'REGISTERED_WITHHELD'}};
 const publicContent=buildSupportingPublicContent(record);
 if(supportingPublicContentProblems(publicContent).length)fail('CONTENT');
 const {editorial,...claims}=record;
 const sourceRevision=sha256Hex(canonicalJson({record:{...claims,themes:claims.themes.map(({labelVi,...t})=>t)},sourceFiles}));
 const derived={...record,sourceFamilies:[...new Set(Object.values(sourceFiles).map(s=>s.family))],sourceRevision,
  editorialVersion:editorial.version,publicContent,contentDigest:contentDigestOf(publicContent)};
 return JSON.stringify({...packet,sourceFiles:{...packet.sourceFiles,...sourceFiles},records:[...packet.records,derived]},null,2)+'\n';
}
