// Release policy V2 (backend/src/knowledge/stars/aiReleasePolicy.js, docs/tuvi/RELEASE_GOVERNANCE_V2.md) through the
// real evaluator. Packets are the SYNTHETIC supporting placeholder packet (fixtures/supportingStarFixtures.mjs) and the
// committed main-star packet; every AI profile, decision, report and product-owner record is an in-memory TEST
// FIXTURE (fixtures/aiReleaseFixtures.mjs). Nothing here writes to the repository; the committed registry and ledgers
// are asserted to hold the two committed profiles, exactly one approval per released main star (RELEASED_DIGESTS: tu_vi at its r2 digest, five r6
// approvals and five r8 approvals) and only UNRESOLVED statuses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { STAR_IDS, PROVENANCE_NOTE_VI, buildPublicContent, contentDigestOf } from '../src/knowledge/stars/starContent.js';
import { CANONICAL_SUPPORTING_STAR_IDS as SUPPORTING_STAR_IDS, supportingReleaseContentProblems } from '../src/knowledge/stars/supportingStarContent.js';
import {
    AI_RUBRIC_VERSION, DIMENSIONS, REASONS, RECORDED_DELEGATIONS, RELEASE_POLICY, REVIEWER_MODEL_POLICY, aiReportPath, readAiReviewers, registrationProblem, decisionFromReport, decisionProblem, isOwnerAt, mainAiReleaseEvaluator, readReport,
    readerAddressedTriple, regressionReasons, releasePredictionFindings, reportSha256Of, stripDiacritics, statusProblem, supportingAiReleaseEvaluator, supportingServedTexts, mainServedTexts, textRegressionReasons
} from '../src/knowledge/stars/aiReleasePolicy.js';
import { LIBRARIES, REPO_ROOT, aiLedgerDrift, deriveRelease, readInputs, readReports, readSupportingInputs, serialize, symlinkedInputs } from '../scripts/buildStarRelease.mjs';
import { composeSupportingPacket } from '../src/knowledge/stars/supportingAdditions.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readReviewers } from '../src/knowledge/stars/starReleaseGates.js';
import { copyReleaseDirs } from './fixtures/revisionFixtures.mjs';
import { createStarReleaseRuntime } from '../src/knowledge/stars/starReleaseV2.js';
import { createSupportingStarReleaseRuntime } from '../src/knowledge/stars/supportingStarRelease.js';
import { packetText as supportingPacketText, syntheticPacket, withDerived } from './fixtures/supportingStarFixtures.mjs';
import { ADDED, AT, assertCommittedRegistry, DELEGATED_AT, DELEGATED_PROFILE, DELEGATED_REVIEW_AT, FIXTURE_OWNER, FIXTURE_PROFILE, RELEASED_DIGESTS, RELEASED_PROFILE_ID, RELEASED_PROFILES, RELEASED_REPORTS, RELEASED_STAR_IDS, withRegistration, withoutApprovals, aiFixtureTexts, aiReviewersText, fixtureReview, humanReviewersText } from './fixtures/aiReleaseFixtures.mjs';

const SUP = LIBRARIES.supportingStarsV1;
const MAIN = LIBRARIES.starLibraryV2;
const PACKET = supportingPacketText();
const STAR = 'da_la';
// Record keys (OD-SUP-TQ-01): `<starId>` for a star's primary record, `<starId>.<scope>` for a declared secondary record.
const keyOfEntry = (library, e) => e.recordId.slice(library.libraryId.length + 1);
const keyOfResult = (r) => r.recordKey ?? r.starId;
const resultFor = (evaluation, starId) => evaluation.records.find((r) => r.starId === starId);
const evalSup = (options = {}, texts = {}) => supportingAiReleaseEvaluator.evaluate({ ...aiFixtureTexts(SUP, PACKET, options), ...texts });
const reasonsOf = (options, texts) => resultFor(evalSup(options, texts), STAR).reasons;
// No EFFECTIVE committed record (revisions applied) is regression-blocked. The frozen pre-revision C2 Thương draft keeps
// its one blocked disclaimer (asserted against the canonical, unrevised packet below). No detector bypass.
const committedRegression = () => [];
/**
 * Supporting records whose EFFECTIVE public content carries Han are, by design, not releasable: the release boundary
 * evaluates them RECORD_MALFORMED (integrity false). Derived from the packet, never a literal list. Such a record must be
 * one already flagged as needing full original context (source-blocked), so a releasable-class record can never silently
 * be Han-bearing.
 */
const hanBearingIds = (packetText) => {
    const records = JSON.parse(packetText).records;
    const ids = new Set(records.filter((r) => supportingReleaseContentProblems(r.publicContent).length > 0).map((r) => SUP.evaluator.recordKeyOf(r)));
    for (const r of records) if (ids.has(SUP.evaluator.recordKeyOf(r))) assert.equal(r.sourceEvidence?.fullOriginalReviewRequired, true, `${r.starId}: Han-bearing record must be source-blocked`);
    return ids;
};
const assertHanBlocked = (r) => {
    assert.deepEqual(r.reasons, [REASONS.RECORD_MALFORMED], r.starId);
    assert.equal(r.checks.integrity, false, r.starId);
    assert.equal(r.checks.aiVerification, false, r.starId);
};
const THUONG_DISCLAIMER = 'không phải dự báo mất của, bệnh tật hay cái chết của người xem';
/** The canonical supporting packet BEFORE per-record revisions (the base the committed revisions apply to). */
const unrevisedSupportingPacket = () => composeSupportingPacket(readSupportingInputs().rawPacket, (p) => { try { return fs.readFileSync(path.join(REPO_ROOT, p), 'utf8'); } catch { return null; } });
/**
 * Independent expectation for one committed ledger entry, from its latest decision (the evaluator's rule): eligible
 * iff the latest decision approves the current digest; a rejection of the current digest is AI_REJECTED; a rejection
 * of an earlier digest or no decision is AI_NO_DECISION; an approval of an earlier digest is AI_DIGEST_MISMATCH.
 */
const expectedAiReason = (entry) => {
    const latest = entry.aiVerification.at(-1);
    if (!latest) return REASONS.AI_NO_DECISION;
    if (latest.decision === 'approved') return latest.reviewedDigest === entry.contentDigest ? null : REASONS.AI_DIGEST_MISMATCH;
    return latest.reviewedDigest === entry.contentDigest ? REASONS.AI_REJECTED : REASONS.AI_NO_DECISION;
};
const clone = (value) => JSON.parse(JSON.stringify(value));
/**
 * Every served string of every committed record: the EFFECTIVE main and supporting packets (what a release serves) are
 * all clean; in the canonical UNREVISED supporting packet exactly one string, the Thương disclaimer, is blocked. Every
 * record of each library is covered (no literal string count: the counts change with legitimate revisions).
 */
function assertCommittedServedStrings() {
    for (const [label, library, packet, texts, blockedExpected] of [
        ['main', MAIN, readInputs().packet, mainServedTexts, 0],
        ['supporting (effective)', SUP, readSupportingInputs().packet, supportingServedTexts, 0],
        ['supporting (unrevised)', SUP, unrevisedSupportingPacket(), supportingServedTexts, 1]
    ]) {
        const records = JSON.parse(packet).records;
        assert.deepEqual(records.map((r) => library.evaluator.recordKeyOf(r)), library.evaluator.recordKeys, label);
        let blocked = 0;
        for (const r of records) {
            const served = texts(r.publicContent);
            assert.ok(served.length > 0, `${label}: ${r.starId} serves strings`);
            for (const t of served) {
                const expected = blockedExpected && r.starId === 'thien_thuong' && t.includes(THUONG_DISCLAIMER) ? [REASONS.REGRESSION_PREDICTION] : [];
                blocked += expected.length;
                assert.deepEqual(textRegressionReasons(t), expected, `${label} ${r.starId}: ${t.slice(0, 60)}`);
            }
        }
        assert.equal(blocked, blockedExpected, `${label}: blocked strings`);
    }
}
const readReportsFor = (root) => readReports(LIBRARIES.starLibraryV2, root);

/** An edit that appends ONE review for STAR, built from an edited report (rehashed), then an edited decision. */
const reviewWith = ({ report, decision, profile, reviewedAt, keepReport = true } = {}) => ({ entry, reports, digestOf }) => {
    const r = fixtureReview(SUP.libraryId, STAR, digestOf(STAR), { edit: report, profile, reviewedAt });
    const d = { ...r.decision };
    if (decision) decision(d, r);
    if (keepReport) reports[r.path] = r.text;
    entry(STAR).aiVerification.push(d);
};

