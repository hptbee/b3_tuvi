/**
 * Release policy V2 (`b3-release-policy/2`, docs/tuvi/RELEASE_GOVERNANCE_V2.md): AI-verified publication. Pure: takes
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
 *      decision, and every rubric dimension is PASS or NOT_APPLICABLE with no HIGH or MEDIUM finding left under it.
 * Separate statuses (spec section 4): `sourceAuthentication` and `rights` start UNRESOLVED; any other value needs a basis
 * and a `recordedBy` that is the bootstrap owner or an authorized human product owner of authorized-reviewers.json at
 * `recordedAt` (never an AI profile id), otherwise the record is withheld (STATUS_UNAUTHORIZED). Neither status gates
 * publication. Unresolved authentication becomes the public disclosure; the rights status stays internal (it is part
 * of the evaluation result for the build report and is never written to the artifact).
 * Everything else is WITHHELD with a reason code. Missing, malformed or duplicate-key files withhold every record of
 * the library. Nothing here can tell which model really produced a report: that rests on the reviewed pull request.
 *
 * Dependency direction: stars -> semantics (only the pure text helper personalPredictionHits). The public runtime
 * (starReleaseV2.js, supportingStarRelease.js, routes) never imports this module; only the build and the release tools do.
 */
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson, readReviewers, starLibraryV2Evaluator, supportingStarEvaluator } from './starReleaseGates.js';
import { RELEASE_POLICY, sha256Hex } from './starContent.js';
import { personalPredictionHits } from '../semantics/contextualQuality.js';

export { RELEASE_POLICY };
export const AI_REVIEWERS_SCHEMA = 'b3.ai-reviewers/1';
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
export const PROFILE_KEYS = Object.freeze(['profileId', 'kind', 'provider', 'model', 'rubricVersion', 'roles', 'addedBy', 'addedAt']);
export const AI_ENTRY_KEYS = Object.freeze(['recordId', 'starId', 'contentDigest', 'sourceRevision', 'editorialVersion', 'aiVerification', 'sourceAuthentication', 'rights']);
export const AI_DECISION_REQUIRED = Object.freeze(['decision', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'reviewedDigest', 'reportPath', 'reportSha256', 'dimensions']);
export const AI_DECISION_KEYS = Object.freeze([...AI_DECISION_REQUIRED, 'note']);
export const STATUS_KEYS = Object.freeze(['status', 'basis', 'recordedBy', 'recordedAt']);
export const REPORT_KEYS = Object.freeze(['schema', 'libraryId', 'starId', 'reviewedDigest', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'decision', 'dimensions', 'summary', 'unresolved']);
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

