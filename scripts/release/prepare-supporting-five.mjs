// Bounded PRIVATE cohort. Not a release evaluator, registered review, library or executable interpretation.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseStrictJson} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {sha256Hex,canonicalJson} from '../../backend/src/knowledge/stars/starContent.js';
import {buildSupportingPublicContent,supportingPublicContentProblems,contentDigestOf,SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
export const ROOT=fileURLToPath(new URL('../../',import.meta.url));
export const DIR='docs/engineering/release-preparation/supporting-five-knowledge';
export const IDS=Object.freeze(['thien_hinh','thien_dieu','dao_hoa','hong_loan','thien_hy']);
const NAMES={thien_hinh:['Thiên Hình','天刑'],thien_dieu:['Thiên Diêu','天姚'],dao_hoa:['Đào Hoa',null],hong_loan:['Hồng Loan','紅鸞'],thien_hy:['Thiên Hỷ','天喜']};
const MEANING={thien_hinh:['Q-HINH'],thien_dieu:['Q-YAO'],dao_hoa:['T1-OBS'],hong_loan:['T1-OBS'],thien_hy:['t1-hy-joy.txt']};
const fixturePath='backend/test/fixtures/supportingFiveSourcePins.json';
const fail=s=>{throw Error('SUPPORTING_FIVE_'+s);};
const same=(a,b)=>canonicalJson(a)===canonicalJson(b);
const keys=(v,list)=>v&&typeof v==='object'&&!Array.isArray(v)&&same(Object.keys(v).sort(),[...list].sort());
function read(root,p){const base=fs.realpathSync(root),full=path.resolve(base,p);if(!full.startsWith(base+path.sep)||fs.realpathSync(full)!==full||!fs.lstatSync(full).isFile())fail('UNSAFE_SOURCE');return fs.readFileSync(full,'utf8').replaceAll('\r\n','\n');}
export function prepareSupportingFive(root=ROOT){
 const proposal=parseStrictJson(read(root,DIR+'/candidates.authored.json')),fixture=parseStrictJson(read(root,fixturePath));
 if(!keys(proposal,['schema','scope','cohort','publicationIdentity','sources','records'])||proposal.schema!=='b3.supporting-star-cohort-proposal/1'||proposal.scope!=='GENERAL_PRIVATE_PROPOSALS'||proposal.publicationIdentity!==null||!same(proposal.cohort,IDS)||!same(proposal.records.map(r=>r.starId),IDS))fail('COHORT_IDENTITY');
 const expected=Object.fromEntries(fixture.pins.map(({id,...p})=>[id,{...p,evidenceKind:'ORIGINAL_RETAINED_TEXT'}]));
 const obsPath=DIR+'/evidence/t1-observations.txt',notes=read(root,obsPath);
 expected['T1-OBS']={path:obsPath,startLine:1,endLine:7,lfSha256:sha256Hex(notes.trimEnd()),fileLfSha256:sha256Hex(notes),sourceClass:'AI_REMOTE_OBSERVATIONS_NOT_ORIGINAL_TEXT',evidenceKind:'OBSERVATION_ONLY',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'};
 if(!same(Object.keys(proposal.sources).sort(),Object.keys(expected).sort()))fail('SOURCE_SCOPE');
 for(const [id,s] of Object.entries(proposal.sources)){
  if(!same(s,expected[id]))fail('SOURCE_IDENTITY');const text=read(root,s.path);
  if(sha256Hex(text)!==s.fileLfSha256||sha256Hex(text.split('\n').slice(s.startLine-1,s.endLine).join('\n'))!==s.lfSha256)fail('SOURCE_PIN');
 }
 const prepared=proposal.records.map(r=>{
  if(!keys(r,['recordId','starId','nameVi','nameHan','aliases','identity','classification','attributes','themes','conditions','disputedReadings','excludedScopes','gaps','editorial','status','meaningEvidence'])||r.recordId!=='proposal.supporting-five.'+r.starId||SUPPORTING_STAR_IDS.includes(r.starId))fail('RECORD_IDENTITY');
  if(!same(r.status,{source:'SOURCE_LOCATED',authoring:'AUTHORED',editorialReview:'NOT_PERFORMED',publication:'WITHHELD'})||r.editorial?.method!=='SOURCE_VISIBLE_PRIVATE_PROPOSAL'||r.editorial.sourceTextVisibleToAuthor!==true||!/^supporting-five-proposal\/[1-9]\d*$/.test(r.editorial.version))fail('NON_GRANTING_STATUS');
  if(r.classification.value!=='unclassified'||r.classification.groupVi!==null)fail('UNSOURCED_CLASSIFICATION');
  if(r.starId==='dao_hoa'&&(r.nameHan!==null||!r.gaps.includes('HAN_IDENTITY_NOT_GLOBALLY_ESTABLISHED')))fail('DAO_HAN_UNRESOLVED');
  if(!same([r.nameVi,r.nameHan],NAMES[r.starId])||!same(r.aliases.map(a=>a.name),r.starId==='thien_dieu'?['Thiên Riêu']:[]))fail('NAME_OR_ALIAS');
  if(!same(r.meaningEvidence,MEANING[r.starId]))fail('MEANING_SOURCE_SCOPE');
  if(!Array.isArray(r.meaningEvidence)||!r.meaningEvidence.length||r.meaningEvidence.some(id=>!Object.hasOwn(expected,id)))fail('MEANING_EVIDENCE');
  const claims=[r.identity,...r.aliases,...Object.values(r.attributes),...r.themes,...r.conditions,...r.disputedReadings,...r.excludedScopes];const cited=new Set(r.meaningEvidence);let citations=0;
  for(const claim of claims){
   if(!Array.isArray(claim?.evidence)||!claim.evidence.length)fail('MISSING_CLAIM_EVIDENCE');
   for(const loc of claim.evidence){if(!keys(loc,['source','startLine','endLine','lfSha256']))fail('LOCATOR');const s=expected[loc.source];if(!s||loc.startLine!==s.startLine||loc.endLine!==s.endLine||loc.lfSha256!==s.lfSha256)fail('LOCATOR');cited.add(loc.source);citations++;}
  }
  for(const c of [...r.themes,...r.conditions])if(c.evidence.some(e=>!MEANING[r.starId].includes(e.source)))fail('CLAIM_SOURCE_SCOPE');
  const attributeSource={dao_hoa:'t1-dao-hong-elements.txt',hong_loan:'t1-dao-hong-elements.txt',thien_hy:'t1-hy-joy.txt'};
  const values={dao_hoa:['Mộc'],hong_loan:['Thủy đới Kim'],thien_hy:['Thủy']};
  if(attributeSource[r.starId]){if(!same(Object.keys(r.attributes),['element'])||!same(r.attributes.element.values,values[r.starId])||r.attributes.element.evidence.some(e=>e.source!==attributeSource[r.starId]))fail('ATTRIBUTE_SOURCE');}
  else if(Object.keys(r.attributes).length)fail('UNSOURCED_ATTRIBUTE');
  if(!same(r.excludedScopes.map(e=>e.kind),['runtime_interactions','temporal_interpretation','whole_chart_synthesis']))fail('EXECUTION_SCOPE');
  for(const c of r.conditions)if(!keys(c,['key','kind','summaryEn','polarity','evidence'])||!['SOURCE_PROSE_ONLY','SHARED_SOURCE_SCOPE'].includes(c.kind))fail('NON_EXECUTABLE_CONDITION');
  const noteDerived=r.meaningEvidence.includes('T1-OBS');
  if(['dao_hoa','hong_loan'].includes(r.starId)&&(!noteDerived||!r.gaps.includes('ORIGINAL_GENERAL_SOURCE_NOT_MATERIALIZED')||r.conditions.some(c=>c.kind!=='SHARED_SOURCE_SCOPE')))fail('SHARED_SOURCE_SCOPE');
  if(r.starId==='thien_hy'&&(r.themes.some(t=>t.polarity==='unfavourable')||!same(r.meaningEvidence,['t1-hy-joy.txt'])))fail('HY_UNSOURCED_ADVERSE');
  const publicContent=buildSupportingPublicContent(r);if(supportingPublicContentProblems(publicContent).length)fail('CONTENT_SHAPE');
  const {editorial,...sourceRecord}=r,sourceRevision=sha256Hex(canonicalJson({...sourceRecord,themes:r.themes.map(({labelVi,...t})=>t),sources:[...cited].sort().map(id=>({id,...expected[id]}))}));
  const contentDigest=contentDigestOf(publicContent),editorialVersion=editorial.version;
  const proposalDigest=sha256Hex(canonicalJson({record:r,sourceRevision,contentDigest,editorialVersion}));
  return {record:r,publicContent,handoff:{starId:r.starId,recordId:r.recordId,contentDigest,sourceRevision,editorialVersion,proposalDigest,citations,
   state:'AUTHORED',technicalChecks:'HASH_AND_CONTENT_SHAPE_PASS',meaningCoverage:noteDerived?'SOURCE_LIMITED_OBSERVATIONS_ONLY':'BOUNDED_LOCAL_ORIGINAL_CORE',
   unresolvedOriginalComparisons:cited.has('T1-OBS'),registered:false,publicationIdentity:null,editorialReview:'NOT_PERFORMED',publication:'WITHHELD',releasePermission:'NONE',
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',blockers:r.gaps}};
 });
 return {proposal,prepared,handoff:{schema:'b3.supporting-star-cohort-proposal-handoff/1',cohort:IDS,records:prepared.map(p=>p.handoff),newCanonicalVerified:0,newEditoriallyApproved:0,newReleased:0,
  next:'Materialize missing original source passages and resolve source/identity scopes first. Reconcile a separate bounded canonical registration without modifying the frozen 12-record packet, regenerate genuine current-content bundles, then obtain an eligible registered editorial review. This proposal cannot supply a canonical approval.'}};
}
export function run(args){if(args.length!==1||!['--check','--print'].includes(args[0]))fail('USE_CHECK_OR_PRINT');const {handoff}=prepareSupportingFive(),text=JSON.stringify(handoff,null,2)+'\n';if(args[0]==='--check'&&read(ROOT,DIR+'/handoff.generated.json')!==text)fail('STALE_HANDOFF');process.stdout.write(text);return handoff;}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run(process.argv.slice(2));
