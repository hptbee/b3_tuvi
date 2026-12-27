// Source-bound brightness evaluator: validator, loader, binding resolver, cell description, letter decoding, evaluator.
// Internal only; not wired; see docs/engineering/D1_D6_IMPLEMENTATION_SPEC.md
// Nothing here is read by the chart engine or any served path; chart brightness output is unchanged.
import {
    loadBrightnessProfiles,
    validateBrightnessProfile,
    lookupBrightness,
    profileContentSha256,
    approvalErrors,
    DEFAULT_PROFILE_DIR
} from '../brightnessProfiles.js';
import { PROPOSED_CLAUSE_BINDINGS } from './bindings.js';

export const SOURCE_BRIGHTNESS_VERSION = 'b3-source-brightness/1';
export const MAJOR_STAR_IDS = Object.freeze(['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan']);
export const LEAF_RESULTS = Object.freeze(['MATCH', 'NO_MATCH', 'UNRESOLVED', 'CONTESTED']);
export const CELL_OUTCOMES = Object.freeze(['DOCUMENTED', 'INFERRED', 'UNKNOWN', 'CONTESTED']);
export const KNOWN_OVERLAYS = Object.freeze(['閑']);
// Labels no source equates or distinguishes; a condition naming one never decides at a seat carrying another (OD R14).
export const PENDING_LABEL_GROUPS = Object.freeze([Object.freeze(['利', '利益'])]);
// Authoring convention of the frozen M3 Wave 1a/1b packets (research ENGINEERING_HANDOFF section 2). Not a grade crosswalk.
export const WAVE1_LETTER_WORDS = Object.freeze({ M: '廟', V: '旺', 'Đ': '得地', B: '平和', H: '陷' });
export const OVERLAY_CANDIDATE_WORDS = Object.freeze(['陷', '閑']); // plus the printed grade; Q-BR-01 part A readings A1-A4

const REASON_CODES = ['INVALID_CONDITION', 'UNSUPPORTED_LEAF_ENCODING', 'BINDING_INVALID', 'PROFILE_NOT_BOUND', 'BINDING_NOT_ADOPTED',
    'PROFILE_NOT_FOUND', 'PROFILE_INVALID', 'PROFILE_NOT_SOURCE_TABLE', 'PROFILE_VERSION_MISMATCH', 'PROFILE_HASH_MISMATCH',
    'PROFILE_MISMATCH', 'PROFILE_NOT_APPROVED', 'APPROVAL_STALE', 'EDITION_NOT_REGISTERED', 'FOLD_NOT_APPROVED',
    'INFERENCE_NOT_APPROVED', 'STAR_NOT_IN_PROFILE', 'BRANCH_UNKNOWN', 'INVALID_BRANCH', 'WORD_PENDING_QBR01A',
    'WORD_NOT_IN_PROFILE_VOCABULARY', 'WORD_HAS_NO_SEAT_IN_OWN_TABLE', 'CELL_UNKNOWN', 'CELL_CONTESTED',
    'LABEL_EQUIVALENCE_PENDING', 'OVERLAY_PENDING_QBR01A'];
export const REASONS = Object.freeze(Object.fromEntries(REASON_CODES.map((c) => [c, c])));

export class SourceBrightnessError extends Error {
    constructor(code, message, details = []) { super(`${code}: ${message}`); this.name = 'SourceBrightnessError'; this.code = code; this.details = details; }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (o, k) => isObj(o) && Object.hasOwn(o, k);
const SHA256 = /^[0-9a-f]{64}$/;
const nonEmptyString = (v) => typeof v === 'string' && v !== '';

function deepFreeze(value) {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const k of Reflect.ownKeys(value)) deepFreeze(value[k]);
    }
    return value;
}

// ---------------------------------------------------------------------------------------------------------------------
// 5.1 validation

