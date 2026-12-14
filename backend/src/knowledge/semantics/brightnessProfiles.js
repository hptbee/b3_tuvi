// Source-scoped brightness profiles: loader, validator, lookup and a semantic-condition resolver.
// Internal only. Nothing here is read by calculateTuVi, tuviRules.mjs or any public path: the default chart
// brightness output stays the engine convention in starStatus.json. See docs/engineering/semantic-engine/D_BRIGHTNESS.md.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';
import { normalizedFacts } from '../conditional/chartFacts.js';
import { ownData, snapshotData } from './plainSnapshot.js';

export const PROFILE_SCHEMA_VERSION = 'brightness-profile/v1';
export const PROFILE_KINDS = Object.freeze(['ENGINE_CONVENTION', 'SOURCE_TABLE']);
export const CELL_STATUSES = Object.freeze(['DOCUMENTED', 'INFERRED', 'ENGINE_CONVENTION', 'UNRESOLVED']);
export const APPROVAL_STATUSES = Object.freeze(['approved', 'unapproved']);
export const GAP_REASONS = Object.freeze(['UNMARKED_IN_SOURCE', 'OVERLAY_ONLY', 'NOT_LISTED', 'UNCERTAIN_READ', 'MULTI_LABEL']);
export const DEFAULT_PROFILE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'data', 'brightness-profiles');

const FORBIDDEN_WITNESS_CODES = /\b(?:T1|V1|H1)\b/;
// CJK Extension A, unified ideographs, compatibility ideographs, and the supplementary-plane ideograph blocks.
const LONG_HAN_RUN = /[㐀-鿿豈-﫿\u{20000}-\u{2fa1f}]{5,}/u;
const DECISION_REF = /^Q-BR-\d{2}$/;
const SHA256 = /^[0-9a-f]{64}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// Every caller-supplied object (profile, approval, leaf, clause edition) is copied once into bounded plain data before
// any field is read: accessors, Proxies, holes, symbols, class instances and over-limit data never reach the
// validators, so a caller getter or trap can never run (docs/engineering/semantic-engine/I_HARDENING_V2.md).
// A cycle or over-deep subtree in a PROFILE is truncated and flagged (never current), which keeps the long-standing
// "unhashable profile is APPROVAL_STALE, never a throw" behaviour; every other violation fails the copy (PROFILE_INVALID).
export const PROFILE_LIMITS = Object.freeze({ nodes: 20000, depth: 16, keys: 4096, string: 1 << 16, allowUndefined: true, truncate: true });
const SMALL_LIMITS = Object.freeze({ nodes: 4096, depth: 8, keys: 1024, string: 1 << 16, allowUndefined: false });
const TRUNCATED = new WeakSet();
function snapshotProfile(input) {
    const snap = snapshotData(input, PROFILE_LIMITS);
    if (snap.ok && snap.truncated && snap.value !== null && typeof snap.value === 'object') TRUNCATED.add(snap.value);
    return snap;
}
// Dense-array predicate: every index 0..length-1 must be an own data element that satisfies `pred` (holes fail).
const denseEvery = (arr, pred) => {
    for (let i = 0; i < arr.length; i += 1) if (!Object.hasOwn(arr, i) || !pred(arr[i])) return false;
    return true;
};

/** Canonical JSON: object keys sorted recursively, arrays in order. */
export function canonicalJson(value) {
    if (Array.isArray(value)) {
        const len = value.length;
        if (len === 0) return '[]';
        const first = canonicalJson(value[0]);
        let out = '[' + (first === undefined ? '' : first);
        for (let i = 1; i < len; i += 1) {
            const elem = canonicalJson(value[i]);
            out += ',' + (elem === undefined ? '' : elem);
        }
        return out + ']';
    }
    if (isObj(value)) {
        const keys = Object.keys(value);
        const len = keys.length;
        if (len === 0) return '{}';
        let sorted = true;
        for (let i = 1; i < len; i += 1) {
            if (keys[i - 1] > keys[i]) { sorted = false; break; }
        }
        if (!sorted) keys.sort();
        let out = '{' + JSON.stringify(keys[0]) + ':' + canonicalJson(value[keys[0]]);
        for (let i = 1; i < len; i += 1) {
            const k = keys[i];
            out += ',' + JSON.stringify(k) + ':' + canonicalJson(value[k]);
        }
        return out + '}';
    }
    return JSON.stringify(value);
}

