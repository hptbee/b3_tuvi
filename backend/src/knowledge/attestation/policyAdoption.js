// Owner adoption record b3.policy-adoption/1 for decision OD-M1-ATTEST-01 (revision 3.1: host attestation).
// Decision record: docs/planning/OD_M1_ATTESTATION_DECISION.md. Spec: docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md (section 11).
//
// CODEOWNERS covers the record directory (docs/knowledge/releases/) and the enforcer (scripts/release/). This module
// directory (backend/src/knowledge/attestation/) is NOT yet covered: the owner adds that line before adoption.
//
// INERT. Nothing outside scripts/release/validate-attestation*.mjs imports this module. Pure: texts in, problems out; no fs,
// no environment, no clock (the caller passes `now`). This module only READS an adoption record; the record itself is
// created by the owner in a separate, earlier change under the CODEOWNERS-covered policy-adoptions directory. A record
// is authentic only through the trusted base: enforcement is decided from the BASE snapshot, never from the change under review.
import { sha256Hex } from '../stars/starContent.js';
import { lf } from '../stars/aiReleasePolicy.js';
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson } from '../stars/starReleaseGates.js';

export const ADOPTION_SCHEMA = 'b3.policy-adoption/1';
export const ADOPTION_DECISION_ID = 'OD-M1-ATTEST-01';
export const ADOPTION_PATH = 'docs/knowledge/releases/policy-adoptions/OD-M1-ATTEST-01.adoption.json';
export const GOVERNANCE_PATH = 'docs/tuvi/RELEASE_GOVERNANCE_V2.md';
/** LF sha256 of the governance text before revision 3.1 is written into it. */
export const PRE_AMENDMENT_GOVERNANCE_SHA256 = '1f4d8818bee55cddacbf142e0df30c6268cfc1b9adc9aeeff7c12f5ca5974374';
export const REVISION_3_1_MARKER = 'Revision 3.1: host attestation';
export const STATEMENT_KINDS = Object.freeze(['github-pull-request', 'github-issue-comment', 'github-pull-request-review']);
export const ADOPTION_KEYS = Object.freeze(['schema', 'decisionId', 'policy', 'revision', 'adoptedBy', 'adoptedAt', 'ownerStatement', 'governance', 'gates', 'enforcement']);

const reasons = (names) => Object.freeze(Object.fromEntries(names.map((name) => [name, name])));
export const ADOPTION_REASONS = reasons(['ADOPTION_MALFORMED', 'ADOPTION_SCHEMA_UNKNOWN', 'ADOPTION_PLACEHOLDER', 'ADOPTION_NOT_OWNER', 'ADOPTION_STATEMENT_INVALID',
    'ADOPTION_TIMESTAMP_IN_FUTURE', 'ADOPTION_GOVERNANCE_MISSING', 'ADOPTION_GOVERNANCE_UNAMENDED', 'ADOPTION_GOVERNANCE_HASH_MISMATCH',
    'ADOPTION_IMMUTABLE_MODIFIED', 'ADOPTION_IMMUTABLE_REMOVED', 'ADOPTION_NOT_ISOLATED', 'ADOPTION_INVALID_AT_BASE', 'ADOPTION_BRANCH_PREDATES']);
const A = ADOPTION_REASONS;

