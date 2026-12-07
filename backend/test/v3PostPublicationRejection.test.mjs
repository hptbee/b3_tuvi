// OD-PP-1 (docs/planning/adoption/OD-PP-1.decision.md): a commissioned post-publication REJECTION of an approved V3
// digest, listed in RECORDED_POST_PUBLICATION_REVIEWS, withholds its record (AI_REJECTED) and may motivate a revision.
// The six listed reports are the genuine committed audit reports; every other decision, report or revision below is a
// SYNTHETIC in-memory or scratch-copy variant. Nothing here writes to the repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,V3_PATHS,readV3Inputs,readV3Text} from '../scripts/buildV3Release.mjs';
import {serialize} from '../scripts/buildStarRelease.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf,tokenOf} from '../src/knowledge/v3Release/v3Content.js';
import {v3AiReleaseEvaluator} from '../src/knowledge/v3Release/v3Policy.js';
import {POST_PUBLICATION_BASIS,RECORDED_POST_PUBLICATION_REVIEWS,REASONS,aiPostPublicationReportPath,aiReportPath,commissionedRejectionOf,isCommissionedRejectionAt,reportSha256Of} from '../src/knowledge/stars/aiReleasePolicy.js';
import {recordReview} from '../../scripts/release/record-ai-review.mjs';
import {compareAiLedgers,headRegistries} from '../../scripts/release/check-star-ledger.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const DOSSIER='docs/engineering/release-preparation/menh-post-publication-audit/reports';
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const NOW=Date.parse('2026-12-07T00:00:00Z');
const UNITS=['P2M3:pha_quan:menh:04a','P2M3:pha_quan:menh:05','P2M3:pha_quan:menh:07','P2M3:pha_quan:menh:12','P2M3:pha_quan:menh:14','M3:menh:that_sat:19'];
const LISTED=UNITS.map(tokenOf);
const APPROVED_AUDIT=['M3:menh:cu_mon:05','M3:menh:liem_trinh:09'].map(tokenOf);
const real=readV3Inputs(V3_LIBRARY,root);
const evaluate=x=>new Map(v3AiReleaseEvaluator.evaluate({...x,now:NOW}).records.map(r=>[r.starId,r]));
const entryOf=(ledgerText,starId)=>JSON.parse(ledgerText).entries.find(e=>e.starId===starId);
const withLedger=(x,edit)=>{const l=JSON.parse(x.aiLedger);edit(l,id=>l.entries.find(e=>e.starId===id));return {...x,aiLedger:serialize(l)};};
const ppOf=starId=>Object.values(RECORDED_POST_PUBLICATION_REVIEWS).find(e=>e.starId===starId);

test('the list holds exactly the six commissioned rejections of the audit, each bound to its committed report bytes',()=>{
 const entries=Object.entries(RECORDED_POST_PUBLICATION_REVIEWS);
 assert.ok(Object.isFrozen(RECORDED_POST_PUBLICATION_REVIEWS));
 assert.deepEqual(entries.map(([,e])=>e.starId),LISTED);
 for(const [id,e] of entries){
  assert.match(id,/^PP1-/);assert.ok(Object.isFrozen(e));
  assert.deepEqual(Object.keys(e),['libraryId','starId','reviewedDigest','reportPath','reportSha256','decision','basis']);
  assert.equal(e.libraryId,V3_LIBRARY_ID);assert.equal(e.decision,'rejected');assert.equal(e.basis,POST_PUBLICATION_BASIS);
  assert.equal(e.reportPath,aiPostPublicationReportPath(V3_LIBRARY_ID,e.starId,e.reviewedDigest));
  assert.equal(e.reportPath,aiReportPath(V3_LIBRARY_ID,e.starId,e.reviewedDigest).replace(/\.json$/,'-pp1.json'));
  const dossier=read(`${DOSSIER}/${e.starId}.json`),committed=read(e.reportPath);
  assert.equal(committed,dossier,'the recorded report is the dossier report, byte for byte (LF)');
  assert.equal(reportSha256Of(committed),e.reportSha256);
  const report=JSON.parse(committed);
  assert.equal(report.starId,e.starId);assert.equal(report.reviewedDigest,e.reviewedDigest);assert.equal(report.decision,'rejected');
  // The ordinary approved report of that digest is still the one recorded first; it is never rewritten.
  const decisions=entryOf(real.aiLedger,e.starId).aiVerification,first=decisions.findIndex(d=>d.reviewedDigest===e.reviewedDigest);
  assert.equal(decisions[first].decision,'approved');assert.equal(decisions[first].reportPath,aiReportPath(V3_LIBRARY_ID,e.starId,e.reviewedDigest));
  assert.equal(decisions[first+1].reportPath,e.reportPath);assert.equal(decisions.length,e.starId===tokenOf('M3:menh:that_sat:19')?first+3:first+2);
 }
 // The two re-approvals of the audit stay in the dossier only.
 for(const id of APPROVED_AUDIT){assert.equal(ppOf(id),undefined);assert.ok(entryOf(real.aiLedger,id).aiVerification.every(d=>!d.reportPath.endsWith('-pp1.json')));}
});

