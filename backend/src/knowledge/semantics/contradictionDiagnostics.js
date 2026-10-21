// Internal claim-relation diagnostics (docs/engineering/semantic-engine/C_CONTRADICTION.md).
//
// Pure functions. Nothing here is imported by the interpretation pipeline, synthesis or
// whole-chart roll-up, and nothing here changes their contradiction behaviour (the only runtime
// edge stays a stored `contradicts` on a claim, pipeline.js:69/:113). This module:
//   - validates versioned relation declarations (`claim-relation/v1`);
//   - diagnoses which co-firing claim pairs on one chart are structurally ambiguous;
//   - never declares a contradiction from structure, never picks a winner.
// A pair's activeEffect is 'CONTRADICTION' only for an approved APPROVED_CONTRADICTION
// declaration (owner decision, two reviewers, c9 tuple) on a same-palace co-fire whose two claims
// both belong to the declaration's sourceProfile; every other combination is 'NONE'.
// SOURCE_PROFILE_DISAGREEMENT (contract §4.1, framework MULTIPLE_TRADITIONS) is inactive-only:
// it is resolved by profile selection and never yields 'CONTRADICTION', even when approved-shaped.


export const RELATION_DECLARATION_VERSION = 'claim-relation/v1';
export const PROPOSED_RELATIONS_VERSION = 'claim-relations-proposed/v1';
// SOURCE_PROFILE_DISAGREEMENT was added after the first four. The version stays claim-relation/v1:
// every record that validated before validates identically, and a reader that predates the state
// rejects it as bad_state (fail closed), so no stored meaning changes (C_CONTRADICTION.md §2.1).
export const RELATION_STATES = Object.freeze(['COMPLEMENTARY', 'DISTINCT_CONTEXT', 'UNRESOLVED', 'SOURCE_PROFILE_DISAGREEMENT', 'APPROVED_CONTRADICTION']);
// States that can never produce an active effect, whatever their activation.
export const INACTIVE_ONLY_STATES = Object.freeze(['SOURCE_PROFILE_DISAGREEMENT']);
const SPD = 'SOURCE_PROFILE_DISAGREEMENT';
export const ACTIVATIONS = Object.freeze(['inactive', 'approved']);
export const ACTIVE_EFFECTS = Object.freeze(['NONE', 'CONTRADICTION']);
// Upper bound on firing entries per chart (pairs grow quadratically). The catalog has 14
// interpretation claims, so 64 leaves headroom; more is a caller error and throws (fail closed).
export const MAX_FIRINGS = 64;

// This module is pure and imports nothing (semanticContradiction test (f)), so the bounded plain-data helpers below are
// a private copy of ./plainSnapshot.js. Proxy detection uses the util.types check through process.getBuiltinModule
// (Node >= 22.3, the CI version); where it is unavailable the copy still reads descriptors only inside a try/catch,
// so a hostile trap becomes a structured rejection and nothing after the copy reads the caller's object.
const util = globalThis.process?.getBuiltinModule?.('node:util');
const isProxy = (v) => (util ? util.types.isProxy(v) : false);
const isSetObject = (v) => (util ? util.types.isSet(v) : v instanceof Set);
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function snapshotData(value, { nodes, depth, keys: maxKeys, string: maxString }) {
    let count = 0;
    const path = new Set();
    const copy = (v, level) => {
        if (++count > nodes || level > depth) throw new Error('limit');
        if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return v;
        if (typeof v === 'string') { if (v.length > maxString) throw new Error('limit'); return v; }
        if (typeof v !== 'object' || isProxy(v) || path.has(v)) throw new Error('invalid');
        const isArr = Array.isArray(v);
        const proto = Object.getPrototypeOf(v);
        if (isArr ? proto !== Array.prototype : (proto !== Object.prototype && proto !== null)) throw new Error('invalid');
        if (isArr && v.length > maxKeys) throw new Error('limit');
        const own = Reflect.ownKeys(v);
        if (own.length > maxKeys + 1) throw new Error('limit');
        if (own.some((k) => typeof k !== 'string')) throw new Error('symbol');
        path.add(v);
        const descriptors = Object.getOwnPropertyDescriptors(v);
        const names = Object.keys(descriptors).filter((k) => !(isArr && k === 'length'));
        if (isArr && (names.length !== v.length || names.some((k, i) => k !== String(i)))) throw new Error('sparse');
        const out = isArr ? [] : {};
        for (const key of names) {
            const d = descriptors[key];
            if (!d.enumerable || !Object.hasOwn(d, 'value') || FORBIDDEN_KEYS.has(key)) throw new Error('property');
            out[key] = copy(d.value, level + 1);
        }
        path.delete(v);
        return out;
    };
    try { return { ok: true, value: copy(value, 0) }; } catch { return { ok: false, value: undefined }; }
}
// Own data property without invoking an accessor or a Proxy trap: { found, data, value }.
function ownData(holder, key) {
    if (holder === null || (typeof holder !== 'object' && typeof holder !== 'function') || isProxy(holder)) return { found: false, data: false, value: undefined };
    const d = Object.getOwnPropertyDescriptor(holder, key);
    if (!d) return { found: false, data: false, value: undefined };
    return Object.hasOwn(d, 'value') ? { found: true, data: true, value: d.value } : { found: true, data: false, value: undefined };
}

