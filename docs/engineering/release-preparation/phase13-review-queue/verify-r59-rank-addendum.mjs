// Read-only digest-bound join of R59 development statistics onto frozen R55/R56 metadata.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const sha=b=>createHash('sha256').update(b).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p));
const exact=(x,keys)=>assert.deepEqual(Object.keys(x).sort(),keys.sort());
const hex=s=>assert.match(s,/^[a-f0-9]{64}$/);
const fields=['matchInputs','unknownInputs','negativeInputs','noHostInputs','matchedReportingGroups','emptyMajorPotentialReportingGroups','majorHostEmptyPotentialReportingGroups','emptyTier1PotentialReportingGroups','femaleMajorHostEmptyPotentialReportingGroups'];
function project(s){return {matchInputs:s.statuses.MATCH,unknownInputs:s.statuses.UNKNOWN,negativeInputs:s.statuses.NEGATIVE,noHostInputs:s.statuses.NO_HOST,matchedReportingGroups:s.matchedGroups,emptyMajorPotentialReportingGroups:s.emptyMajorPotentialGroups,majorHostEmptyPotentialReportingGroups:s.majorHostEmptyPotentialGroups,emptyTier1PotentialReportingGroups:s.emptyTier1PotentialGroups,femaleMajorHostEmptyPotentialReportingGroups:s.female.majorHostEmptyPotentialGroups};}
function checkStats(s,p){
 exact(s,[...fields]);for(const n of Object.values(s))assert.ok(Number.isInteger(n)&&n>=0);
 assert.equal(s.matchInputs+s.unknownInputs+s.negativeInputs+s.noHostInputs,p.inputs);
 assert.ok(s.matchedReportingGroups<=Math.min(s.matchInputs,p.reportingGroups));
 assert.ok(s.emptyMajorPotentialReportingGroups<=s.matchedReportingGroups);
 assert.ok(s.majorHostEmptyPotentialReportingGroups<=s.emptyMajorPotentialReportingGroups);
 assert.ok(s.emptyTier1PotentialReportingGroups<=s.matchedReportingGroups);
 assert.ok(s.femaleMajorHostEmptyPotentialReportingGroups<=s.majorHostEmptyPotentialReportingGroups);
}
export function verifyAddendum(m,rankReportPath=null){
 exact(m,['schema','state','queueManifestSha256','rankReportSha256','rankDeterministicDigest','candidate','sourceDevelopmentManifestDigest','population','counts','rows']);
 assert.equal(m.schema,'b3.p13-review-queue-r59-rank-addendum/1');
 assert.equal(m.state,'PRIVATE_HELD_CONTEXTUAL_POTENTIAL_METADATA_ONLY_NOT_RELEASED_GAIN');
 assert.equal(m.rankReportSha256,'d10f4c94edb60e8eefe8bffe3c4b68cd9541ff2cce311fdb7e39b939c212dde1');
 for(const k of ['rankDeterministicDigest','sourceDevelopmentManifestDigest'])hex(m[k]);
 assert.deepEqual(m.population,{priority:{inputs:624,reportingGroups:338},controls:{inputs:96,reportingGroups:52}});
 assert.deepEqual(m.counts,{rankedStagedCandidates:224,postReleaseDraftTargetsUnknown:128,actualNewReviewReceipts:0,newReleasedIds:0});
 const manifestRaw=fs.readFileSync(path.join(here,'review-queue.metadata.v1.json'));assert.equal(sha(manifestRaw),m.queueManifestSha256);
 const queue=JSON.parse(manifestRaw),all=[];
 for(const s of Object.values(queue.rowShards)){
  const b=fs.readFileSync(path.join(here,s.fileName));assert.equal(sha(b),s.sha256);const rows=JSON.parse(b);assert.equal(rows.length,s.count);all.push(...rows);
 }
 const allIds=new Set(all.map(r=>r.unitId));assert.equal(allIds.size,352);assert.equal(allIds.size,all.length);
 const staged=new Map(all.filter(r=>r.lane==='NEW_CANDIDATE').map(r=>[r.unitId,r]));assert.equal(staged.size,224);assert.equal(all.filter(r=>r.lane==='POST_RELEASE_DRAFT'&&r.potentialCanonicalGroupCount===null).length,128);
 exact(m.candidate,['head','tree','predecessor','ledgerSha256','releaseSha256']);assert.equal(m.candidate.predecessor,queue.checkpoint);
 for(const k of ['head','tree','predecessor'])assert.match(m.candidate[k],/^[a-f0-9]{40}$/);for(const k of ['ledgerSha256','releaseSha256'])hex(m.candidate[k]);
 assert.equal(m.rows.length,224);
 const ids=new Set();
 for(const [index,r] of m.rows.entries()){
  exact(r,['unitId','contentDigest','rank','priority','controls','publishedGain']);assert.equal(index+1,r.rank);
  assert.ok(!ids.has(r.unitId),'duplicate ranked candidate');ids.add(r.unitId);
  const q=staged.get(r.unitId);assert.ok(q,'ranked ID absent from staged queue');
  assert.equal(r.contentDigest,q.contentDigest,'candidate digest mismatch');assert.equal(r.publishedGain,null);
  assert.equal(q.actualReceipt,null);assert.equal(q.approval,null);assert.equal(q.newReleaseContentDigest,null);
  checkStats(r.priority,m.population.priority);checkStats(r.controls,m.population.controls);
 }
 assert.deepEqual(ids,new Set(staged.keys()));
 let rawReport='NOT_RUN_NO_PRIVATE_REPORT';
 if(rankReportPath){
  const raw=fs.readFileSync(rankReportPath);assert.equal(sha(raw),m.rankReportSha256);
  const d=JSON.parse(raw);assert.equal(d.status,'PRIVATE_WITHHELD_CONTEXTUAL_WITNESS_ONLY_NOT_PUBLIC_GAIN');
  assert.equal(d.deterministicDigest,m.rankDeterministicDigest);assert.equal(d.manifest,m.sourceDevelopmentManifestDigest);assert.deepEqual(d.candidate,m.candidate);
  assert.equal(d.inventory.length,224);const inv=new Map(d.inventory.map(r=>[r.unitId,r]));assert.equal(inv.size,224);
  assert.deepEqual(d.rank,m.rows.map(r=>r.unitId));
  for(const r of m.rows){const x=inv.get(r.unitId);assert.ok(x);assert.equal(x.contentDigest,r.contentDigest);assert.equal(x.publishedGain,null);assert.deepEqual(project(x.priority),r.priority);assert.deepEqual(project(x.controls),r.controls);}
  rawReport='VERIFIED_EXACT_REPORT_SHA_AND_224_PROJECTIONS';
 }
 return {result:'METADATA_JOIN_VALID',rankedStagedCandidates:224,postReleaseDraftTargetsUnknown:128,rawReport,newReleasedIds:0};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const args=process.argv.slice(2);assert.ok(args.length===0||(args.length===2&&args[0]==='--private-rank-report'));
 const m=read(path.join(here,'review-queue.r59-rank-addendum.v1.json'));
 console.log(JSON.stringify(verifyAddendum(m,args[1]),null,2));
}