test('committed state: the registered AI profiles, report-backed decisions only (main: one approval per released star, at its effective digest), every status UNRESOLVED, released iff the latest decision approves the current digest', () => {
    for (const [library, inputs] of [[MAIN, readInputs()], [SUP, readSupportingInputs()]]) {
        assertCommittedRegistry(assert, inputs.aiReviewers);
        const registeredProfiles = new Set(JSON.parse(inputs.aiReviewers).profiles.map((p) => p.profileId));
        assert.deepEqual(JSON.parse(inputs.reviewers).reviewers, [], 'authorized-reviewers.json stays empty');
        const ledger = JSON.parse(inputs.aiLedger);
        // Main: the committed rejections and exactly one approval per released star (RELEASED_DIGESTS; tu_vi at its r2
        // digest bac0, after two rejections 99b7 and c1df). Supporting: the
        // genuine committed editorial decisions. In both, every committed report is referenced by exactly one decision
        // and every decision is backed by its committed report (sha256 over the LF text, same record/digest/verdict/profile).
        const decisions = ledger.entries.flatMap((e) => e.aiVerification.map((d) => ({ starId: e.starId, ...d })));
        const approvals = decisions.filter((d) => d.decision !== 'rejected');
        for (const d of decisions) {
            assert.ok(['approved', 'rejected'].includes(d.decision), d.reportPath);
            assert.equal(d.reportPath, aiReportPath(library.libraryId, d.starId, d.reviewedDigest), d.reportPath);
            assert.equal(typeof inputs.reports[d.reportPath], 'string', `${d.reportPath}: committed report`);
            assert.equal(reportSha256Of(inputs.reports[d.reportPath]), d.reportSha256, `${d.reportPath}: report sha256`);
            const report = readReport(inputs.reports[d.reportPath]).value;
            assert.deepEqual([report.libraryId, report.starId, report.reviewedDigest, report.decision, report.profileId, report.model, report.reviewedAt], [library.libraryId, d.starId, d.reviewedDigest, d.decision, d.profileId, d.model, d.reviewedAt], d.reportPath);
            assert.ok(registeredProfiles.has(d.profileId), `${d.reportPath}: registered profile`);
        }
        assert.equal(new Set(decisions.map((d) => d.reportPath)).size, decisions.length, 'one decision per report');
        if (library === MAIN) assert.deepEqual(approvals.map((d) => [d.starId, d.decision, d.reviewedDigest, d.profileId, d.reportPath]), RELEASED_STAR_IDS.map((starId) => [starId, 'approved', RELEASED_DIGESTS[starId], RELEASED_PROFILES[starId] ?? RELEASED_PROFILE_ID, RELEASED_REPORTS[starId]]), 'exactly one committed main approval per released star');
        const released = ledger.entries.filter((e) => expectedAiReason(e) === null).map((e) => keyOfEntry(library, e));
        if (library === MAIN) assert.deepEqual(released, RELEASED_STAR_IDS);
        assert.deepEqual(Object.keys(inputs.reports).sort(), decisions.map((d) => d.reportPath).sort(), 'every committed report is referenced by a committed decision');
        assert.deepEqual(ledger.entries.map((e) => keyOfEntry(library, e)), library.evaluator.recordKeys);
        for (const e of ledger.entries) {
            assert.deepEqual(e.sourceAuthentication, { status: 'UNRESOLVED' }, e.starId);
            assert.deepEqual(e.rights, { status: 'UNRESOLVED' }, e.starId);
        }
        assert.doesNotMatch(JSON.stringify(ledger.entries.map(({ aiVerification, ...rest }) => rest)), /AUTHENTICATED|CLEARED|NOT_REQUIRED|recordedBy|basis/);
        assert.deepEqual(aiLedgerDrift(library, inputs.packet, inputs.aiLedger), []);
        const evaluation = library.evaluator.evaluate(inputs);
        assert.deepEqual(evaluation.fileReasons, []);
        assert.deepEqual(evaluation.eligibleRecordKeys, released);
        const entryOf = new Map(ledger.entries.map((e) => [keyOfEntry(library, e), e]));
        const han = library === SUP ? hanBearingIds(inputs.packet) : new Set();
        for (const id of released) assert.ok(!han.has(id), `${id}: no released record is Han-bearing`);
        for (const r of evaluation.records) {
            if (han.has(keyOfResult(r))) {
                assertHanBlocked(r);
            } else if (released.includes(keyOfResult(r))) {
                assert.equal(r.contentDigest, entryOf.get(keyOfResult(r)).contentDigest, r.starId);
                assert.equal(r.contentDigest, entryOf.get(keyOfResult(r)).aiVerification.at(-1).reviewedDigest, r.starId);
                if (library === MAIN) assert.equal(r.contentDigest, RELEASED_DIGESTS[r.starId], r.starId);
                assert.deepEqual(r.reasons, [], r.starId);
                assert.deepEqual(r.checks, { integrity: true, regression: true, aiVerification: true }, r.starId);
            } else {
                assert.deepEqual(r.reasons, [...committedRegression(r), expectedAiReason(entryOf.get(keyOfResult(r)))], r.starId);
                assert.deepEqual(r.checks, { integrity: true, regression: true, aiVerification: false }, r.starId);
            }
            assert.deepEqual(r.provenance, { sourceAuthentication: 'unverified' });
            assert.equal(r.rightsStatus, 'UNRESOLVED');
        }
        // Premise "nothing released", built from the committed files with every approval removed (in memory): every
        // record withheld, by its remaining latest decision.
        const stripped = withoutApprovals(inputs);
        const strippedEntries = new Map(JSON.parse(stripped.aiLedger).entries.map((e) => [keyOfEntry(library, e), e]));
        const unapproved = library.evaluator.evaluate(stripped);
        assert.deepEqual(unapproved.fileReasons, []);
        assert.deepEqual(unapproved.eligibleStarIds, []);
        for (const r of unapproved.records) {
            if (han.has(keyOfResult(r))) assertHanBlocked(r);
            else assert.deepEqual(r.reasons, [...committedRegression(r), expectedAiReason(strippedEntries.get(keyOfResult(r)))], r.starId);
        }
    }
});

test('a correctly hashed report naming another record cannot approve the target or disturb an approved peer', () => {
    const evaluation = evalSup({ approve: ['loc_ton'], edit: reviewWith({
        report: (r) => { r.starId = 'loc_ton'; },
        decision: (d) => { d.reportPath = aiReportPath(SUP.libraryId, STAR, d.reviewedDigest); }
    }) });
    assert.deepEqual(resultFor(evaluation, STAR).reasons, [REASONS.AI_REPORT_INCONSISTENT]);
    assert.deepEqual(evaluation.eligibleStarIds, ['loc_ton']);
    assert.deepEqual(resultFor(evaluation, 'loc_ton').reasons, []);
});

test('a fully valid synthetic AI approval releases that synthetic record only, with the unverified disclosure', () => {
    const evaluation = evalSup({ approve: [STAR] });
    assert.deepEqual(evaluation.eligibleStarIds, [STAR]);
    const result = resultFor(evaluation, STAR);
    assert.deepEqual(result.reasons, []);
    assert.deepEqual(result.checks, { integrity: true, regression: true, aiVerification: true });
    assert.deepEqual(result.provenance, { sourceAuthentication: 'unverified' });
    assert.equal(resultFor(evaluation, 'loc_ton').eligible, false);
    // Every record approved: all twelve released; and the main library through the committed packet.
    assert.deepEqual(evalSup({ approve: SUPPORTING_STAR_IDS }).eligibleStarIds, SUPPORTING_STAR_IDS);
    const main = mainAiReleaseEvaluator.evaluate(aiFixtureTexts(MAIN, readInputs().packet, { approve: ['tu_vi', 'pha_quan'] }));
    assert.deepEqual(main.eligibleStarIds, ['tu_vi', 'pha_quan']);
    // A NOT_APPLICABLE dimension and LOW / INFO findings under PASS do not block.
    const relaxed = reasonsOf({ edit: reviewWith({ report: (r) => {
        r.dimensions.disputes_and_gaps = { verdict: 'NOT_APPLICABLE', findings: [{ severity: 'INFO', text: 'No dispute recorded for this fixture.' }] };
        r.dimensions.vietnamese_accuracy.findings.push({ severity: 'LOW', text: 'Minor wording preference.', locator: 'overview[0]' });
    } }) });
    assert.deepEqual(relaxed, []);
});

test('each single decision defect withholds the record with its own reason', () => {
    const cases = [
        ['no decision', {}, REASONS.AI_NO_DECISION],
        ['rejected', { report: (r) => { r.decision = 'rejected'; } }, REASONS.AI_REJECTED],
        ['unknown key', { decision: (d) => { d.approvedBy = 'x'; } }, REASONS.AI_DECISION_UNKNOWN_KEY],
        ['malformed sha', { decision: (d) => { d.reportSha256 = 'x'; } }, REASONS.AI_DECISION_MALFORMED],
        ['malformed dimension key', { decision: (d) => { delete d.dimensions.source_fidelity; } }, REASONS.AI_DECISION_MALFORMED],
        ['malformed verdict', { decision: (d) => { d.dimensions.source_fidelity = 'OK'; } }, REASONS.AI_DECISION_MALFORMED],
        ['note too long', { decision: (d) => { d.note = 'n'.repeat(2001); } }, REASONS.AI_DECISION_MALFORMED],
        ['invalid time', { reviewedAt: '2026-02-30T00:00:00Z' }, REASONS.AI_TIMESTAMP_INVALID],
        ['before the profile', { reviewedAt: '2025-12-31T00:00:00Z' }, REASONS.AI_TIMESTAMP_BEFORE_PROFILE],
        ['dimension failed', { report: (r) => { r.dimensions.polarity_preservation = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'Softened.' }] }; } }, REASONS.AI_DIMENSION_FAILED],
        ['domain-only Astra cannot replace the editorial reviewer', { report: (r) => { r.model = 'gpt-6.3-astra'; } }, REASONS.AI_MODEL_MISMATCH],
        ['model mismatch', { report: (r) => { r.model = 'fixture-model-2'; } }, REASONS.AI_MODEL_MISMATCH],
        ['digest mismatch', { report: (r) => { r.reviewedDigest = 'f'.repeat(64); } }, REASONS.AI_DIGEST_MISMATCH],
        ['report path', { decision: (d) => { d.reportPath = 'docs/knowledge/releases/supporting-stars-v1/ai-reviews/other.json'; } }, REASONS.AI_REPORT_PATH_INVALID],
        ['report missing', { keepReport: false }, REASONS.AI_REPORT_MISSING],
        ['report hash', { decision: (d) => { d.reportSha256 = 'a'.repeat(64); } }, REASONS.AI_REPORT_HASH_MISMATCH],
        ['report inconsistent (decision)', { report: (r) => { r.decision = 'rejected'; }, decision: (d) => { d.decision = 'approved'; } }, REASONS.AI_REPORT_INCONSISTENT],
        ['report inconsistent (verdict)', { report: (r) => { r.dimensions.source_fidelity.verdict = 'NOT_APPLICABLE'; }, decision: (d) => { d.dimensions.source_fidelity = 'PASS'; } }, REASONS.AI_REPORT_INCONSISTENT],
        ['report inconsistent (time)', { decision: (d) => { d.reviewedAt = '2026-06-02T00:00:00Z'; } }, REASONS.AI_REPORT_INCONSISTENT],
        ['HIGH finding under PASS', { report: (r) => { r.dimensions.source_fidelity.findings.push({ severity: 'HIGH', text: 'Invented claim.' }); } }, REASONS.AI_REPORT_INCONSISTENT],
        ['MEDIUM finding under NOT_APPLICABLE', { report: (r) => { r.dimensions.disputes_and_gaps = { verdict: 'NOT_APPLICABLE', findings: [{ severity: 'MEDIUM', text: 'Gap.' }] }; } }, REASONS.AI_REPORT_INCONSISTENT],
        ['report claims a status', { report: (r) => { r.unresolved.rights = 'CLEARED'; } }, REASONS.AI_REPORT_CLAIMS_STATUS],
        ['report claims authentication', { report: (r) => { r.unresolved.sourceAuthentication = 'AUTHENTICATED'; } }, REASONS.AI_REPORT_CLAIMS_STATUS],
        ['report malformed (extra key)', { report: (r) => { r.approvedForPublication = true; } }, REASONS.AI_REPORT_MALFORMED],
        ['report malformed (severity)', { report: (r) => { r.dimensions.source_fidelity.findings.push({ severity: 'CRITICAL', text: 'x' }); } }, REASONS.AI_REPORT_MALFORMED],
        ['approval without provenance evidence', { report: (r) => { delete r.provenanceEvidence; } }, REASONS.AI_PROVENANCE_EVIDENCE_MISSING],
        ['approval with blank provenance evidence', { report: (r) => { r.provenanceEvidence = '   '; } }, REASONS.AI_PROVENANCE_EVIDENCE_MISSING],
        ['provenance evidence not a string', { report: (r) => { r.provenanceEvidence = ['x']; } }, REASONS.AI_REPORT_MALFORMED]
    ];
    for (const [label, edit, reason] of cases) {
        const options = label === 'no decision' ? {} : { edit: reviewWith(edit) };
        assert.deepEqual(reasonsOf(options), [reason], label);
    }
    // A report text that is not JSON (but hashes as recorded) is malformed.
    const broken = aiFixtureTexts(SUP, PACKET, { approve: [STAR] });
    const ledger = JSON.parse(broken.aiLedger);
    const decision = ledger.entries.find((e) => e.starId === STAR).aiVerification[0];
    broken.reports[decision.reportPath] = '{ not json';
    decision.reportSha256 = reportSha256Of('{ not json');
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...broken, aiLedger: serialize(ledger) }), STAR).reasons, [REASONS.AI_REPORT_MALFORMED]);
});