const HASHED_KEYS = ['profileId', 'version', 'kind', 'source', 'gradeVocabulary', 'normalisation', 'starIdentity', 'inferences', 'cells'];
/** Hash covers content, not the approval record, so an approval can be recorded without changing the content hash. */
function hashSnapshot(profile) {
    const subset = {};
    for (const k of HASHED_KEYS) if (profile[k] !== undefined) subset[k] = profile[k];
    return createHash('sha256').update(canonicalJson(subset)).digest('hex');
}
export function profileContentSha256(profile) {
    if (!isObj(profile)) throw new TypeError('profile must be an object');
    const snap = snapshotData(profile, { ...PROFILE_LIMITS, truncate: false });
    if (!snap.ok) throw new TypeError('profile must be bounded acyclic plain data');
    return hashSnapshot(snap.value);
}

/** Shape errors of an approval record (also used at lookup time on caller-supplied profiles). */
export function approvalErrors(input) {
    if (!isObj(input)) return ['approval must be an object'];
    const snap = snapshotData(input, SMALL_LIMITS);
    if (!snap.ok) return ['approval must be bounded plain data (no accessors, Proxies, holes, symbols or cycles)'];
    return approvalErrorsOf(snap.value);
}

// Shape errors of an approval that is already a bounded plain-data snapshot.
function approvalErrorsOf(a) {
    const errors = [];
    const err = (m) => errors.push(m);
    if (!isObj(a)) return ['approval must be an object'];
    if (!APPROVAL_STATUSES.includes(a.status)) err('approval.status must be approved or unapproved');
    if (!(a.ref === null || (typeof a.ref === 'string' && a.ref))) err('approval.ref must be a string or null');
    if (!Array.isArray(a.covers) || !denseEvery(a.covers, (c) => typeof c === 'string')) err('approval.covers must be string[]');
    if (!Array.isArray(a.reviewers) || !denseEvery(a.reviewers, (r) => typeof r === 'string' && r)) err('approval.reviewers must be string[]');
    if (a.status === 'approved') {
        // Same shape as CLAIM_SEMANTICS_CONTRACT 4.3: a decision record reference and two independent reviewers,
        // plus the table version and content hash the approval is pinned to (BRIGHTNESS_ADJUDICATION section 9).
        if (!a.ref) err('an approved profile needs approval.ref (an approval with no record does not count)');
        if (typeof a.decisionRef !== 'string' || !DECISION_REF.test(a.decisionRef)) err('approval.decisionRef must look like Q-BR-nn');
        if (!Array.isArray(a.reviewers) || a.reviewers.length < 2 || !denseEvery(a.reviewers, (r) => typeof r === 'string' && r) || new Set(a.reviewers).size !== a.reviewers.length) err('approval.reviewers needs at least 2 distinct reviewers');
        if (!Number.isInteger(a.version) || a.version < 1) err('approval.version must be a positive integer');
        if (typeof a.contentSha256 !== 'string' || !SHA256.test(a.contentSha256)) err('approval.contentSha256 must be a sha256');
    } else if (a.status === 'unapproved') {
        if (a.ref !== null) err('an unapproved profile must have approval.ref null');
        if (a.decisionRef !== null || a.contentSha256 !== null || a.version !== null || (Array.isArray(a.reviewers) && a.reviewers.length) || (Array.isArray(a.covers) && a.covers.length)) err('an unapproved profile carries no decisionRef, reviewers, version, contentSha256 or covers');
    }
    return errors;
}