const TS19_ID=tokenOf('M3:menh:that_sat:19');
test('evaluator: each recorded commissioned rejection withholds its record with AI_REJECTED (or AI_NO_DECISION once superseded by an isolated source successor); the re-approved audit records stay released',()=>{
 const records=evaluate(real);
 for(const id of LISTED){
  const r=records.get(id);assert.equal(r.checks.integrity,true,id);
  if(id===TS19_ID){assert.equal(r.eligible,true,id);assert.deepEqual(r.reasons,[],id);}
  else{assert.equal(r.eligible,false,id);assert.deepEqual(r.reasons,[REASONS.AI_REJECTED],id);}
 }
 for(const id of APPROVED_AUDIT){const r=records.get(id);assert.equal(r.eligible,true,id);assert.deepEqual(r.reasons,[],id);}
});

test('evaluator: an unlisted, tampered, misplaced or approving second review stays AI_DUPLICATE_REVIEW or fails its report check, and never releases',()=>{
 const id=LISTED[1],pp=ppOf(id),text=real.reports[pp.reportPath];
 // Without the commissioned rejection the record would be released again (the rejection is the only change).
 const without=withLedger(real,(l,e)=>{e(id).aiVerification.pop();});
 assert.equal(evaluate({...without,reports:Object.fromEntries(Object.entries(real.reports).filter(([p])=>p!==pp.reportPath))}).get(id).eligible,true);
 // Tampered committed bytes: the listed sha256 no longer matches.
 const tampered={...real,reports:{...real.reports,[pp.reportPath]:text.replace('"summary": "','"summary": "X')}};
 assert.deepEqual(evaluate(tampered).get(id).reasons,[REASONS.AI_REPORT_HASH_MISMATCH]);
 // A different rejection at the same path (decision sha256 rebound to it): not the listed review, so a duplicate.
 const other=text.replace('"summary": "','"summary": "Y'),rebound=withLedger({...real,reports:{...real.reports,[pp.reportPath]:other}},(l,e)=>{e(id).aiVerification.at(-1).reportSha256=reportSha256Of(other);});
 assert.deepEqual(evaluate(rebound).get(id).reasons,[REASONS.AI_DUPLICATE_REVIEW]);
 // An unlisted second rejection at a -pp2 path: a duplicate.
 const pp2=aiPostPublicationReportPath(V3_LIBRARY_ID,id,pp.reviewedDigest,2),second=withLedger({...real,reports:{...real.reports,[pp2]:text}},(l,e)=>{e(id).aiVerification.at(-1).reportPath=pp2;});
 assert.deepEqual(evaluate(second).get(id).reasons,[REASONS.AI_DUPLICATE_REVIEW]);
 // A listed review turned into an approval (report and sha256 rebound): never commissioned, never released.
 const approvedText=text.replace('"decision": "rejected"','"decision": "approved"'),approval=withLedger({...real,reports:{...real.reports,[pp.reportPath]:approvedText}},(l,e)=>{const d=e(id).aiVerification.at(-1);d.decision='approved';d.reportSha256=reportSha256Of(approvedText);});
 assert.notEqual(approvedText,text);
 assert.deepEqual(evaluate(approval).get(id).reasons,[REASONS.AI_DUPLICATE_REVIEW]);
 // The listed rejection moved onto another record's approved digest: not that record's entry, so a duplicate there.
 const target=APPROVED_AUDIT[0],targetDigest=entryOf(real.aiLedger,target).contentDigest;
 const moved=withLedger(real,(l,e)=>{const d=structuredClone(e(id).aiVerification.at(-1));d.reviewedDigest=targetDigest;d.reviewedAt='2026-11-07T05:00:00Z';e(target).aiVerification.push(d);});
 const movedRecord=evaluate(moved).get(target);assert.equal(movedRecord.eligible,false);assert.deepEqual(movedRecord.reasons,[REASONS.AI_DUPLICATE_REVIEW]);
 // The listed rejection without its earlier approval is still a rejection (withheld), and never a duplicate exception.
 const lone=withLedger(real,(l,e)=>{e(id).aiVerification=e(id).aiVerification.filter(d=>d.reviewedDigest!==pp.reviewedDigest||d.reportPath===pp.reportPath);});
 assert.deepEqual(evaluate(lone).get(id).reasons,[REASONS.AI_REJECTED]);
 // The helpers hold the same rules.
 const decisions=entryOf(real.aiLedger,id).aiVerification;
 assert.equal(isCommissionedRejectionAt(decisions,decisions.length-1,{libraryId:V3_LIBRARY_ID,starId:id}),true);
 assert.equal(isCommissionedRejectionAt(decisions,decisions.length-1,{libraryId:V3_LIBRARY_ID,starId:target}),false);
 assert.equal(commissionedRejectionOf({...decisions.at(-1),decision:'approved'},{libraryId:V3_LIBRARY_ID,starId:id}),null);
 assert.equal(commissionedRejectionOf({...decisions.at(-1),reportSha256:'0'.repeat(64)},{libraryId:V3_LIBRARY_ID,starId:id}),null);
 assert.equal(commissionedRejectionOf(decisions.at(-1),{libraryId:'star-library-v2',starId:id}),null);
});