const DECLARATION_KEYS = new Set(['version', 'id', 'claims', 'state', 'sourceProfile', 'evidenceRefs', 'activation', 'approval', 'precedence', 'claimProfiles']);
const REQUIRED_KEYS = ['version', 'id', 'claims', 'state', 'sourceProfile', 'evidenceRefs', 'activation'];
// Approval = an owner decision on a reviewed record, two independent reviewers and a c9 chart on
// which both units hold (CLAIM_SEMANTICS_CONTRACT §4.2, §4.3 decisionRef/reviewers/evidenceTuple).
const APPROVAL_KEYS = ['decisionRef', 'reviewers', 'evidenceTuple'];
// Owner-decision register ids: D-nn, X-nn, Q-<AREA>-nn (e.g. Q-BR-05).
const DECISION_REF_PATTERN = /^(?:[DX]-\d{2,}|Q-[A-Z]{2,}-\d{2,})$/;
const PRECEDENCE_KEYS = new Set(['winner', 'scope']);
const SCOPE_KEYS = new Set(['sourceProfile']);
// Precedence (specific-over-general) is the documented remedy only for DISTINCT_CONTEXT
// (CONTRADICTION_FRAMEWORK §3.1). A contradiction never selects a winner (engine/contradiction.js).
const PRECEDENCE_STATES = new Set(['DISTINCT_CONTEXT']);
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
// Caller-supplied relation metadata is never read live: a declaration (or a proposed-relations document) is copied
// once into bounded plain data, and an accessor, Proxy, hole, symbol, cycle, class instance or over-limit value is a
// structured 'not_plain_data' error (never a throw, never active). See docs/engineering/semantic-engine/I_HARDENING_V2.md.
const DECLARATION_LIMITS = Object.freeze({ nodes: 4096, depth: 8, keys: 256, string: 1 << 16 });
const PROPOSED_LIMITS = Object.freeze({ nodes: 65536, depth: 8, keys: 4096, string: 1 << 16 });
const MAX_LIST = 65536;
// Own data property of a caller options bag / claim record (accessors and Proxies read as absent).
const field = (holder, key) => ownData(holder, key).value;
// Elements of a caller array through own data descriptors only: undefined for a hole or an accessor element.
function listItems(list, what) {
    if (!Array.isArray(list) || isProxy(list)) throw new TypeError(`${what} must be an array`);
    if (list.length > MAX_LIST) throw new RangeError(`${what} is too long`);
    const out = [];
    for (let i = 0; i < list.length; i += 1) out.push(field(list, String(i)));
    return out;
}
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0 && value === value.trim();
// Code-unit order: locale independent, so sorting is deterministic on every host.
const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