export function validateSourceProfile(profile) {
    const errors = [];
    const add = (code, path, message) => errors.push({ code, path, message });
    let schema;
    try { schema = validateBrightnessProfile(profile); } catch (e) { schema = [`validator threw: ${e?.message}`]; }
    if (schema.length) {
        for (const m of schema) add('SCHEMA_INVALID', '', String(m));
        return { ok: false, errors };
    }
    if (profile.kind !== 'SOURCE_TABLE') add('PROFILE_NOT_SOURCE_TABLE', 'kind', 'profile kind is not SOURCE_TABLE');
    const keys = Object.keys(profile.cells).sort();
    const want = [...MAJOR_STAR_IDS].sort();
    if (keys.length !== want.length || keys.some((k, i) => k !== want[i])) add('STAR_SET_MISMATCH', 'cells', 'star set differs from the 14 major stars');
    const drops = profile.normalisation?.dropOverlays;
    for (const star of keys) {
        const row = profile.cells[star];
        if (!isObj(row)) continue;
        for (const branch of Object.keys(row)) {
            const cell = row[branch];
            if (!isObj(cell) || !Object.hasOwn(cell, 'overlay')) continue;
            const ov = cell.overlay;
            const ok = Array.isArray(ov) && ov.length > 0 && new Set(ov).size === ov.length &&
                ov.every((t) => typeof t === 'string' && KNOWN_OVERLAYS.includes(t) && Array.isArray(drops) && drops.includes(t));
            if (!ok) add('OVERLAY_INVALID', `cells.${star}.${branch}.overlay`, 'overlay must be a non-empty array of unique known overlay tokens declared in dropOverlays');
        }
    }
    const folds = profile.normalisation?.gradeFolds;
    if (isObj(folds)) {
        for (const [k, v] of Object.entries(folds)) {
            if (!profile.gradeVocabulary.includes(v)) add('FOLD_TABLE_INVALID', `normalisation.gradeFolds.${k}`, 'fold target is outside the grade vocabulary');
        }
    }
    return { ok: errors.length === 0, errors };
}

// Validity and hash are cached per object only for frozen profiles (a frozen object cannot change under the cache).
const VALID_CACHE = new WeakMap();
const HASH_CACHE = new WeakMap();
function isValidProfile(profile) {
    if (!isObj(profile)) return false;
    const frozen = Object.isFrozen(profile);
    if (frozen && VALID_CACHE.has(profile)) return VALID_CACHE.get(profile);
    const ok = validateSourceProfile(profile).ok;
    if (frozen) VALID_CACHE.set(profile, ok);
    return ok;
}
function hashOf(profile) {
    const frozen = Object.isFrozen(profile);
    if (frozen && HASH_CACHE.has(profile)) return HASH_CACHE.get(profile);
    const h = profileContentSha256(profile);
    if (frozen) HASH_CACHE.set(profile, h);
    return h;
}

// ---------------------------------------------------------------------------------------------------------------------
// 5.2 loading

export function loadSourceProfiles(dir = DEFAULT_PROFILE_DIR) {
    let all;
    try { all = loadBrightnessProfiles(dir); } catch (e) {
        throw new SourceBrightnessError('SBP_LOAD_FAILED', e?.message ?? 'load failed');
    }
    const out = {};
    for (const profile of Object.values(all)) {
        if (profile.kind === 'ENGINE_CONVENTION') continue;
        const v = validateSourceProfile(profile);
        if (!v.ok) throw new SourceBrightnessError('SBP_PROFILE_INVALID', `profile ${profile.profileId} is not a valid source profile`, v.errors);
        if (Object.hasOwn(out, profile.profileId)) throw new SourceBrightnessError('SBP_DUPLICATE_PROFILE', `duplicate profile ${profile.profileId}`);
        out[profile.profileId] = structuredClone(profile);
    }
    const frozen = deepFreeze(out);
    DEEP_FROZEN.add(frozen);
    return frozen;
}

let defaultProfilesCache = null;
function defaultProfiles() {
    if (!defaultProfilesCache) defaultProfilesCache = loadSourceProfiles();
    return defaultProfilesCache;
}

// ---------------------------------------------------------------------------------------------------------------------
// 5.3 bindings

const BINDING_KEYS = ['adopted', 'clauseSource', 'decisionRef', 'editionId', 'profileContentSha256', 'profileId', 'profileVersion', 'sourceId'];

