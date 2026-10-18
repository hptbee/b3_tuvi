// Research integrity, not source authenticity, prediction validation or approval.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {validateStatuses,validateDispositions} from '../knowledge-first-batch-7/validate.mjs';
import {validateStandaloneEntries} from '../knowledge-first-batch-12/validate.mjs';
import {checkEmbeddedSpans} from '../knowledge-first-batch-18/validate.mjs';
import {buildIndex,recordFiles} from './refresh-index.mjs';
import {checkMissingAudit} from './validate-audit.mjs';
const root='docs/knowledge/research',canonical=`${root}/KNOWLEDGE_RECORD_INDEX.json`,main='7bac9ef834f08fb96a6d3d81f187c67d776f98dd';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const digest=s=>crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n')).digest('hex');
const fileHash=p=>digest(fs.readFileSync(p,'utf8'));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});
const unique=(xs,label)=>assert.equal(new Set(xs).size,xs.length,`Duplicate ${label}`);
export function checkHistory(e,n){
 assert.ok([31,32,33].includes(n));assert.equal(e.batchNumber,n);assert.equal(e.originalBaseCommit,main);assert.equal(e.branch,'codex/knowledge-hardening-batches-31-33');
 git('merge-base','--is-ancestor',e.baseCommit,'HEAD');git('merge-base','--is-ancestor',main,e.baseCommit);
 const prior=`${root}/knowledge-first-batch-${n-1}`,old=read(`${prior}/evidence.json`);
 assert.equal(e.previousCheckpoint.batchNumber,n-1);assert.equal(e.previousCheckpoint.commit,e.baseCommit);assert.equal(e.previousCheckpoint.indexSnapshotSha256LF,fileHash(`${prior}/index-snapshot.json`));
 const hc=e.historicalCanonicalIndex;assert.equal(hc.commit,'7a80faf3248e46b6ee276789d6c633434f668409');assert.equal(hc.path,canonical);assert.equal(hc.snapshotRef,`${root}/knowledge-first-batch-21/index-snapshot.json`);
 const inheritedCanonical=read(`${root}/knowledge-first-batch-21/evidence.json`).historicalSnapshots[canonical];assert.equal(hc.sha256LF,inheritedCanonical);assert.equal(fileHash(hc.snapshotRef),inheritedCanonical);assert.equal(digest(git('show',`${hc.commit}:${canonical}`)),inheritedCanonical);
 assert.deepEqual(hc,old.historicalCanonicalIndex);
 for(const [p,h]of Object.entries(old.historicalSnapshots)){if(p===canonical){assert.fail('Unexpected mutable canonical in inherited immutable history');}else assert.equal(e.historicalSnapshots[p],h,`Lost inherited protection:${p}`);}
 assert.equal(e.historicalSnapshots[canonical],undefined,'Mutable canonical needs historical version control, not current-byte freeze');
 for(const p of git('ls-tree','-r','--name-only',e.baseCommit,'--',prior).trim().split('\n'))assert.ok(e.historicalSnapshots[p],`Unprotected previous artifact:${p}`);
 for(const [p,h]of Object.entries(e.historicalSnapshots)){assert.equal(digest(git('show',`${e.baseCommit}:${p}`)),h,`Not baseline bytes:${p}`);assert.equal(fileHash(p),h,`Historical mutation:${p}`);}
 assert.deepEqual(e.baselineMetrics,JSON.parse(git('show',`${e.baseCommit}:${canonical}`)).metrics);
}
export function checkNewCells(records,baseline){
 const ids=records.map(r=>`${r.subject.palaceId}:${r.subject.starId}`);unique(ids,'new contextual cell');
 for(const id of ids)assert.ok(!baseline.cells.some(c=>c.cellId===id),`Already contextual:${id}`);
 validateStandaloneEntries(records);
 const nav=read(`${root}/knowledge-first-batch-2/major-star-palace-index.json`);
 for(const r of records){const s=r.sourceReferences[0].location,full=r.governingContext.location,palace=nav.palaces.find(p=>p.palaceId===r.subject.palaceId);const block=r.subject.palaceId==='menh'?({thai_duong:[163,181,178],vu_khuc:[182,199,195],liem_trinh:[218,235,232],thai_am:[253,270,266]})[r.subject.starId]:[palace.startLine,palace.endLine];assert.ok(block,'Unsupported Mệnh selection');assert.equal(full.startLine,block[0],'Wrong governing palace/block');assert.equal(full.endLine,block[1],'Incomplete governing section');if(r.subject.palaceId==='menh'){assert.equal(s.startLine,block[0]);assert.equal(s.endLine,block[2],'Natal block must end before 入限');}const lines=fs.readFileSync(s.path,'utf8').split(/\r?\n/);const next=lines[s.endLine]?.trim();assert.ok(!nav.stars.some(st=>next?.startsWith(`${st.name}同`)),'Omitted cohost continuation');const text=fs.readFileSync(s.path,'utf8').split(/\r?\n/).slice(s.startLine-1,s.endLine).join('\n');assert.equal(r.originalTerms[0],text,'Literal passage changed');}
}
export function validatePacket(n=31){
 assert.ok([31,32,33].includes(n));const dir=`${root}/knowledge-first-batch-${n}`,e=read(`${dir}/evidence.json`),index=read(`${dir}/index-snapshot.json`);
 checkHistory(e,n);if(n===31)checkMissingAudit(read(`${dir}/missing-cell-audit.json`));assert.equal(fileHash(e.primary.path),e.primary.sha256LF);
 const records=read(`${dir}/knowledge-records.json`).records,comparisons=read(`${dir}/comparisons.json`).comparisons;
 validateStatuses(records,comparisons);checkNewCells(records,JSON.parse(git('show',`${e.baseCommit}:${canonical}`)));
 const registry=read('docs/knowledge/sources.json'),nav=read(`${root}/knowledge-first-batch-2/major-star-palace-index.json`);
 const dossier=fs.readFileSync(`${dir}/DOSSIER.md`,'utf8');
 const sourceCheck=s=>{assert.equal(s.page,null);assert.equal(s.originalQuotation,null);assert.ok(registry.sources.some(x=>x.sourceId===s.sourceId));assert.ok(registry.editions.some(x=>x.editionId===s.editionId&&x.sourceId===s.sourceId));checkEmbeddedSpans(s);};
 for(const r of records){
  assert.ok(r.recordId.startsWith(`KRB${n}-`));assert.ok(nav.cells.some(c=>c.cellId===`${r.subject.palaceId}:${r.subject.starId}`));
  for(const key of ['meaningVi','predicate','conditions','modifiers','exceptions','exclusions','uncertainties','rights','sourceFamilyDependencies','nextAction','governingContext','sourceReferences','originalTerms','conditionCoverage'])assert.ok(r[key]?.length??Object.keys(r[key]??{}).length,`${r.recordId}:${key}`);
  assert.equal(r.recordFile,`${dir}/knowledge-records.json`);assert.equal(r.evidenceRef,`${dir}/evidence.json`);assert.equal(r.dossierRef,`${dir}/DOSSIER.md#${r.recordId.toLowerCase()}`);assert.ok(dossier.includes(`### ${r.recordId}\n`));
  assert.equal(r.schoolId,null);assert.deepEqual(r.verificationStatus,{implementationStatus:'not_executable',formulaStatus:'undocumented',bibliographicStatus:'secondary',interpretationStatus:'unreviewed'});r.sourceReferences.forEach(sourceCheck);
 }
 for(const c of comparisons){assert.equal(c.kind,'within_source_context_comparison');assert.equal(c.family,'quanshu-transmission');sourceCheck(c.sourceReference);for(const id of c.recordIds)assert.ok(records.some(r=>r.recordId===id&&r.comparisonIds.includes(c.comparisonId)));}
 validateDispositions(read(`${dir}/dispositions.json`),read(`${root}/knowledge-first-batch-${n-1}/dispositions.json`),n);assert.equal(read(`${dir}/dispositions.json`).dispositions.length,20);assert.deepEqual(e.dispositionMetrics,{open:20,resolvedWithEvidence:0});
 for(const d of read(`${dir}/dispositions.json`).dispositions)for(const id of d.recordIds)assert.ok(index.records.some(r=>r.recordId===id));
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')))checkEmbeddedSpans(read(`${dir}/${f}`));
 assert.deepEqual(index.recordFiles,recordFiles(31));const loaded=index.recordFiles.flatMap(file=>read(file).records.map(record=>({file,record})));
 unique(loaded.map(x=>x.record.recordId),'record ID');assert.deepEqual(index,buildIndex(loaded,index,31));assert.deepEqual(e.metricsAfter,index.metrics);
 if(n===31){assert.equal(index.metrics.newBatch31Records,records.length);assert.equal(index.metrics.newBatch31Cells,records.length);}else{assert.equal(records.length,0);assert.equal(comparisons.length,0);assert.deepEqual(index,JSON.parse(git('show',`${e.baseCommit}:${canonical}`)));assert.deepEqual(read(canonical),index,'Zero-record preflight must not rewrite canonical index');}assert.equal(index.metrics.indexedCells,168);assert.equal(index.metrics.nonCellRecords,7);
 const now=read(canonical);if(now.refreshToolRef===index.refreshToolRef)assert.deepEqual(now,index);
 const cov=read(`${dir}/coverage.json`),counts=(items)=>Object.fromEntries(items.map(id=>[id,index.cells.filter(c=>c.cellId.split(':').includes(id)).length]));
 assert.deepEqual(cov.metrics,index.metrics);assert.deepEqual(cov.before,e.baselineMetrics);assert.deepEqual(cov.stars,counts(nav.stars.map(s=>s.starId)));assert.deepEqual(cov.palaces,counts(nav.palaces.map(p=>p.palaceId)));
 const allComps=index.recordFiles.flatMap(p=>read(p.replace('knowledge-records.json','comparisons.json')).comparisons);assert.equal(cov.comparisonObjects,allComps.length);
 const kinds={};for(const c of allComps){const kind=c.kind??'LEGACY_UNTYPED';kinds[kind]=(kinds[kind]??0)+1;}assert.deepEqual(cov.comparisonKinds,kinds);assert.equal(cov.historicallyAttributedAuthoredObjects,46);assert.equal(cov.sourceReviewCandidates,0);assert.equal(cov.newIndependentSources,0);assert.deepEqual(cov.dispositions,e.dispositionMetrics);
 assert.deepEqual(e.approval,{sourceReviewExecuted:false,runtimeApprovalRequested:false,publicReleasePermission:'unchanged_closed',t034:'unresolved_unapproved'});
 const obs=read(`${dir}/source-observations.json`);assert.equal(obs.newExternalRequests,0);assert.equal(obs.newIndependentAuthoredWitnesses,0);assert.equal(obs.newlyAuthenticatedEditions,0);
 const changed=git('diff','--name-only',main)+'\n'+git('ls-files','--others','--exclude-standard');
 for(const p of changed.split(/\r?\n/).filter(Boolean))assert.ok(/^docs\/knowledge\/research\/knowledge-first-batch-(31|32|33)\//.test(p)||[canonical,'docs/README.md','docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md'].includes(p),`Out of research scope:${p}`);
 return {batch:n,records:records.length,newCells:n===31?index.metrics.newBatch31Cells:0,cumulativeRecords:index.metrics.persistedRecords,contextual:index.metrics.contextualCells,historicalHashes:Object.keys(e.historicalSnapshots).length,sourceReview:'not_executed'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validatePacket(process.argv[2]?Number(process.argv[2]):31)));