function asIdSet(ids) {
    if (ids === undefined || ids === null) return null;
    if (isSetObject(ids)) return new Set(Set.prototype.values.call(ids));
    if (Array.isArray(ids) && !isProxy(ids)) {
        if (ids.length > MAX_LIST) throw new RangeError('id list is too long');
        const out = new Set();
        for (let i = 0; i < ids.length; i += 1) {
            const e = ownData(ids, String(i));
            if (!e.data) throw new TypeError('knownClaimIds must be a dense array of plain data');
            out.add(e.value);
        }
        return out;
    }
    throw new TypeError('knownClaimIds must be an array or a Set');
}

// evidenceTuple is the contract's cohort cast tuple [year, month, day, hour, gender] (§4.3, §7).
function isEvidenceTuple(t) {
    if (!Array.isArray(t) || t.length !== 5 || !t.every(Number.isInteger)) return false;
    const [year, month, day, hour, gender] = t;
    return year >= 1900 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31
        && hour >= 0 && hour <= 23 && (gender === 1 || gender === -1);
}

function checkApproval(a, fail) {
    if (!isObject(a)) return fail('bad_approval', 'approval');
    for (const key of Object.keys(a).sort(compare)) if (!APPROVAL_KEYS.includes(key)) fail('unknown_key', `approval.${key}`);
    for (const key of APPROVAL_KEYS) if (!Object.hasOwn(a, key)) fail('missing_field', `approval.${key}`);
    if (Object.hasOwn(a, 'decisionRef') && !(typeof a.decisionRef === 'string' && DECISION_REF_PATTERN.test(a.decisionRef))) {
        fail('bad_decision_ref', 'approval.decisionRef');
    }
    if (Object.hasOwn(a, 'reviewers')) {
        const r = a.reviewers;
        if (!Array.isArray(r) || r.length < 2 || !r.every(isNonEmptyString) || new Set(r).size !== r.length) {
            fail('bad_reviewers', 'approval.reviewers');
        }
    }
    if (Object.hasOwn(a, 'evidenceTuple') && !isEvidenceTuple(a.evidenceTuple)) fail('bad_evidence_tuple', 'approval.evidenceTuple');
    return undefined;
}

function claimProfileMap(claims) {
    const out = new Map();
    if (claims === undefined || claims === null) return out;
    if (!Array.isArray(claims)) throw new TypeError('claims must be an array');
    for (const claim of listItems(claims, 'claims')) {
        const claimId = field(claim, 'claimId');
        const sourceProfile = field(claim, 'sourceProfile');
        if (isObject(claim) && typeof claimId === 'string' && isNonEmptyString(sourceProfile)) out.set(claimId, sourceProfile);
    }
    return out;
}

/**
 * Validate one relation declaration. Returns { ok, errors: [{ code, path }] } in check order.
 * options.knownClaimIds (array or Set), when given, must contain both claims and the winner.
 * options.claims (claim records with sourceProfile), when given, checks a SOURCE_PROFILE_DISAGREEMENT
 * against the claims' real profiles.
 */
export function validateRelationDeclaration(input, options = {}) {
    if (!isObject(input)) return { ok: false, errors: [{ code: 'not_object', path: '' }] };
    const known = asIdSet(field(options, 'knownClaimIds'));
    const snap = snapshotData(input, DECLARATION_LIMITS);
    if (!snap.ok) return { ok: false, errors: [{ code: 'not_plain_data', path: '' }] };
    return checkDeclaration(snap.value, known, field(options, 'claims'));
}