/** Returns an array of error strings; empty means the profile is structurally valid. */
export function validateBrightnessProfile(input) {
    const errors = [];
    const err = (m) => errors.push(m);
    if (!isObj(input)) return ['profile must be an object'];
    const snap = snapshotProfile(input);
    if (!snap.ok) return ['profile must be bounded plain data (no accessors, Proxies, holes, symbols or over-limit size)'];
    const p = snap.value;
    if (p.schemaVersion !== PROFILE_SCHEMA_VERSION) err(`schemaVersion must be ${PROFILE_SCHEMA_VERSION}`);
    if (typeof p.profileId !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.profileId)) err('profileId must be a lowercase kebab id');
    if (!Number.isInteger(p.version) || p.version < 1) err('version must be a positive integer');
    if (!PROFILE_KINDS.includes(p.kind)) err('kind must be ENGINE_CONVENTION or SOURCE_TABLE');
    const s = p.source;
    if (!isObj(s)) err('source must be an object');
    else {
        if (!(s.sourceId === null || typeof s.sourceId === 'string')) err('source.sourceId must be a string or null');
        if (!(s.editionId === null || typeof s.editionId === 'string')) err('source.editionId must be a string or null');
        if (typeof s.registered !== 'boolean') err('source.registered must be boolean');
        if (s.registered && (!s.sourceId || !s.editionId)) err('a registered source needs sourceId and editionId');
        if (!Array.isArray(s.provenance) || s.provenance.length === 0) err('source.provenance must be a non-empty array');
        else s.provenance.forEach((r, i) => {
            if (!isObj(r) || typeof r.ref !== 'string' || !r.ref) err(`source.provenance[${i}].ref required`);
            else if (r.sha256 !== undefined && !SHA256.test(r.sha256)) err(`source.provenance[${i}].sha256 malformed`);
        });
    }
    const a = p.approval;
    if (!isObj(a)) err('approval must be an object');
    else approvalErrorsOf(a).forEach(err);
    const vocab = p.gradeVocabulary;
    if (!Array.isArray(vocab) || vocab.length === 0 || !vocab.every((g) => typeof g === 'string' && g) || new Set(vocab).size !== vocab.length) err('gradeVocabulary must be a non-empty unique string[]');
    if (!isObj(p.normalisation)) err('normalisation must be an object');
    if (p.starIdentity !== undefined && !isObj(p.starIdentity)) err('starIdentity must be an object');
    const inferenceIds = new Set();
    if (p.inferences !== undefined) {
        if (!Array.isArray(p.inferences)) err('inferences must be an array');
        else p.inferences.forEach((x, i) => {
            if (!isObj(x) || typeof x.id !== 'string' || typeof x.statement !== 'string') err(`inferences[${i}] needs id and statement`);
            else inferenceIds.add(x.id);
        });
    }
    if (!isObj(p.cells) || Object.keys(p.cells).length === 0) err('cells must be a non-empty object');
    else {
        for (const [starId, row] of Object.entries(p.cells)) {
            if (!isObj(row)) { err(`cells.${starId} must be an object`); continue; }
            const keys = Object.keys(row).sort((x, y) => Number(x) - Number(y));
            if (keys.length !== 12 || keys.some((k, i) => k !== String(i + 1))) err(`cells.${starId} must have branches 1..12 exactly`);
            for (const [b, c] of Object.entries(row)) {
                const at = `cells.${starId}.${b}`;
                if (!isObj(c)) { err(`${at} must be an object`); continue; }
                if (!CELL_STATUSES.includes(c.status)) { err(`${at}.status invalid`); continue; }
                if (!(c.grade === null || typeof c.grade === 'string')) err(`${at}.grade must be string or null`);
                if (c.status === 'UNRESOLVED') {
                    if (c.grade !== null) err(`${at} UNRESOLVED must have grade null`);
                    if (!GAP_REASONS.includes(c.reason)) err(`${at} UNRESOLVED needs a reason from the gap list`);
                } else {
                    if (typeof c.grade !== 'string' || !(vocab ?? []).includes(c.grade)) err(`${at}.grade must be a gradeVocabulary member`);
                    const idsOk = Array.isArray(c.inferenceIds) && c.inferenceIds.length > 0 && c.inferenceIds.every((id) => inferenceIds.has(id));
                    if (c.status === 'INFERRED' && !idsOk) err(`${at} INFERRED needs inferenceIds defined in inferences`);
                    if (c.foldedGrade !== undefined) {
                        // A folded cell: grade is the printed label (rawLabel), foldedGrade the folded value; serving the
                        // folded value needs the fold inference approved.
                        if (c.status !== 'DOCUMENTED') err(`${at} foldedGrade is only valid on a DOCUMENTED cell`);
                        if (c.rawLabel !== c.grade) err(`${at} folded cell: grade must equal rawLabel`);
                        if (typeof c.foldedGrade !== 'string' || !(vocab ?? []).includes(c.foldedGrade)) err(`${at}.foldedGrade must be a gradeVocabulary member`);
                        if (!idsOk) err(`${at} folded cell needs inferenceIds defined in inferences`);
                    }
                    if (c.status === 'ENGINE_CONVENTION' && p.kind !== 'ENGINE_CONVENTION') err(`${at} ENGINE_CONVENTION cell only valid in an ENGINE_CONVENTION profile`);
                    if (p.kind === 'ENGINE_CONVENTION' && c.status !== 'ENGINE_CONVENTION') err(`${at} must be ENGINE_CONVENTION in an ENGINE_CONVENTION profile`);
                }
            }
        }
    }
    // A cycle or over-deep subtree was cut during the copy: not acyclic plain JSON data.
    if (snap.truncated) { err('profile must be acyclic plain JSON data'); return errors; }
    let text;
    try { text = JSON.stringify(p); } catch { err('profile must be acyclic plain JSON data'); return errors; }
    if (FORBIDDEN_WITNESS_CODES.test(text)) err('profile must not carry witness codes T1, V1 or H1');
    if (LONG_HAN_RUN.test(text)) err('profile must not carry a Han run longer than 4 characters');
    if (typeof p.contentSha256 !== 'string' || !SHA256.test(p.contentSha256)) err('contentSha256 malformed');
    else if (errors.length === 0 && hashSnapshot(p) !== p.contentSha256) err('contentSha256 does not match content');
    return errors;
}

