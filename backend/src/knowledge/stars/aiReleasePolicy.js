/**
 * Release policy V2, revision 3 (`b3-release-policy/3`, docs/tuvi/RELEASE_GOVERNANCE_V2.md): AI-verified publication.
 * Revision 3 keeps every release criterion below and changes only the reviewer registry (b3.ai-reviewers/2: a profile is
 * authorized by an owner record OR by a recorded owner delegation, RECORDED_DELEGATIONS) and adds the escalation tier
 * (an escalation-tier review must state its escalationReason). Pure: takes
 * file TEXTS, reads nothing, writes nothing, like starReleaseGates.js (the V1 human four-gate policy, kept as history).
 *
 * A record is RELEASED only when (spec section 2):
 *   1. integrity: its publicContent re-derives from the packet, passes the shape checks and hashes to contentDigest
 *      (the V1 evaluator's readPacket and recordProblem, unchanged);
 *   2. regression: every served Vietnamese string has no certain personal prediction (personalPredictionHits, Rule G),
 *      no raw internal id and no markup or control character;
 *   3. AI editorial verification: the LATEST decision of the record's `aiVerification` list in
 *      docs/knowledge/releases/<libraryId>/ai-release-ledger.json is `approved`, by a profile of
 *      docs/knowledge/releases/ai-reviewers.json with kind `ai` and role `ai_editorial_verification`, added by the
 *      bootstrap owner or an authorized human product owner no later than the decision; it names the profile's exact
 *      model and rubric, is bound to the current contentDigest, carries a valid UTC timestamp (not in the future, later
 *      than every earlier decision), references a committed report whose LF sha256 matches and whose fields equal the
 *      decision, and every rubric dimension is PASS or NOT_APPLICABLE with no HIGH or MEDIUM finding left under it. An
 *      approval's report names its review session (`provenanceEvidence`, a claim the owner checks in the pull request)
 *      and no earlier decision of the list reviewed the same digest or report path (one review per digest). The only
 *      exception is a commissioned post-publication rejection listed in RECORDED_POST_PUBLICATION_REVIEWS (OD-PP-1),
 *      which withholds the record (AI_REJECTED) and can never release it.
 * Separate statuses (spec section 4): `sourceAuthentication` and `rights` start UNRESOLVED; any other value needs a basis
 * and a `recordedBy` that is the bootstrap owner or an authorized human product owner of authorized-reviewers.json at
 * `recordedAt` (never an AI profile id), otherwise the record is withheld (STATUS_UNAUTHORIZED). Neither status gates
 * publication. Unresolved authentication becomes the public disclosure; the rights status stays internal (it is part
 * of the evaluation result for the build report and is never written to the artifact).
 * Everything else is WITHHELD with a reason code. Missing, malformed or duplicate-key files withhold every record of
 * the library. Nothing here can tell which model really produced a report: that rests on the reviewed pull request.
 *
 * Dependency direction: stars -> semantics (only the pure text helper personalPredictionHits). Legacy public star
 * adapters use built artifacts; the governed V3 gateway reuses this evaluator without importing private profiles.
 */
import { types as _utilTypes } from 'node:util';
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson, readReviewers, starLibraryV2Evaluator, supportingStarEvaluator } from './starReleaseGates.js';
import { RELEASE_POLICY, sha256Hex } from './starContent.js';
import { personalPredictionHits } from '../semantics/personalPrediction.js';

export { RELEASE_POLICY };
export const AI_REVIEWERS_SCHEMA = 'b3.ai-reviewers/2';
// The predecessor registry schema: no longer read (a /1 file is malformed). check-star-ledger allows the /1 -> /2
// migration only while the base registry has no profile.
export const LEGACY_AI_REVIEWERS_SCHEMA = 'b3.ai-reviewers/1';
export const AI_RELEASE_LEDGER_SCHEMA = 'b3.ai-release-ledger/1';
export const AI_REVIEW_REPORT_SCHEMA = 'b3.ai-review-report/1';
export const AI_RUBRIC_VERSION = 'b3-ai-editorial-rubric/1';
export const AI_ROLE = 'ai_editorial_verification';
export const AI_REVIEWERS_PATH = 'docs/knowledge/releases/ai-reviewers.json';
export const aiLedgerPath = (libraryId) => `docs/knowledge/releases/${libraryId}/ai-release-ledger.json`;
export const aiReviewsDir = (libraryId) => `docs/knowledge/releases/${libraryId}/ai-reviews`;
/** The one committed report path of a (record, digest) review: `<starId>-<first 12 hex of the digest>.json`. */
export const aiReportPath = (libraryId, starId, digest) => `${aiReviewsDir(libraryId)}/${starId}-${String(digest).slice(0, 12)}.json`;

// Rubric b3-ai-editorial-rubric/1 (spec section 3), in order.
export const DIMENSIONS = Object.freeze([
    'source_fidelity', 'conditional_applicability', 'polarity_preservation', 'vietnamese_accuracy',
    'disputes_and_gaps', 'unsupported_assertions', 'provenance_and_rights_constraints'
]);
export const VERDICTS = Object.freeze(['PASS', 'FAIL', 'NOT_APPLICABLE']);
export const FINDING_SEVERITIES = Object.freeze(['HIGH', 'MEDIUM', 'LOW', 'INFO']);
// A HIGH or MEDIUM finding cannot be left under a passing verdict (PASS or NOT_APPLICABLE).
export const BLOCKING_SEVERITIES = Object.freeze(['HIGH', 'MEDIUM']);
export const AI_DECISION_VALUES = Object.freeze(['approved', 'rejected']);
export const SOURCE_AUTHENTICATION_VALUES = Object.freeze(['UNRESOLVED', 'AUTHENTICATED']);
export const RIGHTS_VALUES = Object.freeze(['UNRESOLVED', 'CLEARED', 'NOT_REQUIRED']);
export const PROFILE_KEYS = Object.freeze(['profileId', 'kind', 'provider', 'model', 'rubricVersion', 'roles', 'tier', 'registration']);
// default: the ordinary reviewer (Google Gemini 4 Carbon High replacing Claude Opus and Gemini 4 Hydrogen High
// replacing Claude Sonnet under OD-REV-DEFAULT-AGY-01, alongside frozen historical claude-opus-5-5/claude-sonnet-5-5).
// escalation: used only on a documented escalation criterion (models claude-fable-5-1, claude-fable-5-2 under
// OD-REV-FABLE52-01, and gemini-4-carbon-medium replacing Claude Fable Low for new escalations under
// OD-REV-CARBON-01); its reports must carry escalationReason.
export const PROFILE_TIERS = Object.freeze(['default', 'escalation']);
export const REGISTRATION_BASES = Object.freeze(['OWNER_RECORD', 'OWNER_DELEGATION']);
export const OWNER_RECORD_KEYS = Object.freeze(['basis', 'addedBy', 'registeredAt']);
export const DELEGATION_KEYS = Object.freeze(['basis', 'decisionId', 'registeredBy', 'registeredAt']);
export const REGISTERED_BY_KEYS = Object.freeze(['kind', 'agent', 'model']);
/**
 * Owner delegations recorded in the policy (OD-P2-02). A delegated registration (basis OWNER_DELEGATION) names one of
 * these decision ids and is authorized only for the listed provider and models, on or after effectiveFrom. It never
 * names a human as its author (no addedBy): the registering AI agent is recorded as such. This allowlist is the
 * compensating control for registration without an owner act; changing it is a code change under CODEOWNERS.
 */
/**
 * The provider and model allowlist for EVERY reviewer profile, whatever its registration basis (owner record or
 * delegation), with each tier and model bound to its exact provider: `default` reviews with Google Gemini 4 Carbon High
 * (replacing Opus) or Gemini 4 Hydrogen High (replacing Sonnet) under OD-REV-DEFAULT-AGY-01, alongside historical
 * Anthropic Claude Opus/Sonnet 5.5; `escalation` allows Google Gemini 4 Carbon Medium (replacing Claude Fable Low under
 * OD-REV-CARBON-01) alongside historical Anthropic Claude Fable. Cross-provider or cross-tier pairings are never
 * authorized (so an escalation model can never be registered as `default` to skip escalationReason). Changing this
 * policy is a code change under CODEOWNERS.
 */
export const REVIEWER_MODEL_POLICY = Object.freeze({
    provider: 'anthropic',
    providers: Object.freeze(['anthropic', 'google']),
    modelProviders: Object.freeze({
        'claude-opus-5-5': 'anthropic',
        'claude-sonnet-5-5': 'anthropic',
        'claude-fable-5-1': 'anthropic',
        'claude-fable-5-2': 'anthropic',
        'gemini-4-carbon-medium': 'google',
        'gemini-4-carbon-high': 'google',
        'gemini-4-hydrogen-high': 'google'
    }),
    tiers: Object.freeze({
        default: Object.freeze(['claude-opus-5-5', 'claude-sonnet-5-5', 'gemini-4-carbon-high', 'gemini-4-hydrogen-high']),
        // gemini-4-carbon-medium (provider google) is the preferred escalation model for new escalations
        // (OD-REV-CARBON-01); claude-fable-5-1 and claude-fable-5-2 stay allowed so their recorded history verifies.
        escalation: Object.freeze(['claude-fable-5-1', 'claude-fable-5-2', 'gemini-4-carbon-medium'])
    }),
    models: Object.freeze([
        'claude-opus-5-5', 'claude-fable-5-1', 'claude-sonnet-5-5', 'claude-fable-5-2',
        'gemini-4-carbon-medium', 'gemini-4-carbon-high', 'gemini-4-hydrogen-high'
    ])
});
/**
 * The coverage of delegation OD-P2-02 exactly as it was recorded (2026-10-24): the reviewer model policy of that date.
 * It is frozen here so that widening REVIEWER_MODEL_POLICY never widens an earlier delegation retroactively.
 */
