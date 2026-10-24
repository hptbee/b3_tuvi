// SYNTHETIC fixtures for release policy V2 tests (docs/tuvi/RELEASE_GOVERNANCE_V2.md). Every AI reviewer profile, AI
// decision, review report and human product-owner record below is an in-memory TEST FIXTURE with a `fixture-` id. Nothing
// here is written to the repository, none of it is a real review, and none of it authenticates a source or clears rights.
import {
    AI_RUBRIC_VERSION, AI_REVIEW_REPORT_SCHEMA, DIMENSIONS, aiReportPath, decisionFromReport
} from '../../src/knowledge/stars/aiReleasePolicy.js';
import { serialize, syncAiLedger } from '../../scripts/buildStarRelease.mjs';

export const AT = '2026-06-01T00:00:00Z';
export const ADDED = '2026-01-01T00:00:00Z';
// An owner-record profile (b3.ai-reviewers/2): registration { basis: OWNER_RECORD, addedBy, registeredAt }.
export const FIXTURE_PROFILE = Object.freeze({
    profileId: 'fixture-ai-reviewer', kind: 'ai', provider: 'fixture-provider', model: 'fixture-model-1', rubricVersion: AI_RUBRIC_VERSION,
    roles: Object.freeze(['ai_editorial_verification']), tier: 'default',
    registration: Object.freeze({ basis: 'OWNER_RECORD', addedBy: 'hptbee', registeredAt: ADDED })
});
// A delegated registration under the recorded owner delegation OD-P2-02 (provider and model on its allowlist,
// registered by an AI agent, no addedBy). Decisions by it must be dated after DELEGATED_AT.
export const DELEGATED_AT = '2026-10-24T01:00:00Z';
export const DELEGATED_REVIEW_AT = '2026-10-24T02:00:00Z';
export const DELEGATED_PROFILE = Object.freeze({
    profileId: 'fixture-delegated-reviewer', kind: 'ai', provider: 'anthropic', model: 'claude-opus-5-5', rubricVersion: AI_RUBRIC_VERSION,
    roles: Object.freeze(['ai_editorial_verification']), tier: 'default',
    registration: Object.freeze({ basis: 'OWNER_DELEGATION', decisionId: 'OD-P2-02', registeredBy: Object.freeze({ kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5' }), registeredAt: DELEGATED_AT })
});
/** `profile` with its registration patched (for example { addedBy: 'stranger' } or { registeredAt }). */
export const withRegistration = (profile, patch, extra = {}) => ({ ...profile, ...extra, registration: { ...profile.registration, ...patch } });
export const FIXTURE_OWNER = Object.freeze({
    reviewerId: 'fixture-owner', displayName: 'Fixture product owner', githubLogin: 'fixture-owner', roles: Object.freeze(['product_owner']), kind: 'human', addedBy: 'hptbee', addedAt: ADDED
});
/**
 * The AI reviewer profiles committed to docs/knowledge/releases/ai-reviewers.json (reviewer activation, OD-P2-02).
 * Both are delegated registrations by an AI agent: never a human author, no addedBy, and no decision exists yet.
 */
export const COMMITTED_PROFILES = Object.freeze([
    Object.freeze({ profileId: 'claude-opus-editorial', model: 'claude-opus-5-5', tier: 'default' }),
    Object.freeze({ profileId: 'claude-fable-escalation', model: 'claude-fable-5-1', tier: 'escalation' })
]);
/** Asserts that the committed registry holds exactly COMMITTED_PROFILES, each a well-formed OD-P2-02 delegation. */
export function assertCommittedRegistry(assert, registryText) {
    const file = JSON.parse(registryText);
    assert.equal(file.schema, 'b3.ai-reviewers/2');
    assert.deepEqual(file.profiles.map(({ profileId, model, tier }) => ({ profileId, model, tier })), COMMITTED_PROFILES.map((p) => ({ ...p })));
    for (const p of file.profiles) {
        assert.equal(p.provider, 'anthropic', p.profileId);
        assert.deepEqual(p.roles, ['ai_editorial_verification'], p.profileId);
        assert.equal(p.registration.basis, 'OWNER_DELEGATION', p.profileId);
        assert.equal(p.registration.decisionId, 'OD-P2-02', p.profileId);
        assert.equal(p.registration.registeredBy.kind, 'ai-agent', p.profileId);
        assert.equal(Object.hasOwn(p.registration, 'addedBy'), false, `${p.profileId}: a delegated registration names no human`);
    }
}
export const aiReviewersText = (profiles = [FIXTURE_PROFILE]) => serialize({ schema: 'b3.ai-reviewers/2', policy: 'TEST FIXTURE ONLY', profiles });
export const humanReviewersText = (reviewers = []) => serialize({ schema: 'b3.authorized-reviewers/1', policy: 'TEST FIXTURE ONLY', reviewers });

const passing = () => Object.fromEntries(DIMENSIONS.map((key) => [key, { verdict: 'PASS', findings: [] }]));

/** A synthetic `b3.ai-review-report/1` object for one record and digest (all dimensions PASS unless edited). */
export function fixtureReport(libraryId, starId, digest, { profile = FIXTURE_PROFILE, reviewedAt = AT, decision = 'approved', edit } = {}) {
    const report = {
        schema: AI_REVIEW_REPORT_SCHEMA, libraryId, starId, reviewedDigest: digest, profileId: profile.profileId, model: profile.model,
        rubricVersion: profile.rubricVersion, reviewedAt, decision, dimensions: passing(),
        summary: 'TEST FIXTURE: synthetic review report, not a real review.', unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        provenanceEvidence: 'TEST FIXTURE: no real review session or API request'
    };
    if (profile.tier === 'escalation') report.escalationReason = 'TEST FIXTURE: unresolved cát/hung polarity in the disputed span.';
    if (edit) edit(report);
    return report;
}

/** { decision, path, text } for a fixture report (the decision is derived from the report exactly as record-ai-review does). */
export function fixtureReview(libraryId, starId, digest, options = {}) {
    const report = fixtureReport(libraryId, starId, digest, options);
    const text = serialize(report);
    return { report, text, path: aiReportPath(libraryId, starId, report.reviewedDigest), decision: decisionFromReport(report, text, { libraryId }) };
}

/**
 * Full V2 input texts for `library` (a buildStarRelease LIBRARIES entry) over `packetText`, where every star in
 * `approve` gets one valid fixture approval. `edit({ ledger, entry, digestOf, reports, review })` may change the
 * in-memory ledger and the reports map before serialization.
 */
export function aiFixtureTexts(library, packetText, { approve = [], profiles = [FIXTURE_PROFILE], humans = [], edit } = {}) {
    const ledger = syncAiLedger(library, packetText, null);
    const reports = {};
    const records = JSON.parse(packetText).records;
    const digestOf = (starId) => records.find((r) => r.starId === starId).contentDigest;
    const entry = (starId) => ledger.entries.find((e) => e.starId === starId);
    const review = (starId, options = {}) => {
        const r = fixtureReview(library.libraryId, starId, options.digest ?? digestOf(starId), options);
        reports[r.path] = r.text;
        entry(starId).aiVerification.push(r.decision);
        return r;
    };
    for (const starId of approve) review(starId);
    if (edit) edit({ ledger, entry, digestOf, reports, review });
    return { packet: packetText, aiLedger: serialize(ledger), aiReviewers: aiReviewersText(profiles), reviewers: humanReviewersText(humans), reports };
}