/** Loads and validates every *.json profile in a directory. Throws on any invalid or duplicate profile. */
export function loadBrightnessProfiles(dir = DEFAULT_PROFILE_DIR) {
    const out = {};
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
        const profile = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
        const errors = validateBrightnessProfile(profile);
        if (errors.length) throw new Error(`invalid brightness profile ${file}: ${errors.join('; ')}`);
        if (Object.hasOwn(out, profile.profileId)) throw new Error(`duplicate brightness profileId ${profile.profileId}`);
        out[profile.profileId] = profile;
    }
    return out;
}

/** Own data properties of a caller query/options object; accessors, Proxies and non-objects read as absent (undefined). */
function readFields(holder, keys) {
    const out = {};
    for (const k of keys) { const d = ownData(holder, k); if (d.data) out[k] = d.value; }
    return out;
}
/** The clause's {sourceId, editionId}: undefined stays undefined (no clause binding); anything unreadable is null (never matches). */
function cleanExpected(expected) {
    if (expected === undefined) return undefined;
    const snap = snapshotData(expected, { nodes: 16, depth: 2, keys: 8, string: 4096 });
    return snap.ok ? snap.value : null;
}

const MAX_PROFILE_LIST = 4096;
const FROZEN_PROFILE_CACHE = new WeakMap();
const MAX_FROZEN_NODES = PROFILE_LIMITS.nodes;
const MAX_FROZEN_DEPTH = PROFILE_LIMITS.depth;
const MAX_FROZEN_KEYS = PROFILE_LIMITS.keys;
const MAX_FROZEN_STR = PROFILE_LIMITS.string;
function deepFreezePlain(v) {
    if (v === null || typeof v !== 'object' || Object.isFrozen(v)) return v;
    if (Array.isArray(v)) {
        for (let i = 0; i < v.length; i += 1) deepFreezePlain(v[i]);
    } else {
        for (const k of Object.keys(v)) deepFreezePlain(v[k]);
    }
    return Object.freeze(v);
}
function isDeeplyFrozenPlain(root) {
    let nodes = 0;
    const seen = new Set();
    const check = (v, depth) => {
        if (v === null || v === undefined || typeof v === 'boolean' || typeof v === 'number') return true;
        if (typeof v === 'string') return v.length <= MAX_FROZEN_STR;
        if (typeof v !== 'object') return false;
        if (types.isProxy(v) || !Object.isFrozen(v)) return false;
        if (depth > MAX_FROZEN_DEPTH || ++nodes > MAX_FROZEN_NODES) return false;
        if (seen.has(v)) return false;
        seen.add(v);
        if (Array.isArray(v)) {
            if (Object.getPrototypeOf(v) !== Array.prototype || v.length > MAX_FROZEN_KEYS) { seen.delete(v); return false; }
            if (Reflect.ownKeys(v).length !== v.length + 1) { seen.delete(v); return false; }
            for (let i = 0; i < v.length; i += 1) {
                const d = Object.getOwnPropertyDescriptor(v, String(i));
                if (!d || !d.enumerable || !Object.hasOwn(d, 'value') || !check(d.value, depth + 1)) { seen.delete(v); return false; }
            }
            seen.delete(v);
            return true;
        }
        const proto = Object.getPrototypeOf(v);
        if (proto !== Object.prototype && proto !== null) { seen.delete(v); return false; }
        const own = Reflect.ownKeys(v);
        if (own.length > MAX_FROZEN_KEYS) { seen.delete(v); return false; }
        for (let i = 0; i < own.length; i += 1) {
            const k = own[i];
            if (typeof k !== 'string') { seen.delete(v); return false; }
            const d = Object.getOwnPropertyDescriptor(v, k);
            if (!d || !d.enumerable || !Object.hasOwn(d, 'value') || !check(d.value, depth + 1)) { seen.delete(v); return false; }
        }
        seen.delete(v);
        return true;
    };
    return check(root, 0);
}