function validBinding(b) {
    if (!isObj(b)) return false;
    const keys = Object.keys(b).sort();
    if (keys.length !== BINDING_KEYS.length || keys.some((k, i) => k !== BINDING_KEYS[i])) return false;
    return nonEmptyString(b.clauseSource) && nonEmptyString(b.sourceId) && nonEmptyString(b.editionId) && nonEmptyString(b.profileId) &&
        Number.isInteger(b.profileVersion) && b.profileVersion > 0 && typeof b.profileContentSha256 === 'string' && SHA256.test(b.profileContentSha256) &&
        nonEmptyString(b.decisionRef) && typeof b.adopted === 'boolean';
}
function validateBindings(list) {
    if (!Array.isArray(list)) return false;
    const seen = new Set();
    for (let i = 0; i < list.length; i += 1) {
        if (!Object.hasOwn(list, i)) return false;
        const b = list[i];
        if (!validBinding(b)) return false;
        if (seen.has(b.clauseSource)) return false;
        seen.add(b.clauseSource);
    }
    return true;
}

// ---------------------------------------------------------------------------------------------------------------------
// 5.4 binding resolution

const identityOf = (p) => ({ profileId: p.profileId, version: p.version, contentSha256: p.contentSha256, sourceId: p.source.sourceId, editionId: p.source.editionId, approvalStatus: p.approval.status });
const bindingCopy = (b) => ({ ...b });

const DEEP_FROZEN = new WeakSet([PROPOSED_CLAUSE_BINDINGS]);
function isDeepFrozenPlain(root) {
    if (root === null || typeof root !== 'object') return false;
    if (DEEP_FROZEN.has(root)) return true;
    const stack = [root];
    const seen = new Set();
    while (stack.length > 0) {
        const cur = stack.pop();
        if (seen.has(cur) || DEEP_FROZEN.has(cur)) continue;
        if (!Object.isFrozen(cur)) return false;
        const proto = Object.getPrototypeOf(cur);
        const isArr = Array.isArray(cur);
        if (isArr) { if (proto !== Array.prototype) return false; }
        else if (proto !== Object.prototype && proto !== null) return false;
        seen.add(cur);
        const descs = Object.getOwnPropertyDescriptors(cur);
        for (const k of Reflect.ownKeys(descs)) {
            if (typeof k === 'symbol') return false;
            const d = descs[k];
            if (!Object.hasOwn(d, 'value')) return false;
            if (!d.enumerable && !(isArr && k === 'length')) return false;
            const v = d.value;
            if (v !== null && typeof v === 'object') stack.push(v);
        }
    }
    try { structuredClone(root); } catch { return false; }
    for (const node of seen) DEEP_FROZEN.add(node);
    return true;
}
const CLAUSE_BINDING_CACHE = new WeakMap(); // bindings -> WeakMap(profiles -> Map(clauseSource -> resolved))
export function resolveClauseBinding(clauseSource, { bindings = PROPOSED_CLAUSE_BINDINGS, profiles = defaultProfiles() } = {}) {
    if (typeof clauseSource === 'string' && clauseSource.length <= 256 && isDeepFrozenPlain(bindings) && isDeepFrozenPlain(profiles)) {
        let byProfiles = CLAUSE_BINDING_CACHE.get(bindings);
        let byClause = byProfiles?.get(profiles);
        if (byClause?.has(clauseSource)) return byClause.get(clauseSource);
        const res = resolveClauseBindingUncached(clauseSource, bindings, profiles);
        if (!byProfiles) CLAUSE_BINDING_CACHE.set(bindings, (byProfiles = new WeakMap()));
        if (!byClause) byProfiles.set(profiles, (byClause = new Map()));
        if (byClause.size < 256) byClause.set(clauseSource, res);
        return res;
    }
    return resolveClauseBindingUncached(clauseSource, bindings, profiles);
}
function resolveClauseBindingUncached(clauseSource, bindings, profiles) {
    const fail = (reasons, binding = null, profile = null) => deepFreeze({ status: 'UNRESOLVED', reasons, binding: binding ? bindingCopy(binding) : null, profile });
    if (!validateBindings(bindings)) return fail(['BINDING_INVALID']);
    if (typeof clauseSource !== 'string' || clauseSource === '') return fail(['INVALID_CONDITION']);
    const binding = bindings.find((b) => b.clauseSource === clauseSource);
    if (!binding) return fail(['PROFILE_NOT_BOUND']);
    if (binding.adopted !== true) return fail(['BINDING_NOT_ADOPTED'], binding);
    const profile = has(profiles, binding.profileId) ? profiles[binding.profileId] : undefined;
    if (!isObj(profile)) return fail(['PROFILE_NOT_FOUND'], binding);
    if (profile.kind === 'ENGINE_CONVENTION') return fail(['PROFILE_NOT_SOURCE_TABLE'], binding);
    if (!isValidProfile(profile)) return fail(['PROFILE_INVALID'], binding);
    if (profile.version !== binding.profileVersion) return fail(['PROFILE_VERSION_MISMATCH'], binding);
    if (profile.contentSha256 !== binding.profileContentSha256) return fail(['PROFILE_HASH_MISMATCH'], binding);
    if (profile.source.sourceId !== binding.sourceId || profile.source.editionId !== binding.editionId) return fail(['PROFILE_MISMATCH'], binding);

    const reasons = [];
    const approval = profile.approval;
    if (approval.status !== 'approved') reasons.push('PROFILE_NOT_APPROVED');
    else if (approvalErrors(approval).length > 0 || approval.version !== profile.version || approval.contentSha256 !== hashOf(profile)) reasons.push('APPROVAL_STALE');
    if (profile.source.registered !== true) reasons.push('EDITION_NOT_REGISTERED');
    if (!reasons.includes('PROFILE_NOT_APPROVED')) {
        const covered = new Set(Array.isArray(approval.covers) ? approval.covers : []);
        const uncovered = Object.values(profile.cells).some((row) => Object.values(row).some((c) =>
            c.foldedGrade !== undefined && !(Array.isArray(c.inferenceIds) && c.inferenceIds.every((id) => covered.has(id)))));
        if (uncovered) reasons.push('FOLD_NOT_APPROVED');
    }
    if (reasons.length) return fail(reasons, binding, identityOf(profile));
    return deepFreeze({ status: 'BOUND', reasons: [], binding: bindingCopy(binding), profile: identityOf(profile) });
}

