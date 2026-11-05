// Bounded L1 source proposals; no canonical registration or review grant.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,canonicalJson} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {supportingServedTexts,regressionReasons} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
export const DIR='docs/engineering/release-preparation/supporting-cohort-c-1';
export const IDS=Object.freeze(['duong_phu','hoa_cai']);
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
const digest=v=>sha256Hex(canonicalJson(v));
const SOURCE_PIN='44ebc52b9b97698e27a46e923ef92b688033ed0168bf9259206af50db5724d86';
const SIDECAR_PINS={"acquisition.json":"d9415e633d0647ea063cf2d3a74b2961e57aca12ff061eab55ec7701587718e4","blocked.authored.json":"ae9f2b46e09478f6710f83a255f67286d89b784ac7457b49bf4f9f99fc40dec8","future-context.authored.json":"16c2c8508373a91bd2ff4fbb38d6e9221430f442b46c29ccfa340a47d9a04a47"};
const CLAIM_PINS={duong_phu:'bf7d0cbc5271c29e9f44a734da68033ac02ef12f02e92c7e82b731552ef699c8',hoa_cai:'290ac7a8709eeac4a11de765b1a62619a7c085541e175309322e537df5439377'};
export function prepareSupportingCohortC(input=parseStrictJson(read(DIR+'/candidates.authored.json')),reader=read){
 const fail=s=>{throw Error('SUPPORTING_COHORT_C_'+s);};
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
  const keys=['overviewVi','favourableVi','unfavourableVi','conditionsVi','limitationsVi','method','author','sourceTextVisibleToAuthor','version',...(r.starId==='hoa_cai'?['disputesVi']:[])];
  if(!same(Object.keys(editorial).sort(),keys.sort())||editorial.method!=='source_visible_bounded_editorial'||editorial.author!=='codex-agent1'||editorial.sourceTextVisibleToAuthor!==true||editorial.version!=='supporting-cohort-c.1')fail('EDITORIAL_IDENTITY');
  const content=buildSupportingPublicContent(r);if(supportingPublicContentProblems(content).length)fail('CONTENT');
  if(regressionReasons(supportingServedTexts(content)).length)fail('REGRESSION');
  return {starId:r.starId,proposalId:r.recordId,contentDigest:contentDigestOf(content),sourceRevision:digest({claims,sources:input.sources}),editorialVersion:editorial.version,publicationIdentity:null,canonicalRegistration:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',releasePermission:'NONE',publication:'WITHHELD',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'};
 });
 return {schema:'b3.supporting-star-cohort-proposal-handoff/1',cohort:IDS,records,newCanonicalRecords:0,newEditorialApprovals:0,newReleased:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=JSON.stringify(prepareSupportingCohortC(),null,2)+'\n';
 if(process.argv[2]==='--check'){if(read(DIR+'/handoff.generated.json')!==text)throw Error('STALE_HANDOFF');}
 else if(process.argv[2]!=='--print')throw Error('Use --check or --print');
 process.stdout.write(text);
}