/**
 * Find the named profile and return it as a bounded plain-data snapshot. Containers and entries are read through own
 * data descriptors only (no getter, no Proxy trap, no array iterator). Result kinds: 'none' (no such profile),
 * 'invalid' (found but unreadable: accessor, Proxy, non-plain, holes, over-limit), 'ok' (p = snapshot).
 */
function resolveProfile(profiles, profileId) {
    const none = { kind: 'none', p: null };
    const invalid = { kind: 'invalid', p: null };
    if (typeof profileId !== 'string' || !profiles || typeof profiles !== 'object') return none;
    if (types.isProxy(profiles)) return invalid;
    let raw;
    if (types.isMap(profiles)) raw = Map.prototype.get.call(profiles, profileId);
    else if (Array.isArray(profiles)) {
        if (profiles.length > MAX_PROFILE_LIST) return invalid;
        let unreadable = false;
        for (let i = 0; i < profiles.length; i += 1) {
            const el = ownData(profiles, String(i));
            if (!el.data) { unreadable = true; continue; }
            if (el.value === null || typeof el.value !== 'object') continue;
            if (types.isProxy(el.value)) { unreadable = true; continue; }
            const id = ownData(el.value, 'profileId');
            if (id.found && !id.data) { unreadable = true; continue; }
            if (id.data && id.value === profileId) { raw = el.value; unreadable = false; break; }
        }
        if (raw === undefined) return unreadable ? invalid : none;
    } else {
        const e = ownData(profiles, profileId);
        if (!e.found) return none;
        if (!e.data) return invalid;
        raw = e.value;
    }
    if (raw === undefined || raw === null) return none;
    if (typeof raw === 'object' && !types.isProxy(raw) && Object.isFrozen(raw)) {
        const cached = FROZEN_PROFILE_CACHE.get(raw);
        if (cached) return cached;
        if (isDeeplyFrozenPlain(raw)) {
            const snap = snapshotProfile(raw);
            if (snap.ok && !snap.truncated) {
                deepFreezePlain(snap.value);
                const usable = usableProfile(snap.value);
                const blockers = usable ? Object.freeze(profileBlockers(snap.value)) : null;
                const entry = Object.freeze({ kind: 'ok', p: snap.value, usable, blockers });
                FROZEN_PROFILE_CACHE.set(raw, entry);
                return entry;
            }
        }
    }
    const snap = snapshotProfile(raw);
    return snap.ok ? { kind: 'ok', p: snap.value } : invalid;
}

/**
 * Caller-supplied profiles are not trusted to be loader-validated: a profile without the structure lookup relies on
 * (including the full approval object when approved) is PROFILE_INVALID, never a TypeError and never usable.
 */
function usableProfile(p) {
    return isObj(p) && typeof p.profileId === 'string' && Number.isInteger(p.version) && PROFILE_KINDS.includes(p.kind) &&
        isObj(p.source) && typeof p.source.registered === 'boolean' && isObj(p.cells) &&
        isObj(p.approval) && approvalErrorsOf(p.approval).length === 0;
}
const usableCell = (c) => isObj(c) && CELL_STATUSES.includes(c.status) &&
    (c.status !== 'UNRESOLVED' || typeof c.reason === 'string') &&
    (c.foldedGrade === undefined || (c.status === 'DOCUMENTED' && Array.isArray(c.inferenceIds) && typeof c.rawLabel === 'string')) &&
    (c.status !== 'INFERRED' || Array.isArray(c.inferenceIds));
