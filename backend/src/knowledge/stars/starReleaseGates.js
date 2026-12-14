/**
 * Star Knowledge release gates (pure: takes file TEXTS, reads nothing, writes nothing), shared by every library profile:
 * Star Knowledge V2 (main stars) and Supporting Star Knowledge V1 (createReleaseEvaluator).
 *
 * A record is eligible for public release only when, for each of the four gates, the LATEST decision in the
 * library's review ledger (docs/knowledge/releases/<libraryId>/review-ledger.json):
 *   - is `approved`;
 *   - was made by a reviewer listed in docs/knowledge/releases/authorized-reviewers.json with `kind: human`,
 *     holding the gate's role (`product_owner` for owner_publication), authorized no later than the decision;
 *   - has `reviewedDigest` equal to the record's current `contentDigest`;
 *   - has a valid ISO-8601 UTC timestamp, not later than the build time, and no unknown keys.
 * Separation of duties: the owner_publication approver differs (reviewerId and githubLogin) from the approvers of
 * the other three gates, so at least two distinct humans approve a release. A reviewer counts only when the entry
 * was added by BOOTSTRAP_OWNER or by an already authorized product_owner listed in the same file.
 * Every other state is WITHHELD with a reason code. Missing, malformed or duplicate-key files, duplicate entries
 * and unknown or non-human reviewers fail closed. There is no cryptographic signing: authenticity rests on the
 * reviewed pull request (CODEOWNERS plus the owner's branch ruleset) and on the base-anchored append-only check
 * scripts/release/check-star-ledger.mjs. Passing tests, AI review or assembly never grant anything; an AI agent never
 * writes a decision. Any text change changes the digest and voids every earlier approval.
 *
 * Library profiles: the same gates, reasons, reviewer file, separation of duties and bootstrap rule serve every star
 * library. createReleaseEvaluator(profile) binds the packet schema, libraryId, star ids and the public-content
 * derivation of one library; evaluateStarRelease and readLedger are the Star Knowledge V2 profile, unchanged.
 * Supporting Star Knowledge V1 (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md) is supportingStarEvaluator.
 */
import { STAR_IDS, STAR_LIBRARY_V2_ID, STAR_LIBRARY_V2_SCHEMA, buildPublicContent, canonicalJson, contentDigestOf, publicContentProblems } from './starContent.js';
import { SUPPORTING_STAR_PROFILE } from './supportingStarContent.js';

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
export const REVIEWER_KEYS = Object.freeze(['reviewerId', 'displayName', 'githubLogin', 'roles', 'kind', 'addedBy', 'addedAt']);
export const ENTRY_KEYS = Object.freeze(['recordId', 'starId', 'contentDigest', 'sourceRevision', 'editorialVersion', 'gates']);
// The repository owner (GitHub login). The only identity that may add a reviewer without being listed itself; every
// other entry must be added (addedBy = githubLogin) by an authorized product_owner of the same file. Changing this
// constant is a code change under CODEOWNERS review.
export const BOOTSTRAP_OWNER = 'hptbee';
const GITHUB_LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;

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
    REVIEWER_NOT_YET_AUTHORIZED: 'REVIEWER_NOT_YET_AUTHORIZED', DIGEST_MISMATCH: 'DIGEST_MISMATCH',
    REVIEWER_NOT_ADDED_BY_OWNER: 'REVIEWER_NOT_ADDED_BY_OWNER', TIMESTAMP_IN_FUTURE: 'TIMESTAMP_IN_FUTURE',
    SEPARATION_OF_DUTIES: 'SEPARATION_OF_DUTIES'
});

const DIGEST = /^[a-f0-9]{64}$/;
const REVIEWER_ID = /^[a-z0-9][a-z0-9._-]{2,63}$/;
// '+' joins a per-record revision to its base version (recordRevisions.js: <base editorialVersion>+<revisionId>).
const VERSION = /^[\w.:+-]{1,160}$/;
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

