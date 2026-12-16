// D2-FORMATION-AUTHORITY/v1 (option D2-C/v1). INERT and structural only: no meaning, polarity, strength, grade, score or sentence exists
// in any output, and no module in backend/src imports this file. D2_NOT_ADOPTED is on every result unless MDC-D2/1#D2-STRUCT is active in
// the AUTHORITY_V2 lane of a genuine capability, which no record, pin or scope extension allows today. Pure (no fs/env/clock/network).
import { classifyApplicability } from '../interpretationV3/applicability.js';
import { mergeReadings, capBySource, isPositive, kleeneOr } from '../formationsV3/status.js';
import { createHash } from 'node:crypto';
import { INTERPRETATION_HOLD, PUBLICATION, v2ActiveStagedKeys } from './d245Contracts.js';
import { DK } from './contracts.js';

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const isStr = (v) => typeof v === 'string' && v.length > 0;
const uniq = (a) => [...new Set(a)];
const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';

// ---- D2-R1 definition identity ----------------------------------------------------------------------------------
export const DEFINITION_IDENTITY_FIELDS = Object.freeze(['formationId', 'definitionId', 'sourceId', 'editionId', 'locator', 'passageDigest', 'definitionDigest']);

export function definitionIdentity(def) {
    const missing = DEFINITION_IDENTITY_FIELDS.filter((f) => !isStr(def?.[f]));
    return deepFreeze({ ok: missing.length === 0, key: missing.length === 0 ? DEFINITION_IDENTITY_FIELDS.map((f) => def[f]).join('|') : null, missing });
}
// ---- D2P-2 (MDC-D2/1 S2, NOT adopted) definition digest ------------------------------------------------------------
const canonical = (v) => (Array.isArray(v) ? v.map(canonical) : v !== null && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])])) : v);
/** Proposed D2-R1 definitionDigest: sha256 of the UTF-8 JSON of the frozen definition with every object key sorted, recursively. */
export const definitionDigestV1 = (def) => createHash('sha256').update(JSON.stringify(canonical(def)), 'utf8').digest('hex');

/** Narrow D2P-3 Tier-1 tie-break allowlist strictly keyed by exact (definitionId, definitionDigestV1). Unlocked ONLY under genuine AUTHORITY_V2 MDC-D2P3/1#D2P-3. */
export const D2P3_TIER1_ALLOWLIST = deepFreeze({
    'FD-V07A': '8efc1e4d77394a4b83a29221a76565129db1a43a11737274cb1cf4041cbf967f',
    'FD-V12A': '3f8bc2004c2dbfc3e42a16afdb3bbd9072e5c7c6269e8cfc54f717732b4c3f8d',
    'FD-V55A': '3d6aa31077f2a0d57d98af6b4bf862d84609b1511d8b115840f54df2bdeef9f5',
});

const canonicalDefDigest = (def) => {
    if (!def || typeof def !== 'object') return null;
    if (Object.hasOwn(def, 'definitionDigestV1')) {
        const { definitionDigestV1: _omit, ...core } = def;
        return definitionDigestV1(core);
    }
    return definitionDigestV1(def);
};

export const SCOPE006_DECISION_KEYS = Object.freeze([
    DK.S6_D2P3_EXT,
    DK.S6_D2P5_HOIHOP,
    DK.S6_D2P7_PREFACE,
    DK.S6_D2P8_OPS,
    DK.S6_D1_MENH,
    DK.S6_D3_NATAL,
    DK.S6_SP01_KONG,
    DK.S6_EXT07_OFFSET,
]);

export const SCOPE006_BANNED_CONVENTIONS = Object.freeze(['CONV-CHIEU-ZONE', 'CONV-HOP-CHIEU-ZONE']);

/**
 * Exact (definitionId, definitionDigestV1) allowlists per Scope-006 capability key.
 * All 8 Scope-006 keys remain INERT unless active in AUTHORITY_V2 via a genuine pinned record.
 * dinggui-08 (CW-62) is intentionally held out of S6-D2P3-EXT and S6-EXT07-OFFSET pending explicit Owner adjudication.
 */
