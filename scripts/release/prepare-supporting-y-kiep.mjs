// Bounded source/wording proposals only. No registry, formula, review or release permission.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {supportingServedTexts,textRegressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const DIR='docs/engineering/release-preparation/supporting-y-kiep-1';
export const IDS=Object.freeze(['thien_y','kiep_sat']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const sourceDefinitions='6e4aff3d286bd3bf78c9ab4edab50cf2b9832578f922f3653a5948e66c55c5c5';
const blockedDefinitions='4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945';
// Immutable, source-scoped claim definitions. Editorial words stay separate and change the content digest.
const claimDefinitions=Object.freeze({"thien_y": "d4d40403fc9b5dbd78c8fba54ae980ab050d814364d1d0a5e76b7d389d9e4133", "kiep_sat": "a8af62f9dbdaea55ac2cf82a00d18a440d24f131b4f746ab0fe71f474542ff81"});
const digest=v=>sha256Hex(canonicalJson(v));
export function prepareSupportingYKiep(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_Y_KIEP_'+s);};
 if(input.schema!=='b3.supporting-star-cohort-proposal/1'||input.scope!=='GENERAL_PRIVATE_PROPOSALS'||input.publicationIdentity!==null
  ||canonicalJson(input.cohort)!==canonicalJson(IDS)||canonicalJson(input.records?.map(r=>r.starId))!==canonicalJson(IDS))fail('IDENTITY');
 if(digest(input.sources)!==sourceDefinitions)fail('SOURCE_DEFINITION');
 if(digest(parseStrictJson(reader(DIR+'/acquisition.json')))!=='e13b3e7b1f76a78660143186e8671214d86315c1a3083da3d847d5f5279bc154')fail('ACQUISITION');
 if(digest(parseStrictJson(reader(DIR+'/future-context.authored.json')))!=='d5dbe55d24e237002a27217334bbe52ad3ff0f0d390ea99d46bddee68e6d168f')fail('FUTURE_CONTEXT');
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
  const allowed=['overviewVi','favourableVi','unfavourableVi','conditionsVi','limitationsVi','method','author','sourceTextVisibleToAuthor','version'];
  if(canonicalJson(Object.keys(editorial).sort())!==canonicalJson(allowed.sort())||editorial.method!=='source_visible_bounded_editorial'||editorial.author!=='codex-y-kiep'||editorial.sourceTextVisibleToAuthor!==true||editorial.version!=='supporting-y-kiep.1')fail('EDITORIAL_IDENTITY');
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
 const text=JSON.stringify(prepareSupportingYKiep(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