function scanStrictJson(source, collectArrayKey = null) {
    if (typeof source !== 'string') throw new TypeError('expected JSON text');
    const value = JSON.parse(source);
    const len = source.length;
    const slices = collectArrayKey ? [] : null;
    let i = 0;
    const skip = () => {
        while (i < len) {
            const code = source.charCodeAt(i);
            if (code === 32 || code === 9 || code === 10 || code === 13) i += 1;
            else break;
        }
    };
    const scanString = () => {
        let pos = i + 1;
        for (;;) {
            const q = source.indexOf('"', pos);
            if (q === -1) { i = len; return; }
            let bs = 0;
            let k = q - 1;
            while (k >= pos && source.charCodeAt(k) === 92) { bs += 1; k -= 1; }
            if ((bs & 1) === 0) { i = q + 1; return; }
            pos = q + 1;
        }
    };
    const readKeyString = () => {
        const start = i;
        const q = source.indexOf('"', start + 1);
        if (q !== -1 && source.charCodeAt(q - 1) !== 92) {
            const raw = source.slice(start + 1, q);
            if (raw.indexOf('\\') === -1) {
                i = q + 1;
                return raw;
            }
        }
        scanString();
        return JSON.parse(source.slice(start, i));
    };
    const readValue = (depth) => {
        skip();
        const code = source.charCodeAt(i);
        if (code === 123) { // '{'
            i += 1; skip();
            if (source.charCodeAt(i) === 125) { i += 1; return; } // '}'
            const seen = new Set();
            for (;;) {
                skip();
                const key = readKeyString();
                if (seen.has(key)) throw new SyntaxError('duplicate key in JSON object');
                seen.add(key);
                skip(); i += 1; // ':'
                if (depth === 0 && collectArrayKey !== null && key === collectArrayKey) {
                    skip();
                    if (source.charCodeAt(i) === 91) {
                        i += 1; skip();
                        if (source.charCodeAt(i) === 93) { i += 1; }
                        else {
                            for (;;) {
                                skip();
                                const elemStart = i;
                                readValue(depth + 1);
                                slices.push(source.slice(elemStart, i));
                                skip();
                                if (source.charCodeAt(i) === 44) { i += 1; continue; } // ','
                                i += 1; break; // ']'
                            }
                        }
                    } else {
                        readValue(depth + 1);
                    }
                } else {
                    readValue(depth + 1);
                }
                skip();
                if (source.charCodeAt(i) === 44) { i += 1; continue; } // ','
                i += 1; return; // '}'
            }
        }
        if (code === 91) { // '['
            i += 1; skip();
            if (source.charCodeAt(i) === 93) { i += 1; return; } // ']'
            for (;;) {
                readValue(depth + 1); skip();
                if (source.charCodeAt(i) === 44) { i += 1; continue; } // ','
                i += 1; return; // ']'
            }
        }
        if (code === 34) { scanString(); return; } // '"'
        while (i < len) {
            const c = source.charCodeAt(i);
            if (c === 44 || c === 93 || c === 125 || c === 32 || c === 9 || c === 10 || c === 13) break;
            i += 1;
        }
    };
    readValue(0);
    return { value, slices };
}

/** JSON.parse that also rejects duplicate object keys anywhere (JSON.parse silently keeps the last one). */
export function parseStrictJson(source) {
    return scanStrictJson(source).value;
}

/** Strict JSON parse that also captures raw element substrings for one top-level array property. */
export function parseStrictJsonWithArraySlices(source, arrayKey) {
    return scanStrictJson(source, arrayKey);
}

/**
 * Split a top-level JSON object around a single array property `arrayKey` using string-aware bracket balance tracking.
 * Returns { wrapper, spans } where wrapper replaces `[...]` with `[]` (preserving all outer keys/tokens for strict parsing)
 * and spans is a flat [start0, end0, ...] array of element byte/char ranges; returns null if structure is non-standard.
 */