// ---------------------------------------------------------------------------------------------------------------------
// 6.1 cell description

const validBranch = (b) => Number.isInteger(b) && b >= 1 && b <= 12;

export function describeSourceCell({ profileId, starId, branch } = {}, { profiles = defaultProfiles() } = {}) {
    if (!has(profiles, profileId)) return null;
    const profile = profiles[profileId];
    if (!isValidProfile(profile)) return null;
    if (typeof starId !== 'string' || !MAJOR_STAR_IDS.includes(starId) || !has(profile.cells, starId)) return null;
    if (!validBranch(branch)) return null;
    const cell = profile.cells[starId][String(branch)];
    if (!isObj(cell)) return null;
    let outcome;
    if (cell.status === 'UNRESOLVED') outcome = cell.reason === 'MULTI_LABEL' ? 'CONTESTED' : 'UNKNOWN';
    else if (cell.status === 'DOCUMENTED' || cell.status === 'INFERRED') outcome = cell.status;
    else outcome = 'UNKNOWN'; // an engine-convention cell is never a source reading
    return deepFreeze({
        profileId: profile.profileId,
        profileVersion: profile.version,
        profileContentSha256: profile.contentSha256,
        starId,
        branch,
        outcome,
        printedLabel: cell.rawLabel ?? cell.grade ?? null,
        grade: cell.foldedGrade ?? cell.grade ?? null,
        folded: cell.foldedGrade !== undefined,
        overlay: Array.isArray(cell.overlay) ? [...cell.overlay] : [],
        gapReason: cell.status === 'UNRESOLVED' ? cell.reason : null,
        usable: false
    });
}

// ---------------------------------------------------------------------------------------------------------------------
// 6.2 words

function wordSpace(profile) {
    return new Set([...profile.gradeVocabulary, ...Object.values(profile.normalisation.gradeFolds)]);
}
// Returns the normalised word, or null when the word is outside the profile's vocabulary.
function normaliseWord(profile, w) {
    const { scriptFolds = {}, gradeFolds = {} } = profile.normalisation;
    const known = wordSpace(profile);
    if (!known.has(w) && !Object.hasOwn(gradeFolds, w) && !Object.hasOwn(scriptFolds, w)) return null;
    let x = Object.hasOwn(scriptFolds, w) ? scriptFolds[w] : w;
    if (Object.hasOwn(gradeFolds, x)) x = gradeFolds[x];
    return x;
}

// ---------------------------------------------------------------------------------------------------------------------
// 6.3 Wave 1 letters