export const SCOPE006_KEY_ALLOWLISTS = deepFreeze({
    [DK.S6_D2P3_EXT]: {
        'W3-DISP-20-PATTERNS_21': '50568125cc75946dc7ca0e6dc1a9cb8e54ca3dd8d128f0119acad3ef01fff533',
        'W3-DISP-21-PATTERNS_27': 'a102942432fa022e5068b14f43dc8f4c7a6221774e18147b5b6a14faa779ad53',
        'W3-DISP-23-DINGGUI_25': '3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674',
        'W3-DISP-24-DINGFU_02': '923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5',
        'W3-PURE-06-DINGFU-03': '838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8',
    },
    [DK.S6_D2P5_HOIHOP]: {
        'FD-P3-27': 'a39e3b5bb621b6f1aba0df8c7deb5ebf7f5e890cfb69bc961a6ef869100e9170',
        'FD-06': 'c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672',
    },
    [DK.S6_D2P7_PREFACE]: {
        'FD-03': 'ddb6ef350f536b8304349d445d5b6655b750c76cfa32a1f35ab026b47b4f8b52',
        'FD-P3-33': '21c6f26c122365b4ea306871bd76958ee5236af111fdc9e299c882bc3d658ea6',
        'W3-DISP-24-DINGFU_02': '923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5',
        'W3-P5B-MINGW1-COMBO_58': 'f01978bf6a28471ae60b196884719956d0816eadfc2fc228fd57f2cc26333e0c',
    },
    [DK.S6_D2P8_OPS]: {
        'W3-GATED-01-COMBO_15': 'eb92adc9429cab4db0aef929d0ce82464d8ce5c220bfc12ddbbc4eb7638a5235',
        'W3-GATED-02-COMBO_44': '6fd0861b1c04743166cb6265e48bca501464c9e1ece89eaf1bb285efd1ef10be',
        'W3-GATED-04-DINGGUI-01': 'ad587feb923828bb098d7cf3517bb5d4963008272c6b6ef8dc2b6628e5b6f4ea',
        'W3-GATED-07-DINGPIN-05': '337006f2a0baac340b65fd156f404c937a3b265fe6ce6fc3fe3513c472c4ba9c',
        'W3-GATED-09-DINGPIN-08': 'a7f2f96340842f05ad33f42e3271d88dcbb68f2f64a501377c28361c5294fad6',
        'W3-P5B-MINGW1-COMBO_57': '28062df1caf0e409c74558c6d20c916fc09559281e48ebf7137056f3cca40a84',
        'W3-P5B-MINGW1-COMBO_58': 'f01978bf6a28471ae60b196884719956d0816eadfc2fc228fd57f2cc26333e0c',
    },
    [DK.S6_D1_MENH]: {
        'W3-GATED-05-DINGGUI-22': 'cba82aac6c4faf416802c4be6b7417dcef3acd88e7b019f17224b71408df573b',
        'W3-GATED-08-DINGPIN-06': '194b8c0df144001b639f7e6e105e1a48247d908190f1e2413ef436cbeb90f0b9',
        'W3-P5B-MINGW1-COMBO_58': 'f01978bf6a28471ae60b196884719956d0816eadfc2fc228fd57f2cc26333e0c',
    },
    [DK.S6_D3_NATAL]: {
        'W3-GATED-01-COMBO_15': 'eb92adc9429cab4db0aef929d0ce82464d8ce5c220bfc12ddbbc4eb7638a5235',
        'W3-GATED-02-COMBO_44': '6fd0861b1c04743166cb6265e48bca501464c9e1ece89eaf1bb285efd1ef10be',
        'W3-GATED-05-DINGGUI-22': 'cba82aac6c4faf416802c4be6b7417dcef3acd88e7b019f17224b71408df573b',
        'W3-GATED-09-DINGPIN-08': 'a7f2f96340842f05ad33f42e3271d88dcbb68f2f64a501377c28361c5294fad6',
        'W3-DISP-23-DINGGUI_25': '3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674',
        'W3-P5B-MINGW1-COMBO_57': '28062df1caf0e409c74558c6d20c916fc09559281e48ebf7137056f3cca40a84',
        'W3-P5B-MINGW1-COMBO_58': 'f01978bf6a28471ae60b196884719956d0816eadfc2fc228fd57f2cc26333e0c',
    },
    [DK.S6_SP01_KONG]: {
        'W3-GATED-03-COMBO_45': '7b771e66a40c5c0d8805faf7ea12cbe9d133eb50b01e0f8f2129eb10d08f0de9',
        'W3-GATED-04-DINGGUI-01': 'ad587feb923828bb098d7cf3517bb5d4963008272c6b6ef8dc2b6628e5b6f4ea',
        'W3-GATED-06-DINGPIN-01': '4abe93d75d5792dca7014e48a30b2245f9fd078fc6f650770617e10354b709d5',
    },
    [DK.S6_EXT07_OFFSET]: {
        'W3-DISP-24-DINGFU_02': '923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5',
    },
});