// Validate a declaration that is already a bounded plain-data snapshot. `claims` is the caller's claim records
// (read through own data descriptors only), `known` an id Set or null.
function checkDeclaration(d, known, claimRecords) {
    const errors = [];
    const fail = (code, path) => errors.push({ code, path });
    if (!isObject(d)) {
        fail('not_object', '');
        return { ok: false, errors };
    }
    for (const key of Object.keys(d).sort(compare)) if (!DECLARATION_KEYS.has(key)) fail('unknown_key', key);
    for (const key of REQUIRED_KEYS) if (!Object.hasOwn(d, key)) fail('missing_field', key);

    if (Object.hasOwn(d, 'version') && d.version !== RELATION_DECLARATION_VERSION) fail('bad_version', 'version');
    if (Object.hasOwn(d, 'id') && !(typeof d.id === 'string' && ID_PATTERN.test(d.id))) fail('bad_id', 'id');

    let claimsOk = false;
    if (Object.hasOwn(d, 'claims')) {
        const claims = d.claims;
        if (!Array.isArray(claims) || claims.length !== 2 || !claims.every(isNonEmptyString)) fail('bad_claims', 'claims');
        else if (claims[0] === claims[1]) fail('self_relation', 'claims');
        else if (compare(claims[0], claims[1]) > 0) fail('unsorted_claims', 'claims');
        else {
            claimsOk = true;
            if (known) claims.forEach((id, i) => { if (!known.has(id)) fail('unknown_claim', `claims[${i}]`); });
        }
    }
    const stateOk = Object.hasOwn(d, 'state') && RELATION_STATES.includes(d.state);
    if (Object.hasOwn(d, 'state') && !stateOk) fail('bad_state', 'state');
    if (Object.hasOwn(d, 'sourceProfile') && !isNonEmptyString(d.sourceProfile)) fail('bad_source_profile', 'sourceProfile');
    // A SOURCE_PROFILE_DISAGREEMENT spans two profiles, so it names both (aligned with `claims`);
    // they must differ and the recording profile must be one of them. No other state carries them.
    const isSpd = stateOk && d.state === SPD;
    if (isSpd && !Object.hasOwn(d, 'claimProfiles')) fail('missing_field', 'claimProfiles');
    if (Object.hasOwn(d, 'claimProfiles')) {
        const cp = d.claimProfiles;
        if (stateOk && !isSpd) fail('claim_profiles_only_for_source_profile_disagreement', 'claimProfiles');
        else if (!Array.isArray(cp) || cp.length !== 2 || !cp.every(isNonEmptyString)) fail('bad_claim_profiles', 'claimProfiles');
        else if (cp[0] === cp[1]) fail('source_profile_disagreement_needs_two_profiles', 'claimProfiles');
        else {
            if (isNonEmptyString(d.sourceProfile) && !cp.includes(d.sourceProfile)) fail('source_profile_not_in_claim_profiles', 'sourceProfile');
            const actual = claimProfileMap(claimRecords);
            if (claimsOk) d.claims.forEach((id, i) => {
                if (actual.has(id) && actual.get(id) !== cp[i]) fail('claim_profile_mismatch', `claimProfiles[${i}]`);
            });
        }
    }
    if (Object.hasOwn(d, 'evidenceRefs')) {
        const refs = d.evidenceRefs;
        if (!Array.isArray(refs) || refs.length === 0 || !refs.every(isNonEmptyString) || new Set(refs).size !== refs.length) {
            fail('bad_evidence_refs', 'evidenceRefs');
        }
    }

    const activationOk = Object.hasOwn(d, 'activation') && ACTIVATIONS.includes(d.activation);
    if (Object.hasOwn(d, 'activation') && !activationOk) fail('bad_activation', 'activation');
    const hasApproval = Object.hasOwn(d, 'approval');
    if (activationOk) {
        if (d.activation === 'approved' && !hasApproval) fail('approval_required', 'approval');
        if (d.activation === 'inactive' && hasApproval) fail('approval_forbidden', 'approval');
        if (stateOk && d.state === 'APPROVED_CONTRADICTION' && d.activation !== 'approved') {
            fail('contradiction_requires_approval', 'activation');
        }
    }
    if (hasApproval) checkApproval(d.approval, fail);

    if (Object.hasOwn(d, 'precedence')) {
        const p = d.precedence;
        if (!isObject(p)) fail('bad_precedence', 'precedence');
        else {
            for (const key of Object.keys(p).sort(compare)) if (!PRECEDENCE_KEYS.has(key)) fail('unknown_key', `precedence.${key}`);
            if (stateOk && !PRECEDENCE_STATES.has(d.state)) fail('precedence_not_allowed_for_state', 'precedence');
            if (!isNonEmptyString(p.winner)) fail('bad_precedence', 'precedence.winner');
            else if (claimsOk && !d.claims.includes(p.winner)) fail('precedence_winner_not_in_pair', 'precedence.winner');
            if (!isObject(p.scope)) fail('bad_precedence', 'precedence.scope');
            else {
                for (const key of Object.keys(p.scope).sort(compare)) if (!SCOPE_KEYS.has(key)) fail('unknown_key', `precedence.scope.${key}`);
                if (!isNonEmptyString(p.scope.sourceProfile)) fail('bad_precedence', 'precedence.scope.sourceProfile');
                else if (p.scope.sourceProfile !== d.sourceProfile) fail('precedence_scope_mismatch', 'precedence.scope.sourceProfile');
            }
        }
    }
    return { ok: errors.length === 0, errors };
}

