// Bounded source/wording proposals only. No registry, formula, review or release permission.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {supportingServedTexts,textRegressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const DIR='docs/engineering/release-preparation/supporting-loc-ring-2';
export const IDS=Object.freeze(['tuong_quan','phi_liem','hi_than','phuc_binh']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const sourceDefinitions='983864edcc205f872eb359f0c765c854a04d4d1108f1ef23a16751d446d8753d';
const blockedDefinitions='4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945';
// Immutable, source-scoped claim definitions. Editorial words stay separate and change the content digest.
const claimDefinitions=Object.freeze({"tuong_quan": "3ecc5bc32a15690bba34efd9196e1613c7d54684e8d269e7dffd73d8074e45a3", "phi_liem": "2193776ca6d3339f5f9abe333f6d4ce9bb7da196f682a3abc3dca173f2eea3f4", "hi_than": "5a7a30aeb19b769dbbab15466be8eb22940bda03917ea298bbf886f3cacc3f50", "phuc_binh": "f83731fe9f4b1b9660f00855892ef9863455cd686eed325264fc1e2897bf4509"});
const digest=v=>sha256Hex(canonicalJson(v));
export function prepareSupportingLocRingTwo(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_LOC_RING_TWO_'+s);};
 if(input.schema!=='b3.supporting-star-cohort-proposal/1'||input.scope!=='GENERAL_PRIVATE_PROPOSALS'||input.publicationIdentity!==null
  ||canonicalJson(input.cohort)!==canonicalJson(IDS)||canonicalJson(input.records?.map(r=>r.starId))!==canonicalJson(IDS))fail('IDENTITY');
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
  const allowed=['overviewVi','favourableVi','unfavourableVi','conditionsVi','limitationsVi','method','author','sourceTextVisibleToAuthor','version',...(r.starId==='tuong_quan'?['disputesVi']:[])];
  if(canonicalJson(Object.keys(editorial).sort())!==canonicalJson(allowed.sort())||editorial.method!=='source_visible_bounded_editorial'||editorial.author!=='codex-loc-ring-2'||editorial.sourceTextVisibleToAuthor!==true||editorial.version!=='supporting-loc-ring-2.1')fail('EDITORIAL_IDENTITY');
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
 const text=JSON.stringify(prepareSupportingLocRingTwo(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