export function isScope006CapabilityAuthorized(decisionKey, definition, authority = null, ctx = {}) {
    if (!SCOPE006_DECISION_KEYS.includes(decisionKey)) return false;
    if (!definition || typeof definition !== 'object' || !isStr(definition.definitionId)) return false;
    if (ctx.usage !== undefined && ctx.usage !== 'source_bound') return false;
    if (definition.usage !== undefined && definition.usage !== 'source_bound') return false;
    if (ctx.isD5TuTuc === true || definition.formationId === 'combo_32' || definition.definitionId === 'FD-02') return false;
    if (ctx.brContest === true || ctx.nonMenhBrightness === true || ctx.hasBreakingOrBeneficUndefinedSet === true) return false;
    if (decisionKey === DK.S6_SP01_KONG && ctx.markersKnown !== true) return false;
    const convs = Array.isArray(ctx.conventions) ? ctx.conventions : [];
    if (convs.some((c) => SCOPE006_BANNED_CONVENTIONS.includes(c))) return false;
    const ops = opsOf([definition.condition ?? null, definition.exclusion ?? null, definition.readings ?? [], definition.exclusions ?? [], definition.schoolProfiles ?? null]);
    for (const banned of SCOPE006_BANNED_CONVENTIONS) if (ops.has(`convention:${banned}`)) return false;
    if (!v2ActiveStagedKeys(authority).has(decisionKey)) return false;
    const table = SCOPE006_KEY_ALLOWLISTS[decisionKey];
    const expected = Object.hasOwn(table, definition.definitionId) ? table[definition.definitionId] : null;
    if (!expected) return false;
    return canonicalDefDigest(definition) === expected;
}

export function evaluateScope006AuthorityGates({
    definition,
    authority = null,
    markersKnown = false,
    brContest = false,
    nonMenhBrightness = false,
    hasBreakingOrBeneficUndefinedSet = false,
    isD5TuTuc = false,
    conventions = [],
    usage = 'source_bound',
} = {}) {
    const activeKeys = v2ActiveStagedKeys(authority);
    const ops = opsOf([definition?.condition ?? null, definition?.exclusion ?? null, definition?.readings ?? [], definition?.exclusions ?? [], definition?.schoolProfiles ?? null]);
    const failClosedReasons = [];
    for (const banned of SCOPE006_BANNED_CONVENTIONS) {
        if (ops.has(`convention:${banned}`) || (Array.isArray(conventions) && conventions.includes(banned))) {
            failClosedReasons.push(`CONVENTION_PERMANENTLY_UNAPPROVED:${banned}`);
        }
    }
    if (hasBreakingOrBeneficUndefinedSet) failClosedReasons.push('UNDEFINED_SET_BREAKING_OR_BENEFIC_BLOCKED');
    if (brContest) failClosedReasons.push('BR_CONTEST_UNRESOLVED');
    if (nonMenhBrightness) failClosedReasons.push('NON_MENH_BRIGHTNESS_BLOCKED');
    if (markersKnown !== true) failClosedReasons.push('MARKERS_KNOWN_FALSE');
    if (isD5TuTuc || ops.has('no_major') || definition?.formationId === 'combo_32' || definition?.definitionId === 'FD-02') {
        failClosedReasons.push('D5_TU_TUC_OUT_OF_SCOPE');
    }
    const perKey = {};
    for (const k of SCOPE006_DECISION_KEYS) {
        const allowlisted = isStr(definition?.definitionId)
            && Object.hasOwn(SCOPE006_KEY_ALLOWLISTS[k], definition.definitionId)
            && canonicalDefDigest(definition) === SCOPE006_KEY_ALLOWLISTS[k][definition.definitionId];
        const keyActive = activeKeys.has(k);
        const authorized = isScope006CapabilityAuthorized(k, definition, authority, {
            markersKnown,
            brContest,
            nonMenhBrightness,
            hasBreakingOrBeneficUndefinedSet,
            isD5TuTuc,
            conventions,
            usage,
        });
        perKey[k] = { keyActive, allowlisted, authorized };
    }
    const anyAuthorized = Object.values(perKey).some((x) => x.authorized);
    return deepFreeze({
        definitionId: isStr(definition?.definitionId) ? definition.definitionId : null,
        definitionDigestV1: definition ? canonicalDefDigest(definition) : null,
        authorized: anyAuthorized && failClosedReasons.length === 0,
        perKey,
        failClosedReasons: uniq(failClosedReasons),
        publication: PUBLICATION,
        interpretation: INTERPRETATION_HOLD,
        interpretationAllowed: false,
    });
}

