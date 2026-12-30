// D2-FORMATION-AUTHORITY/v1 (option D2-C/v1). INERT and structural only: no meaning, polarity, strength, grade, score or sentence exists
// in any output, and no module in backend/src imports this file. D2_NOT_ADOPTED is on every result unless MDC-D2/1#D2-STRUCT is active in
// the AUTHORITY_V2 lane of a genuine capability, which no record, pin or scope extension allows today. Pure (no fs/env/clock/network).
import { classifyApplicability } from '../interpretationV3/applicability.js';
import { mergeReadings, capBySource, isPositive, kleeneOr } from '../formationsV3/status.js';
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import { activeDecisions, decisionLanes, DECISION_LANES } from './authority.js';
import {
    INTERPRETATION_HOLD,
    PUBLICATION,
    SCOPE006_KEY_SUFFIXES,
    SCOPE006_V1_KEYS,
    SCOPE006_V2_KEYS,
    SCOPE009_STAGED_KEYS,
    v2ActiveStagedKeys,
} from './d245Contracts.js';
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

const CANONICAL_DIGEST_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CANONICAL_DIGEST_MAX_DEPTH = 32;
const CANONICAL_DIGEST_MAX_NODES = 4096;

function hasProxyOrAccessorDeep(v, seen = new WeakSet(), depth = 0, budget = { count: 0 }) {
    if (v === null || v === undefined) return false;
    const t = typeof v;
    if (t === 'function' || t === 'bigint' || t === 'symbol') return true;
    if (t !== 'object') return false;
    if (types.isProxy(v)) return true;
    if (depth > CANONICAL_DIGEST_MAX_DEPTH || ++budget.count > CANONICAL_DIGEST_MAX_NODES) return true;
    if (seen.has(v)) return true;
    seen.add(v);
    try {
        const isArr = Array.isArray(v);
        const proto = Object.getPrototypeOf(v);
        if (isArr ? proto !== Array.prototype : (proto !== Object.prototype && proto !== null)) return true;
        if (Object.getOwnPropertySymbols(v).length > 0) return true;
        const keys = Object.getOwnPropertyNames(v);
        if (isArr) {
            if (v.length > CANONICAL_DIGEST_MAX_NODES || keys.length !== v.length + 1) return true;
            for (let i = 0; i < v.length; i += 1) {
                if (keys[i] !== String(i)) return true;
            }
            if (keys[v.length] !== 'length') return true;
        }
        for (const k of keys) {
            if (CANONICAL_DIGEST_FORBIDDEN_KEYS.has(k)) return true;
            const desc = Object.getOwnPropertyDescriptor(v, k);
            if (!desc || desc.get !== undefined || desc.set !== undefined) return true;
            if (hasProxyOrAccessorDeep(desc.value, seen, depth + 1, budget)) return true;
        }
        return false;
    } catch {
        return true;
    } finally {
        seen.delete(v);
    }
}

export const canonicalDefDigest = (def) => {
    if (!def || typeof def !== 'object' || types.isProxy(def) || Array.isArray(def) || hasProxyOrAccessorDeep(def)) return null;
    if (Object.hasOwn(def, 'definitionDigestV1')) {
        const core = Object.create(null);
        for (const k of Object.keys(def)) {
            if (k !== 'definitionDigestV1') core[k] = def[k];
        }
        return definitionDigestV1(core);
    }
    return definitionDigestV1(def);
};

export const SCOPE006_V1_DECISION_KEYS = SCOPE006_V1_KEYS;
export const SCOPE006_V2_DECISION_KEYS = SCOPE006_V2_KEYS;
export const SCOPE006_DECISION_KEYS = SCOPE006_V2_KEYS;
export const SCOPE006_SUPPORTED_CONTRACT_VERSIONS = Object.freeze([1, 2]);
const SCOPE006_SUFFIX_SET = new Set(SCOPE006_KEY_SUFFIXES);
const SCOPE006_CONTRACT_PREFIX = 'MDC-SCOPE006-FORM/';

export function resolveScope006DecisionKey(suffix, contractVersion = 2) {
    if (!isStr(suffix) || !SCOPE006_SUFFIX_SET.has(suffix)) return null;
    if (!Number.isInteger(contractVersion) || !SCOPE006_SUPPORTED_CONTRACT_VERSIONS.includes(contractVersion)) return null;
    return `${SCOPE006_CONTRACT_PREFIX}${contractVersion}#${suffix}`;
}

export function parseScope006DecisionKey(decisionKey) {
    if (!isStr(decisionKey) || !decisionKey.startsWith(SCOPE006_CONTRACT_PREFIX)) return null;
    const rest = decisionKey.slice(SCOPE006_CONTRACT_PREFIX.length);
    const hashIdx = rest.indexOf('#');
    if (hashIdx <= 0) return null;
    const verStr = rest.slice(0, hashIdx);
    const suffix = rest.slice(hashIdx + 1);
    if (!/^[1-9]\d*$/.test(verStr)) return null;
    const contractVersion = Number(verStr);
    if (!SCOPE006_SUPPORTED_CONTRACT_VERSIONS.includes(contractVersion)) return null;
    if (!SCOPE006_SUFFIX_SET.has(suffix)) return null;
    return Object.freeze({ contractVersion, suffix });
}

export const SCOPE006_BANNED_CONVENTIONS = Object.freeze(['CONV-CHIEU-ZONE', 'CONV-HOP-CHIEU-ZONE']);

const SCOPE006_CATEGORY_B = 'CATEGORY_B_DELEGATED';
const SCOPE006_CATEGORY_C = 'CATEGORY_C_SUBSTANTIVE_OWNER';