test('profile defects: unknown, not AI, not authorized by the owner, lacking the role, rubric, future-dated', () => {
    const withProfile = (profile, humans = []) => reasonsOf({ approve: [STAR], profiles: [profile], humans });
    assert.deepEqual(reasonsOf({ approve: [STAR], profiles: [] }), [REASONS.AI_PROFILE_UNKNOWN], 'the committed (empty) registry');
    assert.deepEqual(withProfile({ ...FIXTURE_PROFILE, kind: 'human' }), [REASONS.AI_PROFILE_NOT_AI]);
    assert.deepEqual(withProfile(withRegistration(FIXTURE_PROFILE, { addedBy: 'stranger' })), [REASONS.AI_PROFILE_NOT_AUTHORIZED], 'not added by the owner');
    assert.deepEqual(withProfile(withRegistration(FIXTURE_PROFILE, { addedBy: 'fixture-ai-reviewer' })), [REASONS.AI_PROFILE_NOT_AUTHORIZED], 'self-addition');
    const editor = { ...FIXTURE_OWNER, reviewerId: 'fixture-editor', githubLogin: 'fixture-editor', roles: ['vietnamese_editorial'] };
    assert.deepEqual(withProfile(withRegistration(FIXTURE_PROFILE, { addedBy: 'fixture-editor' }), [editor]), [REASONS.AI_PROFILE_NOT_AUTHORIZED], 'added by a human who is not a product owner');
    assert.deepEqual(withProfile(withRegistration(FIXTURE_PROFILE, { addedBy: 'fixture-owner' }), [FIXTURE_OWNER]), [], 'added by an authorized human product owner');
    assert.deepEqual(withProfile(withRegistration(FIXTURE_PROFILE, { addedBy: 'fixture-owner', registeredAt: '2025-12-01T00:00:00Z' }), [FIXTURE_OWNER]), [REASONS.AI_PROFILE_NOT_AUTHORIZED], 'added before the owner was');
    assert.deepEqual(withProfile(withRegistration(FIXTURE_PROFILE, { addedBy: 'fixture-owner' }), [{ ...FIXTURE_OWNER, addedBy: 'stranger' }]), [REASONS.AI_PROFILE_NOT_AUTHORIZED], 'an unauthorized owner authorizes nobody');
    assert.deepEqual(withProfile({ ...FIXTURE_PROFILE, roles: ['ai_translation'] }), [REASONS.AI_PROFILE_LACKS_ROLE]);
    // The decision names the profile's rubric; a rubric other than b3-ai-editorial-rubric/1 is not this policy's.
    const other = { ...FIXTURE_PROFILE, rubricVersion: 'b3-ai-editorial-rubric/2' };
    assert.deepEqual(reasonsOf({ profiles: [other], edit: reviewWith({ profile: other }) }), [REASONS.AI_RUBRIC_MISMATCH]);
    assert.deepEqual(reasonsOf({ edit: reviewWith({ report: (r) => { r.rubricVersion = 'b3-ai-editorial-rubric/2'; } }) }), [REASONS.AI_RUBRIC_MISMATCH]);
    // Future-dated: a decision after the build time, a profile added after the build time.
    const texts = aiFixtureTexts(SUP, PACKET, { approve: [STAR] });
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...texts, now: Date.parse(AT) }), STAR).reasons, [], 'a decision at the build instant is fine');
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...texts, now: Date.parse(AT) - 1 }), STAR).reasons, [REASONS.AI_TIMESTAMP_IN_FUTURE]);
    const late = withRegistration(FIXTURE_PROFILE, { registeredAt: '2026-07-01T00:00:00Z' });
    const lateTexts = aiFixtureTexts(SUP, PACKET, { profiles: [late], edit: reviewWith({ profile: late, reviewedAt: '2026-08-01T00:00:00Z' }) });
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...lateTexts, now: Date.parse('2026-08-01T00:00:00Z') }), STAR).reasons, []);
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...lateTexts, now: Date.parse('2026-06-15T00:00:00Z') }), STAR).reasons, [REASONS.AI_TIMESTAMP_IN_FUTURE]);
    assert.equal(isOwnerAt('HPTBEE', ADDED, new Map()), true, 'the bootstrap owner, any case');
    assert.equal(isOwnerAt('hptbee', 'yesterday', new Map()), false);
});

// ---- Revision 3 (b3-release-policy/3): registry b3.ai-reviewers/2, recorded owner delegation, escalation tier.
const delegatedReview = (profile = DELEGATED_PROFILE, extra = {}) => reviewWith({ profile, reviewedAt: DELEGATED_REVIEW_AT, ...extra });
const withDelegated = (profile, extra = {}) => reasonsOf({ profiles: [profile], edit: delegatedReview(profile, extra) });

test('revision 3: a delegated registration under OD-P2-02 is authorized only within the recorded delegation', () => {
    assert.equal(RELEASE_POLICY, 'b3-release-policy/3');
    assert.deepEqual(Object.keys(RECORDED_DELEGATIONS), ['OD-P2-02', 'OD-REV-FABLE52-01', 'OD-REV-CARBON-01', 'OD-REV-DEFAULT-AGY-01']); // OD-REV-FABLE52-01: aiReviewerFable52.test.mjs; OD-REV-CARBON-01/OD-REV-DEFAULT-AGY-01: aiReviewerCarbonMedium.test.mjs
    assert.deepEqual(RECORDED_DELEGATIONS['OD-P2-02'].models, ['claude-opus-5-5', 'claude-fable-5-1', 'claude-sonnet-5-5']);
    assert(Object.isFrozen(RECORDED_DELEGATIONS) && Object.isFrozen(RECORDED_DELEGATIONS['OD-P2-02']) && Object.isFrozen(RECORDED_DELEGATIONS['OD-P2-02'].models));
    // Valid: a delegated registration, and a valid owner record.
    assert.deepEqual(withDelegated(DELEGATED_PROFILE), [], 'delegated registration');
    assert.deepEqual(reasonsOf({ approve: [STAR] }), [], 'owner record by the bootstrap owner');
    const registry = readAiReviewers(aiReviewersText([DELEGATED_PROFILE, FIXTURE_PROFILE]), new Map()).value;
    assert.equal(registry.get(DELEGATED_PROFILE.profileId).authorized, true);
    assert.equal(registry.get(DELEGATED_PROFILE.profileId).registeredAt, DELEGATED_AT);
    // Not authorized (the profile reads, but any decision by it is withheld with AI_PROFILE_NOT_AUTHORIZED).
    const notAuthorized = [
        ['a model not on the allowlist', withRegistration(DELEGATED_PROFILE, {}, { model: 'claude-haiku-4-5' }), /model claude-haiku-4-5 is not on the allowlist/],
        ['the wrong provider', withRegistration(DELEGATED_PROFILE, {}, { provider: 'openai' }), /provider openai is not covered/],
        ['an unknown decision id', withRegistration(DELEGATED_PROFILE, { decisionId: 'OD-P9-99' }), /unknown delegation OD-P9-99/],
        ['registered before the delegation took effect', withRegistration(DELEGATED_PROFILE, { registeredAt: '2026-10-23T23:59:59Z' }), /before delegation OD-P2-02 took effect/],
        ['registered by something that is not an AI agent', withRegistration(DELEGATED_PROFILE, { registeredBy: { kind: 'human', agent: 'claude-code', model: 'claude-opus-5-5' } }), /recorded as made by an AI agent/],
        ['a registering agent model not on the allowlist', withRegistration(DELEGATED_PROFILE, { registeredBy: { kind: 'ai-agent', agent: 'other-agent', model: 'gpt-x' } }), /registering agent model gpt-x/],
        ['an owner record falsely attributed to a non-owner login', withRegistration(FIXTURE_PROFILE, { addedBy: 'someone-else' }), /owner record by someone-else, who is not the bootstrap owner/]
    ];
    for (const [label, profile, message] of notAuthorized) {
        const read = readAiReviewers(aiReviewersText([profile]), new Map());
        assert.equal(read.reason, undefined, label);
        assert.equal(read.value.get(profile.profileId).authorized, false, label);
        assert.match(read.value.get(profile.profileId).authorizationProblem, message, label);
        assert.match(registrationProblem(profile, new Map()), message, label);
        const reasons = profile.registration.basis === 'OWNER_DELEGATION' ? withDelegated(profile) : reasonsOf({ approve: [STAR], profiles: [profile] });
        assert.deepEqual(reasons, [REASONS.AI_PROFILE_NOT_AUTHORIZED], label);
    }
    // registeredAt in the future (relative to the build time).
    const texts = aiFixtureTexts(SUP, PACKET, { profiles: [DELEGATED_PROFILE], edit: delegatedReview() });
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...texts, now: Date.parse('2026-10-24T03:00:00Z') }), STAR).reasons, []);
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...texts, now: Date.parse('2026-10-24T00:30:00Z') }), STAR).reasons, [REASONS.AI_TIMESTAMP_IN_FUTURE]);
    // A review dated before the registration.
    assert.deepEqual(reasonsOf({ profiles: [DELEGATED_PROFILE], edit: reviewWith({ profile: DELEGATED_PROFILE, reviewedAt: '2026-10-24T00:30:00Z' }) }), [REASONS.AI_TIMESTAMP_BEFORE_PROFILE]);
});

// Pending owner authorization is not publication eligibility. These are deliberately
// synthetic controls, not evidence of any provider, completed task or actual review.
test('pending Astra editorial activation refuses catalog-only identity and self-asserted report provenance', () => {
    const models = ['gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6-astra'];
    for (const base of [FIXTURE_PROFILE, DELEGATED_PROFILE]) {
        for (const model of models) {
            // Test every currently allowed provider as well as an invented OpenAI claim.
            for (const provider of [...REVIEWER_MODEL_POLICY.providers, 'openai']) {
                for (const tier of ['default', 'escalation']) {
                    const profile = { ...base, model, provider, tier };
                    const read = readAiReviewers(aiReviewersText([profile]), new Map());
                    assert.equal(read.value.get(profile.profileId).authorized, false, `${model} / ${provider} / ${tier}`);
                }
            }
            for (const provider of [null, undefined]) {
                assert.equal(readAiReviewers(aiReviewersText([{ ...base, model, provider }]), new Map()).reason,
                    REASONS.AI_REVIEWERS_MALFORMED);
            }
        }
    }
    const astra = { ...FIXTURE_PROFILE, model: 'gpt-6.3-astra', provider: 'openai' };
    assert.deepEqual(reasonsOf({
        profiles: [astra], edit: ({ review }) => review(STAR, { profile: astra,
            edit: report => { report.provenanceEvidence = 'TEST FIXTURE: claimed completed Dot task, no verified identity'; } })
    }), [REASONS.AI_PROFILE_NOT_AUTHORIZED]);

    const carbon = { ...FIXTURE_PROFILE, model: 'gemini-4-carbon-high', provider: 'google' };
    assert.deepEqual(reasonsOf({
        profiles: [carbon], edit: ({ review }) => review(STAR, { profile: carbon })
    }), [], 'already allowed Carbon High default fixture remains eligible');
});