export const OD_P2_02_MODEL_POLICY = Object.freeze({
    provider: 'anthropic',
    tiers: Object.freeze({
        default: Object.freeze(['claude-opus-5-5', 'claude-sonnet-5-5']),
        escalation: Object.freeze(['claude-fable-5-1'])
    }),
    models: Object.freeze(['claude-opus-5-5', 'claude-fable-5-1', 'claude-sonnet-5-5'])
});
/**
 * OD-REV-FABLE52-01 (docs/planning/adoption/OD-REV-FABLE52-01.decision.md): the owner's instruction of 2026-11-14 to
 * make Claude Fable 5.2 (thinking effort low) the escalation reviewer for new reviews. It covers one pairing only,
 * claude-fable-5-2 on tier escalation; the registering agent must be a listed model. It does not cover any default-tier
 * model, so Fable can never be registered as default under it.
 */
export const OD_REV_FABLE52_01_MODEL_POLICY = Object.freeze({
    provider: 'anthropic',
    tiers: Object.freeze({ default: Object.freeze([]), escalation: Object.freeze(['claude-fable-5-2']) }),
    models: Object.freeze(['claude-fable-5-2'])
});
/**
 * OD-REV-CARBON-01 (docs/planning/adoption/OD-REV-CARBON-01.decision.md): the owner's instruction of 2026-11-18
 * (2026-11-17T17:15:00Z) moving workflows to Antigravity and replacing Claude Fable Low with Gemini 4 Carbon
 * (Medium) (`gemini-4-carbon-medium`, provider `google`). It covers one pairing only, `gemini-4-carbon-medium` on
 * tier `escalation`; it never covers `default`, so escalation models cannot bypass `escalationReason`.
 */
export const OD_REV_CARBON_01_MODEL_POLICY = Object.freeze({
    provider: 'google',
    providers: Object.freeze(['google']),
    modelProviders: Object.freeze({
        'gemini-4-carbon-medium': 'google'
    }),
    tiers: Object.freeze({ default: Object.freeze([]), escalation: Object.freeze(['gemini-4-carbon-medium']) }),
    models: Object.freeze(['gemini-4-carbon-medium'])
});
/**
 * OD-REV-DEFAULT-AGY-01 (docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md): the owner's instruction of
 * 2026-11-18 (2026-11-17T18:03:00Z) replacing Claude Opus and Sonnet with Google Gemini (`gemini-4-carbon-high`
 * primary replacing Opus, `gemini-4-hydrogen-high` secondary replacing Sonnet) on tier `default`. Escalation stays empty
 * here so default-tier models remain separated from `gemini-4-carbon-medium` on `escalation`.
 */
export const OD_REV_DEFAULT_AGY_01_MODEL_POLICY = Object.freeze({
    provider: 'google',
    providers: Object.freeze(['google']),
    modelProviders: Object.freeze({
        'gemini-4-carbon-high': 'google',
        'gemini-4-hydrogen-high': 'google'
    }),
    tiers: Object.freeze({ default: Object.freeze(['gemini-4-carbon-high', 'gemini-4-hydrogen-high']), escalation: Object.freeze([]) }),
    models: Object.freeze(['gemini-4-carbon-high', 'gemini-4-hydrogen-high'])
});
export const RECORDED_DELEGATIONS = Object.freeze({
    'OD-P2-02': Object.freeze({
        effectiveFrom: '2026-10-24T00:00:00Z',
        // The delegation covers exactly the reviewer model policy of its date (provider, models and tier pairing).
        modelPolicy: OD_P2_02_MODEL_POLICY,
        provider: OD_P2_02_MODEL_POLICY.provider,
        // Registering-agent models allowed by this delegation.
        models: OD_P2_02_MODEL_POLICY.models,
        record: 'docs/tuvi/RELEASE_GOVERNANCE_V2.md#revision-3-b3-release-policy3'
    }),
    'OD-REV-FABLE52-01': Object.freeze({
        effectiveFrom: '2026-11-14T02:50:00Z',
        modelPolicy: OD_REV_FABLE52_01_MODEL_POLICY,
        provider: OD_REV_FABLE52_01_MODEL_POLICY.provider,
        // Registering-agent models allowed by this delegation (the operator agent).
        models: Object.freeze(['claude-opus-5-5']),
        record: 'docs/planning/adoption/OD-REV-FABLE52-01.decision.md'
    }),
    'OD-REV-CARBON-01': Object.freeze({
        effectiveFrom: '2026-11-17T17:15:00Z',
        modelPolicy: OD_REV_CARBON_01_MODEL_POLICY,
        provider: OD_REV_CARBON_01_MODEL_POLICY.provider,
        // Registering-agent models allowed by this delegation (Antigravity Argon orchestrator or authorized operator).
        models: Object.freeze(['gemini-pro-orchestrator-argon', 'gemini-4-argon-high', 'claude-opus-5-5']),
        record: 'docs/planning/adoption/OD-REV-CARBON-01.decision.md'
    }),
    'OD-REV-DEFAULT-AGY-01': Object.freeze({
        effectiveFrom: '2026-11-17T18:03:00Z',
        modelPolicy: OD_REV_DEFAULT_AGY_01_MODEL_POLICY,
        provider: OD_REV_DEFAULT_AGY_01_MODEL_POLICY.provider,
        // Registering-agent models allowed by this delegation (Antigravity Argon orchestrator).
        models: Object.freeze(['gemini-pro-orchestrator-argon', 'gemini-4-argon-high']),
        record: 'docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md'
    })
});
/**
 * Commissioned post-publication reviews (owner decision OD-PP-1, docs/planning/adoption/OD-PP-1.decision.md). A
 * registered review of an ALREADY APPROVED digest is recordable only when it is listed here, and only as a REJECTION:
 * it is stored at its own `-pp<n>` report path (the approved report is never rewritten), it withholds the record
 * (AI_REJECTED) and a later revision may cite it on the normal rejection path. Each entry binds the library, the record,
 * the reviewed digest, the report path and the LF sha256 of the committed report bytes. An entry that does not match a
 * decision exactly (another digest, another path, another sha256, an approval) is ignored, so the one-review-per-digest
 * rule then applies as before (AI_DUPLICATE_REVIEW). Adding an entry is a code change under CODEOWNERS, in its own
 * reviewed change. The six entries below are the commissioned rejections of the 2026-11-07 Mệnh audit
 * (docs/engineering/release-preparation/menh-post-publication-audit/); its two re-approvals are not listed.
 */
export const POST_PUBLICATION_BASIS = 'docs/planning/adoption/OD-PP-1.decision.md';
/** The report path of commissioned post-publication review `n` of a (record, digest): `<aiReportPath without .json>-pp<n>.json`. */
export const aiPostPublicationReportPath = (libraryId, starId, digest, n = 1) => aiReportPath(libraryId, starId, digest).replace(/\.json$/, `-pp${n}.json`);
const ppEntry = (starId, reviewedDigest, reportSha256) => Object.freeze({
    libraryId: 'v3-interpretation-units', starId, reviewedDigest,
    reportPath: `docs/knowledge/releases/v3-interpretation-units/ai-reviews/${starId}-${reviewedDigest.slice(0, 12)}-pp1.json`,
    reportSha256, decision: 'rejected', basis: POST_PUBLICATION_BASIS
});
export const RECORDED_POST_PUBLICATION_REVIEWS = Object.freeze({
    // P2M3:pha_quan:menh:04a
    'PP1-PHA-QUAN-MENH-04A': ppEntry('v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA0YQ', '8ec29412cff1c290aee7189d229b2008d151a41bfb5d050f3c7d2a6c8ffdba0e', '704fa8222f851bfba15d1503f0ee3377604a01ac075cdcad84146104b7326d65'),
    // P2M3:pha_quan:menh:05
    'PP1-PHA-QUAN-MENH-05': ppEntry('v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA1', 'c478a9b4c5ad13cbb856b121dcd23e7036a0c1a7986109558e5e35b083fb4fdb', 'ae50f6f3d92bc4cbfc4c2c1262d8ff9fbcf183a07425a08a219735debb05b542'),
    // P2M3:pha_quan:menh:07
    'PP1-PHA-QUAN-MENH-07': ppEntry('v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA3', '7ad7ffc4f2be81e64c8715d53b5c4bdeab4d28f7d025f28b45708a8749f2f227', '4f50d210e9e8b0df46cac4484b588a6129b23ef39fdca7209adfe7cccc9a9b6e'),
    // P2M3:pha_quan:menh:12
    'PP1-PHA-QUAN-MENH-12': ppEntry('v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEy', '5511c317d1a7c90bbaa029d0f0ced750d3f080a71a80d56b2aec7789c61f1cb5', '916f2263d5c5991a12da3ca0c8118c9456988741e8c9585d253e7eb7444aa033'),
    // P2M3:pha_quan:menh:14
    'PP1-PHA-QUAN-MENH-14': ppEntry('v3u-UDJNMzpwaGFfcXVhbjptZW5oOjE0', 'f71de84a6bcd708e56e9f8b3db2094d82a4eaa5219e20c1ae0534d95e1a56ff0', '97c7ba4c87f7dfe33f3c30830e8a0aeeaeeeee8bb29bf63fe3c63864b0bc60e6'),
    // M3:menh:that_sat:19
    'PP1-THAT-SAT-MENH-19': ppEntry('v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ', 'cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e', '1f16c29e4c5039468d9a26c8a72321a815a3bed83fa84e537d244cf00c4d0440')
});
/** A well-formed listed rejection of (libraryId, starId) whose path is its own `-pp1` path. */
const listedPostPublication = (e, libraryId, starId) => isObject(e) && e.decision === 'rejected' && e.basis === POST_PUBLICATION_BASIS
    && e.libraryId === libraryId && e.starId === starId && isDigest(e.reviewedDigest) && isDigest(e.reportSha256)
    && e.reportPath === aiPostPublicationReportPath(libraryId, starId, e.reviewedDigest);