const scope006Profile = (definitionId, formationId, definitionDigestV1Value, category, requiredSuffixes, requiredSubstantiveOwnerDecisions = [], allowlisted = true) => ({
    definitionId,
    formationId,
    definitionDigestV1: definitionDigestV1Value,
    category,
    allowlisted,
    requiredSuffixes,
    requiredSubstantiveOwnerDecisions,
});

/**
 * Exact 29 Scope-006 definition profiles synchronized 1-to-1 with MDC-SCOPE006-FORM/2:
 * - Category-B Delegated (15): allowlisted in SCOPE006_V2_KEY_ALLOWLISTS (0 substantive Owner decisions beyond OD-DEL-CARBON-PHASE5A-01).
 * - Category-C Substantive Owner-Gated (14): held in SCOPE006_V2_SUBSTANTIVE_OWNER_GATED (NEVER in delegated allowlists).
 * dinggui-08 (W3-DISP-22-DINGGUI_08 / CW-62) stays allowlisted: false pending explicit Owner adjudication (OD-S6-DINGGUI08-01).
 */
export const SCOPE006_DEFINITION_PROFILES = deepFreeze({
    // ---- Category-B Delegated (15) ------------------------------------------------------------------------
    'FD-03': scope006Profile('FD-03', 'combo_36', 'ddb6ef350f536b8304349d445d5b6655b750c76cfa32a1f35ab026b47b4f8b52', SCOPE006_CATEGORY_B, ['S6-D2P7-PREFACE']),
    'FD-P3-33': scope006Profile('FD-P3-33', 'combo_33', '21c6f26c122365b4ea306871bd76958ee5236af111fdc9e299c882bc3d658ea6', SCOPE006_CATEGORY_B, ['S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-D3-NATAL']),
    'W3-GATED-09-DINGPIN-08': scope006Profile('W3-GATED-09-DINGPIN-08', 'dingpin-08', 'a7f2f96340842f05ad33f42e3271d88dcbb68f2f64a501377c28361c5294fad6', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-D3-NATAL']),
    'FD-P3-06': scope006Profile('FD-P3-06', 'combo_06', 'b4ee569b68590cd9ded44d2236178226b09dbc87cee9e136afc9467c58f1421b', SCOPE006_CATEGORY_B, ['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-SP01-KONG']),
    'FD-04': scope006Profile('FD-04', 'combo_09', '7dba51cab569f0e8d61bfc3680311bf80df91abf22ba10ac170ec26a669185de', SCOPE006_CATEGORY_B, ['S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-SP01-KONG']),
    'W3-GATED-03-COMBO_45': scope006Profile('W3-GATED-03-COMBO_45', 'combo_45', '55704730bccb9da05ed58a1d9c2ec40a66a1edbf30e3076ba37b5193b6d9422a', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-SP01-KONG']),
    'W3-GATED-05-DINGGUI-22': scope006Profile('W3-GATED-05-DINGGUI-22', 'dinggui-22', 'cba82aac6c4faf416802c4be6b7417dcef3acd88e7b019f17224b71408df573b', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-D1-MENH', 'S6-D3-NATAL']),
    'W3-GATED-06-DINGPIN-01': scope006Profile('W3-GATED-06-DINGPIN-01', 'dingpin-01', '4abe93d75d5792dca7014e48a30b2245f9fd078fc6f650770617e10354b709d5', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-SP01-KONG']),
    'W3-GATED-07-DINGPIN-05': scope006Profile('W3-GATED-07-DINGPIN-05', 'dingpin-05', '337006f2a0baac340b65fd156f404c937a3b265fe6ce6fc3fe3513c472c4ba9c', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS']),
    'W3-GATED-08-DINGPIN-06': scope006Profile('W3-GATED-08-DINGPIN-06', 'dingpin-06', '194b8c0df144001b639f7e6e105e1a48247d908190f1e2413ef436cbeb90f0b9', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-D1-MENH']),
    'W3-DISP-20-PATTERNS_21': scope006Profile('W3-DISP-20-PATTERNS_21', 'patterns-21', '50568125cc75946dc7ca0e6dc1a9cb8e54ca3dd8d128f0119acad3ef01fff533', SCOPE006_CATEGORY_B, ['S6-D2P3-EXT', 'S6-D2P8-OPS']),
    'W3-DISP-21-PATTERNS_27': scope006Profile('W3-DISP-21-PATTERNS_27', 'patterns-27', 'a102942432fa022e5068b14f43dc8f4c7a6221774e18147b5b6a14faa779ad53', SCOPE006_CATEGORY_B, ['S6-D2P3-EXT', 'S6-D2P8-OPS']),
    'W3-GATED-02-COMBO_44': scope006Profile('W3-GATED-02-COMBO_44', 'combo_44', '6fd0861b1c04743166cb6265e48bca501464c9e1ece89eaf1bb285efd1ef10be', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-D3-NATAL']),
    'W3-W1-COMBO_57': scope006Profile('W3-W1-COMBO_57', 'combo_57', '4739e1f3d6906238948d11a3368ad71cba51696c19774d9c8850b61d288f26f3', SCOPE006_CATEGORY_B, ['S6-D2P8-OPS', 'S6-D3-NATAL']),
    'W3-W1-COMBO_58': scope006Profile('W3-W1-COMBO_58', 'combo_58', 'fcdcabad9fd33a0fbd89d8e90dc1ee22c929fff001ec6e39417e4bb05dd78a5a', SCOPE006_CATEGORY_B, ['S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-D1-MENH', 'S6-D3-NATAL']),

    // ---- Category-C Substantive Owner-Gated (14) ---------------------------------------------------------
    'FD-01': scope006Profile('FD-01', 'combo_01', '4fba298ee31d1716faa584568f65b85de8f70ff48fcd8f627b64996fe8c9f688', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS'], ['OD-S6-PREFACE-BREAKERS-01']),
    'FD-06': scope006Profile('FD-06', 'combo_03', 'c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672', SCOPE006_CATEGORY_C, ['S6-D2P5-HOIHOP'], ['OD-S6-HOIHOP-01']),
    'W3-GATED-01-COMBO_15': scope006Profile('W3-GATED-01-COMBO_15', 'combo_15', '177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P8-OPS', 'S6-D3-NATAL'], ['OD-S6-MULTI-SCHOOL-CONTESTED-01']),
    'FD-P3-19': scope006Profile('FD-P3-19', 'combo_19', 'd41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P8-OPS'], ['OD-S6-COMBO19-ANCHOR-01']),
    'FD-P3-25': scope006Profile('FD-P3-25', 'combo_25', '52d2880934f88ea43898294e74f4f9ced2a6ae1a74ec714ed02442c67a2a0c40', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P8-OPS', 'S6-D3-NATAL'], ['OD-S6-BARE-LOC-01']),
    'FD-P3-27': scope006Profile('FD-P3-27', 'combo_27', 'a39e3b5bb621b6f1aba0df8c7deb5ebf7f5e890cfb69bc961a6ef869100e9170', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P5-HOIHOP', 'S6-D2P7-PREFACE'], ['OD-S6-HOIHOP-01', 'OD-S6-PREFACE-BREAKERS-01']),
    'W3-GATED-04-DINGGUI-01': scope006Profile('W3-GATED-04-DINGGUI-01', 'dinggui-01', '7ea6932d27030915498f5b8f23c040cb7932e9ca157d13263d073c96b20644c0', SCOPE006_CATEGORY_C, ['S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-SP01-KONG'], ['OD-S6-PREFACE-BREAKERS-01']),
    'W3-DISP-22-DINGGUI_08': scope006Profile('W3-DISP-22-DINGGUI_08', 'dinggui-08', 'e3d9e112bff03d3f5ae3c3d999b38ed2d650c4a113b8e81ba996d6cd4c3466fd', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P8-OPS', 'S6-EXT07-OFFSET'], ['OD-S6-DINGGUI08-01'], false),
    'W3-DISP-23-DINGGUI_25': scope006Profile('W3-DISP-23-DINGGUI_25', 'dinggui-25', '3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P8-OPS', 'S6-D3-NATAL'], ['OD-S6-MULTI-SCHOOL-CONTESTED-01']),
    'W3-DISP-24-DINGFU_02': scope006Profile('W3-DISP-24-DINGFU_02', 'dingfu-02', '923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-EXT07-OFFSET'], ['OD-S6-MULTI-SCHOOL-CONTESTED-01', 'OD-S6-PREFACE-BREAKERS-01']),
    'W3-PURE-06-DINGFU-03': scope006Profile('W3-PURE-06-DINGFU-03', 'dingfu-03', '838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P8-OPS'], ['OD-S6-BARE-LOC-01']),
    'FD-V05A': scope006Profile('FD-V05A', 'combo_05', '1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-SP01-KONG'], ['OD-S6-MULTI-SCHOOL-CONTESTED-01']),
    'FD-V11A': scope006Profile('FD-V11A', 'combo_11', 'b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-SP01-KONG'], ['OD-S6-MULTI-SCHOOL-CONTESTED-01']),
    'FD-V38B': scope006Profile('FD-V38B', 'combo_38', '531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a', SCOPE006_CATEGORY_C, ['S6-D2P3-EXT', 'S6-D2P7-PREFACE', 'S6-D2P8-OPS', 'S6-SP01-KONG'], ['OD-S6-MULTI-SCHOOL-CONTESTED-01']),
});

/**
 * Scope-007 additive formation profiles (separate from SCOPE006_DEFINITION_PROFILES which stays frozen at 29 entries with
 * historical W3-DISP-22-DINGGUI_08 allowlisted: false).
 */
export const SCOPE007_REQUIRED_AUTHORITY_KEYS = Object.freeze([
    DK.D2_STRUCT,
    DK.D2_DIGEST,
    DK.D2_UNIT,
    'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
    'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
    'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
    DK.S7_DINGGUI08_CW62,
]);

export const SCOPE007_DEFINITION_PROFILES = deepFreeze({
    'W3-DISP-22-DINGGUI_08_V2': {
        definitionId: 'W3-DISP-22-DINGGUI_08_V2',
        formationId: 'dinggui-08',
        definitionDigestV1: '45192723512a6604dd2379675f52b2f93aa998543423058de4ec6bf3dba3a0a6',
        requiredAuthorityKeys: [...SCOPE007_REQUIRED_AUTHORITY_KEYS],
    },
});

/**
 * Authorization check for additive Scope-007 formations (e.g. W3-DISP-22-DINGGUI_08_V2).
 * Requires ALL of MDC-D2/1 (D2-STRUCT, D2-DIGEST, D2-UNIT), MDC-SCOPE006-FORM/2 (S6-D2P3-EXT, S6-D2P8-OPS, S6-EXT07-OFFSET),
 * and MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62 active in AUTHORITY_V2, exact canonicalDefDigest match, and source_bound usage.
 */
export function isScope007FormationAuthorized(definition, authority = null) {
    const defDigest = canonicalDefDigest(definition);
    if (!defDigest || !isStr(definition?.definitionId) || definition.usage !== 'source_bound') return false;
    const profile = Object.hasOwn(SCOPE007_DEFINITION_PROFILES, definition.definitionId)
        ? SCOPE007_DEFINITION_PROFILES[definition.definitionId]
        : null;
    if (!profile || defDigest !== profile.definitionDigestV1) return false;
    const activeKeys = v2ActiveStagedKeys(authority);
    return profile.requiredAuthorityKeys.every((k) => activeKeys.has(k));
}

/**
 * Scope-009 additive formation profiles (separate from SCOPE006_DEFINITION_PROFILES which stays frozen at 29 entries and
 * isScope006CapabilityAuthorized which continues returning false for all Category-C profiles).
 * Contains STRICTLY the 8 unlockable Category-C formations under MDC-SCOPE009-FORM/1 (reconciled with A-CORR-01..06);
 * the 5 fail-closed held definitions (FD-01, FD-P3-27, W3-GATED-04-DINGGUI-01, FD-P3-25, W3-DISP-24-DINGFU_02) are
 * deliberately excluded and always return false from isScope009FormationAuthorized.
 */
export const SCOPE009_DECISION_KEYS = SCOPE009_STAGED_KEYS;

export const SCOPE009_FAIL_CLOSED_HELD_IDS = Object.freeze([
    'FD-01',
    'FD-P3-27',
    'W3-GATED-04-DINGGUI-01',
    'FD-P3-25',
    'W3-DISP-24-DINGFU_02',
]);

const SCOPE009_BASE_D2_KEYS = Object.freeze([DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT]);

export const SCOPE009_DEFINITION_PROFILES = deepFreeze({
    'FD-06': {
        definitionId: 'FD-06',
        formationId: 'combo_03',
        definitionDigestV1: 'c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672',
        rulingKey: DK.S9_HOIHOP_TPTC,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P5_HOIHOP, DK.S9_HOIHOP_TPTC],
        requiresL10: false,
        requiresMarkersKnown: false,
        menhOnly: false,
        requiresSec03VcdMenhGuard: false,
    },
    'W3-PURE-06-DINGFU-03': {
        definitionId: 'W3-PURE-06-DINGFU-03',
        formationId: 'dingfu-03',
        definitionDigestV1: '838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8',
        rulingKey: DK.S9_BARE_LOC_TON,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P8_OPS, DK.S9_BARE_LOC_TON],
        requiresL10: false,
        requiresMarkersKnown: false,
        menhOnly: false,
        requiresSec03VcdMenhGuard: false,
    },
    'W3-GATED-01-COMBO_15': {
        definitionId: 'W3-GATED-01-COMBO_15',
        formationId: 'combo_15',
        definitionDigestV1: '177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98',
        rulingKey: DK.S9_MULTI_SCHOOL_CONTESTED,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P8_OPS, DK.S6_D3_NATAL, DK.S9_MULTI_SCHOOL_CONTESTED],
        requiresL10: true,
        requiresMarkersKnown: false,
        menhOnly: false,
        requiresSec03VcdMenhGuard: false,
    },
    'W3-DISP-23-DINGGUI_25': {
        definitionId: 'W3-DISP-23-DINGGUI_25',
        formationId: 'dinggui-25',
        definitionDigestV1: '3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674',
        rulingKey: DK.S9_MULTI_SCHOOL_CONTESTED,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P8_OPS, DK.S6_D3_NATAL, DK.S9_MULTI_SCHOOL_CONTESTED],
        requiresL10: true,
        requiresMarkersKnown: false,
        menhOnly: false,
        requiresSec03VcdMenhGuard: false,
    },
    'FD-V11A': {
        definitionId: 'FD-V11A',
        formationId: 'combo_11',
        definitionDigestV1: 'b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e',
        rulingKey: DK.S9_MULTI_SCHOOL_CONTESTED,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P7_PREFACE, DK.S6_D2P8_OPS, DK.S6_SP01_KONG, DK.S9_MULTI_SCHOOL_CONTESTED],
        requiresL10: false,
        requiresMarkersKnown: true,
        menhOnly: false,
        requiresSec03VcdMenhGuard: false,
    },
    'FD-V05A': {
        definitionId: 'FD-V05A',
        formationId: 'combo_05',
        definitionDigestV1: '1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed',
        rulingKey: DK.S9_MULTI_SCHOOL_CONTESTED,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P7_PREFACE, DK.S6_D2P8_OPS, DK.S6_SP01_KONG, DK.S9_MULTI_SCHOOL_CONTESTED],
        requiresL10: false,
        requiresMarkersKnown: true,
        menhOnly: true,
        requiresSec03VcdMenhGuard: true,
    },
    'FD-V38B': {
        definitionId: 'FD-V38B',
        formationId: 'combo_38',
        definitionDigestV1: '531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a',
        rulingKey: DK.S9_MULTI_SCHOOL_CONTESTED,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P7_PREFACE, DK.S6_D2P8_OPS, DK.S6_SP01_KONG, DK.S9_MULTI_SCHOOL_CONTESTED],
        requiresL10: false,
        requiresMarkersKnown: true,
        menhOnly: true,
        requiresSec03VcdMenhGuard: true,
    },
    'FD-P3-19': {
        definitionId: 'FD-P3-19',
        formationId: 'combo_19',
        definitionDigestV1: 'd41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212',
        rulingKey: DK.S9_COMBO19_MENH_ANCHOR,
        requiredAuthorityKeys: [...SCOPE009_BASE_D2_KEYS, DK.S6_D2P3_EXT, DK.S6_D2P8_OPS, DK.S9_COMBO19_MENH_ANCHOR],
        requiresL10: false,
        requiresMarkersKnown: false,
        menhOnly: false,
        requiresSec03VcdMenhGuard: false,
    },
});