/** True iff usage is source_bound, MDC-D2P3/1#D2P-3 is active in AUTHORITY_V2, definition is a full frozen definition with readings whose definitionDigestV1 matches the exact allowlist, and formulaComparison is not CONFLICT. */
export function isD2P3Tier1Allowed(definition, authority = null, { usage = 'source_bound' } = {}) {
    if (usage !== 'source_bound') return false;
    if (!definition || typeof definition !== 'object' || definition.formulaComparison === 'CONFLICT') return false;
    if (definition.usage !== undefined && definition.usage !== 'source_bound') return false;
    if (!Array.isArray(definition.readings) || definition.readings.length === 0) return false;
    const expected = Object.hasOwn(D2P3_TIER1_ALLOWLIST, definition.definitionId) ? D2P3_TIER1_ALLOWLIST[definition.definitionId] : null;
    if (!expected || !v2ActiveStagedKeys(authority).has(DK.D2P_3)) return false;
    return definitionDigestV1(definition) === expected;
}

/** Binds an identity-level policy definition to an exact full frozen formation definition for D2P-3 without weakening SEC-01/SEC-02. */
function isD2P3AllowedForPolicy(definition, fullDefinition, authority, usage) {
    if (fullDefinition !== null && fullDefinition !== undefined) {
        if (!isD2P3Tier1Allowed(fullDefinition, authority, { usage })) return false;
        if (!definition || typeof definition !== 'object' || definition.formulaComparison === 'CONFLICT') return false;
        return definition.formationId === fullDefinition.formationId
            && definition.definitionId === fullDefinition.definitionId
            && definition.sourceId === fullDefinition.source?.sourceId
            && definition.editionId === fullDefinition.source?.editionId
            && definition.locator === fullDefinition.source?.locator
            && definition.passageDigest === fullDefinition.source?.passageDigest
            && definition.definitionDigest === definitionDigestV1(fullDefinition);
    }
    return isD2P3Tier1Allowed(definition, authority, { usage });
}

/** Same definition only when all seven identity fields are equal. Never by name, alias or text. */
export function sameDefinition(a, b) {
    const ia = definitionIdentity(a), ib = definitionIdentity(b);
    return ia.ok && ib.ok && DEFINITION_IDENTITY_FIELDS.every((f) => a[f] === b[f]);
}

/** D2-R2: research decision CONFLICT, formulaComparison CONFLICT, non-null readingRelation or an open dispute. */
export function definitionDisputed(def) {
    return def?.researchDecision === 'CONFLICT' || def?.formulaComparison === 'CONFLICT'
        || (def?.readingRelation !== null && def?.readingRelation !== undefined)
        || (Array.isArray(def?.openDisputes) && def.openDisputes.length > 0);
}

// ---- D2-R4 / D2-R5 per-reading status ---------------------------------------------------------------------------
const tri = (s) => (s === M || s === N ? s : U);
/**
 * conditionStatus: MATCH|NO_MATCH|UNRESOLVED. exclusions: [{defined:boolean, status}]; an exclusion with defined !== true is UNRESOLVED whatever its status
 * (its operand set, zone or star list is not defined in the source). qualifiers: [{status}]; consulted only when the base is APPLIES or UNRESOLVED.
 */