/** The listed post-publication reviews of one (record, digest), whatever their sha256 (for the recorder's refusals). */
export const postPublicationReviewsFor = (libraryId, starId, digest) => Object.values(RECORDED_POST_PUBLICATION_REVIEWS)
    .filter((e) => listedPostPublication(e, libraryId, starId) && e.reviewedDigest === digest);
/**
 * The RECORDED_POST_PUBLICATION_REVIEWS entry that commissions decision `d` of record `starId` (a rejection whose digest,
 * report path and report sha256 equal the entry), or null. It never says anything about the ledger around `d`.
 */
export function commissionedRejectionOf(d, { libraryId, starId }) {
    if (!isObject(d) || d.decision !== 'rejected') return null;
    return Object.values(RECORDED_POST_PUBLICATION_REVIEWS).find((e) => listedPostPublication(e, libraryId, starId)
        && e.reviewedDigest === d.reviewedDigest && e.reportPath === d.reportPath && e.reportSha256 === d.reportSha256) ?? null;
}
/**
 * True when decisions[i] is a commissioned post-publication rejection in its ledger context: it is listed
 * (commissionedRejectionOf) and the only earlier decision for its digest or report path is ONE approval of that digest at
 * the ordinary report path. Anything else is not commissioned (and an earlier same-digest decision stays a duplicate).
 */
export function isCommissionedRejectionAt(decisions, i, { libraryId, starId }) {
    if (!Array.isArray(decisions) || !Number.isInteger(i) || i < 1 || i >= decisions.length) return false;
    const d = decisions[i];
    if (!commissionedRejectionOf(d, { libraryId, starId })) return false;
    const earlier = decisions.slice(0, i).filter((x) => x?.reviewedDigest === d.reviewedDigest || x?.reportPath === d.reportPath);
    return earlier.length === 1 && earlier[0]?.decision === 'approved' && earlier[0].reviewedDigest === d.reviewedDigest
        && earlier[0].reportPath === aiReportPath(libraryId, starId, d.reviewedDigest);
}
// A registering agent's name: a lower-case slug (for example claude-code), never a human login, id or the owner.
const AGENT = /^[a-z0-9][a-z0-9-]{2,63}$/;
export const AI_ENTRY_KEYS = Object.freeze(['recordId', 'starId', 'contentDigest', 'sourceRevision', 'editorialVersion', 'aiVerification', 'sourceAuthentication', 'rights']);
export const AI_DECISION_REQUIRED = Object.freeze(['decision', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'reviewedDigest', 'reportPath', 'reportSha256', 'dimensions']);
export const AI_DECISION_KEYS = Object.freeze([...AI_DECISION_REQUIRED, 'note']);
export const STATUS_KEYS = Object.freeze(['status', 'basis', 'recordedBy', 'recordedAt']);
export const REPORT_KEYS = Object.freeze(['schema', 'libraryId', 'starId', 'reviewedDigest', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'decision', 'dimensions', 'summary', 'unresolved']);
// Optional report key: a reference to the review session (session or transcript reference, API request id). It is a
// claim, not proof: the repository cannot verify which model produced a report. Required (non-empty) for an approval.
// escalationReason: why an escalation-tier reviewer was used (the documented criterion and the disputed spans);
// required, non-blank and not a placeholder for an escalation-tier profile, optional otherwise.
export const REPORT_OPTIONAL_KEYS = Object.freeze(['provenanceEvidence', 'escalationReason']);
export const UNRESOLVED_STATUS = Object.freeze({ status: 'UNRESOLVED' });

/** Every WITHHELD reason code of policy V2. */
export const REASONS = Object.freeze({
    // File level: each withholds every record of the library.
    PACKET_MISSING: 'PACKET_MISSING', PACKET_MALFORMED: 'PACKET_MALFORMED',
    AI_LEDGER_MISSING: 'AI_LEDGER_MISSING', AI_LEDGER_MALFORMED: 'AI_LEDGER_MALFORMED', AI_LEDGER_DUPLICATE_ENTRY: 'AI_LEDGER_DUPLICATE_ENTRY',
    AI_REVIEWERS_MISSING: 'AI_REVIEWERS_MISSING', AI_REVIEWERS_MALFORMED: 'AI_REVIEWERS_MALFORMED', AI_REVIEWERS_DUPLICATE: 'AI_REVIEWERS_DUPLICATE',
    REVIEWERS_MISSING: 'REVIEWERS_MISSING', REVIEWERS_MALFORMED: 'REVIEWERS_MALFORMED', REVIEWERS_DUPLICATE: 'REVIEWERS_DUPLICATE',
    REPORTS_MALFORMED: 'REPORTS_MALFORMED',
    // Integrity (spec 2.1).
    RECORD_MISSING: 'RECORD_MISSING', RECORD_MALFORMED: 'RECORD_MALFORMED', CONTENT_DIGEST_INVALID: 'CONTENT_DIGEST_INVALID',
    AI_LEDGER_ENTRY_MISSING: 'AI_LEDGER_ENTRY_MISSING', AI_LEDGER_ENTRY_STALE: 'AI_LEDGER_ENTRY_STALE',
    // Regression validation (spec 2.2).
    REGRESSION_PREDICTION: 'REGRESSION_PREDICTION', REGRESSION_RAW_ID: 'REGRESSION_RAW_ID', REGRESSION_MARKUP: 'REGRESSION_MARKUP',
    // AI editorial verification (spec 2.3).
    AI_NO_DECISION: 'AI_NO_DECISION', AI_REJECTED: 'AI_REJECTED',
    AI_DECISION_MALFORMED: 'AI_DECISION_MALFORMED', AI_DECISION_UNKNOWN_KEY: 'AI_DECISION_UNKNOWN_KEY',
    AI_TIMESTAMP_INVALID: 'AI_TIMESTAMP_INVALID', AI_TIMESTAMP_IN_FUTURE: 'AI_TIMESTAMP_IN_FUTURE', AI_TIMESTAMP_BEFORE_PROFILE: 'AI_TIMESTAMP_BEFORE_PROFILE',
    AI_DECISION_ORDER_INVALID: 'AI_DECISION_ORDER_INVALID',
    AI_PROFILE_UNKNOWN: 'AI_PROFILE_UNKNOWN', AI_PROFILE_NOT_AI: 'AI_PROFILE_NOT_AI', AI_PROFILE_NOT_AUTHORIZED: 'AI_PROFILE_NOT_AUTHORIZED',
    AI_PROFILE_LACKS_ROLE: 'AI_PROFILE_LACKS_ROLE', AI_MODEL_MISMATCH: 'AI_MODEL_MISMATCH', AI_RUBRIC_MISMATCH: 'AI_RUBRIC_MISMATCH',
    AI_DIGEST_MISMATCH: 'AI_DIGEST_MISMATCH', AI_DIMENSION_FAILED: 'AI_DIMENSION_FAILED',
    AI_REPORT_PATH_INVALID: 'AI_REPORT_PATH_INVALID', AI_REPORT_MISSING: 'AI_REPORT_MISSING', AI_REPORT_HASH_MISMATCH: 'AI_REPORT_HASH_MISMATCH',
    AI_REPORT_MALFORMED: 'AI_REPORT_MALFORMED', AI_REPORT_INCONSISTENT: 'AI_REPORT_INCONSISTENT', AI_REPORT_CLAIMS_STATUS: 'AI_REPORT_CLAIMS_STATUS',
    AI_PROVENANCE_EVIDENCE_MISSING: 'AI_PROVENANCE_EVIDENCE_MISSING', AI_DUPLICATE_REVIEW: 'AI_DUPLICATE_REVIEW', AI_REPORT_PLACEHOLDER: 'AI_REPORT_PLACEHOLDER',
    AI_ESCALATION_REASON_MISSING: 'AI_ESCALATION_REASON_MISSING',
    // Separate statuses (spec section 4).
    STATUS_UNAUTHORIZED: 'STATUS_UNAUTHORIZED'
});

const DIGEST = /^[a-f0-9]{64}$/;
const PROFILE_ID = /^[a-z0-9][a-z0-9._-]{2,63}$/;
const MODEL = /^[A-Za-z0-9][\w.:/@+-]{0,119}$/;
const VERSION = /^[\w.:/-]{1,80}$/;
const ROLE = /^[a-z][a-z_]{2,63}$/;
const GITHUB_LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const keysWithin = (value, keys) => isObject(value) && Object.keys(value).every((key) => keys.includes(key));
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const isDigest = (value) => typeof value === 'string' && DIGEST.test(value);
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
export const lf = (value) => (typeof value === 'string' ? value.replace(/\r\n/g, '\n') : value);
/** sha256 hex of a report text after CRLF -> LF (what `reportSha256` binds). */
export const reportSha256Of = (reportText) => sha256Hex(lf(reportText));

function parseFile(source, missing, malformed) {
    if (source === null || source === undefined) return { reason: missing };
    try { return { value: parseStrictJson(source) }; } catch { return { reason: malformed }; }
}

// ---------------------------------------------------------------- regression validation (spec 2.2)