export function splitStrictJsonTopLevelArray(source, arrayKey) {
    if (typeof source !== 'string') throw new TypeError('expected JSON text');
    if (typeof arrayKey !== 'string' || !arrayKey) return null;
    const len = source.length;
    const skipWs = (p) => {
        while (p < len) {
            const c = source.charCodeAt(p);
            if (c === 32 || c === 9 || c === 10 || c === 13) p += 1;
            else break;
        }
        return p;
    };
    const scanStringEnd = (p) => {
        let pos = p + 1;
        for (;;) {
            const q = source.indexOf('"', pos);
            if (q === -1) return -1;
            let bs = 0;
            let k = q - 1;
            while (k >= pos && source.charCodeAt(k) === 92) { bs += 1; k -= 1; }
            if ((bs & 1) === 0) return q + 1;
            pos = q + 1;
        }
    };
    const readKey = (p) => {
        if (source.charCodeAt(p) !== 34) return null;
        const q = source.indexOf('"', p + 1);
        if (q !== -1 && source.charCodeAt(q - 1) !== 92) {
            const raw = source.slice(p + 1, q);
            if (raw.indexOf('\\') === -1) return { key: raw, next: q + 1 };
        }
        const end = scanStringEnd(p);
        if (end === -1) return null;
        try { return { key: JSON.parse(source.slice(p, end)), next: end }; } catch { return null; }
    };
    const scanElementEnd = (p) => {
        if (p >= len) return -1;
        const first = source.charCodeAt(p);
        if (first === 34) return scanStringEnd(p);
        if (first === 123 || first === 91) {
            const stack = [first === 123 ? 125 : 93];
            let j = p + 1;
            while (j < len) {
                const c = source.charCodeAt(j);
                if (c === 34) {
                    j = scanStringEnd(j);
                    if (j === -1) return -1;
                } else if (c === 123) {
                    stack.push(125);
                    j += 1;
                } else if (c === 91) {
                    stack.push(93);
                    j += 1;
                } else if (c === 125 || c === 93) {
                    if (stack.pop() !== c) return -1;
                    j += 1;
                    if (stack.length === 0) return j;
                } else {
                    j += 1;
                }
            }
            return -1;
        }
        let j = p;
        while (j < len) {
            const c = source.charCodeAt(j);
            if (c === 44 || c === 93 || c === 125 || c === 32 || c === 9 || c === 10 || c === 13) break;
            j += 1;
        }
        return j > p ? j : -1;
    };
    let i = skipWs(0);
    if (i >= len || source.charCodeAt(i) !== 123) return null;
    i = skipWs(i + 1);
    if (i >= len || source.charCodeAt(i) === 125) return null;
    for (;;) {
        const kd = readKey(i);
        if (!kd) return null;
        i = skipWs(kd.next);
        if (i >= len || source.charCodeAt(i) !== 58) return null;
        i = skipWs(i + 1);
        if (kd.key === arrayKey && i < len && source.charCodeAt(i) === 91) {
            const arrStart = i;
            let pos = skipWs(arrStart + 1);
            const spans = [];
            if (pos < len && source.charCodeAt(pos) === 93) {
                const arrEnd = pos + 1;
                return { wrapper: `${source.slice(0, arrStart)}[]${source.slice(arrEnd)}`, spans };
            }
            for (;;) {
                if (pos >= len || source.charCodeAt(pos) === 93 || source.charCodeAt(pos) === 44) return null;
                const elemEnd = scanElementEnd(pos);
                if (elemEnd <= pos) return null;
                spans.push(pos, elemEnd);
                pos = skipWs(elemEnd);
                if (pos < len && source.charCodeAt(pos) === 44) {
                    pos = skipWs(pos + 1);
                    continue;
                }
                if (pos < len && source.charCodeAt(pos) === 93) {
                    const arrEnd = pos + 1;
                    return { wrapper: `${source.slice(0, arrStart)}[]${source.slice(arrEnd)}`, spans };
                }
                return null;
            }
        }
        const valEnd = scanElementEnd(i);
        if (valEnd <= i) return null;
        i = skipWs(valEnd);
        if (i < len && source.charCodeAt(i) === 44) {
            i = skipWs(i + 1);
            continue;
        }
        return null;
    }
}

