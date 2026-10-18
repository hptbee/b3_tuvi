import '../knowledge-first-batch-25/validate.test.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {read,checkWitness,checkClaims,checkCanonical,validatePacket} from './validate.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-34';
test('blocked print access cannot become observed image, glyph acceptance or independent author',()=>{
 const x=read(`${dir}/witness-verification.json`);checkWitness(x);for(const mutate of [d=>d.regions.pop(),d=>d.regions[0].visualInspectionThisRun=true,d=>d.regions[0].reportedSha256='0'.repeat(64),d=>d.newIndependentAuthoredInterpretations=1]){const d=structuredClone(x);mutate(d);assert.throws(()=>checkWitness(d));}
});
test('fourteen-claim audit preserves exact approved source, wording, predicates and withholding',()=>{
 const x=read(`${dir}/claim-impact.json`);checkClaims(x);for(const mutate of [d=>d.claims.pop(),d=>d.claims[0].approvedWording='changed',d=>d.claims[0].releasePermissionAsApproved='owner_released',d=>d.claims[0].verifiedMateriality='EXACT_AGREEMENT']){const d=structuredClone(x);mutate(d);assert.throws(()=>checkClaims(d));}assert.equal(validatePacket(34,{checkpointOnly:true}).verifiedPrintRegions,0);
});

test('canonical guard rejects rollback to an otherwise genuine historical snapshot',()=>{const expected=read(`${dir}/index-snapshot.json`);checkCanonical(expected,expected);assert.throws(()=>checkCanonical(read('docs/knowledge/research/knowledge-first-batch-30/index-snapshot.json'),expected));});
