// Star Knowledge V2 release gates (backend/src/knowledge/stars/starReleaseGates.js): the V1 human four-gate policy,
// kept as history. The build no longer consults it (release policy V2, aiReleasePolicy.test.mjs); these are the V1
// evaluator's own unit tests plus the V2 build's handling of the legacy ledger. Every approval below is an ISOLATED,
// IN-MEMORY TEST FIXTURE with fixture reviewer ids; nothing here writes a decision to the committed ledger, and the
// committed V1 ledger is asserted to hold no decision at all. Under policy V2 the committed artifact releases exactly
// the eleven stars with a committed AI approval (fixtures/aiReleaseFixtures.mjs RELEASED_STAR_IDS); a "nothing released"
// premise is built from the committed inputs with those approvals removed in memory (withoutApprovals), never asserted
// of the repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STAR_IDS, buildPublicContent, contentDigestOf, sha256Hex } from '../src/knowledge/stars/starContent.js';
import {
    GATES, GATE_ROLES, REASONS, evaluateGate, evaluateStarRelease, isIsoTimestamp, parseStrictJson, parseStrictJsonWithArraySlices, splitStrictJsonTopLevelArray
} from '../src/knowledge/stars/starReleaseGates.js';
import { deriveStarRelease, futureTimestamps, ledgerDrift, readInputs, serialize, syncLedger } from '../scripts/buildStarRelease.mjs';
import { RELEASED_STAR_IDS, withoutApprovals } from './fixtures/aiReleaseFixtures.mjs';