export function d2ReadingStatus({ conditionStatus, exclusions = [], qualifiers = [] } = {}) {
    const reasonCodes = [];
    const effective = exclusions.map((e) => (e?.defined === true ? tri(e.status) : U));
    const undefinedPresent = exclusions.some((e) => e?.defined !== true);
    const combined = effective.length ? kleeneOr(effective) : null;
    const base = classifyApplicability(conditionStatus, combined);
    let status = base;
    if (undefinedPresent && conditionStatus !== N && base !== 'EXCLUDED' && base !== 'NOT_EVALUABLE') { status = 'UNRESOLVED'; reasonCodes.push('BREAKING_CONDITION_UNDEFINED'); }
    if (status === 'DOES_NOT_APPLY') reasonCodes.push('CONDITION_NOT_MET');
    if (status === 'EXCLUDED') reasonCodes.push('BREAKING_CONDITION_MET');
    if (base === 'NOT_EVALUABLE') reasonCodes.push('INPUT_NOT_EVALUABLE');
    if (status === 'UNRESOLVED' && !reasonCodes.length) reasonCodes.push('CONDITION_UNRESOLVED');
    // D2-R5 (evaluate.js:92-102): consulted only on a base of APPLIES or UNRESOLVED; a qualifier can only lower to UNRESOLVED, never raise.
    if (base === 'APPLIES' || base === 'UNRESOLVED') {
        const q = qualifiers.map((x) => tri(x?.status));
        if (q.includes(U)) reasonCodes.push('QUALIFIER_UNRESOLVED');
        if (q.includes(M)) reasonCodes.push('QUALIFIER_EFFECT_REQUIRES_D2');
        if (q.includes(U) || q.includes(M)) status = 'UNRESOLVED';
    }
    return deepFreeze({ status, reasonCodes: uniq(reasonCodes), qualifierEffect: 'NOT_AUTHORIZED' });
}

// ---- D2-R2 / R4 / R8 policy -------------------------------------------------------------------------------------
export function applyD2Policy({ definition, fullDefinition = null, readings = [], readingRelation = null, conventions = [], evidenceState, usage = 'source_bound', authority = null } = {}) {
    // Inert until MDC-D2/1#D2-STRUCT is active in the AUTHORITY_V2 lane of a genuine capability (no record or scope exists today).
    const structAdopted = v2ActiveStagedKeys(authority).has(DK.D2_STRUCT);
    const reasonCodes = structAdopted ? [] : ['D2_NOT_ADOPTED'];
    const identity = definitionIdentity(definition);
    let status;
    // (a) merge readings exactly like formationsV3 mergeReadings: no winner.
    if (!readings.length) { status = 'UNRESOLVED'; reasonCodes.push('NO_READINGS'); }
    else {
        const merged = mergeReadings(readings.map((r) => r.status), readingRelation ?? definition?.readingRelation ?? null);
        status = merged.status; reasonCodes.push(...merged.reasonCodes);
    }
    // (b) conventions (as status.js mergeConventionOutcomes): a decisive unapproved one gives UNRESOLVED, but a CONTESTED reading merge stays
    // CONTESTED (the declared contradiction is never hidden); a positive that depends on an approved decisive convention is APPLIES_UNDER_CONVENTION;
    // non-decisive ones are disclosed.
    const disclosedConventions = conventions.filter((c) => c?.decisive !== true).map((c) => c.id);
    const decisive = conventions.filter((c) => c?.decisive === true);
    for (const c of decisive) if (c.approved !== true) { reasonCodes.push(`CONVENTION_UNAPPROVED:${c.id}`); if (status !== 'CONTESTED') status = 'UNRESOLVED'; }
    if (status === 'APPLIES' && decisive.length && decisive.every((c) => c.approved === true)) status = 'APPLIES_UNDER_CONVENTION';
    // (c) source evidence (capBySource) and research decisions (D2-R8).
    const d2p3Allowed = isD2P3AllowedForPolicy(definition, fullDefinition, authority, usage);
    const effectiveEvidence = d2p3Allowed && evidenceState === 'CONFLICT' ? 'COMPLETE' : evidenceState;
    const capped = capBySource(status, effectiveEvidence, usage);
    status = capped.status; reasonCodes.push(...capped.reasonCodes);
    if (['PASSAGE_NOT_LOCATED', 'CONFLICT', 'UNRESOLVED'].includes(definition?.researchDecision) && isPositive(status)
        && !(d2p3Allowed && definition?.researchDecision === 'CONFLICT')) {
        status = 'UNRESOLVED'; reasonCodes.push(definition.researchDecision === 'CONFLICT' ? 'DEFINITION_DISPUTE' : 'SOURCE_EVIDENCE_INCOMPLETE');
    }
    // (d) D2-R2: a disputed definition is never positive; negatives keep their status.
    const disputed = d2p3Allowed
        ? (definition?.formulaComparison === 'CONFLICT'
            || (definition?.readingRelation !== null && definition?.readingRelation !== undefined)
            || (Array.isArray(definition?.openDisputes) && definition.openDisputes.length > 0))
        : definitionDisputed(definition);
    if (disputed && isPositive(status)) { status = 'UNRESOLVED'; reasonCodes.push('DEFINITION_DISPUTE'); }
    if (!identity.ok) { status = 'UNRESOLVED'; reasonCodes.push('DEFINITION_IDENTITY_INCOMPLETE'); }
    // (e) gate: while D-2 is not adopted, no positive status is ever released. Adoption keeps it, as a structural status only.
    const prospectiveStatus = status;
    if (isPositive(status) && !structAdopted) status = 'UNRESOLVED';
    return deepFreeze({
        status, prospectiveStatus, reasonCodes: uniq(reasonCodes), disclosedConventions, identity, structuralOnly: true,
        meaning: null, polarity: null, strength: null, grade: null, score: null, sentence: null,
        qualifierEffect: 'NOT_AUTHORIZED', interpretation: INTERPRETATION_HOLD, publication: PUBLICATION,
        breakingEffect: 'STRUCTURAL_ONLY', runtimeFormulaChange: 'NOT_AUTHORIZED',
    });
}