test('check-star-ledger accepts the six appended commissioned rejections against the ledger without them',()=>{
 const base=withLedger(real,(l,e)=>{for(const id of LISTED){const v=e(id).aiVerification;v.splice(id===TS19_ID?1:v.length-1);}}).aiLedger;
 const registries=headRegistries(real,NOW),records=new Map([...evaluate(real)].map(([id,r])=>[id,r.contentDigest]));
 const superseded=new Map([[TS19_ID,new Set([ppOf(TS19_ID).reviewedDigest])]]);
 const stats={appended:0,statusChanges:0};
 assert.deepEqual(compareAiLedgers(base,real.aiLedger,V3_PATHS.aiLedger,{libraryId:V3_LIBRARY_ID,records,registries,baseRegistries:registries,reports:real.reports,now:NOW,superseded,stats}),[]);
 assert.equal(stats.appended,7);
 // A tampered report is refused there too.
 const pp=ppOf(LISTED[0]),tampered={...real.reports,[pp.reportPath]:real.reports[pp.reportPath]+' '};
 assert.match(compareAiLedgers(base,real.aiLedger,V3_PATHS.aiLedger,{libraryId:V3_LIBRARY_ID,records,registries,baseRegistries:registries,reports:tampered,now:NOW,superseded}).join('\n'),/AI_REPORT_HASH_MISMATCH/);
});