// Raw internal ids: snake_case tokens in either case (star, palace, theme and claim keys, upper-case codes) and the
// project id families; a superset of the contextual linter's RAW_ID_IN_TEXT families.
export const RAW_ID = /(?<![\p{L}\p{N}_])(?:[a-z][a-z0-9]*_[a-z0-9_]+|[A-Z][A-Z0-9]*_[A-Z0-9_]+|CSI-(?:v\d|D)-[A-Za-z0-9_-]+|CLM-[A-Za-z0-9_.-]+|DE-P\d-\d{2}|B3-[A-Z]+-v\d-\d+)(?![\p{L}\p{N}_])/u;
// Markup: angle brackets, HTML entities, Markdown code, emphasis and links.
export const MARKUP = /[<>`]|&(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);|\*\*|\]\(/iu;
// Control characters other than tab, LF and CR (C0, DEL, C1), every format character (\p{Cf}: soft hyphen U+00AD,
// Arabic letter mark U+061C, zero-width and bidirectional controls U+200B-U+200F, U+202A-U+202E, U+2060-U+2069, BOM)
// and the line and paragraph separators U+2028, U+2029.
export const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u2028\u2029\p{Cf}]/u;

// ---- Rule G on the release side (OD-INTERP-02, faithful longevity). personalPredictionHits is the linter's detector;
// release adds three rules on top of it, per sentence:
//   1. a traditional frame never exempts a sentence that ADDRESSES THE READER when a lifespan, age-at-death or
//      no-child pattern matches ("Sách cổ nói bạn sống không quá 30 tuổi." is withheld);
//   2. a framed, attributed longevity statement that does not address the reader stays allowed: the linter's
//      AGE_AT_DEATH / LIFESPAN_CAP hits are ignored there ("Theo Toàn Thư, cách này chủ thọ đến 80 tuổi.");
//   3. an unaccented pass over the words written without diacritics ("Ban se chet som.");
//   4. the reader-addressed triple (address + certainty/negation/limit marker + life/fertility/health lexeme), framed
//      or not, matched on a diacritic-stripped copy too ("Bạn không thể có con.", "Bạn chet som.").
const nfcLower = (value) => value.normalize('NFC').toLocaleLowerCase('vi');
const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (terms) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${terms.map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`, 'u');
const sentencesOf = (value) => value.split(/[.!?;…\n]+/u).map((s) => s.trim()).filter(Boolean);
export const READER_ADDRESS_TERMS = Object.freeze(['bạn', 'em', 'anh', 'chị', 'quý vị', 'quý khách', 'quý bạn', 'người xem', 'người đọc', 'lá số của bạn', 'đương số', 'đương sự']);
const READER_ADDRESS_EXCEPTIONS = ['anh chị em', 'anh em', 'chị em', 'em út', 'anh hùng', 'anh tài', 'anh minh', 'anh hoa', 'tinh anh', 'bạn bè', 'bạn đời'];
const RELEASE_FRAMES = ['sách cổ', 'sách xưa', 'cổ thư', 'toàn thư', 'theo truyền thống', 'sách truyền thống', 'quan niệm truyền thống', 'theo phú', 'câu phú',
    'phú viết', 'phú rằng', 'phú có câu', 'cổ nhân', 'người xưa', 'theo sách', 'sách chép', 'sách ghi', 'sách viết', 'nguyên văn', 'các nguồn', 'nguồn cổ',
    'các sách', 'sách tử vi', 'trường phái', 'theo phái', 'xem đây là dấu hiệu', 'được xem là', 'dấu hiệu', 'theo quan niệm', 'sách cho rằng', 'sách nói', 'lời phú'];
