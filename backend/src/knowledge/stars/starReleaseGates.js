/**
 * Star Knowledge V2 — per-record release gates (pure: takes file TEXTS, reads nothing, writes nothing).
 *
 * A record is eligible for public release only when, for each of the four gates, the LATEST decision in the
 * review ledger (docs/knowledge/releases/star-library-v2/review-ledger.json):
 *   - is `approved`;
 *   - was made by a reviewer listed in docs/knowledge/releases/authorized-reviewers.json with `kind: human`,
 *     holding the gate's role (`product_owner` for owner_publication), authorized no later than the decision;
 *   - has `reviewedDigest` equal to the record's current `contentDigest`;
 *   - has a valid ISO-8601 UTC timestamp and no unknown keys.
 * Every other state is WITHHELD with a reason code. Missing, malformed or duplicate-key files, duplicate entries
 * and unknown reviewers fail closed. Passing tests, AI review or assembly never grant anything; an AI agent never
 * writes a decision. Any text change changes the digest and voids every earlier approval.
 */
import { STAR_IDS, STAR_LIBRARY_V2_ID, STAR_LIBRARY_V2_SCHEMA, buildPublicContent, canonicalJson, contentDigestOf, publicContentProblems } from './starContent.js';

export const AUTHORIZED_REVIEWERS_SCHEMA = 'b3.authorized-reviewers/1';
export const RELEASE_LEDGER_SCHEMA = 'b3.star-release-ledger/1';
export const GATES = Object.freeze(['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'owner_publication']);
export const GATE_ROLES = Object.freeze({
    research_evidence: 'research_evidence',
    vietnamese_editorial: 'vietnamese_editorial',
    rights_clearance: 'rights_clearance',
    owner_publication: 'product_owner'
});
export const REVIEWER_ROLES = Object.freeze(['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner']);
export const DECISION_VALUES = Object.freeze(['approved', 'rejected']);
const DECISION_REQUIRED = ['decision', 'reviewerId', 'reviewedAt', 'reviewedDigest'];
const DECISION_ALLOWED = [...DECISION_REQUIRED, 'note'];
const REVIEWER_KEYS = ['reviewerId', 'displayName', 'roles', 'kind', 'addedBy', 'addedAt'];
const ENTRY_KEYS = ['recordId', 'starId', 'contentDigest', 'sourceRevision', 'editorialVersion', 'gates'];

/** Every WITHHELD reason code the evaluator can emit. */
export const REASONS = Object.freeze({
    PACKET_MISSING: 'PACKET_MISSING', PACKET_MALFORMED: 'PACKET_MALFORMED',
    LEDGER_MISSING: 'LEDGER_MISSING', LEDGER_MALFORMED: 'LEDGER_MALFORMED', LEDGER_DUPLICATE_ENTRY: 'LEDGER_DUPLICATE_ENTRY',
    REVIEWERS_MISSING: 'REVIEWERS_MISSING', REVIEWERS_MALFORMED: 'REVIEWERS_MALFORMED', REVIEWERS_DUPLICATE: 'REVIEWERS_DUPLICATE',
    RECORD_MISSING: 'RECORD_MISSING', RECORD_MALFORMED: 'RECORD_MALFORMED', CONTENT_DIGEST_INVALID: 'CONTENT_DIGEST_INVALID',
    LEDGER_ENTRY_MISSING: 'LEDGER_ENTRY_MISSING', LEDGER_ENTRY_STALE: 'LEDGER_ENTRY_STALE',
    GATE_NO_DECISION: 'GATE_NO_DECISION', GATE_REJECTED: 'GATE_REJECTED',
    DECISION_MALFORMED: 'DECISION_MALFORMED', DECISION_UNKNOWN_KEY: 'DECISION_UNKNOWN_KEY',
    TIMESTAMP_INVALID: 'TIMESTAMP_INVALID', DECISION_ORDER_INVALID: 'DECISION_ORDER_INVALID',
    REVIEWER_UNKNOWN: 'REVIEWER_UNKNOWN', REVIEWER_NOT_HUMAN: 'REVIEWER_NOT_HUMAN', REVIEWER_LACKS_ROLE: 'REVIEWER_LACKS_ROLE',
    REVIEWER_NOT_YET_AUTHORIZED: 'REVIEWER_NOT_YET_AUTHORIZED', DIGEST_MISMATCH: 'DIGEST_MISMATCH'
});

const DIGEST = /^[a-f0-9]{64}$/;
const REVIEWER_ID = /^[a-z0-9][a-z0-9._-]{2,63}$/;
const VERSION = /^[\w.:-]{1,80}$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const keysWithin = (value, keys) => isObject(value) && Object.keys(value).every((key) => keys.includes(key));
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

/** A UTC timestamp `YYYY-MM-DDTHH:MM:SS[.mmm]Z` that names a real instant (no 30 February). */
export function isIsoTimestamp(value) {
    if (typeof value !== 'string' || !ISO.test(value)) return false;
    const ms = Date.parse(value);
    return Number.isFinite(ms) && new Date(ms).toISOString() === (value.length === 20 ? value.replace('Z', '.000Z') : value);
}

/** JSON.parse that also rejects duplicate object keys anywhere (JSON.parse silently keeps the last one). */
export function parseStrictJson(source) {
    if (typeof source !== 'string') throw new TypeError('expected JSON text');
    const value = JSON.parse(source);
    let i = 0;
    const skip = () => { while (i < source.length && ' \t\n\r'.includes(source[i])) i += 1; };
    const readString = () => {
        const start = i; i += 1;
        while (source[i] !== '"') i += source[i] === '\\' ? 2 : 1;
        i += 1;
        return JSON.parse(source.slice(start, i));
    };
    const readValue = () => {
        skip();
        const c = source[i];
        if (c === '{') {
            i += 1; skip();
            const seen = new Set();
            if (source[i] === '}') { i += 1; return; }
            for (;;) {
                skip();
                const key = readString();
                if (seen.has(key)) throw new SyntaxError('duplicate key in JSON object');
                seen.add(key);
                skip(); i += 1; // ':'
                readValue(); skip();
                if (source[i] === ',') { i += 1; continue; }
                i += 1; return; // '}'
            }
        }
        if (c === '[') {
            i += 1; skip();
            if (source[i] === ']') { i += 1; return; }
            for (;;) { readValue(); skip(); if (source[i] === ',') { i += 1; continue; } i += 1; return; }
        }
        if (c === '"') { readString(); return; }
        while (i < source.length && !',]} \t\n\r'.includes(source[i])) i += 1;
    };
    readValue();
    return value;
}

function parseFile(source, missing, malformed) {
    if (source === null || source === undefined) return { reason: missing };
    try { return { value: parseStrictJson(source) }; } catch { return { reason: malformed }; }
}

function readReviewers(source) {
    const parsed = parseFile(source, REASONS.REVIEWERS_MISSING, REASONS.REVIEWERS_MALFORMED);
    if (parsed.reason) return parsed;
    const file = parsed.value;
    if (!keysWithin(file, ['schema', 'policy', 'reviewers']) || file.schema !== AUTHORIZED_REVIEWERS_SCHEMA || !Array.isArray(file.reviewers)) return { reason: REASONS.REVIEWERS_MALFORMED };
    const map = new Map();
    for (const r of file.reviewers) {
        const ok = exactKeys(r, REVIEWER_KEYS) && REVIEWER_ID.test(r.reviewerId) && text(r.displayName, 120) && typeof r.kind === 'string'
            && Array.isArray(r.roles) && r.roles.length > 0 && new Set(r.roles).size === r.roles.length && r.roles.every((role) => REVIEWER_ROLES.includes(role))
            && text(r.addedBy, 80) && isIsoTimestamp(r.addedAt);
        if (!ok) return { reason: REASONS.REVIEWERS_MALFORMED };
        if (map.has(r.reviewerId)) return { reason: REASONS.REVIEWERS_DUPLICATE };
        map.set(r.reviewerId, r);
    }
    return { value: map };
}

function readLedger(source) {
    const parsed = parseFile(source, REASONS.LEDGER_MISSING, REASONS.LEDGER_MALFORMED);
    if (parsed.reason) return parsed;
    const file = parsed.value;
    if (!keysWithin(file, ['schema', 'libraryId', 'policy', 'entries']) || file.schema !== RELEASE_LEDGER_SCHEMA
        || file.libraryId !== STAR_LIBRARY_V2_ID || !Array.isArray(file.entries)) return { reason: REASONS.LEDGER_MALFORMED };
    const map = new Map();
    for (const e of file.entries) {
        const ok = exactKeys(e, ENTRY_KEYS) && STAR_IDS.includes(e.starId) && e.recordId === `${STAR_LIBRARY_V2_ID}.${e.starId}`
            && typeof e.contentDigest === 'string' && typeof e.sourceRevision === 'string' && typeof e.editorialVersion === 'string'
            && exactKeys(e.gates, GATES) && GATES.every((gate) => Array.isArray(e.gates[gate]));
        if (!ok) return { reason: REASONS.LEDGER_MALFORMED };
        if (map.has(e.starId)) return { reason: REASONS.LEDGER_DUPLICATE_ENTRY };
        map.set(e.starId, e);
    }
    return { value: map };
}

function readPacket(source) {
    const parsed = parseFile(source, REASONS.PACKET_MISSING, REASONS.PACKET_MALFORMED);
    if (parsed.reason) return parsed;
    const lib = parsed.value;
    if (!isObject(lib) || lib.schema !== STAR_LIBRARY_V2_SCHEMA || lib.libraryId !== STAR_LIBRARY_V2_ID || !Array.isArray(lib.records)) return { reason: REASONS.PACKET_MALFORMED };
    const ids = lib.records.map((r) => r?.starId);
    if (new Set(ids).size !== ids.length) return { reason: REASONS.PACKET_MALFORMED };
    return { value: new Map(lib.records.map((r) => [r.starId, r])) };
}

/** Reason code for the record itself (identity, digest binding), or null. */
function recordProblem(record) {
    if (!record) return REASONS.RECORD_MISSING;
    if (record.recordId !== `${STAR_LIBRARY_V2_ID}.${record.starId}` || !DIGEST.test(record.contentDigest ?? '') || !DIGEST.test(record.sourceRevision ?? '')
        || !VERSION.test(record.editorialVersion ?? '') || !isObject(record.publicContent)) return REASONS.RECORD_MALFORMED;
    try {
        if (publicContentProblems(record.publicContent).length) return REASONS.RECORD_MALFORMED;
        if (contentDigestOf(record.publicContent) !== record.contentDigest) return REASONS.CONTENT_DIGEST_INVALID;
        if (canonicalJson(buildPublicContent(record)) !== canonicalJson(record.publicContent)) return REASONS.CONTENT_DIGEST_INVALID;
    } catch {
        return REASONS.RECORD_MALFORMED;
    }
    return null;
}

/** Shape reason for one decision, or null. */
function decisionProblem(d) {
    if (!isObject(d)) return REASONS.DECISION_MALFORMED;
    if (!keysWithin(d, DECISION_ALLOWED)) return REASONS.DECISION_UNKNOWN_KEY;
    if (!DECISION_REQUIRED.every((key) => Object.hasOwn(d, key)) || !DECISION_VALUES.includes(d.decision) || typeof d.reviewerId !== 'string'
        || !DIGEST.test(d.reviewedDigest ?? '') || (d.note !== undefined && (typeof d.note !== 'string' || d.note.length > 2000))) return REASONS.DECISION_MALFORMED;
    if (!isIsoTimestamp(d.reviewedAt)) return REASONS.TIMESTAMP_INVALID;
    return null;
}

/** One gate: { passed, reason }. */
export function evaluateGate(gate, decisions, contentDigest, reviewers) {
    const fail = (reason) => ({ passed: false, reason });
    if (!Array.isArray(decisions) || decisions.length === 0) return fail(REASONS.GATE_NO_DECISION);
    for (const d of decisions) { const problem = decisionProblem(d); if (problem) return fail(problem); }
    for (let k = 1; k < decisions.length; k += 1) if (Date.parse(decisions[k].reviewedAt) < Date.parse(decisions[k - 1].reviewedAt)) return fail(REASONS.DECISION_ORDER_INVALID);
    const latest = decisions[decisions.length - 1];
    if (latest.decision !== 'approved') return fail(REASONS.GATE_REJECTED);
    const reviewer = reviewers.get(latest.reviewerId);
    if (!reviewer) return fail(REASONS.REVIEWER_UNKNOWN);
    if (reviewer.kind !== 'human') return fail(REASONS.REVIEWER_NOT_HUMAN);
    if (!reviewer.roles.includes(GATE_ROLES[gate])) return fail(REASONS.REVIEWER_LACKS_ROLE);
    if (Date.parse(latest.reviewedAt) < Date.parse(reviewer.addedAt)) return fail(REASONS.REVIEWER_NOT_YET_AUTHORIZED);
    if (latest.reviewedDigest !== contentDigest) return fail(REASONS.DIGEST_MISMATCH);
    return { passed: true, reason: null };
}

/**
 * @param {{ packet: string|null, ledger: string|null, reviewers: string|null }} texts raw file contents (null = missing)
 * @returns {{ fileReasons: string[], records: Array<{ starId, eligible, reasons, gates, contentDigest }>, eligibleStarIds: string[] }}
 */
export function evaluateStarRelease({ packet = null, ledger = null, reviewers = null } = {}) {
    const lib = readPacket(packet);
    const led = readLedger(ledger);
    const rev = readReviewers(reviewers);
    const fileReasons = [lib.reason, led.reason, rev.reason].filter(Boolean);
    const records = STAR_IDS.map((starId) => {
        if (fileReasons.length) {
            return { starId, eligible: false, contentDigest: null, reasons: [...fileReasons], gates: Object.fromEntries(GATES.map((gate) => [gate, { passed: false, reason: fileReasons[0] }])) };
        }
        const record = lib.value.get(starId);
        const reasons = [];
        const problem = recordProblem(record);
        if (problem) reasons.push(problem);
        const entry = led.value.get(starId);
        if (!entry) reasons.push(REASONS.LEDGER_ENTRY_MISSING);
        else if (!problem && (entry.contentDigest !== record.contentDigest || entry.sourceRevision !== record.sourceRevision || entry.editorialVersion !== record.editorialVersion)) {
            reasons.push(REASONS.LEDGER_ENTRY_STALE);
        }
        const digest = problem ? null : record.contentDigest;
        const gates = Object.fromEntries(GATES.map((gate) => [gate, entry && digest
            ? evaluateGate(gate, entry.gates[gate], digest, rev.value)
            : { passed: false, reason: reasons[0] }]));
        for (const gate of GATES) if (!gates[gate].passed) reasons.push(`${gate}:${gates[gate].reason}`);
        const unique = [...new Set(reasons)];
        return { starId, eligible: unique.length === 0, contentDigest: digest, reasons: unique, gates };
    });
    return { fileReasons, records, eligibleStarIds: records.filter((r) => r.eligible).map((r) => r.starId) };
}