/** A scratch copy holding every file the V3 build reads, its reports and revisions, minus the six recorded rejections. */
function scratch(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-v3-pp1-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const put=(p,text)=>{const file=path.join(dir,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text);return file;};
 const seen=new Set();readV3Inputs(V3_LIBRARY,root,{read:p=>{seen.add(p);return readV3Text(root,p);}});
 for(const p of seen){const text=readV3Text(root,p);if(text!==null)put(p,text);}
 for(const d of [V3_LIBRARY.reviewsDir,V3_LIBRARY.revisionsDir])for(const n of fs.readdirSync(path.join(root,d)))if(n.endsWith('.json'))put(`${d}/${n}`,read(`${d}/${n}`));
 for(const id of LISTED)fs.rmSync(path.join(dir,ppOf(id).reportPath));
 put(V3_PATHS.aiLedger,withLedger(real,(l,e)=>{for(const id of LISTED){const v=e(id).aiVerification;v.splice(id===TS19_ID?1:v.length-1);}}).aiLedger);
 const snapshot=()=>[fs.readFileSync(path.join(dir,V3_PATHS.aiLedger),'utf8'),fs.readdirSync(path.join(dir,V3_LIBRARY.reviewsDir)).sort().join(',')];
 return {dir,put,snapshot};
}

test('recorder: a listed commissioned rejection is recorded at its -pp1 path after the approval; an unlisted second report or a listed sha mismatch is refused',t=>{
 const {dir,put,snapshot}=scratch(t);
 const before=readV3Inputs(V3_LIBRARY,dir);assert.equal(before.revisionProblem,null);
 assert.equal(evaluate(before).get(LISTED[1]).eligible,true,'the scratch copy starts from the released state');
 const pp=ppOf(LISTED[1]),reportFile=path.join(root,DOSSIER,`${LISTED[1]}.json`);
 // An unlisted second report (the audit's re-approval of Cu Mon 05) is refused exactly as before.
 const initial=snapshot();
 assert.throws(()=>recordReview(V3_LIBRARY,path.join(root,DOSSIER,`${APPROVED_AUDIT[0]}.json`),{root:dir,now:NOW}),/A different report is already recorded/);
 // A listed review whose bytes differ from the listed sha256 is refused.
 const altered=put('.b3/altered.json',read(`${DOSSIER}/${LISTED[1]}.json`).replace('"summary": "','"summary": "X'));
 assert.throws(()=>recordReview(V3_LIBRARY,altered,{root:dir,now:NOW}),/not the commissioned post-publication review/);
 // The same listed review turned into an approval is refused.
 const approval=put('.b3/approval.json',read(`${DOSSIER}/${LISTED[1]}.json`).replace('"decision": "rejected"','"decision": "approved"'));
 assert.throws(()=>recordReview(V3_LIBRARY,approval,{root:dir,now:NOW}));
 assert.deepEqual(snapshot(),initial,'nothing written by a refusal');
 // The listed rejection is recorded, then is a no-op.
 const result=recordReview(V3_LIBRARY,reportFile,{root:dir,now:NOW});
 assert.deepEqual(result,{status:'recorded',reportPath:pp.reportPath,starId:LISTED[1]});
 assert.equal(fs.readFileSync(path.join(dir,pp.reportPath),'utf8'),read(`${DOSSIER}/${LISTED[1]}.json`));
 assert.equal(fs.readFileSync(path.join(dir,aiReportPath(V3_LIBRARY_ID,LISTED[1],pp.reviewedDigest)),'utf8'),read(aiReportPath(V3_LIBRARY_ID,LISTED[1],pp.reviewedDigest)),'the approved report is untouched');
 const after=readV3Inputs(V3_LIBRARY,dir),decisions=entryOf(after.aiLedger,LISTED[1]).aiVerification;
 assert.deepEqual(decisions.slice(0,-1),entryOf(before.aiLedger,LISTED[1]).aiVerification,'earlier decisions unchanged');
 assert.deepEqual(decisions.at(-1),entryOf(real.aiLedger,LISTED[1]).aiVerification.at(-1),'the decision equals the committed one');
 assert.deepEqual(evaluate(after).get(LISTED[1]).reasons,[REASONS.AI_REJECTED]);
 assert.equal(recordReview(V3_LIBRARY,reportFile,{root:dir,now:NOW}).status,'already-recorded');
 // Recording it again under a second report (a -pp1 file already holding other bytes) is refused, never overwritten.
 const recorded=snapshot();
 assert.throws(()=>recordReview(V3_LIBRARY,altered,{root:dir,now:NOW}));
 assert.deepEqual(snapshot(),recorded);
 // A listed rejection dated before the latest decision is refused.
 const ppEarly=ppOf(LISTED[0]),early=put('.b3/early.json',read(`${DOSSIER}/${LISTED[0]}.json`));
 const ledger=JSON.parse(fs.readFileSync(path.join(dir,V3_PATHS.aiLedger),'utf8'));ledger.entries.find(e=>e.starId===LISTED[0]).aiVerification[0].reviewedAt='2026-11-07T04:00:00Z';
 fs.writeFileSync(path.join(dir,V3_PATHS.aiLedger),serialize(ledger));
 assert.throws(()=>recordReview(V3_LIBRARY,early,{root:dir,now:NOW}),/AI_DECISION_ORDER_INVALID/);
 assert.equal(fs.existsSync(path.join(dir,ppEarly.reportPath)),false);
});

