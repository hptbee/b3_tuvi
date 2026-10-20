// RN-2: release invariant over the repository's real interpretation claims.
// knowledgeProjectionLive.test.mjs already pins publicAllowed=false and that PUBLIC_RELEASE_WITHHELD is among the
// public reasons. This file pins only what that test lacks: binding ok, internalAllowed, the exact reason lists,
// the claim count and the empty RECORD_GRANTS. It is a regression of current state, not a release decision.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { evaluateClaimRelease, RECORD_GRANTS } from '../src/knowledge/projection/releasePolicy.js';
import { verifyInterpretationBinding } from '../src/knowledge/interpretationBinding.js';
import { releasePermissionOf } from '../src/interpretation/eligibility.js';

const claimsDoc = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../docs/knowledge/interpretation-claims.json', import.meta.url)), 'utf8'));

assert.equal(claimsDoc.claims.length, 14);
assert.equal(new Set(claimsDoc.claims.map((c) => c.claimId)).size, 14);

for (const claim of claimsDoc.claims) {
    const id = claim.claimId;
    const binding = verifyInterpretationBinding(claim);
    assert.equal(binding.ok, true, id);
    assert.equal(releasePermissionOf(claim), 'withheld', id);
    const release = evaluateClaimRelease(claim, binding);
    assert.equal(release.internalAllowed, true, id);
    assert.deepEqual(release.uses.internal_interpretation, { allowed: true, reasons: [] }, id);
    assert.equal(release.publicAllowed, false, id);
    assert.deepEqual(release.uses.public_interpretation.reasons, ['PUBLIC_RELEASE_WITHHELD'], id);
    assert.deepEqual(release.anomalies, [], id);
}

assert.deepEqual(Object.keys(RECORD_GRANTS).sort(), ['publicRelease', 'runtimeApproval', 'sourceReview']);
for (const [field, values] of Object.entries(RECORD_GRANTS)) {
    assert.ok(Array.isArray(values), field);
    assert.equal(values.length, 0, field);
    assert.ok(Object.isFrozen(values), field);
}
assert.ok(Object.isFrozen(RECORD_GRANTS));

console.log('claim release invariant: 14 real claims bind, internal-only, public withheld with one exact reason; RECORD_GRANTS empty');
