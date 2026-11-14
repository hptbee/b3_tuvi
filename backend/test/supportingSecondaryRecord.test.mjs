// Secondary general records (OD-SUP-TQ-01): a code-declared record key `<starId>.<scope>` gives one star a second,
// separately reviewed record. Its primary record is untouched, and a star is served from at most one eligible record.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readSupportingInputs, LIBRARIES, servedResultOf, syncAiLedger, deriveSupportingStarRelease } from '../scripts/buildStarRelease.mjs';
import { createReleaseEvaluator } from '../src/knowledge/stars/starReleaseGates.js';
import { SUPPORTING_STAR_PROFILE, SUPPORTING_SECONDARY_RECORDS, CANONICAL_SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';
import { SUPPORTING_TOAN_THU_TUONG_QUAN } from '../src/knowledge/stars/supportingRegistrations.js';
import { appendPreparedSupportingCohort } from '../src/knowledge/stars/supportingPreparedCohort.js';
import { effectiveLibraryText } from '../src/knowledge/stars/recordRevisions.js';
import { buildBundle } from '../../scripts/release/prepare-ai-review.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => fs.readFileSync(root + p, 'utf8').replace(/\r\n/g, '\n');
const lib = LIBRARIES.supportingStarsV1;
const inputs = readSupportingInputs(root);
const packet = JSON.parse(inputs.packet);
const KEY = 'tuong_quan.toan_thu';
const SECONDARY_ID = `supporting-stars-v1.${KEY}`;
const HAN = /[㐀-鿿]/u;

test('the declaration is exactly the owner-authorized Tướng Quân Toàn Thư record', () => {
    assert.deepEqual(SUPPORTING_SECONDARY_RECORDS, { [KEY]: 'tuong_quan' });
    assert.deepEqual(lib.evaluator.recordKeys, [...CANONICAL_SUPPORTING_STAR_IDS, KEY]);
    assert.equal(lib.evaluator.starIdOf(KEY), 'tuong_quan');
    assert.equal(fs.existsSync(root + 'docs/planning/adoption/OD-SUP-TQ-01.decision.md'), true);
});

test('a malformed secondary declaration is refused', () => {
    for (const secondaryRecords of [{ 'tuong_quan': 'tuong_quan' }, { 'dao_hoa.x': 'tuong_quan' }, { 'nope.x': 'nope' }, { 'tuong_quan.X': 'tuong_quan' }, { 'tuong_quan.a': 'tuong_quan', 'tuong_quan.b': 'tuong_quan' }, []]) {
        assert.throws(() => createReleaseEvaluator({ ...SUPPORTING_STAR_PROFILE, secondaryRecords }), /invalid library profile/);
    }
});

test('the packet holds the primary record unchanged and the secondary record under its own id', () => {
    const primary = packet.records.filter((r) => r.recordId === 'supporting-stars-v1.tuong_quan');
    const secondary = packet.records.filter((r) => r.recordId === SECONDARY_ID);
    assert.equal(primary.length, 1);
    assert.equal(secondary.length, 1);
    assert.equal(packet.records.length, CANONICAL_SUPPORTING_STAR_IDS.length + 1);
    // The Tân Biên §3.67 record is not revised by this change: its digest is the one recorded in wave 1.
    assert.ok(primary[0].contentDigest.startsWith('b382cd7a'));
    const r = secondary[0];
    assert.equal(r.starId, 'tuong_quan');
    assert.equal(r.status.canonicalRegistration, 'REGISTERED_WITHHELD');
    assert.equal(HAN.test(JSON.stringify(r.publicContent)), false, 'no Han in public content');
    const text = JSON.stringify(r.publicContent.sections);
    // Both readings shown, no precedence, and the uncovered Tân Biên readings disclosed (OD-SUP-TQ-01).
    assert.match(text, /thiếu hợp/);
    assert.match(text, /thiếu hòa/);
    assert.match(text, /không chọn bên nào/);
    assert.match(text, /Tân Biên/);
    assert.deepEqual(r.publicContent.facts.themes.map((t) => [t.key, t.polarity, t.disputed]), [['martial_force', 'neutral', false], ['lacking_harmony', 'unfavourable', true]]);
});

test('a secondary record needs its primary record and cannot be registered twice', () => {
    const withoutSecondary = { ...packet, records: packet.records.filter((r) => r.recordId !== SECONDARY_ID) };
    for (const k of Object.keys(SUPPORTING_TOAN_THU_TUONG_QUAN.sources)) delete withoutSecondary.sourceFiles[k];
    const composed = JSON.parse(appendPreparedSupportingCohort(structuredClone(withoutSecondary), read, SUPPORTING_TOAN_THU_TUONG_QUAN));
    assert.equal(composed.records.filter((r) => r.recordId === SECONDARY_ID).length, 1);
    assert.throws(() => appendPreparedSupportingCohort(composed, read, { ...SUPPORTING_TOAN_THU_TUONG_QUAN, sources: {} }), /descriptor_/);
    const noPrimary = { ...withoutSecondary, records: withoutSecondary.records.filter((r) => r.starId !== 'tuong_quan') };
    assert.throws(() => appendPreparedSupportingCohort(structuredClone(noPrimary), read, SUPPORTING_TOAN_THU_TUONG_QUAN), /descriptor_IDENTITY/);
    assert.throws(() => appendPreparedSupportingCohort(structuredClone(withoutSecondary), read, { ...SUPPORTING_TOAN_THU_TUONG_QUAN, recordScope: 'Bad' }), /descriptor_SCOPE/);
});

test('the evaluator assesses both records separately and the ledger has one entry each', () => {
    const evaluation = lib.evaluator.evaluate({ ...inputs, now: Date.now() });
    const ofStar = evaluation.records.filter((r) => r.starId === 'tuong_quan');
    assert.deepEqual(ofStar.map((r) => r.recordKey), ['tuong_quan', KEY]);
    const secondary = ofStar[1];
    assert.equal(secondary.checks.integrity, true);
    assert.equal(secondary.checks.regression, true);
    const ledger = JSON.parse(inputs.aiLedger);
    assert.deepEqual(ledger.entries.filter((e) => e.starId === 'tuong_quan').map((e) => e.recordId), ['supporting-stars-v1.tuong_quan', SECONDARY_ID]);
    assert.equal(JSON.stringify(syncAiLedger(lib, inputs.packet, inputs.aiLedger), null, 2) + '\n', inputs.aiLedger, 'ledger in sync');
});

test('a star is served from its only eligible record; two eligible records are withheld', () => {
    const a = { recordKey: 'x', starId: 'x', eligible: true };
    const b = { recordKey: 'x.s', starId: 'x', eligible: true };
    assert.equal(servedResultOf([a, { ...b, eligible: false }], 'x'), a);
    assert.equal(servedResultOf([{ ...a, eligible: false }, b], 'x'), b);
    assert.equal(servedResultOf([a, b], 'x'), null);
    assert.equal(servedResultOf([{ ...a, eligible: false }, { ...b, eligible: false }], 'x'), null);
    const { artifact, evaluation } = deriveSupportingStarRelease(inputs);
    assert.deepEqual(artifact.stars.map((s) => s.starId), CANONICAL_SUPPORTING_STAR_IDS);
    for (const s of artifact.stars) {
        const served = servedResultOf(evaluation.records, s.starId);
        assert.equal(s.publication, served ? 'released' : 'withheld');
        if (served) assert.equal(s.contentDigest, served.contentDigest);
    }
});

test('a per-record revision names a star and never targets its secondary record', () => {
    const primary = packet.records.find((r) => r.recordId === 'supporting-stars-v1.tuong_quan');
    const revision = { schema: 'b3.record-revisions/1', libraryId: lib.libraryId, revisions: [{ revisionId: 'tuong_quan.r1', starId: 'tuong_quan',
        base: { recordId: SECONDARY_ID, contentDigest: primary.contentDigest, sourceRevision: primary.sourceRevision, editorialVersion: primary.editorialVersion },
        editorialVersion: 'x', motivatedBy: {}, patch: {}, citationsUsed: [], rationale: 'x', author: 'x' }] };
    // The base names the secondary record id, but the revision resolves to the star's primary record and is refused.
    assert.throws(() => effectiveLibraryText(inputs.packet, JSON.stringify(revision), { reports: {} }));
});

test('the review bundle selects the secondary record by its record key and keeps the report path digest-bound', () => {
    const bundle = buildBundle('supporting', KEY, { root });
    const r = packet.records.find((x) => x.recordId === SECONDARY_ID);
    assert.equal(bundle.recordId, SECONDARY_ID);
    assert.equal(bundle.starId, 'tuong_quan');
    assert.equal(bundle.contentDigest, r.contentDigest);
    assert.equal(bundle.reportPath, `docs/knowledge/releases/supporting-stars-v1/ai-reviews/tuong_quan-${r.contentDigest.slice(0, 12)}.json`);
    assert.equal(bundle.reviewInputReadiness, undefined, 'complete source lines are in the bundle');
    assert.throws(() => buildBundle('supporting', 'tuong_quan.other', { root }), /Unknown star/);
});
