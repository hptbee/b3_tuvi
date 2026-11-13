// Policy/3 V3 family builder. Default is read-only; no reviewer execution. Writes require explicit CLI flags.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {RELEASE_POLICY,publicProvenance,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {AI_REVIEWERS_PATH,aiLedgerPath,aiReviewsDir,aiReportPath,decisionProblem,isCommissionedRejectionAt} from '../src/knowledge/stars/aiReleasePolicy.js';
import {V3_LIBRARY_ID,V3_ARTIFACT_SCHEMA,V3_RECORD_IDS,tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {deriveV3Packet,V3_PALACE_SOURCE_SUCCESSORS} from '../src/knowledge/v3Release/v3Inputs.js';
import {revisionFileNumber,revisionFilesProblem} from '../src/knowledge/stars/recordRevisions.js';
import {applyV3Revisions,RECORDED_V3_QA_FINDINGS} from '../src/knowledge/v3Release/v3Revisions.js';
import {v3AiReleaseEvaluator} from '../src/knowledge/v3Release/v3Policy.js';
import {REPO_ROOT,AI_LEDGER_POLICY,readReports,readRevisions,symlinkedUnder,serialize,syncAiLedger,aiLedgerDrift,reportsSha256,futureTimestamps,releaseWarnings} from './buildStarRelease.mjs';
export const V3_PATHS=Object.freeze({reviewers:'docs/knowledge/releases/authorized-reviewers.json',aiReviewers:AI_REVIEWERS_PATH,
 aiLedger:aiLedgerPath(V3_LIBRARY_ID),artifact:'backend/src/knowledge/v3Release/v3-release.v1.json'});
export const readV3Text=(root,p)=>{try{if(symlinkedUnder(root,p))return null;const f=path.join(root,p);return fs.lstatSync(f).isFile()?fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'):null;}catch{return null;}};
export const V3_AI_LEDGER_POLICY=AI_LEDGER_POLICY
 .replace('backend/scripts/buildStarRelease.mjs --sync-ledger','backend/scripts/buildV3Release.mjs --sync-ledger')
 .replace('scripts/release/record-ai-review.mjs from','scripts/release/record-ai-review.mjs --library v3 from');
export const V3_LIBRARY=Object.freeze({libraryId:V3_LIBRARY_ID,contentVersion:'v3-interpretation-units/1',starIds:V3_RECORD_IDS,paths:V3_PATHS,
 reviewsDir:aiReviewsDir(V3_LIBRARY_ID),revisionsDir:`docs/knowledge/releases/${V3_LIBRARY_ID}/revisions`,aiPolicy:V3_AI_LEDGER_POLICY,
 evaluator:v3AiReleaseEvaluator,buildCommand:'backend/scripts/buildV3Release.mjs',readInputs:(library,root)=>readV3Inputs(library,root)});
/**
 * Governance gate of the same-ID source successors (V3_PALACE_SOURCE_SUCCESSORS). Each entry declares `baseDecisions`, the exact AI ledger
 * history of the record when the successor was registered; it may hold no approval. The gate refuses any approval of the base digest or
 * of any digest in that history, and any recorded base decision the declaration does not name, so a released or once-approved digest is
 * never silently replaced. Decisions appended later belong to the successor's own digests.
 * Returns null, V3_SOURCE_SUCCESSOR_BASE_APPROVED, V3_SOURCE_SUCCESSOR_BASE_HISTORY or V3_SOURCE_SUCCESSOR_LEDGER_UNREADABLE.
 * There is no source-successor path for a released or once-approved record: its only governed change is a post-release QA text revision
 * (v3Revisions.js RECORDED_V3_QA_FINDINGS), which cannot change the definition.
 */
export function palaceSourceSuccessorProblem(ledger,registrations=V3_PALACE_SOURCE_SUCCESSORS){
 if(!registrations.length)return null;
 if(ledger.reason||!ledger.value)return 'V3_SOURCE_SUCCESSOR_LEDGER_UNREADABLE';
 for(const pin of registrations){
  const history=Array.isArray(pin.baseDecisions)?pin.baseDecisions:null,decisions=ledger.value.get(tokenOf(pin.unitId))?.aiVerification??[];
  if(!history||history.some(d=>d?.decision!=='rejected'))return 'V3_SOURCE_SUCCESSOR_BASE_APPROVED';
  const old=new Set([pin.baseDigest,...history.map(d=>d.reviewedDigest)]);
  if(decisions.some(d=>d?.decision==='approved'&&old.has(d.reviewedDigest)))return 'V3_SOURCE_SUCCESSOR_BASE_APPROVED';
  // A recorded decision of the base digest must be one the declaration names (a rejection): an undeclared one is refused.
  if(decisions.some(d=>d?.reviewedDigest===pin.baseDigest&&!history.some(h=>h.decision===d.decision&&h.reviewedDigest===d.reviewedDigest)))return 'V3_SOURCE_SUCCESSOR_BASE_HISTORY';
 }
 return null;
}
export function readV3Inputs(library=V3_LIBRARY,root=REPO_ROOT,options={}){
 const read=options.read??(p=>readV3Text(root,p)),reports=options.reports??readReports(library,root),revisions=options.revisions??readRevisions(library,root),derivation=deriveV3Packet(read);
 const registrations=options.sourceSuccessors??V3_PALACE_SOURCE_SUCCESSORS;
 let packet=derivation.packet,revisionProblem=null,superseded=new Set(),supersededByRecord=new Map(),postReleaseBases=new Map();
 try{if(symlinkedUnder(root,library.revisionsDir)||symlinkedUnder(root,library.reviewsDir))throw Error('V3_SYMLINKED_INPUT');
  const names=revisionFilesProblem(Object.keys(revisions));if(names)throw Error(names);if(!packet)throw Error(derivation.problem);const registries=v3AiReleaseEvaluator.readRegistries({aiReviewers:read(library.paths.aiReviewers),reviewers:read(library.paths.reviewers),now:Date.now()});
  const ledger=v3AiReleaseEvaluator.readLedger(read(library.paths.aiLedger));
  // Same-ID source successors never replace a released or once-approved digest: refused while the record's ledger entry holds any
  // approval (a readable ledger is required). A recorded rejection of the base stays history only and is not carried to the successor.
  const sourceSuccessorProblem=palaceSourceSuccessorProblem(ledger,registrations);if(sourceSuccessorProblem)throw Error(sourceSuccessorProblem);
  // A motivating report is a recorded, fully valid decision; one at a path other than the ordinary one must be a recorded
  // commissioned post-publication rejection in its ledger context (OD-PP-1).
  const verify=(reportPath,digest,starId)=>{const entry=ledger.value?.get(starId),i=entry?entry.aiVerification.findIndex(d=>d?.reportPath===reportPath):-1,d=i>=0?entry.aiVerification[i]:null;
   if(!d||registries.reason)return false;
   if(reportPath!==aiReportPath(V3_LIBRARY_ID,starId,digest)&&!isCommissionedRejectionAt(entry.aiVerification,i,{libraryId:V3_LIBRARY_ID,starId}))return false;
   return !decisionProblem(d,{libraryId:V3_LIBRARY_ID,starId,contentDigest:digest,profiles:registries.profiles,reports,now:Date.now(),requireApproval:false});};
  // A recorded pre-publication correction is valid only while the ledger holds no decision of any kind for its base
  // digest (a readable ledger is required; an unreadable one refuses the correction).
  const verifyCorrection=(digest,starId)=>{if(ledger.reason||!ledger.value)return false;const entry=ledger.value.get(starId);const basePath=aiReportPath(V3_LIBRARY_ID,starId,digest);return Boolean(entry)&&entry.aiVerification.every(d=>d?.reviewedDigest!==digest&&d?.reportPath!==basePath)&&!Object.hasOwn(reports,basePath);};
  // Revision files apply in numeric REVISIONS-n order whatever order the caller listed them in (a record's revision n+1
  // may sit in a later file than lexical order puts first, e.g. REVISIONS-15 after REVISIONS-7).
  // Committed QA finding reports (post-release corrections) are read only at their listed paths.
  const qaReports=Object.fromEntries(Object.values(RECORDED_V3_QA_FINDINGS).map(e=>[e.reportPath,read(e.reportPath)]).filter(([,t])=>typeof t==='string'));
  const applied=applyV3Revisions(packet,Object.keys(revisions).sort((a,b)=>revisionFileNumber(a)-revisionFileNumber(b)).map(k=>revisions[k]),{...reports,...qaReports},verify,verifyCorrection,
   (digest,starId)=>!ledger.reason&&Boolean(ledger.value?.get(starId)?.aiVerification.some(d=>d?.reviewedDigest===digest)));packet=applied.packet;superseded=applied.superseded;supersededByRecord=applied.supersededByRecord;postReleaseBases=applied.postReleaseBases;}catch(e){revisionProblem=e.message;packet=null;}
 return {packet:packet?JSON.stringify(packet):'{}',derivation,revisionProblem,superseded,supersededByRecord,postReleaseBases,revisions,reports,
  aiLedger:read(library.paths.aiLedger),aiReviewers:read(library.paths.aiReviewers),reviewers:read(library.paths.reviewers)};
}
export function deriveV3Release(inputs,{now=Date.now()}={}){
 const evaluation=v3AiReleaseEvaluator.evaluate({...inputs,now});let packet=null;try{packet=JSON.parse(inputs.packet);}catch{}
 const records=new Map((packet?.records??[]).map(r=>[r.starId,r]));
 const artifact={schema:V3_ARTIFACT_SCHEMA,libraryId:V3_LIBRARY_ID,policy:RELEASE_POLICY,contentVersion:V3_LIBRARY.contentVersion,
  derivedFrom:{packetSha256:sha256Hex(inputs.packet??''),aiLedgerSha256:sha256Hex(inputs.aiLedger??''),aiReviewersSha256:sha256Hex(inputs.aiReviewers??''),reviewersSha256:sha256Hex(inputs.reviewers??''),reportsSha256:reportsSha256(inputs.reports)},
  candidates:evaluation.records.map(r=>r.eligible?{candidateId:r.starId,publication:'released',contentDigest:r.contentDigest,publicContent:records.get(r.starId).publicContent,provenance:publicProvenance(r.provenance.sourceAuthentication)}:{candidateId:r.starId,publication:'withheld'})};
 return {artifact,evaluation};
}
export function v3CheckProblems(inputs,artifact,committed,{root=REPO_ROOT,now=Date.now()}={}){
 return [...futureTimestamps(inputs,now),...(inputs.revisionProblem?[inputs.revisionProblem]:[]),
  ...Object.values(V3_PATHS).filter(p=>symlinkedUnder(root,p)).map(()=> 'V3_SYMLINKED_INPUT'),
  ...aiLedgerDrift(V3_LIBRARY,inputs.packet,inputs.aiLedger),...(committed!==serialize(artifact)?['V3_ARTIFACT_STALE']:[])];
}
export function printV3ReleaseStatus(inputs,evaluation,{log=console.log,warn=console.error}={}){
 for(const warning of releaseWarnings(V3_LIBRARY,inputs,evaluation))warn(`\n!!!!!!!!!!!! ${warning}\n`);
 log(JSON.stringify({libraryId:V3_LIBRARY_ID,records:evaluation.records.map(r=>({id:r.starId,publication:r.eligible?'RELEASED':'WITHHELD',reasons:r.reasons}))}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2);if(args.length>1||args.some(a=>!['--check','--write','--sync-ledger'].includes(a)))throw Error('Use --check, --write or --sync-ledger');
 const inputs=readV3Inputs(),{artifact,evaluation}=deriveV3Release(inputs);
 if(args.includes('--sync-ledger')){
  if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
  fs.mkdirSync(path.dirname(path.join(REPO_ROOT,V3_PATHS.aiLedger)),{recursive:true});
  if(symlinkedUnder(REPO_ROOT,V3_PATHS.aiLedger))throw Error('V3_SYMLINKED_INPUT');
  fs.writeFileSync(path.join(REPO_ROOT,V3_PATHS.aiLedger),serialize(syncAiLedger(V3_LIBRARY,inputs.packet,inputs.aiLedger)));
 }else if(args.includes('--write')){
  const problems=v3CheckProblems(inputs,artifact,serialize(artifact));if(problems.length)throw Error(problems.join(', '));
  fs.writeFileSync(path.join(REPO_ROOT,V3_PATHS.artifact),serialize(artifact));
 }else if(args.includes('--check')){
  const problems=v3CheckProblems(inputs,artifact,readV3Text(REPO_ROOT,V3_PATHS.artifact));if(problems.length)throw Error(problems.join(', '));
 }
 printV3ReleaseStatus(inputs,evaluation);
}