function parseFile(source, missing, malformed) {
    if (source === null || source === undefined) return { reason: missing };
    try { return { value: parseStrictJson(source) }; } catch { return { reason: malformed }; }
}

/**
 * Reviewers keyed by reviewerId. Each value carries `authorized`: false when the entry was not added by
 * BOOTSTRAP_OWNER or by an authorized product_owner of the same file (addedBy = that owner's githubLogin, owner added
 * no later than this entry), or when it is dated after `now`. Self-addition counts only for BOOTSTRAP_OWNER.
 * Exported for release policy V2 (aiReleasePolicy.js), which reuses this file and chain for product-owner records.
 */
export function readReviewers(source, now) {
    const parsed = parseFile(source, REASONS.REVIEWERS_MISSING, REASONS.REVIEWERS_MALFORMED);
    if (parsed.reason) return parsed;
    const file = parsed.value;
    if (!keysWithin(file, ['schema', 'policy', 'reviewers']) || file.schema !== AUTHORIZED_REVIEWERS_SCHEMA || !Array.isArray(file.reviewers)) return { reason: REASONS.REVIEWERS_MALFORMED };
    const map = new Map();
    const logins = new Set();
    for (const r of file.reviewers) {
        const ok = exactKeys(r, REVIEWER_KEYS) && typeof r.reviewerId === 'string' && REVIEWER_ID.test(r.reviewerId) && text(r.displayName, 120)
            && typeof r.githubLogin === 'string' && GITHUB_LOGIN.test(r.githubLogin) && typeof r.kind === 'string'
            && Array.isArray(r.roles) && r.roles.length > 0 && new Set(r.roles).size === r.roles.length && r.roles.every((role) => REVIEWER_ROLES.includes(role))
            && typeof r.addedBy === 'string' && GITHUB_LOGIN.test(r.addedBy) && isIsoTimestamp(r.addedAt);
        if (!ok) return { reason: REASONS.REVIEWERS_MALFORMED };
        const login = r.githubLogin.toLowerCase();
        if (map.has(r.reviewerId) || logins.has(login)) return { reason: REASONS.REVIEWERS_DUPLICATE };
        map.set(r.reviewerId, { ...r, authorized: false, futureDated: now !== undefined && Date.parse(r.addedAt) > now });
        logins.add(login);
    }
    // Authorization chain to a fixpoint: bootstrap owner first, then entries added by an authorized product owner.
    const owners = () => [...map.values()].filter((r) => r.authorized && r.kind === 'human' && r.roles.includes('product_owner'));
    for (let changed = true; changed;) {
        changed = false;
        for (const r of map.values()) {
            if (r.authorized || r.futureDated) continue;
            const byBootstrap = r.addedBy.toLowerCase() === BOOTSTRAP_OWNER.toLowerCase();
            const byOwner = owners().some((o) => o.githubLogin.toLowerCase() === r.addedBy.toLowerCase() && o.reviewerId !== r.reviewerId
                && Date.parse(o.addedAt) <= Date.parse(r.addedAt));
            if (byBootstrap || byOwner) { r.authorized = true; changed = true; }
        }
    }
    return { value: map };
}

const isDigest = (value) => typeof value === 'string' && DIGEST.test(value);

/** Shape reason for one decision, or null. */
function decisionProblem(d, now) {
    if (!isObject(d)) return REASONS.DECISION_MALFORMED;
    if (!keysWithin(d, DECISION_ALLOWED)) return REASONS.DECISION_UNKNOWN_KEY;
    if (!DECISION_REQUIRED.every((key) => Object.hasOwn(d, key)) || !DECISION_VALUES.includes(d.decision) || typeof d.reviewerId !== 'string'
        || !isDigest(d.reviewedDigest) || (d.note !== undefined && (typeof d.note !== 'string' || d.note.length > 2000))) return REASONS.DECISION_MALFORMED;
    if (!isIsoTimestamp(d.reviewedAt)) return REASONS.TIMESTAMP_INVALID;
    if (now !== undefined && Date.parse(d.reviewedAt) > now) return REASONS.TIMESTAMP_IN_FUTURE;
    return null;
}

