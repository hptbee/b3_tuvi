// One PRIVATE Khôi/Việt research proposal, not a registered library, executor or review bundle.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {canonicalJson,sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {checkAncestors} from './prepare-ai-review.mjs';
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const DIR='docs/engineering/release-preparation/supporting-khoi-viet-c1';
const Q2='docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';
const SOURCES=Object.freeze({
 'Q2-CLASS':[Q2,85,86], 'Q2-GENERAL':[Q2,448,451],
 'Q3-CONDITIONAL':['docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',491,496],
 'M3-CLASS':['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',142,144],
 'T1-PLACEMENT':['docs/knowledge/research/v3-p3-source-fixture-verification/evidence/t1-p11-khoi-viet.txt',4,10],
 'MODERN-PLACEMENT':['docs/knowledge/research/fortune/modern-minor/review-context.txt',2505,2510],
});
const SOURCE_CLASSES=Object.freeze({'Q2-CLASS':['QING_QUANSHU','pinned_transcription'],'Q2-GENERAL':['QING_QUANSHU','pinned_transcription'],'Q3-CONDITIONAL':['QING_QUANSHU','pinned_transcription'],'M3-CLASS':['MING_NAJ','ai_image_transcription'],'T1-PLACEMENT':['TAN_BIEN','retained_transcription'],'MODERN-PLACEMENT':['MODERN_IZTRO','modern_documentation']});
const fail=s=>{throw Error('SUPPORTING_PAIR_'+s);};
function read(root,p){const base=fs.realpathSync(root),full=path.resolve(base,p);if(!full.startsWith(base+path.sep)||fs.realpathSync(full)!==full||!fs.lstatSync(full).isFile())fail('UNSAFE_SOURCE');return fs.readFileSync(full,'utf8').replaceAll('\r\n','\n');}
const sorted=x=>[...x].sort();
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
const keys=(value,expected)=>value&&typeof value==='object'&&!Array.isArray(value)&&same(sorted(Object.keys(value)),sorted(expected));
export function prepareSupportingPair(root=ROOT){
 const proposal=parseStrictJson(read(root,DIR+'/candidate.authored.json')),r=proposal.record;
 if(!keys(proposal,['schema','scope','publicationIdentity','contractReadiness','sources','record'])||!keys(r,['recordId','starIds','nameVi','nameHan','sourceSpellings','aliases','identity','classification','sourceFamilies','attributes','themes','conditions','disputedReadings','excludedScopes','gaps','editorial','status']))fail('UNKNOWN_FIELD');
 if(proposal.schema!=='b3.supporting-pair-proposal/1'||proposal.scope!=='PAIR_GENERAL_PROPOSAL_ONLY'||proposal.publicationIdentity!==null||proposal.contractReadiness!=='BLOCKED_PAIR_CONTRACT')fail('ISOLATION');
 if(r?.recordId!=='proposal.khoi_viet.general.v1'||!same(r.starIds,['thien_khoi','thien_viet'])||Object.hasOwn(r,'starId')||r.nameHan!=='魁鉞'||r.identity?.status!=='PAIR_ONLY_PROPOSAL')fail('PAIR_IDENTITY');
 if(!same(r.status,{research:'AUTHORED',technicalVerification:'PENDING_CHECKS',editorialApproval:'NONE',publication:'WITHHELD'}))fail('NON_GRANTING_STATUS');
 if(r.editorial?.sourceTextVisibleToAuthor!==true||r.editorial.method!=='SOURCE_VISIBLE_ENGINEERING_PROPOSAL_NOT_REGISTERED_REVIEW'||!/^supporting-khoi-viet-proposal\/[1-9]\d*$/.test(r.editorial.version))fail('AUTHORSHIP');
 if(!same(sorted(Object.keys(proposal.sources)),sorted(Object.keys(SOURCES))))fail('SOURCE_SCOPE');
 if(!same(r.sourceSpellings,['魁鉞'])||!same(r.aliases,[])||!same(r.sourceFamilies,['QING_QUANSHU','MING_NAJ','TAN_BIEN','MODERN_IZTRO']))fail('SOURCE_IDENTITY');
 const spans={};
 for(const [id,[p,a,b]] of Object.entries(SOURCES)){
  const s=proposal.sources[id],text=read(root,p),span=text.split('\n').slice(a-1,b).join('\n');
  if(!keys(s,['path','startLine','endLine','lfSha256','fileLfSha256','family','witnessKind','sourceAuthentication','rights'])||s.path!==p||s.startLine!==a||s.endLine!==b||s.lfSha256!==sha256Hex(span)||s.fileLfSha256!==sha256Hex(text)||s.sourceAuthentication!=='UNRESOLVED'||s.rights!=='UNRESOLVED')fail('SOURCE_PIN');spans[id]=span;
 }
 for(const [id,s] of Object.entries(proposal.sources))if(!same([s.family,s.witnessKind],SOURCE_CLASSES[id]))fail('SOURCE_CLASS');
 for(const c of r.conditions)if(!keys(c,['key','kind','summaryEn','polarity','evidence'])||c.kind!=='source_condition')fail('CONDITION_NOT_PROSE');
 const claims=[r.identity,r.classification,r.attributes?.element,...r.themes,...r.conditions,...r.disputedReadings,...r.excludedScopes];
 let citations=0;
 for(const claim of claims){
  if(!Array.isArray(claim?.evidence)||!claim.evidence.length)fail('MISSING_CLAIM_EVIDENCE');
  for(const loc of claim.evidence){
   if(!keys(loc,['source','startLine','endLine','lfSha256']))fail('LOCATOR');
   const source=proposal.sources[loc.source];
   if(!source||loc.startLine!==source.startLine||loc.endLine!==source.endLine||loc.lfSha256!==source.lfSha256)fail('LOCATOR');
   citations++;
  }
 }
 if(!citations||r.classification.value!=='cat_tinh'||r.classification.groupVi!==null||!same(r.attributes.element.values,['Hỏa']))fail('CLASSIFICATION');
 if(!spans['Q2-GENERAL'].includes('逢兇忌不為文章秀士，可為弟子之師')||!r.themes.some(t=>t.key==='learning_limit'&&t.polarity==='unfavourable')||!r.conditions.some(c=>c.key==='inauspicious_literary_limit'&&c.polarity==='unfavourable'))fail('ADVERSE_QUALIFIER');
 if(!same(sorted(r.excludedScopes.map(s=>s.kind)),['formation_geometry','interaction_execution','standalone_palace_units','temporal_interpretation']))fail('EXCLUDED_SCOPE');
 if(!same(sorted(r.gaps),['INDIVIDUAL_SOURCE_ATTRIBUTION_UNRESOLVED','PAIR_CONTRACT_NOT_ADOPTED','REGISTERED_EDITORIAL_REVIEW_NOT_PERFORMED','RIGHTS_UNRESOLVED','SOURCE_AUTHENTICATION_UNRESOLVED']))fail('GAPS');
 const publicContent=buildSupportingPublicContent(r);if(supportingPublicContentProblems(publicContent).length)fail('CONTENT_SHAPE');
 const editorialVersion=r.editorial.version;
 const {editorial,...sourceRecord}=r;
 const sourceRevision=sha256Hex(canonicalJson({...sourceRecord,themes:r.themes.map(({labelVi,...theme})=>theme),sources:proposal.sources}));
 const contentDigest=contentDigestOf(publicContent),proposalDigest=sha256Hex(canonicalJson({proposal,sourceRevision,editorialVersion,contentDigest}));
 return {proposal,publicContent,handoff:{schema:'b3.supporting-pair-proposal-handoff/1',recordId:r.recordId,starIds:r.starIds,publicationIdentity:null,scope:proposal.scope,
  contractReadiness:proposal.contractReadiness,contentDigest,sourceRevision,editorialVersion,proposalDigest,citations,
  technicalChecks:'SOURCE_HASH_AND_CONTENT_SHAPE_ONLY',canonicalVerification:'NOT_REGISTERED',editorialReview:'NOT_PERFORMED',publication:'WITHHELD',releasePermission:'NONE',
  sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',next:'Review pair-level source scope and adopt a compatible identity contract through a separate legitimate decision before canonical registration. Then generate a fresh canonical bundle and obtain a genuine eligible registered editorial review. This proposal grants nothing.'}};
}
export function writeSupportingPairHandoff(root=ROOT){
 const {handoff}=prepareSupportingPair(root),text=JSON.stringify(handoff,null,2)+'\n',target=path.join(root,DIR,'handoff.generated.json'),dir=path.dirname(target);
 checkAncestors(dir);
 let stat;try{stat=fs.lstatSync(target);}catch(error){if(error.code!=='ENOENT')throw error;}
 if(stat&&(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1))fail('UNSAFE_OUTPUT');
 // Exclusive staging + atomic replacement never follows a target symlink, including a concurrent target swap.
 const temp=fs.mkdtempSync(path.join(dir,'.pair-handoff-'));
 try{const staged=path.join(temp,'handoff.json');fs.writeFileSync(staged,text,{flag:'wx',mode:0o600});checkAncestors(dir);fs.renameSync(staged,target);}
 finally{fs.rmSync(temp,{recursive:true,force:true});}
 return handoff;
}
export function run(args){
 if(args.length!==1||!['--check','--write'].includes(args[0]))fail('USE_CHECK_OR_WRITE');
 const handoff=args[0]==='--write'?writeSupportingPairHandoff():prepareSupportingPair().handoff;
 if(args[0]==='--check'&&read(ROOT,DIR+'/handoff.generated.json')!==JSON.stringify(handoff,null,2)+'\n')fail('STALE_HANDOFF');
 console.log(JSON.stringify(handoff));return handoff;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run(process.argv.slice(2));
