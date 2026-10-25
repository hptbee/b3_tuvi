// SYNTHETIC engineering contracts, not traditional interpretations, source or release approvals.
// Oracle: CONTEXTUAL_PUBLICATION_V1.md §4.3 (Rule E). Expected membership and serving counts
// never call production related() or derive expectations from resolver output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { syntheticChart } from './fixtures/conditionalChart.mjs';
import { DEFAULT_CONTEXTUAL_PROFILE, validateContextualProfile } from '../src/knowledge/semantics/contextualProfile.js';
import { resolveContextualInterpretation } from '../src/knowledge/semantics/contextualResolver.js';
import { createContextualReleaseRuntime } from '../src/knowledge/contextualRelease/contextualReleaseRuntime.js';
import { CONTEXTUAL_RELEASE_SCHEMA, CONTEXTUAL_LIBRARY_ID, CONTEXTUAL_CONTENT_VERSION, entrySha256Of, unitDigestOf } from '../src/knowledge/contextualRelease/contextualContent.js';
import { RELEASE_POLICY, PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';

const anchor = { op: 'star_present', target: 'menh', starId: 'tu_vi' };
const unknown = { op: 'unresolved', operand: 'formation' };
const chart = normalizeChart(syntheticChart()); // Written boxes: Tử Vi in Mệnh; no Thiên Cơ.
const id = n => `CSI-v2-tu_vi-menh-${n}`;
function entry(n, patch = {}) {
    return {
        ...structuredClone(DEFAULT_CONTEXTUAL_PROFILE.entries[0]), entryId: id(n), starId: 'tu_vi', palaceRole: 'menh',
        scope: `FIXTURE_SCOPE_${n}`, valence: 'FAVOURABLE', polarity: 'TRADITIONAL_FAVOURABLE',
        classification: 'ELIGIBLE_CONTEXTUAL_CANDIDATE', publicationRestriction: null, claimRef: 'CLM-fixture-peer',
        locators: [{ file: 'docs/knowledge/example.txt', entry: 'fixture', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 10, role: 'primary' }],
        sourceEdition: { sourceId: 'fixture-source', editionId: 'fixture-edition' }, sourceProfile: 'fixture-profile',
        sensitivity: { level: 'LOW', codes: ['SYNTHETIC_ONLY'] },
        condition: structuredClone(anchor), exclusion: null,
        qualifiers: Object.fromEntries(['brightness', 'tu_hoa', 'birth_stem', 'coHost', 'malefic'].map(key => [key, { status: 'NOT_STATED' }])),
        mutualExclusionGroup: null, precedence: null, disputes: [], editorialRef: null, enabled: false, ...patch
    };
}
function runtimeOf(entries) {
    const checked = validateContextualProfile({ ...structuredClone(DEFAULT_CONTEXTUAL_PROFILE), entries });
    assert.equal(checked.ok, true, JSON.stringify(checked.errors));
    const profile = checked.profile;
    const first = profile.entries.find(e => e.entryId === id(91));
    const publicContent = { starId: 'tu_vi', palace: 'menh', polarity: 'favourable',
        paragraphs: ['Đoạn kiểm thử điều kiện; không phải nội dung luận giải.'],
        conditionVi: 'Điều kiện kiểm thử tổng hợp.', cautionVi: null };
    const item = { candidateId: first.entryId, publication: 'released', entrySha256: entrySha256Of(first),
        editorialSha256: 'a'.repeat(64), publicContent,
        provenance: { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI } };
    item.contentDigest = unitDigestOf(item);
    // In-memory runtime seam only: no review reports/ledgers, file writes or production artifact changes.
    const runtime = createContextualReleaseRuntime({ schema: CONTEXTUAL_RELEASE_SCHEMA, policy: RELEASE_POLICY,
        libraryId: CONTEXTUAL_LIBRARY_ID, contentVersion: CONTEXTUAL_CONTENT_VERSION, derivedFrom: {}, candidates: [item] }, { profile });
    assert.equal(runtime.artifactValid, true);
    assert.equal(runtime.releasedCount(), 1, 'valid synthetic DTO before checking applicability');
    return { runtime, profile };
}
const states = [
    ['MATCH', {}, 0],
    ['NO_MATCH', { condition: { op: 'and', items: [anchor, { op: 'star_present', target: 'menh', starId: 'thien_co' }] } }, 1],
    ['UNRESOLVED', { classification: 'CONDITIONAL_CANDIDATE', condition: { op: 'and', items: [anchor, unknown] } }, 0],
    ['EXCLUDED', { exclusion: anchor }, 1],
    ['UNRESOLVED_EXCLUSION', { classification: 'CONDITIONAL_CANDIDATE', exclusion: unknown }, 0]
];
// Isolate each documented relationship: every other link differs or is absent.
const relationships = [
    ['opposite valence', {}, { valence: 'UNFAVOURABLE', polarity: 'TRADITIONAL_UNFAVOURABLE' }],
    ['shared group', { mutualExclusionGroup: 'MX-fixture' }, { mutualExclusionGroup: 'MX-fixture' }],
    ['same scope', { scope: 'FIXTURE_SHARED' }, { scope: 'FIXTURE_SHARED' }],
    ['outgoing dispute', { disputes: [{ code: 'SOURCE_CONFLICT', against: id(92), evidence: [0] }] }, {}],
    ['incoming dispute', {}, { disputes: [{ code: 'SOURCE_CONFLICT', against: id(91), evidence: [0] }] }]
];
for (const [name, own, peer] of relationships) test(`Rule E independent oracle: ${name} × five peer outcomes`, () => {
    for (const [state, patch, served] of states) {
        const { runtime } = runtimeOf([entry(91, own), entry(92, { ...peer, ...patch })]);
        assert.equal(runtime.interpret(chart).interpretations.length, served, `${name}/${state}: unreleased peer participates`);
    }
});

test('Rule E negatives: unrelated peers, other contexts and self never suppress', () => {
    const peers = [entry(92), entry(92, { valence: 'MIXED', polarity: 'MIXED' }),
        entry(92, { mutualExclusionGroup: 'MX-other' }),
        entry(92, { disputes: [{ code: 'SOURCE_CONFLICT', against: null, evidence: [0] }] }),
        { ...entry(92), entryId: 'CSI-v2-dia_khong-thien_di-92', starId: 'dia_khong', palaceRole: 'thien_di', condition: { ...anchor, target: 'thien_di', starId: 'dia_khong' }, scope: 'FIXTURE_SCOPE_91' },
        { ...entry(92), entryId: 'CSI-v2-thien_khong-menh-92', starId: 'thien_khong', condition: { ...anchor, starId: 'thien_khong' }, scope: 'FIXTURE_SCOPE_91' }];
    for (const peer of [null, ...peers]) {
        const { runtime, profile } = runtimeOf(peer ? [entry(91), peer] : [entry(91)]);
        if (peer) {
            const r = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true, profiles: { contextual: profile } });
            assert.equal(r.contexts.flatMap(c => c.candidates).find(c => c.id === peer.entryId).result, 'MATCH', 'negative control must actually apply');
        }
        assert.equal(runtime.interpret(chart).interpretations.length, 1, JSON.stringify(peer));
    }
});