function normalizeFirings(firings, known, claims) {
    if (!Array.isArray(firings) || isProxy(firings)) throw new TypeError('firings must be an array');
    if (firings.length > MAX_FIRINGS) throw new RangeError(`too many firings: ${firings.length} > ${MAX_FIRINGS}`);
    const palaceOf = new Map();
    for (const claim of claims ? listItems(claims, 'claims') : []) {
        const claimId = field(claim, 'claimId');
        if (isObject(claim) && typeof claimId === 'string') palaceOf.set(claimId, field(field(claim, 'relatedPalaces'), '0'));
    }
    const byClaim = new Map();
    for (const entry of listItems(firings, 'firings')) {
        const claimId = typeof entry === 'string' ? entry : field(entry, 'claimId');
        const palace = typeof entry === 'string' ? palaceOf.get(entry) : field(entry, 'palace');
        if (!isNonEmptyString(claimId)) throw new TypeError('each firing needs a claimId');
        if (!known.has(claimId)) throw new RangeError(`unknown claim ${claimId}`);
        if (!isNonEmptyString(palace)) throw new TypeError(`no palace for firing ${claimId}`);
        if (!byClaim.has(claimId)) byClaim.set(claimId, new Set());
        byClaim.get(claimId).add(palace);
    }
    return byClaim;
}

function indexDeclarations(declarations, known) {
    if (!Array.isArray(declarations) || isProxy(declarations)) throw new TypeError('declarations must be an array');
    const byPair = new Map();
    const seen = new Set();
    if (declarations.length > MAX_LIST) throw new RangeError('declarations is too long');
    for (let index = 0; index < declarations.length; index += 1) {
        // Each declaration is snapshotted once; validation and every later read use that snapshot only.
        const entry = ownData(declarations, String(index));
        const snap = entry.data && isObject(entry.value) ? snapshotData(entry.value, DECLARATION_LIMITS) : { ok: false };
        const d = snap.ok ? snap.value : null;
        const result = snap.ok ? checkDeclaration(d, known, undefined)
            : { ok: false, errors: [{ code: entry.data && !isObject(entry.value) ? 'not_object' : 'not_plain_data', path: '' }] };
        if (!result.ok) {
            const err = new TypeError(`invalid relation declaration ${d ? d.id : ''}`);
            err.errors = result.errors;
            throw err;
        }
        if (seen.has(d.id)) throw new TypeError(`duplicate relation declaration id ${d.id}`);
        seen.add(d.id);
        const key = d.claims.join('\u0000');
        const list = byPair.get(key) || [];
        if (list.some((other) => other.sourceProfile === d.sourceProfile)) {
            throw new TypeError(`two declarations for one pair and profile: ${d.id}`);
        }
        list.push(d);
        byPair.set(key, list);
    }
    return byPair;
}

/**
 * Diagnose every pair of distinct claims firing on one chart.
 *   firings: claim ids (palace looked up via options.claims) or { claimId, palace } entries.
 *   declarations: claim-relation/v1 records (validated; invalid input throws).
 *   options.knownClaimIds (required), options.claims (claim records: palace and profile; an
 *   approved contradiction is active only when both claims' sourceProfile is known and equals
 *   the declaration's, otherwise PROFILE_MISMATCH / PROFILE_UNVERIFIED and NONE),
 *   options.sourceProfile (only declarations of this profile are considered when given).
 * Returns pair records sorted by pair:
 *   { pair, sharedPalaces, structuralState, declarationId, declaredState, activeEffect, reasons }.
 */