const STATEMENT_URL = /^https:\/\/github\.com\/hptbee\/b3_tuvi\/(pull|issues)\/[1-9]\d{0,9}(?:#[A-Za-z0-9_-]{1,100})?$/;
const SHA256 = /^[a-f0-9]{64}$/;
const PLACEHOLDER_WORDS = /\b(?:TODO|TBD|FIXME|PLACEHOLDER|LEAD_TO_FILL\w*)\b/i;

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const bad = (detail) => ({ reason: A.ADOPTION_MALFORMED, detail });

/** Shape problem (field names only) of a parsed record, or null. */
function shapeProblem(r) {
    if (!exactKeys(r, ADOPTION_KEYS)) return 'adoption keys';
    if (r.decisionId !== ADOPTION_DECISION_ID) return 'decisionId';
    if (r.policy !== 'b3-release-policy/3') return 'policy';
    if (r.revision !== '3.1') return 'revision';
    if (!exactKeys(r.adoptedBy, ['kind', 'login'])) return 'adoptedBy keys';
    if (r.adoptedBy.kind !== 'owner') return 'adoptedBy.kind';
    if (typeof r.adoptedBy.login !== 'string') return 'adoptedBy.login';
    if (!isIsoTimestamp(r.adoptedAt)) return 'adoptedAt';
    if (!exactKeys(r.ownerStatement, ['kind', 'url'])) return 'ownerStatement keys';
    if (!STATEMENT_KINDS.includes(r.ownerStatement.kind)) return 'ownerStatement.kind';
    if (typeof r.ownerStatement.url !== 'string') return 'ownerStatement.url';
    if (!exactKeys(r.governance, ['path', 'sha256'])) return 'governance keys';
    if (r.governance.path !== GOVERNANCE_PATH) return 'governance.path';
    if (typeof r.governance.sha256 !== 'string' || !SHA256.test(r.governance.sha256)) return 'governance.sha256';
    if (!exactKeys(r.gates, ['G1', 'G6'])) return 'gates keys';
    if (r.gates.G1 !== 'ADOPTED') return 'gates.G1';
    if (r.gates.G6 !== 'AUTHORIZED') return 'gates.G6';
    if (!exactKeys(r.enforcement, ['scope', 'transcriptVerification'])) return 'enforcement keys';
    if (r.enforcement.scope !== 'appended-decisions') return 'enforcement.scope';
    if (r.enforcement.transcriptVerification !== 'owner-local-cli') return 'enforcement.transcriptVerification';
    return null;
}

/** { value } | { reason, detail }. Strict parse (after lf) and exact shape; no cross-file checks. */
export function readAdoption(text) {
    if (typeof text !== 'string') return bad('adoption text');
    let r;
    try { r = parseStrictJson(lf(text)); } catch { return bad('not strict JSON'); }
    if (!isObject(r)) return bad('adoption keys');
    if (typeof r.schema === 'string' && r.schema !== ADOPTION_SCHEMA) return { reason: A.ADOPTION_SCHEMA_UNKNOWN, detail: 'schema' };
    if (r.schema !== ADOPTION_SCHEMA) return bad('schema');
    const problem = shapeProblem(r);
    return problem ? bad(problem) : { value: r };
}

function placeholderPaths(value, at, out) {
    if (typeof value === 'string') {
        if (value.trim().startsWith('<') || PLACEHOLDER_WORDS.test(value)) out.push(at);
    } else if (isObject(value)) for (const key of Object.keys(value)) placeholderPaths(value[key], at ? `${at}.${key}` : key, out);
    return out;
}

/** True when the url is consistent with the statement kind (a pull request or review lives under /pull/). */
function statementOk(statement) {
    const m = STATEMENT_URL.exec(statement.url);
    if (!m) return false;
    return statement.kind === 'github-issue-comment' ? true : m[1] === 'pull';
}

/**
 * Every problem of one adoption record. ctx: { governanceText, now, checkGovernanceHash }.
 * Pure; deterministic order; details name fields only. Array<{ code, detail }>.
 */
export function adoptionProblems(text, ctx = {}) {
    const { governanceText = null, now, checkGovernanceHash = false } = ctx;
    const out = [];
    const add = (code, detail) => { if (!out.some((p) => p.code === code && p.detail === detail)) out.push({ code, detail }); };
    const read = readAdoption(text);
    if (read.reason) { add(read.reason, read.detail); return out; }
    const r = read.value;
    for (const at of placeholderPaths(r, '', [])) add(A.ADOPTION_PLACEHOLDER, at);
    if (r.adoptedBy.login.toLowerCase() !== BOOTSTRAP_OWNER.toLowerCase()) add(A.ADOPTION_NOT_OWNER, 'adoptedBy.login');
    if (!statementOk(r.ownerStatement)) add(A.ADOPTION_STATEMENT_INVALID, 'ownerStatement.url');
    if (typeof now !== 'number' || !Number.isFinite(now) || Date.parse(r.adoptedAt) > now) add(A.ADOPTION_TIMESTAMP_IN_FUTURE, 'adoptedAt');
    if (typeof governanceText !== 'string') add(A.ADOPTION_GOVERNANCE_MISSING, 'governance text');
    else {
        const actual = sha256Hex(lf(governanceText));
        if (actual === PRE_AMENDMENT_GOVERNANCE_SHA256 || !lf(governanceText).includes(REVISION_3_1_MARKER)) add(A.ADOPTION_GOVERNANCE_UNAMENDED, 'governance text');
        if (checkGovernanceHash && r.governance.sha256 !== actual) add(A.ADOPTION_GOVERNANCE_HASH_MISMATCH, 'governance.sha256');
    }
    return out;
}

/** Immutability of an adoption record already on the base: Array<{ code, detail }> (empty when unchanged up to line endings). */
export function adoptionChangeProblems(baseText, headText) {
    if (typeof baseText !== 'string') return [];
    if (typeof headText !== 'string') return [{ code: A.ADOPTION_IMMUTABLE_REMOVED, detail: 'adoption record' }];
    return lf(headText) === lf(baseText) ? [] : [{ code: A.ADOPTION_IMMUTABLE_MODIFIED, detail: 'adoption record' }];
}