/** A synthetic text revision of `starId` motivated by `motivatedBy`, as REVISIONS-<n> after the committed files. */
function revisionInputs(starId,motivatedBy,options={}){
 const record=JSON.parse(real.packet).records.find(r=>r.starId===starId);
 const editorial=structuredClone(record.editorialDefinition.editorial);editorial.cautionVi+=' Lời luận cần được đọc cùng nguồn.';
 const revision={starId,baseDigest:record.contentDigest,revision:(record.editorialDefinition.revision?.revision??0)+1,motivatedBy,editorial,
  sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:[]})),rationale:'SYNTHETIC FIXTURE: a revision after the commissioned rejection.'};
 const n=Object.keys(real.revisions).length+1;
 const revisions={...real.revisions,[`${V3_LIBRARY.revisionsDir}/REVISIONS-${n}.json`]:JSON.stringify({schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:[revision]})};
 return {record,inputs:readV3Inputs(V3_LIBRARY,root,{revisions,...options})};
}

test('revision: a later REVISIONS entry may cite the recorded -pp1 rejection; an unrecorded, tampered or unlisted citation is refused',()=>{
 const id=LISTED[0],pp=ppOf(id);
 const {record,inputs}=revisionInputs(id,pp.reportPath);
 assert.equal(inputs.revisionProblem,null);
 const next=JSON.parse(inputs.packet).records.find(r=>r.starId===id);
 assert.notEqual(next.contentDigest,record.contentDigest);assert.equal(next.editorialDefinition.revision.motivatedBy,pp.reportPath);
 assert.ok(inputs.supersededByRecord.get(id).has(record.contentDigest));
 // The revised digest has no decision of its own yet: withheld until its own fresh review.
 assert.ok(evaluate(inputs).get(id).reasons.includes('AI_LEDGER_ENTRY_STALE'));
 // Tampered report bytes.
 const tampered={...real.reports,[pp.reportPath]:real.reports[pp.reportPath].replace('"summary": "','"summary": "X')};
 assert.equal(revisionInputs(id,pp.reportPath,{reports:tampered}).inputs.revisionProblem,'V3_REVISION_REPORT_MISMATCH');
 // The listed report without its recorded decision in the ledger.
 const unrecorded=withLedger(real,(l,e)=>{e(id).aiVerification.pop();}).aiLedger;
 assert.equal(revisionInputs(id,pp.reportPath,{read:p=>p===V3_PATHS.aiLedger?unrecorded:readV3Text(root,p)}).inputs.revisionProblem,'V3_REVISION_UNREGISTERED_REPORT');
 // A -pp1 path for a record without a listed review (and the approved report of a listed digest) are refused.
 const other=APPROVED_AUDIT[0],otherDigest=entryOf(real.aiLedger,other).contentDigest;
 assert.equal(revisionInputs(other,aiPostPublicationReportPath(V3_LIBRARY_ID,other,otherDigest)).inputs.revisionProblem,'V3_REVISION_REPORT_MISMATCH');
 assert.equal(revisionInputs(id,aiReportPath(V3_LIBRARY_ID,id,pp.reviewedDigest)).inputs.revisionProblem,'V3_REVISION_REPORT_MISMATCH');
 // Another listed record's report cannot motivate this record.
 assert.equal(revisionInputs(id,ppOf(LISTED[1]).reportPath).inputs.revisionProblem,'V3_REVISION_REPORT_MISMATCH');
});