const BRANCH_TEXT = /^(?:[1-9]|1[0-2])$/;

const meta = (p) => ({ id: p.profileId, version: p.version, kind: p.kind, registered: p.source.registered, approval: { status: p.approval.status, ref: p.approval.ref } });

/** A clause names the profile it is bound to; a profile may be read only by a clause whose source and edition equal its own. */
function clauseMatches(p, expected) {
    if (expected === undefined) return true;
    return isObj(expected) && typeof expected.sourceId === 'string' && expected.sourceId !== '' &&
        typeof expected.editionId === 'string' && expected.editionId !== '' &&
        p.source.sourceId === expected.sourceId && p.source.editionId === expected.editionId;
}

/** Approval pinned to content: the approval must name this exact version and the content hash recomputed from the profile. */
const approvalIsCurrent = (p) => {
    // A caller-supplied profile that cannot be hashed (cyclic or absurdly deep data, cut during the copy) is never current.
    if (TRUNCATED.has(p)) return false;
    try { return p.approval.version === p.version && p.approval.contentSha256 === hashSnapshot(p); } catch { return false; }
};

/** Profile-level blockers, in a fixed order. Empty means the profile may serve cells. */
function profileBlockers(p) {
    const out = [];
    if (p.approval.status !== 'approved') out.push('PROFILE_NOT_APPROVED');
    else if (!approvalIsCurrent(p)) out.push('APPROVAL_STALE');
    if (p.kind === 'SOURCE_TABLE' && !p.source.registered) out.push('EDITION_NOT_REGISTERED');
    return out;
}

/**
 * Look up one star at one branch (1..12 = Tí..Hợi) in ONE named profile. There is never a fallback to another profile.
 * - `expected` ({sourceId, editionId} from the clause): a profile whose source or edition differs is PROFILE_MISMATCH,
 *   with no diagnostics, so a clause bound to one edition can never read another profile.
 * - An unapproved profile never yields a usable answer: UNRESOLVED / PROFILE_NOT_APPROVED, and the cell is returned
 *   only as diagnosticGrade/diagnosticStatus. An approval that does not name this version and content hash is
 *   APPROVAL_STALE. A SOURCE_TABLE whose edition is not registered is EDITION_NOT_REGISTERED.
 * - A folded cell (printed label folded to another grade) is served as its foldedGrade only when the approval covers the
 *   fold inference; otherwise UNRESOLVED / FOLD_NOT_APPROVED with diagnosticRawLabel. `useRawLabel: true` asks for the
 *   printed label itself (no fold applied), the raw-label-only reading.
 * - An INFERRED cell is reported as INFERRED, never as DOCUMENTED.
 */
export function lookupBrightness(query, options) {
    // null is treated like a missing argument (a destructuring default only covers undefined).
    // Query and options are read as own data properties only (no caller getter runs); the profile is a bounded snapshot.
    const { profileId, starId, branch, version, expected: expectedRaw, useRawLabel } = readFields(query, ['profileId', 'starId', 'branch', 'version', 'expected', 'useRawLabel']);
    const expected = cleanExpected(expectedRaw);
    const { profiles } = readFields(options, ['profiles']);
    const found = resolveProfile(profiles, profileId);
    const p = found.p;
    const unknown = (reason) => ({ status: 'UNRESOLVED', grade: null, profile: { id: profileId ?? null, version: null, kind: null, registered: null, approval: null }, reasons: [reason] });
    if (found.kind === 'none') return unknown('PROFILE_NOT_FOUND');
    const usable = Object.hasOwn(found, 'usable') ? found.usable : usableProfile(p);
    if (found.kind === 'invalid' || !usable) return unknown('PROFILE_INVALID');
    return lookupInProfile(p, { starId, branch, version, expected, useRawLabel }, found.blockers ?? null);
}