// ---- MDC-D2/1 S3 unit eligibility (inert) ------------------------------------------------------------------------
// Whether a definition may ever carry a reviewed interpretation unit. Eligibility is NOT permission: interpretationAllowed is always
// false here, because a unit still needs an independent editorial review, a release under governance V2 and HTTP/UI integration.
const BLOCKED_OPS = Object.freeze(['brightness', 'tu_hoa', 'marker']);
function opsOf(tree, out = new Set()) {
    if (!tree || typeof tree !== 'object') return out;
    if (Array.isArray(tree)) { tree.forEach((t) => opsOf(t, out)); return out; }
    if (isStr(tree.op)) out.add(tree.op);
    if (isStr(tree.convention)) out.add(`convention:${tree.convention}`);
    Object.values(tree).forEach((v) => { if (v && typeof v === 'object') opsOf(v, out); });
    return out;
}
/** definition: a frozen formationsV3 definition; evidenceState: from formationsV3 bindEvidence. Pure. */
export function d2UnitEligibility({ definition, evidenceState, authority = null } = {}) {
    const on = v2ActiveStagedKeys(authority);
    const d2p3Allowed = isD2P3Tier1Allowed(definition, authority, { usage: definition?.usage });
    const reasons = [];
    for (const [key, code] of [[DK.D2_STRUCT, 'D2_STRUCT_NOT_ADOPTED'], [DK.D2_DIGEST, 'D2_DIGEST_NOT_ADOPTED'], [DK.D2_UNIT, 'D2_UNIT_NOT_ADOPTED']]) if (!on.has(key)) reasons.push(code);
    if (definition?.usage !== 'source_bound') reasons.push('USAGE_NOT_SOURCE_BOUND');
    const effectiveEvidence = d2p3Allowed && evidenceState === 'CONFLICT' ? 'COMPLETE' : evidenceState;
    if (effectiveEvidence !== 'COMPLETE') reasons.push('EVIDENCE_NOT_COMPLETE');
    const ops = opsOf([definition?.readings ?? [], definition?.exclusions ?? []]);
    for (const op of BLOCKED_OPS) if (ops.has(op)) reasons.push(`BLOCKED_OPERAND:${op}`);
    if (ops.has('undefined_set')) reasons.push('UNDEFINED_SOURCE_SET');
    if (ops.has('unresolved')) reasons.push('UNRESOLVED_OPERAND');
    // D2P-5 not adopted: every referenced zone convention is unapproved.
    for (const op of [...ops].filter((o) => o.startsWith('convention:')).sort()) reasons.push(`CONVENTION_UNAPPROVED:${op.slice('convention:'.length)}`);
    if (Array.isArray(definition?.qualifiers) && definition.qualifiers.length) reasons.push('QUALIFIER_EFFECT_NOT_AUTHORIZED');
    if (definition?.conflictHold && !d2p3Allowed) reasons.push('CONFLICT_HOLD');
    if (Array.isArray(definition?.evidenceHolds) && definition.evidenceHolds.length) reasons.push('EVIDENCE_HOLD');
    const disputed = d2p3Allowed
        ? (definition?.formulaComparison === 'CONFLICT'
            || (definition?.readingRelation !== null && definition?.readingRelation !== undefined)
            || (Array.isArray(definition?.openDisputes) && definition.openDisputes.length > 0))
        : definitionDisputed(definition);
    if (disputed) reasons.push('DEFINITION_DISPUTE');
    // A vô chính diệu formation's meaning is the D-5 subject (D4-R7): never unit-eligible under D-2 alone.
    if (ops.has('no_major')) reasons.push('DEPENDS_ON_D5');
    const digestAdopted = on.has(DK.D2_DIGEST);
    return deepFreeze({ definitionId: isStr(definition?.definitionId) ? definition.definitionId : null, eligibleForUnit: reasons.length === 0, reasons,
        definitionDigest: digestAdopted && definition ? definitionDigestV1(definition) : null,
        prospectiveDefinitionDigest: definition ? definitionDigestV1(definition) : null,
        interpretationAllowed: false, interpretation: INTERPRETATION_HOLD, publication: PUBLICATION });
}