export function diagnoseCoFiring(firings, declarations, options = {}) {
    // Options and claim records are read through own data descriptors only; an unreadable value is absent.
    const known = asIdSet(field(options, 'knownClaimIds'));
    if (!known) throw new TypeError('options.knownClaimIds is required');
    const claimRecords = field(options, 'claims');
    const sourceProfileOption = field(options, 'sourceProfile');
    const profileOf = new Map();
    for (const claim of claimRecords ? listItems(claimRecords, 'claims') : []) {
        const claimId = field(claim, 'claimId');
        if (isObject(claim) && typeof claimId === 'string') profileOf.set(claimId, field(claim, 'sourceProfile'));
    }
    // options.knownProfiles (optional): only these source profiles count as known; any other is unverified.
    const knownProfiles = asIdSet(field(options, 'knownProfiles'));
    if (knownProfiles) for (const [id, profile] of [...profileOf]) if (!knownProfiles.has(profile)) profileOf.delete(id);
    const byClaim = normalizeFirings(firings, known, claimRecords);
    const byPair = indexDeclarations(declarations, known);
    const ids = [...byClaim.keys()].sort(compare);
    const records = [];
    for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
            const pair = [ids[i], ids[j]];
            const sharedPalaces = [...byClaim.get(pair[0])].filter((p) => byClaim.get(pair[1]).has(p)).sort(compare);
            const samePalace = sharedPalaces.length > 0;
            // Structure alone can never settle a same-palace co-fire, and never declares a contradiction.
            const structuralState = samePalace ? 'UNRESOLVED' : 'DISTINCT_CONTEXT';
            const reasons = [samePalace ? 'same_palace_cofire' : 'different_palace_cofire'];
            const [profileA, profileB] = pair.map((id) => profileOf.get(id));
            if (profileA && profileB && profileA !== profileB) reasons.push('different_source_profiles_not_compared');

            let candidates = byPair.get(pair.join('\u0000')) || [];
            if (sourceProfileOption !== undefined) {
                if (candidates.some((d) => d.sourceProfile !== sourceProfileOption)) reasons.push('declaration_outside_profile_scope_ignored');
                candidates = candidates.filter((d) => d.sourceProfile === sourceProfileOption);
            }
            let declaration = null;
            if (candidates.length === 0) reasons.push('no_declaration');
            else if (candidates.length > 1) reasons.push('several_profile_declarations_select_a_profile');
            else declaration = candidates[0];

            let activeEffect = 'NONE';
            if (declaration && declaration.state === SPD) {
                // Resolved by profile selection (contract §4.4), never by an edge: no effect, ever.
                const profileMismatch = pair.some((id, i) => Boolean(profileOf.get(id)) && profileOf.get(id) !== declaration.claimProfiles[i]);
                if (profileMismatch) reasons.push('PROFILE_MISMATCH');
                if (declaration.activation !== 'approved') reasons.push('declaration_inactive_no_effect');
                reasons.push('source_profile_disagreement_never_active');
            } else if (declaration) {
                // A relation is source-scoped (contract §0, §4.1): it binds only when both claims are
                // known to belong to the declaration's profile. A cross-profile pair is a
                // SOURCE_PROFILE_DISAGREEMENT, which never yields a contradiction.
                const profileMismatch = Boolean(profileA && profileA !== declaration.sourceProfile)
                    || Boolean(profileB && profileB !== declaration.sourceProfile);
                const profileVerified = !profileMismatch && Boolean(profileA && profileB);
                if (profileMismatch) reasons.push('PROFILE_MISMATCH');
                if (declaration.activation !== 'approved') reasons.push('declaration_inactive_no_effect');
                else if (declaration.state !== 'APPROVED_CONTRADICTION') reasons.push('approved_declaration_no_contradiction_effect');
                else if (!samePalace) reasons.push('approved_contradiction_cross_palace_no_effect');
                else if (profileMismatch) reasons.push('approved_contradiction_profile_mismatch_no_effect');
                else if (!profileVerified) reasons.push('PROFILE_UNVERIFIED');
                else {
                    activeEffect = 'CONTRADICTION';
                    reasons.push('approved_contradiction_active');
                }
            }
            if (declaration && declaration.precedence) reasons.push('precedence_recorded_no_runtime_effect');
            records.push({
                pair,
                sharedPalaces,
                structuralState,
                declarationId: declaration ? declaration.id : null,
                declaredState: declaration ? declaration.state : null,
                activeEffect,
                reasons
            });
        }
    }
    return records;
}