// Lookup in an already-resolved bounded snapshot.
function lookupInProfile(p, { starId, branch, version, expected, useRawLabel }, cachedBlockers = null) {
    const base = { profile: meta(p) };
    const fail = (reason) => ({ status: 'UNRESOLVED', grade: null, ...base, reasons: [reason] });
    if (version !== undefined && version !== p.version) return fail('PROFILE_VERSION_MISMATCH');
    if (!clauseMatches(p, expected)) return fail('PROFILE_MISMATCH');
    const b = typeof branch === 'string' && BRANCH_TEXT.test(branch) ? Number(branch) : branch;
    if (!Number.isInteger(b) || b < 1 || b > 12) return fail('INVALID_BRANCH');
    const row = typeof starId === 'string' && Object.hasOwn(p.cells, starId) ? p.cells[starId] : null;
    if (!row) return fail('STAR_NOT_IN_PROFILE');
    const cell = isObj(row) && Object.hasOwn(row, String(b)) ? row[String(b)] : undefined;
    if (!usableCell(cell)) return fail('PROFILE_INVALID');
    const blocking = cachedBlockers !== null ? [...cachedBlockers] : profileBlockers(p);
    const folded = cell.foldedGrade !== undefined;
    const diagnose = (out) => {
        if (cell.status !== 'UNRESOLVED') { out.diagnosticGrade = folded ? cell.foldedGrade : cell.grade; out.diagnosticStatus = cell.status; }
        if (folded) out.diagnosticRawLabel = cell.rawLabel;
        return out;
    };
    if (blocking.length) return diagnose({ status: 'UNRESOLVED', grade: null, ...base, reasons: blocking });
    if (cell.status === 'UNRESOLVED') return { status: 'UNRESOLVED', grade: null, ...base, reasons: ['CELL_UNRESOLVED', cell.reason] };
    if (folded) {
        if (useRawLabel === true) return { status: 'DOCUMENTED', grade: cell.rawLabel, ...base, reasons: ['RAW_LABEL'] };
        const covered = new Set(p.approval.covers);
        if (!cell.inferenceIds.every((id) => covered.has(id))) return diagnose({ status: 'UNRESOLVED', grade: null, ...base, reasons: ['FOLD_NOT_APPROVED'] });
        return { status: 'DOCUMENTED', grade: cell.foldedGrade, ...base, reasons: ['FOLD_APPLIED'] };
    }
    return { status: cell.status, grade: cell.grade, ...base, reasons: cell.status === 'INFERRED' ? ['CELL_INFERRED'] : [] };
}

/**
 * Dependency metadata of one cell, for reports: what the named profile records at star x branch, without serving a
 * grade. Returns null when the profile, star, branch or cell is unusable. `status` is the cell class
 * (DOCUMENTED / INFERRED / ENGINE_CONVENTION / UNRESOLVED); `folded` marks a printed label folded to another grade;
 * `inferenceIds` lists what an approval would have to cover; `gapReason` is set on UNRESOLVED cells. Whether the
 * cell may be served at all is lookupBrightness's answer, never this one.
 */
export function describeBrightnessCell(query, options) {
    const { profileId, starId, branch } = readFields(query, ['profileId', 'starId', 'branch']);
    const { profiles } = readFields(options, ['profiles']);
    const found = resolveProfile(profiles, profileId);
    const p = found.p;
    const usable = found.kind === 'ok' && (Object.hasOwn(found, 'usable') ? found.usable : usableProfile(p));
    if (found.kind !== 'ok' || !usable) return null;
    const b = typeof branch === 'string' && BRANCH_TEXT.test(branch) ? Number(branch) : branch;
    if (!Number.isInteger(b) || b < 1 || b > 12) return null;
    const row = typeof starId === 'string' && Object.hasOwn(p.cells, starId) ? p.cells[starId] : null;
    const cell = isObj(row) && Object.hasOwn(row, String(b)) ? row[String(b)] : undefined;
    if (!usableCell(cell)) return null;
    return {
        starId,
        branch: b,
        status: cell.status,
        folded: cell.foldedGrade !== undefined,
        inferenceIds: Array.isArray(cell.inferenceIds) ? [...cell.inferenceIds].sort() : [],
        gapReason: cell.status === 'UNRESOLVED' ? cell.reason : null
    };
}

const LEAF_KEYS = ['op', 'star', 'grades'];
/** Exact keys: op, star, grades, and optionally target. Anything else makes the leaf invalid. */
function validLeaf(leaf) {
    if (!isObj(leaf) || leaf.op !== 'brightness_in') return false;
    const keys = Object.keys(leaf);
    const hasTarget = Object.hasOwn(leaf, 'target');
    if (keys.length !== LEAF_KEYS.length + (hasTarget ? 1 : 0) || !LEAF_KEYS.every((k) => Object.hasOwn(leaf, k))) return false;
    return typeof leaf.star === 'string' && leaf.star !== '' && (!hasTarget || (typeof leaf.target === 'string' && leaf.target !== '')) &&
        Array.isArray(leaf.grades) && leaf.grades.length > 0 && leaf.grades.every((g) => typeof g === 'string' && g !== '');
}

