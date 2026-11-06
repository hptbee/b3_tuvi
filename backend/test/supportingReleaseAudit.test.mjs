import test from 'node:test';
import assert from 'node:assert/strict';
import {auditSupportingRelease, classifyReadiness} from '../../scripts/release/audit-supporting-release.mjs';

test('live canonical audit includes every record, exact handoff identity and actual independent gate outcomes', () => {
    const matrix = auditSupportingRelease();
    assert.equal(matrix.catalogSupporting, 79);
    assert.equal(matrix.canonical, matrix.records.length);
    assert.equal(new Set(matrix.records.map(r => r.starId)).size, matrix.canonical);
    assert.deepEqual(matrix.classifications, {REGRESSION_BLOCKED: 1, REVIEW_READY: matrix.canonical - 1});
    assert.equal(matrix.released, 0);
    assert.equal(matrix.records.find(r => r.starId === 'thien_thuong').classification, 'REGRESSION_BLOCKED');
    assert.equal(matrix.records.reduce((n, r) => n + r.source.citationCount, 0), 548);
    for (const r of matrix.records) {
        for (const key of ['contentDigest', 'sourceRevision']) assert.match(r[key], /^[a-f0-9]{64}$/);
        assert.match(r.handoff.canonicalJsonSha256, /^[a-f0-9]{64}$/);
        assert.ok(r.source.spans.every(c => c.checked));
        assert.equal(r.review, 'REVIEW_NOT_PERFORMED');
        assert.equal(r.release, 'withheld');
    }
    assert.deepEqual(matrix.batches.flat().sort(), matrix.records.filter(r => r.classification === 'REVIEW_READY').map(r => r.starId).sort());
    assert.ok(matrix.batches.every(b => b.length >= 3 && b.length <= 5));
    // Tracked handoff metadata must never duplicate private content/source prose or pretend to be a review.
    assert.doesNotMatch(JSON.stringify(matrix), /"publicContent"|"paragraphs"|"reportTemplate"|"provenanceEvidence"/);
});

test('readiness classification refuses source gaps, stale approvals and forged reviewer states', () => {
    const ready = {result: {checks: {integrity: true, regression: true}, eligible: false, reasons: ['AI_NO_DECISION']}, citations: [{lfSha256Matches: true}], decisions: [], publication: 'withheld'};
    assert.equal(classifyReadiness(ready), 'REVIEW_READY');
    assert.equal(classifyReadiness({...ready, citations: [{unavailable: 'missing'}]}), 'SOURCE_BLOCKED');
    assert.equal(classifyReadiness({...ready, result: {...ready.result, checks: {integrity: true, regression: false}}}), 'REGRESSION_BLOCKED');
    assert.throws(() => classifyReadiness({...ready, decisions: [{decision: 'rejected'}]}), /rejection not independently validated/);
    const rejected = {...ready, decisions: [{decision: 'rejected'}], rejectionValidated: true, result: {...ready.result, reasons: ['AI_REJECTED']}};
    assert.equal(classifyReadiness(rejected), 'REVISION_REQUIRED');
    assert.throws(() => classifyReadiness({...rejected, result: {...rejected.result, reasons: ['AI_REJECTED', 'AI_DECISION_DUPLICATE']}}), /Unclassified/);
    for (const reason of ['AI_DIGEST_MISMATCH', 'AI_REVIEWER_UNKNOWN', 'AI_REPORT_MISSING']) assert.throws(() => classifyReadiness({...ready, result: {...ready.result, reasons: [reason]}}), /Unclassified release gate/);
    const eligible = {...ready, result: {...ready.result, eligible: true, reasons: []}};
    assert.equal(classifyReadiness(eligible), 'REVIEWED_RELEASE_ELIGIBLE');
    assert.equal(classifyReadiness({...eligible, publication: 'released'}), 'RELEASED');
});

test('a decision on an older digest that a revision superseded leaves the new digest REVIEW_READY, never other stale states', () => {
    const base = {result: {checks: {integrity: true, regression: true}, eligible: false, reasons: ['AI_DIGEST_MISMATCH']}, citations: [], decisions: [], publication: 'withheld'};
    assert.equal(classifyReadiness({...base, supersededByRevision: true}), 'REVIEW_READY');
    assert.throws(() => classifyReadiness(base), /Unclassified release gate/);
    assert.throws(() => classifyReadiness({...base, supersededByRevision: true, result: {...base.result, reasons: ['AI_DIGEST_MISMATCH', 'AI_REPORT_MISSING']}}), /Unclassified release gate/);
});
