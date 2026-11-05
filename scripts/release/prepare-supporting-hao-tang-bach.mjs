// Bounded source/wording proposals only. No registry, formula, review or release permission.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {supportingServedTexts,textRegressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const DIR='docs/engineering/release-preparation/supporting-hao-tang-bach-1';
export const IDS=Object.freeze(['dai_hao','tieu_hao','tang_mon','bach_ho']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const sourceDefinitions='9661db01c4c6a18cd4cf64a45d21e9098e7117bcdab76bda6c9e87afd60e97ad';
const blockedDefinitions='fbacf7c60cf8ca1c05ca5f5cf4af3c6181672fda8a445b0362280646c62dd87d';
// Immutable, source-scoped claim definitions. Editorial words stay separate and change the content digest.
const claimDefinitions=Object.freeze({dai_hao:'1154459488e980219ff2f2be463509708aa7d889097b590f47a4f8fd35d72140',tieu_hao:'2d719f5b43b77bb499b5c00eef324858cbf046927e84ee67d644c69da3cf7047'});
const digest=v=>sha256Hex(canonicalJson(v));
export function prepareSupportingHaoTangBach(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_HAO_TANG_BACH_'+s);};
 if(input.schema!=='b3.supporting-star-cohort-proposal/1'||input.scope!=='GENERAL_PRIVATE_PROPOSALS'||input.publicationIdentity!==null
  ||canonicalJson(input.cohort)!==canonicalJson(IDS)||canonicalJson(input.records?.map(r=>r.starId))!==canonicalJson(IDS.slice(0,2)))fail('IDENTITY');
 if(digest(input.sources)!==sourceDefinitions)fail('SOURCE_DEFINITION');
 if(digest(input.blockedRecords)!==blockedDefinitions)fail('BLOCKED_DEFINITION');
 for(const s of Object.values(input.sources)){
  const text=reader(s.path);
  if(typeof text!=='string'||sha256Hex(text)!==s.fileLfSha256||sha256Hex(text.split('\n').slice(s.startLine-1,s.endLine).join('\n'))!==s.lfSha256)fail('SOURCE_PIN');
 }
 const visit=v=>{
  if(!v||typeof v!=='object')return;
  if(Object.hasOwn(v,'startLine')||Object.hasOwn(v,'endLine')||Object.hasOwn(v,'lfSha256')){
   const s=input.sources[v.source];
   if(!s||v.startLine!==s.startLine||v.endLine!==s.endLine||v.lfSha256!==s.lfSha256)fail('LOCATOR');
  }
  Object.values(v).forEach(visit);
 };
 const records=input.records.map(r=>{
  const {editorial,...claims}=r;
  if(digest(claims)!==claimDefinitions[r.starId])fail('CLAIM_DEFINITION');
  visit(claims);
  const allowed=['overviewVi','favourableVi','unfavourableVi','conditionsVi','limitationsVi','method','author','sourceTextVisibleToAuthor','version',...(r.starId==='tieu_hao'?['disputesVi']:[])];
  if(canonicalJson(Object.keys(editorial).sort())!==canonicalJson(allowed.sort())||editorial.method!=='source_visible_bounded_editorial'||editorial.author!=='codex-agent2'||editorial.sourceTextVisibleToAuthor!==true||editorial.version!=='supporting-hao-tang-bach.1')fail('EDITORIAL_IDENTITY');
  const content=buildSupportingPublicContent(r);
  if(supportingPublicContentProblems(content).length)fail('CONTENT');
  if(supportingServedTexts(content).some(t=>textRegressionReasons(t).length))fail('REGRESSION');
  return {starId:r.starId,proposalId:r.recordId,contentDigest:contentDigestOf(content),sourceRevision:digest({claims,sources:input.sources}),editorialVersion:editorial.version,
   placement:'SOURCE_PROFILE_AUDITED_REUSED_F01',source:'SOURCE_LOCATED',authoring:'AUTHORED',meaning:r.status.meaning,technicalVerification:'PROPOSAL_INTEGRITY_ONLY',publicationIdentity:null,canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',releasePermission:'NONE',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'};
 });
 for(const b of input.blockedRecords)visit(b);
 return {schema:'b3.supporting-star-cohort-proposal-handoff/1',cohort:IDS,records,blockedRecords:input.blockedRecords.map(b=>({starId:b.starId,placement:'SOURCE_PROFILE_AUDITED_REUSED_F01',source:'SOURCE_LOCATED_ELEMENT_ONLY',meaning:b.status,generalMeaning:null,publication:'WITHHELD',editorialReview:'NOT_PERFORMED',blocker:b.blocker,nextEvidence:b.nextEvidence})),newCanonicalRecords:0,newEditorialApprovals:0,newReleased:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=JSON.stringify(prepareSupportingHaoTangBach(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