// Raw internal ids: snake_case tokens (star, palace, theme and claim keys) and the project id families; the same
// families as the contextual linter's RAW_ID_IN_TEXT rule.
export const RAW_ID = /(?<![\p{L}\p{N}_])(?:[a-z][a-z0-9]*_[a-z0-9_]+|CSI-v\d-[A-Za-z0-9_-]+|CLM-[A-Za-z0-9_.-]+|DE-P\d-\d{2}|B3-[A-Z]+-v\d-\d+)(?![\p{L}\p{N}_])/u;
// Markup: angle brackets, HTML entities, Markdown code, emphasis and links.
export const MARKUP = /[<>`]|&(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);|\*\*|\]\(/iu;
// Control characters other than tab, LF and CR (C0, DEL, C1), plus zero-width and bidirectional formatting controls.
export const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f​-‏‪-‮⁠-⁤⁦-⁩﻿]/u;

/** Regression reason codes of one served text (empty = clean). */
export function textRegressionReasons(value) {
    if (typeof value !== 'string') return [];
    const reasons = [];
    if (personalPredictionHits(value).length) reasons.push(REASONS.REGRESSION_PREDICTION);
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

/**
 * AI reviewer profiles keyed by profileId, or { reason }. Each value carries `authorized` (added by the bootstrap owner
 * or by an authorized human product owner added no later than the profile) and `futureDated` (addedAt after `now`).
 * A profileId may not equal the bootstrap owner or any human reviewer id or login, so it can never pose as a human.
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
            && typeof p.addedBy === 'string' && GITHUB_LOGIN.test(p.addedBy) && isIsoTimestamp(p.addedAt);
        if (!ok || humanNames.includes(p.profileId.toLowerCase())) return { reason: REASONS.AI_REVIEWERS_MALFORMED };
        if ([...map.keys()].some((id) => same(id, p.profileId))) return { reason: REASONS.AI_REVIEWERS_DUPLICATE };
        const futureDated = now !== undefined && Date.parse(p.addedAt) > now;
        map.set(p.profileId, { ...p, futureDated, authorized: !futureDated && isOwnerAt(p.addedBy, p.addedAt, humans) });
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

/** Parsed report or { reason } (AI_REPORT_MALFORMED or AI_REPORT_CLAIMS_STATUS). */
export function readReport(reportText) {
    let r;
    try { r = parseStrictJson(lf(reportText)); } catch { return { reason: REASONS.AI_REPORT_MALFORMED }; }
    const ok = exactKeys(r, REPORT_KEYS) && r.schema === AI_REVIEW_REPORT_SCHEMA && typeof r.libraryId === 'string' && typeof r.starId === 'string'
        && isDigest(r.reviewedDigest) && typeof r.profileId === 'string' && typeof r.model === 'string' && typeof r.rubricVersion === 'string'
        && isIsoTimestamp(r.reviewedAt) && AI_DECISION_VALUES.includes(r.decision) && text(r.summary, 4000)
        && exactKeys(r.dimensions, DIMENSIONS) && DIMENSIONS.every((key) => exactKeys(r.dimensions[key], ['verdict', 'findings'])
            && VERDICTS.includes(r.dimensions[key].verdict) && Array.isArray(r.dimensions[key].findings) && r.dimensions[key].findings.length <= 50
            && r.dimensions[key].findings.every(findingOk))
        && exactKeys(r.unresolved, ['sourceAuthentication', 'rights']);
    if (!ok) return { reason: REASONS.AI_REPORT_MALFORMED };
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
    if (Date.parse(d.reviewedAt) < Date.parse(profile.addedAt)) return REASONS.AI_TIMESTAMP_BEFORE_PROFILE;
    if (d.model !== profile.model) return REASONS.AI_MODEL_MISMATCH;
    if (d.rubricVersion !== profile.rubricVersion || d.rubricVersion !== AI_RUBRIC_VERSION) return REASONS.AI_RUBRIC_MISMATCH;
    if (d.reviewedDigest !== contentDigest) return REASONS.AI_DIGEST_MISMATCH;
    if (d.reportPath !== aiReportPath(libraryId, starId, d.reviewedDigest)) return REASONS.AI_REPORT_PATH_INVALID;
    const reportText = isObject(reports) && Object.hasOwn(reports, d.reportPath) ? reports[d.reportPath] : null;
    if (typeof reportText !== 'string') return REASONS.AI_REPORT_MISSING;
    if (reportSha256Of(reportText) !== d.reportSha256) return REASONS.AI_REPORT_HASH_MISMATCH;
    const report = readReport(reportText);
    if (report.reason) return report.reason;
    return reportConsistencyProblem(report.value, d, { libraryId, starId });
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

    /** AI ledger entries keyed by starId, or { reason } (buildStarRelease --sync-ledger refuses on any reason). */
    function readLedger(source) {
        const parsed = parseFile(source, REASONS.AI_LEDGER_MISSING, REASONS.AI_LEDGER_MALFORMED);
        if (parsed.reason) return parsed;
        const file = parsed.value;
        if (!keysWithin(file, ['schema', 'libraryId', 'policy', 'entries']) || file.schema !== AI_RELEASE_LEDGER_SCHEMA || file.libraryId !== libraryId
            || !Array.isArray(file.entries) || (file.policy !== undefined && typeof file.policy !== 'string')) return { reason: REASONS.AI_LEDGER_MALFORMED };
        const map = new Map();
        for (const e of file.entries) {
            const valid = exactKeys(e, AI_ENTRY_KEYS) && starIds.includes(e.starId) && e.recordId === `${libraryId}.${e.starId}`
                && typeof e.contentDigest === 'string' && typeof e.sourceRevision === 'string' && typeof e.editorialVersion === 'string'
                && Array.isArray(e.aiVerification) && statusShapeOk(e.sourceAuthentication, SOURCE_AUTHENTICATION_VALUES) && statusShapeOk(e.rights, RIGHTS_VALUES);
            if (!valid) return { reason: REASONS.AI_LEDGER_MALFORMED };
            if (map.has(e.starId)) return { reason: REASONS.AI_LEDGER_DUPLICATE_ENTRY, starId: e.starId };
            map.set(e.starId, e);
        }
        return { value: map };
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
        const reason = decisionProblem(decisions.at(-1), { ...context, starId: entry.starId, contentDigest });
        return { passed: reason === null, reason };
    }

    /**
     * @param {{ packet, aiLedger, aiReviewers, reviewers, reports?: Record<string,string>, now?: number }} texts raw file
     *   contents (null = missing); `reports` maps repository paths to report texts; `now` (epoch ms) is the build time.
     * @returns {{ fileReasons: string[], records: Array<{ starId, eligible, reasons, checks, provenance, rightsStatus,
     *   contentDigest }>, eligibleStarIds: string[] }}
     */
    function evaluate({ packet = null, aiLedger = null, aiReviewers = null, reviewers = null, reports = {}, now } = {}) {
        const lib = base.readPacket(packet);
        const led = readLedger(aiLedger);
        const registries = readRegistries({ reviewers, aiReviewers, now });
        const reportsOk = isObject(reports) && Object.values(reports).every((value) => typeof value === 'string');
        const fileReasons = [lib.reason, led.reason, registries.reason, reportsOk ? null : REASONS.REPORTS_MALFORMED].filter(Boolean);
        const records = starIds.map((starId) => {
            const withheld = { starId, eligible: false, contentDigest: null, checks: { integrity: false, regression: false, aiVerification: false },
                provenance: { sourceAuthentication: 'unverified' }, rightsStatus: 'UNRESOLVED' };
            if (fileReasons.length) return { ...withheld, reasons: [...fileReasons] };
            const record = lib.value.get(starId);
            const reasons = [];
            const problem = base.recordProblem(record);
            if (problem) reasons.push(problem);
            const entry = led.value.get(starId);
            if (!entry) reasons.push(REASONS.AI_LEDGER_ENTRY_MISSING);
            else if (!problem && (entry.contentDigest !== record.contentDigest || entry.sourceRevision !== record.sourceRevision || entry.editorialVersion !== record.editorialVersion)) {
                reasons.push(REASONS.AI_LEDGER_ENTRY_STALE);
            }
            const integrity = reasons.length === 0;
            const regression = problem ? [] : regressionReasons(servedTexts(record.publicContent));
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
                starId, eligible: unique.length === 0, contentDigest: problem ? null : record.contentDigest, reasons: unique,
                checks: { integrity, regression: !problem && regression.length === 0, aiVerification: ai.passed },
                provenance: { sourceAuthentication: authenticated ? 'authenticated' : 'unverified' },
                // Internal (OD-REL-03): reported by the build, never written to an artifact or a response.
                rightsStatus: entry && !rightsProblem ? entry.rights.status : 'UNRESOLVED'
            };
        });
        return { fileReasons, records, eligibleStarIds: records.filter((r) => r.eligible).map((r) => r.starId) };
    }

    return Object.freeze({ libraryId, starIds, policy: RELEASE_POLICY, readLedger, readRegistries, evaluate });
}

export const mainAiReleaseEvaluator = createAiReleaseEvaluator({ base: starLibraryV2Evaluator, servedTexts: mainServedTexts });
export const supportingAiReleaseEvaluator = createAiReleaseEvaluator({ base: supportingStarEvaluator, servedTexts: supportingServedTexts });
export const AI_RELEASE_EVALUATORS = Object.freeze({ [mainAiReleaseEvaluator.libraryId]: mainAiReleaseEvaluator, [supportingAiReleaseEvaluator.libraryId]: supportingAiReleaseEvaluator });