const FILE_KEYS = new Set(['version', 'status', 'note', 'declarations', 'claimFormationCandidates', 'claimClauseCandidates', 'notEncoded']);
const FORMATION_KEYS = new Set(['id', 'candidateRef', 'claim', 'formation', 'state', 'stateReason', 'contractClass', 'claimSourceProfile', 'formationSourceProfile', 'evidenceRefs', 'activation']);
// Why a formation candidate's relation state is UNRESOLVED regardless of its contract class.
export const FORMATION_STATE_REASON = 'NO_FORMATION_EDGE_TYPE';
const CLAUSE_KEYS = new Set(['id', 'candidateRef', 'claim', 'clause', 'state', 'contractClass', 'sourceProfile', 'evidenceRefs', 'activation']);
const NOT_ENCODED_KEYS = new Set(['candidateRef', 'pairs', 'reason']);
const CONTRACT_CLASSES = new Set(['COMPLEMENTARY', 'DIFFERENT_CONTEXT', 'UNRESOLVED', 'GENUINE_CONTRADICTION', 'SOURCE_PROFILE_DISAGREEMENT']);
const CANDIDATE_REF = /^C\d+$/;

function checkRecord(record, path, allowed, fail) {
    if (!isObject(record)) return fail('not_object', path), false;
    for (const key of Object.keys(record).sort(compare)) if (!allowed.has(key)) fail('unknown_key', `${path}.${key}`);
    for (const key of allowed) if (!Object.hasOwn(record, key)) fail('missing_field', `${path}.${key}`);
    return true;
}

/**
 * Validate a proposed-relations document. A proposed file may contain nothing approved:
 * every declaration and candidate must be inactive, and no APPROVED_CONTRADICTION may appear.
 */