// ---- D2-R7 anchoring --------------------------------------------------------------------------------------------
const BRANCH_LABELS = new Set(['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tỵ', ...'子丑寅卯辰巳午未申酉戌亥']);
const isBranchRef = (v) => typeof v === 'number' || (typeof v === 'string' && (v.startsWith('branch:') || BRANCH_LABELS.has(v.normalize('NFC'))));
export function attachFormationToPalace({ result, functionId, anchors, via = 'ANCHOR' } = {}) {
    const out = (o) => deepFreeze({ attached: false, matchedAnchor: null, reason: null, ...o });
    if (via !== 'ANCHOR') return out({ reason: 'GEOMETRY_RELOCATION_REFUSED' });
    if (typeof functionId !== 'string' || isBranchRef(functionId)) return out({ reason: 'BRANCH_NOT_FUNCTION_PALACE' });
    if (!Array.isArray(anchors) || !anchors.includes(functionId)) return out({ reason: 'NOT_AN_ANCHOR' });
    return out({ attached: true, matchedAnchor: functionId, functionId, status: result?.status ?? null });
}

// ---- D2-R6 peers ------------------------------------------------------------------------------------------------
const refKey = (r) => (r?.kind === 'FormationRef' && isStr(r.definitionId) ? `F:${r.definitionId}` : r?.kind === 'StarUnitRef' && isStr(r.unitId) ? `S:${r.unitId}` : null);
/** No flag can apply a relation here: every effect is NOT_APPLIED until an adopted Rule E contract is wired by a versioned change. */
export function formationStarPeers({ formations = [], starUnits = [], relations = [] } = {}) {
    const present = new Set([...formations.map((f) => (isStr(f?.definitionId) ? `F:${f.definitionId}` : null)), ...starUnits.map((s) => (isStr(s?.unitId) ? `S:${s.unitId}` : null))].filter(Boolean));
    const kept = [], refused = [];
    for (const rel of relations) {
        const a = refKey(rel?.from), b = refKey(rel?.to);
        if (!a || !b) { refused.push({ relation: structuredClone(rel ?? null), reason: 'RELATION_NOT_ID_BOUND' }); continue; }
        const peerState = present.has(a) && present.has(b) ? 'PEERS_PRESENT' : 'PEER_UNKNOWN';
        kept.push({ relation: structuredClone(rel), peerState, sourceStated: rel.sourceStated === true, effect: 'NOT_APPLIED' });
    }
    return deepFreeze({ formations: structuredClone(formations), starUnits: structuredClone(starUnits), relations: kept, refusedRelations: refused,
        precedence: 'NONE', netting: false, suppression: false, polarityRead: false });
}