/**
 * One gate: { passed, reason, reviewer }. Decisions must be in strictly increasing time order (a tie is invalid, so
 * an approval and a rejection can never share an instant). `now` (ms) rejects decisions dated after the build time.
 */
export function evaluateGate(gate, decisions, contentDigest, reviewers, { now } = {}) {
    const fail = (reason) => ({ passed: false, reason, reviewer: null });
    if (!Array.isArray(decisions) || decisions.length === 0) return fail(REASONS.GATE_NO_DECISION);
    for (const d of decisions) { const problem = decisionProblem(d, now); if (problem) return fail(problem); }
    for (let k = 1; k < decisions.length; k += 1) if (Date.parse(decisions[k].reviewedAt) <= Date.parse(decisions[k - 1].reviewedAt)) return fail(REASONS.DECISION_ORDER_INVALID);
    const latest = decisions[decisions.length - 1];
    if (latest.decision !== 'approved') return fail(REASONS.GATE_REJECTED);
    const reviewer = reviewers.get(latest.reviewerId);
    if (!reviewer) return fail(REASONS.REVIEWER_UNKNOWN);
    if (reviewer.kind !== 'human') return fail(REASONS.REVIEWER_NOT_HUMAN);
    if (reviewer.futureDated) return fail(REASONS.TIMESTAMP_IN_FUTURE);
    if (reviewer.authorized === false) return fail(REASONS.REVIEWER_NOT_ADDED_BY_OWNER);
    if (!reviewer.roles.includes(GATE_ROLES[gate])) return fail(REASONS.REVIEWER_LACKS_ROLE);
    if (Date.parse(latest.reviewedAt) < Date.parse(reviewer.addedAt)) return fail(REASONS.REVIEWER_NOT_YET_AUTHORIZED);
    if (latest.reviewedDigest !== contentDigest) return fail(REASONS.DIGEST_MISMATCH);
    return { passed: true, reason: null, reviewer };
}

/**
 * Release evaluator for one star library. `profile` = { libraryId, packetSchema, starIds, buildPublicContent,
 * publicContentProblems }: the packet must carry that schema and libraryId, records are `${libraryId}.${starId}`,
 * ledger entries are limited to `starIds` (evaluated in that order), and a record's publicContent must pass
 * `publicContentProblems`, equal `buildPublicContent(record)` and hash to its contentDigest. Everything else (reviewer
 * file, gates, reasons, separation of duties, bootstrap rule, timestamps) is shared by every library.
 * @returns {{ libraryId: string, starIds: readonly string[], readLedger: Function, evaluate: Function }}
 */
const RECORD_KEY = /^([a-z_][a-z0-9_]{0,31})\.([a-z_][a-z0-9_]{0,31})$/;
/** A secondary-record declaration is absent, or maps distinct `<starId>.<scope>` keys to that starId of the library. */
function secondaryRecordsOk(value, starIds) {
    if (value === undefined) return true;
    // At most one secondary record per star (the served-record rule assumes a primary and one secondary).
    return isObject(value) && new Set(Object.values(value)).size === Object.keys(value).length && Object.entries(value).every(([key, starId]) => {
        const m = RECORD_KEY.exec(key);
        return m !== null && m[1] === starId && Array.isArray(starIds) && starIds.includes(starId);
    });
}