export function validateProposedRelations(input, options = {}) {
    const errors = [];
    const fail = (code, path) => errors.push({ code, path });
    if (!isObject(input)) return { ok: false, errors: [{ code: 'not_object', path: '' }] };
    const knownClaims = asIdSet(field(options, 'knownClaimIds'));
    const knownFormations = asIdSet(field(options, 'knownFormationIds'));
    const snap = snapshotData(input, PROPOSED_LIMITS);
    if (!snap.ok) return { ok: false, errors: [{ code: 'not_plain_data', path: '$' }] };
    const doc = snap.value;
    checkRecord(doc, '$', FILE_KEYS, fail);
    if (doc.version !== PROPOSED_RELATIONS_VERSION) fail('bad_version', '$.version');
    if (doc.status !== 'proposed_inactive') fail('bad_status', '$.status');
    const ids = new Set();
    const refs = new Set();
    const track = (record, path) => {
        if (ids.has(record.id)) fail('duplicate_id', `${path}.id`);
        ids.add(record.id);
        if (record.candidateRef !== undefined) {
            if (!CANDIDATE_REF.test(String(record.candidateRef))) fail('bad_candidate_ref', `${path}.candidateRef`);
            else if (refs.has(record.candidateRef)) fail('duplicate_candidate_ref', `${path}.candidateRef`);
            refs.add(record.candidateRef);
        }
    };
    const list = (key) => (Array.isArray(doc[key]) ? doc[key] : (fail('not_array', `$.${key}`), []));

    list('declarations').forEach((d, i) => {
        const path = `$.declarations[${i}]`;
        const result = checkDeclaration(d, knownClaims, undefined);
        for (const e of result.errors) fail(e.code, e.path ? `${path}.${e.path}` : path);
        if (!isObject(d)) return;
        if (d.activation !== 'inactive') fail('proposed_must_be_inactive', `${path}.activation`);
        if (d.state === 'APPROVED_CONTRADICTION') fail('proposed_cannot_be_contradiction', `${path}.state`);
        track(d, path);
    });
    const candidate = (key, allowed, check) => list(key).forEach((c, i) => {
        const path = `$.${key}[${i}]`;
        if (!checkRecord(c, path, allowed, fail)) return;
        if (!(typeof c.id === 'string' && ID_PATTERN.test(c.id))) fail('bad_id', `${path}.id`);
        if (!isNonEmptyString(c.claim)) fail('bad_claim', `${path}.claim`);
        else if (knownClaims && !knownClaims.has(c.claim)) fail('unknown_claim', `${path}.claim`);
        if (!RELATION_STATES.includes(c.state) || c.state === 'APPROVED_CONTRADICTION') fail('bad_state', `${path}.state`);
        if (!CONTRACT_CLASSES.has(c.contractClass)) fail('bad_contract_class', `${path}.contractClass`);
        if (!Array.isArray(c.evidenceRefs) || !c.evidenceRefs.length || !c.evidenceRefs.every(isNonEmptyString)) fail('bad_evidence_refs', `${path}.evidenceRefs`);
        if (c.activation !== 'inactive') fail('proposed_must_be_inactive', `${path}.activation`);
        check(c, path);
        track(c, path);
    });
    candidate('claimFormationCandidates', FORMATION_KEYS, (c, path) => {
        // A formation target has no runtime edge type (CLAIM_SEMANTICS_CONTRACT §4.3), so the
        // relation stays UNRESOLVED here whatever its contract class.
        if (c.state !== 'UNRESOLVED') fail('formation_candidate_must_be_unresolved', `${path}.state`);
        if (c.stateReason !== FORMATION_STATE_REASON) fail('bad_state_reason', `${path}.stateReason`);
        if (!isNonEmptyString(c.formation)) fail('bad_formation', `${path}.formation`);
        else if (knownFormations && !knownFormations.has(c.formation)) fail('unknown_formation', `${path}.formation`);
        for (const key of ['claimSourceProfile', 'formationSourceProfile']) if (!isNonEmptyString(c[key])) fail('bad_source_profile', `${path}.${key}`);
    });
    candidate('claimClauseCandidates', CLAUSE_KEYS, (c, path) => {
        // A clause of the claim's own source entry shares its profile: no disagreement across profiles.
        if (c.state === SPD) fail('clause_candidate_single_profile', `${path}.state`);
        if (!(typeof c.clause === 'string' && ID_PATTERN.test(c.clause))) fail('bad_clause', `${path}.clause`);
        if (!isNonEmptyString(c.sourceProfile)) fail('bad_source_profile', `${path}.sourceProfile`);
    });
    list('notEncoded').forEach((n, i) => {
        const path = `$.notEncoded[${i}]`;
        if (!isObject(n)) return fail('not_object', path);
        for (const key of Object.keys(n).sort(compare)) if (!NOT_ENCODED_KEYS.has(key)) fail('unknown_key', `${path}.${key}`);
        if (!CANDIDATE_REF.test(String(n.candidateRef))) fail('bad_candidate_ref', `${path}.candidateRef`);
        else if (refs.has(n.candidateRef)) fail('duplicate_candidate_ref', `${path}.candidateRef`);
        refs.add(n.candidateRef);
        if (!isNonEmptyString(n.reason)) fail('missing_field', `${path}.reason`);
        if (n.pairs !== undefined && (!Array.isArray(n.pairs) || !n.pairs.every((p) => Array.isArray(p) && p.length === 2
            && p.every((id) => isNonEmptyString(id) && (!knownClaims || knownClaims.has(id))) && compare(p[0], p[1]) < 0))) {
            fail('bad_pairs', `${path}.pairs`);
        }
    });
    return { ok: errors.length === 0, errors };
}