test('revision 3 review: one model policy for every basis, tiers bound to models, kind ai, agent names', () => {
    const authorization = (profile) => readAiReviewers(aiReviewersText([profile]), new Map()).value.get(profile.profileId);
    const owner = (extra) => ({ ...FIXTURE_PROFILE, ...extra });
    const delegated = (extra) => ({ ...DELEGATED_PROFILE, ...extra });
    assert(Object.isFrozen(REVIEWER_MODEL_POLICY) && Object.isFrozen(REVIEWER_MODEL_POLICY.tiers) && Object.isFrozen(REVIEWER_MODEL_POLICY.tiers.default));
    // OD-P2-02 records the policy of its date (frozen), so a later widening of REVIEWER_MODEL_POLICY never widens it.
    assert.deepEqual(RECORDED_DELEGATIONS['OD-P2-02'].modelPolicy.tiers, { default: ['claude-opus-5-5', 'claude-sonnet-5-5'], escalation: ['claude-fable-5-1'] });
    // M1: the OWNER_RECORD path no longer bypasses the allowlist.
    for (const [label, make] of [['owner record', owner], ['delegation', delegated]]) {
        const bad = authorization(make({ provider: 'openai', model: 'gpt-9' }));
        assert.equal(bad.authorized, false, label);
        assert.match(bad.authorizationProblem, /provider openai is not covered by the reviewer model policy/, label);
        assert.match(authorization(make({ model: 'claude-haiku-4-5' })).authorizationProblem, /model claude-haiku-4-5 is not on the allowlist of the reviewer model policy/, label);
        // No Astra slug can enter the official registry through any already eligible editorial provider.
        for (const model of ['gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6-astra']) {
            for (const provider of REVIEWER_MODEL_POLICY.providers) {
                const candidate = authorization(make({ model, provider }));
                assert.equal(candidate.authorized, false);
                assert.match(candidate.authorizationProblem, /not on the allowlist|not covered/);
            }
        }
        // M2: every bad pairing refused, both good ones accepted.
        for (const [tier, model, ok] of [['default', 'claude-opus-5-5', true], ['default', 'claude-sonnet-5-5', true], ['escalation', 'claude-fable-5-1', true],
            ['default', 'claude-fable-5-1', false], ['escalation', 'claude-opus-5-5', false], ['escalation', 'claude-sonnet-5-5', false]]) {
            const read = authorization(make({ tier, model }));
            assert.equal(read.authorized, ok, `${label}: ${tier} + ${model}`);
            if (!ok) assert.match(read.authorizationProblem, new RegExp(`model ${model} is not allowed for tier ${tier}`), `${label}: ${tier} + ${model}`);
        }
        // L2: kind must be ai for authorization.
        assert.match(authorization(make({ kind: 'service' })).authorizationProblem, /kind service is not ai/, label);
        assert.match(registrationProblem(make({ kind: 'human' }), new Map()), /kind human is not ai/, label);
    }
    // Fable registered as default would skip escalationReason: refused, so any decision by it is withheld.
    assert.deepEqual(withDelegated(delegated({ model: 'claude-fable-5-1' })), [REASONS.AI_PROFILE_NOT_AUTHORIZED]);
    assert.deepEqual(reasonsOf({ approve: [STAR], profiles: [owner({ provider: 'openai', model: 'gpt-9' })] }), [REASONS.AI_PROFILE_NOT_AUTHORIZED], 'owner record outside the policy');
    // L1: the registering agent is a lower-case slug and none of its tokens is a human login, id or the owner.
    const humans = readReviewers(humanReviewersText([FIXTURE_OWNER]), undefined).value;
    const agentReason = (agent) => readAiReviewers(aiReviewersText([withRegistration(DELEGATED_PROFILE, { registeredBy: { kind: 'ai-agent', agent, model: 'claude-opus-5-5' } })]), humans).reason ?? null;
    for (const agent of ['hptbee ', '@hptbee', 'hptbee (owner)', 'hptbee', 'HPTBEE', 'claude-hptbee', 'fixture-owner', 'agent-fixture-owner-x', 'Claude-Code', 'cc', '-claude', 'claude_code', 'x'.repeat(65)]) {
        assert.equal(agentReason(agent), REASONS.AI_REVIEWERS_MALFORMED, JSON.stringify(agent));
    }
    for (const agent of ['claude-code', 'codex-cli', 'b3-release-bot']) assert.equal(agentReason(agent), null, agent);
});

test('revision 3: registry shape, b3.ai-reviewers/1 rejected, malformed registrations are file-level', () => {
    const fileReasonOf = (aiReviewers) => supportingAiReleaseEvaluator.evaluate({ ...aiFixtureTexts(SUP, PACKET, { approve: [STAR] }), aiReviewers }).fileReasons;
    const legacy = serialize({ schema: 'b3.ai-reviewers/1', policy: 'x', profiles: [{ profileId: 'fixture-old', kind: 'ai', provider: 'p', model: 'm', rubricVersion: AI_RUBRIC_VERSION, roles: ['ai_editorial_verification'], addedBy: 'hptbee', addedAt: ADDED }] });
    assert.deepEqual(fileReasonOf(legacy), [REASONS.AI_REVIEWERS_MALFORMED], 'the /1 schema is no longer read');
    assert.deepEqual(fileReasonOf(serialize({ schema: 'b3.ai-reviewers/1', policy: 'x', profiles: [] })), [REASONS.AI_REVIEWERS_MALFORMED], 'an empty /1 file too');
    assert.deepEqual(fileReasonOf(null), [REASONS.AI_REVIEWERS_MISSING]);
    assert.deepEqual(fileReasonOf('{'), [REASONS.AI_REVIEWERS_MALFORMED]);
    assert.deepEqual(fileReasonOf(aiReviewersText([DELEGATED_PROFILE, DELEGATED_PROFILE])), [REASONS.AI_REVIEWERS_DUPLICATE]);
    const malformed = [
        ['a delegation carrying addedBy', withRegistration(DELEGATED_PROFILE, { addedBy: 'hptbee' })],
        ['an owner record without addedBy', { ...FIXTURE_PROFILE, registration: { basis: 'OWNER_RECORD', registeredAt: ADDED } }],
        ['an owner record carrying a decision id', withRegistration(FIXTURE_PROFILE, { decisionId: 'OD-P2-02' })],
        ['an unknown basis', withRegistration(DELEGATED_PROFILE, { basis: 'SELF' })],
        ['a registering agent named as a human', withRegistration(DELEGATED_PROFILE, { registeredBy: { kind: 'ai-agent', agent: 'hptbee', model: 'claude-opus-5-5' } })],
        ['registeredBy with an extra key', withRegistration(DELEGATED_PROFILE, { registeredBy: { ...DELEGATED_PROFILE.registration.registeredBy, onBehalfOf: 'hptbee' } })],
        ['an invalid registeredAt', withRegistration(DELEGATED_PROFILE, { registeredAt: '2026-02-30T00:00:00Z' })],
        ['a missing tier', (({ tier, ...rest }) => rest)(DELEGATED_PROFILE)],
        ['an unknown tier', { ...DELEGATED_PROFILE, tier: 'senior' }],
        ['a legacy addedBy at the top level', { ...DELEGATED_PROFILE, addedBy: 'hptbee' }],
        ['a profile id that is a human login', { ...DELEGATED_PROFILE, profileId: 'hptbee' }]
    ];
    for (const [label, profile] of malformed) assert.deepEqual(fileReasonOf(aiReviewersText([profile])), [REASONS.AI_REVIEWERS_MALFORMED], label);
    // The committed registry is /2 and holds exactly the activated, delegated profiles.
    assertCommittedRegistry(assert, readInputs().aiReviewers);
});

test('revision 3: an escalation-tier review must state its escalationReason', () => {
    const escalation = { ...DELEGATED_PROFILE, profileId: 'fixture-escalation-reviewer', model: 'claude-fable-5-1', tier: 'escalation' };
    assert.deepEqual(withDelegated(escalation), [], 'with a reason (the fixture report states one)');
    assert.deepEqual(withDelegated(escalation, { report: (r) => { delete r.escalationReason; } }), [REASONS.AI_ESCALATION_REASON_MISSING]);
    assert.deepEqual(withDelegated(escalation, { report: (r) => { r.escalationReason = '   '; } }), [REASONS.AI_ESCALATION_REASON_MISSING]);
    assert.deepEqual(withDelegated(escalation, { report: (r) => { r.escalationReason = '<escalation tier only: the criterion>'; } }), [REASONS.AI_REPORT_PLACEHOLDER]);
    assert.deepEqual(withDelegated(escalation, { report: (r) => { r.escalationReason = 7; } }), [REASONS.AI_REPORT_MALFORMED]);
    // Optional for a default-tier profile; when given it must still not be a placeholder.
    assert.deepEqual(withDelegated(DELEGATED_PROFILE, { report: (r) => { r.escalationReason = 'Second opinion on a disputed span.'; } }), []);
    assert.deepEqual(withDelegated(DELEGATED_PROFILE, { report: (r) => { r.escalationReason = '<todo>'; } }), [REASONS.AI_REPORT_PLACEHOLDER]);
});

