// Source-scoped brightness profiles: loader, validator, lookup and a semantic-condition resolver.
// Internal only. Nothing here is read by calculateTuVi, tuviRules.mjs or any public path: the default chart
// brightness output stays the engine convention in starStatus.json. See docs/engineering/semantic-engine/D_BRIGHTNESS.md.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROFILE_SCHEMA_VERSION = 'brightness-profile/v1';
export const PROFILE_KINDS = Object.freeze(['ENGINE_CONVENTION', 'SOURCE_TABLE']);
export const CELL_STATUSES = Object.freeze(['DOCUMENTED', 'INFERRED', 'ENGINE_CONVENTION', 'UNRESOLVED']);
export const APPROVAL_STATUSES = Object.freeze(['approved', 'unapproved']);
export const GAP_REASONS = Object.freeze(['UNMARKED_IN_SOURCE', 'OVERLAY_ONLY', 'NOT_LISTED', 'UNCERTAIN_READ', 'MULTI_LABEL']);
export const DEFAULT_PROFILE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'data', 'brightness-profiles');

const FORBIDDEN_WITNESS_CODES = /\b(?:T1|V1|H1)\b/;
const LONG_HAN_RUN = /[㐀-鿿]{5,}/;
const SHA256 = /^[0-9a-f]{64}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Canonical JSON: object keys sorted recursively, arrays in order. */
export function canonicalJson(value) {
    if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
    if (isObj(value)) return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
    return JSON.stringify(value);
}

const HASHED_KEYS = ['profileId', 'version', 'kind', 'source', 'gradeVocabulary', 'normalisation', 'starIdentity', 'inferences', 'cells'];
/** Hash covers content, not the approval record, so an approval can be recorded without changing the content hash. */
export function profileContentSha256(profile) {
    const subset = {};
    for (const k of HASHED_KEYS) if (profile[k] !== undefined) subset[k] = profile[k];
    return createHash('sha256').update(canonicalJson(subset)).digest('hex');
}

/** Returns an array of error strings; empty means the profile is structurally valid. */
export function validateBrightnessProfile(p) {
    const errors = [];
    const err = (m) => errors.push(m);
    if (!isObj(p)) return ['profile must be an object'];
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
    else {
        if (!APPROVAL_STATUSES.includes(a.status)) err('approval.status must be approved or unapproved');
        if (!(a.ref === null || (typeof a.ref === 'string' && a.ref))) err('approval.ref must be a string or null');
        if (a.status === 'approved' && !a.ref) err('an approved profile needs approval.ref (an approval with no record does not count)');
        if (a.status === 'unapproved' && a.ref !== null) err('an unapproved profile must have approval.ref null');
        if (a.covers !== undefined && !(Array.isArray(a.covers) && a.covers.every((c) => typeof c === 'string'))) err('approval.covers must be string[]');
    }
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
                    if (c.status === 'INFERRED' && !(Array.isArray(c.inferenceIds) && c.inferenceIds.length && c.inferenceIds.every((id) => inferenceIds.has(id)))) err(`${at} INFERRED needs inferenceIds defined in inferences`);
                    if (c.status === 'ENGINE_CONVENTION' && p.kind !== 'ENGINE_CONVENTION') err(`${at} ENGINE_CONVENTION cell only valid in an ENGINE_CONVENTION profile`);
                    if (p.kind === 'ENGINE_CONVENTION' && c.status !== 'ENGINE_CONVENTION') err(`${at} must be ENGINE_CONVENTION in an ENGINE_CONVENTION profile`);
                }
            }
        }
    }
    const text = JSON.stringify(p);
    if (FORBIDDEN_WITNESS_CODES.test(text)) err('profile must not carry witness codes T1, V1 or H1');
    if (LONG_HAN_RUN.test(text)) err('profile must not carry a Han run longer than 4 characters');
    if (typeof p.contentSha256 !== 'string' || !SHA256.test(p.contentSha256)) err('contentSha256 malformed');
    else if (errors.length === 0 && profileContentSha256(p) !== p.contentSha256) err('contentSha256 does not match content');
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

function profileOf(profiles, profileId) {
    if (typeof profileId !== 'string' || !profiles) return null;
    if (profiles instanceof Map) return profiles.get(profileId) ?? null;
    if (Array.isArray(profiles)) return profiles.find((p) => p?.profileId === profileId) ?? null;
    return Object.hasOwn(profiles, profileId) ? profiles[profileId] : null;
}

const meta = (p) => ({ id: p.profileId, version: p.version, kind: p.kind, registered: p.source.registered, approval: { status: p.approval.status, ref: p.approval.ref } });

/**
 * Look up one star at one branch (1..12 = Tí..Hợi) in ONE named profile. There is never a fallback to another profile.
 * An unapproved profile never yields a usable answer: status is UNRESOLVED with PROFILE_NOT_APPROVED, and the cell is
 * returned only as diagnosticGrade/diagnosticStatus. A SOURCE_TABLE whose edition is not registered is also UNRESOLVED
 * (EDITION_NOT_REGISTERED). An INFERRED cell is reported as INFERRED, never as DOCUMENTED.
 */