/**
 * Detailed evaluation of a `brightness_in` leaf { op, target?, star, grades[] } against chart facts shaped like
 * conditional/chartFacts.js output: the snapshot must be one that adaptChartFacts produced (the same gate condition.js applies);
 * plain objects shaped like it are INSUFFICIENT_FACTS. `star` is an engine starId;
 * `target`, when present, is a palace functionId and the star must sit in that palace. `expected` is the clause's
 * {sourceId, editionId}; see lookupBrightness.
 * Returns { result: 'MATCH'|'NO_MATCH'|'UNRESOLVED', lookup, reasons[] }.
 */
export function evaluateBrightnessLeaf(profileId, leafInput, facts, options) {
    const unresolved = (reasons, lookup = null) => ({ result: 'UNRESOLVED', lookup, reasons });
    // The leaf keeps its documented field-by-field check (semanticHardening: a plain getter on a leaf yields plain data;
    // leaves reaching here from the condition engine are already copyData snapshots). The options and the clause edition
    // are read as own data properties / bounded plain data only.
    if (!validLeaf(leafInput)) return unresolved(['INVALID_LEAF']);
    const leaf = leafInput;
    const { profiles, expected: expectedRaw } = readFields(options, ['profiles', 'expected']);
    const expected = cleanExpected(expectedRaw);
    const found = resolveProfile(profiles, profileId);
    const p = found.p;
    if (found.kind === 'none') return unresolved(['PROFILE_NOT_FOUND']);
    if (found.kind === 'invalid' || !usableProfile(p)) return unresolved(['PROFILE_INVALID']);
    if (!clauseMatches(p, expected)) return unresolved(['PROFILE_MISMATCH']);
    const blocking = profileBlockers(p);
    if (blocking.length) return unresolved(blocking);
    // Same gate as the semantic condition evaluator: only a snapshot made by adaptChartFacts counts. A plain object that
    // merely looks like one (forged, deserialized, hand-built) is never evidence, so it can never MATCH.
    const chart = isObj(facts) ? normalizedFacts(facts) : null;
    if (!chart) return unresolved(['INSUFFICIENT_FACTS']);
    const palace = chart.palaces.find((pl) => (leaf.target === undefined || pl.functionId === leaf.target) && pl.stars.some((st) => st.starId === leaf.star));
    if (!palace) return { result: 'NO_MATCH', lookup: null, reasons: ['STAR_NOT_IN_TARGET'] };
    const lookup = lookupInProfile(p, { starId: leaf.star, branch: palace.branchId, expected });
    if (lookup.status === 'UNRESOLVED') return unresolved(lookup.reasons, lookup);
    if (lookup.status === 'INFERRED') {
        const covered = new Set(p.approval.covers);
        if (!p.cells[leaf.star][String(palace.branchId)].inferenceIds.every((id) => covered.has(id))) return unresolved(['INFERENCE_NOT_APPROVED'], lookup);
    }
    return { result: leaf.grades.includes(lookup.grade) ? 'MATCH' : 'NO_MATCH', lookup, reasons: [] };
}

/**
 * Resolver for a semantic-condition `brightness_in` leaf, bound to ONE profile: resolver(leaf, facts, {expected}?)
 * returns 'MATCH' | 'NO_MATCH' | 'UNRESOLVED'. `expected` ({sourceId, editionId} of the clause) may be given here or as
 * the third argument; a mismatch is UNRESOLVED (PROFILE_MISMATCH). An unapproved or stale-approved profile (including the
 * engine convention) is always 'UNRESOLVED'; INFERRED cells are 'UNRESOLVED' unless the approval covers their inference
 * ids; folded cells likewise need the fold inference covered.
 */
export function brightnessResolver(profileId, { profiles, expected } = {}) {
    return (leaf, facts, call = {}) => evaluateBrightnessLeaf(profileId, leaf, facts, { profiles, expected: call?.expected ?? expected }).result;
}