const committed = readInputs();
const AT = '2026-06-01T00:00:00Z';
const ADDED = '2026-01-01T00:00:00Z';
const FIXTURE_REVIEWERS = [
    { reviewerId: 'fixture-research', displayName: 'Fixture research reviewer', roles: ['research_evidence'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-editor', displayName: 'Fixture editor', roles: ['vietnamese_editorial'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-rights', displayName: 'Fixture rights reviewer', roles: ['rights_clearance'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-owner', displayName: 'Fixture product owner', roles: ['product_owner'], kind: 'human', addedBy: 'fixture-owner', addedAt: ADDED },
    { reviewerId: 'fixture-bot', displayName: 'Fixture AI agent', roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner'], kind: 'ai_agent', addedBy: 'fixture-owner', addedAt: ADDED }
// Each fixture reviewer has a GitHub login and was added by the bootstrap owner.
].map((r) => ({ ...r, githubLogin: r.reviewerId, addedBy: 'hptbee' }));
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

const released = (artifact) => artifact.stars.filter((s) => s.publication !== 'withheld').map((s) => s.starId);

/**
 * The legacy (V1) state of a set of inputs. The V1 human ledger is history: it is no longer synced, so it is compared
 * with the RAW frozen packet (`rawPacket`), never with the effective one, from which a revised record legitimately
 * drifts. It holds no decision, and every star is withheld under V1. Under V2 exactly `releasedV2` is released (the
 * AI ledger decides, never the V1 files), and with the AI approvals removed in memory every star is withheld.
 */
function assertLegacyState(inputs, releasedV2) {
    assert.deepEqual(JSON.parse(inputs.reviewers).reviewers, [], 'authorized-reviewers.json ships empty');
    const ledger = JSON.parse(inputs.ledger);
    assert.deepEqual(ledger.entries.map((e) => e.starId), STAR_IDS);
    for (const entry of ledger.entries) for (const gate of GATES) assert.deepEqual(entry.gates[gate], [], `${entry.starId}.${gate} holds no decision`);
    assert.doesNotMatch(inputs.ledger, /"approved"/, 'no approval anywhere in the committed ledger');
    assert.deepEqual(ledgerDrift(inputs.rawPacket, inputs.ledger), [], 'the V1 ledger matches the raw frozen packet');
    const evaluation = evaluateStarRelease({ ...inputs, packet: inputs.rawPacket });
    assert.deepEqual(evaluation.eligibleStarIds, []);
    for (const result of evaluation.records) {
        assert.equal(result.eligible, false);
        assert.deepEqual(result.reasons, GATES.map((gate) => `${gate}:${REASONS.GATE_NO_DECISION}`), result.starId);
    }
    // Over the effective packet too, V1 releases nothing.
    assert.deepEqual(evaluateStarRelease(inputs).eligibleStarIds, []);
    // The artifact (policy V2) releases exactly what the AI ledger approves; without the approvals, nothing.
    assert.deepEqual(released(deriveStarRelease(inputs).artifact), releasedV2);
    assert.deepEqual(deriveStarRelease(withoutApprovals(inputs)).artifact.stars, STAR_IDS.map((starId) => ({ starId, publication: 'withheld' })));
}

test('committed state: no reviewer, no V1 decision, legacy ledger in sync, every star withheld under V1; under V2 exactly RELEASED_STAR_IDS', () => {
    assertLegacyState(committed, RELEASED_STAR_IDS);
});

test('with a per-record revision applied, the legacy ledger is unchanged, still matches the raw packet, and every star stays withheld', async () => {
    const { effectivePacket, LIBRARIES } = await import('../scripts/buildStarRelease.mjs');
    const { fixtureRevision, revisionsFile } = await import('./fixtures/revisionFixtures.mjs');
    const MAIN = LIBRARIES.starLibraryV2;
    const tuVi = JSON.parse(committed.rawPacket).records.find((r) => r.starId === 'tu_vi');
    const revisions = { [`${MAIN.revisionsDir}/REVISIONS-1.json`]: revisionsFile([fixtureRevision(tuVi)]) };
    const effective = effectivePacket(MAIN, committed.rawPacket, revisions, committed.reports);
    assert.equal(effective.revisionProblem, null);
    const revised = { ...committed, packet: effective.packet, revisions };
    assert.notEqual(JSON.parse(revised.packet).records.find((r) => r.starId === 'tu_vi').contentDigest, tuVi.contentDigest, 'premise: the revision changed tu_vi');
    assert.equal(revised.ledger, committed.ledger, 'the V1 ledger is not touched');
    // The fixture revision file replaces every committed revision (tu_vi.r1/r2, the r1 of the other stars and the r2
    // of REVISIONS-4.json): no
    // record is at an approved digest any more, so V2 releases nothing.
    assertLegacyState(revised, []);
    // Against the effective packet the V1 ledger drifts for tu_vi only: expected, because it is history and not synced.
    assert.match(ledgerDrift(revised.packet, revised.ledger).join('\n'), /out of sync/);
    assert(resultFor(evaluateStarRelease(revised), 'tu_vi').reasons.includes(REASONS.LEDGER_ENTRY_STALE));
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
    const gate = (decisions, name = 'research_evidence', options) => { const { passed, reason } = evaluateGate(name, decisions, digest, reviewers, options); return { passed, reason }; };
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
        // V2: no V1 file releases anything. A broken packet or reviewer list (both V2 inputs) withholds every star even
        // with the committed AI approvals; a broken V1 ledger changes nothing (exactly RELEASED_STAR_IDS, by their AI
        // approvals); and over the committed inputs with those approvals removed nothing is released.
        const expected = Object.hasOwn(texts, 'packet') || Object.hasOwn(texts, 'reviewers') ? [] : RELEASED_STAR_IDS;
        assert.deepEqual(released(deriveStarRelease({ ...committed, reviewers: reviewersText(), ...texts }).artifact), expected, reason);
        assert.deepEqual(released(deriveStarRelease({ ...withoutApprovals(committed), reviewers: reviewersText(), ...texts }).artifact), [], reason);
    }
    // An empty synthetic reviewer list makes every fixture approval unknown.
    const unknown = evaluateStarRelease({ packet: committed.packet, ledger: approved, reviewers: reviewersText([]) });
    assert.deepEqual(unknown.eligibleStarIds, []);
    assert(resultFor(unknown, 'tu_vi').reasons.includes(`research_evidence:${REASONS.REVIEWER_UNKNOWN}`));
    // A ledger entry missing for one star withholds that star only.
    const missingOne = (() => { const l = JSON.parse(approved); l.entries = l.entries.filter((e) => e.starId !== 'cu_mon'); return serialize(l); })();
    const partial = evaluate({ ledger: missingOne });
    assert.equal(partial.eligibleStarIds.length, 13);
    assert(resultFor(partial, 'cu_mon').reasons.includes(REASONS.LEDGER_ENTRY_MISSING));
});

test('build (policy V2): a complete V1 approval no longer releases anything; legacy ledger sync never touches decisions', () => {
    const ledger = ledgerText(committed.packet, approveAll(['thien_luong']));
    assert.deepEqual(evaluate({ ledger }).eligibleStarIds, ['thien_luong'], 'the V1 evaluator still evaluates its own gates');
    assert.deepEqual(deriveStarRelease({ ...committed, ledger, reviewers: reviewersText() }).evaluation.eligibleStarIds, RELEASED_STAR_IDS, 'the build consults only the AI ledger: all RELEASED_STAR_IDS are by their AI approvals');
    const withoutThienLuongAi = { ...committed, aiLedger: JSON.stringify({ ...JSON.parse(committed.aiLedger), entries: JSON.parse(committed.aiLedger).entries.map((e) => (e.recordId === 'star-library-v2.thien_luong' ? { ...e, aiVerification: [] } : e)) }) };
    assert.deepEqual(deriveStarRelease({ ...withoutThienLuongAi, ledger, reviewers: reviewersText() }).evaluation.eligibleStarIds, RELEASED_STAR_IDS.filter((id) => id !== 'thien_luong'), 'with thien_luong AI approval removed in memory, a complete V1 approval still does not release thien_luong');
    // Over the committed inputs with the AI approvals removed (in memory), the complete V1 approval releases nothing.
    const { artifact, evaluation } = deriveStarRelease({ ...withoutApprovals(committed), ledger, reviewers: reviewersText() });
    assert.deepEqual(evaluation.eligibleStarIds, [], 'the build consults only the AI ledger');
    for (const item of artifact.stars) assert.deepEqual(item, { starId: item.starId, publication: 'withheld' });
    assert.equal(contentDigestOf(recordOf(committed.packet, 'thien_luong').publicContent), recordOf(committed.packet, 'thien_luong').contentDigest);
    const resynced = syncLedger(committed.packet, ledger);
    assert.equal(serialize(resynced), ledger, 'sync is idempotent and keeps decisions verbatim');
    assert.deepEqual(syncLedger(committed.packet, null).entries.flatMap((e) => GATES.flatMap((gate) => e.gates[gate])), [], 'a fresh ledger has no decision');
});

test('strict JSON and timestamp helpers', () => {
    assert.throws(() => parseStrictJson('{"a":1,"a":2}'), /duplicate key/);
    assert.throws(() => parseStrictJson('{"\\u0061":1,"a":2}'), /duplicate key/);
    assert.throws(() => parseStrictJson('{"\\u0061":1,"\\u0061":2}'), /duplicate key/);
    assert.throws(() => parseStrictJson('{"x":{"b":1,"c":[{"d":1,"d":1}]}}'), /duplicate key/);
    assert.deepEqual(parseStrictJson('{"a":"\\"a\\":1","b":[1,{"a":2}],"c":{"a":3}}'), { a: '"a":1', b: [1, { a: 2 }], c: { a: 3 } });
    assert.deepEqual(parseStrictJson('{"a":"foo\\\\","b":"bar\\\\\\"baz","c":{"a":1}}'), { a: 'foo\\', b: 'bar\\"baz', c: { a: 1 } });
    const sliced = parseStrictJsonWithArraySlices('{"meta":1,"records":[{"id":1,"s":"x\\"y"},{"id":2,"s":"ok\\\\"}]}', 'records');
    assert.deepEqual(sliced.value, { meta: 1, records: [{ id: 1, s: 'x"y' }, { id: 2, s: 'ok\\' }] });
    assert.deepEqual(sliced.slices, ['{"id":1,"s":"x\\"y"}', '{"id":2,"s":"ok\\\\"}']);
    assert.deepEqual(parseStrictJsonWithArraySlices('{"records":[]}', 'records'), { value: { records: [] }, slices: [] });
    const sp = splitStrictJsonTopLevelArray('{"schema":"s","libraryId":"l","records":[{"id":1,"t":"a\\"b\\\\"},{"id":2,"arr":[1,2]}]}', 'records');
    assert.deepEqual(JSON.parse(sp.wrapper), { schema: 's', libraryId: 'l', records: [] });
    assert.equal(sp.spans.length, 4);
    assert.equal(sp.spans.map((_, idx, a) => idx % 2 === 0 ? '{"schema":"s","libraryId":"l","records":[{"id":1,"t":"a\\"b\\\\"},{"id":2,"arr":[1,2]}]}'.slice(a[idx], a[idx + 1]) : null).filter(Boolean).join('|'), '{"id":1,"t":"a\\"b\\\\"}|{"id":2,"arr":[1,2]}');
    assert.equal(splitStrictJsonTopLevelArray('{"records":[{"a":1},]}', 'records'), null);
    assert.throws(() => parseStrictJson(splitStrictJsonTopLevelArray('{"a":1,"a":2,"records":[]}', 'records').wrapper), /duplicate key/);
    assert.throws(() => parseStrictJson(null));
    assert.equal(isIsoTimestamp('2026-06-01T00:00:00Z'), true);
    assert.equal(isIsoTimestamp('2026-06-01T00:00:00.123Z'), true);
    for (const bad of ['2026-06-01', '2026-13-01T00:00:00Z', '2026-02-29T00:00:00Z', '2026-06-01T24:00:00Z', ' 2026-06-01T00:00:00Z', 20260601]) assert.equal(isIsoTimestamp(bad), false, String(bad));
});

// ---- Security review E (HIGH-1, LOW-5) and surviving mutants (G17 G19 G21 G23 G24 G27 B03)

test('HIGH-1: one person holding every role cannot release; two distinct humans can', () => {
    const solo = [{ reviewerId: 'solo', displayName: 'Solo', githubLogin: 'solo', roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner'], kind: 'human', addedBy: 'hptbee', addedAt: ADDED }];
    const soloLedger = ledgerText(committed.packet, ({ entry, digestOf }) => { for (const gate of GATES) entry('tu_vi').gates[gate].push(approval(gate, digestOf('tu_vi'), { reviewerId: 'solo' })); });
    const result = resultFor(evaluate({ ledger: soloLedger, reviewers: reviewersText(solo) }), 'tu_vi');
    assert.equal(result.eligible, false);
    assert.deepEqual(result.reasons, [REASONS.SEPARATION_OF_DUTIES]);
    // Same person under two reviewer ids (same GitHub login, any case) is still one person.
    const twins = [{ ...solo[0], roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance'] }, { ...solo[0], reviewerId: 'solo-owner', githubLogin: 'SOLO', roles: ['product_owner'] }];
    assert.equal(resultFor(evaluate({ ledger: soloLedger, reviewers: reviewersText(twins) }), 'tu_vi').reasons.includes(REASONS.REVIEWERS_DUPLICATE), true);
    const pair = [{ ...solo[0], roles: ['research_evidence', 'vietnamese_editorial', 'rights_clearance'] }, { ...solo[0], reviewerId: 'owner2', githubLogin: 'owner2', roles: ['product_owner'] }];
    const pairLedger = ledgerText(committed.packet, ({ entry, digestOf }) => {
        for (const gate of GATES) entry('tu_vi').gates[gate].push(approval(gate, digestOf('tu_vi'), { reviewerId: gate === 'owner_publication' ? 'owner2' : 'solo' }));
    });
    assert.deepEqual(evaluate({ ledger: pairLedger, reviewers: reviewersText(pair) }).eligibleStarIds, ['tu_vi']);
});

test('HIGH-1: githubLogin is required and unique; addedBy must be the bootstrap owner or an authorized product owner', () => {
    const ledger = ledgerText(committed.packet, approveAll(['tu_vi']));
    const base = FIXTURE_REVIEWERS.filter((r) => r.reviewerId !== 'fixture-bot');
    const run = (list) => resultFor(evaluate({ ledger, reviewers: reviewersText(list) }), 'tu_vi');
    assert.equal(run(base).eligible, true);
    const { githubLogin, ...noLogin } = base[0];
    assert(run([noLogin, ...base.slice(1)]).reasons.includes(REASONS.REVIEWERS_MALFORMED));
    assert(run([{ ...base[0], githubLogin: 'bad login' }, ...base.slice(1)]).reasons.includes(REASONS.REVIEWERS_MALFORMED));
    const set = (id, extra) => base.map((r) => (r.reviewerId === id ? { ...r, ...extra } : r));
    assert(run(set('fixture-research', { addedBy: 'stranger' })).reasons.includes(`research_evidence:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`));
    assert(run(set('fixture-research', { addedBy: 'fixture-research' })).reasons.includes(`research_evidence:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`), 'self-addition');
    assert(run(set('fixture-research', { addedBy: 'fixture-editor' })).reasons.includes(`research_evidence:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`), 'added by a non-owner');
    assert.equal(run(set('fixture-research', { addedBy: 'fixture-owner', addedAt: '2026-02-01T00:00:00Z' })).eligible, true, 'added by an authorized product owner');
    assert(run(set('fixture-research', { addedBy: 'fixture-owner', addedAt: '2025-12-01T00:00:00Z' })).reasons.includes(`research_evidence:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`), 'added before the owner was');
    // An owner whose own entry is not authorized cannot authorize others (and cannot publish).
    const rogue = set('fixture-owner', { addedBy: 'stranger' }).map((r) => (r.reviewerId === 'fixture-research' ? { ...r, addedBy: 'fixture-owner', addedAt: '2026-02-01T00:00:00Z' } : r));
    const reasons = run(rogue).reasons;
    assert(reasons.includes(`owner_publication:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`) && reasons.includes(`research_evidence:${REASONS.REVIEWER_NOT_ADDED_BY_OWNER}`));
});

test('LOW-5: timestamps later than the build time are rejected; a timestamp tie is invalid', () => {
    const ledger = ledgerText(committed.packet, approveAll(['tu_vi']));
    const at = Date.parse(AT);
    assert.equal(resultFor(evaluateStarRelease({ ...committed, ledger, reviewers: reviewersText(), now: at }), 'tu_vi').eligible, true, 'a decision at the build instant is fine');
    assert(resultFor(evaluateStarRelease({ ...committed, ledger, reviewers: reviewersText(), now: at - 1 }), 'tu_vi').reasons.includes(`research_evidence:${REASONS.TIMESTAMP_IN_FUTURE}`));
    const late = FIXTURE_REVIEWERS.map((r) => (r.reviewerId === 'fixture-editor' ? { ...r, addedAt: '2027-01-01T00:00:00Z' } : r));
    assert(resultFor(evaluateStarRelease({ ...committed, ledger, reviewers: reviewersText(late), now: Date.parse('2026-12-31T00:00:00Z') }), 'tu_vi').reasons.includes(`vietnamese_editorial:${REASONS.TIMESTAMP_IN_FUTURE}`));
    assert.deepEqual(futureTimestamps({ ledger, reviewers: reviewersText(late) }, Date.parse('2026-12-31T00:00:00Z')).map((p) => p.split(':')[0]), ['reviewer fixture-editor']);
    assert.equal(futureTimestamps({ ledger, reviewers: reviewersText() }, at - 1).length, 4);
    const digest = recordOf(committed.packet, 'tu_vi').contentDigest;
    const reviewers = new Map(FIXTURE_REVIEWERS.map((r) => [r.reviewerId, r]));
    const tie = [approval('research_evidence', digest, { decision: 'rejected' }), approval('research_evidence', digest)];
    assert.equal(evaluateGate('research_evidence', tie, digest, reviewers).reason, REASONS.DECISION_ORDER_INVALID, 'an approval cannot tie a rejection');
});

test('mutants: record self-digest, entry binding, libraryId, note bound, duplicate packet star, staleness', () => {
    // G17: a fake digest that the ledger and every approval agree on still fails the record self-digest.
    const fake = 'e'.repeat(64);
    const lib = JSON.parse(committed.packet); lib.records[0].contentDigest = fake;
    const fakePacket = serialize(lib);
    const fakeLedger = (() => { const l = syncLedger(fakePacket, null); for (const gate of GATES) l.entries[0].gates[gate].push(approval(gate, fake)); return serialize(l); })();
    assert.deepEqual(resultFor(evaluate({ packet: fakePacket, ledger: fakeLedger }), 'tu_vi').reasons.slice(0, 1), [REASONS.CONTENT_DIGEST_INVALID]);
    const approved = ledgerText(committed.packet, approveAll(['tu_vi']));
    const edit = (fn) => { const l = JSON.parse(approved); fn(l); return serialize(l); };
    // G19: entry recordId bound to its starId.
    assert(evaluate({ ledger: edit((l) => { l.entries[0].recordId = 'star-library-v2.thien_co'; }) }).fileReasons.includes(REASONS.LEDGER_MALFORMED));
    // G21: ledger libraryId.
    assert(evaluate({ ledger: edit((l) => { l.libraryId = 'star-library-v1'; }) }).fileReasons.includes(REASONS.LEDGER_MALFORMED));
    // G23: note length bound (2000 passes, 2001 fails).
    const digest = recordOf(committed.packet, 'tu_vi').contentDigest;
    const reviewers = new Map(FIXTURE_REVIEWERS.map((r) => [r.reviewerId, r]));
    assert.equal(evaluateGate('research_evidence', [approval('research_evidence', digest, { note: 'n'.repeat(2000) })], digest, reviewers).passed, true);
    assert.equal(evaluateGate('research_evidence', [approval('research_evidence', digest, { note: 'n'.repeat(2001) })], digest, reviewers).reason, REASONS.DECISION_MALFORMED);
    // G24: duplicate starId in the packet.
    const dup = JSON.parse(committed.packet); dup.records.push(dup.records[0]);
    assert(evaluate({ packet: serialize(dup), ledger: approved }).fileReasons.includes(REASONS.PACKET_MALFORMED));
    // G27: sourceRevision and editorialVersion staleness, each on its own.
    assert(resultFor(evaluate({ ledger: edit((l) => { l.entries[0].sourceRevision = 'f'.repeat(64); }) }), 'tu_vi').reasons.includes(REASONS.LEDGER_ENTRY_STALE));
    assert(resultFor(evaluate({ ledger: edit((l) => { l.entries[0].editorialVersion = 'other-version'; }) }), 'tu_vi').reasons.includes(REASONS.LEDGER_ENTRY_STALE));
});

test('MEDIUM-3 / B03: legacy sync refuses bad ledgers and never drops; --check validates the kept V1 ledger; --sync-ledger leaves it untouched', async () => {
    const approved = ledgerText(committed.packet, approveAll(['tu_vi']));
    const edit = (fn) => { const l = JSON.parse(approved); fn(l); return serialize(l); };
    assert.throws(() => syncLedger(committed.packet, edit((l) => { l.entries.push(l.entries[0]); })), /duplicate ledger entry for tu_vi/);
    assert.throws(() => syncLedger(committed.packet, edit((l) => { l.entries[0].starId = 'loc_ton'; })), /fails validation/);
    assert.throws(() => syncLedger(committed.packet, edit((l) => { l.entries[0].extra = 1; })), /fails validation/);
    assert.throws(() => syncLedger(committed.packet, '{"schema":"b3.star-release-ledger/1","schema":"x"}'), /fails validation/);
    const missingOne = edit((l) => { l.entries = l.entries.filter((e) => e.starId !== 'cu_mon'); });
    assert.equal(syncLedger(committed.packet, missingOne).entries.length, 14, 'a missing entry is added, nothing dropped');
    assert.match(ledgerDrift(committed.packet, edit((l) => { l.entries.push(l.entries[0]); })).join('\n'), /duplicate entry for tu_vi/);
    assert.match(ledgerDrift(committed.packet, edit((l) => { l.entries[2].contentDigest = 'f'.repeat(64); })).join('\n'), /out of sync/);
    // The CLI --check itself, on a temporary copy of the repository files.
    const { spawnSync } = await import('node:child_process');
    const fs = await import('node:fs'); const os = await import('node:os'); const path = await import('node:path');
    const { PATHS, REPO_ROOT } = await import('../scripts/buildStarRelease.mjs');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'star-release-check-'));
    try {
        for (const rel of Object.values(PATHS)) { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.copyFileSync(path.join(REPO_ROOT, rel), path.join(tmp, rel)); }
        (await import('./fixtures/revisionFixtures.mjs')).copyReleaseDirs(tmp, [(await import('../scripts/buildStarRelease.mjs')).LIBRARIES.starLibraryV2]);
        const script = path.join(REPO_ROOT, 'backend/scripts/buildStarRelease.mjs');
        const check = () => spawnSync(process.execPath, [script, '--check'], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
        assert.equal(check().status, 0, check().stderr);
        // The V1 ledger is history: identity drift is no longer a --check failure (it is not synced any more) ...
        const ledgerFile = path.join(tmp, PATHS.ledger);
        const drifted = JSON.parse(fs.readFileSync(ledgerFile, 'utf8')); drifted.entries[1].contentDigest = 'f'.repeat(64);
        fs.writeFileSync(ledgerFile, serialize(drifted));
        assert.equal(check().status, 0, check().stderr);
        // ... but it is still validated: a duplicate entry fails --check.
        drifted.entries[1] = JSON.parse(committed.ledger).entries[1]; drifted.entries.push(drifted.entries[0]);
        fs.writeFileSync(ledgerFile, serialize(drifted));
        assert.match(check().stderr, /review-ledger\.json has a duplicate entry for tu_vi/);
        // --sync-ledger syncs the AI ledgers only and never rewrites the V1 ledger.
        const before = fs.readFileSync(ledgerFile, 'utf8');
        const synced = spawnSync(process.execPath, [script, '--sync-ledger'], { env: { ...process.env, STAR_RELEASE_ROOT: tmp }, encoding: 'utf8' });
        assert.match(synced.stderr + synced.stdout, /FAIL missing docs\/knowledge\/research\/supporting-stars-v1|synced docs\/knowledge\/releases\/star-library-v2\/ai-release-ledger\.json/);
        assert.equal(fs.readFileSync(ledgerFile, 'utf8'), before, 'the legacy ledger is untouched');
        // An AI ledger that drifts from the packet fails --check.
        const aiFile = path.join(tmp, PATHS.aiLedger);
        const ai = JSON.parse(fs.readFileSync(aiFile, 'utf8')); ai.entries[1].contentDigest = 'f'.repeat(64);
        fs.writeFileSync(ledgerFile, committed.ledger);
        fs.writeFileSync(aiFile, serialize(ai));
        assert.match(check().stderr, /ai-release-ledger\.json is out of sync with the packet/);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