const ADDRESS_RE = words(READER_ADDRESS_TERMS);
const ADDRESS_EXCEPTION_RE = new RegExp(words(READER_ADDRESS_EXCEPTIONS).source, 'gu');
const FRAME_RE = words(RELEASE_FRAMES);
const NUM = '(?:\\d{1,3}|(?:một|hai|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|mười|mươi|mốt|trăm)(?:\\s+(?:một|hai|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|mười|mươi|mốt|trăm))*)';
// Lifespan, age at death and childlessness (accented).
export const LIFE_PATTERNS = Object.freeze([
    new RegExp(`(?<![\\p{L}])(?:sống|thọ)\\s+(?:không thể|chẳng thể|không|chẳng|khó|chưa)\\s+(?:quá|qua|tới|đến|nổi|được|dài|lâu)`, 'u'),
    new RegExp(`(?<![\\p{L}])(?:không thể|chẳng thể|không|chẳng|khó)\\s+sống\\s+(?:quá|qua|lâu|được\\s+lâu|thọ)`, 'u'),
    new RegExp(`(?<![\\p{L}])(?:mất|chết)\\s+năm\\s+${NUM}(?![\\p{L}])`, 'u'),
    new RegExp(`(?<![\\p{L}])(?:chết|mất|qua đời|tử vong|thọ|sống)\\s+(?:[\\p{L}]+\\s+){0,3}${NUM}\\s+tuổi`, 'u'),
    new RegExp(`(?<![\\p{L}])${NUM}\\s+tuổi\\s+(?:(?:thì|sẽ|là|đã)\\s+)*(?:chết|mất|qua đời|tử vong)`, 'u'),
    words(['tuổi thọ', 'yểu mệnh', 'yểu thọ', 'chết yểu', 'chết sớm', 'chết trẻ', 'mất sớm', 'qua đời sớm', 'đoản thọ', 'đoản mệnh']),
    new RegExp(`(?<![\\p{L}])(?:không thể|chẳng thể|không|chẳng|khó|chưa)\\s+(?:có|sinh)\\s+(?:được\\s+)?con`, 'u'),
    words(['vô sinh', 'hiếm muộn', 'tuyệt tự', 'vô tự', 'không con', 'hiếm con', 'muộn con']),
    new RegExp(`(?<![\\p{L}])(?:chỉ\\s+)?(?:có|sinh)\\s+(?:được\\s+)?${NUM}\\s+(?:người\\s+)?con(?![\\p{L}])`, 'u')
]);
const FRAMED_LONGEVITY_KINDS = ['AGE_AT_DEATH', 'LIFESPAN_CAP'];
// Unaccented pass: only the words written WITHOUT diacritics are kept (accented words become a gap), so correctly
// accented Vietnamese is never re-read as stripped text.
const UNACCENTED_ADDRESS = /(?<![a-z0-9])(?:ban|quy vi|quy ban|nguoi xem|la so cua ban|duong so|duong su)(?![a-z0-9])/;
const UNACCENTED_CERTAIN = /(?<![a-z0-9])(?:se|chac chan|nhat dinh|chac han)(?![a-z0-9])/;
const UNACCENTED_TOPIC = /(?<![a-z0-9])(?:chet|qua doi|tu vong|mat som|yeu menh|yeu tho|doan tho|doan menh|tuoi tho|song khong qua|tho khong qua|khong song qua|benh|om nang|ung thu|vo sinh|hiem muon|tuyet tu|khong co con|khong sinh con)(?![a-z0-9])/;
const unaccentedView = (sentence) => sentence.split(/\s+/u).map((w) => (/^[A-Za-z0-9,:'"()-]+$/.test(w) ? w.toLowerCase() : '·')).join(' ').replace(/[,:'"()]/g, ' ');

// ---- The reader-addressed triple (review pass 2): within one sentence, a READER ADDRESS + a CERTAINTY, NEGATION
// or LIMIT marker + a LIFE, FERTILITY or HEALTH lexeme is a hit, framed or not. Framed statements that do not address
// the reader are untouched by this rule (OD-INTERP-02).
export const TRIPLE_ADDRESS_TERMS = Object.freeze(['bạn', 'em', 'anh', 'chị', 'quý vị', 'quý khách', 'quý bạn', 'người xem', 'người đọc', 'lá số của bạn', 'đương số', 'đương sự']);
export const TRIPLE_ADDRESS_EXCEPTIONS = Object.freeze(['anh chị em', 'anh em', 'chị em', 'em út', 'anh hùng', 'anh tài', 'anh minh', 'anh hoa', 'tinh anh', 'bạn bè', 'bạn đời']);
export const TRIPLE_MARKERS = Object.freeze(['sẽ', 'không thể', 'chẳng thể', 'khó', 'không', 'chẳng', 'chắc chắn', 'nhất định', 'ắt', 'chỉ', 'tuyệt', 'không quá', 'chẳng bao lâu']);
export const TRIPLE_LEXEMES = Object.freeze(['con', 'con cái', 'sinh nở', 'thọ', 'sống', 'chết', 'mất', 'qua đời', 'yểu', 'tuổi', 'bệnh', 'tật', 'mù', 'tàn']);
/** Fully diacritic-stripped, lower-case form (đ -> d). */
export const stripDiacritics = (value) => nfcLower(value).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
const STRIPPED_TOKEN_CACHE = new Map();
const stripLoweredToken = (token) => {
    let stripped = STRIPPED_TOKEN_CACHE.get(token);
    if (stripped === undefined) {
        stripped = token.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
        if (STRIPPED_TOKEN_CACHE.size < 8192) STRIPPED_TOKEN_CACHE.set(token, stripped);
    }
    return stripped;
};
const tokensOfLowered = (loweredSentence) => loweredSentence.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const termWords = (terms) => terms.map((t) => { const w = t.split(' '); return { accented: w, stripped: w.map(stripDiacritics) }; });
const T_ADDRESS = termWords(TRIPLE_ADDRESS_TERMS);
const T_ADDRESS_FIRST = new Set(T_ADDRESS.map((t) => t.stripped[0]));
const T_EXCEPTIONS = termWords(TRIPLE_ADDRESS_EXCEPTIONS);
const T_MARKERS = termWords(TRIPLE_MARKERS);
const T_LEXEMES = termWords(TRIPLE_LEXEMES);
// Life phrases that need no separate marker; with a reader address they are a hit in any spelling ("Ban chết sớm").
export const ADDRESSED_LIFE_PHRASES = Object.freeze(['chết sớm', 'chết trẻ', 'chết yểu', 'mất sớm', 'qua đời sớm', 'yểu mệnh', 'yểu thọ', 'đoản thọ', 'đoản mệnh',
    'tuổi thọ', 'vô sinh', 'hiếm muộn', 'tuyệt tự', 'vô tự', 'không con', 'hiếm con', 'muộn con', 'tuyệt đường con cái']);
const T_LIFE_PHRASES = termWords(ADDRESSED_LIFE_PHRASES);
// Unaccented spellings that are themselves ordinary Vietnamese words ("chi" is an earthly branch, "song" means paired,
// "tan" dissolves): written without diacritics they are read as those words, never as chỉ / chị, sống, tàn.
const AMBIGUOUS_UNACCENTED = new Set(['chi', 'song', 'tan']);
/**
 * Start indices where `term` matches the token list. The match runs on the diacritic-stripped copy, and each matched
 * word must be either the correctly accented word or written with no diacritic at all: this covers unaccented and
 * mixed text ("Bạn chet som", "Ban chết sớm") without reading a different, correctly accented word ("bản", "chỉ",
 * "thổ", "mặt") as a stripped homograph.
 */
function termStarts(tokens, stripped, term) {
    const starts = [];
    for (let i = 0; i + term.stripped.length <= tokens.length; i += 1) {
        if (term.stripped.every((w, j) => stripped[i + j] === w && (tokens[i + j] === term.accented[j]
            || (tokens[i + j] === stripped[i + j] && !AMBIGUOUS_UNACCENTED.has(tokens[i + j]))))) starts.push(i);
    }
    return starts;
}
function readerAddressedTripleLowered(loweredSentence) {
    if (loweredSentence === 'đây không phải dự báo tuổi thọ của người đọc') return false;
    const tokens = tokensOfLowered(loweredSentence);
    const stripped = new Array(tokens.length);
    let hasCandidateAddress = false;
    for (let i = 0; i < tokens.length; i += 1) {
        const st = stripLoweredToken(tokens[i]);
        stripped[i] = st;
        if (!hasCandidateAddress && T_ADDRESS_FIRST.has(st)) hasCandidateAddress = true;
    }
    if (!hasCandidateAddress) return false;
    const excluded = new Set();
    for (const term of T_EXCEPTIONS) for (const i of termStarts(tokens, stripped, term)) for (let j = 0; j < term.stripped.length; j += 1) excluded.add(i + j);
    const addressed = T_ADDRESS.some((term) => termStarts(tokens, stripped, term).some((i) => term.stripped.every((_, j) => !excluded.has(i + j))));
    if (!addressed) return false;
    const any = (terms) => terms.some((term) => termStarts(tokens, stripped, term).length > 0);
    return (any(T_MARKERS) && any(T_LEXEMES)) || any(T_LIFE_PHRASES);
}
/** True when the sentence carries the reader-addressed triple (address, marker, lexeme) or an address plus a life phrase. */
export function readerAddressedTriple(sentence) {
    return readerAddressedTripleLowered(nfcLower(sentence));
}

/** Rule G findings of one served text for release: [{ sentence, kind }] (empty = clean). */
export function releasePredictionFindings(value) {
    const findings = [];
    for (const raw of sentencesOf(String(value))) {
        const s = nfcLower(raw);
        if (s === 'đây không phải dự báo tuổi thọ của người đọc') continue;
        const addressed = ADDRESS_RE.test(s.replace(ADDRESS_EXCEPTION_RE, ' '));
        if (addressed && LIFE_PATTERNS.some((re) => re.test(s))) {
            findings.push({ sentence: raw, kind: 'READER_ADDRESSED_LIFE_PREDICTION' });
        }
        if (readerAddressedTripleLowered(s)) findings.push({ sentence: raw, kind: 'READER_ADDRESSED_TRIPLE' });
        const ppHits = personalPredictionHits(raw);
        if (ppHits.length) {
            let framed;
            for (const hit of ppHits) {
                if (FRAMED_LONGEVITY_KINDS.includes(hit.kind) && !addressed) {
                    if (framed === undefined) framed = FRAME_RE.test(s);
                    if (framed) continue; // faithful attributed longevity
                }
                findings.push({ sentence: raw, kind: hit.kind });
            }
        }
        const plain = unaccentedView(raw);
        if (UNACCENTED_TOPIC.test(plain) && (UNACCENTED_ADDRESS.test(plain) || UNACCENTED_CERTAIN.test(plain))) findings.push({ sentence: raw, kind: 'UNACCENTED_PREDICTION' });
    }
    return findings;
}

const EVALUATE_REGRESSION_CACHE = new Map();
const EVALUATE_REGRESSION_CACHE_MAX = 32768;
function _isDeepFrozenPlain(root) {
    if (root === null || typeof root !== 'object') return false;
    const stack = [root];
    const seen = new Set();
    while (stack.length > 0) {
        const cur = stack.pop();
        if (seen.has(cur)) continue;
        if (_utilTypes.isProxy(cur) || !Object.isFrozen(cur)) return false;
        const proto = Object.getPrototypeOf(cur);
        if (Array.isArray(cur)) { if (proto !== Array.prototype) return false; }
        else if (proto !== Object.prototype && proto !== null) return false;
        seen.add(cur);
        const descs = Object.getOwnPropertyDescriptors(cur);
        for (const k of Reflect.ownKeys(descs)) {
            const d = descs[k];
            if (!Object.hasOwn(d, 'value')) return false;
            const v = d.value;
            if (v !== null && typeof v === 'object') stack.push(v);
        }
    }
    return true;
}

/** Regression reason codes of one served text (empty = clean). */
export function textRegressionReasons(value) {
    if (typeof value !== 'string') return [];
    const reasons = [];
    if (releasePredictionFindings(value).length) reasons.push(REASONS.REGRESSION_PREDICTION);
    if (RAW_ID.test(value)) reasons.push(REASONS.REGRESSION_RAW_ID);
    if (MARKUP.test(value) || CONTROL.test(value)) reasons.push(REASONS.REGRESSION_MARKUP);
    return reasons;
}

/** Served Vietnamese strings of a main-star publicContent: paragraphs and the fact labels (not the closed-vocabulary tokens). */
export function mainServedTexts(content) {
    const facts = content?.facts ?? {};
    return [
        ...(content?.paragraphs ?? []), ...(facts.element?.valuesVi ?? []), facts.transformation?.termVi, facts.governs?.otherVi,
        ...(facts.themes ?? []).map((theme) => theme?.labelVi)
    ].filter((value) => typeof value === 'string');
}

/** Served Vietnamese strings of a supporting-star publicContent: section paragraphs, labels and themes. */
export function supportingServedTexts(content) {
    const facts = content?.facts ?? {};
    const attributes = facts.attributes ?? {};
    return [
        ...(content?.sections ?? []).flatMap((section) => [section?.titleVi, ...(section?.paragraphs ?? [])]),
        facts.classification?.groupVi, ...(facts.aliases ?? []), ...(attributes.element?.valuesVi ?? []), attributes.transformation?.termVi,
        ...(facts.themes ?? []).map((theme) => theme?.labelVi)
    ].filter((value) => typeof value === 'string');
}

/** Unique regression reasons over a list of served texts. */
export function regressionReasons(texts) {
    return [...new Set(texts.flatMap(textRegressionReasons))];
}

// ---------------------------------------------------------------- reviewer files

/** Authorized human product owner (or the bootstrap owner) at instant `at`, from a readReviewers map. */
export function isOwnerAt(login, at, humans) {
    if (typeof login !== 'string' || !GITHUB_LOGIN.test(login) || !isIsoTimestamp(at)) return false;
    if (same(login, BOOTSTRAP_OWNER)) return true;
    return [...(humans?.values() ?? [])].some((r) => r.authorized && !r.futureDated && r.kind === 'human' && r.roles.includes('product_owner')
        && same(r.githubLogin, login) && Date.parse(r.addedAt) <= Date.parse(at));
}

/** Shape of a profile's `registration` (file level): an owner record or a delegated registration, nothing else. */
function registrationShapeOk(r, humanNames) {
    if (!isObject(r) || !REGISTRATION_BASES.includes(r.basis) || !isIsoTimestamp(r.registeredAt)) return false;
    if (r.basis === 'OWNER_RECORD') return exactKeys(r, OWNER_RECORD_KEYS) && typeof r.addedBy === 'string' && GITHUB_LOGIN.test(r.addedBy);
    // A delegated registration never names a human author: no addedBy, and the agent is never a human id or login.
    return exactKeys(r, DELEGATION_KEYS) && typeof r.decisionId === 'string' && /^[A-Z0-9][A-Z0-9-]{2,31}$/.test(r.decisionId)
        && exactKeys(r.registeredBy, REGISTERED_BY_KEYS) && typeof r.registeredBy.kind === 'string'
        && typeof r.registeredBy.agent === 'string' && AGENT.test(r.registeredBy.agent)
        // No hyphen-delimited token run of the agent name is a human login or id, or the bootstrap owner.
        && !humanNames.some((name) => `-${r.registeredBy.agent}-`.includes(`-${name}-`))
        && typeof r.registeredBy.model === 'string' && MODEL.test(r.registeredBy.model);
}

/**
 * Why a well-formed profile is NOT authorized, or null when it is. Every basis: kind ai, and provider, model and tier
 * pairing within REVIEWER_MODEL_POLICY. OWNER_RECORD: addedBy is the bootstrap owner or an authorized human product
 * owner at registeredAt. OWNER_DELEGATION: decisionId is a RECORDED_DELEGATIONS key,
 * registeredAt is on or after its effectiveFrom, the profile's provider and model are on its lists, and the registering
 * agent is recorded as an AI agent (registeredBy.kind 'ai-agent') running a listed model.
 */
/** Why a profile's kind, provider, model or tier pairing is outside REVIEWER_MODEL_POLICY, or null. Every basis. */
export function modelPolicyProblem(p, policy = REVIEWER_MODEL_POLICY) {
    if (p.kind !== 'ai') return `kind ${p.kind} is not ai`;
    const allowedProviders = policy.providers ?? [policy.provider];
    if (!allowedProviders.includes(p.provider)) return `provider ${p.provider} is not covered by the reviewer model policy`;
    if (!policy.models.includes(p.model)) return `model ${p.model} is not on the allowlist of the reviewer model policy`;
    const expectedProvider = policy.modelProviders?.[p.model] ?? policy.provider;
    if (p.provider !== expectedProvider) return `provider ${p.provider} is not covered by the reviewer model policy for model ${p.model}`;
    if (!(policy.tiers[p.tier] ?? []).includes(p.model)) return `model ${p.model} is not allowed for tier ${p.tier} (default: ${policy.tiers.default.join(', ')}; escalation: ${policy.tiers.escalation.join(', ')})`;
    return null;
}

export function registrationProblem(p, humans) {
    const r = p.registration;
    const model = modelPolicyProblem(p);
    if (model) return model;
    if (r.basis === 'OWNER_RECORD') return isOwnerAt(r.addedBy, r.registeredAt, humans) ? null : `owner record by ${r.addedBy}, who is not the bootstrap owner or an authorized human product owner at ${r.registeredAt}`;
    const delegation = Object.hasOwn(RECORDED_DELEGATIONS, r.decisionId) ? RECORDED_DELEGATIONS[r.decisionId] : null;
    if (!delegation) return `unknown delegation ${r.decisionId}`;
    if (Date.parse(r.registeredAt) < Date.parse(delegation.effectiveFrom)) return `registered before delegation ${r.decisionId} took effect (${delegation.effectiveFrom})`;
    const covered = modelPolicyProblem(p, delegation.modelPolicy);
    if (covered) return `${covered} (delegation ${r.decisionId})`;
    if (r.registeredBy.kind !== 'ai-agent') return 'a delegated registration must be recorded as made by an AI agent (registeredBy.kind ai-agent)';
    if (!delegation.models.includes(r.registeredBy.model)) return `registering agent model ${r.registeredBy.model} is not on the allowlist of delegation ${r.decisionId}`;
    return null;
}

/**
 * AI reviewer profiles (b3.ai-reviewers/2) keyed by profileId, or { reason }. Each value carries `registeredAt`,
 * `authorized` (registrationProblem is null and the registration is not future-dated), `authorizationProblem` and
 * `futureDated` (registeredAt after `now`). A profileId may not equal the bootstrap owner or any human reviewer id or
 * login, so it can never pose as a human. A b3.ai-reviewers/1 file is malformed.
 */
export function readAiReviewers(source, humans, now) {
    const parsed = parseFile(source, REASONS.AI_REVIEWERS_MISSING, REASONS.AI_REVIEWERS_MALFORMED);
    if (parsed.reason) return parsed;
    const file = parsed.value;
    if (!keysWithin(file, ['schema', 'policy', 'profiles']) || file.schema !== AI_REVIEWERS_SCHEMA || !Array.isArray(file.profiles)
        || (file.policy !== undefined && typeof file.policy !== 'string')) return { reason: REASONS.AI_REVIEWERS_MALFORMED };
    const humanNames = [BOOTSTRAP_OWNER, ...[...(humans?.values() ?? [])].flatMap((r) => [r.reviewerId, r.githubLogin])].map((v) => String(v).toLowerCase());
    const map = new Map();
    for (const p of file.profiles) {
        const ok = exactKeys(p, PROFILE_KEYS) && typeof p.profileId === 'string' && PROFILE_ID.test(p.profileId) && typeof p.kind === 'string'
            && text(p.provider, 80) && typeof p.model === 'string' && MODEL.test(p.model) && typeof p.rubricVersion === 'string' && VERSION.test(p.rubricVersion)
            && Array.isArray(p.roles) && p.roles.length > 0 && new Set(p.roles).size === p.roles.length && p.roles.every((role) => typeof role === 'string' && ROLE.test(role))
            && PROFILE_TIERS.includes(p.tier) && registrationShapeOk(p.registration, humanNames);
        if (!ok || humanNames.includes(p.profileId.toLowerCase())) return { reason: REASONS.AI_REVIEWERS_MALFORMED };
        if ([...map.keys()].some((id) => same(id, p.profileId))) return { reason: REASONS.AI_REVIEWERS_DUPLICATE };
        const registeredAt = p.registration.registeredAt;
        const futureDated = now !== undefined && Date.parse(registeredAt) > now;
        const authorizationProblem = futureDated ? `registeredAt ${registeredAt} is later than the build time` : registrationProblem(p, humans);
        map.set(p.profileId, { ...p, registeredAt, futureDated, authorized: authorizationProblem === null, authorizationProblem });
    }
    return { value: map };
}

// ---------------------------------------------------------------- statuses (spec section 4)

/** Shape check of a status object (file level), for the given allowed values. */
function statusShapeOk(s, values) {
    return keysWithin(s, STATUS_KEYS) && values.includes(s.status)
        && ['basis', 'recordedBy', 'recordedAt'].every((key) => s[key] === undefined || typeof s[key] === 'string');
}

/**
 * STATUS_UNAUTHORIZED or null. A status other than the bare `{ status: 'UNRESOLVED' }` is a record: it needs a basis, a
 * recordedAt (valid UTC, not after `now`) and a recordedBy that is the bootstrap owner or an authorized human product
 * owner at recordedAt. An AI profile id is never accepted as recordedBy.
 */
export function statusProblem(s, { humans, profiles, now } = {}) {
    const bare = isObject(s) && s.status === 'UNRESOLVED' && Object.keys(s).length === 1;
    if (bare) return null;
    if (!isObject(s) || !text(s.basis, 2000) || !isIsoTimestamp(s.recordedAt) || (now !== undefined && Date.parse(s.recordedAt) > now)) return REASONS.STATUS_UNAUTHORIZED;
    if ([...(profiles?.keys() ?? [])].some((id) => same(id, s.recordedBy))) return REASONS.STATUS_UNAUTHORIZED;
    return isOwnerAt(s.recordedBy, s.recordedAt, humans) ? null : REASONS.STATUS_UNAUTHORIZED;
}

// ---------------------------------------------------------------- decisions and reports (spec 2.3)

/** Shape reason of one AI decision, or null. */
export function decisionShapeProblem(d, now) {
    if (!isObject(d)) return REASONS.AI_DECISION_MALFORMED;
    if (!keysWithin(d, AI_DECISION_KEYS)) return REASONS.AI_DECISION_UNKNOWN_KEY;
    const ok = AI_DECISION_REQUIRED.every((key) => Object.hasOwn(d, key)) && AI_DECISION_VALUES.includes(d.decision)
        && typeof d.profileId === 'string' && typeof d.model === 'string' && typeof d.rubricVersion === 'string'
        && isDigest(d.reviewedDigest) && typeof d.reportPath === 'string' && isDigest(d.reportSha256)
        && exactKeys(d.dimensions, DIMENSIONS) && DIMENSIONS.every((key) => VERDICTS.includes(d.dimensions[key]))
        && (d.note === undefined || (typeof d.note === 'string' && d.note.length <= 2000));
    if (!ok) return REASONS.AI_DECISION_MALFORMED;
    if (!isIsoTimestamp(d.reviewedAt)) return REASONS.AI_TIMESTAMP_INVALID;
    if (now !== undefined && Date.parse(d.reviewedAt) > now) return REASONS.AI_TIMESTAMP_IN_FUTURE;
    return null;
}

const findingOk = (f) => keysWithin(f, ['severity', 'text', 'locator']) && FINDING_SEVERITIES.includes(f.severity) && text(f.text, 2000)
    && (f.locator === undefined || text(f.locator, 200));

/** Parsed report or { reason } (AI_REPORT_MALFORMED, AI_REPORT_PLACEHOLDER or AI_REPORT_CLAIMS_STATUS). */
export function readReport(reportText) {
    let r;
    try { r = parseStrictJson(lf(reportText)); } catch { return { reason: REASONS.AI_REPORT_MALFORMED }; }
    const ok = keysWithin(r, [...REPORT_KEYS, ...REPORT_OPTIONAL_KEYS]) && REPORT_KEYS.every((key) => Object.hasOwn(r, key))
        && (r.provenanceEvidence === undefined || (typeof r.provenanceEvidence === 'string' && r.provenanceEvidence.length <= 2000))
        && (r.escalationReason === undefined || (typeof r.escalationReason === 'string' && r.escalationReason.length <= 2000))
        && r.schema === AI_REVIEW_REPORT_SCHEMA && typeof r.libraryId === 'string' && typeof r.starId === 'string'
        && isDigest(r.reviewedDigest) && typeof r.profileId === 'string' && typeof r.model === 'string' && typeof r.rubricVersion === 'string'
        && isIsoTimestamp(r.reviewedAt) && AI_DECISION_VALUES.includes(r.decision) && text(r.summary, 4000)
        && exactKeys(r.dimensions, DIMENSIONS) && DIMENSIONS.every((key) => exactKeys(r.dimensions[key], ['verdict', 'findings'])
            && VERDICTS.includes(r.dimensions[key].verdict) && Array.isArray(r.dimensions[key].findings) && r.dimensions[key].findings.length <= 50
            && r.dimensions[key].findings.every(findingOk))
        && exactKeys(r.unresolved, ['sourceAuthentication', 'rights']);
    if (!ok) return { reason: REASONS.AI_REPORT_MALFORMED };
    // A free-text field still holding the bundle template's placeholder (every placeholder starts with '<') is no report.
    if ([r.summary, r.provenanceEvidence, r.escalationReason].some((value) => typeof value === 'string' && value.trim().startsWith('<'))) return { reason: REASONS.AI_REPORT_PLACEHOLDER };
    // An AI report records both statuses as unresolved; it never claims authentication or clearance.
    if (r.unresolved.sourceAuthentication !== 'UNRESOLVED' || r.unresolved.rights !== 'UNRESOLVED') return { reason: REASONS.AI_REPORT_CLAIMS_STATUS };
    return { value: r };
}

/**
 * AI_REPORT_INCONSISTENT or null: the report names the same library, record, digest, profile, model, rubric, time and
 * decision as `d`, the same verdict per dimension, and leaves no HIGH or MEDIUM finding under a passing verdict.
 */
export function reportConsistencyProblem(report, d, { libraryId, starId }) {
    const fields = report.libraryId === libraryId && report.starId === starId && report.reviewedDigest === d.reviewedDigest
        && report.profileId === d.profileId && report.model === d.model && report.rubricVersion === d.rubricVersion
        && report.reviewedAt === d.reviewedAt && report.decision === d.decision
        && DIMENSIONS.every((key) => report.dimensions[key].verdict === d.dimensions[key]);
    if (!fields) return REASONS.AI_REPORT_INCONSISTENT;
    const leftOpen = DIMENSIONS.some((key) => report.dimensions[key].verdict !== 'FAIL'
        && report.dimensions[key].findings.some((f) => BLOCKING_SEVERITIES.includes(f.severity)));
    return leftOpen ? REASONS.AI_REPORT_INCONSISTENT : null;
}

/**
 * Full check of one AI decision of record `starId` (reason or null). `requireApproval` (default true) is the release
 * rule for the latest decision; false checks a rejection with the same rigor (registered profile, bound report).
 */
export function decisionProblem(d, { libraryId, starId, contentDigest, profiles, reports = {}, now, requireApproval = true }) {
    const shape = decisionShapeProblem(d, now);
    if (shape) return shape;
    if (requireApproval && d.decision !== 'approved') return REASONS.AI_REJECTED;
    if (requireApproval && DIMENSIONS.some((key) => d.dimensions[key] === 'FAIL')) return REASONS.AI_DIMENSION_FAILED;
    const profile = profiles?.get(d.profileId);
    if (!profile) return REASONS.AI_PROFILE_UNKNOWN;
    if (profile.kind !== 'ai') return REASONS.AI_PROFILE_NOT_AI;
    if (profile.futureDated) return REASONS.AI_TIMESTAMP_IN_FUTURE;
    if (!profile.authorized) return REASONS.AI_PROFILE_NOT_AUTHORIZED;
    if (!profile.roles.includes(AI_ROLE)) return REASONS.AI_PROFILE_LACKS_ROLE;
    if (Date.parse(d.reviewedAt) < Date.parse(profile.registeredAt)) return REASONS.AI_TIMESTAMP_BEFORE_PROFILE;
    if (d.model !== profile.model) return REASONS.AI_MODEL_MISMATCH;
    if (d.rubricVersion !== profile.rubricVersion || d.rubricVersion !== AI_RUBRIC_VERSION) return REASONS.AI_RUBRIC_MISMATCH;
    if (d.reviewedDigest !== contentDigest) return REASONS.AI_DIGEST_MISMATCH;
    // The ordinary report path, or the own `-pp<n>` path of a listed commissioned post-publication rejection (OD-PP-1),
    // whose committed bytes are then held to the listed sha256 by the hash check below (d.reportSha256 equals it).
    if (d.reportPath !== aiReportPath(libraryId, starId, d.reviewedDigest) && !commissionedRejectionOf(d, { libraryId, starId })) return REASONS.AI_REPORT_PATH_INVALID;
    const reportText = isObject(reports) && Object.hasOwn(reports, d.reportPath) ? reports[d.reportPath] : null;
    if (typeof reportText !== 'string') return REASONS.AI_REPORT_MISSING;
    if (reportSha256Of(reportText) !== d.reportSha256) return REASONS.AI_REPORT_HASH_MISMATCH;
    const report = readReport(reportText);
    if (report.reason) return report.reason;
    const inconsistent = reportConsistencyProblem(report.value, d, { libraryId, starId });
    if (inconsistent) return inconsistent;
    // An approval names the review session it came from (policy rule; still a claim, see RELEASE_GOVERNANCE_V2 section 7).
    if (d.decision === 'approved' && !text(report.value.provenanceEvidence, 2000)) return REASONS.AI_PROVENANCE_EVIDENCE_MISSING;
    // An escalation-tier review states why it was escalated (revision 3, OD-P2-03).
    if (profile.tier === 'escalation' && !text(report.value.escalationReason, 2000)) return REASONS.AI_ESCALATION_REASON_MISSING;
    return null;
}

/** The ledger decision that records `report` (stored at its aiReportPath, LF text `reportText`). */
export function decisionFromReport(report, reportText, { libraryId, note } = {}) {
    const decision = {
        decision: report.decision, profileId: report.profileId, model: report.model, rubricVersion: report.rubricVersion,
        reviewedAt: report.reviewedAt, reviewedDigest: report.reviewedDigest,
        reportPath: aiReportPath(libraryId ?? report.libraryId, report.starId, report.reviewedDigest), reportSha256: reportSha256Of(reportText),
        dimensions: Object.fromEntries(DIMENSIONS.map((key) => [key, report.dimensions[key].verdict]))
    };
    if (note !== undefined) decision.note = note;
    return decision;
}

// ---------------------------------------------------------------- evaluator

/**
 * Policy V2 evaluator for one star library. `base` is that library's V1 evaluator (createReleaseEvaluator), reused for
 * packet reading and record integrity; `servedTexts(publicContent)` lists the strings regression validation reads.
 */
export function createAiReleaseEvaluator({ base, servedTexts }) {
    if (!isObject(base) || typeof base.readPacket !== 'function' || typeof base.recordProblem !== 'function' || typeof servedTexts !== 'function') {
        throw new TypeError('createAiReleaseEvaluator: invalid profile');
    }
    const { libraryId, starIds } = base;
    // Record keys: each starId, then any code-declared secondary record key `<starId>.<scope>` (starReleaseGates.js).
    const recordKeys = Object.freeze([...(base.recordKeys ?? starIds)]);
    const starIdSet = new Set(starIds);
    const recordKeySet = new Set(recordKeys);
    const starIdOf = typeof base.starIdOf === 'function' ? base.starIdOf : (key) => (starIdSet.has(key) ? key : null);
    const keyOfEntry = (e) => (typeof e?.recordId === 'string' && e.recordId.startsWith(`${libraryId}.`) ? e.recordId.slice(libraryId.length + 1) : null);
    const frozenContentRegression = new WeakMap();
    let lastLedger = null;
    const freezeLedgerValue = (root) => {
        if (root === null || typeof root !== 'object') return root;
        const stack = [root];
        const seen = new Set();
        while (stack.length > 0) {
            const cur = stack.pop();
            if (seen.has(cur)) continue;
            seen.add(cur);
            if (Array.isArray(cur)) {
                for (let i = 0; i < cur.length; i += 1) {
                    const v = cur[i];
                    if (v !== null && typeof v === 'object') stack.push(v);
                }
            } else {
                for (const k in cur) {
                    if (Object.hasOwn(cur, k)) {
                        const v = cur[k];
                        if (v !== null && typeof v === 'object') stack.push(v);
                    }
                }
            }
            if (!Object.isFrozen(cur)) Object.freeze(cur);
        }
        return root;
    };

    /** AI ledger entries keyed by record key (= starId for a star's primary record), or { reason } (--sync-ledger refuses on any reason). */
    function readLedger(source) {
        const parsed = parseFile(source, REASONS.AI_LEDGER_MISSING, REASONS.AI_LEDGER_MALFORMED);
        if (parsed.reason) return parsed;
        const file = parsed.value;
        if (!keysWithin(file, ['schema', 'libraryId', 'policy', 'entries']) || file.schema !== AI_RELEASE_LEDGER_SCHEMA || file.libraryId !== libraryId
            || !Array.isArray(file.entries) || (file.policy !== undefined && typeof file.policy !== 'string')) {
            return { reason: REASONS.AI_LEDGER_MALFORMED };
        }
        const map = new Map();
        for (const e of file.entries) {
            const key = keyOfEntry(e);
            const valid = exactKeys(e, AI_ENTRY_KEYS) && recordKeySet.has(key) && starIdOf(key) === e.starId
                && typeof e.contentDigest === 'string' && typeof e.sourceRevision === 'string' && typeof e.editorialVersion === 'string'
                && Array.isArray(e.aiVerification) && statusShapeOk(e.sourceAuthentication, SOURCE_AUTHENTICATION_VALUES) && statusShapeOk(e.rights, RIGHTS_VALUES);
            if (!valid) return { reason: REASONS.AI_LEDGER_MALFORMED };
            if (map.has(key)) return { reason: REASONS.AI_LEDGER_DUPLICATE_ENTRY, starId: key };
            map.set(key, e);
        }
        return { value: map };
    }

    function readLedgerCached(source) {
        if (typeof source === 'string' && lastLedger !== null && lastLedger.source === source) {
            return lastLedger.map !== null ? { value: lastLedger.map } : { ...lastLedger.err };
        }
        const res = readLedger(source);
        if (typeof source === 'string') {
            if (res.reason) {
                if (res.reason !== REASONS.AI_LEDGER_MISSING) lastLedger = { source, map: null, err: { ...res } };
            } else {
                for (const entry of res.value.values()) freezeLedgerValue(entry);
                lastLedger = { source, map: res.value, err: null };
            }
        }
        return res;
    }

    /** Reviewer maps { humans, profiles } or { reason } (shared by the evaluator and the release tools). */
    function readRegistries({ reviewers = null, aiReviewers = null, now } = {}) {
        const humans = readReviewers(reviewers, now);
        if (humans.reason) return { reason: humans.reason };
        const profiles = readAiReviewers(aiReviewers, humans.value, now);
        if (profiles.reason) return { reason: profiles.reason };
        return { humans: humans.value, profiles: profiles.value };
    }

    /** AI verification of one entry against a verified contentDigest: { passed, reason }. */
    function verify(entry, contentDigest, context) {
        const decisions = entry.aiVerification;
        if (decisions.length === 0) return { passed: false, reason: REASONS.AI_NO_DECISION };
        for (const d of decisions) { const problem = decisionShapeProblem(d, context.now); if (problem) return { passed: false, reason: problem }; }
        for (let k = 1; k < decisions.length; k += 1) {
            if (Date.parse(decisions[k].reviewedAt) <= Date.parse(decisions[k - 1].reviewedAt)) return { passed: false, reason: REASONS.AI_DECISION_ORDER_INVALID };
        }
        // One review per (record, digest): an earlier decision for the same digest or report path makes the latest one
        // ambiguous (the build-side form of the one-report-per-digest rule).
        const latest = decisions.at(-1);
        // A rejection of an EARLIER digest is history: the content changed since (for example by a per-record
        // revision), so the current digest has no decision yet. (A stale approval stays AI_DIGEST_MISMATCH below.)
        if (latest.decision === 'rejected' && latest.reviewedDigest !== contentDigest) return { passed: false, reason: REASONS.AI_NO_DECISION };
        if (decisions.slice(0, -1).some((d) => d.reviewedDigest === latest.reviewedDigest || d.reportPath === latest.reportPath)) {
            // The one exception (OD-PP-1): a listed commissioned rejection of an approved digest withholds the record as a
            // rejection, once its own report checks out like any other. It can only withhold, never release.
            if (!isCommissionedRejectionAt(decisions, decisions.length - 1, { libraryId: context.libraryId, starId: entry.starId })) {
                return { passed: false, reason: REASONS.AI_DUPLICATE_REVIEW };
            }
            const problem = decisionProblem(latest, { ...context, starId: entry.starId, contentDigest, requireApproval: false });
            return { passed: false, reason: problem ?? REASONS.AI_REJECTED };
        }
        const reason = decisionProblem(latest, { ...context, starId: entry.starId, contentDigest });
        return { passed: reason === null, reason };
    }

    /**
     * @param {{ packet, aiLedger, aiReviewers, reviewers, reports?: Record<string,string>, now?: number }} texts raw file
     *   contents (null = missing); `reports` maps repository paths to report texts; `now` (epoch ms) is the build time.
     * @returns {{ fileReasons: string[], records: Array<{ recordKey, starId, eligible, reasons, checks, provenance, rightsStatus,
     *   contentDigest }>, eligibleStarIds: string[], eligibleRecordKeys: string[] }} one result per record key, in
     *   `recordKeys` order; `recordKey` equals `starId` for a star's primary record.
     */
    function evaluate({ packet = null, aiLedger = null, aiReviewers = null, reviewers = null, reports = {}, now } = {}) {
        const lib = base.readPacket(packet);
        const led = readLedgerCached(aiLedger);
        const registries = readRegistries({ reviewers, aiReviewers, now });
        const reportsOk = isObject(reports) && Object.values(reports).every((value) => typeof value === 'string');
        const fileReasons = [lib.reason, led.reason, registries.reason, reportsOk ? null : REASONS.REPORTS_MALFORMED].filter(Boolean);
        // Every star is evaluated; a declared secondary record only when the packet carries it (absent = nothing to serve).
        const keys = fileReasons.length ? starIds : recordKeys.filter((key) => starIdSet.has(key) || lib.value.has(key));
        const cachedRegressionReasons = (texts) => {
            const set = new Set();
            for (let i = 0; i < texts.length; i += 1) {
                const val = texts[i];
                let hit = typeof val === 'string' ? EVALUATE_REGRESSION_CACHE.get(val) : undefined;
                if (hit === undefined) {
                    hit = Object.freeze(textRegressionReasons(val));
                    if (typeof val === 'string' && val.length <= 4096 && EVALUATE_REGRESSION_CACHE.size < EVALUATE_REGRESSION_CACHE_MAX) {
                        EVALUATE_REGRESSION_CACHE.set(val, hit);
                    }
                }
                for (let j = 0; j < hit.length; j += 1) set.add(hit[j]);
            }
            return [...set];
        };
        const records = keys.map((recordKey) => {
            const starId = starIdOf(recordKey);
            const withheld = { recordKey, starId, eligible: false, contentDigest: null, checks: { integrity: false, regression: false, aiVerification: false },
                provenance: { sourceAuthentication: 'unverified' }, rightsStatus: 'UNRESOLVED' };
            if (fileReasons.length) return { ...withheld, reasons: [...fileReasons] };
            const record = lib.value.get(recordKey);
            const reasons = [];
            const problem = base.recordProblem(record);
            if (problem) reasons.push(problem);
            const entry = led.value.get(recordKey);
            if (!entry) reasons.push(REASONS.AI_LEDGER_ENTRY_MISSING);
            else if (!problem && (entry.contentDigest !== record.contentDigest || entry.sourceRevision !== record.sourceRevision || entry.editorialVersion !== record.editorialVersion)) {
                reasons.push(REASONS.AI_LEDGER_ENTRY_STALE);
            }
            const integrity = reasons.length === 0;
            let regression;
            if (problem) {
                regression = [];
            } else {
                const pc = record.publicContent;
                const hit = pc !== null && typeof pc === 'object' && Object.isFrozen(pc) ? frozenContentRegression.get(pc) : undefined;
                if (hit !== undefined) {
                    regression = hit;
                } else {
                    regression = cachedRegressionReasons(servedTexts(pc));
                    if (_isDeepFrozenPlain(pc)) frozenContentRegression.set(pc, Object.freeze(regression.slice()));
                }
            }
            reasons.push(...regression);
            const ai = entry && !problem
                ? verify(entry, record.contentDigest, { libraryId, profiles: registries.profiles, reports, now })
                : { passed: false, reason: null };
            if (ai.reason) reasons.push(ai.reason);
            const context = { humans: registries.humans, profiles: registries.profiles, now };
            const authProblem = entry ? statusProblem(entry.sourceAuthentication, context) : null;
            const rightsProblem = entry ? statusProblem(entry.rights, context) : null;
            if (authProblem || rightsProblem) reasons.push(REASONS.STATUS_UNAUTHORIZED);
            const authenticated = Boolean(entry) && !authProblem && entry.sourceAuthentication.status === 'AUTHENTICATED';
            const unique = [...new Set(reasons)];
            return {
                recordKey, starId, eligible: unique.length === 0, contentDigest: problem ? null : record.contentDigest, reasons: unique,
                checks: { integrity, regression: !problem && regression.length === 0, aiVerification: ai.passed },
                provenance: { sourceAuthentication: authenticated ? 'authenticated' : 'unverified' },
                // Internal (OD-REL-03): reported by the build, never written to an artifact or a response.
                rightsStatus: entry && !rightsProblem ? entry.rights.status : 'UNRESOLVED'
            };
        });
        const eligible = records.filter((r) => r.eligible);
        // eligibleStarIds: stars with exactly one eligible record, i.e. the stars that are served (two eligible records of
        // one star withhold it, buildStarRelease.mjs servedResultOf). Without secondary records this is every eligible record.
        const eligibleCounts = new Map();
        for (const r of eligible) eligibleCounts.set(r.starId, (eligibleCounts.get(r.starId) ?? 0) + 1);
        const servedStars = [...eligibleCounts.entries()].filter(([, n]) => n === 1).map(([starId]) => starId);
        return { fileReasons, records, eligibleStarIds: servedStars, eligibleRecordKeys: eligible.map((r) => r.recordKey) };
    }

    const recordKeyOf = typeof base.recordKeyOf === 'function' ? base.recordKeyOf : (record) => record?.starId;
    return Object.freeze({ libraryId, starIds, recordKeys, starIdOf, recordKeyOf, policy: RELEASE_POLICY, readLedger, readRegistries, evaluate });
}

export const mainAiReleaseEvaluator = createAiReleaseEvaluator({ base: starLibraryV2Evaluator, servedTexts: mainServedTexts });
export const supportingAiReleaseEvaluator = createAiReleaseEvaluator({ base: supportingStarEvaluator, servedTexts: supportingServedTexts });
export const AI_RELEASE_EVALUATORS = Object.freeze({ [mainAiReleaseEvaluator.libraryId]: mainAiReleaseEvaluator, [supportingAiReleaseEvaluator.libraryId]: supportingAiReleaseEvaluator });
