// Tests for check-star-ledger.mjs. Run from the repository root: node --test scripts/release/check-star-ledger.test.mjs
// Decisions and reviewers below are TEST FIXTURES only, in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    LEDGER_PATH, PACKET_PATH, REVIEWERS_PATH, SUPPORTING_LEDGER_PATH, SUPPORTING_PACKET_PATH, checkStarLedger, compareLedgers, compareReviewers, headFileProblems
} from './check-star-ledger.mjs';

const read = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const ledger = JSON.parse(read(LEDGER_PATH));
const text = (value) => `${JSON.stringify(value, null, 2)}\n`;
const decision = (at, extra = {}) => ({ decision: 'approved', reviewerId: 'fixture-a', reviewedAt: at, reviewedDigest: 'a'.repeat(64), ...extra });
const withDecisions = (list) => { const l = structuredClone(ledger); l.entries[0].gates.research_evidence = list; return l; };
const reviewer = (id, extra = {}) => ({ reviewerId: id, displayName: `Fixture ${id}`, githubLogin: id, roles: ['research_evidence'], kind: 'human', addedBy: 'hptbee', addedAt: '2026-01-01T00:00:00Z', ...extra });
const reviewers = (list) => text({ schema: 'b3.authorized-reviewers/1', policy: 'TEST FIXTURE ONLY', reviewers: list });

test('ledger: appending passes; removing, rewriting or inserting before an earlier decision fails', () => {
    const one = withDecisions([decision('2026-06-01T00:00:00Z')]);
    const two = withDecisions([decision('2026-06-01T00:00:00Z'), decision('2026-06-02T00:00:00Z', { decision: 'rejected' })]);
    assert.deepEqual(compareLedgers(text(one), text(two)), []);
    assert.deepEqual(compareLedgers(null, text(two)), [], 'a new ledger has nothing to preserve');
    assert.deepEqual(compareLedgers(text(one), text(one)), []);
    const synced = structuredClone(two); synced.entries[0].contentDigest = 'b'.repeat(64);
    assert.deepEqual(compareLedgers(text(two), text(synced)), [], 'identity fields may change');
    assert.match(compareLedgers(text(two), text(one)).join('\n'), /a decision was removed/);
    assert.match(compareLedgers(text(one), text(withDecisions([decision('2026-06-01T00:00:00Z', { note: 'edited' })]))).join('\n'), /rewritten/);
    assert.match(compareLedgers(text(one), text(withDecisions([decision('2026-05-01T00:00:00Z'), decision('2026-06-01T00:00:00Z')]))).join('\n'), /rewritten/);
    const reordered = { ...decision('2026-06-01T00:00:00Z') }; const swapped = { reviewerId: reordered.reviewerId, decision: reordered.decision, reviewedAt: reordered.reviewedAt, reviewedDigest: reordered.reviewedDigest };
    assert.match(compareLedgers(text(one), text(withDecisions([swapped]))).join('\n'), /rewritten/, 'key order is part of the record');
    const dropped = structuredClone(one); dropped.entries.shift();
    assert.match(compareLedgers(text(one), text(dropped)).join('\n'), /entry tu_vi removed/);
    assert.match(compareLedgers(text(one), null).join('\n'), /removed/);
    assert.match(compareLedgers(text(one), '{').join('\n'), /not valid JSON/);
});

test('reviewers: adding or appending roles passes; removing or rewriting fails', () => {
    const base = reviewers([reviewer('fixture-a')]);
    assert.deepEqual(compareReviewers(base, reviewers([reviewer('fixture-a'), reviewer('fixture-b')])), []);
    assert.deepEqual(compareReviewers(base, reviewers([reviewer('fixture-a', { roles: ['research_evidence', 'rights_clearance'] })])), []);
    assert.deepEqual(compareReviewers(null, base), []);
    assert.match(compareReviewers(base, reviewers([])).join('\n'), /removed \(removal is not supported\)/);
    assert.match(compareReviewers(base, reviewers([reviewer('fixture-a', { kind: 'ai_agent' })])).join('\n'), /kind rewritten/);
    assert.match(compareReviewers(base, reviewers([reviewer('fixture-a', { githubLogin: 'someone-else' })])).join('\n'), /githubLogin rewritten/);
    assert.match(compareReviewers(base, reviewers([reviewer('fixture-a', { addedAt: '2025-01-01T00:00:00Z' })])).join('\n'), /addedAt rewritten/);
    assert.match(compareReviewers(base, reviewers([reviewer('fixture-a', { roles: ['rights_clearance'] })])).join('\n'), /roles may only be appended/);
    assert.match(compareReviewers(base, null).join('\n'), /removed/);
});

test('head files must pass the evaluator file validation', () => {
    const packet = read(PACKET_PATH);
    assert.deepEqual(headFileProblems({ packet, ledger: read(LEDGER_PATH), reviewers: read(REVIEWERS_PATH) }), []);
    const dup = structuredClone(ledger); dup.entries.push(dup.entries[0]);
    assert.match(headFileProblems({ packet, ledger: text(dup), reviewers: read(REVIEWERS_PATH) }).join('\n'), /LEDGER_DUPLICATE_ENTRY \(tu_vi\)/);
    assert.match(headFileProblems({ packet, ledger: read(LEDGER_PATH), reviewers: reviewers([reviewer('fixture-a', { githubLogin: undefined })]) }).join('\n'), /REVIEWERS_MALFORMED/);
    assert.match(headFileProblems({ packet, ledger: read(LEDGER_PATH), reviewers: reviewers([reviewer('fixture-a'), reviewer('fixture-b', { githubLogin: 'FIXTURE-A' })]) }).join('\n'), /REVIEWERS_DUPLICATE/);
});