function hasV2ActiveDecision(authority, key) {
    let lanes = null;
    let keys = new Set();
    try { lanes = decisionLanes(authority); } catch { lanes = null; }
    if (!lanes || !Object.hasOwn(lanes, key) || lanes[key] !== DECISION_LANES.V2) return false;
    try { keys = activeDecisions(authority); } catch { keys = new Set(); }
    return keys.has(key);
}

/**
 * Authorization check for additive Scope-009 formations (strictly the 8 unlockable profiles in SCOPE009_DEFINITION_PROFILES).
 * Requires exact canonicalDefDigest match, source_bound usage, ALL required AUTHORITY_V2 staged keys (plus MDC-D3/1#L-10 in V2
 * lane where requiresL10 is true), and all fail-closed invariants (plain non-Proxy ctx, banned conventions, undefined_set breakers,
 * markersKnown for SP01 profiles, explicit menh anchor AND SEC-03 VCD-Mệnh guard verification on FD-V05A & FD-V38B).
 * Never unlocks any of the 5 held fail-closed definitions.
 */
export function isScope009FormationAuthorized(definition, authority = null, ctx = {}) {
    const defDigest = canonicalDefDigest(definition);
    if (!defDigest || !isStr(definition?.definitionId) || (definition.usage !== undefined && definition.usage !== 'source_bound')) return false;
    const profile = Object.hasOwn(SCOPE009_DEFINITION_PROFILES, definition.definitionId)
        ? SCOPE009_DEFINITION_PROFILES[definition.definitionId]
        : null;
    if (!profile || defDigest !== profile.definitionDigestV1) return false;
    if (opsOf(definition).size === 0) return false;

    if (ctx === null || typeof ctx !== 'object' || types.isProxy(ctx) || Array.isArray(ctx)) return false;
    const ctxProto = Object.getPrototypeOf(ctx);
    if (ctxProto !== Object.prototype && ctxProto !== null) return false;
    if (hasProxyOrAccessorDeep(ctx)) return false;

    if (ctx.usage !== undefined && ctx.usage !== 'source_bound') return false;
    if (ctx.hasBreakingOrBeneficUndefinedSet === true) return false;
    if (ctx.brContest === true || ctx.nonMenhBrightness === true || ctx.isD5TuTuc === true) return false;
    if (ctx.conventions !== undefined) {
        if (!Array.isArray(ctx.conventions)) return false;
        if (ctx.conventions.some((c) => !isStr(c) || SCOPE006_BANNED_CONVENTIONS.includes(c))) return false;
    }
    if (profile.requiresMarkersKnown && ctx.markersKnown !== true) return false;
    if (profile.menhOnly && ctx.anchorPalaceId !== 'menh') return false;
    if (profile.requiresSec03VcdMenhGuard && ctx.sec03VcdMenhGuardVerified !== true) return false;

    const activeKeys = v2ActiveStagedKeys(authority);
    if (!profile.requiredAuthorityKeys.every((k) => activeKeys.has(k))) return false;
    if (profile.requiresL10 && !hasV2ActiveDecision(authority, DK.L10)) return false;
    return true;
}

