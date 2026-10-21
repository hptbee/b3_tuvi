// Internal claim-relation diagnostics (docs/engineering/semantic-engine/C_CONTRADICTION.md).
//
// Pure functions. Nothing here is imported by the interpretation pipeline, synthesis or
// whole-chart roll-up, and nothing here changes their contradiction behaviour (the only runtime
// edge stays a stored `contradicts` on a claim, pipeline.js:69/:113). This module:
//   - validates versioned relation declarations (`claim-relation/v1`);
//   - diagnoses which co-firing claim pairs on one chart are structurally ambiguous;
//   - never declares a contradiction from structure, never picks a winner.
// A pair's activeEffect is 'CONTRADICTION' only for an approved APPROVED_CONTRADICTION
// declaration on a same-palace co-fire; every other combination is 'NONE'.

export const RELATION_DECLARATION_VERSION = 'claim-relation/v1';
export const PROPOSED_RELATIONS_VERSION = 'claim-relations-proposed/v1';
export const RELATION_STATES = Object.freeze(['COMPLEMENTARY', 'DISTINCT_CONTEXT', 'UNRESOLVED', 'APPROVED_CONTRADICTION']);
export const ACTIVATIONS = Object.freeze(['inactive', 'approved']);
export const ACTIVE_EFFECTS = Object.freeze(['NONE', 'CONTRADICTION']);

const DECLARATION_KEYS = new Set(['version', 'id', 'claims', 'state', 'sourceProfile', 'evidenceRefs', 'activation', 'approvalRef', 'precedence']);
const REQUIRED_KEYS = ['version', 'id', 'claims', 'state', 'sourceProfile', 'evidenceRefs', 'activation'];
const PRECEDENCE_KEYS = new Set(['winner', 'scope']);
const SCOPE_KEYS = new Set(['sourceProfile']);
// Precedence (specific-over-general) is the documented remedy only for DISTINCT_CONTEXT
// (CONTRADICTION_FRAMEWORK §3.1). A contradiction never selects a winner (engine/contradiction.js).
const PRECEDENCE_STATES = new Set(['DISTINCT_CONTEXT']);
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0 && value === value.trim();
// Code-unit order: locale independent, so sorting is deterministic on every host.
const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

function asIdSet(ids) {
    if (ids === undefined || ids === null) return null;
    if (ids instanceof Set) return ids;
    if (Array.isArray(ids)) return new Set(ids);
    throw new TypeError('knownClaimIds must be an array or a Set');
}

/**
 * Validate one relation declaration. Returns { ok, errors: [{ code, path }] } in check order.
 * options.knownClaimIds (array or Set), when given, must contain both claims and the winner.
 */
export function validateRelationDeclaration(d, options = {}) {
    const errors = [];
    const fail = (code, path) => errors.push({ code, path });
    if (!isObject(d)) {
        fail('not_object', '');
        return { ok: false, errors };
    }
    const known = asIdSet(options.knownClaimIds);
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
    if (Object.hasOwn(d, 'evidenceRefs')) {
        const refs = d.evidenceRefs;
        if (!Array.isArray(refs) || refs.length === 0 || !refs.every(isNonEmptyString) || new Set(refs).size !== refs.length) {
            fail('bad_evidence_refs', 'evidenceRefs');
        }
    }

    const activationOk = Object.hasOwn(d, 'activation') && ACTIVATIONS.includes(d.activation);
    if (Object.hasOwn(d, 'activation') && !activationOk) fail('bad_activation', 'activation');
    if (activationOk) {
        const hasRef = Object.hasOwn(d, 'approvalRef');
        if (d.activation === 'approved') {
            if (!hasRef) fail('approval_ref_required', 'approvalRef');
            else if (!isNonEmptyString(d.approvalRef)) fail('bad_approval_ref', 'approvalRef');
        } else if (hasRef) fail('approval_ref_forbidden', 'approvalRef');
        if (stateOk && d.state === 'APPROVED_CONTRADICTION' && d.activation !== 'approved') {
            fail('contradiction_requires_approval', 'activation');
        }
    } else if (Object.hasOwn(d, 'approvalRef') && !isNonEmptyString(d.approvalRef)) fail('bad_approval_ref', 'approvalRef');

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
    if (!Array.isArray(firings)) throw new TypeError('firings must be an array');
    const palaceOf = new Map();
    for (const claim of claims || []) {
        if (isObject(claim) && typeof claim.claimId === 'string') palaceOf.set(claim.claimId, claim.relatedPalaces?.[0]);
    }
    const byClaim = new Map();
    for (const entry of firings) {
        const claimId = typeof entry === 'string' ? entry : entry?.claimId;
        const palace = typeof entry === 'string' ? palaceOf.get(entry) : entry?.palace;
        if (!isNonEmptyString(claimId)) throw new TypeError('each firing needs a claimId');
        if (!known.has(claimId)) throw new RangeError(`unknown claim ${claimId}`);
        if (!isNonEmptyString(palace)) throw new TypeError(`no palace for firing ${claimId}`);
        if (!byClaim.has(claimId)) byClaim.set(claimId, new Set());
        byClaim.get(claimId).add(palace);
    }
    return byClaim;
}

