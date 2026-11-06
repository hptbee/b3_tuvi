// SYNTHETIC motivating reports exist only in memory. No canonical review or revision is created.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readSupportingInputs, deriveSupportingStarRelease, serialize, syncSupportingAiLedger} from '../scripts/buildStarRelease.mjs';
import {applyRecordRevisions, recordLocatorIds} from '../src/knowledge/stars/recordRevisions.js';
import {buildSupportingPublicContent, contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {fixtureReport} from './fixtures/aiReleaseFixtures.mjs';
import {currentThuongCorrection} from '../../scripts/release/prepare-supporting-thuong-correction.mjs';

const inputs = readSupportingInputs(), packet = JSON.parse(inputs.packet);
const original = packet.records.find(r => r.starId === 'thien_thuong');
function fixture(patch = currentThuongCorrection().proposedEditorial) {
    const base = Object.fromEntries(['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion'].map(k => [k, original[k]]));
    const report = fixtureReport(packet.libraryId, original.starId, original.contentDigest, {decision: 'rejected'});
    const reportPath = aiReportPath(packet.libraryId, original.starId, original.contentDigest);
    const rev = {revisionId: 'thien_thuong.r1', starId: original.starId, base,
        editorialVersion: `${base.editorialVersion}+thien_thuong.r1`,
        motivatedBy: {reportPath, reviewedDigest: base.contentDigest, decision: 'rejected'}, patch,
        citationsUsed: [...recordLocatorIds(original)], rationale: [{finding: 'SYNTHETIC: negated disclaimer', change: 'SYNTHETIC: test the prepared wording'}],
        author: {kind: 'ai-agent', agent: 'fixture-author', model: 'fixture-model', method: 'IN_MEMORY_TEST_ONLY'}};
    return {rev, reports: {[reportPath]: serialize(report)}};
}
function apply({rev, reports}) {
    return applyRecordRevisions(inputs.packet, serialize({schema: 'b3.star-record-revisions/1', libraryId: packet.libraryId, revisions: [rev]}), {reports});
}

test('supporting revision supports actual sections and hyphenated source IDs, changes one digest and grants nothing', () => {
    const f = fixture();
    assert.ok(f.rev.citationsUsed.some(c => c.startsWith('C2-Q-')));
    const out = apply(f);
    assert.equal(out.reason, undefined, out.detail);
    const next = JSON.parse(out.text), revised = next.records.find(r => r.starId === original.starId);
    assert.equal(revised.contentDigest, currentThuongCorrection().proposedContentDigest);
    assert.notEqual(revised.sourceRevision, original.sourceRevision);
    assert.equal(revised.editorialVersion, f.rev.editorialVersion);
    assert.deepEqual(revised.publicContent, buildSupportingPublicContent(revised));
    assert.equal(revised.contentDigest, contentDigestOf(revised.publicContent));
    for (const r of packet.records) if (r.starId !== original.starId) assert.deepEqual(next.records.find(n => n.starId === r.starId), r);
    for (const key of ['themes', 'conditions', 'disputedReadings', 'attributes', 'gaps', 'status']) assert.deepEqual(revised[key], original[key]);
    const aiLedger = serialize(syncSupportingAiLedger(out.text, inputs.aiLedger));
    const evaluated = deriveSupportingStarRelease({...inputs, packet: out.text, aiLedger}).evaluation.records.find(r => r.starId === original.starId);
    assert.equal(evaluated.checks.regression, true);
    assert.equal(evaluated.eligible, false);
    assert.deepEqual(evaluated.reasons, ['AI_NO_DECISION']);
});

test('supporting string and array paragraphs are preserved; main-only and structural patches are rejected', () => {
    for (const patch of [{limitationsVi: 'TEST FIXTURE: giới hạn.'}, {overviewVi: ['TEST FIXTURE: tổng quan.']}, {unfavourableVi: ['TEST FIXTURE: lời hung có điều kiện.']}]) {
        const out = apply(fixture(patch));
        assert.equal(out.reason, undefined, out.detail);
        assert.deepEqual(JSON.parse(out.text).records.find(r => r.starId === original.starId).editorial[Object.keys(patch)[0]], Object.values(patch)[0]);
    }
    for (const patch of [{summaryVi: 'TEST'}, {conditions: []}, {attributes: {}}, {unfavourableVi: 7}, {unfavourableVi: []}, {unfavourableVi: Array(9).fill('TEST')}]) {
        assert.ok(apply(fixture(patch)).reason, JSON.stringify(patch));
    }
});

test('no report, wrong digest, unknown source and unsafe content remain closed', () => {
    const absent = fixture(); absent.reports = {};
    assert.equal(apply(absent).reason, 'REVISION_REPORT_MISSING');
    const stale = fixture(); stale.rev.base.contentDigest = '0'.repeat(64);
    assert.equal(apply(stale).reason, 'REVISION_BASE_STALE');
    const unknown = fixture(); unknown.rev.citationsUsed.push('C2-NOT-A-SOURCE:1-1');
    assert.equal(apply(unknown).reason, 'REVISION_CITATION_UNKNOWN');
    const unsafe = apply(fixture({unfavourableVi: '<script>test</script>'}));
    assert.equal(unsafe.reason, 'REVISION_CONTENT_INVALID');
    // Text revisions never exempt a genuine certain personal prediction from the existing detector.
    const out = apply(fixture({unfavourableVi: 'Bạn sẽ chết sớm.'}));
    assert.equal(out.reason, undefined, out.detail);
    assert.ok(deriveSupportingStarRelease({...inputs, packet: out.text}).evaluation.records.find(r => r.starId === original.starId).reasons.includes('REGRESSION_PREDICTION'));
});