function buildScope006DelegatedAllowlists(contractVersion) {
    const out = {};
    for (const suffix of SCOPE006_KEY_SUFFIXES) {
        const key = resolveScope006DecisionKey(suffix, contractVersion);
        const entries = {};
        for (const profile of Object.values(SCOPE006_DEFINITION_PROFILES)) {
            if (
                profile.category === SCOPE006_CATEGORY_B
                && profile.allowlisted !== false
                && profile.requiredSuffixes.includes(suffix)
            ) {
                entries[profile.definitionId] = profile.definitionDigestV1;
            }
        }
        out[key] = entries;
    }
    return deepFreeze(out);
}

function buildScope006SubstantiveOwnerGated(contractVersion) {
    const out = {};
    for (const suffix of SCOPE006_KEY_SUFFIXES) {
        const key = resolveScope006DecisionKey(suffix, contractVersion);
        const entries = {};
        for (const profile of Object.values(SCOPE006_DEFINITION_PROFILES)) {
            if (profile.category === SCOPE006_CATEGORY_C && profile.requiredSuffixes.includes(suffix)) {
                entries[profile.definitionId] = {
                    formationId: profile.formationId,
                    definitionDigestV1: profile.definitionDigestV1,
                    allowlisted: profile.allowlisted,
                    requiredSubstantiveOwnerDecisions: [...profile.requiredSubstantiveOwnerDecisions],
                };
            }
        }
        out[key] = entries;
    }
    return deepFreeze(out);
}

