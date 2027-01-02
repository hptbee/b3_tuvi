import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyAddendum} from './verify-r59-rank-addendum.mjs';
const load=()=>JSON.parse(fs.readFileSync(new URL('./review-queue.r59-rank-addendum.v1.json',import.meta.url)));
test('exact immutable queue join: 224 staged IDs only; 128 old-release targets remain unknown',()=>{
 const r=verifyAddendum(load());assert.equal(r.rankedStagedCandidates,224);assert.equal(r.postReleaseDraftTargetsUnknown,128);assert.equal(r.rawReport,'NOT_RUN_NO_PRIVATE_REPORT');assert.equal(r.newReleasedIds,0);
});
test('staged digest substitution rejected',()=>{const m=load();m.rows[0].contentDigest=m.rows[1].contentDigest;assert.throws(()=>verifyAddendum(m),/candidate digest mismatch/);});
test('duplicate ID rejected even when rank and number of rows unchanged',()=>{const m=load();m.rows[1]={...m.rows[0],rank:2};assert.throws(()=>verifyAddendum(m),/duplicate ranked candidate/);});
test('potential rank cannot be marked as released gain',()=>{const m=load();m.rows[0].publishedGain=1;assert.throws(()=>verifyAddendum(m));});
