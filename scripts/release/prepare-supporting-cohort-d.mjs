// Bounded L1 source proposals; no canonical registration or review grant.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {supportingServedTexts,regressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const DIR='docs/engineering/release-preparation/supporting-cohort-d-1';
export const IDS=Object.freeze(['thieu_duong','tue_pha','dieu_khach']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
const digest=v=>sha256Hex(canonicalJson(v));
const SOURCE_PIN='6e56564fe767690098dd3ef64e93333f35fbb9b1d76cf167cc9cd7c2830109f4';
const SIDECAR_PINS={"acquisition.json": "eb6bc37ea25a5d574ce1192957ba88b2099fcde4a2d8ef672c7139914128bb5d", "blocked.authored.json": "7a6c1abbeda6bad587a3e386abf921db9b232e3c5c0b210f5b87af1518015079", "future-context.authored.json": "cf35b87e0d7619178c685b5ab36c189667c31e57fb53912723d816b582b3aed0", "identity-placement.json": "48852d6c08cc8b3977efca98ad5734c234b0ad4624159251738376a15c07a08c"};
const CLAIM_PINS={"thieu_duong": "030e96d13fd32f3199b6bb97d71746eb73879f5c5d29093784fbda6b5be63970", "tue_pha": "b21862cdc90cd62007812cd3854ff400a2624c8a5c318bdf7fb49d4f97e174c9", "dieu_khach": "72fe3ea4a1dc33f7ca57f9d08e724d35b2d6b389b3a5e8ed93016d4bbe482cf9"};
export function prepareSupportingCohortD(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_COHORT_D_'+s);};
 if(input.schema!=='b3.supporting-star-cohort-proposal/1'||input.scope!=='GENERAL_PRIVATE_PROPOSALS'||input.publicationIdentity!==null
  ||!same(input.cohort,IDS)||!same(input.records?.map(r=>r.starId),IDS))fail('IDENTITY');
 for(const [name,pin]of Object.entries(SIDECAR_PINS))if(digest(parseStrictJson(reader(DIR+'/'+name)))!==pin)fail('SIDECAR_PIN');
 if(digest(input.sources)!==SOURCE_PIN)fail('SOURCE_DEFINITION');
 const texts={};for(const [id,s]of Object.entries(input.sources)){
  const text=reader(s.path);
  if(typeof text!=='string'||sha256Hex(text)!==s.fileLfSha256||sha256Hex(text.split('\n').slice(s.startLine-1,s.endLine).join('\n'))!==s.lfSha256)fail('SOURCE_PIN');texts[id]=text;
 }
 const visit=v=>{
  if(!v||typeof v!=='object')return;
  if(Object.hasOwn(v,'source')&&(Object.hasOwn(v,'startLine')||Object.hasOwn(v,'endLine'))){
   const s=input.sources[v.source];if(!s||!Number.isInteger(v.startLine)||!Number.isInteger(v.endLine)||v.startLine<s.startLine||v.endLine<v.startLine||v.endLine>s.endLine
    ||sha256Hex(texts[v.source].split('\n').slice(v.startLine-1,v.endLine).join('\n'))!==v.lfSha256)fail('LOCATOR');
  }
  Object.values(v).forEach(visit);
 };
 const records=input.records.map(r=>{
  const {editorial,...claims}=r;
  if(digest(claims)!==CLAIM_PINS[r.starId])fail('CLAIM_DEFINITION');
  visit(claims);
  const keys=['overviewVi','favourableVi','unfavourableVi','conditionsVi','limitationsVi','method','author','sourceTextVisibleToAuthor','version',...(r.starId==='dieu_khach'?['disputesVi']:[])];
  if(!same(Object.keys(editorial).sort(),keys.sort())||editorial.method!=='source_visible_bounded_editorial'||editorial.author!=='codex-agent2'||editorial.sourceTextVisibleToAuthor!==true||editorial.version!=='supporting-cohort-d.1')fail('EDITORIAL_IDENTITY');
  const content=buildSupportingPublicContent(r);if(supportingPublicContentProblems(content).length)fail('CONTENT');
  if(regressionReasons(supportingServedTexts(content)).length)fail('REGRESSION');
  return {starId:r.starId,proposalId:r.recordId,contentDigest:contentDigestOf(content),sourceRevision:digest({claims,sources:input.sources}),editorialVersion:editorial.version,publicationIdentity:null,canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',releasePermission:'NONE',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'};
 });
 return {schema:'b3.supporting-star-cohort-proposal-handoff/1',cohort:IDS,records,newCanonicalRecords:0,newEditorialApprovals:0,newReleased:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=JSON.stringify(prepareSupportingCohortD(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