export function lookupBrightness({ profileId, starId, branch, version } = {}, { profiles } = {}) {
    const p = profileOf(profiles, profileId);
    if (!p) return { status: 'UNRESOLVED', grade: null, profile: { id: profileId ?? null, version: null, kind: null, registered: null, approval: null }, reasons: ['PROFILE_NOT_FOUND'] };
    const base = { profile: meta(p) };
    const fail = (reason) => ({ status: 'UNRESOLVED', grade: null, ...base, reasons: [reason] });
    if (version !== undefined && version !== p.version) return fail('PROFILE_VERSION_MISMATCH');
    const b = typeof branch === 'string' && /^\d+$/.test(branch) ? Number(branch) : branch;
    if (!Number.isInteger(b) || b < 1 || b > 12) return fail('INVALID_BRANCH');
    const row = typeof starId === 'string' && Object.hasOwn(p.cells, starId) ? p.cells[starId] : null;
    if (!row) return fail('STAR_NOT_IN_PROFILE');
    const cell = row[String(b)];
    const blocking = [];
    if (p.approval.status !== 'approved') blocking.push('PROFILE_NOT_APPROVED');
    if (p.kind === 'SOURCE_TABLE' && !p.source.registered) blocking.push('EDITION_NOT_REGISTERED');
    const cellReasons = cell.status === 'UNRESOLVED' ? ['CELL_UNRESOLVED', cell.reason] : [];
    if (blocking.length || cell.status === 'UNRESOLVED') {
        const out = { status: 'UNRESOLVED', grade: null, ...base, reasons: [...blocking, ...cellReasons] };
        if (cell.status !== 'UNRESOLVED') { out.diagnosticGrade = cell.grade; out.diagnosticStatus = cell.status; }
        return out;
    }
    return { status: cell.status, grade: cell.grade, ...base, reasons: cell.status === 'INFERRED' ? ['CELL_INFERRED'] : [] };
}

/**
 * Detailed evaluation of a `brightness_in` leaf { op, target?, star, grades[] } against chart facts shaped like
 * conditional/chartFacts.js output ({ ok, palaces:[{ functionId, branchId, starIds }] }). `star` is an engine starId;
 * `target`, when present, is a palace functionId and the star must sit in that palace.
 * Returns { result: 'MATCH'|'NO_MATCH'|'UNRESOLVED', lookup, reasons[] }.
 */
export function evaluateBrightnessLeaf(profileId, leaf, facts, { profiles } = {}) {
    const unresolved = (reasons, lookup = null) => ({ result: 'UNRESOLVED', lookup, reasons });
    if (!isObj(leaf) || leaf.op !== 'brightness_in' || typeof leaf.star !== 'string' || !leaf.star ||
        !Array.isArray(leaf.grades) || leaf.grades.length === 0 || !leaf.grades.every((g) => typeof g === 'string') ||
        (leaf.target !== undefined && typeof leaf.target !== 'string')) return unresolved(['INVALID_LEAF']);
    const p = profileOf(profiles, profileId);
    if (!p) return unresolved(['PROFILE_NOT_FOUND']);
    if (p.approval.status !== 'approved') return unresolved(['PROFILE_NOT_APPROVED']);
    if (!isObj(facts) || facts.ok !== true || !Array.isArray(facts.palaces)) return unresolved(['INSUFFICIENT_FACTS']);
    const palace = facts.palaces.find((pl) => (leaf.target === undefined || pl.functionId === leaf.target) && Array.isArray(pl.starIds) && pl.starIds.includes(leaf.star));
    if (!palace) return { result: 'NO_MATCH', lookup: null, reasons: ['STAR_NOT_IN_TARGET'] };
    const lookup = lookupBrightness({ profileId, starId: leaf.star, branch: palace.branchId }, { profiles });
    if (lookup.status === 'UNRESOLVED') return unresolved(lookup.reasons, lookup);
    if (lookup.status === 'INFERRED') {
        const covered = new Set(p.approval.covers ?? []);
        if (!p.cells[leaf.star][String(palace.branchId)].inferenceIds.every((id) => covered.has(id))) return unresolved(['INFERENCE_NOT_APPROVED'], lookup);
    }
    return { result: leaf.grades.includes(lookup.grade) ? 'MATCH' : 'NO_MATCH', lookup, reasons: [] };
}

/**
 * Resolver for a semantic-condition `brightness_in` leaf, bound to ONE profile: resolver(leaf, facts) returns
 * 'MATCH' | 'NO_MATCH' | 'UNRESOLVED'. An unapproved profile (including the engine convention) is always 'UNRESOLVED';
 * INFERRED cells are 'UNRESOLVED' unless the approval covers their inference ids.
 */
export function brightnessResolver(profileId, { profiles } = {}) {
    return (leaf, facts) => evaluateBrightnessLeaf(profileId, leaf, facts, { profiles }).result;
}
