// Bounded34–36 research adapter. Historical validators/decisions remain immutable.
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
import {validateStatuses,validateDispositions} from '../knowledge-first-batch-7/validate.mjs';
import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
import {buildIndex as previousBuild} from '../knowledge-first-batch-31/refresh-index.mjs';
const root='docs/knowledge/research',canonical=`${root}/KNOWLEDGE_RECORD_INDEX.json`,main='f587914478388950638c21e6bb1b20e2161d7244';
export const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'});
export function checkWitness(data){
 const old=read(`${root}/independent-source-research-claude/witness-image-manifest.json`);assert.equal(data.regions.length,31);assert.equal(data.independentlyVerifiedRegions,0);assert.equal(data.newIndependentAuthoredInterpretations,0);
 data.regions.forEach((r,i)=>{assert.equal(r.regionId,old[i].id);assert.equal(r.imageUrl,old[i].iiifImageUrl);assert.equal(r.reportedSha256,old[i].sha256);assert.equal(r.reportedBytes,old[i].bytes);assert.equal(r.verificationStatus,'UNVERIFIED_IMAGE');assert.equal(r.visualInspectionThisRun,false);assert.equal(r.folioVerifiedThisRun,false);assert.equal(r.transcriptionAcceptedThisRun,false);});
}
export function checkClaims(data){
 const claims=read('docs/knowledge/interpretation-claims.json').claims;assert.equal(data.claims.length,14);assert.equal(data.claimCount,14);assert.equal(data.actualImagesInspected,0);assert.equal(data.newApprovals,0);assert.equal(data.revokedApprovals,0);assert.equal(hash(fs.readFileSync(data.registry.file)),data.registry.sha256LF);
 data.claims.forEach((r,i)=>{const c=claims[i],d=read(c.interpretationDecisionRef);assert.equal(r.claimId,c.claimId);assert.equal(r.approvedWording,c.approvedWording);assert.equal(r.approvedSourceId,c.sourceId);assert.equal(r.approvedEditionId,c.editionId);assert.equal(r.approvedSourceProfile,c.sourceProfile);assert.equal(r.section,c.section);assert.deepEqual(r.conditionTreeAsApproved,c.conditionTree??null);assert.deepEqual(r.limitationsAsApproved,c.limitations);assert.deepEqual(r.requiredAnchorsAsApproved,d.requiredAnchors??[]);assert.equal(r.approvedSourceSpan.file,d.spanFile);assert.equal(r.approvedSourceSpan.exactText,fs.readFileSync(d.spanFile,'utf8'));assert.equal(hash(fs.readFileSync(d.spanFile)),r.approvedSourceSpan.sha256LF);assert.equal(r.decision.file,c.interpretationDecisionRef);assert.equal(hash(fs.readFileSync(r.decision.file)),r.decision.sha256LF);if(r.contextFile)assert.equal(hash(fs.readFileSync(r.contextFile.file)),r.contextFile.sha256LF);assert.equal(r.actualVerificationStatus,r.reportedPrintRegionIds.length?'UNVERIFIED_IMAGE':'NO_COMPARABLE_PASSAGE');assert.equal(r.verifiedMateriality,'INSUFFICIENT_EVIDENCE');assert.equal(r.sourceReviewStatusAsApproved,c.sourceReviewStatus);assert.equal(r.approvedForInterpretationAsApproved,true);assert.equal(r.releasePermissionAsApproved,'withheld');});
}
export function checkHistory(e,n){
 assert.ok([34,35,36].includes(n));assert.equal(e.batchNumber,n);assert.equal(e.originalBaseCommit,main);assert.equal(e.branch,'codex/knowledge-research-batches-34-36');git('merge-base','--is-ancestor',e.baseCommit,'HEAD');git('merge-base','--is-ancestor',main,e.baseCommit);
 const paths=git('ls-tree','-r','--name-only',e.baseCommit,'--',root,'docs/knowledge/sources.json','docs/knowledge/interpretation-claims.json','docs/knowledge/interpretation-decisions','docs/knowledge/provenance-contract.json').trim().split('\n').filter(p=>p!==canonical);assert.deepEqual(Object.keys(e.historicalSnapshots).sort(),paths.sort());
 for(const [p,h]of Object.entries(e.historicalSnapshots))assert.equal(hash(fs.readFileSync(p)),h,`Frozen artifact changed:${p}`);
 const changed=(git('diff','--name-only',e.baseCommit)+'\n'+git('ls-files','--others','--exclude-standard')).split('\n').filter(Boolean);assert.ok(!changed.some(p=>e.historicalSnapshots[p]),'Historical artifact changed from Git baseline');
 assert.deepEqual(e.baselineMetrics,JSON.parse(git('show',`${e.baseCommit}:${canonical}`)).metrics);assert.deepEqual(e.approval,{sourceReviewExecuted:false,runtimeApprovalRequested:false,publicReleasePermission:'unchanged_closed',t034:'unresolved_unapproved'});
 const totalChanged=(git('diff','--name-only',main)+'\n'+git('ls-files','--others','--exclude-standard')).split('\n').filter(Boolean);for(const p of totalChanged)assert.ok(/^docs\/knowledge\/research\/knowledge-first-batch-(34|35|36)\//.test(p)||[canonical,'docs/README.md','docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md'].includes(p),`Out of research scope:${p}`);
}
export function checkCanonical(current,expected){assert.deepEqual(current,expected,'Canonical differs from this checkpoint');}
export function validatePacket(n=34,{checkpointOnly=false}={}){
 const dir=`${root}/knowledge-first-batch-${n}`,e=read(`${dir}/evidence.json`),idx=read(`${dir}/index-snapshot.json`);checkHistory(e,n);
 const records=read(`${dir}/knowledge-records.json`).records,comparisons=read(`${dir}/comparisons.json`).comparisons;validateStatuses(records,comparisons);assert.equal(idx.metrics.indexedCells,168);assert.equal(idx.metrics.nonCellRecords,7);
 if(n!==35){assert.equal(records.length,0);assert.equal(comparisons.length,0);assert.deepEqual(idx,JSON.parse(git('show',`${e.baseCommit}:${canonical}`)));}
 const loaded=idx.recordFiles.flatMap(file=>read(file).records.map(record=>({file,record})));assert.equal(new Set(loaded.map(x=>x.record.recordId)).size,loaded.length);assert.equal(loaded.length,idx.metrics.persistedRecords);assert.deepEqual(e.metricsAfter,idx.metrics);
 if(n===34)assert.deepEqual(idx,previousBuild(loaded,idx,31));
 const cov=read(`${dir}/coverage.json`),nav=read(`${root}/knowledge-first-batch-2/major-star-palace-index.json`);assert.deepEqual(cov.metrics,idx.metrics);for(const s of nav.stars)assert.equal(cov.stars[s.starId],idx.cells.filter(c=>c.cellId.endsWith(':'+s.starId)).length);for(const p of nav.palaces)assert.equal(cov.palaces[p.palaceId],idx.cells.filter(c=>c.cellId.startsWith(p.palaceId+':')).length);
 const cs=idx.recordFiles.flatMap(p=>read(p.replace('knowledge-records.json','comparisons.json')).comparisons),kinds={};for(const c of cs)kinds[c.kind??'LEGACY_UNTYPED']=(kinds[c.kind??'LEGACY_UNTYPED']??0)+1;assert.equal(cov.comparisonObjects,cs.length);assert.deepEqual(cov.comparisonKinds,kinds);assert.equal(cov.openDispositions,20);assert.equal(cov.resolvedWithEvidence,0);assert.equal(cov.newIndependentAuthoredWitnesses,0);assert.equal(cov.eligibleNewCandidates,0);
 validateDispositions(read(`${dir}/dispositions.json`),read(`${root}/knowledge-first-batch-${n-1}/dispositions.json`),n);assert.equal(read(`${dir}/dispositions.json`).dispositions.length,20);
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')))checkEmbeddedSpans(read(`${dir}/${f}`));
 checkWitness(read(`${root}/knowledge-first-batch-34/witness-verification.json`));checkClaims(read(`${root}/knowledge-first-batch-34/claim-impact.json`));
 const current=read(canonical);assert.deepEqual(current,read(current.refreshToolRef.replace('refresh-index.mjs','index-snapshot.json')));if(!checkpointOnly)checkCanonical(current,idx);
 return {batch:n,records:records.length,contextual:idx.metrics.contextualCells,cumulativeRecords:idx.metrics.persistedRecords,historicalHashes:Object.keys(e.historicalSnapshots).length,verifiedPrintRegions:0,internalClaimsUnchanged:14};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validatePacket(Number(process.argv[2]??34))));
