// Review attestation b3.ai-review-attestation/1: schema, strict reader and pure validators.
// Spec: docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md (M1-ATTEST-IMPL/phase-0-v1). Decision record:
// docs/planning/OD_M1_ATTESTATION_DECISION.md (PROPOSED_NOT_ADOPTED).
//
// INERT. Nothing outside scripts/release/validate-attestation*.mjs imports this module: no builder, evaluator, runtime
// or checker reads an attestation, and no reason code here belongs to aiReleasePolicy.js REASONS. Every function is pure:
// it takes texts and objects and reads and writes nothing. An attestation is host-recorded evidence, never
// provider-confirmed (`providerConfirmed` is the literal false).
import { AI_DECISION_VALUES, aiReportPath, lf, readReport, reportSha256Of } from '../stars/aiReleasePolicy.js';
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson } from '../stars/starReleaseGates.js';

export const ATTESTATION_SCHEMA = 'b3.ai-review-attestation/1';
export const ATTESTATION_LIBRARY_IDS = Object.freeze(['star-library-v2', 'supporting-stars-v1', 'contextual-stars-v2', 'v3-interpretation-units']);
export const attestationsDir = (libraryId) => `docs/knowledge/releases/${libraryId}/attestations`;
export const attestationPath = (libraryId, starId, digest) => `${attestationsDir(libraryId)}/${starId}-${String(digest).slice(0, 12)}.attestation.json`;
export const ATTESTATION_KEYS = Object.freeze(['schema', 'libraryId', 'starId', 'reviewedDigest', 'decision', 'reportPath', 'reportSha256',
    'reviewer', 'host', 'transcript', 'baseCommit', 'capturedBy', 'capturedAt', 'providerConfirmed', 'disclosures']);
export const REVIEWER_KEYS = Object.freeze(['profileId', 'model', 'sessionRef', 'agentRef']);
export const HOST_KEYS = Object.freeze(['kind', 'cliVersion']);
export const TRANSCRIPT_KEYS = Object.freeze(['sha256', 'assistantModels', 'requestIds', 'window']);
export const WINDOW_KEYS = Object.freeze(['first', 'last']);
export const CAPTURED_BY_AGENT_KEYS = Object.freeze(['kind', 'agent', 'role', 'agentRef', 'model']);
export const CAPTURED_BY_OWNER_KEYS = Object.freeze(['kind', 'login']);
export const HOST_KINDS = Object.freeze(['claude-code']);
export const CAPTURER_ROLES = Object.freeze(['main-session', 'subagent']);
export const LATE_CAPTURE_MS = 24 * 60 * 60 * 1000;
export const MAX_REQUEST_IDS = 500;
export const MAX_DISCLOSURES = 20;

const reasons = (names) => Object.freeze(Object.fromEntries(names.map((name) => [name, name])));
export const ATTEST_REASONS = reasons(['ATTEST_MALFORMED', 'ATTEST_SCHEMA_UNKNOWN', 'ATTEST_PROVIDER_CONFIRMED_CLAIM', 'ATTEST_PLACEHOLDER',
    'ATTEST_PATH_INVALID', 'ATTEST_REPORT_PATH_INVALID', 'ATTEST_REPORT_MISSING', 'ATTEST_REPORT_MALFORMED', 'ATTEST_REPORT_HASH_MISMATCH',
    'ATTEST_IDENTITY_MISMATCH', 'ATTEST_DIGEST_MISMATCH', 'ATTEST_REVIEWER_MISMATCH', 'ATTEST_MODEL_MISMATCH', 'ATTEST_REQUEST_IDS_MISSING',
    'ATTEST_REQUEST_ID_INVALID', 'ATTEST_REQUEST_IDS_NOT_CANONICAL', 'ATTEST_WINDOW_INVALID', 'ATTEST_WINDOW_EXCLUDES_REVIEW',
    'ATTEST_TIMESTAMP_IN_FUTURE', 'ATTEST_CAPTURED_BEFORE_REVIEW_END', 'ATTEST_CAPTURER_INVALID', 'ATTEST_SELF_ATTESTED', 'ATTEST_ORPHAN',
    'ATTEST_DECISION_MISMATCH', 'ATTEST_RETROACTIVE', 'ATTEST_TRANSCRIPT_MALFORMED', 'ATTEST_TRANSCRIPT_HASH_MISMATCH',
    'ATTEST_TRANSCRIPT_MISMATCH', 'ATTEST_TRANSCRIPT_MULTI_AGENT', 'ATTEST_TRANSCRIPT_UNBOUND', 'ATTEST_REPORT_NOT_EMITTED',
    'ATTEST_REPORT_EDITED_AFTER_REVIEW', 'ATTEST_DUPLICATE_FOR_REPORT', 'ATTEST_REQUEST_ID_REUSED', 'ATTEST_TRANSCRIPT_REUSED',
    'ATTEST_AGENT_REUSED', 'ATTEST_IMMUTABLE_MODIFIED', 'ATTEST_IMMUTABLE_REMOVED']);
