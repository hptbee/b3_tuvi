// Read-only exact queue/rank binding. This metadata is not a loader, review or authorization.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const read=p=>fs.readFileSync(path.join(here,p));
const sha=b=>createHash('sha256').update(b).digest('hex');
const keys=(x,k)=>assert.deepEqual(Object.keys(x).sort(),k.split(' ').sort());
const qRaw=read('review-queue.metadata.v1.json'),rRaw=read('review-queue.r59-rank-addendum.v1.json');
const q=JSON.parse(qRaw),r=JSON.parse(rRaw),m=JSON.parse(read('review-queue.r64-trine-addendum.v1.json'));
keys(m,'schema state queueManifestSha256 r59AddendumSha256 finding privateDraftEvidence revisionSequence rows');
assert.equal(m.schema,'b3.p13-review-queue-r64-trine-addendum/1');assert.equal(m.state,'PRIVATE_DRAFT_CORRECTION_HOLD_METADATA_ONLY');
assert.equal(m.queueManifestSha256,sha(qRaw));assert.equal(m.r59AddendumSha256,sha(rRaw));
assert.deepEqual(m.revisionSequence,{status:'UNALLOCATED_RESERVED_89_90_91',reservedRequiredRevisions:[89,90],reservedOptionalRevision:91});
assert.equal(m.finding.offenderCount,3);assert.equal(m.finding.classification,'ACTUAL_R64_HARD_TEST_FAILURE');assert.equal(m.finding.testPath,'backend/test/v3TrineDisclosure.test.mjs');
assert.equal(m.privateDraftEvidence.independentReviewScope,'SOURCE_AND_ENGINEERING_DRAFT_FIDELITY_ONLY_NO_QA_OR_EDITORIAL_APPROVAL');
assert.equal(m.privateDraftEvidence.projectionHardFindingsBefore,3);assert.equal(m.privateDraftEvidence.projectionHardFindingsAfter,0);
for(const evidence of [m.finding,m.privateDraftEvidence])for(const [key,value] of Object.entries(evidence))if(key.endsWith('Sha256'))assert.match(value,/^[a-f0-9]{64}$/);
const staged=new Map();
for(const s of Object.values(q.rowShards)){
 const b=read(s.fileName);assert.equal(sha(b),s.sha256);
 for(const x of JSON.parse(b))if(x.lane==='NEW_CANDIDATE'){assert.ok(!staged.has(x.unitId));staged.set(x.unitId,x);}
}
assert.equal(staged.size,224);
const rank=new Map(r.rows.map(x=>[x.unitId,x]));
assert.equal(rank.size,224);assert.equal(m.rows.length,3);
assert.deepEqual(m.rows.map(x=>x.unitId).sort(),['P2:thai_duong:dien_trach:4','P2:thai_duong:phu_mau:3','P2:thai_duong:phu_mau:4']);
for(const x of m.rows){
 keys(x,'unitId baseCandidateDigest sourceRevision editorialVersion draftExclusionSha256 draftServedWords status sequenceStatus approveBaseDigest allocatedCorrectionId allocatedRevisionNumber newReleaseDigest actualReviewReceipt approval publication sourceAuthentication rights');
 const old=staged.get(x.unitId);assert.ok(old);assert.equal(x.baseCandidateDigest,old.contentDigest);assert.equal(x.baseCandidateDigest,rank.get(x.unitId).contentDigest);
 assert.equal(x.sourceRevision,old.sourceRevision);assert.equal(x.editorialVersion,old.editorialVersion);
 assert.match(x.draftExclusionSha256,/^[a-f0-9]{64}$/);assert.ok(Number.isInteger(x.draftServedWords)&&x.draftServedWords<=599);
 assert.equal(x.status,'PRE_PUBLICATION_CORRECTION_REQUIRED');assert.equal(x.sequenceStatus,'BLOCKED_REVISION_SEQUENCE');assert.equal(x.approveBaseDigest,false);
 for(const k of ['allocatedCorrectionId','allocatedRevisionNumber','newReleaseDigest','actualReviewReceipt','approval'])assert.equal(x[k],null);
 assert.equal(x.publication,'WITHHELD');assert.equal(x.sourceAuthentication,'UNRESOLVED');assert.equal(x.rights,'UNRESOLVED');
}
console.log(JSON.stringify({result:'METADATA_HOLD_VALID',exactStagedDigestBindings:3,correctionIdsAllocated:0,revisionNumbersAllocated:0,newReleaseDigests:0,approvals:0}));
