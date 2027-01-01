// Read-only audit of R55/R56 coordination metadata. Never registers, reviews, or publishes anything.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const repo=path.resolve(here,'../../../..');
const argv=process.argv.slice(2), flags={};
while(argv.length){const key=argv.shift();assert.ok(['--manifest','--candidate-root','--private-dir'].includes(key));assert.ok(!Object.hasOwn(flags,key)&&argv.length&& !argv[0].startsWith('--'));flags[key]=argv.shift();}
const file=path.resolve(flags['--manifest']??path.join(here,'review-queue.metadata.v1.json'));
const baseDir=path.dirname(file);
const readJson=(b)=>JSON.parse(b.toString('utf8'));
const sha=(b)=>createHash('sha256').update(b).digest('hex');
const hex=(s)=>assert.match(s,/^[0-9a-f]{64}$/);
const git=(cwd,...args)=>execFileSync('git',args,{cwd,maxBuffer:48*1024*1024});
const keys=(x,k)=>assert.deepEqual(Object.keys(x).sort(),k.split(' ').sort());
const token=(id)=>'v3u-'+Buffer.from(id,'utf8').toString('base64url');
const unitId=(t)=>{assert.match(t,/^v3u-[A-Za-z0-9_-]+$/);const id=Buffer.from(t.slice(4),'base64url').toString('utf8');assert.equal(token(id),t);return id;};
const m=readJson(fs.readFileSync(file));
keys(m,'schema version recoveryTasks state acceptedBase checkpoint sourceCandidateHead checkpointLedgerSha256 checkpointArtifactSha256 priorPrivateQueueSha256 projectedMetricsReceiptSha256 counts cohortCounts stateCounts reviewerPolicy sourceCohorts privateDraftPackets draftSourceProfiles historicalRejectedSiblingIds crossLanePredecessorEdges rev91OptionalNotInQueue rev89Rev90HistoricalExtraIds projectedLevelCDicePairs privateCandidateCorrectionsPacket privateDraftArchive rowShards');
assert.equal(m.schema,'b3.p13-review-queue-metadata/1');
assert.equal(m.version,1);
assert.equal(m.state,'PREPARATION_ONLY_NO_RECEIPT_NO_APPROVAL');
assert.deepEqual(m.recoveryTasks,['R55','R56']);
assert.equal(m.checkpoint,'bc00046fcd3ffe5e7d07348f2c9566fc94506798');
assert.equal(m.acceptedBase,'0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc');
assert.equal(m.sourceCandidateHead,'51f8e9e5a45e46556d69239eab927cf216607f11');
git(repo,'merge-base','--is-ancestor',m.acceptedBase,m.checkpoint);
git(repo,'merge-base','--is-ancestor',m.checkpoint,m.sourceCandidateHead);
for(const d of ['checkpointLedgerSha256','checkpointArtifactSha256','priorPrivateQueueSha256','projectedMetricsReceiptSha256'])hex(m[d]);
const cached=new Map();
function trackedAtCheckpoint(p){
 assert.ok(typeof p==='string'&&/^(backend|docs)\/[A-Za-z0-9_/.@-]+$/.test(p)&&!p.split('/').some(s=>s==='.'||s==='..'||!s),'invalid source path');
 if(!cached.has(p))cached.set(p,git(repo,'show',m.checkpoint+':'+p));
 return cached.get(p);
}
const ledgerRaw=trackedAtCheckpoint('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const artifactRaw=trackedAtCheckpoint('backend/src/knowledge/v3Release/v3-release.v1.json');
assert.equal(sha(ledgerRaw),m.checkpointLedgerSha256);assert.equal(sha(artifactRaw),m.checkpointArtifactSha256);
const L=readJson(ledgerRaw).entries,A=readJson(artifactRaw).candidates;
const oldL=new Map(L.map(r=>[unitId(r.starId),r])),oldA=new Map(A.map(r=>[unitId(r.candidateId),r]));
assert.equal(oldL.size,L.length);assert.equal(oldA.size,A.length);assert.equal(oldL.size,1616);assert.equal(oldA.size,1616);
assert.equal(A.filter(r=>r.publication==='released').length,1593);
function history(id){const r=oldL.get(id),a=oldA.get(id);assert.ok(r&&a,'historical unit not found '+id);
 return {unitId:id,contentDigest:r.contentDigest,publication:a.publication,decisions:r.aiVerification.map(v=>({decision:v.decision,reviewedDigest:v.reviewedDigest,reportSha256:v.reportSha256}))};}
const candidateCohorts=new Map();
for(const [cohort,pin] of Object.entries(m.sourceCohorts)){
 keys(pin,'authoredFile authoredFileSha256 unitsFile unitsFileSha256 sourceFamily sourceId sourceFile sourceFileLfSha256');
 const authored=trackedAtCheckpoint(pin.authoredFile),units=trackedAtCheckpoint(pin.unitsFile);
 assert.equal(sha(authored),pin.authoredFileSha256);assert.equal(sha(units),pin.unitsFileSha256);
 const c=readJson(authored),u=readJson(units);assert.equal(c.cohortId,cohort);
 assert.deepEqual(c.unitsRef,{path:pin.unitsFile,sha256:pin.unitsFileSha256});
 assert.equal(u.source.witnessFamily,pin.sourceFamily);assert.equal(u.source.sourceId,pin.sourceId);
 assert.equal(u.source.path,pin.sourceFile);assert.equal(u.source.fileLfSha256,pin.sourceFileLfSha256);
 assert.equal(sha(trackedAtCheckpoint(pin.sourceFile).toString('utf8').replaceAll('\r\n','\n')),pin.sourceFileLfSha256);
 const uMap=new Map(u.units.map(x=>[x.unitId,x]));assert.equal(uMap.size,u.units.length);
 for(const [pos,x] of c.candidates.entries()){
  assert.ok(!candidateCohorts.has(x.unitId));assert.ok(uMap.has(x.unitId));
  candidateCohorts.set(x.unitId,{cohort,pos,unit:uMap.get(x.unitId)});
 }
}
assert.equal(candidateCohorts.size,224);
const usedProfiles=new Set();
function canonical(value){if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';return JSON.stringify(value);}
for(const [digest,refs] of Object.entries(m.draftSourceProfiles)){
 hex(digest);assert.equal(sha(canonical(refs)),digest);assert.ok(Array.isArray(refs)&&refs.length);
 for(const ref of refs){
  assert.ok(Object.keys(ref).every(k=>['id','path','sha256','hashMethod','fullFileSha256','startLine','endLine','sourceFamily'].includes(k)));
  hex(ref.sha256);assert.ok(typeof ref.id==='string');
  const raw=trackedAtCheckpoint(ref.path),lf=raw.toString('utf8').replaceAll('\r\n','\n');
  if(ref.hashMethod==='FULL_FILE_BYTES')assert.equal(sha(raw),ref.sha256,ref.id);
  else{assert.equal(ref.hashMethod,'LF_SPAN_NO_TERMINAL_LF');assert.ok(Number.isInteger(ref.startLine)&&Number.isInteger(ref.endLine)&&ref.startLine>0&&ref.endLine>=ref.startLine);
   assert.equal(sha(lf.split('\n').slice(ref.startLine-1,ref.endLine).join('\n')),ref.sha256,ref.id);
   if(ref.fullFileSha256)assert.equal(sha(lf),ref.fullFileSha256,ref.id);
  }
 }
}
const rows=[];
for(const [cohort,s] of Object.entries(m.rowShards)){
 keys(s,'fileName count sha256');assert.equal(s.fileName,'rows.'+cohort+'.v1.json');
 assert.match(cohort,/^[A-Za-z0-9-]+$/);hex(s.sha256);
 const b=fs.readFileSync(path.join(baseDir,s.fileName));assert.equal(sha(b),s.sha256,cohort);
 const arr=readJson(b);assert.ok(Array.isArray(arr)&&arr.length===s.count&&arr.every(r=>r.cohort===cohort));rows.push(...arr);
}
const M=new Map(rows.map(r=>[r.unitId,r]));assert.equal(M.size,rows.length);assert.equal(M.size,352);
const census={},states={};const rejected=[],edges=[];
const staged=rows.filter(r=>r.lane==='NEW_CANDIDATE'),drafts=rows.filter(r=>r.lane==='POST_RELEASE_DRAFT');
assert.equal(staged.length,224);assert.equal(drafts.length,128);
for(const r of rows){
 assert.match(r.unitId,/^P2:[a-z0-9_]+:[a-z0-9_]+:[1-9][0-9]*$/);
 census[r.cohort]=(census[r.cohort]??0)+1;states[r.state]=(states[r.state]??0)+1;
 assert.equal(r.actualReceipt,null);assert.equal(r.approval,null);assert.equal(r.newReleaseContentDigest,null);
 assert.equal(r.potentialCanonicalGroupCount,null);assert.equal(r.sourceAuth,'UNRESOLVED');assert.equal(r.rights,'UNRESOLVED');
 assert.ok(Array.isArray(r.blockers)&&r.blockers.length);assert.ok(r.mappedProductTasks.every(x=>/^P13[A-L]-\d\d$/.test(x)));
 for(const h of ['sourceRevision','editorialVersion'])hex(r[h]);
 if(r.lane==='NEW_CANDIDATE'){
  keys(r,'unitId lane cohort cohortIndex mappedProductTasks dependsOn contentDigest sourceRevision editorialVersion proposedDraftDigest alternateDraftDigest authorityDecisions sourceAuth rights state checkpointRegistration checkpointPublication predecessor historicalDecision blockers requiredRole actualReceipt approval newReleaseContentDigest witnessStatus potentialCanonicalGroupCount');
  assert.equal(r.requiredRole,'editorial');assert.equal(r.historicalDecision,null);assert.equal(r.checkpointRegistration,'NOT_PRESENT_IN_CHECKPOINT_LEDGER');assert.equal(r.checkpointPublication,'NOT_PRESENT_IN_CHECKPOINT_ARTIFACT');
  assert.ok(!oldL.has(r.unitId)&&!oldA.has(r.unitId));hex(r.contentDigest);
  const item=candidateCohorts.get(r.unitId);assert.ok(item);assert.equal(r.cohort,item.cohort);assert.equal(r.cohortIndex,item.pos);
  assert.deepEqual(r.authorityDecisions,item.unit.blockers);
  const predecessor=item.unit.supersedesLegacyUnitId;
  assert.deepEqual(r.predecessor,predecessor?history(predecessor):null);
  if(predecessor&&M.get(predecessor)?.cohort==='R43'){edges.push([r.unitId,predecessor]);assert.ok(r.blockers.includes('RECONCILE_R43_PREDECESSOR_NEW_DIGEST_BEFORE_REVIEW'));}
  if(r.proposedDraftDigest!==null){hex(r.proposedDraftDigest);assert.notEqual(r.proposedDraftDigest,r.contentDigest);assert.equal(r.state,'CORRECTION_DRAFT_NOT_IN_PACKET');}
  if(r.alternateDraftDigest!==null){hex(r.alternateDraftDigest);assert.notEqual(r.alternateDraftDigest,r.contentDigest);assert.equal(r.state,'ALTERNATE_DRAFT_REQUIRES_SELECTION');}
 }else{
  keys(r,'unitId lane cohort mappedProductTasks dependsOn oldReleaseContentDigest sourceRevision editorialVersion sourceFamily sourceProfileKey defectClass sourceAuth rights checkpointPublication historicalDecision originalRejectedSibling state draftPacket draftEditorialSha256 draftPublicContentSha256 proposedRevisionNumber oldServedWords draftServedWords blockers requiredRole actualReceipt approval newReleaseContentDigest witnessStatus potentialCanonicalGroupCount');
  assert.equal(r.lane,'POST_RELEASE_DRAFT');assert.equal(r.requiredRole,'qa_then_editorial');assert.equal(r.state,'PRIVATE_DRAFT_REQUIRES_QA_THEN_EDITORIAL');
  assert.equal(r.checkpointPublication,'RELEASED_OLD_DIGEST_ONLY');assert.deepEqual(r.historicalDecision,history(r.unitId));
  const base=oldL.get(r.unitId),a=oldA.get(r.unitId);assert.equal(a.publication,'released');
  assert.equal(r.oldReleaseContentDigest,base.contentDigest);assert.equal(r.oldReleaseContentDigest,a.contentDigest);
  assert.equal(r.sourceRevision,base.sourceRevision);assert.equal(r.editorialVersion,base.editorialVersion);
  hex(r.draftEditorialSha256);hex(r.draftPublicContentSha256);assert.ok(Number.isInteger(r.draftServedWords)&&r.draftServedWords>0&&r.draftServedWords<=599);
  assert.ok(Number.isInteger(r.proposedRevisionNumber)&&r.proposedRevisionNumber>0);
  assert.ok(m.draftSourceProfiles[r.sourceProfileKey]);usedProfiles.add(r.sourceProfileKey);
  assert.ok(Object.hasOwn(m.privateDraftPackets,r.draftPacket));
  if(r.originalRejectedSibling){keys(r.originalRejectedSibling,'unitId decision reviewedDigest reportSha256');const {unitId:rejectedId,...decision}=r.originalRejectedSibling;
   const h=history(rejectedId);assert.equal(h.publication,'withheld');assert.equal(decision.decision,'rejected');assert.ok(h.decisions.some(d=>canonical(d)===canonical(decision)));rejected.push(rejectedId);assert.equal(r.cohort,'R43');
  }
  if(r.cohort==='R25'){assert.ok(r.oldServedWords>599);assert.equal(r.defectClass,'SERVE_WORD_CAP_599');}
 }
}
assert.deepEqual(census,m.cohortCounts);assert.deepEqual(states,m.stateCounts);
assert.equal(usedProfiles.size,Object.keys(m.draftSourceProfiles).length);
assert.deepEqual(rejected.sort(),m.historicalRejectedSiblingIds);assert.equal(new Set(rejected).size,5);assert.ok(rejected.every(id=>!M.has(id)));
assert.deepEqual(edges.sort(),m.crossLanePredecessorEdges);
assert.deepEqual(m.counts,{newCandidateIds:224,priorQueueIds:341,intersection:213,postReleaseDraftIds:128,uniqueQueueIds:352,historicalRejectedSiblingIdsNotQueued:5,actualNewReviewReceipts:0,newApprovedIds:0,newReleasedIds:0});
assert.deepEqual(m.stateCounts,{DRAFT_REVIEW_AFTER_DEPENDENCIES:211,REPORTED_HOLD_NO_PUBLICATION:3,CORRECTION_DRAFT_NOT_IN_PACKET:6,COMPLEMENT_HELD:2,ALTERNATE_DRAFT_REQUIRES_SELECTION:2,PRIVATE_DRAFT_REQUIRES_QA_THEN_EDITORIAL:128});
assert.equal(m.reviewerPolicy.actualAvailableReviewer,null);assert.equal(m.reviewerPolicy.campaignEditorialModel,'gemini-4-carbon-high');assert.equal(m.reviewerPolicy.qaFirstForPostRelease,true);
assert.equal(m.rev91OptionalNotInQueue,true);assert.deepEqual(m.rev89Rev90HistoricalExtraIds,{countReportedButUnverified:3,unitIds:null});assert.deepEqual(m.projectedLevelCDicePairs,{before:2142,after:1482,classification:'PRIVATE_PROJECTION_NOT_ACCEPTED_MEASUREMENT'});
const palaceIds=['dien_trach','huynh_de','menh','no_boc','phu_mau','phu_the','phuc_duc','quan_loc','tai_bach','tat_ach','thien_di','tu_tuc'];
for(const [cohort,stars] of Object.entries({REV89:['duong_phu','van_tinh','thien_tru','thien_tho','thien_hy'],REV90:['thien_khoc','thien_hu','dieu_khach','phuc_binh','tu_phu']})){
 const exact=stars.flatMap(star=>palaceIds.map(palace=>'P2:'+star+':'+palace+':1')).sort();
 assert.deepEqual(drafts.filter(r=>r.cohort===cohort).map(r=>r.unitId).sort(),exact);
}
assert.deepEqual(Object.fromEntries(drafts.filter(r=>r.cohort==='R25').map(r=>[r.unitId,r.oldServedWords])),{'P2:long_duc:tu_tuc:1':607,'P2:thien_la:tu_tuc:1':608,'P2:dia_vong:tu_tuc:1':605});
const correction=m.privateCandidateCorrectionsPacket;
keys(correction,'fileName packetSha256 count state');assert.equal(correction.fileName,'verified-drafts.DRAFT.json');hex(correction.packetSha256);assert.equal(correction.count,8);assert.equal(correction.state,'PRIVATE_DRAFT_NO_ACTUAL_NEW_APPROVAL');
const archive=m.privateDraftArchive;
keys(archive,'fileName archiveSha256 memberNames count');assert.equal(archive.fileName,'B3-TuVi-REV89-90-cloud-drafts-v2.zip');hex(archive.archiveSha256);assert.deepEqual(archive.memberNames,{REV89:'REV89-cloud-v2.DRAFT.json',REV90:'REV90-cloud-v2.DRAFT.json'});assert.equal(archive.count,120);
let candidatePacket='NOT_RUN_NO_PATH',privatePackets='NOT_RUN_NO_PATH',privateArchive='NOT_RUN_NO_PATH';
if(flags['--candidate-root']){
 const root=path.resolve(flags['--candidate-root']);assert.equal(git(root,'rev-parse','HEAD').toString().trim(),m.sourceCandidateHead);
 assert.equal(git(root,'status','--porcelain').toString(),'');
 const {V3_LIBRARY,readV3Inputs}=await import(pathToFileURL(path.join(root,'backend/scripts/buildV3Release.mjs')));
 const input=readV3Inputs(V3_LIBRARY,root);assert.equal(input.revisionProblem,null);
 const all=JSON.parse(input.packet).records,packet=new Map(all.map(x=>[unitId(x.starId),x]));assert.equal(packet.size,1840);assert.equal(packet.size,all.length);
 for(const [id,r] of oldL){const live=packet.get(id);assert.ok(live,'missing historical unit '+id);for(const k of ['contentDigest','sourceRevision','editorialVersion'])assert.equal(live[k],r[k],id);}
 for(const r of staged){const live=packet.get(r.unitId);assert.ok(live);for(const k of ['contentDigest','sourceRevision','editorialVersion'])assert.equal(live[k],r[k],r.unitId);}
 candidatePacket='VERIFIED_EXACT_224_PLUS_1616';
}
if(flags['--private-dir']){
 const dir=path.resolve(flags['--private-dir']),matched=new Set();
 for(const [key,desc] of Object.entries(m.privateDraftPackets)){
  keys(desc,'fileName packetSha256 count state');assert.equal(desc.state,'PRIVATE_UNREVIEWED_NO_NEW_RELEASE_DIGEST');assert.equal(path.basename(desc.fileName),desc.fileName);hex(desc.packetSha256);
  const raw=fs.readFileSync(path.join(dir,desc.fileName));assert.equal(sha(raw),desc.packetSha256);
  const doc=readJson(raw),arr=key==='REV90'?doc.cards:doc.items;assert.equal(arr.length,desc.count);
  for(const item of arr){const row=M.get(item.unitId);assert.ok(row&&row.draftPacket===key&&!matched.has(item.unitId));matched.add(item.unitId);
   assert.equal(item.oldReleasedContentDigest??item.baseDigest,row.oldReleaseContentDigest);
   assert.equal(item.draftEditorialCanonicalSha256??item.editorialDraftDigest,row.draftEditorialSha256);
   assert.equal(item.draftPublicContentCanonicalSha256??item.publicContentDraftDigest,row.draftPublicContentSha256);
   assert.equal(item.draftServedWords??item.servedWordCount,row.draftServedWords);
   assert.equal(item.motivatedBy,null);assert.equal(item.newReleaseContentDigest??item.releaseContentDigest??null,null);assert.equal(item.qaFinding??item.qa??null,null);assert.ok(!(item.approved??item.approval));
  }
 }
 assert.equal(matched.size,128);
 const correctionsRaw=fs.readFileSync(path.join(dir,correction.fileName));assert.equal(sha(correctionsRaw),correction.packetSha256);
 const fixes=readJson(correctionsRaw).findings;assert.equal(fixes.length,8);const fixIds=new Set();
 for(const x of fixes){const row=M.get(x.unitId);assert.ok(row&&row.lane==='NEW_CANDIDATE'&&!fixIds.has(x.unitId));fixIds.add(x.unitId);assert.equal(x.oldDigest,row.contentDigest);assert.equal(x.newDraftDigest,row.proposedDraftDigest??row.alternateDraftDigest);}
 assert.equal(fixIds.size,8);
 privatePackets='VERIFIED_EXACT_128_PACKET_DIGESTS_AND_8_CANDIDATE_CORRECTIONS';
 if(fs.existsSync(path.join(dir,archive.fileName))){assert.equal(sha(fs.readFileSync(path.join(dir,archive.fileName))),archive.archiveSha256);privateArchive='VERIFIED_EXACT_ARCHIVE_DIGEST';}
}
console.log(JSON.stringify({result:'METADATA_VALID',checkpoint:m.checkpoint,sourceCandidateHead:m.sourceCandidateHead,uniqueQueueIds:M.size,staged:staged.length,privateDraftTargets:drafts.length,originalRejectedSiblings:rejected.length,crossLaneEdges:edges.length,candidatePacket,privatePackets,privateArchive,reviewReceipts:0,approvals:0,newReleases:0},null,2));