/**
 * Exact (definitionId, definitionDigestV1) allowlists per Scope-006 capability key strictly for the 15 Category-B delegated
 * formations (zero Category-C entries mixed into delegated allowlists). All 8 keys remain INERT until genuine AUTHORITY_V2 adoption.
 */
export const SCOPE006_V1_KEY_ALLOWLISTS = buildScope006DelegatedAllowlists(1);
export const SCOPE006_V2_KEY_ALLOWLISTS = buildScope006DelegatedAllowlists(2);
export const SCOPE006_KEY_ALLOWLISTS = SCOPE006_V2_KEY_ALLOWLISTS;

/**
 * Separate table holding the 14 Category-C substantive Owner-gated Scope-006 definitions per capability key.
 * None of these can authorize under MDC-SCOPE006-FORM/2 alone without their named requiredSubstantiveOwnerDecisions (OD-S6-*).
 */
export const SCOPE006_V1_SUBSTANTIVE_OWNER_GATED = buildScope006SubstantiveOwnerGated(1);
export const SCOPE006_V2_SUBSTANTIVE_OWNER_GATED = buildScope006SubstantiveOwnerGated(2);
export const SCOPE006_SUBSTANTIVE_OWNER_GATED = SCOPE006_V2_SUBSTANTIVE_OWNER_GATED;