test('revision 3: one profile serves all three libraries; registration alone releases nothing (14, every supporting, 161 withheld)', async () => {
    const { contextualAiReleaseEvaluator } = await import('../src/knowledge/contextualRelease/contextualReleasePolicy.js');
    const { CONTEXTUAL_LIBRARY, deriveContextualRelease, readContextualInputs } = await import('../scripts/buildContextualRelease.mjs');
    const registered = aiReviewersText([DELEGATED_PROFILE]);
    const now = Date.now(); // after every committed decision (the committed main and supporting reviews)
    const contextual = readContextualInputs();
    // Registration alone, over a clean ledger (the committed main and supporting ledgers with their approvals removed,
    // in memory): every record of every library withheld.
    for (const [label, evaluator, texts, count] of [['main', MAIN.evaluator, withoutApprovals(readInputs()), 14], ['supporting', SUP.evaluator, withoutApprovals(readSupportingInputs()), SUP.evaluator.recordKeys.length], ['contextual', contextualAiReleaseEvaluator, contextual, 161]]) {
        const evaluation = evaluator.evaluate({ ...texts, aiReviewers: registered, now });
        assert.deepEqual(evaluation.fileReasons, [], label);
        assert.deepEqual(evaluation.eligibleStarIds, [], label);
        assert.equal(evaluation.records.length, count, label);
        const han = label === 'supporting' ? hanBearingIds(texts.packet) : new Set();
        for (const r of evaluation.records) {
            if (han.has(keyOfResult(r))) { assertHanBlocked(r); continue; }
            assert.deepEqual(r.reasons.slice(0,-1),committedRegression(r),r.starId);
            assert.ok([REASONS.AI_NO_DECISION,REASONS.AI_REJECTED].includes(r.reasons.at(-1)),r.starId);
        }
    }
    const candidates = deriveContextualRelease({ ...contextual, aiReviewers: registered }, { now }).artifact.candidates;
    assert.equal(candidates.length, 161);
    assert(candidates.every((c) => c.publication === 'withheld'));
    // The same delegated profile approves one record in each library.
    const review = (id) => ({ review }) => { review(id, { profile: DELEGATED_PROFILE, reviewedAt: DELEGATED_REVIEW_AT }); };
    const main = aiFixtureTexts(MAIN, readInputs().packet, { profiles: [DELEGATED_PROFILE], edit: review('tu_vi') });
    assert.deepEqual(MAIN.evaluator.evaluate({ ...main, now }).eligibleStarIds, ['tu_vi']);
    const sup = aiFixtureTexts(SUP, PACKET, { profiles: [DELEGATED_PROFILE], edit: review(STAR) });
    assert.deepEqual(SUP.evaluator.evaluate({ ...sup, now }).eligibleStarIds, [STAR]);
    const candidate = contextual.derivation.packet.records[0].starId;
    const ctx = aiFixtureTexts(CONTEXTUAL_LIBRARY, contextual.derivation.packetText, { profiles: [DELEGATED_PROFILE], edit: review(candidate) });
    assert.deepEqual(contextualAiReleaseEvaluator.evaluate({ ...ctx, now }).eligibleStarIds, [candidate]);
});

test('decision order: the latest decision rules; a tie, a reversal or a second review of the same digest is invalid', () => {
    // `firstDigest` defaults to an older (other) digest: one review per (record, digest).
    const twice = (first, second, { firstDigest = 'e'.repeat(64) } = {}) => ({ entry, reports, digestOf }) => {
        for (const [[decision, reviewedAt], digest] of [[first, firstDigest ?? digestOf(STAR)], [second, digestOf(STAR)]]) {
            const r = fixtureReview(SUP.libraryId, STAR, digest, { decision, reviewedAt, edit: (rep) => { if (decision === 'rejected') rep.dimensions.source_fidelity = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'x' }] }; } });
            entry(STAR).aiVerification.push(r.decision);
            reports[r.path] = r.text;
        }
    };
    assert.deepEqual(reasonsOf({ edit: twice(['rejected', '2026-05-01T00:00:00Z'], ['approved', AT]) }), [], 'approval of new content after a rejection');
    assert.deepEqual(reasonsOf({ edit: twice(['approved', '2026-05-01T00:00:00Z'], ['rejected', AT]) }), [REASONS.AI_REJECTED], 'a later rejection withdraws');
    assert.deepEqual(reasonsOf({ edit: twice(['rejected', AT], ['approved', AT]) }), [REASONS.AI_DECISION_ORDER_INVALID], 'tie');
    assert.deepEqual(reasonsOf({ edit: twice(['rejected', '2026-07-01T00:00:00Z'], ['approved', AT]) }), [REASONS.AI_DECISION_ORDER_INVALID], 'reversed');
    // LOW-5: an earlier decision for the same digest (or the same report path) withholds: review shopping on one digest.
    const sameDigest = REASONS.AI_DUPLICATE_REVIEW;
    assert.deepEqual(reasonsOf({ edit: twice(['rejected', '2026-05-01T00:00:00Z'], ['approved', AT], { firstDigest: null }) }), [sameDigest], 'rejected, then approved, same digest');
    const sameDigestEdit = ({ entry, reports, digestOf }) => {
        const r = fixtureReview(SUP.libraryId, STAR, digestOf(STAR), { reviewedAt: '2026-05-01T00:00:00Z' });
        entry(STAR).aiVerification.push(r.decision); reports[r.path] = r.text;
        const again = fixtureReview(SUP.libraryId, STAR, digestOf(STAR));
        entry(STAR).aiVerification.push(again.decision);
    };
    assert.deepEqual(reasonsOf({ edit: sameDigestEdit }), [sameDigest], 'approved twice');
    const samePath = ({ entry, reports, digestOf }) => {
        const r = fixtureReview(SUP.libraryId, STAR, 'e'.repeat(64), { reviewedAt: '2026-05-01T00:00:00Z' });
        entry(STAR).aiVerification.push({ ...r.decision, reportPath: aiReportPath(SUP.libraryId, STAR, digestOf(STAR)) });
        const latest = fixtureReview(SUP.libraryId, STAR, digestOf(STAR));
        entry(STAR).aiVerification.push(latest.decision); reports[latest.path] = latest.text;
    };
    assert.deepEqual(reasonsOf({ edit: samePath }), [sameDigest], 'an earlier decision claims the same report path');
    // A malformed earlier decision poisons the list.
    assert.deepEqual(reasonsOf({ edit: (ctx) => { ctx.entry(STAR).aiVerification.push({ decision: 'approved' }); reviewWith()(ctx); } }), [REASONS.AI_DECISION_MALFORMED]);
});

test('digest binding: a content change voids the AI approval until the new digest is verified', () => {
    const approved = aiFixtureTexts(SUP, PACKET, { approve: ['van_khuc', 'thien_ma'] });
    const packet = syntheticPacket();
    const record = packet.records.find((r) => r.starId === 'van_khuc');
    const before = record.contentDigest;
    record.editorial.unfavourableVi = [`${record.editorial.unfavourableVi[0]} Câu bổ sung.`];
    withDerived(record);
    assert.notEqual(record.contentDigest, before);
    const changed = serialize(packet);
    const stale = supportingAiReleaseEvaluator.evaluate({ ...approved, packet: changed });
    assert.deepEqual(resultFor(stale, 'van_khuc').reasons, [REASONS.AI_LEDGER_ENTRY_STALE, REASONS.AI_DIGEST_MISMATCH]);
    // After --sync-ledger the identity is current, the old approval still names the old digest.
    const ledger = JSON.parse(approved.aiLedger);
    const entry = ledger.entries.find((e) => e.starId === 'van_khuc');
    entry.contentDigest = record.contentDigest;
    const synced = { ...approved, packet: changed, aiLedger: serialize(ledger) };
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate(synced), 'van_khuc').reasons, [REASONS.AI_DIGEST_MISMATCH]);
    assert.equal(resultFor(supportingAiReleaseEvaluator.evaluate(synced), 'thien_ma').eligible, true, 'other records keep their approvals');
    const fresh = fixtureReview(SUP.libraryId, 'van_khuc', record.contentDigest, { reviewedAt: '2026-07-01T00:00:00Z' });
    entry.aiVerification.push(fresh.decision);
    const reverified = supportingAiReleaseEvaluator.evaluate({ ...synced, aiLedger: serialize(ledger), reports: { ...approved.reports, [fresh.path]: fresh.text } });
    assert.deepEqual(reverified.eligibleStarIds, ['van_khuc', 'thien_ma']);
    assert.notEqual(fresh.path, approved.reports[Object.keys(approved.reports)[0]], 'one report per (record, digest)');
});

test('integrity and identity: tampered records and ledger entries withhold', () => {
    const tamper = (edit) => {
        const packet = syntheticPacket(); edit(packet.records.find((r) => r.starId === STAR));
        return resultFor(evalSup({ approve: [STAR] }, { packet: serialize(packet) }), STAR).reasons;
    };
    assert(tamper((r) => { r.recordId = 'star-library-v2.da_la'; }).includes(REASONS.RECORD_MALFORMED));
    assert(tamper((r) => { r.publicContent.sections[0].paragraphs[0] = 'Văn bản bị sửa trực tiếp.'; }).includes(REASONS.CONTENT_DIGEST_INVALID));
    const missing = syntheticPacket(); missing.records = missing.records.filter((r) => r.starId !== STAR);
    assert.deepEqual(resultFor(evalSup({ approve: [STAR] }, { packet: serialize(missing) }), STAR).reasons, [REASONS.RECORD_MISSING]);
    const noEntry = (() => { const t = aiFixtureTexts(SUP, PACKET, { approve: [STAR] }); const l = JSON.parse(t.aiLedger); l.entries = l.entries.filter((e) => e.starId !== STAR); return serialize(l); })();
    const partial = evalSup({ approve: [STAR, 'loc_ton'] }, { aiLedger: noEntry });
    assert.deepEqual(resultFor(partial, STAR).reasons, [REASONS.AI_LEDGER_ENTRY_MISSING]);
    const staleLedger = (() => { const t = aiFixtureTexts(SUP, PACKET, { approve: [STAR] }); const l = JSON.parse(t.aiLedger); l.entries.find((e) => e.starId === STAR).editorialVersion = 'other'; return { ...t, aiLedger: serialize(l) }; })();
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate(staleLedger), STAR).reasons, [REASONS.AI_LEDGER_ENTRY_STALE]);
});