export const ATTEST_WARNINGS = reasons(['ATTEST_TRANSCRIPT_NOT_VERIFIED', 'ATTEST_LATE_CAPTURE', 'ATTEST_BASE_NOT_CHECKED']);
const R = ATTEST_REASONS;

/**
 * Truthful inventory of the reviewer-independence checks this module performs. The attestation schema has NO source-author,
 * transcriber or unit-author identity field, so independence from those roles is NOT checked here (and must not be claimed as
 * checked); it rests on process and owner review. Additive and informational: nothing in validation reads this object.
 */
export const INDEPENDENCE_CHECKS = Object.freeze({
    checked: Object.freeze([
        Object.freeze({ id: 'capturer-not-reviewer-profile', code: 'ATTEST_CAPTURER_INVALID' }),
        Object.freeze({ id: 'capturer-not-reviewer-agentRef', code: 'ATTEST_SELF_ATTESTED' }),
        Object.freeze({ id: 'reviewer-agentRef-unique', code: 'ATTEST_AGENT_REUSED' })
    ]),
    notChecked: Object.freeze(['source-author-not-reviewer', 'transcriber-not-reviewer', 'unit-author-not-reviewer', 'reviewer-outside-bundle-reliance'])
});

export const FORMATS = Object.freeze({
    starId: /^[A-Za-z0-9][A-Za-z0-9_-]{1,199}$/,
    digest: /^[a-f0-9]{64}$/,
    baseCommit: /^[a-f0-9]{40}$/,
    profileId: /^[a-z0-9][a-z0-9._-]{2,63}$/,
    model: /^[A-Za-z0-9][\w.:/@+-]{0,119}$/,
    sessionRef: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    agentRef: /^[a-z0-9][a-z0-9_-]{7,63}$/,
    cliVersion: /^\d{1,4}\.\d{1,4}\.\d{1,6}$/,
    requestId: /^req_[A-Za-z0-9]{16,64}$/,
    capturerAgent: /^[a-z0-9][a-z0-9-]{2,63}$/,
    login: /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/
});

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const matches = (re, value) => typeof value === 'string' && re.test(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 2000;
const bad = (detail) => ({ reason: R.ATTEST_MALFORMED, detail });

/** Strict canonical JSON: object keys sorted recursively. Used to compare two parsed reports. */
const canonical = (value) => {
    if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
    if (isObject(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
    return JSON.stringify(value) ?? 'null';
};
const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, i) => value === b[i]);

/** Shape problem of a parsed attestation (detail names fields only) or null. */
function shapeProblem(a) {
    if (!exactKeys(a, ATTESTATION_KEYS)) return 'attestation keys';
    if (!ATTESTATION_LIBRARY_IDS.includes(a.libraryId)) return 'libraryId';
    if (!matches(FORMATS.starId, a.starId)) return 'starId';
    if (!matches(FORMATS.digest, a.reviewedDigest)) return 'reviewedDigest';
    if (!AI_DECISION_VALUES.includes(a.decision)) return 'decision';
    if (!isText(a.reportPath)) return 'reportPath';
    if (!matches(FORMATS.digest, a.reportSha256)) return 'reportSha256';
    const r = a.reviewer;
    if (!exactKeys(r, REVIEWER_KEYS)) return 'reviewer keys';
    if (!matches(FORMATS.profileId, r.profileId)) return 'reviewer.profileId';
    if (!matches(FORMATS.model, r.model)) return 'reviewer.model';
    if (!matches(FORMATS.sessionRef, r.sessionRef)) return 'reviewer.sessionRef';
    if (!matches(FORMATS.agentRef, r.agentRef)) return 'reviewer.agentRef';
    if (!exactKeys(a.host, HOST_KEYS)) return 'host keys';
    if (!HOST_KINDS.includes(a.host.kind)) return 'host.kind';
    if (!matches(FORMATS.cliVersion, a.host.cliVersion)) return 'host.cliVersion';
    const t = a.transcript;
    if (!exactKeys(t, TRANSCRIPT_KEYS)) return 'transcript keys';
    if (!matches(FORMATS.digest, t.sha256)) return 'transcript.sha256';
    if (!Array.isArray(t.assistantModels) || t.assistantModels.length < 1 || t.assistantModels.length > 10
        || !t.assistantModels.every((model) => matches(FORMATS.model, model))) return 'transcript.assistantModels';
    if (!Array.isArray(t.requestIds) || t.requestIds.length > MAX_REQUEST_IDS || !t.requestIds.every((id) => typeof id === 'string')) return 'transcript.requestIds';
    if (!exactKeys(t.window, WINDOW_KEYS)) return 'transcript.window keys';
    if (typeof t.window.first !== 'string' || typeof t.window.last !== 'string') return 'transcript.window';
    if (!matches(FORMATS.baseCommit, a.baseCommit)) return 'baseCommit';
    const c = a.capturedBy;
    if (isObject(c) && c.kind === 'ai-agent') {
        if (!exactKeys(c, CAPTURED_BY_AGENT_KEYS)) return 'capturedBy keys';
        if (!matches(FORMATS.capturerAgent, c.agent)) return 'capturedBy.agent';
        if (!CAPTURER_ROLES.includes(c.role)) return 'capturedBy.role';
        if (c.role === 'main-session' ? c.agentRef !== null : !matches(FORMATS.agentRef, c.agentRef)) return 'capturedBy.agentRef';
        if (!matches(FORMATS.model, c.model)) return 'capturedBy.model';
    } else if (isObject(c) && c.kind === 'owner') {
        if (!exactKeys(c, CAPTURED_BY_OWNER_KEYS)) return 'capturedBy keys';
        if (!matches(FORMATS.login, c.login)) return 'capturedBy.login';
    } else return 'capturedBy.kind';
    if (!isIsoTimestamp(a.capturedAt)) return 'capturedAt';
    if (!Array.isArray(a.disclosures) || a.disclosures.length > MAX_DISCLOSURES || !a.disclosures.every(isText)) return 'disclosures';
    return null;
}

/** { value } | { reason, detail }. Strict parse and shape (spec section 3) only; no cross-file checks. */
export function readAttestation(text) {
    if (typeof text !== 'string') return bad('attestation text');
    let a;
    try { a = parseStrictJson(lf(text)); } catch { return bad('not strict JSON'); }
    if (!isObject(a)) return bad('attestation keys');
    if (typeof a.schema === 'string' && a.schema !== ATTESTATION_SCHEMA) return { reason: R.ATTEST_SCHEMA_UNKNOWN, detail: 'schema' };
    if (a.schema !== ATTESTATION_SCHEMA) return bad('schema');
    if (a.providerConfirmed === true) return { reason: R.ATTEST_PROVIDER_CONFIRMED_CLAIM, detail: 'providerConfirmed' };
    if (a.providerConfirmed !== false) return bad('providerConfirmed');
    const problem = shapeProblem(a);
    return problem ? bad(problem) : { value: a };
}

const PLACEHOLDER_WORDS = /\b(?:TODO|TBD|FIXME|PLACEHOLDER|REPLACE_ME|xxx+|LEAD_TO_FILL\w*)\b|(?:^|\s)n\/a(?:\s|$)|\.{3}|…/i;
function placeholderPaths(value, at, out) {
    if (typeof value === 'string') {
        if (value.trim().startsWith('<') || PLACEHOLDER_WORDS.test(value)) out.push(at);
    } else if (Array.isArray(value)) value.forEach((item, i) => placeholderPaths(item, `${at}[${i}]`, out));
    else if (isObject(value)) for (const key of Object.keys(value)) placeholderPaths(value[key], at ? `${at}.${key}` : key, out);
    return out;
}

/**
 * Full check of one attestation. Pure; never mutates its inputs; deterministic output order.
 * ctx: { path, reportText, mode: 'recorded'|'pre-record', ledgerDecision, contentDigest, transcript, now }.
 * @returns {{ ok: boolean, problems: Array<{code, detail}>, warnings: Array<{code, detail}>, attestation: object|null }}
 */
export function validateAttestation(text, ctx = {}) {
    const { path = null, reportText = null, mode = 'recorded', ledgerDecision = null, contentDigest = null, transcript = null, now } = ctx;
    const problems = [];
    const warnings = [];
    const add = (code, detail) => { if (!problems.some((p) => p.code === code && p.detail === detail)) problems.push({ code, detail }); };
    const warn = (code, detail) => { if (!warnings.some((p) => p.code === code && p.detail === detail)) warnings.push({ code, detail }); };
    const done = (attestation) => ({ ok: problems.length === 0, problems, warnings, attestation });

    // 1. Read.
    const read = readAttestation(text);
    if (read.reason) { add(read.reason, read.detail); return done(null); }
    const a = read.value;
    const prefix = (hex) => String(hex).slice(0, 8);

    // 2. Placeholder.
    for (const at of placeholderPaths(a, '', [])) add(R.ATTEST_PLACEHOLDER, at);

    // 3. Paths.
    if (a.reportPath !== aiReportPath(a.libraryId, a.starId, a.reviewedDigest)) add(R.ATTEST_REPORT_PATH_INVALID, 'reportPath');
    if (mode === 'recorded') {
        if (path !== attestationPath(a.libraryId, a.starId, a.reviewedDigest)) add(R.ATTEST_PATH_INVALID, 'path');
    } else if (path !== null) add(R.ATTEST_PATH_INVALID, 'path must be null in pre-record mode');

    // 4. Report.
    let report = null;
    if (typeof reportText !== 'string') add(R.ATTEST_REPORT_MISSING, 'report text');
    else {
        if (reportSha256Of(reportText) !== a.reportSha256) add(R.ATTEST_REPORT_HASH_MISMATCH, 'reportSha256');
        const parsed = readReport(reportText);
        if (parsed.reason) add(R.ATTEST_REPORT_MALFORMED, parsed.reason);
        else {
            report = parsed.value;
            const identity = ['libraryId', 'starId', 'decision'].filter((key) => report[key] !== a[key]);
            if (identity.length) add(R.ATTEST_IDENTITY_MISMATCH, identity.join(', '));
            if (report.reviewedDigest !== a.reviewedDigest) add(R.ATTEST_DIGEST_MISMATCH, 'report.reviewedDigest');
            const who = [];
            if (report.profileId !== a.reviewer.profileId) who.push('reviewer.profileId');
            if (report.model !== a.reviewer.model) who.push('reviewer.model');
            if (who.length) add(R.ATTEST_REVIEWER_MISMATCH, who.join(', '));
        }
    }

    // 5. Current digest (pre-record).
    if (mode === 'pre-record' && !(typeof contentDigest === 'string' && FORMATS.digest.test(contentDigest) && contentDigest === a.reviewedDigest)) {
        add(R.ATTEST_DIGEST_MISMATCH, 'contentDigest');
    }

    // 6. Ledger.
    if (mode === 'recorded') {
        if (ledgerDecision === null || ledgerDecision === undefined) add(R.ATTEST_ORPHAN, 'ledger decision');
        else {
            const d = ledgerDecision;
            const wrong = [];
            if (d.reportPath !== a.reportPath) wrong.push('reportPath');
            if (d.reportSha256 !== a.reportSha256) wrong.push('reportSha256');
            if (d.reviewedDigest !== a.reviewedDigest) wrong.push('reviewedDigest');
            if (d.decision !== a.decision) wrong.push('decision');
            if (d.profileId !== a.reviewer.profileId) wrong.push('profileId');
            if (d.model !== a.reviewer.model) wrong.push('model');
            if (report && d.reviewedAt !== report.reviewedAt) wrong.push('reviewedAt');
            if (wrong.length) add(R.ATTEST_DECISION_MISMATCH, wrong.join(', '));
        }
    } else if (ledgerDecision !== null && ledgerDecision !== undefined) add(R.ATTEST_RETROACTIVE, 'a ledger decision already records this report');

    // 7. Models.
    if (!sameList(a.transcript.assistantModels, [a.reviewer.model]) || (report && !sameList(a.transcript.assistantModels, [report.model]))) {
        add(R.ATTEST_MODEL_MISMATCH, 'transcript.assistantModels');
    }

    // 8. Request ids.
    const ids = a.transcript.requestIds;
    if (ids.length === 0) add(R.ATTEST_REQUEST_IDS_MISSING, 'transcript.requestIds is empty');
    ids.forEach((id, i) => { if (!FORMATS.requestId.test(id)) add(R.ATTEST_REQUEST_ID_INVALID, `transcript.requestIds[${i}]`); });
    for (let i = 1; i < ids.length; i += 1) if (!(ids[i - 1] < ids[i])) { add(R.ATTEST_REQUEST_IDS_NOT_CANONICAL, `transcript.requestIds[${i}] is not above its predecessor`); break; }

    // 9. Window.
    const { first, last } = a.transcript.window;
    const firstMs = isIsoTimestamp(first) ? Date.parse(first) : NaN;
    const lastMs = isIsoTimestamp(last) ? Date.parse(last) : NaN;
    const windowOk = Number.isFinite(firstMs) && Number.isFinite(lastMs) && firstMs <= lastMs;
    if (!windowOk) add(R.ATTEST_WINDOW_INVALID, 'transcript.window');
    else if (report) {
        const at = Date.parse(report.reviewedAt);
        if (at < firstMs || at > lastMs) add(R.ATTEST_WINDOW_EXCLUDES_REVIEW, 'report.reviewedAt');
    }

    // 10. Time.
    const capturedMs = Date.parse(a.capturedAt);
    if (typeof now !== 'number' || !Number.isFinite(now)) add(R.ATTEST_TIMESTAMP_IN_FUTURE, 'now is not a number');
    else {
        if (capturedMs > now) add(R.ATTEST_TIMESTAMP_IN_FUTURE, 'capturedAt');
        if (Number.isFinite(lastMs) && lastMs > now) add(R.ATTEST_TIMESTAMP_IN_FUTURE, 'transcript.window.last');
    }
    if (Number.isFinite(lastMs)) {
        if (capturedMs < lastMs) add(R.ATTEST_CAPTURED_BEFORE_REVIEW_END, 'capturedAt precedes transcript.window.last');
        else if (capturedMs - lastMs > LATE_CAPTURE_MS) warn(ATTEST_WARNINGS.ATTEST_LATE_CAPTURE, 'capturedAt is more than 24 hours after transcript.window.last');
    }

    // 11. Capturer.
    const cap = a.capturedBy;
    if (cap.kind === 'owner') {
        if (cap.login.toLowerCase() !== BOOTSTRAP_OWNER.toLowerCase()) add(R.ATTEST_CAPTURER_INVALID, 'capturedBy.login');
    } else {
        if (cap.agent === a.reviewer.profileId) add(R.ATTEST_CAPTURER_INVALID, 'capturedBy.agent equals reviewer.profileId');
        if (cap.role === 'subagent' && cap.agentRef === a.reviewer.agentRef) add(R.ATTEST_SELF_ATTESTED, 'capturedBy.agentRef equals reviewer.agentRef');
    }

    // 12. Transcript.
    if (transcript === null || transcript === undefined) warn(ATTEST_WARNINGS.ATTEST_TRANSCRIPT_NOT_VERIFIED, 'no transcript supplied');
    else if (transcript.problem) add(R.ATTEST_TRANSCRIPT_MALFORMED, transcript.detail ?? 'transcript');
    else {
        const s = transcript;
        if (s.sha256 !== a.transcript.sha256) add(R.ATTEST_TRANSCRIPT_HASH_MISMATCH, `transcript.sha256 (attested ${prefix(a.transcript.sha256)}, actual ${prefix(s.sha256)})`);
        if (s.agentIds.length !== 1) add(R.ATTEST_TRANSCRIPT_MULTI_AGENT, `${s.agentIds.length} agent ids`);
        if (s.agentIds[0] !== a.reviewer.agentRef) add(R.ATTEST_TRANSCRIPT_MISMATCH, 'agentRef');
        if (!sameList(s.sessionIds, [a.reviewer.sessionRef])) add(R.ATTEST_TRANSCRIPT_MISMATCH, 'sessionRef');
        if (!s.cliVersions.includes(a.host.cliVersion)) add(R.ATTEST_TRANSCRIPT_MISMATCH, 'host.cliVersion');
        if (!sameList(s.assistantModels, a.transcript.assistantModels)) add(R.ATTEST_TRANSCRIPT_MISMATCH, 'assistantModels');
        if (!sameList(s.requestIds, a.transcript.requestIds)) add(R.ATTEST_TRANSCRIPT_MISMATCH, 'requestIds');
        if (canonical(s.window) !== canonical(a.transcript.window)) add(R.ATTEST_TRANSCRIPT_MISMATCH, 'window');
        if (typeof cap.agentRef === 'string' && s.agentIds.includes(cap.agentRef)) add(R.ATTEST_SELF_ATTESTED, 'capturedBy.agentRef is an agent id of the transcript');
        if (!s.containsDigest || !s.containsReviewedAt) add(R.ATTEST_TRANSCRIPT_UNBOUND, [!s.containsDigest && 'reviewedDigest', !s.containsReviewedAt && 'reviewedAt'].filter(Boolean).join(', '));
        if (s.emittedReports.length === 0) add(R.ATTEST_REPORT_NOT_EMITTED, 'no report in the transcript');
        else if (report) {
            const lastReport = s.emittedReports[s.emittedReports.length - 1];
            if (canonical(lastReport) !== canonical(report)) {
                const keys = [...new Set([...Object.keys(lastReport), ...Object.keys(report)])].sort().filter((key) => canonical(lastReport[key]) !== canonical(report[key]));
                add(R.ATTEST_REPORT_EDITED_AFTER_REVIEW, keys.join(', '));
            }
        }
    }
    return done(a);
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const present = (map, key) => isObject(map) && Object.hasOwn(map, key) && typeof map[key] === 'string';

/** Base-anchored immutability: Array<{ path, code }>. Maps are path -> text (null = absent). */
export function compareAttestations(base = {}, head = {}) {
    const out = [];
    for (const p of Object.keys(base ?? {}).sort(compareStrings)) {
        if (typeof base[p] !== 'string') continue;
        if (!present(head, p)) out.push({ path: p, code: R.ATTEST_IMMUTABLE_REMOVED });
        else if (lf(head[p]) !== lf(base[p])) out.push({ path: p, code: R.ATTEST_IMMUTABLE_MODIFIED });
    }
    return out;
}

/** Set-level checks over every attestation of a tree (spec section 4.3). Returns Array<{ path, code, detail }>. */
export function attestationSetProblems({ head, base = {}, baseDecisionReportPaths = new Set(), headDecisionReportPaths = null } = {}) {
    const out = [];
    for (const p of compareAttestations(base, head)) out.push({ path: p.path, code: p.code, detail: 'attestation file' });
    const parsed = [];
    for (const p of Object.keys(head ?? {}).sort(compareStrings)) {
        if (typeof head[p] !== 'string') continue;
        const read = readAttestation(head[p]);
        if (read.reason) { out.push({ path: p, code: R.ATTEST_MALFORMED, detail: read.detail }); continue; }
        const a = read.value;
        if (p !== attestationPath(a.libraryId, a.starId, a.reviewedDigest)) out.push({ path: p, code: R.ATTEST_PATH_INVALID, detail: 'path' });
        parsed.push({ path: p, a });
    }
    const baseDecisions = baseDecisionReportPaths instanceof Set ? baseDecisionReportPaths : new Set();
    for (const { path: p, a } of parsed) {
        if (!present(base, p) && baseDecisions.has(a.reportPath)) out.push({ path: p, code: R.ATTEST_RETROACTIVE, detail: 'a base decision already records this report' });
    }
    if (headDecisionReportPaths instanceof Set) {
        for (const { path: p, a } of parsed) if (!headDecisionReportPaths.has(a.reportPath)) out.push({ path: p, code: R.ATTEST_ORPHAN, detail: 'no ledger decision records this report' });
    }
    const seen = { report: new Set(), request: new Set(), transcript: new Set(), agent: new Set() };
    for (const { path: p, a } of parsed) {
        if (seen.report.has(a.reportPath)) out.push({ path: p, code: R.ATTEST_DUPLICATE_FOR_REPORT, detail: 'reportPath' });
        seen.report.add(a.reportPath);
    }
    for (const { path: p, a } of parsed) {
        const shared = a.transcript.requestIds.filter((id) => seen.request.has(id)).length;
        if (shared > 0) out.push({ path: p, code: R.ATTEST_REQUEST_ID_REUSED, detail: `${shared} request id(s)` });
        a.transcript.requestIds.forEach((id) => seen.request.add(id));
    }
    for (const { path: p, a } of parsed) {
        if (seen.transcript.has(a.transcript.sha256)) out.push({ path: p, code: R.ATTEST_TRANSCRIPT_REUSED, detail: 'transcript.sha256' });
        seen.transcript.add(a.transcript.sha256);
    }
    for (const { path: p, a } of parsed) {
        if (seen.agent.has(a.reviewer.agentRef)) out.push({ path: p, code: R.ATTEST_AGENT_REUSED, detail: 'reviewer.agentRef' });
        seen.agent.add(a.reviewer.agentRef);
    }
    return out;
}