const toStringSet = (val) => {
    if (val instanceof Set) return new Set([...val].filter(isStr));
    if (Array.isArray(val)) return new Set(val.filter(isStr));
    return new Set();
};

function collectScope006InvariantReasons({
    definition,
    ops,
    conventions,
    usage,
    markersKnown,
    brContest,
    nonMenhBrightness,
    hasBreakingOrBeneficUndefinedSet,
    isD5TuTuc,
}) {
    const reasons = [];
    for (const banned of SCOPE006_BANNED_CONVENTIONS) {
        if (ops.has(`convention:${banned}`) || (Array.isArray(conventions) && conventions.includes(banned))) {
            reasons.push(`CONVENTION_PERMANENTLY_UNAPPROVED:${banned}`);
        }
    }
    if (hasBreakingOrBeneficUndefinedSet) reasons.push('UNDEFINED_SET_BREAKING_OR_BENEFIC_BLOCKED');
    if (brContest) reasons.push('BR_CONTEST_UNRESOLVED');
    if (nonMenhBrightness) reasons.push('NON_MENH_BRIGHTNESS_BLOCKED');
    if (markersKnown !== true) reasons.push('MARKERS_KNOWN_FALSE');
    if (isD5TuTuc || ops.has('no_major') || definition?.formationId === 'combo_32' || definition?.definitionId === 'FD-02') {
        reasons.push('D5_TU_TUC_OUT_OF_SCOPE');
    }
    if (usage !== 'source_bound' || (definition?.usage !== undefined && definition.usage !== 'source_bound')) {
        reasons.push('USAGE_NOT_SOURCE_BOUND');
    }
    return reasons;
}

/**
 * Pure policy evaluator for Scope-006 gate requirements. Does NOT verify a live authority capability
 * (`inertEvaluationOnly: true`, `authorityCapabilityVerified: false`). Enforces digest match, single-version
 * conjunction over ALL requiredSuffixes, Category-B vs Category-C substantive Owner gates, and all fail-closed invariants.
 */
export function evaluateScope006GatePolicy({
    definition,
    activeV2Keys = new Set(),
    activeSubstantiveOwnerDecisions = new Set(),
    contractVersion = 2,
    markersKnown = false,
    brContest = false,
    nonMenhBrightness = false,
    hasBreakingOrBeneficUndefinedSet = false,
    isD5TuTuc = false,
    conventions = [],
    usage = 'source_bound',
} = {}) {
    const keySet = toStringSet(activeV2Keys);
    const ownerDecisionSet = toStringSet(activeSubstantiveOwnerDecisions);
    const defDigest = canonicalDefDigest(definition);
    const safeDef = defDigest !== null;
    const ops = safeDef
        ? opsOf([
            definition.condition ?? null,
            definition.exclusion ?? null,
            definition.readings ?? [],
            definition.exclusions ?? [],
            definition.schoolProfiles ?? null,
        ])
        : new Set();
    const failClosedReasons = collectScope006InvariantReasons({
        definition: safeDef ? definition : null,
        ops,
        conventions,
        usage,
        markersKnown,
        brContest,
        nonMenhBrightness,
        hasBreakingOrBeneficUndefinedSet,
        isD5TuTuc,
    });

    const validVersion = Number.isInteger(contractVersion) && SCOPE006_SUPPORTED_CONTRACT_VERSIONS.includes(contractVersion);
    if (!validVersion) {
        failClosedReasons.push('UNSUPPORTED_SCOPE006_CONTRACT_VERSION');
    }

    const activeScope006Versions = new Set();
    for (const k of keySet) {
        const parsed = parseScope006DecisionKey(k);
        if (parsed) activeScope006Versions.add(parsed.contractVersion);
    }
    const crossVersionMixed = activeScope006Versions.size > 1;
    if (crossVersionMixed) {
        failClosedReasons.push('SCOPE006_CROSS_VERSION_MIXING');
    }

    const defId = safeDef && isStr(definition.definitionId) ? definition.definitionId : null;
    const formationId = safeDef && isStr(definition.formationId) ? definition.formationId : null;
    const profile = defId && Object.hasOwn(SCOPE006_DEFINITION_PROFILES, defId)
        ? SCOPE006_DEFINITION_PROFILES[defId]
        : null;

    if (!defDigest || !defId) {
        failClosedReasons.push('DEFINITION_INVALID');
    } else if (!profile) {
        failClosedReasons.push('DEFINITION_NOT_IN_SCOPE006_PROFILES');
    }

    const allowlisted = profile ? profile.allowlisted !== false : false;
    if (profile && !allowlisted) {
        failClosedReasons.push('DEFINITION_NOT_ALLOWLISTED');
    }

    const digestMatched = Boolean(profile && defDigest && defDigest === profile.definitionDigestV1);
    if (profile && !digestMatched) {
        failClosedReasons.push('DEFINITION_DIGEST_MISMATCH');
    }

    const requiredSuffixes = profile ? [...profile.requiredSuffixes] : [];
    const requiredKeys = profile && validVersion
        ? requiredSuffixes.map((s) => resolveScope006DecisionKey(s, contractVersion))
        : [];
    const missingRequiredKeys = profile
        ? (validVersion
            ? requiredKeys.filter((k) => !keySet.has(k))
            : requiredSuffixes.map((s) => `${SCOPE006_CONTRACT_PREFIX}${String(contractVersion)}#${s}`))
        : [];
    if (missingRequiredKeys.length > 0) {
        failClosedReasons.push('REQUIRED_SCOPE006_KEYS_MISSING');
    }

    const requiredSubstantiveOwnerDecisions = profile ? [...profile.requiredSubstantiveOwnerDecisions] : [];
    const missingSubstantiveOwnerDecisions = requiredSubstantiveOwnerDecisions.filter((d) => !ownerDecisionSet.has(d));
    if (missingSubstantiveOwnerDecisions.length > 0) {
        failClosedReasons.push('SUBSTANTIVE_OWNER_DECISIONS_MISSING');
    }

    const authorized = Boolean(
        profile
        && validVersion
        && !crossVersionMixed
        && allowlisted
        && digestMatched
        && missingRequiredKeys.length === 0
        && missingSubstantiveOwnerDecisions.length === 0
        && failClosedReasons.length === 0,
    );

    return deepFreeze({
        inertEvaluationOnly: true,
        authorityCapabilityVerified: false,
        contractVersion,
        definitionId: defId,
        formationId,
        definitionDigestV1: defDigest,
        expectedDigestV1: profile?.definitionDigestV1 ?? null,
        digestMatched,
        category: profile?.category ?? null,
        allowlisted,
        crossVersionMixed,
        requiredSuffixes,
        requiredKeys,
        missingRequiredKeys,
        requiredSubstantiveOwnerDecisions,
        missingSubstantiveOwnerDecisions,
        authorized,
        failClosedReasons: uniq(failClosedReasons),
        publication: PUBLICATION,
        interpretation: INTERPRETATION_HOLD,
        interpretationAllowed: false,
    });
}