test('Rule E precedence beats every blocking peer; ties, missing values and one better peer withhold', () => {
    for (const [own, p1, p2, expected] of [[1, 2, 3, 1], [1, 1, 3, 0], [2, 1, 3, 0], [1, null, 3, 0], [null, 2, 3, 0], [1, 2, 1, 0]]) {
        const entries = [entry(91, { scope: 'FIXTURE_SHARED', precedence: own }), entry(92, { scope: 'FIXTURE_SHARED', precedence: p1 }),
            entry(93, { scope: 'FIXTURE_SHARED', precedence: p2, classification: 'CONDITIONAL_CANDIDATE', condition: { op: 'and', items: [anchor, unknown] } })];
        assert.equal(runtimeOf(entries).runtime.interpret(chart).interpretations.length, expected, `${own}/${p1}/${p2}`);
    }
});

test('entry permutations preserve full resolver output and public applicability without mutating inputs', () => {
    const entries = [entry(91, { scope: 'FIXTURE_SHARED' }),
        entry(92, { scope: 'FIXTURE_SHARED', valence: 'UNFAVOURABLE', polarity: 'TRADITIONAL_UNFAVOURABLE' }),
        entry(93, { scope: 'FIXTURE_SHARED', classification: 'CONDITIONAL_CANDIDATE', condition: { op: 'and', items: [anchor, unknown] } })];
    let expected;
    const before = JSON.stringify(chart);
    for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
        const { runtime, profile } = runtimeOf(order.map(i => entries[i]));
        const profileBefore = JSON.stringify(profile);
        const resolved = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true, profiles: { contextual: profile } });
        assert.equal(resolved.ok, true);
        const json = JSON.stringify(resolved);
        if (expected === undefined) expected = json;
        else assert.equal(json, expected, 'identical definitions, different file order');
        assert.equal(runtime.interpret(chart).interpretations.length, 0);
        assert.equal(JSON.stringify(profile), profileBefore);
    }
    assert.equal(JSON.stringify(chart), before);
});