test('base anchoring: the base comes from the git range; CI without a base fails closed', () => {
    const base = 'c'.repeat(40);
    const files = { [LEDGER_PATH]: text(withDecisions([decision('2026-06-01T00:00:00Z')])), [REVIEWERS_PATH]: reviewers([reviewer('fixture-a')]) };
    const git = { diffNames: () => [], untracked: () => [], show: (sha, p) => (sha === base && files[p] ? Buffer.from(files[p]) : null), mergeBase: () => base };
    const headFiles = { [PACKET_PATH]: read(PACKET_PATH), [LEDGER_PATH]: text(withDecisions([])), [REVIEWERS_PATH]: reviewers([reviewer('fixture-a')]) };
    const result = checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => headFiles[p] ?? null });
    assert.equal(result.base, base);
    assert.match(result.problems.join('\n'), /a decision was removed/);
    const ok = checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => ({ ...headFiles, [LEDGER_PATH]: files[LEDGER_PATH] })[p] ?? null });
    assert.deepEqual(ok.problems, []);
    const noBase = { ...git, mergeBase: () => { throw new Error('no origin/main'); } };
    assert.throws(() => checkStarLedger({ env: { CI: 'true', GITHUB_EVENT_NAME: 'workflow_dispatch' }, git: noBase, read: () => null }), /fails closed/);
    assert.equal(checkStarLedger({ env: { STAR_LEDGER_LOCAL_UNTRUSTED: '1' }, git: noBase, read: (p) => headFiles[p] ?? null }).base, null);
});

test('supporting ledger (Supporting Star Knowledge V1): same append-only rules, its own path, its own validation', () => {
    const entry = (starId, list = []) => ({ recordId: `supporting-stars-v1.${starId}`, starId, contentDigest: 'a'.repeat(64), sourceRevision: 'b'.repeat(64), editorialVersion: 'fixture-1',
        gates: { research_evidence: list, vietnamese_editorial: [], rights_clearance: [], owner_publication: [] } });
    const supporting = (entries) => text({ schema: 'b3.star-release-ledger/1', libraryId: 'supporting-stars-v1', policy: 'TEST FIXTURE ONLY', entries });
    const one = supporting([entry('loc_ton', [decision('2026-06-01T00:00:00Z')])]);
    const two = supporting([entry('loc_ton', [decision('2026-06-01T00:00:00Z'), decision('2026-06-02T00:00:00Z')])]);
    assert.deepEqual(compareLedgers(one, two, SUPPORTING_LEDGER_PATH), []);
    assert.deepEqual(compareLedgers(null, one, SUPPORTING_LEDGER_PATH), [], 'a new ledger has nothing to preserve');
    const removed = compareLedgers(two, one, SUPPORTING_LEDGER_PATH).join('\n');
    assert.match(removed, /supporting-stars-v1\/review-ledger\.json: loc_ton\.research_evidence: a decision was removed/);
    assert.doesNotMatch(removed, /star-library-v2/);
    assert.match(compareLedgers(one, supporting([]), SUPPORTING_LEDGER_PATH).join('\n'), /entry loc_ton removed/);
    assert.match(compareLedgers(one, null, SUPPORTING_LEDGER_PATH).join('\n'), /supporting-stars-v1\/review-ledger\.json: removed/);
    // Head validation uses the supporting profile: a V2 ledger shape or a main-star entry is malformed there.
    const packet = read(PACKET_PATH);
    assert.deepEqual(headFileProblems({ packet, ledger: read(LEDGER_PATH), reviewers: read(REVIEWERS_PATH), supportingLedger: one }), []);
    assert.match(headFileProblems({ packet, ledger: read(LEDGER_PATH), reviewers: read(REVIEWERS_PATH), supportingLedger: read(LEDGER_PATH) }).join('\n'), /supporting-stars-v1\/review-ledger\.json: LEDGER_MALFORMED/);
    assert.match(headFileProblems({ packet, ledger: read(LEDGER_PATH), reviewers: read(REVIEWERS_PATH), supportingLedger: supporting([entry('loc_ton'), entry('loc_ton')]) }).join('\n'), /LEDGER_DUPLICATE_ENTRY \(loc_ton\)/);
    // Base-anchored: removing a supporting decision fails even when the V2 ledger is untouched.
    const base = 'd'.repeat(40);
    const files = { [LEDGER_PATH]: read(LEDGER_PATH), [REVIEWERS_PATH]: read(REVIEWERS_PATH), [SUPPORTING_LEDGER_PATH]: two };
    const git = { diffNames: () => [], untracked: () => [], show: (sha, p) => (sha === base && files[p] ? Buffer.from(files[p]) : null), mergeBase: () => base };
    const head = { ...files, [PACKET_PATH]: packet, [SUPPORTING_LEDGER_PATH]: one };
    assert.match(checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => head[p] ?? null }).problems.join('\n'), /supporting-stars-v1\/review-ledger\.json: loc_ton\.research_evidence: a decision was removed/);
    assert.deepEqual(checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => ({ ...head, [SUPPORTING_LEDGER_PATH]: two })[p] ?? null }).problems, []);
    assert.equal(SUPPORTING_PACKET_PATH, 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
});

test('the committed governance files pass against the real merge-base', () => {
    const { problems } = checkStarLedger({ env: { STAR_LEDGER_LOCAL_UNTRUSTED: '1' } });
    assert.deepEqual(problems, []);
});