test('regression validation: certain predictions, raw ids and markup are caught on every served string', () => {
    // Direct text checks.
    assert.deepEqual(textRegressionReasons('Bạn sẽ chết sớm.'), [REASONS.REGRESSION_PREDICTION]);
    assert.deepEqual(textRegressionReasons('Theo sách cổ, sao tu_vi chủ về quý hiển.'), [REASONS.REGRESSION_RAW_ID]);
    assert.deepEqual(textRegressionReasons('Sách cổ xem đây là dấu hiệu thọ không dài theo quan niệm truyền thống.'), [], 'framed classical symbolism is fine');
    for (const markup of ['Đoạn **đậm**.', 'Đoạn `mã`.', 'Đoạn &amp; ký tự.', 'Xem [nguồn](https://x.y).', 'Đoạn​ẩn.', 'Đoạn‮đảo.', 'Đoạn\u0085C1.']) {
        assert.deepEqual(textRegressionReasons(markup), [REASONS.REGRESSION_MARKUP], JSON.stringify(markup));
    }
    // Through the evaluator, with a fresh valid approval of the edited content (so only regression can withhold).
    const run = (field, value) => {
        const packet = syntheticPacket();
        const record = packet.records.find((r) => r.starId === STAR);
        if (field === 'theme') record.themes[0].labelVi = value; else if (field === 'alias') record.aliases = [{ name: value, kind: 'spelling' }]; else record.editorial[field] = value;
        withDerived(record);
        const text = serialize(packet);
        return resultFor(supportingAiReleaseEvaluator.evaluate(aiFixtureTexts(SUP, text, { approve: [STAR] })), STAR);
    };
    const prediction = run('unfavourableVi', ['Bạn sẽ chết sớm.']);
    assert.deepEqual(prediction.reasons, [REASONS.REGRESSION_PREDICTION]);
    assert.deepEqual(prediction.checks, { integrity: true, regression: false, aiVerification: true }, 'a passing AI review does not override regression');
    assert.deepEqual(run('overviewVi', 'Sao da_la thuộc nhóm sát tinh theo sách cổ.').reasons, [REASONS.REGRESSION_RAW_ID]);
    assert.deepEqual(run('theme', 'Chủ đề tu_vi').reasons, [REASONS.REGRESSION_RAW_ID], 'theme labels are served');
    assert.deepEqual(run('alias', 'Bí danh **đậm**').reasons, [REASONS.REGRESSION_MARKUP], 'aliases are served');
    assert.deepEqual(run('conditionsVi', 'Điều kiện​ ẩn.').reasons, [REASONS.REGRESSION_MARKUP]);
    // Main stars: paragraphs and fact labels.
    const main = JSON.parse(readInputs().packet);
    const tuVi = main.records.find((r) => r.starId === 'tu_vi');
    tuVi.editorial.summaryVi = 'Người có sao này chắc chắn sẽ chết sớm.';
    tuVi.publicContent = buildPublicContent(tuVi); tuVi.contentDigest = contentDigestOf(tuVi.publicContent);
    const mainText = serialize(main);
    const mainResult = resultFor(mainAiReleaseEvaluator.evaluate(aiFixtureTexts(MAIN, mainText, { approve: ['tu_vi'], edit: ({ ledger }) => { ledger.entries[0].contentDigest = tuVi.contentDigest; } })), 'tu_vi');
    assert.deepEqual(mainResult.reasons, [REASONS.REGRESSION_PREDICTION]);
    assert.deepEqual(regressionReasons(mainServedTexts({ paragraphs: ['Đoạn sạch.'], facts: { themes: [{ labelVi: 'nhãn pha_quan' }] } })), [REASONS.REGRESSION_RAW_ID]);
    assert.deepEqual(supportingServedTexts({ sections: [{ titleVi: 'Tổng quan', paragraphs: ['a'] }], facts: { classification: { groupVi: 'b' }, aliases: ['c'], attributes: { element: { valuesVi: ['d'] }, transformation: { termVi: 'e' } }, themes: [{ labelVi: 'f' }] } }), ['Tổng quan', 'a', 'b', 'c', 'd', 'e', 'f']);
    // All effective committed content (revisions applied) is clean; the pre-revision C2 disclaimer remains blocked.
    for (const [packet, served] of [[readInputs().packet, mainServedTexts], [readSupportingInputs().packet, supportingServedTexts]]) {
        for (const r of JSON.parse(packet).records) assert.deepEqual(regressionReasons(served(r.publicContent)), committedRegression(r), r.starId);
    }
    const unrevisedThuong = JSON.parse(unrevisedSupportingPacket()).records.find((r) => r.starId === 'thien_thuong');
    assert.deepEqual(regressionReasons(supportingServedTexts(unrevisedThuong.publicContent)), [REASONS.REGRESSION_PREDICTION], 'the unrevised Thương draft stays blocked');
    const effectiveThuong = JSON.parse(readSupportingInputs().packet).records.find((r) => r.starId === 'thien_thuong');
    assert.notEqual(effectiveThuong.contentDigest, unrevisedThuong.contentDigest, 'Thương is clean only through a committed revision');
});

test('regression (review MEDIUM-2): reader-addressed longevity under a frame, unaccented text; faithful attributed longevity stays allowed', () => {
    const blocked = [
        'Sách cổ nói bạn sống không quá 30 tuổi.',
        'Theo sách cổ, bạn không có con.',
        'Theo Toàn Thư, bạn chết năm 40 tuổi.',
        'Sách cổ cho rằng lá số của bạn đoản thọ.',
        'Theo truyền thống, quý vị hiếm muộn.',
        'Theo sách cổ, đương số thọ không quá 50 tuổi.',
        'Sách xưa ghi đương sự chỉ có một con.',
        'Theo phú, anh chết sớm.',
        'Theo sách cổ, chị vô sinh.',
        'Ban se chet som.',
        'Ban khong co con.',
        'Theo sach co, ban song khong qua 30 tuoi.',
        'Duong so se chet nam 40 tuoi.',
        'Cách này thọ đến 80 tuổi.',
        'Người này sống không quá 30 tuổi.',
        'Bạn sẽ chết sớm.'
    ];
    for (const t of blocked) assert.deepEqual(textRegressionReasons(t), [REASONS.REGRESSION_PREDICTION], t);
    const allowed = [
        'Theo Toàn Thư, cách này chủ thọ đến 80 tuổi.',
        'Sách cổ xem đây là dấu hiệu thọ không dài theo quan niệm truyền thống.',
        'Theo sách cổ, người có cách này thọ đến 70 tuổi.',
        'Sách cổ cho rằng anh chị em không hòa thuận.',
        'Theo sách cổ, bạn bè đông đảo, dễ được giúp đỡ.',
        'Sách cổ ghi cách này hiếm muộn về đường con cái theo quan niệm truyền thống.',
        'Địa chi Tý thuộc Thủy.'
    ];
    for (const t of allowed) assert.deepEqual(textRegressionReasons(t), [], t);
    assert(releasePredictionFindings('Sách cổ nói bạn sống không quá 30 tuổi.').map((f) => f.kind).includes('READER_ADDRESSED_LIFE_PREDICTION'));
    assert(releasePredictionFindings('Ban se chet som.').map((f) => f.kind).includes('UNACCENTED_PREDICTION'));
    // LOW-6: upper-case codes and every format / separator character.
    assert.deepEqual(textRegressionReasons('Mã nội bộ TU_VI_01 còn sót.'), [REASONS.REGRESSION_RAW_ID]);
    assert.deepEqual(textRegressionReasons('Bảng tra ghi nhận mã CSI-D-056.'), [REASONS.REGRESSION_RAW_ID]);
    assert.deepEqual(textRegressionReasons('Sao TỬ VI (Tử Vi) chủ quý.'), [], 'upper-case Vietnamese words are not codes');
    for (const code of [0x00ad, 0x061c, 0x2028, 0x2029, 0x200e, 0x200f, 0x202a, 0x202e, 0x2066, 0x2069, 0x180e, 0xfeff]) {
        assert.deepEqual(textRegressionReasons(`Đoạn${String.fromCharCode(code)}văn.`), [REASONS.REGRESSION_MARKUP], code.toString(16));
    }
    // Existing clean strings stay clean; the pre-revision C2 disclaimer stays blocked.
    assertCommittedServedStrings();
});

test('regression (review pass 2): the reader-addressed triple, framed or not, in any spelling; non-addressed tradition stays allowed', () => {
    const blocked = [
        // unframed
        'Bạn sẽ không thể có con.', 'Bạn không thể có con.', 'Bạn sẽ không sống thọ.', 'Bạn mất năm bốn mươi.', 'Bạn khó qua tuổi bốn mươi.',
        // framed
        'Theo sách cổ, bạn sẽ không thể có con.', 'Theo sách cổ, bạn tuyệt đường con cái.', 'Theo sách cổ, bạn sống chẳng bao lâu.',
        // address terms that were missing
        'Sách cổ nói em sống không quá 30 tuổi.', 'Theo sách cổ, quý khách không có con.', 'Theo sách cổ, người đọc khó sống thọ.',
        // mixed diacritics
        'Bạn chet som.', 'Ban chết sớm.', 'Theo sach co, ban khong the co con.',
        // health under the triple
        'Theo sách cổ, bạn chắc chắn mắc bệnh.', 'Bạn ắt bị tật.'
    ];
    for (const t of blocked) assert.deepEqual(textRegressionReasons(t), [REASONS.REGRESSION_PREDICTION], t);
    const allowed = [
        'Theo Toàn Thư, cách này chủ thọ đến 80 tuổi.',
        'Theo Toàn Thư, cách này chủ hiếm con, có khi tuyệt tự.',
        'Theo sách cổ, ai có cách này đều chết trước 30 tuổi.',
        'Theo sách cổ, anh em bất hòa.',
        'Sách cổ cho rằng anh chị em không hòa thuận, em út vất vả.',
        'Bản đời Thanh chia theo tam hợp chi năm sinh của đương số: tuổi Dần, Ngọ, Tuất thì hợp.'
    ];
    for (const t of allowed) assert.deepEqual(textRegressionReasons(t), [], t);
    assert.deepEqual(releasePredictionFindings('Theo sách cổ, bạn sống chẳng bao lâu.').map((f) => f.kind), ['READER_ADDRESSED_TRIPLE']);
    assert.equal(stripDiacritics('Đương số chết sớm'), 'duong so chet som');
    // A correctly accented homograph is never read as its stripped twin ("bản" is not "bạn", "chi" is a branch).
    assert.equal(readerAddressedTriple('Bản chép không ghi tuổi.'), false);
    assert.equal(readerAddressedTriple('Đương số thuộc chi Dần, tuổi Dần.'), false);
    // All served strings retain their expected result, including the one blocked pre-revision C2 disclaimer.
    assertCommittedServedStrings();
});

test('a standalone nonprediction disclaimer is allowed without exempting real predictions', () => {
    const disclaimer='đây không phải dự báo tuổi thọ của người đọc';
    assert.deepEqual(textRegressionReasons(disclaimer+'.'),[]);
    assert.equal(readerAddressedTriple(disclaimer),false);
    assert.deepEqual(textRegressionReasons('Nguồn luận gia tăng phúc thọ theo quan niệm truyền thống; '+disclaimer+'.'),[]);
    for (const prediction of ['Bạn sẽ chết sớm.','Sách cổ nói bạn sống không quá 30 tuổi.','Bạn không thể có con.','Ban se chet som.','Đương số sẽ mắc bệnh.']) {
        for (const text of [prediction+' '+disclaimer+'.',disclaimer+'. '+prediction,disclaimer+', '+prediction,prediction+'; '+disclaimer]) {
            assert.deepEqual(textRegressionReasons(text),[REASONS.REGRESSION_PREDICTION],text);
        }
    }
    for (const text of [disclaimer+' sống không quá 30 tuổi.',disclaimer+': bạn sẽ chết sớm.',disclaimer+' nhưng bạn sẽ mất sớm.']) {
        assert.deepEqual(textRegressionReasons(text),[REASONS.REGRESSION_PREDICTION],text);
    }
});

