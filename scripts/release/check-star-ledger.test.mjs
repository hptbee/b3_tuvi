// Tests for check-star-ledger.mjs. Run from the repository root: node --test scripts/release/check-star-ledger.test.mjs
// Decisions and reviewers below are TEST FIXTURES only, in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    AI_LEDGER_PATH, AI_LIBRARIES, AI_REVIEWERS_PATH, CONTEXTUAL_AI_LEDGER_PATH, LEDGER_PATH, PACKET_PATH, REVIEWERS_PATH, SUPPORTING_AI_LEDGER_PATH, SUPPORTING_LEDGER_PATH, SUPPORTING_PACKET_PATH,
    checkStarLedger, compareAiLedgers, compareAiReviewers, compareLedgers, compareReports, compareReviewers, headFileProblems, headRegistries, listReportFiles
} from './check-star-ledger.mjs';
import { LIBRARIES } from '../../backend/scripts/buildStarRelease.mjs';
import { applyRecordRevisions } from '../../backend/src/knowledge/stars/recordRevisions.js';
import { REVISIONS_DIR, fixtureRevision, revisionsFile } from '../../backend/test/fixtures/revisionFixtures.mjs';
import { CONTEXTUAL_LIBRARY } from '../../backend/scripts/buildContextualRelease.mjs';
import { DELEGATED_AT, DELEGATED_PROFILE, DELEGATED_REVIEW_AT, FIXTURE_OWNER, FIXTURE_PROFILE, withRegistration, aiFixtureTexts, aiReviewersText, fixtureReview, humanReviewersText } from '../../backend/test/fixtures/aiReleaseFixtures.mjs';
import { packetText as supportingPacketText } from '../../backend/test/fixtures/supportingStarFixtures.mjs';

import {makeGit} from '../research/validate-research.mjs';
import {V3_LIBRARY, V3_PATHS, readV3Inputs} from '../../backend/scripts/buildV3Release.mjs';
import {serialize, syncAiLedger} from '../../backend/scripts/buildStarRelease.mjs';
import {EDITORIAL_FIELDS, digestOf} from '../../backend/src/knowledge/v3Release/v3Content.js';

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
    const git = { diffNames: () => [], untracked: () => [], show: (sha, p) => (sha === base && files[p] ? Buffer.from(files[p]) : null), mergeBase: () => base, lsTree: () => [] };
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
    const git = { diffNames: () => [], untracked: () => [], show: (sha, p) => (sha === base && files[p] ? Buffer.from(files[p]) : null), mergeBase: () => base, lsTree: () => [] };
    const head = { ...files, [PACKET_PATH]: packet, [SUPPORTING_LEDGER_PATH]: one };
    assert.match(checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => head[p] ?? null }).problems.join('\n'), /supporting-stars-v1\/review-ledger\.json: loc_ton\.research_evidence: a decision was removed/);
    assert.deepEqual(checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => ({ ...head, [SUPPORTING_LEDGER_PATH]: two })[p] ?? null }).problems, []);
    assert.equal(SUPPORTING_PACKET_PATH, 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
});

// ---- Release policy V2 (docs/tuvi/RELEASE_GOVERNANCE_V2.md section 7). AI profiles, decisions, reports and owner
// records below are SYNTHETIC TEST FIXTURES (backend/test/fixtures/aiReleaseFixtures.mjs), in memory only.
const SUP = LIBRARIES.supportingStarsV1;
const SPACKET = supportingPacketText();
const SUP_AI = 'docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json';
// `base` holds the registries at base (default: the same as head, i.e. the profile and owner were registered earlier).
const ctxFor = (texts, base = texts) => {
    const evaluation = SUP.evaluator.evaluate(texts);
    return { libraryId: SUP.libraryId, records: new Map(evaluation.records.map((r) => [r.starId, r.contentDigest])), registries: headRegistries(texts), baseRegistries: headRegistries(base), reports: texts.reports };
};
const editLedger = (ledgerText, fn) => { const l = JSON.parse(ledgerText); fn(l, (starId) => l.entries.find((e) => e.starId === starId)); return text(l); };