export function createReleaseEvaluator(profile) {
    const ok = isObject(profile) && typeof profile.libraryId === 'string' && VERSION.test(profile.libraryId) && typeof profile.packetSchema === 'string'
        && Array.isArray(profile.starIds) && profile.starIds.length > 0 && profile.starIds.every((id) => typeof id === 'string' && /^[a-z_][a-z0-9_]{0,31}$/.test(id))
        && new Set(profile.starIds).size === profile.starIds.length
        && typeof profile.buildPublicContent === 'function' && typeof profile.publicContentProblems === 'function'
        && secondaryRecordsOk(profile.secondaryRecords, profile.starIds);
    if (!ok) throw new TypeError('createReleaseEvaluator: invalid library profile');
    const { libraryId, packetSchema, buildPublicContent: build, publicContentProblems: problems } = profile;
    const starIds = Object.freeze([...profile.starIds]);
    // Secondary records (OD-SUP-TQ-01): a code-declared record key `<starId>.<scope>` gives one star a second, separately
    // reviewed record `${libraryId}.<starId>.<scope>`. Without a declaration every record is keyed by its starId as before.
    const secondary = Object.freeze({ ...(profile.secondaryRecords ?? {}) });
    const recordKeys = Object.freeze([...starIds, ...Object.keys(secondary)]);
    const starIdOf = (key) => (Object.hasOwn(secondary, key) ? secondary[key] : starIds.includes(key) ? key : null);
    /** The evaluation key of a packet record: its declared secondary key, else its starId. */
    const recordKeyOf = (record) => {
        const key = typeof record?.recordId === 'string' && record.recordId.startsWith(`${libraryId}.`) ? record.recordId.slice(libraryId.length + 1) : null;
        return key !== null && Object.hasOwn(secondary, key) && secondary[key] === record.starId ? key : record?.starId;
    };

    /** Ledger entries keyed by starId, or { reason }. Used by buildStarRelease --sync-ledger, which refuses on any reason. */
    function readLedger(source) {
        const parsed = parseFile(source, REASONS.LEDGER_MISSING, REASONS.LEDGER_MALFORMED);
        if (parsed.reason) return parsed;
        const file = parsed.value;
        if (!keysWithin(file, ['schema', 'libraryId', 'policy', 'entries']) || file.schema !== RELEASE_LEDGER_SCHEMA
            || file.libraryId !== libraryId || !Array.isArray(file.entries)) return { reason: REASONS.LEDGER_MALFORMED };
        const map = new Map();
        for (const e of file.entries) {
            const valid = exactKeys(e, ENTRY_KEYS) && starIds.includes(e.starId) && e.recordId === `${libraryId}.${e.starId}`
                && typeof e.contentDigest === 'string' && typeof e.sourceRevision === 'string' && typeof e.editorialVersion === 'string'
                && exactKeys(e.gates, GATES) && GATES.every((gate) => Array.isArray(e.gates[gate]));
            if (!valid) return { reason: REASONS.LEDGER_MALFORMED };
            if (map.has(e.starId)) return { reason: REASONS.LEDGER_DUPLICATE_ENTRY, starId: e.starId };
            map.set(e.starId, e);
        }
        return { value: map };
    }

    function readPacket(source) {
        const parsed = parseFile(source, REASONS.PACKET_MISSING, REASONS.PACKET_MALFORMED);
        if (parsed.reason) return parsed;
        const lib = parsed.value;
        if (!isObject(lib) || lib.schema !== packetSchema || lib.libraryId !== libraryId || !Array.isArray(lib.records)) return { reason: REASONS.PACKET_MALFORMED };
        const ids = lib.records.map((r) => recordKeyOf(r));
        if (new Set(ids).size !== ids.length) return { reason: REASONS.PACKET_MALFORMED };
        return { value: new Map(lib.records.map((r) => [recordKeyOf(r), r])) };
    }

    /** Reason code for the record itself (identity, digest binding), or null. */
    function recordProblem(record) {
        if (!record) return REASONS.RECORD_MISSING;
        if (record.recordId !== `${libraryId}.${recordKeyOf(record)}` || !isDigest(record.contentDigest) || !isDigest(record.sourceRevision)
            || typeof record.editorialVersion !== 'string' || !VERSION.test(record.editorialVersion) || !isObject(record.publicContent)) return REASONS.RECORD_MALFORMED;
        try {
            if (problems(record.publicContent).length) return REASONS.RECORD_MALFORMED;
            if (contentDigestOf(record.publicContent) !== record.contentDigest) return REASONS.CONTENT_DIGEST_INVALID;
            if (canonicalJson(build(record)) !== canonicalJson(record.publicContent)) return REASONS.CONTENT_DIGEST_INVALID;
        } catch {
            return REASONS.RECORD_MALFORMED;
        }
        return null;
    }

    /**
     * @param {{ packet: string|null, ledger: string|null, reviewers: string|null, now?: number }} texts raw file contents
     *   (null = missing); `now` (epoch ms, the build time) rejects reviewers and decisions dated later.
     * @returns {{ fileReasons: string[], records: Array<{ starId, eligible, reasons, gates, contentDigest }>, eligibleStarIds: string[] }}
     */
    function evaluate({ packet = null, ledger = null, reviewers = null, now } = {}) {
        const lib = readPacket(packet);
        const led = readLedger(ledger);
        const rev = readReviewers(reviewers, now);
        const fileReasons = [lib.reason, led.reason, rev.reason].filter(Boolean);
        const records = starIds.map((starId) => {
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
            const results = Object.fromEntries(GATES.map((gate) => [gate, entry && digest
                ? evaluateGate(gate, entry.gates[gate], digest, rev.value, { now })
                : { passed: false, reason: reasons[0], reviewer: null }]));
            for (const gate of GATES) if (!results[gate].passed) reasons.push(`${gate}:${results[gate].reason}`);
            // Separation of duties: the publishing owner is not one of the people who approved the content.
            if (GATES.every((gate) => results[gate].passed)) {
                const owner = results.owner_publication.reviewer;
                const others = GATES.filter((gate) => gate !== 'owner_publication').map((gate) => results[gate].reviewer);
                if (others.some((r) => r.reviewerId === owner.reviewerId || r.githubLogin.toLowerCase() === owner.githubLogin.toLowerCase())) reasons.push(REASONS.SEPARATION_OF_DUTIES);
            }
            const gates = Object.fromEntries(GATES.map((gate) => [gate, { passed: results[gate].passed, reason: results[gate].reason }]));
            const unique = [...new Set(reasons)];
            return { starId, eligible: unique.length === 0, contentDigest: digest, reasons: unique, gates };
        });
        return { fileReasons, records, eligibleStarIds: records.filter((r) => r.eligible).map((r) => r.starId) };
    }

    // readPacket and recordProblem are shared with release policy V2 (aiReleasePolicy.js): the same packet reading and
    // the same digest re-derivation decide record integrity under both policies.
    return Object.freeze({ libraryId, starIds, recordKeys, starIdOf, recordKeyOf, readLedger, evaluate, readPacket, recordProblem });
}