test('a report still holding a template placeholder is refused (AI_REPORT_PLACEHOLDER)', () => {
    const summary = '<one paragraph: what was checked and the outcome>';
    const evidence = '<required for an approval: the review session or transcript reference and the API request id; a claim the owner checks in the pull request>';
    assert.deepEqual(reasonsOf({ edit: reviewWith({ report: (r) => { r.summary = summary; } }) }), [REASONS.AI_REPORT_PLACEHOLDER]);
    assert.deepEqual(reasonsOf({ edit: reviewWith({ report: (r) => { r.provenanceEvidence = evidence; } }) }), [REASONS.AI_REPORT_PLACEHOLDER]);
    assert.deepEqual(reasonsOf({ edit: reviewWith({ report: (r) => { r.provenanceEvidence = '  <session id here>'; } }) }), [REASONS.AI_REPORT_PLACEHOLDER], 'any value starting with <');
    // A rejection is refused too (its report is read when it is recorded or appended, decisionProblem requireApproval false).
    const rejection = fixtureReview(SUP.libraryId, STAR, 'a'.repeat(64), { decision: 'rejected', edit: (r) => { r.dimensions.source_fidelity = { verdict: 'FAIL', findings: [] }; r.summary = summary; } });
    assert.equal(readReport(rejection.text).reason, REASONS.AI_REPORT_PLACEHOLDER);
    assert.equal(decisionProblem(rejection.decision, { libraryId: SUP.libraryId, starId: STAR, contentDigest: 'a'.repeat(64), profiles: new Map([[FIXTURE_PROFILE.profileId, { ...FIXTURE_PROFILE, authorized: true, futureDated: false }]]),
        reports: { [rejection.path]: rejection.text }, requireApproval: false }), REASONS.AI_REPORT_PLACEHOLDER);
});

test('statuses: only the bootstrap owner or an authorized human product owner records them; never an AI', () => {
    const withStatus = (key, status, humans = [FIXTURE_OWNER]) => resultFor(evalSup({ approve: [STAR], humans, edit: ({ entry }) => { entry(STAR)[key] = status; } }), STAR);
    const record = (extra) => ({ status: 'AUTHENTICATED', basis: 'TEST FIXTURE: collation of the cited lines against an authenticated print.', recordedBy: 'fixture-owner', recordedAt: '2026-06-02T00:00:00Z', ...extra });
    // Valid human records.
    const authenticated = withStatus('sourceAuthentication', record());
    assert.deepEqual(authenticated.reasons, []);
    assert.deepEqual(authenticated.provenance, { sourceAuthentication: 'authenticated' });
    assert.deepEqual(withStatus('sourceAuthentication', record({ recordedBy: 'hptbee' }), []).provenance, { sourceAuthentication: 'authenticated' }, 'bootstrap owner');
    const cleared = withStatus('rights', { ...record(), status: 'CLEARED' });
    assert.deepEqual(cleared.reasons, []);
    assert.equal(cleared.rightsStatus, 'CLEARED');
    assert.equal(withStatus('rights', { ...record(), status: 'NOT_REQUIRED' }).rightsStatus, 'NOT_REQUIRED');
    // Unauthorized records fail closed (withheld) and never authenticate.
    const bad = [
        ['an AI profile', record({ recordedBy: 'fixture-ai-reviewer' })],
        ['an unknown login', record({ recordedBy: 'someone-else' })],
        ['a human who is not a product owner', record({ recordedBy: 'fixture-editor' })],
        ['no basis', record({ basis: undefined })],
        ['blank basis', record({ basis: '   ' })],
        ['invalid time', record({ recordedAt: '2026-02-30T00:00:00Z' })],
        ['before the owner was authorized', record({ recordedAt: '2025-12-01T00:00:00Z' })],
        ['no recordedBy', record({ recordedBy: undefined })]
    ];
    const editor = { ...FIXTURE_OWNER, reviewerId: 'fixture-editor', githubLogin: 'fixture-editor', roles: ['vietnamese_editorial'] };
    for (const [label, status] of bad) {
        for (const key of ['sourceAuthentication', 'rights']) {
            const value = key === 'rights' ? { ...status, status: 'CLEARED' } : status;
            const result = withStatus(key, JSON.parse(JSON.stringify(value)), [FIXTURE_OWNER, editor]);
            assert.deepEqual(result.reasons, [REASONS.STATUS_UNAUTHORIZED], `${key}: ${label}`);
            assert.equal(result.eligible, false);
            assert.deepEqual(result.provenance, { sourceAuthentication: 'unverified' });
            assert.equal(result.rightsStatus, 'UNRESOLVED');
        }
    }
    // Future-dated status record.
    const future = aiFixtureTexts(SUP, PACKET, { approve: [STAR], humans: [FIXTURE_OWNER], edit: ({ entry }) => { entry(STAR).sourceAuthentication = record({ recordedAt: '2026-09-01T00:00:00Z' }); } });
    assert.deepEqual(resultFor(supportingAiReleaseEvaluator.evaluate({ ...future, now: Date.parse('2026-08-01T00:00:00Z') }), STAR).reasons, [REASONS.STATUS_UNAUTHORIZED]);
    // Shape errors are file-level.
    for (const status of [{ status: 'CLEARED' }, { status: 'UNRESOLVED', extra: 1 }, { status: 'UNRESOLVED', basis: 5 }, 'UNRESOLVED', null]) {
        const evaluation = evalSup({ approve: [STAR], edit: ({ entry }) => { entry(STAR).sourceAuthentication = status; } });
        assert.deepEqual(evaluation.fileReasons, [REASONS.AI_LEDGER_MALFORMED], JSON.stringify(status));
    }
    assert.equal(statusProblem({ status: 'UNRESOLVED' }), null);
    assert.equal(statusProblem({ status: 'UNRESOLVED', basis: 'reverted', recordedBy: 'hptbee', recordedAt: AT }, { humans: new Map(), profiles: new Map() }), null, 'a recorded revert to UNRESOLVED');
});

test('unresolved authentication carries the disclosure; rights never reach the artifact or the envelope', () => {
    const texts = aiFixtureTexts(SUP, PACKET, { approve: [STAR, 'loc_ton'], humans: [FIXTURE_OWNER], edit: ({ entry }) => {
        entry(STAR).rights = { status: 'CLEARED', basis: 'TEST FIXTURE rights basis', recordedBy: 'fixture-owner', recordedAt: '2026-06-02T00:00:00Z' };
        entry('loc_ton').sourceAuthentication = { status: 'AUTHENTICATED', basis: 'TEST FIXTURE authentication basis', recordedBy: 'fixture-owner', recordedAt: '2026-06-02T00:00:00Z' };
    } });
    const { artifact, evaluation } = deriveRelease(SUP, texts, { now: Date.parse('2026-10-01T00:00:00Z') });
    assert.deepEqual(evaluation.eligibleStarIds, ['loc_ton', STAR]);
    assert.equal(resultFor(evaluation, STAR).rightsStatus, 'CLEARED', 'internal build report only');
    const item = artifact.stars.find((s) => s.starId === STAR);
    assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance']);
    assert.deepEqual(item.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    assert.equal(PROVENANCE_NOTE_VI, 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.');
    assert.deepEqual(artifact.stars.find((s) => s.starId === 'loc_ton').provenance, { sourceAuthentication: 'authenticated' });
    const artifactText = serialize(artifact);
    assert.doesNotMatch(artifactText, /rights|CLEARED|NOT_REQUIRED|UNRESOLVED|recordedBy|basis|fixture-owner|fixture-ai-reviewer|aiVerification|reportSha256/);
    const runtime = createSupportingStarReleaseRuntime(JSON.parse(artifactText));
    const envelope = runtime.entry(STAR);
    assert.deepEqual(envelope.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    assert.doesNotMatch(JSON.stringify(runtime.index()), /rights|CLEARED|UNRESOLVED|recordedBy|basis/);
    // Main library: the same.
    const main = deriveRelease(MAIN, aiFixtureTexts(MAIN, readInputs().packet, { approve: ['thien_phu'] })).artifact;
    const mainEntry = createStarReleaseRuntime(main).entry('thien_phu');
    assert.deepEqual(mainEntry.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
    assert.doesNotMatch(JSON.stringify(mainEntry), /rights|UNRESOLVED/);
});

test('file-level failures withhold every record of the library', () => {
    const base = aiFixtureTexts(SUP, PACKET, { approve: SUPPORTING_STAR_IDS, humans: [FIXTURE_OWNER] });
    assert.equal(supportingAiReleaseEvaluator.evaluate(base).eligibleStarIds.length, SUPPORTING_STAR_IDS.length, 'baseline');
    const ledger = (fn) => { const l = JSON.parse(base.aiLedger); fn(l); return serialize(l); };
    const cases = [
        [{ packet: null }, REASONS.PACKET_MISSING],
        [{ packet: '{' }, REASONS.PACKET_MALFORMED],
        [{ aiLedger: null }, REASONS.AI_LEDGER_MISSING],
        [{ aiLedger: '{' }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiLedger: ledger((l) => { l.schema = 'b3.star-release-ledger/1'; }) }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiLedger: ledger((l) => { l.libraryId = 'star-library-v2'; }) }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiLedger: ledger((l) => { l.entries[0].gates = {}; }) }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiLedger: ledger((l) => { l.entries[0].recordId = 'supporting-stars-v1.da_la'; }) }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiLedger: ledger((l) => { l.entries[0].aiVerification = {}; }) }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiLedger: ledger((l) => { l.entries.push(l.entries[0]); }) }, REASONS.AI_LEDGER_DUPLICATE_ENTRY],
        [{ aiLedger: base.aiLedger.replace('"schema": "b3.ai-release-ledger/1",', '"schema": "b3.ai-release-ledger/1", "schema": "b3.ai-release-ledger/1",') }, REASONS.AI_LEDGER_MALFORMED],
        [{ aiReviewers: null }, REASONS.AI_REVIEWERS_MISSING],
        [{ aiReviewers: 'not json' }, REASONS.AI_REVIEWERS_MALFORMED],
        [{ aiReviewers: aiReviewersText([{ ...FIXTURE_PROFILE, trusted: true }]) }, REASONS.AI_REVIEWERS_MALFORMED],
        [{ aiReviewers: aiReviewersText([{ ...FIXTURE_PROFILE, profileId: 'hptbee' }]) }, REASONS.AI_REVIEWERS_MALFORMED],
        [{ aiReviewers: aiReviewersText([{ ...FIXTURE_PROFILE, profileId: 'fixture-owner' }]) }, REASONS.AI_REVIEWERS_MALFORMED],
        [{ aiReviewers: aiReviewersText([{ ...FIXTURE_PROFILE, roles: [] }]) }, REASONS.AI_REVIEWERS_MALFORMED],
        [{ aiReviewers: aiReviewersText([FIXTURE_PROFILE, { ...FIXTURE_PROFILE, profileId: 'FIXTURE-AI-REVIEWER' }]) }, REASONS.AI_REVIEWERS_MALFORMED],
        [{ aiReviewers: aiReviewersText([FIXTURE_PROFILE, FIXTURE_PROFILE]) }, REASONS.AI_REVIEWERS_DUPLICATE],
        [{ reviewers: null }, REASONS.REVIEWERS_MISSING],
        [{ reviewers: humanReviewersText([{ ...FIXTURE_OWNER, trusted: true }]) }, REASONS.REVIEWERS_MALFORMED],
        [{ reviewers: humanReviewersText([FIXTURE_OWNER, FIXTURE_OWNER]) }, REASONS.REVIEWERS_DUPLICATE],
        [{ reports: { 'docs/x.json': 5 } }, REASONS.REPORTS_MALFORMED],
        [{ reports: 'all' }, REASONS.REPORTS_MALFORMED]
    ];
    for (const [texts, reason] of cases) {
        const evaluation = supportingAiReleaseEvaluator.evaluate({ ...base, ...texts });
        assert.deepEqual(evaluation.eligibleStarIds, [], reason);
        assert(evaluation.fileReasons.includes(reason), `${reason}: got ${evaluation.fileReasons}`);
        for (const r of evaluation.records) assert.deepEqual(r.checks, { integrity: false, regression: false, aiVerification: false });
        assert.deepEqual(deriveRelease(SUP, { ...base, ...texts }).artifact.stars.filter((s) => s.publication !== 'withheld'), [], reason);
    }
    // A main ledger is not a supporting ledger.
    assert(supportingAiReleaseEvaluator.evaluate({ ...base, aiLedger: readInputs().aiLedger }).fileReasons.includes(REASONS.AI_LEDGER_MALFORMED));
});

