// Star Knowledge V2 release gates (backend/src/knowledge/stars/starReleaseGates.js) and the artifact build
// (backend/scripts/buildStarRelease.mjs). Every approval below is an ISOLATED, IN-MEMORY TEST FIXTURE with
// fixture reviewer ids; nothing here writes a decision to the committed ledger, and the committed state is
// asserted to hold no decision at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STAR_IDS, buildPublicContent, contentDigestOf, sha256Hex } from '../src/knowledge/stars/starContent.js';
import {
    GATES, GATE_ROLES, REASONS, evaluateGate, evaluateStarRelease, isIsoTimestamp, parseStrictJson
} from '../src/knowledge/stars/starReleaseGates.js';
import { deriveStarRelease, ledgerDrift, readInputs, serialize, syncLedger } from '../scripts/buildStarRelease.mjs';

const committed = readInputs();
const AT = '2026-06-01T00:00:00Z';
const ADDED = '2026-01-01T00:00:00Z';
const FIXTURE_REVIEWERS = [
    { reviewerId: 'fixture-research', displayName: 'Fixture research reviewer', roles: ['research_evidence'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-editor', displayName: 'Fixture editor', roles: ['vietnamese_editorial'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-rights', displayName: 'Fixture rights reviewer', roles: ['rights_clearance'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-owner', displayName: 'Fixture product owner', roles: ['product_owner'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-bot', displayName: 'Fixture AI agent', roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner'], kind: 'ai_agent', addedBy: 'fixture-owner', addedAt: ADDED }
];
const ROLE_HOLDER = { research_evidence: 'fixture-research', vietnamese_editorial: 'fixture-editor', rights_clearance: 'fixture-rights', owner_publication: 'fixture-owner' };
const reviewersText = (list = FIXTURE_REVIEWERS) => serialize({ schema: 'b3.authorized-reviewers/1', policy: 'TEST FIXTURE ONLY', reviewers: list });
const recordOf = (packet, starId) => JSON.parse(packet).records.find((r) => r.starId === starId);
const approval = (gate, digest, extra = {}) => ({ decision: 'approved', reviewerId: ROLE_HOLDER[gate], reviewedAt: AT, reviewedDigest: digest, note: 'test fixture', ...extra });

/** Ledger text (synced to `packet`) where `edit(ledger, digestOf)` appends fixture decisions. */
function ledgerText(packet, edit = () => {}) {
    const ledger = syncLedger(packet, null);
    const entry = (starId) => ledger.entries.find((e) => e.starId === starId);
    edit({ ledger, entry, digestOf: (starId) => recordOf(packet, starId).contentDigest });
    return serialize(ledger);
}
const approveAll = (starIds) => ({ entry, digestOf }) => {
    for (const starId of starIds) for (const gate of GATES) entry(starId).gates[gate].push(approval(gate, digestOf(starId)));
};
const evaluate = (texts) => evaluateStarRelease({ packet: committed.packet, reviewers: reviewersText(), ...texts });
const resultFor = (evaluation, starId) => evaluation.records.find((r) => r.starId === starId);

test('committed state: no reviewer, no decision, ledger in sync, artifact derived, every star withheld', () => {
    assert.deepEqual(JSON.parse(committed.reviewers).reviewers, [], 'authorized-reviewers.json ships empty');
    const ledger = JSON.parse(committed.ledger);
    assert.deepEqual(ledger.entries.map((e) => e.starId), STAR_IDS);
    for (const entry of ledger.entries) for (const gate of GATES) assert.deepEqual(entry.gates[gate], [], `${entry.starId}.${gate} holds no decision`);
    assert.doesNotMatch(committed.ledger, /"approved"/, 'no approval anywhere in the committed ledger');
    assert.deepEqual(ledgerDrift(committed.packet, committed.ledger), []);
    const { artifact, evaluation } = deriveStarRelease(committed);
    assert.deepEqual(evaluation.eligibleStarIds, []);
    for (const result of evaluation.records) {
        assert.equal(result.eligible, false);
        assert.deepEqual(result.reasons, GATES.map((gate) => `${gate}:${REASONS.GATE_NO_DECISION}`), result.starId);
    }
    assert.deepEqual(artifact.stars, STAR_IDS.map((starId) => ({ starId, publication: 'withheld' })));
});

test('all four gates approved by role-holding human reviewers release that star only', () => {
    const evaluation = evaluate({ ledger: ledgerText(committed.packet, approveAll(['thien_phu'])) });
    assert.deepEqual(evaluation.eligibleStarIds, ['thien_phu']);
    assert.deepEqual(resultFor(evaluation, 'thien_phu').reasons, []);
    for (const starId of STAR_IDS.filter((id) => id !== 'thien_phu')) assert.equal(resultFor(evaluation, starId).eligible, false, starId);
    // Per-star independence: two stars approved, two released, the other twelve unaffected.
    const two = evaluate({ ledger: ledgerText(committed.packet, approveAll(['tu_vi', 'pha_quan'])) });
    assert.deepEqual(two.eligibleStarIds, ['tu_vi', 'pha_quan']);
});

test('each gate is required: a missing gate withholds with its reason', () => {
    for (const missing of GATES) {
        const ledger = ledgerText(committed.packet, ({ entry, digestOf }) => {
            for (const gate of GATES) if (gate !== missing) entry('tu_vi').gates[gate].push(approval(gate, digestOf('tu_vi')));
        });
        const result = resultFor(evaluate({ ledger }), 'tu_vi');
        assert.equal(result.eligible, false, missing);
        assert.deepEqual(result.reasons, [`${missing}:${REASONS.GATE_NO_DECISION}`], missing);
    }
});

test('every decision condition: latest decision, reviewer, role, kind, digest, timestamp, keys, order', () => {
    const digest = recordOf(committed.packet, 'tu_vi').contentDigest;
    const reviewers = new Map(FIXTURE_REVIEWERS.map((r) => [r.reviewerId, r]));
    const gate = (decisions, name = 'research_evidence') => evaluateGate(name, decisions, digest, reviewers);
    const ok = approval('research_evidence', digest);
    assert.deepEqual(gate([ok]), { passed: true, reason: null });
    const cases = [
        [[], REASONS.GATE_NO_DECISION],
        [[ok, { ...ok, decision: 'rejected', reviewedAt: '2026-06-02T00:00:00Z' }], REASONS.GATE_REJECTED],
        [[{ ...ok, reviewerId: 'nobody-known' }], REASONS.REVIEWER_UNKNOWN],
        [[{ ...ok, reviewerId: 'fixture-bot' }], REASONS.REVIEWER_NOT_HUMAN],
        [[{ ...ok, reviewerId: 'fixture-editor' }], REASONS.REVIEWER_LACKS_ROLE],
        [[{ ...ok, reviewedDigest: 'f'.repeat(64) }], REASONS.DIGEST_MISMATCH],
        [[{ ...ok, approvedBy: 'fixture-owner' }], REASONS.DECISION_UNKNOWN_KEY],
        [[{ ...ok, reviewedAt: '2026-02-30T00:00:00Z' }], REASONS.TIMESTAMP_INVALID],
        [[{ ...ok, reviewedAt: '2026-06-01' }], REASONS.TIMESTAMP_INVALID],
        [[{ ...ok, reviewedAt: '2026-06-01T07:00:00+07:00' }], REASONS.TIMESTAMP_INVALID],
        [[{ ...ok, reviewedDigest: undefined }], REASONS.DECISION_MALFORMED],
        [[{ ...ok, decision: 'approve' }], REASONS.DECISION_MALFORMED],
        [[{ ...ok, note: 42 }], REASONS.DECISION_MALFORMED],
        [['approved'], REASONS.DECISION_MALFORMED],
        [[{ ...ok, reviewedAt: '2026-06-02T00:00:00Z' }, ok], REASONS.DECISION_ORDER_INVALID],
        [[{ ...ok, reviewedAt: '2025-12-31T23:59:59Z' }], REASONS.REVIEWER_NOT_YET_AUTHORIZED],
        // A malformed earlier decision taints the append-only list even when the latest one is valid.
        [[{ ...ok, extra: true }, { ...ok, reviewedAt: '2026-06-02T00:00:00Z' }], REASONS.DECISION_UNKNOWN_KEY]
    ];
    for (const [decisions, reason] of cases) assert.deepEqual(gate(JSON.parse(JSON.stringify(decisions))), { passed: false, reason }, reason);
    // A rejection followed by a later approval passes; the owner gate needs product_owner.
    assert.equal(gate([{ ...ok, decision: 'rejected' }, { ...ok, reviewedAt: '2026-06-02T00:00:00Z' }]).passed, true);
    assert.equal(GATE_ROLES.owner_publication, 'product_owner');
    assert.equal(gate([{ ...ok, reviewerId: 'fixture-research' }], 'owner_publication').reason, REASONS.REVIEWER_LACKS_ROLE);
    assert.equal(gate([{ ...ok, reviewerId: 'fixture-owner' }], 'owner_publication').passed, true);
});

test('digest binding: a text change voids every approval until it is re-reviewed', () => {
    // Change the tu_vi text only (as a new editorial revision would), with a correctly re-derived digest.
    const library = JSON.parse(committed.packet);
    const record = library.records.find((r) => r.starId === 'tu_vi');
    const oldDigest = record.contentDigest;
    record.editorial.summaryVi = `${record.editorial.summaryVi} Câu bổ sung trong bản sửa.`;
    record.editorial.wordingSha256 = sha256Hex(record.editorial.summaryVi);
    record.publicContent = buildPublicContent(record);
    record.contentDigest = contentDigestOf(record.publicContent);
    const changed = serialize(library);
    assert.notEqual(record.contentDigest, oldDigest);
    // Approvals recorded for the old text, in a ledger not yet synced: stale entry and digest mismatch.
    const oldLedger = ledgerText(committed.packet, approveAll(['tu_vi', 'thien_co']));
    let result = resultFor(evaluate({ packet: changed, ledger: oldLedger }), 'tu_vi');
    assert.equal(result.eligible, false);
    assert(result.reasons.includes(REASONS.LEDGER_ENTRY_STALE));
    // After syncing identity fields, the old approvals remain as history but no longer match.
    const synced = serialize(syncLedger(changed, oldLedger));
    result = resultFor(evaluate({ packet: changed, ledger: synced }), 'tu_vi');
    assert.deepEqual(result.reasons, GATES.map((gate) => `${gate}:${REASONS.DIGEST_MISMATCH}`));
    assert.equal(resultFor(evaluate({ packet: changed, ledger: synced }), 'thien_co').eligible, true, 'other stars keep their approvals');
    // Re-review of the new digest by all four gates releases it again.
    const ledger = JSON.parse(synced);
    for (const gate of GATES) ledger.entries.find((e) => e.starId === 'tu_vi').gates[gate].push(approval(gate, record.contentDigest, { reviewedAt: '2026-07-01T00:00:00Z' }));
    assert.deepEqual(evaluate({ packet: changed, ledger: serialize(ledger) }).eligibleStarIds, ['tu_vi', 'thien_co']);
});

test('content tampering in the packet is caught even with every gate approved', () => {
    const ledger = ledgerText(committed.packet, approveAll(['tu_vi']));
    const tamper = (edit) => { const lib = JSON.parse(committed.packet); edit(lib.records[0]); return serialize(lib); };
    const digestOnly = tamper((r) => { r.publicContent.paragraphs[0] = 'Văn bản bị sửa trực tiếp.'; });
    assert(resultFor(evaluate({ packet: digestOnly, ledger }), 'tu_vi').reasons.includes(REASONS.CONTENT_DIGEST_INVALID));
    const rehashed = tamper((r) => { r.publicContent.paragraphs[0] = 'Văn bản bị sửa trực tiếp.'; r.contentDigest = contentDigestOf(r.publicContent); });
    assert(resultFor(evaluate({ packet: rehashed, ledger }), 'tu_vi').reasons.includes(REASONS.CONTENT_DIGEST_INVALID), 'publicContent must be the derivation of the record');
    const unsafe = tamper((r) => { r.publicContent.paragraphs = []; r.contentDigest = contentDigestOf(r.publicContent); });
    assert(resultFor(evaluate({ packet: unsafe, ledger }), 'tu_vi').reasons.includes(REASONS.RECORD_MALFORMED));
});

test('fail closed: missing, malformed, duplicate-key and duplicate-entry files withhold every star', () => {
    const approved = ledgerText(committed.packet, approveAll(STAR_IDS));
    assert.equal(evaluate({ ledger: approved }).eligibleStarIds.length, 14, 'baseline: the fixture approvals are complete');
    const dupEntry = (() => { const l = JSON.parse(approved); l.entries.push(l.entries[0]); return serialize(l); })();
    const extraTop = (() => { const l = JSON.parse(approved); l.approvedAll = true; return serialize(l); })();
    const badEntry = (() => { const l = JSON.parse(approved); l.entries[3].gates.extra_gate = []; return serialize(l); })();
    const cases = [
        [{ ledger: null }, REASONS.LEDGER_MISSING],
        [{ ledger: '{' }, REASONS.LEDGER_MALFORMED],
        [{ ledger: approved.replace('"schema": "b3.star-release-ledger/1",', '"schema": "b3.star-release-ledger/1", "schema": "b3.star-release-ledger/1",') }, REASONS.LEDGER_MALFORMED],
        [{ ledger: dupEntry }, REASONS.LEDGER_DUPLICATE_ENTRY],
        [{ ledger: extraTop }, REASONS.LEDGER_MALFORMED],
        [{ ledger: badEntry }, REASONS.LEDGER_MALFORMED],
        [{ ledger: approved.replace('b3.star-release-ledger/1', 'b3.star-release-ledger/2') }, REASONS.LEDGER_MALFORMED],
        [{ ledger: approved, reviewers: null }, REASONS.REVIEWERS_MISSING],
        [{ ledger: approved, reviewers: 'not json' }, REASONS.REVIEWERS_MALFORMED],
        [{ ledger: approved, reviewers: reviewersText([...FIXTURE_REVIEWERS, FIXTURE_REVIEWERS[0]]) }, REASONS.REVIEWERS_DUPLICATE],
        [{ ledger: approved, reviewers: reviewersText([{ ...FIXTURE_REVIEWERS[0], trusted: true }]) }, REASONS.REVIEWERS_MALFORMED],
        [{ ledger: approved, reviewers: reviewersText([{ ...FIXTURE_REVIEWERS[0], roles: ['admin'] }]) }, REASONS.REVIEWERS_MALFORMED],
        [{ ledger: approved, reviewers: reviewersText([{ ...FIXTURE_REVIEWERS[0], addedAt: 'yesterday' }]) }, REASONS.REVIEWERS_MALFORMED],
        [{ ledger: approved, packet: null }, REASONS.PACKET_MISSING],
        [{ ledger: approved, packet: '[]' }, REASONS.PACKET_MALFORMED]
    ];
    for (const [texts, reason] of cases) {
        const evaluation = evaluate(texts);
        assert.deepEqual(evaluation.eligibleStarIds, [], reason);
        assert(evaluation.fileReasons.includes(reason), `${reason}: got ${evaluation.fileReasons}`);
        assert.deepEqual(deriveStarRelease({ ...committed, reviewers: reviewersText(), ...texts }).artifact.stars.filter((s) => s.publication !== 'withheld'), [], reason);
    }
    // The committed (empty) reviewer list makes every fixture approval unknown.
    const unknown = evaluateStarRelease({ packet: committed.packet, ledger: approved, reviewers: committed.reviewers });
    assert.deepEqual(unknown.eligibleStarIds, []);
    assert(resultFor(unknown, 'tu_vi').reasons.includes(`research_evidence:${REASONS.REVIEWER_UNKNOWN}`));
    // A ledger entry missing for one star withholds that star only.
    const missingOne = (() => { const l = JSON.parse(approved); l.entries = l.entries.filter((e) => e.starId !== 'cu_mon'); return serialize(l); })();
    const partial = evaluate({ ledger: missingOne });
    assert.equal(partial.eligibleStarIds.length, 13);
    assert(resultFor(partial, 'cu_mon').reasons.includes(REASONS.LEDGER_ENTRY_MISSING));
});

test('build: content only for eligible records; ledger sync never touches decisions', () => {
    const ledger = ledgerText(committed.packet, approveAll(['thai_am']));
    const { artifact } = deriveStarRelease({ packet: committed.packet, ledger, reviewers: reviewersText() });
    for (const item of artifact.stars) {
        if (item.starId === 'thai_am') {
            assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent']);
            assert.equal(item.contentDigest, contentDigestOf(item.publicContent));
            assert.deepEqual(item.publicContent, recordOf(committed.packet, 'thai_am').publicContent);
        } else {
            assert.deepEqual(item, { starId: item.starId, publication: 'withheld' });
        }
    }
    const resynced = syncLedger(committed.packet, ledger);
    assert.equal(serialize(resynced), ledger, 'sync is idempotent and keeps decisions verbatim');
    assert.deepEqual(syncLedger(committed.packet, null).entries.flatMap((e) => GATES.flatMap((gate) => e.gates[gate])), [], 'a fresh ledger has no decision');
});

test('strict JSON and timestamp helpers', () => {
    assert.throws(() => parseStrictJson('{"a":1,"a":2}'), /duplicate key/);
    assert.throws(() => parseStrictJson('{"x":{"b":1,"c":[{"d":1,"d":1}]}}'), /duplicate key/);
    assert.deepEqual(parseStrictJson('{"a":"\\"a\\":1","b":[1,{"a":2}],"c":{"a":3}}'), { a: '"a":1', b: [1, { a: 2 }], c: { a: 3 } });
    assert.throws(() => parseStrictJson(null));
    assert.equal(isIsoTimestamp('2026-06-01T00:00:00Z'), true);
    assert.equal(isIsoTimestamp('2026-06-01T00:00:00.123Z'), true);
    for (const bad of ['2026-06-01', '2026-13-01T00:00:00Z', '2026-02-29T00:00:00Z', '2026-06-01T24:00:00Z', ' 2026-06-01T00:00:00Z', 20260601]) assert.equal(isIsoTimestamp(bad), false, String(bad));
});