/** Star Knowledge V2 profile (the default library). */
export const STAR_LIBRARY_V2_PROFILE = Object.freeze({
    libraryId: STAR_LIBRARY_V2_ID, packetSchema: STAR_LIBRARY_V2_SCHEMA, starIds: STAR_IDS, buildPublicContent, publicContentProblems
});
export const starLibraryV2Evaluator = createReleaseEvaluator(STAR_LIBRARY_V2_PROFILE);
// Supporting Star Knowledge V1: same gates, reviewers file and rules; its own packet, ledger and content shape.
export const supportingStarEvaluator = createReleaseEvaluator(SUPPORTING_STAR_PROFILE);

/** Star Knowledge V2 ledger entries keyed by starId, or { reason } (buildStarRelease --sync-ledger refuses on any reason). */
export function readLedger(source) {
    return starLibraryV2Evaluator.readLedger(source);
}

/**
 * Star Knowledge V2 evaluation (unchanged behaviour; the V2 profile of createReleaseEvaluator).
 * @param {{ packet: string|null, ledger: string|null, reviewers: string|null, now?: number }} texts raw file contents
 *   (null = missing); `now` (epoch ms, the build time) rejects reviewers and decisions dated later.
 * @returns {{ fileReasons: string[], records: Array<{ starId, eligible, reasons, gates, contentDigest }>, eligibleStarIds: string[] }}
 */
export function evaluateStarRelease(texts = {}) {
    return starLibraryV2Evaluator.evaluate(texts);
}

