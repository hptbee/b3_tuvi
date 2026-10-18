// Single-checkpoint adapter reusing frozen validators; no source approval or runtime index refresh.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {validateStatuses,validateDispositions} from '../knowledge-first-batch-7/validate.mjs';
import {checkEmbeddedSpans,checkTransportObservation} from '../knowledge-first-batch-18/validate.mjs';
import {buildIndex} from '../knowledge-first-batch-18/refresh-index.mjs';
import {validateInventory} from '../knowledge-first-batch-20/validate-inventory.mjs';
const root='docs/knowledge/research',dir=`${root}/knowledge-first-batch-21`,canonical=`${root}/KNOWLEDGE_RECORD_INDEX.json`;
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const digest=s=>crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n')).digest('hex');
const fileHash=p=>digest(fs.readFileSync(p,'utf8'));
const quote=s=>s.replace(/^\s*>\s?/,'').trim();
const selected=s=>fs.readFileSync(s.path,'utf8').split(/\r?\n/).slice(s.startLine-1,s.endLine).join('\n');
export function checkReplication(pairs){
 for(const p of pairs){checkEmbeddedSpans(p);const a=quote(selected(p.oldEvidence)),b=quote(selected(p.newEvidence));assert.equal(a,b,'Replication mismatch');assert.equal(digest(a),p.normalizedSha256);assert.equal(p.equal,true);assert.equal(p.sourceRelationship,'SAME_SOURCE_FAMILY');}
}
export function checkHypotheses(h){
 const chars=s=>s.replace(/[，。；：、\s]/g,'');
 for(const x of h.hypotheses){assert.equal(chars(x.text),chars(h.literalTail),'Hypothesis changed source character order');assert.equal(x.characterOrderPreserved,true);assert.equal(x.accepted,false);assert.equal(x.hypothesisOnly,true);}
}
export function checkHistory(e){
 assert.equal(e.batchNumber,21);assert.equal(e.baseCommit,'0f7de547b0f5263dcdf78b6dcec59fbe574bfbbe');assert.equal(e.originalBaseCommit,e.baseCommit);
 execFileSync('git',['merge-base','--is-ancestor',e.baseCommit,'HEAD']);
 const prior=`${root}/knowledge-first-batch-20`,inherited=read(`${prior}/evidence.json`).historicalSnapshots;
 assert.equal(e.previousCheckpoint.batchNumber,20);assert.equal(e.previousCheckpoint.commit,e.baseCommit);assert.equal(e.previousCheckpoint.indexSnapshotSha256LF,fileHash(`${prior}/index-snapshot.json`));
 for(const [p,h]of Object.entries(inherited))assert.equal(e.historicalSnapshots[p],h,`Lost inherited protection:${p}`);
 for(const p of execFileSync('git',['ls-tree','-r','--name-only',e.baseCommit,'--',prior],{encoding:'utf8'}).trim().split('\n'))assert.ok(e.historicalSnapshots[p],`Unprotected previous artifact:${p}`);
 assert.ok(e.historicalSnapshots[canonical]);
 for(const [p,h]of Object.entries(e.historicalSnapshots)){assert.equal(digest(execFileSync('git',['show',`${e.baseCommit}:${p}`],{encoding:'utf8'})),h,`Not baseline bytes:${p}`);assert.equal(fileHash(p),h,`Historical mutation:${p}`);}
}
export function validatePacket(){
 const e=read(`${dir}/evidence.json`),index=read(`${dir}/index-snapshot.json`);checkHistory(e);
 const records=read(`${dir}/knowledge-records.json`).records,comparisons=read(`${dir}/comparisons.json`).comparisons;validateStatuses(records,comparisons);assert.equal(records.length,0);assert.equal(comparisons.length,0);
 assert.deepEqual(index,read(canonical));assert.deepEqual(index,JSON.parse(execFileSync('git',['show',`${e.baseCommit}:${canonical}`],{encoding:'utf8'})));
 const loaded=index.recordFiles.flatMap(file=>read(file).records.map(record=>({file,record})));assert.deepEqual(index,buildIndex(loaded,index,20));assert.deepEqual(e.metricsAfter,index.metrics);assert.deepEqual(e.baselineMetrics,index.metrics);
 validateDispositions(read(`${dir}/dispositions.json`),read(`${root}/knowledge-first-batch-20/dispositions.json`),21);
 assert.deepEqual(e.dispositionMetrics,{open:20,resolvedWithEvidence:0});assert.equal(read(`${dir}/dispositions.json`).dispositions.length,20);
 for(const file of fs.readdirSync(dir).filter(x=>x.endsWith('.json')))checkEmbeddedSpans(read(`${dir}/${file}`));
 checkReplication(read(`${dir}/text-comparisons.json`).pairs);checkHypotheses(read(`${dir}/segmentation-hypotheses.json`));
 const obs=read(`${dir}/source-observations.json`);obs.httpRequests.forEach(checkTransportObservation);
 for(const x of obs.excerpts)assert.equal(fileHash(x.localEvidence.path),x.fileSha256LF);
 assert.deepEqual(read(`${dir}/witness-assessment.json`).witnesses.map(w=>w.classification),['SAME_SOURCE_FAMILY','SAME_SOURCE_FAMILY','INSUFFICIENT_EVIDENCE','INSUFFICIENT_EVIDENCE']);
 const prep=read(`${dir}/source-review-preparation.json`);assert.equal(prep.status,'NO_ELIGIBLE_CANDIDATE');assert.equal(prep.candidateCount,0);assert.equal(prep.sourceReviewExecuted,false);assert.equal(prep.screenedScope.eligible,false);assert.equal(prep.screenedScope.reviewVerdict,null);assert.equal(prep.screenedScope.criteria.length,10);
 const gain=read(`${dir}/evidence-gain.json`);assert.equal(gain.conclusion,'NO_MATERIAL_EVIDENCE_GAIN');assert.deepEqual(gain.metricsBefore,gain.metricsAfter);assert.equal(gain.metricsAfter.records,index.metrics.persistedRecords);assert.equal(gain.metricsAfter.contextualCells,index.metrics.contextualCells);assert.equal(gain.acceptedGrammarHypotheses,0);
 assert.deepEqual(e.approval,{sourceReviewExecuted:false,runtimeApprovalRequested:false,publicReleasePermission:'unchanged_closed',t034:'unresolved_unapproved'});
 for(const p of (execFileSync('git',['diff','--name-only',e.baseCommit],{encoding:'utf8'})+'\n'+execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'})).split(/\r?\n/).filter(Boolean))assert.ok(p.startsWith(`${dir}/`)||['docs/README.md','docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md'].includes(p),`Out of scope:${p}`);
 return {batch:21,recordsAdded:0,canonicalIndexChanged:false,historicalHashes:Object.keys(e.historicalSnapshots).length,replicationControls:3,conclusion:gain.conclusion,inventory:validateInventory()};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(validatePacket()));