test('AI ledger: valid appended decisions pass; removing or rewriting a decision or an entry fails', () => {
    const empty = aiFixtureTexts(SUP, SPACKET);
    const one = aiFixtureTexts(SUP, SPACKET, { approve: ['da_la'] });
    assert.equal(SUP_AI, SUPPORTING_AI_LEDGER_PATH);
    assert.deepEqual(compareAiLedgers(empty.aiLedger, one.aiLedger, SUP_AI, ctxFor(one)), []);
    assert.deepEqual(compareAiLedgers(null, one.aiLedger, SUP_AI, ctxFor(one)), [], 'a new ledger: appended decisions are still validated, and these are valid');
    assert.deepEqual(compareAiLedgers(one.aiLedger, one.aiLedger, SUP_AI, ctxFor(one)), []);
    assert.match(compareAiLedgers(one.aiLedger, empty.aiLedger, SUP_AI, ctxFor(empty)).join('\n'), /da_la\.aiVerification: a decision was removed/);
    assert.match(compareAiLedgers(one.aiLedger, editLedger(one.aiLedger, (l, e) => { e('da_la').aiVerification[0].note = 'edited'; }), SUP_AI, ctxFor(one)).join('\n'), /aiVerification\[0\]: an earlier decision was rewritten/);
    const reordered = editLedger(one.aiLedger, (l, e) => { const [d] = e('da_la').aiVerification; e('da_la').aiVerification[0] = Object.fromEntries(Object.entries(d).reverse()); });
    assert.match(compareAiLedgers(one.aiLedger, reordered, SUP_AI, ctxFor(one)).join('\n'), /rewritten/, 'key order is part of the record');
    assert.match(compareAiLedgers(one.aiLedger, editLedger(one.aiLedger, (l) => { l.entries = l.entries.filter((x) => x.starId !== 'da_la'); }), SUP_AI, ctxFor(one)).join('\n'), /entry da_la removed/);
    assert.match(compareAiLedgers(one.aiLedger, null, SUP_AI).join('\n'), /removed \(the AI ledger is append-only\)/);
    assert.match(compareAiLedgers(one.aiLedger, '{', SUP_AI).join('\n'), /not valid JSON/);
    const synced = editLedger(one.aiLedger, (l, e) => { e('loc_ton').editorialVersion = 'other'; });
    assert.deepEqual(compareAiLedgers(one.aiLedger, synced, SUP_AI, ctxFor(one)), [], 'identity fields may change (--sync-ledger)');
    // An appended decision must be valid against the head files, including a rejection.
    const refused = (texts, base = empty, registriesAtBase = one) => compareAiLedgers(base.aiLedger, texts.aiLedger, SUP_AI, ctxFor(texts, registriesAtBase)).join('\n');
    assert.match(refused({ ...one, aiReviewers: aiReviewersText([]) }), /da_la\.aiVerification\[0\]: appended decision refused \(AI_PROFILE_UNKNOWN\)/);
    assert.match(refused({ ...one, aiReviewers: aiReviewersText([withRegistration(FIXTURE_PROFILE, { addedBy: 'stranger' })]) }), /AI_PROFILE_NOT_AUTHORIZED/);
    // HIGH-1: the profile must already be registered and owner-authorized AT BASE.
    const notAtBase = /da_la\.aiVerification\[0\]: appended decision refused \(profile fixture-ai-reviewer is not a registered, owner-authorized AI profile at base/;
    assert.match(refused(one, empty, { ...one, aiReviewers: aiReviewersText([]) }), notAtBase, 'profile added in the same change');
    assert.match(refused(one, empty, { ...one, aiReviewers: aiReviewersText([withRegistration(FIXTURE_PROFILE, { addedBy: 'stranger' })]) }), notAtBase, 'profile not owner-authorized at base');
    assert.match(compareAiLedgers(empty.aiLedger, one.aiLedger, SUP_AI, { ...ctxFor(one), baseRegistries: undefined }).join('\n'), notAtBase, 'no trusted base registries: nothing is accepted');
    // Provenance evidence is required for an approval.
    assert.match(refused(aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la', { edit: (r) => { delete r.provenanceEvidence; } }); } })), /AI_PROVENANCE_EVIDENCE_MISSING/);
    assert.match(refused(aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la', { edit: (r) => { r.provenanceEvidence = '  '; } }); } })), /AI_PROVENANCE_EVIDENCE_MISSING/);
    assert.match(refused({ ...one, reports: {} }), /AI_REPORT_MISSING/);
    const tampered = { ...one, reports: Object.fromEntries(Object.entries(one.reports).map(([p, t]) => [p, t.replace('TEST FIXTURE', 'EDITED')])) };
    assert.match(refused(tampered), /AI_REPORT_HASH_MISMATCH/);
    assert.match(refused(aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la', { digest: 'f'.repeat(64) }); } })), /AI_DIGEST_MISMATCH/);
    assert.match(refused(aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la', { edit: (r) => { r.dimensions.source_fidelity.findings.push({ severity: 'HIGH', text: 'x' }); } }); } })), /AI_REPORT_INCONSISTENT/);
    assert.match(refused(aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la', { edit: (r) => { r.dimensions.source_fidelity = { verdict: 'FAIL', findings: [] }; } }); } })), /AI_DIMENSION_FAILED/, 'an approval with a failed dimension');
    const rejection = aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la', { decision: 'rejected', edit: (r) => { r.dimensions.polarity_preservation = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'Softened.' }] }; } }); } });
    assert.deepEqual(compareAiLedgers(empty.aiLedger, rejection.aiLedger, SUP_AI, ctxFor(rejection)), [], 'a valid rejection may be appended');
    // A per-record revision changed the digest in the same change: the rejection of its base digest is accepted only
    // when that digest is in the verified revision chain (`superseded`); an approval binds only the effective digest.
    const daLa = JSON.parse(SPACKET).records.find((r) => r.starId === 'da_la').contentDigest;
    const revised = (texts) => ({ ...ctxFor(texts), records: new Map([...ctxFor(texts).records, ['da_la', 'e'.repeat(64)]]) });
    assert.match(compareAiLedgers(empty.aiLedger, rejection.aiLedger, SUP_AI, revised(rejection)).join('\n'), /da_la\.aiVerification\[0\]: appended decision refused \(AI_DIGEST_MISMATCH\)/);
    assert.deepEqual(compareAiLedgers(empty.aiLedger, rejection.aiLedger, SUP_AI, { ...revised(rejection), superseded: new Map([['da_la', new Set([daLa])]]) }), [], 'the rejection that motivated the revision');
    assert.match(compareAiLedgers(empty.aiLedger, rejection.aiLedger, SUP_AI, { ...revised(rejection), superseded: new Map([['loc_ton', new Set([daLa])]]) }).join('\n'), /AI_DIGEST_MISMATCH/, 'another record\'s chain does not count');
    assert.match(compareAiLedgers(empty.aiLedger, one.aiLedger, SUP_AI, { ...revised(one), superseded: new Map([['da_la', new Set([daLa])]]) }).join('\n'), /da_la\.aiVerification\[0\]: appended decision refused \(AI_DIGEST_MISMATCH\)/, 'an approval of a superseded digest is refused');
    // Post-release correction lineage: the recorded approval of the verified base digest (QA finding) is history, not a mismatch.
    const pr = (starId, digest) => ({ ...revised(one), postReleaseApproved: new Map([[starId, new Set([digest])]]) });
    assert.deepEqual(compareAiLedgers(empty.aiLedger, one.aiLedger, SUP_AI, pr('da_la', daLa)), [], 'approval of a post-release-correction base');
    assert.match(compareAiLedgers(empty.aiLedger, one.aiLedger, SUP_AI, pr('loc_ton', daLa)).join('\n'), /da_la\.aiVerification\[0\]: appended decision refused \(AI_DIGEST_MISMATCH\)/, "another record's correction does not count");
    assert.match(compareAiLedgers(empty.aiLedger, one.aiLedger, SUP_AI, pr('da_la', 'd'.repeat(64))).join('\n'), /AI_DIGEST_MISMATCH/, 'a different corrected base does not count');
    const wrongDigest = aiFixtureTexts(SUP, SPACKET, { approve: ['da_la'], edit: ({ review }) => { review('da_la', { digest: 'f'.repeat(64) }); } });
    assert.match(compareAiLedgers(empty.aiLedger, wrongDigest.aiLedger, SUP_AI, { ...pr('da_la', daLa), records: revised(wrongDigest).records }).join('\n'), /AI_DIGEST_MISMATCH/, 'a real digest mismatch is still detected');
    // Appended after an existing decision: it must be later.
    const second = aiFixtureTexts(SUP, SPACKET, { edit: ({ review }) => { review('da_la'); review('da_la', { reviewedAt: '2026-05-01T00:00:00Z', digest: JSON.parse(SPACKET).records.find((r) => r.starId === 'da_la').contentDigest }); } });
    assert.match(compareAiLedgers(editLedger(second.aiLedger, (l, e) => { e('da_la').aiVerification.pop(); }), second.aiLedger, SUP_AI, ctxFor(second)).join('\n'), /aiVerification\[1\]: appended decision refused \(AI_DECISION_ORDER_INVALID\)/);
});

test('AI ledger statuses: a change needs an authorized human product-owner record; an AI profile id never counts', () => {
    const humans = [FIXTURE_OWNER];
    const base = aiFixtureTexts(SUP, SPACKET, { humans });
    const record = (extra = {}) => ({ status: 'AUTHENTICATED', basis: 'TEST FIXTURE basis', recordedBy: 'fixture-owner', recordedAt: '2026-06-02T00:00:00Z', ...extra });
    const change = (key, status, texts = base) => {
        const head = { ...texts, aiLedger: editLedger(texts.aiLedger, (l, e) => { e('loc_ton')[key] = status; }) };
        return compareAiLedgers(texts.aiLedger, head.aiLedger, SUP_AI, ctxFor(head)).join('\n');
    };
    assert.equal(change('sourceAuthentication', record()), '');
    assert.equal(change('sourceAuthentication', record({ recordedBy: 'hptbee' })), '', 'the bootstrap owner');
    assert.equal(change('rights', record({ status: 'CLEARED' })), '');
    assert.equal(change('rights', record({ status: 'NOT_REQUIRED' })), '');
    for (const [label, status] of [
        ['an AI profile', record({ recordedBy: FIXTURE_PROFILE.profileId })],
        ['an unknown login', record({ recordedBy: 'someone-else' })],
        ['no basis', record({ basis: undefined })],
        ['no recordedBy', record({ recordedBy: undefined })],
        ['a future time', record({ recordedAt: '2999-01-01T00:00:00Z' })]
    ]) {
        assert.match(change('sourceAuthentication', JSON.parse(JSON.stringify(status))), /loc_ton\.sourceAuthentication: changed without an authorized human product-owner record/, label);
        assert.match(change('rights', JSON.parse(JSON.stringify({ ...status, status: 'CLEARED' }))), /loc_ton\.rights: changed without an authorized human product-owner record/, label);
    }
    // From a recorded status: a bare revert is unrecorded; a new record must be later.
    const recorded = { ...base, aiLedger: editLedger(base.aiLedger, (l, e) => { e('loc_ton').rights = record({ status: 'CLEARED' }); }) };
    assert.match(change('rights', { status: 'UNRESOLVED' }, recorded), /changed without an authorized human product-owner record/);
    assert.equal(change('rights', record({ status: 'UNRESOLVED', basis: 'TEST FIXTURE: clearance withdrawn', recordedAt: '2026-06-03T00:00:00Z' }), recorded), '');
    assert.match(change('rights', record({ status: 'NOT_REQUIRED', recordedAt: '2026-06-01T00:00:00Z' }), recorded), /must be later than the one it replaces/);
    // Head validation reports an unauthorized status on a new entry too.
    const head = { ...base, aiLedger: editLedger(base.aiLedger, (l, e) => { e('loc_ton').sourceAuthentication = record({ recordedBy: FIXTURE_PROFILE.profileId }); }) };
    assert.match(headFileProblems({ supportingPacket: SPACKET, supportingAiLedger: head.aiLedger, aiReviewers: head.aiReviewers, reviewers: head.reviewers, reports: head.reports }).join('\n'), /loc_ton: STATUS_UNAUTHORIZED/);
});

test('ai-reviewers.json is add-only; review reports are immutable', () => {
    const base = aiReviewersText([FIXTURE_PROFILE]);
    const second = { ...FIXTURE_PROFILE, profileId: 'fixture-ai-reviewer-2', model: 'fixture-model-2' };
    assert.deepEqual(compareAiReviewers(base, aiReviewersText([FIXTURE_PROFILE, second])), []);
    assert.deepEqual(compareAiReviewers(null, base), []);
    assert.deepEqual(compareAiReviewers(base, base), []);
    assert.match(compareAiReviewers(base, aiReviewersText([])).join('\n'), /profile fixture-ai-reviewer removed \(profiles are add-only\)/);
    for (const [key, value] of [['model', 'fixture-model-9'], ['kind', 'human'], ['tier', 'escalation'], ['registration', { ...FIXTURE_PROFILE.registration, addedBy: 'someone' }],
        ['registration', { ...FIXTURE_PROFILE.registration, registeredAt: '2025-01-01T00:00:00Z' }], ['rubricVersion', 'x'], ['roles', ['ai_editorial_verification', 'extra']], ['provider', 'other']]) {
        assert.match(compareAiReviewers(base, aiReviewersText([{ ...FIXTURE_PROFILE, [key]: value }])).join('\n'), new RegExp(`${key} rewritten`), key);
    }
    assert.match(compareAiReviewers(base, null).join('\n'), /removed/);
    assert.match(compareAiReviewers(base, base.replace('b3.ai-reviewers/2', 'b3.ai-reviewers/3')).join('\n'), /schema changed/);
    // Revision 3 migration: /1 -> /2 passes only from an empty base registry.
    const legacy = (profiles) => text({ schema: 'b3.ai-reviewers/1', policy: 'TEST FIXTURE ONLY', profiles });
    assert.deepEqual(compareAiReviewers(legacy([]), aiReviewersText([])), [], '/1 empty -> /2 empty');
    assert.deepEqual(compareAiReviewers(legacy([]), aiReviewersText([FIXTURE_PROFILE])), [], '/1 empty -> /2 with a new profile (its registration is validated separately)');
    const oldProfile = { profileId: 'fixture-ai-reviewer', kind: 'ai', provider: 'fixture-provider', model: 'fixture-model-1', rubricVersion: 'b3-ai-editorial-rubric/1', roles: ['ai_editorial_verification'], addedBy: 'hptbee', addedAt: '2026-01-01T00:00:00Z' };
    assert.match(compareAiReviewers(legacy([oldProfile]), aiReviewersText([FIXTURE_PROFILE])).join('\n'), /migration is allowed only from an empty registry/, '/1 with profiles -> /2');
    assert.match(compareAiReviewers(aiReviewersText([]), legacy([])).join('\n'), /schema changed/, 'no migration backwards');
    const { path: p, text: t } = fixtureReview(SUP.libraryId, 'da_la', 'a'.repeat(64));
    assert.deepEqual(compareReports({ [p]: t }, { [p]: t, other: 'x' }), []);
    assert.deepEqual(compareReports({ [p]: t }, { [p]: t.replace(/\n/g, '\r\n') }), [], 'CRLF checkout');
    assert.match(compareReports({ [p]: t }, { [p]: t.replace('TEST FIXTURE', 'EDITED') }).join('\n'), /modified \(AI review reports are immutable\)/);
    assert.match(compareReports({ [p]: t }, {}).join('\n'), /removed \(AI review reports are immutable\)/);
    assert.match(compareReports({ [p]: t }, { [p]: null }).join('\n'), /removed/);
});

test('head validation through the V2 evaluator: file reasons fail the check', () => {
    const v2 = aiFixtureTexts(SUP, SPACKET, { approve: ['da_la'] });
    const args = (extra = {}) => ({ supportingPacket: SPACKET, supportingAiLedger: v2.aiLedger, aiReviewers: v2.aiReviewers, reviewers: v2.reviewers, reports: v2.reports, ...extra });
    assert.deepEqual(headFileProblems(args()), []);
    assert.match(headFileProblems(args({ supportingAiLedger: editLedger(v2.aiLedger, (l) => { l.entries.push(l.entries[0]); }) })).join('\n'), /ai-release-ledger\.json: AI_LEDGER_DUPLICATE_ENTRY/);
    assert.match(headFileProblems(args({ supportingAiLedger: editLedger(v2.aiLedger, (l) => { l.entries[0].extra = 1; }) })).join('\n'), /AI_LEDGER_MALFORMED/);
    assert.match(headFileProblems(args({ aiReviewers: aiReviewersText([FIXTURE_PROFILE, FIXTURE_PROFILE]) })).join('\n'), new RegExp(`${AI_REVIEWERS_PATH.replace(/[./]/g, '\\$&')}: AI_REVIEWERS_DUPLICATE`));
    assert.match(headFileProblems(args({ aiReviewers: aiReviewersText([{ ...FIXTURE_PROFILE, profileId: 'hptbee' }]) })).join('\n'), /AI_REVIEWERS_MALFORMED/);
    assert.match(headFileProblems(args({ reviewers: humanReviewersText([FIXTURE_OWNER, FIXTURE_OWNER]) })).join('\n'), /REVIEWERS_DUPLICATE/);
    assert.match(headFileProblems(args({ supportingPacket: null })).join('\n'), /PACKET_MISSING/);
    // The committed files are valid.
    assert.deepEqual(headFileProblems({ packet: read(PACKET_PATH), supportingPacket: read(SUPPORTING_PACKET_PATH), aiLedger: read(AI_LEDGER_PATH), supportingAiLedger: read(SUPPORTING_AI_LEDGER_PATH), aiReviewers: read(AI_REVIEWERS_PATH), reviewers: read(REVIEWERS_PATH), ledger: read(LEDGER_PATH), supportingLedger: read(SUPPORTING_LEDGER_PATH) }), []);
});

test('base anchoring (V2): removing or editing a committed report, decision or profile fails; appending a valid review passes', () => {
    const MAIN = LIBRARIES.starLibraryV2;
    const packet = read(PACKET_PATH);
    const before = aiFixtureTexts(MAIN, packet, { approve: ['tu_vi'] });
    const after = aiFixtureTexts(MAIN, packet, { approve: ['tu_vi'], edit: ({ review }) => { review('thien_co'); } });
    const [reportPath] = Object.keys(before.reports);
    const base = 'e'.repeat(40);
    const baseFiles = { [AI_LEDGER_PATH]: before.aiLedger, [AI_REVIEWERS_PATH]: before.aiReviewers, [REVIEWERS_PATH]: before.reviewers, [reportPath]: before.reports[reportPath] };
    const git = { diffNames: () => [], untracked: () => [], mergeBase: () => base, show: (sha, p) => (sha === base && baseFiles[p] ? Buffer.from(baseFiles[p]) : null),
        lsTree: (sha, [prefix]) => Object.keys(baseFiles).filter((p) => p.startsWith(prefix)) };
    const run = (headFiles) => checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => headFiles[p] ?? null,
        list: (dir) => Object.keys(headFiles).filter((p) => p.startsWith(`${dir}/`)) }).problems.join('\n');
    const headOf = (texts) => ({ [PACKET_PATH]: packet, [AI_LEDGER_PATH]: texts.aiLedger, [AI_REVIEWERS_PATH]: texts.aiReviewers, [REVIEWERS_PATH]: texts.reviewers, ...texts.reports });
    assert.equal(run(headOf(before)), '', 'unchanged');
    assert.equal(run(headOf(after)), '', 'one valid review appended (report plus decision)');
    const { [reportPath]: _dropped, ...withoutReport } = headOf(before);
    assert.match(run(withoutReport), new RegExp(`${reportPath.replace(/[./]/g, '\\$&')}: removed \\(AI review reports are immutable\\)`));
    assert.match(run({ ...headOf(before), [reportPath]: before.reports[reportPath].replace('TEST FIXTURE', 'EDITED') }), /modified \(AI review reports are immutable\)/);
    assert.match(run({ ...headOf(before), [AI_LEDGER_PATH]: editLedger(before.aiLedger, (l, e) => { e('tu_vi').aiVerification = []; }) }), /tu_vi\.aiVerification: a decision was removed/);
    assert.match(run({ ...headOf(before), [AI_REVIEWERS_PATH]: aiReviewersText([]) }), /profile fixture-ai-reviewer removed/);
    // A decision appended without its report, or by a profile added in the same change by a stranger, is refused.
    const { [Object.keys(after.reports).find((p) => p.includes('thien_co'))]: _missing, ...noNewReport } = headOf(after);
    assert.match(run(noNewReport), /thien_co\.aiVerification\[0\]: appended decision refused \(AI_REPORT_MISSING\)/);
    const rogue = aiFixtureTexts(MAIN, packet, { approve: ['tu_vi'], profiles: [FIXTURE_PROFILE, withRegistration(FIXTURE_PROFILE, { addedBy: 'stranger' }, { profileId: 'fixture-rogue' })],
        edit: ({ review }) => { review('thien_co', { profile: { ...FIXTURE_PROFILE, profileId: 'fixture-rogue' } }); } });
    assert.match(run(headOf(rogue)), /thien_co\.aiVerification\[0\]: appended decision refused \(profile fixture-rogue is not a registered, owner-authorized AI profile at base/);
    // Orphan report: a committed report that no decision references.
    const orphan = fixtureReview('star-library-v2', 'cu_mon', 'c'.repeat(64));
    assert.match(run({ ...headOf(before), [orphan.path]: orphan.text }), /cu_mon-cccccccccccc\.json: not referenced by any AI decision \(orphan report\)/);
    // A symlinked ai-reviews/ directory (the lister reports null) is refused.
    const symlinked = checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => headOf(before)[p] ?? null, list: (dir) => (dir.includes('star-library-v2') ? null : []) });
    assert.match(symlinked.problems.join('\n'), /star-library-v2\/ai-reviews: a symlinked review directory is refused/);
    // Without lsTree the base reports cannot be listed: fail closed.
    const { lsTree, ...noTree } = git;
    assert.throws(() => checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git: noTree, read: () => null }), /lsTree unavailable/);
});

test('listReportFiles: regular report files only; a symlinked ai-reviews/ directory (or parent) is refused', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-list-reports-'));
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-list-outside-'));
    const cwd = process.cwd();
    t.after(() => { process.chdir(cwd); fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(outside, { recursive: true, force: true }); });
    process.chdir(tmp);
    fs.mkdirSync('lib/ai-reviews', { recursive: true });
    fs.writeFileSync('lib/ai-reviews/a.json', '{}');
    fs.writeFileSync('lib/ai-reviews/notes.txt', 'x');
    assert.deepEqual(listReportFiles('lib/ai-reviews'), ['lib/ai-reviews/a.json']);
    assert.deepEqual(listReportFiles('lib/missing'), []);
    fs.writeFileSync(path.join(outside, 'b.json'), '{}');
    fs.symlinkSync(outside, 'linked', process.platform === 'win32' ? 'junction' : 'dir');
    assert.equal(listReportFiles('linked'), null);
    fs.mkdirSync('parent');
    fs.symlinkSync(outside, 'parent/ai-reviews', process.platform === 'win32' ? 'junction' : 'dir');
    assert.equal(listReportFiles('parent/ai-reviews'), null);
});

test('HIGH-1: one change cannot register a profile and use it, nor change a status with a newly added owner', () => {
    const MAIN = LIBRARIES.starLibraryV2;
    const packet = read(PACKET_PATH);
    const base = 'f'.repeat(40);
    const harness = (baseTexts) => {
        const baseFiles = { [AI_LEDGER_PATH]: baseTexts.aiLedger, [AI_REVIEWERS_PATH]: baseTexts.aiReviewers, [REVIEWERS_PATH]: baseTexts.reviewers, ...baseTexts.reports };
        const git = { diffNames: () => [], untracked: () => [], mergeBase: () => base, show: (sha, p) => (sha === base && baseFiles[p] ? Buffer.from(baseFiles[p]) : null),
            lsTree: (sha, [prefix]) => Object.keys(baseFiles).filter((p) => p.startsWith(prefix)) };
        return (t) => {
            const headFiles = { [PACKET_PATH]: packet, [AI_LEDGER_PATH]: t.aiLedger, [AI_REVIEWERS_PATH]: t.aiReviewers, [REVIEWERS_PATH]: t.reviewers, ...t.reports };
            return checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => headFiles[p] ?? null, list: (dir) => Object.keys(headFiles).filter((p) => p.startsWith(`${dir}/`)) }).problems.join('\n');
        };
    };
    const authenticated = (recordedBy) => ({ status: 'AUTHENTICATED', basis: 'TEST FIXTURE basis', recordedBy, recordedAt: '2026-06-02T00:00:00Z' });
    // The forgery the review found: from the committed (empty) state, ONE change registers a profile addedBy the
    // bootstrap owner, records a hand-written approval and marks the source AUTHENTICATED. Every part is refused.
    const fromEmpty = harness(aiFixtureTexts(MAIN, packet, { profiles: [] }));
    const forged = aiFixtureTexts(MAIN, packet, { approve: ['tu_vi'], edit: ({ entry }) => { entry('tu_vi').sourceAuthentication = authenticated('hptbee'); } });
    const problems = fromEmpty(forged);
    assert.match(problems, /tu_vi\.aiVerification\[0\]: appended decision refused \(profile fixture-ai-reviewer is not a registered, owner-authorized AI profile at base/);
    assert.match(problems, /this change adds AI profile\(s\) fixture-ai-reviewer and also appends AI decisions or changes a status/);
    // Registering the profile alone passes; the review in a LATER change then passes.
    const registered = aiFixtureTexts(MAIN, packet);
    assert.equal(fromEmpty(registered), '', 'a profile-only change');
    const afterRegistration = harness(registered);
    assert.equal(afterRegistration(aiFixtureTexts(MAIN, packet, { approve: ['tu_vi'] })), '', 'a review appended after the profile is on base');
    // Adding a second profile together with a decision (even by the first, registered profile) is refused.
    const second = { ...FIXTURE_PROFILE, profileId: 'fixture-ai-reviewer-2' };
    assert.match(afterRegistration(aiFixtureTexts(MAIN, packet, { approve: ['tu_vi'], profiles: [FIXTURE_PROFILE, second] })), /adds AI profile\(s\) fixture-ai-reviewer-2 and also appends/);
    // A profile added together with a status change is refused, even when the status record itself is valid.
    assert.match(afterRegistration(aiFixtureTexts(MAIN, packet, { profiles: [FIXTURE_PROFILE, second], edit: ({ entry }) => { entry('thien_co').rights = { ...authenticated('hptbee'), status: 'CLEARED' }; } })),
        /adds AI profile\(s\) fixture-ai-reviewer-2 and also appends AI decisions or changes a status/);
    // A status change alone, recorded by the bootstrap owner, passes.
    assert.equal(afterRegistration(aiFixtureTexts(MAIN, packet, { edit: ({ entry }) => { entry('thien_co').rights = { ...authenticated('hptbee'), status: 'CLEARED' }; } })), '');
    // A product owner added in the same change cannot record a status: recordedBy must be authorized at base.
    const sameChangeOwner = aiFixtureTexts(MAIN, packet, { humans: [FIXTURE_OWNER], edit: ({ entry }) => { entry('thien_co').sourceAuthentication = authenticated('fixture-owner'); } });
    assert.match(afterRegistration(sameChangeOwner), /thien_co\.sourceAuthentication: changed without an authorized human product-owner record \(basis, recordedBy authorized at base/);
    // Once that owner is on base, the same record passes.
    const ownerOnBase = harness(aiFixtureTexts(MAIN, packet, { humans: [FIXTURE_OWNER] }));
    assert.equal(ownerOnBase(sameChangeOwner), '');
});

test('revision 3: an added profile must pass its registration rules; a delegated profile is used only in a later change', () => {
    const MAIN = LIBRARIES.starLibraryV2;
    const packet = read(PACKET_PATH);
    const base = '9'.repeat(40);
    const harness = (baseTexts) => {
        const baseFiles = { [AI_LEDGER_PATH]: baseTexts.aiLedger, [AI_REVIEWERS_PATH]: baseTexts.aiReviewers, [REVIEWERS_PATH]: baseTexts.reviewers, ...baseTexts.reports };
        const git = { diffNames: () => [], untracked: () => [], mergeBase: () => base, show: (sha, p) => (sha === base && baseFiles[p] ? Buffer.from(baseFiles[p]) : null),
            lsTree: (sha, [prefix]) => Object.keys(baseFiles).filter((p) => p.startsWith(prefix)) };
        return (t) => {
            const headFiles = { [PACKET_PATH]: packet, [AI_LEDGER_PATH]: t.aiLedger, [AI_REVIEWERS_PATH]: t.aiReviewers, [REVIEWERS_PATH]: t.reviewers, ...t.reports };
            return checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => headFiles[p] ?? null, list: (dir) => Object.keys(headFiles).filter((p) => p.startsWith(`${dir}/`)), now: Date.parse('2026-10-24T03:00:00Z') }).problems.join('\n');
        };
    };
    // From the shipped state migrated to /2 (empty): registering a valid delegated profile alone passes.
    const fromEmpty = harness(aiFixtureTexts(MAIN, packet, { profiles: [] }));
    assert.equal(fromEmpty(aiFixtureTexts(MAIN, packet, { profiles: [DELEGATED_PROFILE] })), '', 'a valid delegated registration');
    assert.equal(fromEmpty(aiFixtureTexts(MAIN, packet, { profiles: [FIXTURE_PROFILE] })), '', 'a valid owner record');
    for (const [label, profile, message] of [
        ['model off the allowlist', withRegistration(DELEGATED_PROFILE, {}, { model: 'claude-haiku-4-5' }), /added profile fixture-delegated-reviewer is not authorized \(model claude-haiku-4-5 is not on the allowlist/],
        ['unknown decision', withRegistration(DELEGATED_PROFILE, { decisionId: 'OD-P9-99' }), /is not authorized \(unknown delegation OD-P9-99\)/],
        ['before the delegation', withRegistration(DELEGATED_PROFILE, { registeredAt: '2026-10-01T00:00:00Z' }), /registered before delegation OD-P2-02 took effect/],
        ['future-dated', withRegistration(DELEGATED_PROFILE, { registeredAt: '2026-12-01T00:00:00Z' }), /registeredAt 2026-12-01T00:00:00Z is later than the build time/],
        ['falsely attributed owner record', withRegistration(FIXTURE_PROFILE, { addedBy: 'someone-else' }), /added profile fixture-ai-reviewer is not authorized \(owner record by someone-else/]
    ]) assert.match(fromEmpty(aiFixtureTexts(MAIN, packet, { profiles: [profile] })), message, label);
    // A malformed delegated registration (addedBy) fails head validation.
    assert.match(fromEmpty(aiFixtureTexts(MAIN, packet, { profiles: [withRegistration(DELEGATED_PROFILE, { addedBy: 'hptbee' })] })), /ai-reviewers\.json: AI_REVIEWERS_MALFORMED/);
    // The delegated profile cannot be used in the change that registers it, only in a later one.
    const review = ({ review: r }) => { r('tu_vi', { profile: DELEGATED_PROFILE, reviewedAt: DELEGATED_REVIEW_AT }); };
    const used = aiFixtureTexts(MAIN, packet, { profiles: [DELEGATED_PROFILE], edit: review });
    assert.match(fromEmpty(used), /adds AI profile\(s\) fixture-delegated-reviewer and also appends AI decisions/);
    assert.equal(harness(aiFixtureTexts(MAIN, packet, { profiles: [DELEGATED_PROFILE] }))(used), '', 'used in a later change');
    assert.equal(DELEGATED_AT < DELEGATED_REVIEW_AT, true);
});

test('per-record revisions: base files immutable, orphan and invalid revisions refused, effective digests used', () => {
    const packet = read(PACKET_PATH);
    const tuVi = JSON.parse(packet).records.find((r) => r.starId === 'tu_vi');
    const reportPath = `docs/knowledge/releases/star-library-v2/ai-reviews/tu_vi-${tuVi.contentDigest.slice(0, 12)}.json`;
    const realLedger = read(AI_LEDGER_PATH);
    const tuViDecisions = JSON.parse(realLedger).entries.find((e) => e.starId === 'tu_vi').aiVerification;
    assert(tuViDecisions.some((d) => d.reportPath === reportPath), 'premise: the committed tu_vi review is in the ledger');
    const real = { [PACKET_PATH]: packet, [AI_LEDGER_PATH]: realLedger, [AI_REVIEWERS_PATH]: read(AI_REVIEWERS_PATH), [REVIEWERS_PATH]: read(REVIEWERS_PATH), [reportPath]: read(reportPath) };
    const empty = revisionsFile([]);
    const r1 = revisionsFile([fixtureRevision(tuVi)]);
    const base = '7'.repeat(40);
    const harness = (baseFiles) => {
        const git = { diffNames: () => [], untracked: () => [], mergeBase: () => base, show: (sha, p) => (sha === base && baseFiles[p] ? Buffer.from(baseFiles[p]) : null),
            lsTree: (sha, [prefix]) => Object.keys(baseFiles).filter((p) => p.startsWith(prefix)) };
        return (headFiles, { listRevisions } = {}) => checkStarLedger({ env: { RESEARCH_CI_BASE: base }, git, read: (p) => headFiles[p] ?? null,
            list: (dir) => Object.keys(headFiles).filter((p) => p.startsWith(`${dir}/`) && p.includes('/ai-reviews/')),
            listRevisions: listRevisions ?? ((dir) => Object.keys(headFiles).filter((p) => p.startsWith(`${dir}/`))) }).problems.join('\n');
    };
    const onBaseEmpty = harness({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: empty });
    const fromNoFile = harness(real);
    // A first revision file with r1, motivated by the recorded review: passes.
    assert.equal(fromNoFile({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1 }), '');
    // A revision file on base is immutable; a later file appends.
    assert.match(onBaseEmpty({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1 }), /REVISIONS-1\.json: modified \(per-record revision files are immutable once on main/);
    assert.match(onBaseEmpty(real), /REVISIONS-1\.json: removed \(per-record revision files are immutable/);
    assert.equal(onBaseEmpty({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: empty, [`${REVISIONS_DIR}/REVISIONS-2.json`]: r1 }), '', 'append in REVISIONS-2.json');
    // New files are numbered next in sequence; nothing else may sit in the directory.
    assert.match(onBaseEmpty({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: empty, [`${REVISIONS_DIR}/REVISIONS-3.json`]: r1 }), /revision files: REVISIONS_MALFORMED: files must be numbered REVISIONS-1\.json to REVISIONS-2\.json with no gap/);
    assert.match(fromNoFile({ ...real, [`${REVISIONS_DIR}/REVISIONS-2.json`]: r1 }), /no gap/, 'the first file is REVISIONS-1.json');
    assert.match(fromNoFile({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1, [`${REVISIONS_DIR}/notes.json`]: '{}' }), /unexpected file\(s\) notes\.json/);
    assert.equal(fromNoFile(real), '', 'an absent directory means no revision');
    // Orphan: the motivating report is committed but no recorded AI decision references it.
    const noDecision = editLedger(realLedger, (l, e) => { e('tu_vi').aiVerification = []; });
    const orphan = fromNoFile({ ...real, [AI_LEDGER_PATH]: noDecision, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1 });
    assert.match(orphan, /revision tu_vi\.r1 is not motivated by an AI decision recorded in docs\/knowledge\/releases\/star-library-v2\/ai-release-ledger\.json \(orphan revision\)/);
    // An invalid revision (non-whitelisted patch, stale base) fails closed with its reason.
    assert.match(fromNoFile({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: revisionsFile([fixtureRevision(tuVi, { patch: { attributes: {} } })]) }), /per-record revisions refused \(REVISION_PATCH_NOT_ALLOWED/);
    assert.match(fromNoFile({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: revisionsFile([fixtureRevision(tuVi, { edit: (r) => { r.base.sourceRevision = 'e'.repeat(64); } })]) }), /REVISION_BASE_STALE/);
    // A symlinked revision directory is refused.
    assert.match(fromNoFile({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1 }, { listRevisions: (dir) => (dir === REVISIONS_DIR ? null : []) }), /star-library-v2\/revisions: a symlinked revision directory is refused/);
    // Effective digests: a decision appended for the REVISED digest is checked against it (a decision for the old digest is refused).
    const revised = JSON.parse(applyRecordRevisions(packet, [r1], { reports: { [reportPath]: real[reportPath] } }).text).records.find((r) => r.starId === 'tu_vi');
    assert.notEqual(revised.contentDigest, tuVi.contentDigest);
    const baseWithProfile = harness({ ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1, [AI_REVIEWERS_PATH]: aiReviewersText([FIXTURE_PROFILE]) });
    // Dated one minute after the latest committed tu_vi decision (the approval of the r2 digest, 2026-10-24T18:44:41Z).
    const after = new Date(Date.parse(tuViDecisions.map((d) => d.reviewedAt).sort().at(-1)) + 60e3).toISOString().replace(/\.\d{3}Z$/, 'Z');
    assert(after < new Date().toISOString(), 'premise: not a future timestamp');
    const texts = aiFixtureTexts(LIBRARIES.starLibraryV2, applyRecordRevisions(packet, [r1], { reports: { [reportPath]: real[reportPath] } }).text, { edit: ({ review }) => { review('tu_vi', { reviewedAt: after }); } });
    const ledger = editLedger(realLedger, (l, e) => { e('tu_vi').aiVerification.push(JSON.parse(texts.aiLedger).entries.find((x) => x.starId === 'tu_vi').aiVerification[0]); });
    const head = { ...real, [`${REVISIONS_DIR}/REVISIONS-1.json`]: r1, [AI_REVIEWERS_PATH]: aiReviewersText([FIXTURE_PROFILE]), [AI_LEDGER_PATH]: ledger, ...texts.reports };
    assert.doesNotMatch(baseWithProfile(head), /appended decision refused/, 'an approval of the revised digest is valid');
    const stale = { ...head, [AI_LEDGER_PATH]: editLedger(ledger, (l, e) => { e('tu_vi').aiVerification.at(-1).reviewedDigest = tuVi.contentDigest; }) };
    assert.match(baseWithProfile(stale), new RegExp(`tu_vi\\.aiVerification\\[${tuViDecisions.length}\\]: appended decision refused \\(AI_`));
});

test('the committed governance files pass against the real merge-base', () => {
    // The base is resolved exactly as the check itself resolves it (resolveRange): RESEARCH_CI_BASE when set, else the
    // GitHub pull_request/push event in CI, else the merge-base with origin/main. A stacked change is therefore checked
    // against its actual base (RESEARCH_CI_BASE=<the base branch sha>); against origin/main before the changes below it
    // merge, the decisions they append are checked against this head's digests and refused (stack order, never relaxed).
    const { problems } = checkStarLedger({ env: { ...process.env, STAR_LEDGER_LOCAL_UNTRUSTED: '1' } });
    assert.deepEqual(problems, []);
});

// ---- Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): the contextual AI ledger is one more V2 library.
test('contextual AI ledger: covered by the base-anchored check with exactly the same V2 rules', () => {
    assert.deepEqual(AI_LIBRARIES.map((lib) => lib.evaluator.libraryId), ['star-library-v2', 'supporting-stars-v1', 'contextual-stars-v2', 'v3-interpretation-units']);
    assert.equal(CONTEXTUAL_AI_LEDGER_PATH, 'docs/knowledge/releases/contextual-stars-v2/ai-release-ledger.json');
    const packet = CONTEXTUAL_LIBRARY.readInputs(CONTEXTUAL_LIBRARY).packet;
    const ID = 'CSI-v1-tu_vi-menh-01';
    const empty = aiFixtureTexts(CONTEXTUAL_LIBRARY, packet);
    const one = aiFixtureTexts(CONTEXTUAL_LIBRARY, packet, { approve: [ID] });
    const ctx = (texts, base = texts) => {
        const evaluation = CONTEXTUAL_LIBRARY.evaluator.evaluate(texts);
        return { libraryId: CONTEXTUAL_LIBRARY.libraryId, records: new Map(evaluation.records.map((r) => [r.starId, r.contentDigest])), registries: headRegistries(texts), baseRegistries: headRegistries(base), reports: texts.reports };
    };
    assert.deepEqual(compareAiLedgers(empty.aiLedger, one.aiLedger, CONTEXTUAL_AI_LEDGER_PATH, ctx(one)), [], 'a valid appended decision by a profile registered at base passes');
    const unregisteredAtBase = { ...one, aiReviewers: aiReviewersText([]) };
    assert.match(compareAiLedgers(empty.aiLedger, one.aiLedger, CONTEXTUAL_AI_LEDGER_PATH, ctx(one, unregisteredAtBase)).join('\n'), /CSI-v1-tu_vi-menh-01\.aiVerification\[0\]: appended decision refused \(profile fixture-ai-reviewer is not a registered, owner-authorized AI profile at base/);
    assert.match(compareAiLedgers(one.aiLedger, empty.aiLedger, CONTEXTUAL_AI_LEDGER_PATH, ctx(empty)).join('\n'), /CSI-v1-tu_vi-menh-01\.aiVerification: a decision was removed/);
    const stale = editLedger(one.aiLedger, (l, e) => { e(ID).aiVerification[0].reviewedDigest = 'f'.repeat(64); });
    assert.match(compareAiLedgers(empty.aiLedger, stale, CONTEXTUAL_AI_LEDGER_PATH, ctx({ ...one, aiLedger: stale })).join('\n'), /appended decision refused/);
    // Head validation: a malformed contextual ledger fails the check.
    assert.match(headFileProblems({ contextualPacket: packet, contextualAiLedger: '{"schema":"b3.ai-release-ledger/1","libraryId":"contextual-stars-v2","entries":[{}]}', aiReviewers: empty.aiReviewers, reviewers: empty.reviewers }).join('\n'), /contextual-stars-v2\/ai-release-ledger\.json: AI_LEDGER_MALFORMED/);
    assert.deepEqual(headFileProblems({ contextualPacket: packet, contextualAiLedger: empty.aiLedger, aiReviewers: empty.aiReviewers, reviewers: empty.reviewers }), []);
});


test('V3 family is covered by the same base-anchored ledger and current-content validation', async () => {
    const {V3_LIBRARY,readV3Inputs}=await import('../../backend/scripts/buildV3Release.mjs');
    const inputs=readV3Inputs();
    assert.ok(AI_LIBRARIES.some(lib=>lib.evaluator===V3_LIBRARY.evaluator&&lib.ledgerPath===V3_LIBRARY.paths.aiLedger));
    assert.deepEqual(headFileProblems({v3Packet:inputs.packet,v3AiLedger:inputs.aiLedger,aiReviewers:inputs.aiReviewers,reviewers:inputs.reviewers}),[]);
    assert.match(headFileProblems({v3Packet:inputs.packet,v3AiLedger:'{}',aiReviewers:inputs.aiReviewers,reviewers:inputs.reviewers}).join('\n'),/AI_LEDGER_MALFORMED/);
});

// M1 engineering regressions. Synthetic reviews/revisions stay in memory.
// Later than every committed decision (committed V3 approvals and post-release revisions run through 2026-12-06).
const NOW = Date.parse('2027-01-01T00:00:00Z');
const BASE = 'f'.repeat(40);
const disk = p => fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
const real = readV3Inputs();
assert.equal(real.revisionProblem, null);
const records = JSON.parse(real.packet).records;

// Exercise the complete checker, including trusted-base comparison and the real
// readV3Inputs motivation verifier. Files absent from the overlays stay unchanged.
function harness(baseFiles = {}) {
    const realGit = makeGit();
    const pathCache = new Map();
    const pathsAtHead = prefix => {
        if (!pathCache.has(prefix)) pathCache.set(prefix, realGit.lsTree('HEAD', [prefix]));
        return pathCache.get(prefix);
    };
    const readBase = p => Object.hasOwn(baseFiles, p) ? baseFiles[p] : disk(p);
    const paths = (prefix, files) => [...new Set([...pathsAtHead(prefix), ...Object.keys(files)])]
        .filter(p => p.startsWith(prefix) && files[p] !== null);
    const git = {
        diffNames: () => [], untracked: () => [],
        show: (_sha, p) => { const value = readBase(p); return value === null ? null : Buffer.from(value); },
        lsTree: (_sha, [prefix]) => paths(prefix, baseFiles)
    };
    return (files = baseFiles, transform = value => value) => checkStarLedger({
        env: {RESEARCH_CI_BASE: BASE}, git, now: NOW,
        read: p => { const value = Object.hasOwn(files, p) ? files[p] : disk(p); return value === null ? null : transform(value, p); },
        list: dir => paths(`${dir}/`, files).filter(p => p.endsWith('.json')),
        listRevisions: dir => paths(`${dir}/`, files).filter(p => p.endsWith('.json'))
    }).problems;
}

function revisionFixture(indices) {
    const profiles = [...JSON.parse(real.aiReviewers).profiles, FIXTURE_PROFILE];
    const initial = aiFixtureTexts(V3_LIBRARY, real.packet, {profiles});
    const ledger = JSON.parse(real.aiLedger);
    // Explicit synthetic pre-review base: main may have released every record.
    // Only the requested effective digests are unreviewed in this overlay; older
    // rejections, their revision motivations, and all unrelated history remain.
    // Null report overlays suppress their disk listings at BOTH synthetic heads;
    // no production ledger/report is changed or exempted from immutability.
    const base = {[AI_REVIEWERS_PATH]: initial.aiReviewers};
    for (const index of indices) {
        const record = records[index];
        const entry = ledger.entries.find(e => e.starId === record.starId);
        for (const decision of entry.aiVerification.filter(d => d.reviewedDigest === record.contentDigest)) {
            base[decision.reportPath] = null;
        }
        entry.aiVerification = entry.aiVerification.filter(d => d.reviewedDigest !== record.contentDigest);
    }
    base[V3_PATHS.aiLedger] = serialize(ledger);
    assert.deepEqual(harness(base)(base), [], 'synthetic unreviewed base must pass the unchanged complete checker');
    const head = {...base};
    const revisions = indices.map(index => {
        const record = records[index];
        const entry = ledger.entries.find(e => e.starId === record.starId);
        const reviewedAt = new Date(Math.max(Date.parse('2026-06-01T00:00:00Z'),
            ...entry.aiVerification.map(d => Date.parse(d.reviewedAt))) + 1000).toISOString();
        const rejection = fixtureReview(V3_LIBRARY.libraryId, record.starId, record.contentDigest, {decision: 'rejected', reviewedAt});
        entry.aiVerification.push(rejection.decision);
        head[rejection.path] = rejection.text;
        const editorial = structuredClone(record.editorialDefinition.editorial);
        editorial.cautionVi += ' Lời luận cần được đọc cùng nguồn.';
        // Chains onto any committed revision of the record (its effective digest and next revision number).
        return {
            starId: record.starId, baseDigest: record.contentDigest, revision: (record.editorialDefinition.revision?.revision ?? 0) + 1, motivatedBy: rejection.path, editorial,
            sentenceMap: EDITORIAL_FIELDS.map(field => ({field, sha256: digestOf(editorial[field]), sourceIds: []})),
            rationale: 'SYNTHETIC: verify record-scoped superseded digests, not a real editorial revision.'
        };
    });
    // The synthetic file appends after the committed revision files, which stay immutable.
    const revisionPath = `${V3_LIBRARY.revisionsDir}/REVISIONS-${Object.keys(real.revisions).length + 1}.json`;
    head[revisionPath] = serialize({schema: 'b3.v3-editorial-revisions/1', libraryId: V3_LIBRARY.libraryId,
        policy: 'b3-release-policy/3', revisions});
    head[V3_PATHS.aiLedger] = serialize(ledger);
    const inputs = readV3Inputs(V3_LIBRARY, process.cwd(), {
        read: p => (head[p] ?? disk(p))?.replaceAll('\r\n', '\n') ?? null,
        reports: {...real.reports, ...Object.fromEntries(Object.entries(head).filter(([p]) => p.includes('/ai-reviews/')))},
        revisions: {...real.revisions, [revisionPath]: head[revisionPath]}
    });
    assert.equal(inputs.revisionProblem, null, 'fixture chain must pass the actual registered-motivation verifier');
    head[V3_PATHS.aiLedger] = serialize(syncAiLedger(V3_LIBRARY, inputs.packet, head[V3_PATHS.aiLedger]));
    return {base, head, revisionPath};
}

test('LF and Windows CRLF checkouts validate identically without rewriting hash-pinned Markdown', () => {
    const check = harness();
    assert.deepEqual(check(), []);
    assert.deepEqual(check({}, value => value.replace(/\r?\n/g, '\r\n')), []);
});

test('CRLF normalization still rejects changed, missing or lone-CR hash-pinned policy content', () => {
    const policy = 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md';
    for (const content of [disk(policy) + '\nTampered content.\n', null, disk(policy).replace(/\r?\n/g, '\r')]) {
        const problems = harness()({[policy]: content}, value => value.replace(/\r?\n/g, '\r\n'));
        assert.match(problems.join('\n'), /V3_SOURCE_OR_DEFINITION_INVALID|PACKET_MALFORMED/);
    }
});

// A record whose effective digest carries a recorded approval (the committed release) is not re-reviewed:
// one review per digest. Every withheld record exercises the same-change rejection and revision path.
const approvedIds = new Set(JSON.parse(real.aiLedger).entries.filter(e => e.aiVerification.some(d => d.decision === 'approved' && d.reviewedDigest === e.contentDigest)).map(e => e.starId));
const approvedRecords = records.filter(record => approvedIds.has(record.starId));
const withheldIndices = records.flatMap((record, index) => approvedIds.has(record.starId) ? [] : [index]);
assert.equal(approvedRecords.length + withheldIndices.length, records.length);
assert.equal(new Set(records.map(record => record.starId)).size, records.length);

// One complete checker invocation per bounded group, with exactly the same
// immutable-report assertion for EVERY approved record. The old per-record
// invocation reconstructed the entire repository and evaluated 1,616 records
// for each of 1,600 approvals. This observes each distinct report diagnostic
// from the real checker, not a mocked comparison or aggregate error count.
function assertDuplicateReportsRefused(group) {
    const ledger = JSON.parse(real.aiLedger);
    const entries = new Map(ledger.entries.map(entry => [entry.starId, entry]));
    const overlay = {}, expected = new Set();
    for (const record of group) {
        const review = fixtureReview(V3_LIBRARY.libraryId, record.starId, record.contentDigest, {decision: 'rejected'});
        entries.get(record.starId).aiVerification.push(review.decision);
        assert.ok(!Object.hasOwn(overlay, review.path), `unique report path: ${record.starId}`);
        overlay[review.path] = review.text;
        expected.add(`${review.path}: modified (AI review reports are immutable)`);
    }
    assert.equal(expected.size, group.length);
    const problems = new Set(harness({})({...overlay, [V3_PATHS.aiLedger]: serialize(ledger)}));
    for (const diagnostic of expected) assert.ok(problems.has(diagnostic), diagnostic);
}
test('a second review of a single released record is refused independently', () => {
    assert.ok(approvedRecords.length);
    assertDuplicateReportsRefused([approvedRecords[0]]);
});
const APPROVED_BATCH = 400;
for (let from = 0; from < approvedRecords.length; from += APPROVED_BATCH) {
    const group = approvedRecords.slice(from, from + APPROVED_BATCH);
    test(`immutable report replacement rejected for every released record batch ${from + 1}..${from + group.length}`, () => {
        assertDuplicateReportsRefused(group);
    });
}

// Every withheld record independently contributes a synthetic, digest-bound
// rejection and revision in the real checker. Keep the complete single-record
// control and concurrent isolation/negative cases below as well.
if (withheldIndices.length) {
    test('same-change rejection and revision bind to one withheld record independently', () => {
        const {base, head} = revisionFixture([withheldIndices[0]]);
        assert.deepEqual(harness(base)(head), []);
    });
    test('same-change rejection and V3 revision bind to every withheld record', () => {
        const {base, head, revisionPath} = revisionFixture(withheldIndices);
        const revised = JSON.parse(head[revisionPath]).revisions;
        assert.deepEqual(revised.map(r => r.starId), withheldIndices.map(index => records[index].starId));
        assert.deepEqual(harness(base)(head), []);
    });
}

test('two concurrent non-first V3 revisions preserve history, record isolation and immutable revision files', () => {
    const {base, head, revisionPath} = revisionFixture([2, 3]);
    assert.deepEqual(harness(base)(head), []);
    assert.deepEqual(harness(base)(head, value => value.replace(/\r?\n/g, '\r\n')), []);
    // A later run sees both rejections as immutable history, not new decisions.
    assert.deepEqual(harness(head)(head), []);
    const removed = JSON.parse(head[V3_PATHS.aiLedger]);
    removed.entries[2].aiVerification = [];
    assert.match(harness(head)({...head, [V3_PATHS.aiLedger]: serialize(removed)}).join('\n'), /decision was removed/);
    const rewritten = JSON.parse(head[V3_PATHS.aiLedger]);
    rewritten.entries[2].aiVerification[0].provenanceEvidence += ' changed';
    assert.match(harness(head)({...head, [V3_PATHS.aiLedger]: serialize(rewritten)}).join('\n'), /earlier decision was rewritten/);
    assert.match(harness(head)({...head, [revisionPath]: head[revisionPath] + ' '}).join('\n'), /revision files are immutable/);
});

test('superseded digests cannot be substituted across records', () => {
    const {base, head} = revisionFixture([2, 3]);
    for (const [target, source, decision] of [[0, 2, 'rejected'], [2, 3, 'rejected']]) {
        const ledger = JSON.parse(head[V3_PATHS.aiLedger]);
        // A fully consistent synthetic report/decision defeats incidental report
        // mismatch checks: only record-scoped/current digest binding should reject it.
        const review = fixtureReview(V3_LIBRARY.libraryId, records[target].starId, records[source].contentDigest,
            {decision, reviewedAt: '2026-06-02T00:00:00Z'});
        const decisions = ledger.entries.find(e => e.starId === records[target].starId).aiVerification;
        const appendedIndex = decisions.length;
        decisions.push(review.decision);
        const files = {...head, [review.path]: review.text, [V3_PATHS.aiLedger]: serialize(ledger)};
        assert.deepEqual(harness(base)(files), [
            `${V3_PATHS.aiLedger}: ${records[target].starId}.aiVerification[${appendedIndex}]: appended decision refused (AI_DIGEST_MISMATCH)`
        ]);
    }
});

test('invalid V3 revision chain never authorizes a superseded rejection', () => {
    const {base, head, revisionPath} = revisionFixture([2, 3]);
    const file = JSON.parse(head[revisionPath]);
    file.revisions[1].baseDigest = records[0].contentDigest;
    assert.match(harness(base)({...head, [revisionPath]: serialize(file)}).join('\n'), /V3_REVISION_BASE_OR_PATCH_INVALID/);
});

test('V3 revision files apply in numeric order whatever order the caller lists them', () => {
    assert.ok(real.postReleaseBases.size > 0, 'the committed post-release corrections are verified bases');
    const reversed = Object.fromEntries(Object.entries(real.revisions).reverse());
    const shuffled = readV3Inputs(V3_LIBRARY, process.cwd(), {revisions: reversed});
    assert.equal(shuffled.revisionProblem, null);
    assert.equal(shuffled.packet, real.packet);
    assert.deepEqual(shuffled.postReleaseBases, real.postReleaseBases);
});

test('a V3 revision-chain problem empties postReleaseBases, so no non-effective approval is accepted', () => {
    const first = `${V3_LIBRARY.revisionsDir}/REVISIONS-1.json`;
    assert.ok(Object.hasOwn(real.revisions, first));
    const broken = JSON.parse(real.revisions[first]);
    broken.revisions[0].baseDigest = 'e'.repeat(64);
    const inputs = readV3Inputs(V3_LIBRARY, process.cwd(), {revisions: {...real.revisions, [first]: serialize(broken)}});
    assert.match(String(inputs.revisionProblem), /V3_REVISION_BASE_OR_PATCH_INVALID/);
    assert.equal(inputs.postReleaseBases.size, 0);
    // The complete checker reports the chain problem (and, with the set empty, compareAiLedgers gets no exemption).
    const problems = harness()({[first]: serialize(broken)}).join('\n');
    assert.match(problems, /V3 effective packet: V3_REVISION_BASE_OR_PATCH_INVALID/);
});