function indexDeclarations(declarations, known) {
    if (!Array.isArray(declarations)) throw new TypeError('declarations must be an array');
    const byPair = new Map();
    const seen = new Set();
    for (const d of declarations) {
        const result = validateRelationDeclaration(d, { knownClaimIds: known });
        if (!result.ok) {
            const err = new TypeError(`invalid relation declaration ${isObject(d) ? d.id : ''}`);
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
 *   options.knownClaimIds (required), options.claims (claim records: palace and profile),
 *   options.sourceProfile (only declarations of this profile are considered when given).
 * Returns pair records sorted by pair:
 *   { pair, sharedPalaces, structuralState, declarationId, declaredState, activeEffect, reasons }.
 */
export function diagnoseCoFiring(firings, declarations, options = {}) {
    const known = asIdSet(options.knownClaimIds);
    if (!known) throw new TypeError('options.knownClaimIds is required');
    const profileOf = new Map();
    for (const claim of options.claims || []) {
        if (isObject(claim) && typeof claim.claimId === 'string') profileOf.set(claim.claimId, claim.sourceProfile);
    }
    const byClaim = normalizeFirings(firings, known, options.claims);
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
            if (options.sourceProfile !== undefined) {
                if (candidates.some((d) => d.sourceProfile !== options.sourceProfile)) reasons.push('declaration_outside_profile_scope_ignored');
                candidates = candidates.filter((d) => d.sourceProfile === options.sourceProfile);
            }
            let declaration = null;
            if (candidates.length === 0) reasons.push('no_declaration');
            else if (candidates.length > 1) reasons.push('several_profile_declarations_select_a_profile');
            else declaration = candidates[0];

            let activeEffect = 'NONE';
            if (declaration) {
                if (declaration.activation !== 'approved') reasons.push('declaration_inactive_no_effect');
                else if (declaration.state !== 'APPROVED_CONTRADICTION') reasons.push('approved_declaration_no_contradiction_effect');
                else if (!samePalace) reasons.push('approved_contradiction_cross_palace_no_effect');
                else {
                    activeEffect = 'CONTRADICTION';
                    reasons.push('approved_contradiction_active');
                }
                if (declaration.precedence) reasons.push('precedence_recorded_no_runtime_effect');
            }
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
const FORMATION_KEYS = new Set(['id', 'candidateRef', 'claim', 'formation', 'state', 'contractClass', 'claimSourceProfile', 'formationSourceProfile', 'evidenceRefs', 'activation']);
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
export function validateProposedRelations(doc, options = {}) {
    const errors = [];
    const fail = (code, path) => errors.push({ code, path });
    if (!isObject(doc)) return { ok: false, errors: [{ code: 'not_object', path: '' }] };
    const knownClaims = asIdSet(options.knownClaimIds);
    const knownFormations = asIdSet(options.knownFormationIds);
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
        const result = validateRelationDeclaration(d, { knownClaimIds: knownClaims });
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
        if (!isNonEmptyString(c.formation)) fail('bad_formation', `${path}.formation`);
        else if (knownFormations && !knownFormations.has(c.formation)) fail('unknown_formation', `${path}.formation`);
        for (const key of ['claimSourceProfile', 'formationSourceProfile']) if (!isNonEmptyString(c[key])) fail('bad_source_profile', `${path}.${key}`);
    });
    candidate('claimClauseCandidates', CLAUSE_KEYS, (c, path) => {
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
