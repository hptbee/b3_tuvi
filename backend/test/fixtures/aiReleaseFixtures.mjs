// SYNTHETIC fixtures for release policy V2 tests (docs/tuvi/RELEASE_GOVERNANCE_V2.md). Every AI reviewer profile, AI
// decision, review report and human product-owner record below is an in-memory TEST FIXTURE with a `fixture-` id. Nothing
// here is written to the repository, none of it is a real review, and none of it authenticates a source or clears rights.
import {
    AI_RUBRIC_VERSION, AI_REVIEW_REPORT_SCHEMA, DIMENSIONS, aiReportPath, decisionFromReport
} from '../../src/knowledge/stars/aiReleasePolicy.js';
import fs from 'node:fs';
import path from 'node:path';
import { serialize, syncAiLedger } from '../../scripts/buildStarRelease.mjs';

export const AT = '2026-06-01T00:00:00Z';
export const ADDED = '2026-01-01T00:00:00Z';
// An owner-record profile (b3.ai-reviewers/2): registration { basis: OWNER_RECORD, addedBy, registeredAt }.
export const FIXTURE_PROFILE = Object.freeze({
    profileId: 'fixture-ai-reviewer', kind: 'ai', provider: 'anthropic', model: 'claude-opus-5-5', rubricVersion: AI_RUBRIC_VERSION,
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
 * Both are delegated registrations by an AI agent: never a human author, no addedBy (the committed decisions are by claude-opus-editorial).
 */
export const COMMITTED_PROFILES = Object.freeze([
    Object.freeze({ profileId: 'claude-opus-editorial', provider: 'anthropic', model: 'claude-opus-5-5', tier: 'default' }),
    Object.freeze({ profileId: 'claude-fable-escalation', provider: 'anthropic', model: 'claude-fable-5-1', tier: 'escalation' }),
    // OD-REV-FABLE52-01: Claude Fable 5.2 (thinking effort low), legacy escalation reviewer.
    Object.freeze({ profileId: 'claude-fable52-escalation', provider: 'anthropic', model: 'claude-fable-5-2', tier: 'escalation' }),
    // OD-REV-CARBON-01: Google Gemini 4 Carbon (Medium), replacing Claude Fable Low for new escalations.
    Object.freeze({ profileId: 'carbon-medium-escalation', provider: 'google', model: 'gemini-4-carbon-medium', tier: 'escalation' }),
    // OD-REV-DEFAULT-AGY-01: Google Gemini 4 Carbon (High), replacing Claude Opus as primary default reviewer.
    Object.freeze({ profileId: 'carbon-high-editorial', provider: 'google', model: 'gemini-4-carbon-high', tier: 'default' })
]);
const COMMITTED_DECISION_IDS = Object.freeze({
    'claude-opus-editorial': 'OD-P2-02',
    'claude-fable-escalation': 'OD-P2-02',
    'claude-fable52-escalation': 'OD-REV-FABLE52-01',
    'carbon-medium-escalation': 'OD-REV-CARBON-01',
    'carbon-high-editorial': 'OD-REV-DEFAULT-AGY-01'
});
/** Asserts that the committed registry holds exactly COMMITTED_PROFILES, each a well-formed delegated registration. */
export function assertCommittedRegistry(assert, registryText) {
    const file = JSON.parse(registryText);
    assert.equal(file.schema, 'b3.ai-reviewers/2');
    assert.deepEqual(
        file.profiles.map(({ profileId, model, tier }) => ({ profileId, model, tier })),
        COMMITTED_PROFILES.map(({ profileId, model, tier }) => ({ profileId, model, tier }))
    );
    const expectedProviders = Object.fromEntries(COMMITTED_PROFILES.map((p) => [p.profileId, p.provider ?? 'anthropic']));
    for (const p of file.profiles) {
        assert.equal(p.provider, expectedProviders[p.profileId], p.profileId);
        assert.deepEqual(p.roles, ['ai_editorial_verification'], p.profileId);
        assert.equal(p.registration.basis, 'OWNER_DELEGATION', p.profileId);
        assert.equal(p.registration.decisionId, COMMITTED_DECISION_IDS[p.profileId], p.profileId);
        assert.equal(p.registration.registeredBy.kind, 'ai-agent', p.profileId);
        assert.equal(Object.hasOwn(p.registration, 'addedBy'), false, `${p.profileId}: a delegated registration names no human`);
    }
}
/**
 * The committed release: thirteen main stars are released, each at its effective reviewed digest, by exactly one
 * committed approval of profile claude-opus-editorial (report RELEASED_REPORTS[starId]):
 * tu_vi (tu_vi.r2), thien_co, vu_khuc, thien_dong, thien_phu, that_sat (r1), liem_trinh, tham_lang, cu_mon,
 * thien_tuong, pha_quan (REVISIONS-4.json r2), thai_duong, thai_am (REVISIONS-5.json r2 under OD-REV-CLAIMS-02).
 * thien_luong (REVISIONS-6.json r3) stays withheld pending fresh review of r3. Values are copied from the committed
 * artifact star-release.v2.json and AI ledger; tests re-derive them.
 */
export const RELEASED_DIGESTS = Object.freeze({
    tu_vi: 'bac0934f590e5d29f493e133dc82a5b977519fef87de998ee0d74f2ef29ee2a5',
    thien_co: '22ae683b90475bf3421920e53f7d218b24e7063c3b7ec155d308eb9ce146c8d6',
    thai_duong: '54bcdd958d93fc8575c75fd1aea9379ebcb67a09d7b8e65fb7053b84580663d9',
    vu_khuc: '6485b00a59c05ce5bf130e57a7f250cfa8ff2794ac26bb048a2ca70c050953cd',
    thien_dong: '6bed8310f64e00578d6ef46af34597f20b0cecd1324b78170903aa7f3d7ae4d2',
    liem_trinh: '2139ae1cc5bf7d83bc36646800a241a3cefe2e9718456dc3b241a83fbad4b388',
    thien_phu: 'eef216ab0bd39e8f85a0594f25bae3bdba5ea9561c894b9c2578133fba6c7d5f',
    thai_am: '0943e4fb85820154af6dfdb2e2ec4e74037f7726a73eb167b9e9628e7fe07935',
    tham_lang: 'ee63bc70da44e5ff012bf1ff5d4fd6e89a7cfdc9d425ee0611a4b2df79dcf1eb',
    cu_mon: 'df983881095cfce80c8c66a318c24336da290ce50c49a579669e3820a918d3d1',
    thien_tuong: '2e854c1fa8f2b30b20d785f0c5c6b79183598afd9b8d9e7d3c9a77f23daf9750',
    thien_luong: '39e597895d6b6e661283f8b8c8b1353bec7cb6704ff0633571b36ee6d9779219',
    that_sat: '133283a84395ee96513931d2ad7bf8dd5d91d2300722f69e6a41a53a096abc80',
    pha_quan: '0ca4a9b170f0f4b59b908f3b9f358d90a2d2b976332dbe4ad049f2bb5bf5008d'
});
/** Released main star ids, in catalog (STAR_IDS) order. */
export const RELEASED_STAR_IDS = Object.freeze(Object.keys(RELEASED_DIGESTS));
export const RELEASED_REPORTS = Object.freeze(Object.fromEntries(Object.entries(RELEASED_DIGESTS)
    .map(([starId, digest]) => [starId, `docs/knowledge/releases/star-library-v2/ai-reviews/${starId}-${digest.slice(0, 12)}.json`])));
/** tu_vi's released digest (tu_vi.r1 + r2) and its approving report: the revision-history example. */
export const TU_VI_RELEASED_DIGEST = RELEASED_DIGESTS.tu_vi;
export const TU_VI_RELEASED_REPORT = RELEASED_REPORTS.tu_vi;
export const RELEASED_PROFILE_ID = 'claude-opus-editorial';
export const RELEASED_PROFILES = Object.freeze({
    thien_luong: 'carbon-high-editorial'
});

/**
 * Private release metadata that never reaches an artifact, an envelope or the index: rights and authentication
 * statuses, reviewer, profile and model ids, report paths and hashes, AI ledger and V1 ledger keys.
 */
export const PRIVATE_RELEASE_METADATA = /docs\/|reviewerId|decision|evidence|lfSha256|recordId|rights|UNRESOLVED|CLEARED|AUTHENTICATED|claude-|gemini-|carbon-high|carbon-medium|hydrogen-high|OD-REV-CARBON|OD-REV-DEFAULT-AGY|profileId|model|reportPath|reportSha256|ai-reviews|aiVerification|reviewedDigest|reviewedAt|rubric|sourceRevision|editorialVersion|recordedBy|dimensions|approved|rejected|registration|OD-P2/;

/**
 * Draft text of unreleased content found in `text` (a serialized artifact, envelope or index): every paragraph, theme
 * label and digest of a record outside `releasedIds`, every superseded paragraph of a released record (its raw,
 * pre-revision text) and every reviewed digest that is not the released one. Text shared verbatim with a released
 * record's public content (the common closing paragraphs) is not a leak; a paragraph whose first 30 characters open a
 * released paragraph is probed in full, every other one by its first 30 characters.
 */
export function unreleasedTextIn(text, inputs, releasedIds = RELEASED_STAR_IDS) {
    const effective = JSON.parse(inputs.packet).records;
    const raw = JSON.parse(inputs.rawPacket ?? inputs.packet).records;
    const labelsOf = (r) => [...(r.themes ?? []).map((t) => t.labelVi), ...(r.publicContent.facts?.themes ?? []).map((t) => t.labelVi)];
    const served = effective.filter((r) => releasedIds.includes(r.starId));
    const paragraphs = new Set(served.flatMap((r) => r.publicContent.paragraphs));
    const labels = new Set(served.flatMap((r) => r.publicContent.facts.themes.map((t) => t.labelVi)));
    const digests = new Set(served.map((r) => r.contentDigest));
    const has = (s) => text.includes(s) || text.includes(JSON.stringify(s).slice(1, -1));
    const leaks = [];
    for (const r of [...effective, ...raw]) {
        for (const p of r.publicContent.paragraphs) {
            if (paragraphs.has(p)) continue;
            const prefix = p.slice(0, 30);
            if (has([...paragraphs].some((s) => s.startsWith(prefix)) ? p : prefix)) leaks.push(`${r.starId}: paragraph "${prefix}"`);
        }
        for (const label of labelsOf(r)) if (!labels.has(label) && has(label)) leaks.push(`${r.starId}: theme label "${label}"`);
        if (!digests.has(r.contentDigest) && text.includes(r.contentDigest)) leaks.push(`${r.starId}: digest ${r.contentDigest}`);
    }
    for (const e of JSON.parse(inputs.aiLedger).entries) for (const d of e.aiVerification) {
        if (!digests.has(d.reviewedDigest) && text.includes(d.reviewedDigest)) leaks.push(`${e.starId}: reviewed digest ${d.reviewedDigest}`);
    }
    return [...new Set(leaks)];
}

/**
 * A copy of `inputs` (readLibraryInputs texts) whose AI ledger keeps every rejection but no approval, with the reports
 * of the removed approvals dropped: the "nothing released" premise built from the committed files, in memory only.
 */
export function withoutApprovals(inputs) {
    const ledger = JSON.parse(inputs.aiLedger);
    const removed = new Set();
    for (const e of ledger.entries) {
        e.aiVerification = e.aiVerification.filter((d) => {
            if (d.decision !== 'approved') return true;
            removed.add(d.reportPath);
            return false;
        });
    }
    const reports = Object.fromEntries(Object.entries(inputs.reports ?? {}).filter(([p]) => !removed.has(p)));
    return { ...inputs, aiLedger: serialize(ledger), reports };
}

/** The same premise on disk: rewrites `root`'s AI ledger of `library` without approvals and deletes their reports (a temporary copy only). */
export function removeApprovalsIn(root, library) {
    const ledgerPath = path.join(root, library.paths.aiLedger);
    const inputs = { aiLedger: fs.readFileSync(ledgerPath, 'utf8'), reports: {} };
    const before = JSON.parse(inputs.aiLedger).entries.flatMap((e) => e.aiVerification).filter((d) => d.decision === 'approved').map((d) => d.reportPath);
    fs.writeFileSync(ledgerPath, withoutApprovals(inputs).aiLedger);
    for (const p of before) fs.rmSync(path.join(root, p), { force: true });
    return before;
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
let lastBase = null;
export function aiFixtureTexts(library, packetText, { approve = [], profiles = [FIXTURE_PROFILE], humans = [], edit } = {}) {
    let base = lastBase;
    if (!base || base.library !== library || base.packetText !== packetText) {
        const ledger = syncAiLedger(library, packetText, null);
        const records = JSON.parse(packetText).records;
        const recordsById = new Map();
        for (const r of records) if (!recordsById.has(r.starId)) recordsById.set(r.starId, r);
        base = { library, packetText, ledger, recordsById };
        lastBase = base;
    }
    const ledger = structuredClone(base.ledger);
    const reports = {};
    const recordsById = base.recordsById;
    const entriesById = new Map();
    for (const e of ledger.entries) if (!entriesById.has(e.starId)) entriesById.set(e.starId, e);
    const digestOf = (starId) => recordsById.get(starId).contentDigest;
    const entry = (starId) => entriesById.get(starId);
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
