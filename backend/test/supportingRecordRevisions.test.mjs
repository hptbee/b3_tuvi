// SYNTHETIC motivating reports exist only in memory. No canonical review or revision is created.
// The synthetic revision is applied to the canonical UNREVISED packet (the base the committed revisions also apply to),
// so the prepared Thương correction keeps its exact pinned base even after committed revisions changed the record.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {REPO_ROOT, readSupportingInputs, deriveSupportingStarRelease, serialize, syncSupportingAiLedger} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {applyRecordRevisions, recordLocatorIds} from '../src/knowledge/stars/recordRevisions.js';
import {buildSupportingPublicContent, contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {fixtureReport} from './fixtures/aiReleaseFixtures.mjs';
import {prepareThuongCorrection} from '../../scripts/release/prepare-supporting-thuong-correction.mjs';

const inputs = readSupportingInputs();
const unrevisedText = composeSupportingPacket(inputs.rawPacket, p => { try { return fs.readFileSync(path.join(REPO_ROOT, p), 'utf8'); } catch { return null; } });
const packet = JSON.parse(unrevisedText);
const original = packet.records.find(r => r.starId === 'thien_thuong');
const correction = () => prepareThuongCorrection(original);
// The pinned base carries a Han gloss in disputesVi, which the release boundary (supportingReleaseContentProblems) refuses,
// so evaluating that base closes as RECORD_MALFORMED before the regression detector runs. Probes that must reach the
// regression detector additionally patch disputesVi with the committed, reviewed Han-free wording of the effective record.
const HAN = /[㐀-鿿]/u;
const hanFreeDisputes = JSON.parse(inputs.packet).records.find(r => r.starId === 'thien_thuong').editorial.disputesVi;
const hanFree = patch => ({...patch, disputesVi: hanFreeDisputes});
const evaluate = text => deriveSupportingStarRelease({...inputs, packet: text, aiLedger: serialize(syncSupportingAiLedger(text, inputs.aiLedger))}).evaluation.records.find(r => r.starId === original.starId);
function fixture(patch = correction().proposedEditorial) {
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
    return applyRecordRevisions(unrevisedText, serialize({schema: 'b3.star-record-revisions/1', libraryId: packet.libraryId, revisions: [rev]}), {reports});
}

test('supporting revision supports actual sections and hyphenated source IDs, changes one digest and grants nothing', () => {
    const f = fixture();
    assert.ok(f.rev.citationsUsed.some(c => c.startsWith('C2-Q-')));
    const out = apply(f);
    assert.equal(out.reason, undefined, out.detail);
    const next = JSON.parse(out.text), revised = next.records.find(r => r.starId === original.starId);
    assert.equal(revised.contentDigest, correction().proposedContentDigest);
    assert.notEqual(revised.sourceRevision, original.sourceRevision);
    assert.equal(revised.editorialVersion, f.rev.editorialVersion);
    assert.deepEqual(revised.publicContent, buildSupportingPublicContent(revised));
    assert.equal(revised.contentDigest, contentDigestOf(revised.publicContent));
    // Matched by record id: a star may also carry a declared secondary record (OD-SUP-TQ-01), never revised here.
    assert.deepEqual(next.records.map(n => n.recordId), packet.records.map(r => r.recordId));
    for (const r of packet.records) if (r.starId !== original.starId) assert.deepEqual(next.records.find(n => n.recordId === r.recordId), r);
    for (const key of ['themes', 'conditions', 'disputedReadings', 'attributes', 'gaps', 'status']) assert.deepEqual(revised[key], original[key]);
    // The exact prepared correction keeps the base's Han gloss in disputesVi: the release boundary refuses it.
    assert.match(revised.editorial.disputesVi, HAN);
    const closed = evaluate(out.text);
    assert.deepEqual([closed.eligible, closed.reasons, closed.checks.integrity], [false, ['RECORD_MALFORMED'], false]);
    // The same correction plus the committed Han-free disputes wording passes integrity and regression, yet grants nothing:
    // no committed decision reviews the synthetic digest, so the record's committed history (an approval or rejection of
    // another digest) cannot release it.
    assert.doesNotMatch(hanFreeDisputes, HAN);
    const clean = apply(fixture(hanFree(correction().proposedEditorial)));
    assert.equal(clean.reason, undefined, clean.detail);
    const cleanRecord = JSON.parse(clean.text).records.find(r => r.starId === original.starId);
    assert.doesNotMatch(JSON.stringify(cleanRecord.publicContent), HAN);
    const aiLedger = serialize(syncSupportingAiLedger(clean.text, inputs.aiLedger));
    const entry = JSON.parse(aiLedger).entries.find(e => e.starId === original.starId);
    assert.equal(entry.contentDigest, cleanRecord.contentDigest);
    assert.ok(entry.aiVerification.every(d => d.reviewedDigest !== cleanRecord.contentDigest), 'no committed review of the synthetic digest');
    const latest = entry.aiVerification.at(-1);
    const evaluated = evaluate(clean.text);
    assert.equal(evaluated.checks.integrity, true);
    assert.equal(evaluated.checks.regression, true);
    assert.equal(evaluated.eligible, false);
    assert.deepEqual(evaluated.reasons, [latest?.decision === 'approved' ? 'AI_DIGEST_MISMATCH' : 'AI_NO_DECISION']);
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
    // Built on the Han-free disputes wording so the integrity check passes and the regression detector is reached.
    const out = apply(fixture(hanFree({unfavourableVi: 'Bạn sẽ chết sớm.'})));
    assert.equal(out.reason, undefined, out.detail);
    const probed = evaluate(out.text);
    assert.equal(probed.checks.integrity, true);
    assert.equal(probed.checks.regression, false);
    assert.ok(probed.reasons.includes('REGRESSION_PREDICTION'));
    // Control: the identical Han-free fixture with the prepared (non-predictive) wording does not trip the detector.
    assert.equal(evaluate(apply(fixture(hanFree(correction().proposedEditorial))).text).checks.regression, true);
});
