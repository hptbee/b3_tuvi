// Bounded source/wording proposals only. No registry, formula, review or release permission.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {supportingServedTexts,textRegressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const DIR='docs/engineering/release-preparation/supporting-loc-ring-1';
export const IDS=Object.freeze(['bac_si','luc_si','thanh_long','tau_thu']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const sourceDefinitions='deaefb956485ae2d29cbf900dd220d1313840be65df1dd8d5e3f7f22c2c1f7b3';
const blockedDefinitions='4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945';
// Immutable, source-scoped claim definitions. Editorial words stay separate and change the content digest.
const claimDefinitions=Object.freeze({"bac_si":"e3cf4bd1a028b7afacbfbf909bc4aa6baa541a855ce11604630e247229eef063","luc_si":"8551fca2ae69bc404801288f22fe31937da70ab8c57a78ef498df97b5420d437","thanh_long":"fa900ccdb848d2d0d96ee0718be6336f8a9084287bf54e241f5af2f3691d23e3","tau_thu":"e19e63e5dada0229665939b20e49b3cde44b0dac65eccf5c0c3f570175c27cbd"});
const digest=v=>sha256Hex(canonicalJson(v));
export function prepareSupportingLocRing(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_LOC_RING_'+s);};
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
  const allowed=['overviewVi','favourableVi','unfavourableVi','conditionsVi','limitationsVi','method','author','sourceTextVisibleToAuthor','version',...(r.starId==='thanh_long'?['disputesVi']:[])];
  if(canonicalJson(Object.keys(editorial).sort())!==canonicalJson(allowed.sort())||editorial.method!=='source_visible_bounded_editorial'||editorial.author!=='codex-loc-ring'||editorial.sourceTextVisibleToAuthor!==true||editorial.version!=='supporting-loc-ring.1')fail('EDITORIAL_IDENTITY');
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
 const text=JSON.stringify(prepareSupportingLocRing(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