export function isScope006CapabilityAuthorized(decisionKey, definition, authority = null, ctx = {}) {
    const parsed = parseScope006DecisionKey(decisionKey);
    if (!parsed) return false;
    const defDigest = canonicalDefDigest(definition);
    if (!defDigest || !isStr(definition.definitionId)) return false;
    const profile = Object.hasOwn(SCOPE006_DEFINITION_PROFILES, definition.definitionId)
        ? SCOPE006_DEFINITION_PROFILES[definition.definitionId]
        : null;
    if (!profile || profile.category !== SCOPE006_CATEGORY_B || profile.allowlisted === false) return false;
    if (!profile.requiredSuffixes.includes(parsed.suffix)) return false;

    const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
    const activeKeys = v2ActiveStagedKeys(authority);
    const policy = evaluateScope006GatePolicy({
        definition,
        activeV2Keys: activeKeys,
        activeSubstantiveOwnerDecisions: activeKeys,
        contractVersion: parsed.contractVersion,
        markersKnown: safeCtx.markersKnown === true,
        brContest: safeCtx.brContest === true,
        nonMenhBrightness: safeCtx.nonMenhBrightness === true,
        hasBreakingOrBeneficUndefinedSet: safeCtx.hasBreakingOrBeneficUndefinedSet === true,
        isD5TuTuc: safeCtx.isD5TuTuc === true,
        conventions: Array.isArray(safeCtx.conventions) ? safeCtx.conventions : [],
        usage: safeCtx.usage === undefined ? 'source_bound' : safeCtx.usage,
    });
    return policy.authorized === true;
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
    contractVersion = null,
} = {}) {
    const activeKeys = v2ActiveStagedKeys(authority);
    const activeScope006Versions = new Set();
    for (const k of activeKeys) {
        const parsed = parseScope006DecisionKey(k);
        if (parsed) activeScope006Versions.add(parsed.contractVersion);
    }
    const effectiveVersion = (contractVersion !== null && contractVersion !== undefined)
        ? contractVersion
        : (activeScope006Versions.size === 1 ? [...activeScope006Versions][0] : 2);

    const extraReasons = [];
    const defDigest = canonicalDefDigest(definition);
    const defId = defDigest && isStr(definition.definitionId) ? definition.definitionId : null;
    const profile = defId && Object.hasOwn(SCOPE006_DEFINITION_PROFILES, defId)
        ? SCOPE006_DEFINITION_PROFILES[defId]
        : null;
    if (profile?.category === SCOPE006_CATEGORY_C) {
        for (const od of profile.requiredSubstantiveOwnerDecisions) {
            extraReasons.push(`CATEGORY_C_OWNER_DECISION_REQUIRED:${od}`);
        }
    }

    const policy = evaluateScope006GatePolicy({
        definition,
        activeV2Keys: activeKeys,
        activeSubstantiveOwnerDecisions: activeKeys,
        contractVersion: effectiveVersion,
        markersKnown,
        brContest,
        nonMenhBrightness,
        hasBreakingOrBeneficUndefinedSet,
        isD5TuTuc,
        conventions,
        usage,
    });

    const perKey = {};
    for (const k of [...SCOPE006_V1_DECISION_KEYS, ...SCOPE006_V2_DECISION_KEYS]) {
        const parsed = parseScope006DecisionKey(k);
        const table = parsed.contractVersion === 2 ? SCOPE006_V2_KEY_ALLOWLISTS[k] : SCOPE006_V1_KEY_ALLOWLISTS[k];
        const allowlisted = Boolean(
            defId
            && table
            && Object.hasOwn(table, defId)
            && defDigest === table[defId],
        );
        const keyActive = activeKeys.has(k);
        const authorized = isScope006CapabilityAuthorized(k, definition, authority, {
            markersKnown,
            brContest,
            nonMenhBrightness,
            hasBreakingOrBeneficUndefinedSet,
            isD5TuTuc,
            conventions,
            usage,
        }) && (contractVersion === null || contractVersion === undefined || parsed.contractVersion === contractVersion);
        perKey[k] = { keyActive, allowlisted, authorized };
    }

    const anyAuthorized = Object.values(perKey).some((x) => x.authorized);
    return deepFreeze({
        definitionId: policy.definitionId,
        formationId: policy.formationId,
        definitionDigestV1: policy.definitionDigestV1,
        category: policy.category,
        allowlisted: policy.allowlisted,
        contractVersion: activeScope006Versions.size === 1 || (contractVersion !== null && contractVersion !== undefined)
            ? effectiveVersion
            : null,
        authorized: policy.authorized && anyAuthorized && extraReasons.length === 0,
        perKey,
        missingRequiredKeys: policy.missingRequiredKeys,
        missingSubstantiveOwnerDecisions: policy.missingSubstantiveOwnerDecisions,
        failClosedReasons: uniq([...extraReasons, ...policy.failClosedReasons]),
        publication: PUBLICATION,
        interpretation: INTERPRETATION_HOLD,
        interpretationAllowed: false,
    });
}