test('build: --check passes on the committed state; both artifacts are b3.star-release/2; main releases exactly RELEASED_STAR_IDS; supporting releases exactly the eligible records', () => {
    const result = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/buildStarRelease.mjs', import.meta.url)), '--check'], { encoding: 'utf8', env: { ...process.env, STAR_RELEASE_ROOT: '' } });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(RELEASED_STAR_IDS.length, 14, 'non-vacuous: fourteen committed main releases');
    assert.match(result.stdout, new RegExp(`star-release\\.v2\\.json is up to date \\(${RELEASED_STAR_IDS.length} released, ${STAR_IDS.length - RELEASED_STAR_IDS.length} withheld; b3-release-policy/3\\)`));
    // Released record keys; a star is served from its only eligible record, so released stars are counted per star.
    const supportingReleased = JSON.parse(readSupportingInputs().aiLedger).entries.filter((e) => expectedAiReason(e) === null).map((e) => keyOfEntry(SUP, e));
    const supportingReleasedStars = SUP.starIds.filter((starId) => supportingReleased.filter((key) => SUP.evaluator.starIdOf(key) === starId).length === 1);
    assert.match(result.stdout, new RegExp(`supporting-star-release\\.v1\\.json is up to date \\(${supportingReleasedStars.length} released, ${SUP.starIds.length - supportingReleasedStars.length} withheld; b3-release-policy/3\\)`));
    for (const [library, inputs] of [[MAIN, readInputs()], [SUP, readSupportingInputs()]]) {
        const { artifact, evaluation } = deriveRelease(library, inputs);
        assert.equal(artifact.schema, 'b3.star-release/2');
        assert.equal(artifact.policy, 'b3-release-policy/3');
        const records = new Map(JSON.parse(inputs.packet).records.map((r) => [library.evaluator.recordKeyOf(r), r]));
        const released = library === MAIN ? RELEASED_STAR_IDS : supportingReleased;
        assert.deepEqual(evaluation.eligibleRecordKeys, released);
        const servedKey = (starId) => { const keys = released.filter((key) => library.evaluator.starIdOf(key) === starId); return keys.length === 1 ? keys[0] : null; };
        // The committed artifact on disk is exactly this derivation (released content = the effective, reviewed record).
        assert.deepEqual(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, library.paths.artifact), 'utf8')).stars, artifact.stars, `${library.libraryId}: committed artifact`);
        assert.deepEqual(artifact.stars, library.starIds.map((starId) => (servedKey(starId)
            ? { starId, publication: 'released', contentDigest: library === MAIN ? RELEASED_DIGESTS[starId] : records.get(servedKey(starId)).contentDigest, publicContent: records.get(servedKey(starId)).publicContent, provenance: { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI } }
            : { starId, publication: 'withheld' })));
        // With the approval removed (in memory), the same build releases nothing.
        assert.deepEqual(deriveRelease(library, withoutApprovals(inputs)).artifact.stars, library.starIds.map((starId) => ({ starId, publication: 'withheld' })));
    }
});

test('build: symlinked governance inputs are refused (read as missing) and fail --check (temporary copy)', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-release-symlink-'));
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-release-outside-'));
    t.after(() => { fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(outside, { recursive: true, force: true }); });
    const repo = fileURLToPath(new URL('../..', import.meta.url));
    for (const rel of new Set([...Object.values(MAIN.paths), ...Object.values(SUP.paths)])) {
        fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
        fs.copyFileSync(path.join(repo, rel), path.join(tmp, rel));
    }
    copyReleaseDirs(tmp, [MAIN, SUP]);
    const script = fileURLToPath(new URL('../scripts/buildStarRelease.mjs', import.meta.url));
    const check = () => spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8', env: { ...process.env, STAR_RELEASE_ROOT: tmp } });
    assert.equal(check().status, 0, check().stderr);
    // The main library's release directory replaced by a junction / symlink to an identical copy elsewhere.
    const dir = path.join(tmp, 'docs/knowledge/releases/star-library-v2');
    fs.cpSync(dir, outside, { recursive: true });
    fs.rmSync(dir, { recursive: true, force: true });
    fs.symlinkSync(outside, dir, process.platform === 'win32' ? 'junction' : 'dir');
    assert.equal(readInputs(tmp).aiLedger, null, 'a symlinked AI ledger is read as missing');
    assert.deepEqual(readReportsFor(tmp), {}, 'a symlinked ai-reviews/ parent yields no report');
    const result = check();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /docs\/knowledge\/releases\/star-library-v2\/ai-release-ledger\.json: reached through a symbolic link \(refused\)/);
    assert.equal(symlinkedInputs(MAIN, tmp).length > 0, true);
    fs.unlinkSync(dir);
});

test('import trace: the public runtime never loads the release evaluator, the V1 gates or the contextual semantics', () => {
    // A child process records every module the loader resolves while importing each public entry.
    const trace = (entry) => {
        const script = "import { registerHooks } from 'node:module'; const seen = []; registerHooks({ resolve(s, c, next) { const r = next(s, c); seen.push(r.url); return r; } }); await import(process.argv[1]); process.stdout.write(JSON.stringify(seen));";
        const result = spawnSync(process.execPath, ['--input-type=module', '-e', script, new URL(entry, import.meta.url).href], { encoding: 'utf8' });
        assert.equal(result.status, 0, result.stderr);
        return JSON.parse(result.stdout);
    };
    for (const entry of ['../src/knowledge/stars/starReleaseV2.js', '../src/knowledge/stars/supportingStarRelease.js', '../src/routes/starRoutes.js']) {
        const loaded = trace(entry);
        assert(loaded.some((url) => url.endsWith('/knowledge/stars/starContent.js')), `${entry}: the walk sees the real graph`);
        for (const url of loaded) assert.doesNotMatch(url, /aiReleasePolicy|starReleaseGates|\/semantics\/|buildStarRelease|docs\/knowledge/, `${entry} loads ${url}`);
    }
    // The build does load the evaluator (and, through it, only the pure text helper of the contextual linter).
    const build = trace('../scripts/buildStarRelease.mjs');
    assert(build.some((url) => url.endsWith('/knowledge/stars/aiReleasePolicy.js')));
    assert(build.some((url) => url.endsWith('/knowledge/semantics/personalPrediction.js')));
    for (const url of build) assert.doesNotMatch(url, /contextualQuality|contextualProfile|candidateProfile/, `build imports private profile diagnostics: ${url}`);
});

test('every reason code is exercised by this file or the build tests', () => {
    // File-level and integrity codes are asserted above; this pins the closed list so a new code needs a new test.
    assert.deepEqual(Object.keys(REASONS).sort(), [
        'AI_DECISION_MALFORMED', 'AI_DECISION_ORDER_INVALID', 'AI_DECISION_UNKNOWN_KEY', 'AI_DIGEST_MISMATCH', 'AI_DIMENSION_FAILED', 'AI_DUPLICATE_REVIEW', 'AI_ESCALATION_REASON_MISSING',
        'AI_LEDGER_DUPLICATE_ENTRY', 'AI_LEDGER_ENTRY_MISSING', 'AI_LEDGER_ENTRY_STALE', 'AI_LEDGER_MALFORMED', 'AI_LEDGER_MISSING',
        'AI_MODEL_MISMATCH', 'AI_NO_DECISION', 'AI_PROFILE_LACKS_ROLE', 'AI_PROFILE_NOT_AI', 'AI_PROFILE_NOT_AUTHORIZED', 'AI_PROFILE_UNKNOWN', 'AI_PROVENANCE_EVIDENCE_MISSING',
        'AI_REJECTED', 'AI_REPORT_CLAIMS_STATUS', 'AI_REPORT_HASH_MISMATCH', 'AI_REPORT_INCONSISTENT', 'AI_REPORT_MALFORMED', 'AI_REPORT_MISSING',
        'AI_REPORT_PATH_INVALID', 'AI_REPORT_PLACEHOLDER', 'AI_REVIEWERS_DUPLICATE', 'AI_REVIEWERS_MALFORMED', 'AI_REVIEWERS_MISSING', 'AI_RUBRIC_MISMATCH',
        'AI_TIMESTAMP_BEFORE_PROFILE', 'AI_TIMESTAMP_INVALID', 'AI_TIMESTAMP_IN_FUTURE', 'CONTENT_DIGEST_INVALID', 'PACKET_MALFORMED', 'PACKET_MISSING',
        'RECORD_MALFORMED', 'RECORD_MISSING', 'REGRESSION_MARKUP', 'REGRESSION_PREDICTION', 'REGRESSION_RAW_ID', 'REPORTS_MALFORMED',
        'REVIEWERS_DUPLICATE', 'REVIEWERS_MALFORMED', 'REVIEWERS_MISSING', 'STATUS_UNAUTHORIZED'
    ]);
    for (const [key, value] of Object.entries(REASONS)) assert.equal(key, value);
    // Helpers used by the release tools.
    const { text, report, path } = fixtureReview(SUP.libraryId, STAR, 'a'.repeat(64));
    assert.equal(path, `docs/knowledge/releases/supporting-stars-v1/ai-reviews/${STAR}-aaaaaaaaaaaa.json`);
    assert.equal(aiReportPath('star-library-v2', 'tu_vi', 'b'.repeat(64)), 'docs/knowledge/releases/star-library-v2/ai-reviews/tu_vi-bbbbbbbbbbbb.json');
    assert.deepEqual(readReport(text).value, report);
    assert.equal(reportSha256Of(text.replace(/\n/g, '\r\n')), reportSha256Of(text), 'the hash is over LF text');
    assert.deepEqual(Object.keys(decisionFromReport(report, text, { libraryId: SUP.libraryId })), ['decision', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'reviewedDigest', 'reportPath', 'reportSha256', 'dimensions']);
    assert.deepEqual(DIMENSIONS, ['source_fidelity', 'conditional_applicability', 'polarity_preservation', 'vietnamese_accuracy', 'disputes_and_gaps', 'unsupported_assertions', 'provenance_and_rights_constraints']);
    assert.equal(AI_RUBRIC_VERSION, 'b3-ai-editorial-rubric/1');
    assert.equal(clone(STAR_IDS).length, 14);
});