export function decodeWave1Letters(letters, { allowMvPair = false } = {}) {
    const bad = { ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' };
    if (!Array.isArray(letters)) return bad;
    if (letters.length === 1) {
        const l = letters[0];
        if (typeof l === 'string' && Object.hasOwn(WAVE1_LETTER_WORDS, l)) return { ok: true, condition: { form: 'WORDS', words: [WAVE1_LETTER_WORDS[l]], negated: false } };
        return bad;
    }
    if (allowMvPair === true && letters.length === 2 && letters[0] === 'M' && letters[1] === 'V') {
        return { ok: true, condition: { form: 'WORDS', words: ['廟', '旺'], negated: false } };
    }
    if (letters.length === 4 && letters.every((l) => typeof l === 'string')) {
        const set = new Set(letters);
        if (set.size === 4 && ['V', 'Đ', 'B', 'H'].every((l) => set.has(l))) return { ok: true, condition: { form: 'WORDS', words: ['廟'], negated: true } };
    }
    return bad;
}

// ---------------------------------------------------------------------------------------------------------------------
// 6.4 evaluation

function readQuery(query) {
    try {
        const check = (o) => {
            for (const d of Object.values(Object.getOwnPropertyDescriptors(o))) if (!('value' in d)) return false;
            return true;
        };
        if (!isObj(query) || !check(query)) return null;
        if (isObj(query.condition) && !check(query.condition)) return null;
        return structuredClone(query);
    } catch { return null; }
}

export function evaluateSourceBoundCondition(query, { profiles = defaultProfiles(), bindings = PROPOSED_CLAUSE_BINDINGS } = {}) {
    let binding = null;
    let identity = null;
    let cond = null;
    let cell = null;
    let clauseSource = null;
    const out = (result, reasons) => deepFreeze({
        result,
        reasons,
        cell,
        provenance: {
            schema: SOURCE_BRIGHTNESS_VERSION,
            clauseSource,
            binding: binding ? {
                profileId: binding.profileId, profileVersion: binding.profileVersion, profileContentSha256: binding.profileContentSha256,
                decisionRef: binding.decisionRef, adopted: binding.adopted
            } : null,
            profile: identity,
            condition: cond ? { words: [...cond.words], negated: cond.negated } : null
        }
    });
    const unresolved = (...reasons) => out('UNRESOLVED', reasons);

    // 1. shape
    const q = readQuery(query);
    if (!q) return unresolved('INVALID_CONDITION');
    if (typeof q.clauseSource === 'string') clauseSource = q.clauseSource;
    if (!nonEmptyString(q.clauseSource) || !nonEmptyString(q.starId) || !isObj(q.condition)) return unresolved('INVALID_CONDITION');
    let rawWords;
    let negated = false;
    if (q.condition.form === 'WORDS') {
        const w = q.condition.words;
        if (!Array.isArray(w) || w.length === 0 || !w.every(nonEmptyString) || new Set(w).size !== w.length) return unresolved('INVALID_CONDITION');
        if (Object.hasOwn(q.condition, 'negated') && q.condition.negated !== undefined && typeof q.condition.negated !== 'boolean') return unresolved('INVALID_CONDITION');
        rawWords = w;
        negated = q.condition.negated === true;
    } else if (q.condition.form === 'WAVE1_LETTERS') {
        const d = decodeWave1Letters(q.condition.letters);
        if (!d.ok) return unresolved('UNSUPPORTED_LEAF_ENCODING');
        rawWords = d.condition.words;
        negated = d.condition.negated;
    } else return unresolved('INVALID_CONDITION');
    cond = { words: rawWords, negated };

    // 2. binding
    const resolved = resolveClauseBinding(q.clauseSource, { bindings, profiles });
    binding = resolved.binding;
    identity = resolved.profile;
    if (resolved.status !== 'BOUND') return unresolved(...resolved.reasons);
    const profile = profiles[binding.profileId];

    // 3. star
    if (!MAJOR_STAR_IDS.includes(q.starId) || !has(profile.cells, q.starId)) return unresolved('STAR_NOT_IN_PROFILE');

    // 4. branch
    if (q.branch === null || q.branch === undefined) return unresolved('BRANCH_UNKNOWN');
    if (!validBranch(q.branch)) return unresolved('INVALID_BRANCH');

    // 5. words
    if (rawWords.includes('閑')) return unresolved('WORD_PENDING_QBR01A');
    const S = new Set();
    for (const w of rawWords) {
        const n = normaliseWord(profile, w);
        if (n === null) return unresolved('WORD_NOT_IN_PROFILE_VOCABULARY');
        S.add(n);
    }

    cell = describeSourceCell({ profileId: binding.profileId, starId: q.starId, branch: q.branch }, { profiles });

    // 6. defence in depth
    const lookup = lookupBrightness({
        profileId: binding.profileId, starId: q.starId, branch: q.branch, version: binding.profileVersion,
        expected: { sourceId: binding.sourceId, editionId: binding.editionId }
    }, { profiles });
    if (lookup.status === 'UNRESOLVED' && lookup.reasons[0] !== 'CELL_UNRESOLVED') return unresolved(...lookup.reasons);

    // 7-11. Per-word three-valued evaluation (Kleene). Each word is TRUE, FALSE or UNKNOWN at this cell; the condition is the OR
    // of its words, negation flips TRUE and FALSE and keeps UNKNOWN. A TRUE word decides an OR; otherwise any UNKNOWN word makes the
    // whole condition unresolved with that word's reason. A word with no seat in the star's own table is UNKNOWN, never FALSE.
    const row = profile.cells[q.starId];
    const seats = new Set();
    for (const c of Object.values(row)) if (c.status === 'DOCUMENTED' || c.status === 'INFERRED') seats.add(c.foldedGrade ?? c.grade);
    // A 閑 seat could supply a 陷 referent under Q-BR-01 reading A3, so a seatless 陷 is pending on that question.
    const hasOverlaySeat = Object.values(row).some((c) => Array.isArray(c.overlay) && c.overlay.includes('閑'));
    const raw = row[String(q.branch)];
    const served = raw.status === 'DOCUMENTED' || raw.status === 'INFERRED';
    const g = served ? (raw.foldedGrade ?? raw.grade) : null;
    const overlaid = served && Array.isArray(raw.overlay) && raw.overlay.includes('閑');
    const candidates = overlaid ? [g, ...OVERLAY_CANDIDATE_WORDS] : [g];
    const covered = new Set(profile.approval.covers);
    const unknownOf = (w) => {
        if (!seats.has(w)) return { result: 'UNRESOLVED', reasons: [w === '陷' && hasOverlaySeat ? 'OVERLAY_PENDING_QBR01A' : 'WORD_HAS_NO_SEAT_IN_OWN_TABLE'] };
        if (raw.status === 'UNRESOLVED') return raw.reason === 'MULTI_LABEL' ? { result: 'CONTESTED', reasons: ['CELL_CONTESTED'] } : { result: 'UNRESOLVED', reasons: ['CELL_UNKNOWN', raw.reason] };
        if (!served) return { result: 'UNRESOLVED', reasons: ['CELL_UNKNOWN', 'NOT_A_SOURCE_CELL'] };
        if (raw.status === 'INFERRED' && !raw.inferenceIds.every((id) => covered.has(id))) return { result: 'UNRESOLVED', reasons: ['INFERENCE_NOT_APPROVED'] };
        for (const G of PENDING_LABEL_GROUPS) if (G.includes(g) && G.includes(w) && w !== g) return { result: 'UNRESOLVED', reasons: ['LABEL_EQUIVALENCE_PENDING'] };
        return null;
    };
    const words = [...S];
    const unknowns = [];
    const known = [];
    for (const w of words) {
        const u = unknownOf(w);
        if (u) unknowns.push(u); else known.push(w);
    }
    const values = candidates.map((cand) => {
        if (known.some((w) => w === cand)) return !negated;
        if (unknowns.length) return null;
        return negated;
    });
    if (values.includes(null)) {
        // Deterministic whatever the word order: a contested word first, then the smallest reason list.
        const rank = (u) => (u.result === 'CONTESTED' ? '0' : '1') + u.reasons.join(',');
        const first = [...unknowns].sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0))[0];
        return out(first.result, first.reasons);
    }
    if (!values.every((v) => v === values[0])) return unresolved('OVERLAY_PENDING_QBR01A');
    return out(values[0] ? 'MATCH' : 'NO_MATCH', []);
}