/** True iff usage is source_bound, MDC-D2P3/1#D2P-3 is active in AUTHORITY_V2, definition is a full frozen definition with readings whose definitionDigestV1 matches the exact allowlist, and formulaComparison is not CONFLICT. */
export function isD2P3Tier1Allowed(definition, authority = null, { usage = 'source_bound' } = {}) {
    if (usage !== 'source_bound') return false;
    const digest = canonicalDefDigest(definition);
    if (!digest || definition.formulaComparison === 'CONFLICT') return false;
    if (definition.usage !== undefined && definition.usage !== 'source_bound') return false;
    if (!Array.isArray(definition.readings) || definition.readings.length === 0) return false;
    const expected = Object.hasOwn(D2P3_TIER1_ALLOWLIST, definition.definitionId) ? D2P3_TIER1_ALLOWLIST[definition.definitionId] : null;
    if (!expected || !v2ActiveStagedKeys(authority).has(DK.D2P_3)) return false;
    return digest === expected;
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
            && definition.definitionDigest === canonicalDefDigest(fullDefinition);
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
    const hasDefInput = definition !== null && definition !== undefined;
    const canonDigest = hasDefInput ? canonicalDefDigest(definition) : null;
    const safeDef = canonDigest !== null;
    const d2p3Allowed = safeDef ? isD2P3Tier1Allowed(definition, authority, { usage: definition.usage }) : false;
    const reasons = [];
    for (const [key, code] of [[DK.D2_STRUCT, 'D2_STRUCT_NOT_ADOPTED'], [DK.D2_DIGEST, 'D2_DIGEST_NOT_ADOPTED'], [DK.D2_UNIT, 'D2_UNIT_NOT_ADOPTED']]) if (!on.has(key)) reasons.push(code);
    if (!safeDef || definition.usage !== 'source_bound') reasons.push('USAGE_NOT_SOURCE_BOUND');
    const effectiveEvidence = d2p3Allowed && evidenceState === 'CONFLICT' ? 'COMPLETE' : evidenceState;
    if (effectiveEvidence !== 'COMPLETE') reasons.push('EVIDENCE_NOT_COMPLETE');
    const ops = safeDef ? opsOf([definition.readings ?? [], definition.exclusions ?? []]) : new Set();
    for (const op of BLOCKED_OPS) if (ops.has(op)) reasons.push(`BLOCKED_OPERAND:${op}`);
    if (ops.has('undefined_set')) reasons.push('UNDEFINED_SOURCE_SET');
    if (ops.has('unresolved')) reasons.push('UNRESOLVED_OPERAND');
    // D2P-5 not adopted: every referenced zone convention is unapproved.
    for (const op of [...ops].filter((o) => o.startsWith('convention:')).sort()) reasons.push(`CONVENTION_UNAPPROVED:${op.slice('convention:'.length)}`);
    if (safeDef && Array.isArray(definition.qualifiers) && definition.qualifiers.length) reasons.push('QUALIFIER_EFFECT_NOT_AUTHORIZED');
    if (safeDef && definition.conflictHold && !d2p3Allowed) reasons.push('CONFLICT_HOLD');
    if (safeDef && Array.isArray(definition.evidenceHolds) && definition.evidenceHolds.length) reasons.push('EVIDENCE_HOLD');
    const disputed = safeDef
        ? (d2p3Allowed
            ? (definition.formulaComparison === 'CONFLICT'
                || (definition.readingRelation !== null && definition.readingRelation !== undefined)
                || (Array.isArray(definition.openDisputes) && definition.openDisputes.length > 0))
            : definitionDisputed(definition))
        : false;
    if (disputed) reasons.push('DEFINITION_DISPUTE');
    // A vô chính diệu formation's meaning is the D-5 subject (D4-R7): never unit-eligible under D-2 alone.
    if (ops.has('no_major')) reasons.push('DEPENDS_ON_D5');
    if (hasDefInput && !canonDigest) {
        reasons.push('DEFINITION_DIGEST_INVALID');
    } else if (safeDef && Object.hasOwn(definition, 'definitionDigestV1')) {
        const embDesc = Object.getOwnPropertyDescriptor(definition, 'definitionDigestV1');
        if (!embDesc || embDesc.get !== undefined || embDesc.set !== undefined || typeof embDesc.value !== 'string' || embDesc.value !== canonDigest) {
            reasons.push('EMBEDDED_DEFINITION_DIGEST_MISMATCH');
        }
    }
    const digestAdopted = on.has(DK.D2_DIGEST);
    return deepFreeze({ definitionId: safeDef && isStr(definition.definitionId) ? definition.definitionId : null, eligibleForUnit: reasons.length === 0, reasons,
        definitionDigest: digestAdopted && canonDigest ? canonDigest : null,
        prospectiveDefinitionDigest: canonDigest,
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
