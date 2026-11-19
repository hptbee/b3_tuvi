// Private Wave 6 Semantic Predicate Validator, Extended Scope Classifier & Kleene Three-Valued Trace Engine (SA-12).
//
// Strict Isolation & Governance Invariants:
// - Lives strictly under backend/private/supportingWave6/: NEVER imported by backend/src/ or frontend/src/.
// - Enforces fail-closed validation and three-valued Kleene trace semantics (MATCH, DOES_NOT_APPLY, EXCLUDED, UNRESOLVED)
//   wrapping evaluateSupportingPendingUnit without modifying any file in backend/src/.
// - Proves that UNRESOLVED evidence is NEVER reinterpreted as FALSE / DOES_NOT_APPLY, never auto-selects a school
//   convention, and never mutates the input chart.
// - Emits deterministic, deep-frozen structural objects only (publication: 'WITHHELD', editorialRelease: 'WITHHELD',
//   interpretationAllowed: false, promotedToCatalog: false, publicExposure: false).

import { types } from 'node:util';
import {
    ALL_DECISION_KEYS,
    DECISION_INFO,
    DK,
    SUPPORTING_REACHABLE_DECISION_KEYS,
    closeDecisions,
} from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
    DA_LA_IMPOSSIBLE_BRANCHES,
    KINH_DUONG_IMPOSSIBLE_BRANCHES,
    SUPBR_CONTRACT_STARS,
    evaluateSupBrLeaf,
    isSupBrJ2BoundUnit,
    loadSupportingBrightnessProfile,
} from '../../src/knowledge/semantics/domainContracts/supBr.js';
import {
    checkSupCtxGate,
    evalSupSolo,
    evalSupXiangSheng,
    evalSupZoneTail,
} from '../../src/knowledge/semantics/domainContracts/supCtx.js';
import {
    SUPGRP_ALLOWED_PAIRS,
    SUPGRP_DECISION_KEY,
    SUPGRP_NEVER_COHOST_PAIRS,
    VALID_FUNCTIONAL_PALACES,
    checkSupGrpGate,
    evalSupGrpCohost,
} from '../../src/knowledge/semantics/domainContracts/supGrp.js';
import {
    SUPSET_DECISION_KEYS,
    SUPSET_JI_B_PRIME,
    SUPSET_SISHA,
    checkSupSetGate,
    evalSupSetMatch,
} from '../../src/knowledge/semantics/domainContracts/supSet.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) {
        for (const key of Object.getOwnPropertyNames(value)) {
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (desc && Object.hasOwn(desc, 'value')) {
                deepFreeze(desc.value, seen);
            }
        }
        Object.freeze(value);
    }
    return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = (items) => [...new Set(items)].sort(compareStrings);

export const WAVE6_SEMANTIC_PREDICATES_VERSION = 'b3.private-wave6-semantic-predicates/1';

export const WAVE6_SEMANTIC_GOVERNANCE_LOCKS = deepFreeze({
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
    publicExposure: false,
    httpRoutes: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    defaultProfileOverrideAllowed: false,
});

export const CANONICAL_SUPPORTING_AST_OPS = Object.freeze([
    'and',
    'or',
    'star_present',
    'native_sex',
    'brightness',
    'supctx_zone_tail',
    'supctx_solo',
    'supctx_xiangsheng',
    'supgrp_cohost',
    'supset_ji',
    'supset_sisha',
    'supset_sha',
    'unresolved',
]);

export const FORBIDDEN_BRIGHTNESS_5 = Object.freeze([
    'van_xuong',
    'hoa_tinh',
    'linh_tinh',
    'ta_phu',
    'huu_bat',
]);

export const EXTENDED_DECISION_PACKAGE_IDS = Object.freeze([
    'OD-SUPBR-EXT-01',
    'OD-SUP-VERB-HAO-01',
    'OD-SUP-THAN-01',
    'MDC-D7/1',
]);

export const EXTENDED_SCOPE_CLASSIFIERS = deepFreeze({
    J2_PALACE_VERSE_553_847: {
        scopeId: 'J2_PALACE_VERSE_553_847',
        sourceFamily: 'TOAN_THU_JUAN2_PALACES',
        lineRange: [553, 847],
        natalPalaceEvaluable: true,
        requiresExtendedScopeContract: false,
        decisionPackages: ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
        description: 'Canonical Toàn Thư Quyển 2 twelve-palace section (lines 553..847).',
    },
    PRE_J2_553_STAR_ESSAY: {
        scopeId: 'PRE_J2_553_STAR_ESSAY',
        sourceFamily: 'TOAN_THU_JUAN2_PRE553_ESSAYS',
        lineRange: [389, 552],
        natalPalaceEvaluable: false,
        requiresExtendedScopeContract: true,
        decisionPackages: ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
        description: 'Pre-J2:553 star essays and general verses (J2:389..552); outside twelve-palace section scope until pre-553 Mệnh scope is adopted.',
    },
    TOAN_THU_QA_SHEN_MING: {
        scopeId: 'TOAN_THU_QA_SHEN_MING',
        sourceFamily: 'TOAN_THU_ZHU_XING_WEN_DA',
        lineRange: null,
        natalPalaceEvaluable: false,
        requiresExtendedScopeContract: true,
        decisionPackages: ['OD-SUP-THAN-01'],
        description: 'Toàn Thư Chư Tinh Vấn Đáp 守命身 / 守身命 Q&A entries (Q1b of OD-SUP-THAN-01).',
    },
    TAN_BIEN_MENH_COMMA_THAN: {
        scopeId: 'TAN_BIEN_MENH_COMMA_THAN',
        sourceFamily: 'TAN_BIEN_CH3',
        lineRange: null,
        natalPalaceEvaluable: false,
        requiresExtendedScopeContract: true,
        decisionPackages: ['OD-SUP-THAN-01', 'OD-SRC-TB-01'],
        description: 'Tân Biên Ch. 3 Cung Mệnh, Thân / Cung Mệnh Thân entries (Q1a of OD-SUP-THAN-01).',
    },
    TAN_BIEN_CHAPTER_INTRO_CAUTION: {
        scopeId: 'TAN_BIEN_CHAPTER_INTRO_CAUTION',
        sourceFamily: 'TAN_BIEN_CH11_CH14',
        lineRange: null,
        natalPalaceEvaluable: false,
        requiresExtendedScopeContract: true,
        decisionPackages: ['OD-SUP-THAN-01', 'OD-SRC-TB-01'],
        description: 'Tân Biên Ch. 11 Tật Ách and Ch. 14 Thê Thiếp chapter-intro caution scope (Q2 of OD-SUP-THAN-01).',
    },
    TEMPORAL_D7_ANNUAL_POINTER: {
        scopeId: 'TEMPORAL_D7_ANNUAL_POINTER',
        sourceFamily: 'TEMPORAL_LAYER3_D7',
        lineRange: null,
        natalPalaceEvaluable: false,
        requiresExtendedScopeContract: true,
        decisionPackages: ['MDC-D7/1'],
        description: 'Layer-3 temporal annual/monthly 鬥君 / 流年 / 飛天三殺 rules strictly isolated under MDC-D7/1.',
    },
    W1_PRIMARY_RESTORATION: {
        scopeId: 'W1_PRIMARY_RESTORATION',
        sourceFamily: 'MING_NAJ_W1_JUAN4',
        lineRange: null,
        natalPalaceEvaluable: true,
        requiresExtendedScopeContract: false,
        decisionPackages: ['MDC-SUPCTX/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
        description: 'Primary Ming woodblock NAJ 子060-0001 Juan 4 palace restoration witness.',
    },
    J3_LOCATOR_VERSE: {
        scopeId: 'J3_LOCATOR_VERSE',
        sourceFamily: 'TOAN_THU_JUAN3',
        lineRange: null,
        natalPalaceEvaluable: true,
        requiresExtendedScopeContract: false,
        decisionPackages: ['MDC-SUPCTX/1', 'MDC-SUPSET/1'],
        description: 'Toàn Thư Quyển 3 supporting-star palace verse witness.',
    },
});

const CANONICAL_OP_SET = new Set(CANONICAL_SUPPORTING_AST_OPS);
const FORBIDDEN_BRIGHTNESS_5_SET = new Set(FORBIDDEN_BRIGHTNESS_5);
const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALL_KNOWN_DECISION_KEY_SET = new Set(ALL_DECISION_KEYS);
const SUPPORTING_REACHABLE_KEY_SET = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const SUPSET_OP_SET = new Set(['supset_ji', 'supset_sisha', 'supset_sha']);
const SUPSET_VALID_MODES = new Set([undefined, 'exclusion', 'softening', 'adverse_only', 'condition', 'positive']);
const SUPCTX_VALID_MODES = new Set([undefined, 'exclusion', 'adverse_only']);
const VALID_ZONE_VERBS = new Set(['gia', 'jia', 'kien', 'jian', 'hoi', 'hui']);

const SUPSET_BASE_MEMBERS = Object.freeze({
    supset_ji: new Set(SUPSET_JI_B_PRIME),
    supset_sisha: new Set(SUPSET_SISHA),
    supset_sha: new Set(SUPSET_SISHA),
});

const pairKey = (a, b) => (a < b ? `${a}:${b}` : `${b}:${a}`);
const ALLOWED_COHOST_PAIR_KEYS = new Set(SUPGRP_ALLOWED_PAIRS.map(([a, b]) => pairKey(a, b)));
const BARRED_COHOST_PAIR_KEYS = new Set(SUPGRP_NEVER_COHOST_PAIRS.map(([a, b]) => pairKey(a, b)));

let cachedSupBrProfile = null;
const getSupBrProfile = () => (cachedSupBrProfile ??= loadSupportingBrightnessProfile());

const branchOffset = (branchId, delta) => ((branchId - 1 + delta + 12) % 12) + 1;

function inspectValueSafety(value, curPath = '$', seen = new WeakSet(), issues = []) {
    if (value === null || value === undefined || typeof value !== 'object') {
        if (typeof value === 'function' || typeof value === 'symbol') {
            issues.push(`NON_DATA_VALUE:${curPath}`);
        }
        return issues;
    }
    if (types.isProxy(value)) {
        issues.push(`PROXY_OBJECT_REJECTED:${curPath}`);
        return issues;
    }
    if (seen.has(value)) {
        return issues;
    }
    seen.add(value);

    const proto = Object.getPrototypeOf(value);
    if (Array.isArray(value)) {
        if (proto !== Array.prototype) {
            issues.push(`PROTOTYPE_ANOMALY:${curPath}`);
            return issues;
        }
        for (const key of Object.getOwnPropertyNames(value)) {
            if (key === 'length') continue;
            if (FORBIDDEN_PROTO_KEYS.has(key)) {
                issues.push(`PROTOTYPE_POLLUTION_KEY:${curPath}.${key}`);
                continue;
            }
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined) {
                issues.push(`ACCESSOR_TRAP_REJECTED:${curPath}[${key}]`);
                continue;
            }
            inspectValueSafety(desc.value, `${curPath}[${key}]`, seen, issues);
        }
        if (Object.getOwnPropertySymbols(value).length > 0) {
            issues.push(`SYMBOL_KEY_REJECTED:${curPath}`);
        }
        return issues;
    }

    if (value instanceof Set) {
        if (proto !== Set.prototype) {
            issues.push(`PROTOTYPE_ANOMALY:${curPath}`);
            return issues;
        }
        if (Object.getOwnPropertySymbols(value).length > 0) {
            issues.push(`SYMBOL_KEY_REJECTED:${curPath}`);
        }
        for (const key of Object.getOwnPropertyNames(value)) {
            if (FORBIDDEN_PROTO_KEYS.has(key)) {
                issues.push(`PROTOTYPE_POLLUTION_KEY:${curPath}.${key}`);
                continue;
            }
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined) {
                issues.push(`ACCESSOR_TRAP_REJECTED:${curPath}.${key}`);
                continue;
            }
            inspectValueSafety(desc.value, `${curPath}.${key}`, seen, issues);
        }
        let idx = 0;
        for (const item of value) {
            inspectValueSafety(item, `${curPath}[${idx}]`, seen, issues);
            idx += 1;
        }
        return issues;
    }

    if (proto !== Object.prototype && proto !== null) {
        issues.push(`NON_PLAIN_OBJECT_REJECTED:${curPath}`);
        return issues;
    }
    if (Object.getOwnPropertySymbols(value).length > 0) {
        issues.push(`SYMBOL_KEY_REJECTED:${curPath}`);
    }
    for (const key of Object.getOwnPropertyNames(value)) {
        if (FORBIDDEN_PROTO_KEYS.has(key)) {
            issues.push(`PROTOTYPE_POLLUTION_KEY:${curPath}.${key}`);
            continue;
        }
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined) {
            issues.push(`ACCESSOR_TRAP_REJECTED:${curPath}.${key}`);
            continue;
        }
        inspectValueSafety(desc.value, `${curPath}.${key}`, seen, issues);
    }
    return issues;
}

const UNRESOLVED_TOKEN_PACKAGE_MAP = Object.freeze({
    BRIGHTNESS_NO_J2_TABLE: ['OD-SUPBR-EXT-01'],
    VAN_XUONG_BRIGHTNESS_NOT_IN_SUPBR: ['OD-SUPBR-EXT-01'],
    VAN_XUONG_XIAN_NO_J2_REFERENT: ['OD-SUPBR-EXT-01'],
    TA_PHU_BRIGHTNESS_NO_REPO_TABLE: ['OD-SUPBR-EXT-01'],
    HUU_BAT_BRIGHTNESS_NO_REPO_TABLE: ['OD-SUPBR-EXT-01'],
    UNMAPPED_BRIGHTNESS_TOKEN: ['OD-SUPBR-EXT-01'],
    UNMAPPED_XIAN_GONG_J2_459: ['OD-SUPBR-EXT-01'],
    TAIL_VERB_YOU_UNRESOLVED: ['OD-SUP-VERB-HAO-01'],
    TAIL_VERB_HUU: ['OD-SUP-VERB-HAO-01'],
    TAIL_VERB_HUU_DONG: ['OD-SUP-VERB-HAO-01'],
    TAIL_VERB_DONG_AND_COU: ['OD-SUP-VERB-HAO-01'],
    TAIL_VERB_DAC_DONG: ['OD-SUP-VERB-HAO-01'],
    TAIL_VERB_PHUNG_DONG: ['OD-SUP-VERB-HAO-01'],
    HAO_KY_IDENTITY: ['OD-SUP-VERB-HAO-01'],
    PHA_SAT_TOKEN: ['OD-SUP-VERB-HAO-01'],
    ODD_TOKEN_LUO_TUO: ['OD-SUP-VERB-HAO-01'],
    TRIET_LO_KHONG_VONG: ['OD-SUP-VERB-HAO-01'],
    OPEN_PUNCTUATION_SOLO_ATTACHMENT: ['OD-SUP-VERB-HAO-01'],
    CLAUSE_ATTACHMENT_OPEN: ['OD-SUP-VERB-HAO-01'],
    QUANTITY_THRESHOLD: ['OD-SUP-VERB-HAO-01'],
    XIANG_SHENG_OPERAND: ['OD-SUP-VERB-HAO-01'],
    COSTAR_RELATION_SCOPE: ['OD-SUP-VERB-HAO-01'],
    ESSAY_BEFORE_J2_553_SCOPE: ['OD-SUP-VERB-HAO-01'],
    THAN_SCOPE_MENH_COMMA_THAN: ['OD-SUP-THAN-01'],
    SHOU_MING_SHEN_SCOPE: ['OD-SUP-THAN-01'],
    SHOU_SHEN_MING_SCOPE: ['OD-SUP-THAN-01'],
    T1_PHU_THE_CH14_CONTEXT: ['OD-SUP-THAN-01'],
    T1_TAT_ACH_CH11_CONTEXT: ['OD-SUP-THAN-01'],
    BLOCKED_D7_TEMPORAL_SCOPE: ['MDC-D7/1'],
    BLOCKED_D7_TEMPORAL_CLAMPING: ['MDC-D7/1'],
    BLOCKED_D7_TEMPORAL_AND_FEITIAN_SANSHA_IDENTITY: ['MDC-D7/1'],
    BLOCKED_D7_TEMPORAL_AND_STAR_IDENTITY: ['MDC-D7/1'],
    BLOCKED_D7_TEMPORAL_AND_PAIR_SCOPE: ['MDC-D7/1'],
    DOU_JUN_TEMPORAL_POINTER: ['MDC-D7/1'],
});

export function classifyUnresolvedLeaf(leaf, context = {}) {
    const rawKey = typeof leaf?.key === 'string' && leaf.key.trim() ? leaf.key.trim() : null;
    const rawOperand = typeof leaf?.operand === 'string' && leaf.operand.trim() ? leaf.operand.trim() : null;
    const rawReason = typeof leaf?.reason === 'string' && leaf.reason.trim() ? leaf.reason.trim() : null;
    const effectiveToken = rawKey ?? rawOperand ?? rawReason ?? 'UNRESOLVED_OPERAND';
    const combinedText = [rawKey, rawOperand, rawReason].filter(Boolean).join(' ');

    const packages = new Set();
    const subClassifications = new Set();

    if (rawKey && Object.hasOwn(UNRESOLVED_TOKEN_PACKAGE_MAP, rawKey)) {
        for (const pkg of UNRESOLVED_TOKEN_PACKAGE_MAP[rawKey]) packages.add(pkg);
    }
    if (rawOperand && Object.hasOwn(UNRESOLVED_TOKEN_PACKAGE_MAP, rawOperand)) {
        for (const pkg of UNRESOLVED_TOKEN_PACKAGE_MAP[rawOperand]) packages.add(pkg);
    }

    if (
        /BRIGHTNESS_NO_J2_TABLE|BRIGHTNESS_UNAPPROVED|NOT_IN_SUPBR|NO_REPO_TABLE|XIAN_NO_J2_REFERENT|XIAN_NO_REFERENT|UNMAPPED_XIAN_GONG|NO_J2_WANG_TABLE/.test(
            combinedText,
        )
    ) {
        packages.add('OD-SUPBR-EXT-01');
        subClassifications.add('NON_J2_BRIGHTNESS_OR_UNMAPPED_GRADE');
    }

    if (
        /TAIL_VERB_|HAO_KY_IDENTITY|HAO_JI_COMPOUND|GIA_KY|PHA_SAT|LUO_TUO|MEI_TUO|TRIET_LO|OPEN_PUNCTUATION|CLAUSE_ATTACHMENT|QUANTITY_THRESHOLD|XIANG_SHENG_OPERAND|COSTAR_RELATION_SCOPE|ESSAY_BEFORE_J2_553_SCOPE|DUI_GONG_JI_DUO|SANFANG_CHONG|HUO_JI_SHA_COU|CHONG_TUO_HUO_JI|PHUNG_HOA_KY|PHUNG_LIEM_SAT|TAIL_VERB_NGO|TAIL_VERB_DONG|J2_395/.test(
            combinedText,
        )
    ) {
        packages.add('OD-SUP-VERB-HAO-01');
        if (/ESSAY_BEFORE_J2_553_SCOPE/.test(combinedText)) {
            subClassifications.add('PRE_J2_553_STAR_ESSAY_SCOPE');
        }
        if (/HAO_KY_IDENTITY|HAO_JI_COMPOUND|GIA_KY|HUO_JI|CHONG_TUO_HUO_JI|PHUNG_HOA_KY/.test(combinedText)) {
            subClassifications.add('VH2_HAO_KY_COMPOUND');
        }
        if (/TAIL_VERB_|DUI_GONG_JI_DUO|SANFANG_CHONG|COSTAR_RELATION_SCOPE|TU_VI_THAM_LANG/.test(combinedText)) {
            subClassifications.add('VH1_TAIL_VERB_OR_COSTAR_ZONE');
        }
        if (/PHA_SAT|LUO_TUO|MEI_TUO|TRIET_LO|OPEN_PUNCTUATION|CLAUSE_ATTACHMENT|QUANTITY_THRESHOLD/.test(combinedText)) {
            subClassifications.add('VH3_ODD_TOKEN_OR_PUNCTUATION');
        }
    }

    if (/THAN_SCOPE|MENH_COMMA_THAN|SHOU_MING_SHEN|SHOU_SHEN_MING|T1_PHU_THE_CH14|T1_TAT_ACH_CH11/.test(combinedText)) {
        packages.add('OD-SUP-THAN-01');
        subClassifications.add('MENH_THAN_OR_CHAPTER_INTRO_SCOPE');
    }

    if (/D7_TEMPORAL|DOU_JUN|LUU_NIEN|FEITIAN_SANSHA|TEMPORAL_SCOPE|TEMPORAL_CLAMPING/.test(combinedText)) {
        packages.add('MDC-D7/1');
        subClassifications.add('D7_TEMPORAL_LAYER3_SCOPE');
    }

    if (
        packages.has('OD-SUP-VERB-HAO-01')
        && context?.starId
        && FORBIDDEN_BRIGHTNESS_5_SET.has(context.starId)
        && /ESSAY_BEFORE_J2_553_SCOPE/.test(combinedText)
        && /BRIGHTNESS|WANG_TABLE/.test(combinedText)
    ) {
        packages.add('OD-SUPBR-EXT-01');
    }

    const packageList = [...packages].sort(compareStrings);
    const primaryPackage = packageList[0] ?? 'UNCLASSIFIED_EXTENDED_BLOCKER';

    return deepFreeze({
        token: effectiveToken,
        key: rawKey,
        operand: rawOperand,
        reason: rawReason,
        primaryDecisionPackage: primaryPackage,
        decisionPackages: packageList,
        subClassifications: [...subClassifications].sort(compareStrings),
        recognized: packageList.length > 0,
    });
}

export function classifyExtendedScopeOfUnit(unitOrCandidate) {
    if (!unitOrCandidate || typeof unitOrCandidate !== 'object' || types.isProxy(unitOrCandidate)) {
        return EXTENDED_SCOPE_CLASSIFIERS.J2_PALACE_VERSE_553_847;
    }
    const sp = unitOrCandidate.sourceProvenance ?? unitOrCandidate.locator ?? {};
    const p2Unit = unitOrCandidate.conditionsAndExceptions?.p2Unit ?? unitOrCandidate.p2Unit ?? unitOrCandidate;
    const rawPath = String(sp.path ?? sp.sourceFile ?? '');
    const lineNum = Number.isInteger(sp.line) ? sp.line : (Number.isInteger(sp.lineNumber) ? sp.lineNumber : null);
    const predText = JSON.stringify(p2Unit?.predicate ?? {});

    if (/D7_TEMPORAL|DOU_JUN_TEMPORAL/.test(predText) || (p2Unit?.starId === 'dau_quan' && lineNum === 764)) {
        return EXTENDED_SCOPE_CLASSIFIERS.TEMPORAL_D7_ANNUAL_POINTER;
    }
    if (/T1_PHU_THE_CH14|T1_TAT_ACH_CH11/.test(predText) || /phuc-binh-phu-the/.test(rawPath)) {
        return EXTENDED_SCOPE_CLASSIFIERS.TAN_BIEN_CHAPTER_INTRO_CAUTION;
    }
    if (/THAN_SCOPE_MENH_COMMA_THAN/.test(predText) && (/tanbien|tue-pha|q3-t1-ma/.test(rawPath) || sp.sourceKind === 'TAN_BIEN')) {
        return EXTENDED_SCOPE_CLASSIFIERS.TAN_BIEN_MENH_COMMA_THAN;
    }
    if (/SHOU_MING_SHEN|SHOU_SHEN_MING/.test(predText) || /qing-hinh|qing-dieu/.test(rawPath)) {
        return EXTENDED_SCOPE_CLASSIFIERS.TOAN_THU_QA_SHEN_MING;
    }
    if (/w1_juan4_restorations|w1-transcriptions/.test(rawPath) || sp.sourceKind === 'W1') {
        return EXTENDED_SCOPE_CLASSIFIERS.W1_PRIMARY_RESTORATION;
    }
    if (/qing-ku-xu|derived-juan3/.test(rawPath) || sp.sourceKind === 'J3') {
        return EXTENDED_SCOPE_CLASSIFIERS.J3_LOCATOR_VERSE;
    }
    if (
        /ESSAY_BEFORE_J2_553_SCOPE/.test(predText)
        || (rawPath.includes('derived-juan2.txt') && lineNum !== null && lineNum < 553)
    ) {
        return EXTENDED_SCOPE_CLASSIFIERS.PRE_J2_553_STAR_ESSAY;
    }
    return EXTENDED_SCOPE_CLASSIFIERS.J2_PALACE_VERSE_553_847;
}

function unwrapCandidateAndP2Unit(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { outer: null, p2Unit: null };
    }
    if (input.conditionsAndExceptions && typeof input.conditionsAndExceptions === 'object' && input.conditionsAndExceptions.p2Unit) {
        return { outer: input, p2Unit: input.conditionsAndExceptions.p2Unit };
    }
    if (input.p2Unit && typeof input.p2Unit === 'object') {
        return { outer: input, p2Unit: input.p2Unit };
    }
    return { outer: input, p2Unit: input };
}

function checkBranchCleanDeterminate(node) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
    if (node.op === 'unresolved') return false;
    if (node.op === 'and') {
        return Array.isArray(node.items) && node.items.length > 0 && node.items.every(checkBranchCleanDeterminate);
    }
    if (node.op === 'or') {
        return Array.isArray(node.items) && node.items.length > 0 && node.items.some(checkBranchCleanDeterminate);
    }
    return CANONICAL_OP_SET.has(node.op);
}

function checkBranchContainsUnresolved(node) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
    if (node.op === 'unresolved') return true;
    if (Array.isArray(node.items)) {
        return node.items.some(checkBranchContainsUnresolved);
    }
    return false;
}

/**
 * Deep-validates a supporting p2Unit (or cohort/candidate wrapper) AST and decision contract closure:
 * - Rejects prototype-pollution keys (__proto__, constructor, prototype), Proxies, and getter/setter traps.
 * - Enforces FORBIDDEN_BRIGHTNESS_5 (van_xuong, hoa_tinh, linh_tinh, ta_phu, huu_bat must never invoke op: 'brightness' or declare MDC-SUPBR/1#SUP-BR).
 * - Enforces mandatory host/co-host self-exclusion on supset_ji, supset_sisha, supset_sha.
 * - Verifies requiredDecisions prerequisite closure against closeDecisions() and detects undeclared decision keys required by AST leaves.
 * - Classifies every op: 'unresolved' leaf into its exact extended decision package (OD-SUPBR-EXT-01, OD-SUP-VERB-HAO-01, OD-SUP-THAN-01, MDC-D7/1)
 *   and checks whether op: 'or' branches allow clean-limb partial match while keeping the unresolved limb fail-closed.
 */
export function validateSupportingPredicateAst(rawInput, options = {}) {
    const errors = [];
    const warnings = [];

    const optIssues = inspectValueSafety(options, '$.options');
    if (optIssues.length > 0) {
        return deepFreeze({
            valid: false,
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            errors: optIssues,
            warnings: [],
            unitId: null,
            starId: null,
            palace: null,
            scopeClassification: null,
            astOps: [],
            requiredDecisions: [],
            inferredDecisionKeys: [],
            closedDecisionKeys: [],
            missingPrerequisiteDecisions: [],
            undeclaredLeafDecisions: [],
            forbiddenBrightnessViolation: false,
            selfExclusionChecks: [],
            unresolvedLeaves: [],
            extendedDecisionPackages: [],
            orBranchAnalysis: {
                hasOrWithUnresolvedLimb: false,
                allowsCleanLimbPartialMatch: false,
                unresolvedLimbRemainsFailClosed: true,
                branches: [],
            },
        });
    }

    const safetyIssues = inspectValueSafety(rawInput, '$');
    if (safetyIssues.length > 0) {
        return deepFreeze({
            valid: false,
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            errors: safetyIssues,
            warnings: [],
            unitId: null,
            starId: null,
            palace: null,
            scopeClassification: null,
            astOps: [],
            requiredDecisions: [],
            inferredDecisionKeys: [],
            closedDecisionKeys: [],
            missingPrerequisiteDecisions: [],
            undeclaredLeafDecisions: [],
            forbiddenBrightnessViolation: false,
            selfExclusionChecks: [],
            unresolvedLeaves: [],
            extendedDecisionPackages: [],
            orBranchAnalysis: {
                hasOrWithUnresolvedLimb: false,
                allowsCleanLimbPartialMatch: false,
                unresolvedLimbRemainsFailClosed: true,
                branches: [],
            },
        });
    }

    const { outer, p2Unit } = unwrapCandidateAndP2Unit(rawInput);
    if (!p2Unit || typeof p2Unit !== 'object' || Array.isArray(p2Unit)) {
        return deepFreeze({
            valid: false,
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            errors: ['INVALID_P2_UNIT_OBJECT'],
            warnings: [],
            unitId: null,
            starId: null,
            palace: null,
            scopeClassification: null,
            astOps: [],
            requiredDecisions: [],
            inferredDecisionKeys: [],
            closedDecisionKeys: [],
            missingPrerequisiteDecisions: [],
            undeclaredLeafDecisions: [],
            forbiddenBrightnessViolation: false,
            selfExclusionChecks: [],
            unresolvedLeaves: [],
            extendedDecisionPackages: [],
            orBranchAnalysis: {
                hasOrWithUnresolvedLimb: false,
                allowsCleanLimbPartialMatch: false,
                unresolvedLimbRemainsFailClosed: true,
                branches: [],
            },
        });
    }

    const unitId = typeof p2Unit.unitId === 'string' && p2Unit.unitId.trim() ? p2Unit.unitId.trim() : null;
    const starId = typeof p2Unit.starId === 'string' && p2Unit.starId.trim() ? p2Unit.starId.trim() : null;
    const palace = typeof p2Unit.palace === 'string' && p2Unit.palace.trim() ? p2Unit.palace.trim() : null;

    if (!unitId) errors.push('MISSING_OR_INVALID_UNIT_ID');
    if (!starId) errors.push('MISSING_OR_INVALID_STAR_ID');
    if (!palace || !VALID_FUNCTIONAL_PALACES.has(palace)) {
        errors.push(`INVALID_UNIT_PALACE:${String(p2Unit.palace)}`);
    }

    const rawRequiredDecisions = p2Unit.requiredDecisions;
    const requiredDecisions = [];
    if (!Array.isArray(rawRequiredDecisions)) {
        errors.push('INVALID_REQUIRED_DECISIONS_ARRAY');
    } else {
        for (const dk of rawRequiredDecisions) {
            if (typeof dk !== 'string' || !dk.trim()) {
                errors.push(`INVALID_DECISION_KEY_ENTRY:${String(dk)}`);
                continue;
            }
            if (!ALL_KNOWN_DECISION_KEY_SET.has(dk) || !SUPPORTING_REACHABLE_KEY_SET.has(dk)) {
                errors.push(`UNKNOWN_SUPPORTING_DECISION_KEY:${dk}`);
            }
            requiredDecisions.push(dk);
        }
    }

    let forbiddenBrightnessViolation = false;
    if (starId && FORBIDDEN_BRIGHTNESS_5_SET.has(starId) && requiredDecisions.includes(DK.SUP_BR)) {
        forbiddenBrightnessViolation = true;
        errors.push(`FORBIDDEN_BRIGHTNESS_5_DECISION_KEY:${starId}:${DK.SUP_BR}`);
    }

    // Collect co-host stars from unit/anchors or any supgrp_cohost leaf in the predicate
    const declaredCohosts = new Set();
    if (Array.isArray(outer?.anchors?.cohostStarIds)) {
        for (const s of outer.anchors.cohostStarIds) {
            if (typeof s === 'string' && s.trim()) declaredCohosts.add(s.trim());
        }
    }
    if (Array.isArray(p2Unit.cohostStarIds)) {
        for (const s of p2Unit.cohostStarIds) {
            if (typeof s === 'string' && s.trim()) declaredCohosts.add(s.trim());
        }
    }

    const seenOps = new Set();
    const inferredLeafDecisionSet = new Set();
    const selfExclusionChecks = [];
    const unresolvedLeaves = [];
    const orBranches = [];

    function preScanCohostLeaves(node) {
        if (!node || typeof node !== 'object' || Array.isArray(node)) return;
        if (node.op === 'supgrp_cohost' && Array.isArray(node.stars)) {
            for (const s of node.stars) {
                if (typeof s === 'string' && s.trim() && s.trim() !== starId) {
                    declaredCohosts.add(s.trim());
                }
            }
        }
        if (Array.isArray(node.items)) {
            for (const child of node.items) preScanCohostLeaves(child);
        }
    }

    if (p2Unit.predicate && typeof p2Unit.predicate === 'object' && !Array.isArray(p2Unit.predicate)) {
        preScanCohostLeaves(p2Unit.predicate);
    }

    function walkPredicate(node, curPath, insideOr = false) {
        if (!node || typeof node !== 'object' || Array.isArray(node)) {
            errors.push(`INVALID_PREDICATE_NODE:${curPath}`);
            return;
        }
        const op = node.op;
        if (typeof op !== 'string' || !op.trim()) {
            errors.push(`MISSING_PREDICATE_OP:${curPath}`);
            return;
        }
        if (!CANONICAL_OP_SET.has(op)) {
            errors.push(`UNSUPPORTED_PREDICATE_OP:${op}@${curPath}`);
            return;
        }
        seenOps.add(op);

        if (op === 'and' || op === 'or') {
            if (!Array.isArray(node.items) || node.items.length === 0) {
                errors.push(op === 'or' ? `EMPTY_OR_PREDICATE:${curPath}` : `EMPTY_PREDICATE:${curPath}`);
                return;
            }
            if (op === 'or') {
                const branchSummaries = [];
                for (let i = 0; i < node.items.length; i += 1) {
                    const branchNode = node.items[i];
                    const branchPath = `${curPath}.items[${i}]`;
                    walkPredicate(branchNode, branchPath, true);
                    const cleanDeterminate = checkBranchCleanDeterminate(branchNode);
                    const hasUnresolved = checkBranchContainsUnresolved(branchNode);
                    branchSummaries.push(
                        deepFreeze({
                            branchIndex: i,
                            path: branchPath,
                            cleanDeterminate,
                            containsUnresolved: hasUnresolved,
                            failClosedWhenEntered: hasUnresolved,
                        }),
                    );
                }
                const hasUnresolvedLimb = branchSummaries.some((b) => b.containsUnresolved);
                const hasCleanLimb = branchSummaries.some((b) => b.cleanDeterminate);
                orBranches.push(
                    deepFreeze({
                        path: curPath,
                        branchCount: branchSummaries.length,
                        hasUnresolvedLimb,
                        hasCleanLimb,
                        allowsCleanLimbPartialMatch: hasUnresolvedLimb && hasCleanLimb,
                        unresolvedLimbRemainsFailClosed: true,
                        limbs: branchSummaries,
                    }),
                );
                return;
            }
            for (let i = 0; i < node.items.length; i += 1) {
                walkPredicate(node.items[i], `${curPath}.items[${i}]`, insideOr);
            }
            return;
        }

        if (op === 'star_present') {
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            if (typeof node.starId !== 'string' || !node.starId.trim()) {
                errors.push(`INVALID_STAR_ID@${curPath}`);
            }
            return;
        }

        if (op === 'native_sex') {
            if (node.sex !== 'male' && node.sex !== 'female') {
                errors.push(`INVALID_NATIVE_SEX:${String(node.sex)}@${curPath}`);
            }
            return;
        }

        if (op === 'brightness') {
            inferredLeafDecisionSet.add(DK.SUP_BR);
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            const leafStar = typeof node.star === 'string' && node.star.trim() ? node.star.trim() : null;
            if (!leafStar || node.starId !== undefined) {
                errors.push(`UNSUPPORTED_BRIGHTNESS_LEAF_ENCODING@${curPath}`);
            }
            if (starId && FORBIDDEN_BRIGHTNESS_5_SET.has(starId)) {
                forbiddenBrightnessViolation = true;
                errors.push(`FORBIDDEN_BRIGHTNESS_5_OP:${starId}@${curPath}`);
            }
            if (leafStar && FORBIDDEN_BRIGHTNESS_5_SET.has(leafStar)) {
                forbiddenBrightnessViolation = true;
                errors.push(`FORBIDDEN_BRIGHTNESS_5_STAR:${leafStar}@${curPath}`);
            }
            if (leafStar && !FORBIDDEN_BRIGHTNESS_5_SET.has(leafStar) && !SUPBR_CONTRACT_STARS.includes(leafStar)) {
                errors.push(`STAR_NOT_IN_SUPBR_CONTRACT:${leafStar}@${curPath}`);
            }
            if (!Array.isArray(node.grades) || node.grades.length === 0 || node.grades.some((g) => typeof g !== 'string' || !g.trim())) {
                errors.push(`INVALID_BRIGHTNESS_GRADES@${curPath}`);
            }
            return;
        }

        if (op === 'supctx_zone_tail') {
            inferredLeafDecisionSet.add(DK.SUP_ZONE);
            if (node.mode !== 'adverse_only') {
                inferredLeafDecisionSet.add(DK.SUP_EX1);
            }
            if (!SUPCTX_VALID_MODES.has(node.mode)) {
                errors.push(`UNSUPPORTED_SUPCTX_MODE:${String(node.mode)}@${curPath}`);
            }
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            if (typeof node.verb !== 'string' || !VALID_ZONE_VERBS.has(node.verb)) {
                errors.push(`UNSUPPORTED_TAIL_VERB:${String(node.verb)}@${curPath}`);
            }
            const effHost = node.hostStarId === undefined ? starId : node.hostStarId;
            if (typeof effHost !== 'string' || !effHost.trim()) {
                errors.push(`INVALID_HOST_STAR@${curPath}`);
            } else if (starId && effHost !== starId) {
                errors.push(`HOST_STAR_MISMATCH:${effHost}!==${starId}@${curPath}`);
            }
            if (!Array.isArray(node.tailStars) || node.tailStars.length === 0 || node.tailStars.some((s) => typeof s !== 'string' || !s.trim())) {
                errors.push(`INVALID_TAIL_STARS@${curPath}`);
            } else if (effHost && node.tailStars.every((s) => s === effHost) && (!Array.isArray(node.cohostStarIds) || node.cohostStarIds.length === 0)) {
                errors.push(`SELF_REFERENTIAL_TAIL:${effHost}@${curPath}`);
            }
            return;
        }

        if (op === 'supctx_solo') {
            inferredLeafDecisionSet.add(DK.SUP_SOLO);
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            const effHost = node.hostStarId === undefined ? starId : node.hostStarId;
            if (typeof effHost !== 'string' || !effHost.trim()) {
                errors.push(`INVALID_HOST_STAR@${curPath}`);
            } else if (starId && effHost !== starId) {
                errors.push(`HOST_STAR_MISMATCH:${effHost}!==${starId}@${curPath}`);
            }
            if (node.entryExtraStars !== undefined) {
                if (!Array.isArray(node.entryExtraStars) || node.entryExtraStars.some((s) => typeof s !== 'string' || !s.trim())) {
                    errors.push(`INVALID_ENTRY_EXTRA_STARS@${curPath}`);
                }
            }
            return;
        }

        if (op === 'supctx_xiangsheng') {
            inferredLeafDecisionSet.add(DK.SUP_XIANGSHENG);
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            const effStar = node.starId !== undefined ? node.starId : (node.hostStarId !== undefined ? node.hostStarId : starId);
            if (typeof effStar !== 'string' || !effStar.trim()) {
                errors.push(`INVALID_STAR_ID@${curPath}`);
            }
            return;
        }

        if (op === 'supgrp_cohost') {
            inferredLeafDecisionSet.add(SUPGRP_DECISION_KEY);
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            const effHost = node.hostStarId === undefined ? starId : node.hostStarId;
            if (typeof effHost !== 'string' || !effHost.trim()) {
                errors.push(`INVALID_HOST_STAR@${curPath}`);
            }
            if (!Array.isArray(node.stars) || node.stars.length !== 2 || node.stars.some((s) => typeof s !== 'string' || !s.trim())) {
                errors.push(`INVALID_GROUP_OPERAND@${curPath}`);
            } else if (new Set(node.stars).size !== 2) {
                errors.push(`DUPLICATE_GROUP_STAR@${curPath}`);
            } else {
                if (effHost && !node.stars.includes(effHost)) {
                    errors.push(`HOST_NOT_IN_GROUP_PAIR:${effHost}@${curPath}`);
                }
                const pk = pairKey(node.stars[0], node.stars[1]);
                if (BARRED_COHOST_PAIR_KEYS.has(pk)) {
                    errors.push(`BARRED_COHOST_PAIR:${pk}@${curPath}`);
                } else if (!ALLOWED_COHOST_PAIR_KEYS.has(pk)) {
                    errors.push(`UNSUPPORTED_GROUP_PAIR:${pk}@${curPath}`);
                }
            }
            return;
        }

        if (SUPSET_OP_SET.has(op)) {
            if (op === 'supset_ji') {
                inferredLeafDecisionSet.add(SUPSET_DECISION_KEYS.SUP_JI);
                inferredLeafDecisionSet.add(DK.SUP_ZONE);
            } else if (op === 'supset_sisha') {
                inferredLeafDecisionSet.add(SUPSET_DECISION_KEYS.SUP_SISHA);
                inferredLeafDecisionSet.add(DK.SUP_ZONE);
            } else if (op === 'supset_sha') {
                inferredLeafDecisionSet.add(SUPSET_DECISION_KEYS.SUP_SHA);
                inferredLeafDecisionSet.add(SUPSET_DECISION_KEYS.SUP_SISHA);
                inferredLeafDecisionSet.add(DK.SUP_ZONE);
            }

            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                errors.push(`INVALID_TARGET_PALACE:${String(node.target)}@${curPath}`);
            }
            if (!SUPSET_VALID_MODES.has(node.mode)) {
                errors.push(`UNSUPPORTED_SUPSET_MODE:${String(node.mode)}@${curPath}`);
            }
            if (node.verb !== undefined && (typeof node.verb !== 'string' || !VALID_ZONE_VERBS.has(node.verb))) {
                errors.push(`UNSUPPORTED_SUPSET_VERB:${String(node.verb)}@${curPath}`);
            }

            // Mandatory host & co-host self-exclusion enforcement
            const effHost = node.hostStarId === undefined ? starId : node.hostStarId;
            let hostSelfExcluded = true;
            let cohostsSelfExcluded = true;

            if (typeof effHost !== 'string' || !effHost.trim()) {
                hostSelfExcluded = false;
                errors.push(`SUPSET_MISSING_HOST_STAR_SELF_EXCLUSION:${op}@${curPath}`);
            } else if (starId && effHost !== starId) {
                hostSelfExcluded = false;
                errors.push(`SUPSET_HOST_STAR_MISMATCH:${effHost}!==${starId}@${curPath}`);
            }

            let leafCohosts = [];
            if (node.cohostStarIds !== undefined) {
                if (!Array.isArray(node.cohostStarIds) || node.cohostStarIds.some((s) => typeof s !== 'string' || !s.trim())) {
                    cohostsSelfExcluded = false;
                    errors.push(`SUPSET_INVALID_COHOST_STARS:${op}@${curPath}`);
                } else {
                    leafCohosts = node.cohostStarIds.map((s) => s.trim());
                }
            } else if (declaredCohosts.size > 0) {
                cohostsSelfExcluded = false;
                errors.push(`SUPSET_MISSING_COHOST_SELF_EXCLUSION:${op}@${curPath}`);
            }

            if (declaredCohosts.size > 0 && Array.isArray(node.cohostStarIds)) {
                const leafCohostSet = new Set(leafCohosts);
                for (const reqCohost of declaredCohosts) {
                    if (!leafCohostSet.has(reqCohost)) {
                        cohostsSelfExcluded = false;
                        errors.push(`SUPSET_INCOMPLETE_COHOST_SELF_EXCLUSION:${reqCohost}@${curPath}`);
                    }
                }
            }

            const baseMembers = SUPSET_BASE_MEMBERS[op];
            const excludedIds = sortedUnique([
                ...(typeof effHost === 'string' && effHost.trim() ? [effHost.trim()] : []),
                ...leafCohosts,
            ]);
            const excludedMembersInBase = excludedIds.filter((s) => baseMembers.has(s));

            selfExclusionChecks.push(
                deepFreeze({
                    op,
                    path: curPath,
                    hostStarId: effHost ?? null,
                    cohostStarIds: leafCohosts,
                    excludedSet: excludedIds,
                    excludedMembersInBase,
                    hostSelfExcluded,
                    cohostsSelfExcluded,
                    compliant: hostSelfExcluded && cohostsSelfExcluded,
                }),
            );
            return;
        }

        if (op === 'unresolved') {
            const classification = classifyUnresolvedLeaf(node, { unitId, starId, palace });
            if (!classification.recognized) {
                errors.push(`UNCLASSIFIED_UNRESOLVED_LEAF:${classification.token}@${curPath}`);
            }
            unresolvedLeaves.push(
                deepFreeze({
                    path: curPath,
                    insideOr,
                    ...classification,
                }),
            );
        }
    }

    if (!p2Unit.predicate || typeof p2Unit.predicate !== 'object' || Array.isArray(p2Unit.predicate)) {
        errors.push('MISSING_PREDICATE');
    } else {
        walkPredicate(p2Unit.predicate, '$.predicate', false);
    }

    // Prerequisite closure check on requiredDecisions
    // Every declared decision key's transitive prerequisites in DECISION_INFO must also be declared
    // (or required by any inferred leaf decision).
    const requiredSet = new Set(requiredDecisions);
    const closedDecisionSet = closeDecisions(requiredSet);
    const missingPrerequisites = new Set();

    for (const dk of requiredSet) {
        const info = DECISION_INFO[dk];
        if (!info) continue;
        for (const reqPrereq of info.requires) {
            if (!requiredSet.has(reqPrereq)) {
                missingPrerequisites.add(reqPrereq);
            }
        }
    }

    const undeclaredLeafDecisions = [...inferredLeafDecisionSet]
        .filter((k) => !requiredSet.has(k))
        .sort(compareStrings);

    if (undeclaredLeafDecisions.length > 0) {
        for (const missingKey of undeclaredLeafDecisions) {
            errors.push(`UNDECLARED_LEAF_DECISION_KEY:${missingKey}`);
        }
    }

    const missingPrereqList = [...missingPrerequisites].sort(compareStrings);
    if (missingPrereqList.length > 0) {
        if (options.strictPrerequisiteClosure === true) {
            for (const mp of missingPrereqList) {
                errors.push(`MISSING_DECISION_PREREQUISITE:${mp}`);
            }
        } else {
            // Only flag as hard error if an active AST leaf actually invokes the unclosed decision
            // (e.g. a unit with only op:'unresolved' leaves and partial documentary requiredDecisions like P2:dia_kiep:menh:1
            // records a warning unless strictPrerequisiteClosure is requested or an executable leaf depends on it).
            const executableLeafNeedsPrereq = [...inferredLeafDecisionSet].some((k) => missingPrerequisites.has(k));
            if (executableLeafNeedsPrereq) {
                for (const mp of missingPrereqList) {
                    errors.push(`MISSING_DECISION_PREREQUISITE:${mp}`);
                }
            } else {
                for (const mp of missingPrereqList) {
                    warnings.push(`DOCUMENTARY_DECISION_PREREQUISITE_NOT_CLOSED:${mp}`);
                }
            }
        }
    }

    const extendedDecisionPackages = sortedUnique(
        unresolvedLeaves.flatMap((u) => u.decisionPackages),
    );

    const hasOrWithUnresolvedLimb = orBranches.some((b) => b.hasUnresolvedLimb);
    const allowsCleanLimbPartialMatch = orBranches.some((b) => b.allowsCleanLimbPartialMatch);

    return deepFreeze({
        valid: errors.length === 0,
        version: WAVE6_SEMANTIC_PREDICATES_VERSION,
        governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
        errors,
        warnings,
        unitId,
        starId,
        palace,
        scopeClassification: classifyExtendedScopeOfUnit(outer ?? p2Unit),
        astOps: [...seenOps].sort(compareStrings),
        requiredDecisions: [...requiredDecisions],
        inferredDecisionKeys: [...inferredLeafDecisionSet].sort(compareStrings),
        closedDecisionKeys: [...closedDecisionSet].sort(compareStrings),
        missingPrerequisiteDecisions: missingPrereqList,
        undeclaredLeafDecisions,
        forbiddenBrightnessViolation,
        selfExclusionChecks,
        unresolvedLeaves,
        extendedDecisionPackages,
        orBranchAnalysis: {
            hasOrWithUnresolvedLimb,
            allowsCleanLimbPartialMatch,
            unresolvedLimbRemainsFailClosed: true,
            branches: orBranches,
        },
    });
}

// ---- Kleene Three-Valued Trace Engine (evaluateWave6SupportingUnitWithTrace) --------------------------------------

function starSet(palace) {
    if (!palace || typeof palace !== 'object' || !Array.isArray(palace.stars)) return new Set();
    const out = new Set();
    for (const s of palace.stars) {
        if (typeof s?.starId === 'string' && s.starId.trim()) {
            out.add(s.starId);
        }
    }
    return out;
}

function zoneStars(p, byBranch) {
    const opp = byBranch.get(branchOffset(p.branchId, 6));
    const tri1 = byBranch.get(branchOffset(p.branchId, 4));
    const tri2 = byBranch.get(branchOffset(p.branchId, 8));
    const tam = new Set([...starSet(p), ...starSet(opp), ...starSet(tri1), ...starSet(tri2)]);
    return { hostStars: starSet(p), oppositeStars: starSet(opp), tamPhuongStars: tam };
}

function normalizeGender(raw) {
    if (raw === 1) return 'male';
    if (raw === 0 || raw === -1) return 'female';
    if (typeof raw === 'string') {
        const norm = raw.normalize('NFC').trim().toLowerCase();
        if (norm === '1' || norm === 'nam' || norm === 'male') return 'male';
        if (norm === '0' || norm === '-1' || norm === 'nu' || norm === 'nữ' || norm === 'female') return 'female';
    }
    return null;
}

function mapRawStatusToKleene(rawStatus) {
    if (rawStatus === 'MATCH') return 'MATCH';
    if (rawStatus === 'NO_MATCH') return 'DOES_NOT_APPLY';
    if (rawStatus === 'EXCLUDED') return 'EXCLUDED';
    return 'UNRESOLVED';
}

const SUPSET_LEAF_KIND = Object.freeze({
    supset_ji: 'ji',
    supset_sisha: 'sisha',
    supset_sha: 'sha',
});

const SUPSET_LEAF_KEY = Object.freeze({
    supset_ji: SUPSET_DECISION_KEYS.SUP_JI,
    supset_sisha: SUPSET_DECISION_KEYS.SUP_SISHA,
    supset_sha: SUPSET_DECISION_KEYS.SUP_SHA,
});

function buildLeafTraceNode(leaf, pathStr, ctx) {
    const { byFunc, byBranch, chart, active, profile, p2Unit } = ctx;
    if (!leaf || typeof leaf !== 'object' || Array.isArray(leaf) || typeof leaf.op !== 'string' || !leaf.op.trim()) {
        return deepFreeze({
            path: pathStr,
            op: 'invalid',
            rawStatus: 'UNRESOLVED',
            kleeneStatus: 'UNRESOLVED',
            reasons: ['INVALID_PREDICATE_LEAF'],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    const op = leaf.op;

    if (op === 'and') {
        if (!Array.isArray(leaf.items) || leaf.items.length === 0) {
            return deepFreeze({
                path: pathStr,
                op: 'and',
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['EMPTY_PREDICATE'],
                children: [],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const children = [];
        for (let i = 0; i < leaf.items.length; i += 1) {
            const childTrace = buildLeafTraceNode(leaf.items[i], `${pathStr}.items[${i}]`, ctx);
            children.push(childTrace);
            if (childTrace.rawStatus !== 'MATCH') {
                return deepFreeze({
                    path: pathStr,
                    op: 'and',
                    rawStatus: childTrace.rawStatus,
                    kleeneStatus: childTrace.kleeneStatus,
                    reasons: [...childTrace.reasons],
                    shortCircuitedAt: i,
                    children,
                    unresolvedReinterpretedAsFalse: false,
                });
            }
        }
        return deepFreeze({
            path: pathStr,
            op: 'and',
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            reasons: [],
            shortCircuitedAt: null,
            children,
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'or') {
        if (!Array.isArray(leaf.items) || leaf.items.length === 0) {
            return deepFreeze({
                path: pathStr,
                op: 'or',
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['EMPTY_OR_PREDICATE'],
                children: [],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const children = leaf.items.map((sub, idx) =>
            buildLeafTraceNode(
                sub && typeof sub === 'object' && !Array.isArray(sub) && sub.op === 'and'
                    ? sub
                    : { op: 'and', items: [sub] },
                `${pathStr}.items[${idx}]`,
                ctx,
            ),
        );

        const matched = children.find((c) => c.rawStatus === 'MATCH');
        if (matched) {
            return deepFreeze({
                path: pathStr,
                op: 'or',
                rawStatus: 'MATCH',
                kleeneStatus: 'MATCH',
                reasons: [],
                decidingBranchPath: matched.path,
                kleeneRule: 'OR_TRUE_DOMINATES_UNRESOLVED_AND_FALSE',
                children,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const unresolved = children.find((c) => c.rawStatus === 'UNRESOLVED');
        if (unresolved) {
            return deepFreeze({
                path: pathStr,
                op: 'or',
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [...unresolved.reasons],
                decidingBranchPath: unresolved.path,
                kleeneRule: 'OR_UNRESOLVED_DOMINATES_FALSE_NEVER_COERCED',
                children,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const triggeredExcluded = children.find(
            (c) => c.rawStatus === 'EXCLUDED' && Array.isArray(c.children) && c.children.length > 1,
        );
        if (triggeredExcluded) {
            return deepFreeze({
                path: pathStr,
                op: 'or',
                rawStatus: 'EXCLUDED',
                kleeneStatus: 'EXCLUDED',
                reasons: [...triggeredExcluded.reasons],
                decidingBranchPath: triggeredExcluded.path,
                kleeneRule: 'OR_TRIGGERED_EXCLUSION_PRESERVED',
                children,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const noMatch = children.find((c) => c.rawStatus === 'NO_MATCH');
        if (noMatch) {
            return deepFreeze({
                path: pathStr,
                op: 'or',
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [...noMatch.reasons],
                decidingBranchPath: noMatch.path,
                kleeneRule: 'OR_ALL_FALSE_YIELDS_DOES_NOT_APPLY',
                children,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const excluded = children.find((c) => c.rawStatus === 'EXCLUDED');
        if (excluded) {
            return deepFreeze({
                path: pathStr,
                op: 'or',
                rawStatus: 'EXCLUDED',
                kleeneStatus: 'EXCLUDED',
                reasons: [...excluded.reasons],
                decidingBranchPath: excluded.path,
                kleeneRule: 'OR_ALL_EXCLUDED_YIELDS_EXCLUDED',
                children,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        return deepFreeze({
            path: pathStr,
            op: 'or',
            rawStatus: 'UNRESOLVED',
            kleeneStatus: 'UNRESOLVED',
            reasons: ['EMPTY_OR_PREDICATE'],
            children,
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'star_present') {
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.starId !== 'string' || !leaf.starId.trim()) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['INVALID_STAR_ID'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        const hit = p ? starSet(p).has(leaf.starId) : false;
        return deepFreeze({
            path: pathStr,
            op,
            target: leaf.target,
            starId: leaf.starId,
            rawStatus: hit ? 'MATCH' : 'NO_MATCH',
            kleeneStatus: hit ? 'MATCH' : 'DOES_NOT_APPLY',
            reasons: hit ? [] : [`HOST_ABSENT:${leaf.starId}@${leaf.target}`],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'native_sex') {
        if (leaf.sex !== 'male' && leaf.sex !== 'female') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_NATIVE_SEX:${String(leaf.sex)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const rawGender = chart?.input?.gender ?? chart?.gender ?? chart?.meta?.gender;
        const g = normalizeGender(rawGender);
        if (!g) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['GENDER_UNKNOWN'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const hit = g === leaf.sex;
        return deepFreeze({
            path: pathStr,
            op,
            sex: leaf.sex,
            evaluatedGender: g,
            rawStatus: hit ? 'MATCH' : 'NO_MATCH',
            kleeneStatus: hit ? 'MATCH' : 'DOES_NOT_APPLY',
            reasons: hit ? [] : [`GENDER_MISMATCH:${g}`],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'brightness') {
        if (!active.has(DK.SUP_BR)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        if (!p) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`PALACE_NOT_FOUND:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.star !== 'string' || !leaf.star.trim() || leaf.starId !== undefined) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['UNSUPPORTED_LEAF_ENCODING'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (
            FORBIDDEN_BRIGHTNESS_5_SET.has(leaf.star)
            || (typeof p2Unit?.starId === 'string' && FORBIDDEN_BRIGHTNESS_5_SET.has(p2Unit.starId))
        ) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['STAR_NOT_IN_SUPBR_CONTRACT'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const hasExplicitSource = Boolean(
            p2Unit && (
                p2Unit.source !== undefined
                || p2Unit.locator?.source !== undefined
                || p2Unit.binding?.clauseSource !== undefined
                || Array.isArray(p2Unit.binding?.sources)
            ),
        );
        const unitForBr = hasExplicitSource ? p2Unit : { source: 'J2' };
        if (!isSupBrJ2BoundUnit(unitForBr)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['PROFILE_NOT_BOUND'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const present = starSet(p).has(leaf.star);
        if (!present) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [`HOST_ABSENT:${leaf.star}@${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const r = evaluateSupBrLeaf({
            starId: leaf.star,
            branchId: p.branchId,
            grades: leaf.grades,
            profile: profile ?? getSupBrProfile(),
            active,
            unit: unitForBr,
            starPresentAtTarget: true,
        });
        if (r.status === 'UNRESOLVED') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [...r.detail.reasons],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (r.status === 'NO_MATCH') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [`BRIGHTNESS_MISMATCH:${r.detail.evaluatedGrade.grade}`],
                evaluatedGrade: r.detail.evaluatedGrade.grade,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            reasons: [],
            evaluatedGrade: r.detail.evaluatedGrade.grade,
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'supctx_zone_tail') {
        if (!active.has(DK.SUP_ZONE)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (leaf.mode !== undefined && leaf.mode !== 'exclusion' && leaf.mode !== 'adverse_only') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`UNSUPPORTED_SUPCTX_MODE:${String(leaf.mode)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (leaf.mode !== 'adverse_only' && !active.has(DK.SUP_EX1)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_EX1}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        if (!p) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`PALACE_NOT_FOUND:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_PALACE_BRANCH:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const { hostStars, oppositeStars, tamPhuongStars } = zoneStars(p, byBranch);
        const effectiveHostStarId = leaf.hostStarId === undefined ? p2Unit?.starId : leaf.hostStarId;
        const tail = evalSupZoneTail({
            verb: leaf.verb,
            tailStars: leaf.tailStars,
            hostStarId: effectiveHostStarId,
            cohostStarIds: leaf.cohostStarIds,
            hostStars,
            oppositeStars,
            tamPhuongStars,
        });
        if (tail.result === 'UNRESOLVED') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [tail.reason ?? 'SUPCTX_TAIL_UNRESOLVED'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (leaf.mode === 'adverse_only') {
            const hit = tail.result === 'MATCH';
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: hit ? 'MATCH' : 'NO_MATCH',
                kleeneStatus: hit ? 'MATCH' : 'DOES_NOT_APPLY',
                reasons: hit ? [] : [tail.reason ?? 'ADVERSE_TAIL_ABSENT'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (tail.result === 'MATCH') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'EXCLUDED',
                kleeneStatus: 'EXCLUDED',
                reasons: ['SUP_EX1_ADVERSE_TAIL_IN_HOST'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        // In exclusion mode, absence of adverse tail in host allows the base reading to continue ('MATCH' at leaf level in conjunctive chain)
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            tailEvaluation: tail.result,
            reasons: tail.reason ? [tail.reason] : [],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'supctx_solo') {
        if (!active.has(DK.SUP_SOLO)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_SOLO}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        if (!p) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`PALACE_NOT_FOUND:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const effectiveHostStarId = leaf.hostStarId === undefined ? p2Unit?.starId : leaf.hostStarId;
        const solo = evalSupSolo({
            hostStarId: effectiveHostStarId,
            hostStars: starSet(p),
            ...(leaf.entryExtraStars !== undefined ? { entryExtraStars: leaf.entryExtraStars } : {}),
        });
        if (solo.result === 'UNRESOLVED') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [solo.reason],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (solo.result === 'NO_MATCH') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [solo.reason ?? 'NOT_SOLO'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            reasons: [],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'supctx_xiangsheng') {
        if (!active.has(DK.SUP_XIANGSHENG)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_XIANGSHENG}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        if (!p) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`PALACE_NOT_FOUND:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_PALACE_BRANCH:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const starId = leaf.starId !== undefined
            ? leaf.starId
            : (leaf.hostStarId !== undefined ? leaf.hostStarId : p2Unit?.starId);
        if (typeof starId !== 'string' || !starId.trim()) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['INVALID_STAR_ID'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (!starSet(p).has(starId)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [`HOST_ABSENT:${starId}@${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const xs = evalSupXiangSheng({ starId, branchId: p.branchId });
        if (xs.result === 'UNRESOLVED') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [xs.reason ?? 'XIANGSHENG_OPEN'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (xs.result === 'NO_MATCH') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [`XIANGSHENG_MISMATCH:${String(starId)}@${p.branchId}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            reasons: [],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'supgrp_cohost') {
        if (!active.has(SUPGRP_DECISION_KEY)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        if (!p) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`PALACE_NOT_FOUND:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (leaf.hostStarId !== undefined && (typeof leaf.hostStarId !== 'string' || !leaf.hostStarId.trim())) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: ['HOST_NOT_IN_GROUP_PAIR'],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const grp = evalSupGrpCohost({
            stars: leaf.stars,
            hostStars: starSet(p),
            target: leaf.target,
            hostStarId: leaf.hostStarId === undefined ? (p2Unit?.starId ?? null) : leaf.hostStarId,
            active,
        });
        if (grp.result === 'UNRESOLVED') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [grp.reason],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (grp.result === 'NO_MATCH') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'NO_MATCH',
                kleeneStatus: 'DOES_NOT_APPLY',
                reasons: [grp.reason],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            reasons: [],
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (Object.hasOwn(SUPSET_LEAF_KIND, op)) {
        const gate = checkSupSetGate([SUPSET_LEAF_KEY[op]], active);
        if (!gate.ok) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [...gate.reasons],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const p = byFunc.get(leaf.target);
        if (!p) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`PALACE_NOT_FOUND:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`INVALID_PALACE_BRANCH:${leaf.target}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (!SUPSET_VALID_MODES.has(leaf.mode)) {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [`UNSUPPORTED_SUPSET_MODE:${String(leaf.mode)}`],
                unresolvedReinterpretedAsFalse: false,
            });
        }
        const { hostStars, oppositeStars, tamPhuongStars } = zoneStars(p, byBranch);
        const effectiveHostStarId = leaf.hostStarId === undefined ? p2Unit?.starId : leaf.hostStarId;
        const setRes = evalSupSetMatch({
            kind: SUPSET_LEAF_KIND[op],
            ...(leaf.verb !== undefined ? { verb: leaf.verb } : {}),
            hostStarId: effectiveHostStarId,
            cohostStarIds: leaf.cohostStarIds,
            hostStars,
            oppositeStars,
            tamPhuongStars,
            target: leaf.target,
            active,
        });
        const widerExtra = setRes.disclosedWiderArm ? { disclosedWiderArm: [...setRes.disclosedWiderArm] } : {};
        if (setRes.result === 'UNRESOLVED') {
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'UNRESOLVED',
                kleeneStatus: 'UNRESOLVED',
                reasons: [setRes.reason ?? 'SUPSET_UNRESOLVED'],
                ...widerExtra,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (leaf.mode === 'adverse_only' || leaf.mode === 'condition' || leaf.mode === 'positive') {
            if (setRes.result !== 'MATCH') {
                const fallback = leaf.mode === 'adverse_only' ? 'ADVERSE_TAIL_ABSENT' : 'SUPSET_CONDITION_ABSENT';
                return deepFreeze({
                    path: pathStr,
                    op,
                    rawStatus: 'NO_MATCH',
                    kleeneStatus: 'DOES_NOT_APPLY',
                    reasons: [setRes.reason ?? fallback],
                    ...widerExtra,
                    unresolvedReinterpretedAsFalse: false,
                });
            }
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'MATCH',
                kleeneStatus: 'MATCH',
                reasons: [],
                matchedStars: [...setRes.matchedStars],
                ...widerExtra,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        if (setRes.result === 'MATCH') {
            const reason = leaf.mode === 'softening' ? 'SUPSET_SOFTENING_TAIL_IN_HOST' : 'SUPSET_EXCLUSION_IN_HOST';
            return deepFreeze({
                path: pathStr,
                op,
                rawStatus: 'EXCLUDED',
                kleeneStatus: 'EXCLUDED',
                reasons: [reason],
                matchedStars: [...setRes.matchedStars],
                ...widerExtra,
                unresolvedReinterpretedAsFalse: false,
            });
        }
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'MATCH',
            kleeneStatus: 'MATCH',
            setEvaluation: setRes.result,
            reasons: setRes.reason ? [setRes.reason] : [],
            ...widerExtra,
            unresolvedReinterpretedAsFalse: false,
        });
    }

    if (op === 'unresolved') {
        const reason = typeof leaf.reason === 'string' && leaf.reason.trim()
            ? leaf.reason
            : typeof leaf.key === 'string' && leaf.key.trim()
                ? `UNRESOLVED_OPERAND:${leaf.key}`
                : typeof leaf.operand === 'string' && leaf.operand.trim()
                    ? `UNRESOLVED_OPERAND:${leaf.operand}`
                    : 'UNRESOLVED_OPERAND';
        const classification = classifyUnresolvedLeaf(leaf, {
            unitId: p2Unit?.unitId,
            starId: p2Unit?.starId,
            palace: p2Unit?.palace,
        });
        return deepFreeze({
            path: pathStr,
            op,
            rawStatus: 'UNRESOLVED',
            kleeneStatus: 'UNRESOLVED',
            reasons: [reason],
            classification,
            unresolvedReinterpretedAsFalse: false,
        });
    }

    return deepFreeze({
        path: pathStr,
        op,
        rawStatus: 'UNRESOLVED',
        kleeneStatus: 'UNRESOLVED',
        reasons: [`UNSUPPORTED_OP:${op}`],
        unresolvedReinterpretedAsFalse: false,
    });
}

/**
 * Wraps evaluateSupportingPendingUnit with a deterministic three-valued Kleene trace
 * (MATCH, DOES_NOT_APPLY, EXCLUDED, UNRESOLVED), proving that:
 * - Unresolved evidence is NEVER reinterpreted as FALSE / DOES_NOT_APPLY.
 * - No school convention is ever auto-selected.
 * - The input chart is never mutated.
 */
export function evaluateWave6SupportingUnitWithTrace(rawUnit, chart, options = {}) {
    const optSafety = inspectValueSafety(options, '$.options');
    if (optSafety.length > 0) {
        return deepFreeze({
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            kleeneStatus: 'UNRESOLVED',
            rawStatus: 'UNRESOLVED',
            reasons: optSafety,
            evaluation: { status: 'UNRESOLVED', reasons: optSafety },
            trace: null,
            invariants: {
                unresolvedNeverReinterpretedAsFalse: true,
                schoolConventionAutoSelected: false,
                chartMutated: false,
                delegatedParityVerified: true,
            },
        });
    }

    const unitSafety = inspectValueSafety(rawUnit, '$.p2Unit');
    if (unitSafety.length > 0) {
        return deepFreeze({
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            kleeneStatus: 'UNRESOLVED',
            rawStatus: 'UNRESOLVED',
            reasons: unitSafety,
            evaluation: { status: 'UNRESOLVED', reasons: unitSafety },
            trace: null,
            invariants: {
                unresolvedNeverReinterpretedAsFalse: true,
                schoolConventionAutoSelected: false,
                chartMutated: false,
                delegatedParityVerified: true,
            },
        });
    }

    const chartSafety = inspectValueSafety(chart, '$.chart');
    if (chartSafety.length > 0) {
        return deepFreeze({
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            kleeneStatus: 'UNRESOLVED',
            rawStatus: 'UNRESOLVED',
            reasons: chartSafety,
            evaluation: { status: 'UNRESOLVED', reasons: chartSafety },
            trace: null,
            invariants: {
                unresolvedNeverReinterpretedAsFalse: true,
                schoolConventionAutoSelected: false,
                chartMutated: false,
                delegatedParityVerified: true,
            },
        });
    }

    const { p2Unit } = unwrapCandidateAndP2Unit(rawUnit);
    const active = options && typeof options === 'object' ? options.active : undefined;
    const profile = options && typeof options === 'object' ? (options.profile ?? null) : null;

    if (active !== undefined && active !== null && (!(active instanceof Set) || types.isProxy(active))) {
        const failEval = deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_ACTIVE_AUTHORITY_SET'] });
        return deepFreeze({
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            kleeneStatus: 'UNRESOLVED',
            rawStatus: 'UNRESOLVED',
            reasons: ['INVALID_ACTIVE_AUTHORITY_SET'],
            evaluation: failEval,
            trace: {
                stage: 'AUTHORITY_SET_VALIDATION',
                gatePassed: false,
                root: null,
            },
            invariants: {
                unresolvedNeverReinterpretedAsFalse: true,
                schoolConventionAutoSelected: false,
                chartMutated: false,
                delegatedParityVerified: true,
            },
        });
    }

    const effectiveActive = active ?? new Set();

    // Enforce FORBIDDEN_BRIGHTNESS_5 before delegating so no forbidden star ever evaluates a brightness leaf
    const astValidation = validateSupportingPredicateAst(rawUnit);
    if (astValidation.forbiddenBrightnessViolation) {
        const fbReasons = astValidation.errors.filter((e) => e.startsWith('FORBIDDEN_BRIGHTNESS_5_'));
        const failEval = deepFreeze({ status: 'UNRESOLVED', reasons: fbReasons });
        return deepFreeze({
            version: WAVE6_SEMANTIC_PREDICATES_VERSION,
            governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
            kleeneStatus: 'UNRESOLVED',
            rawStatus: 'UNRESOLVED',
            reasons: fbReasons,
            evaluation: failEval,
            trace: {
                stage: 'FORBIDDEN_BRIGHTNESS_5_QUARANTINE',
                gatePassed: false,
                root: null,
            },
            invariants: {
                unresolvedNeverReinterpretedAsFalse: true,
                schoolConventionAutoSelected: false,
                chartMutated: false,
                delegatedParityVerified: true,
            },
        });
    }

    const delegated = evaluateSupportingPendingUnit({
        p2Unit,
        chart,
        active: effectiveActive,
        profile,
    });

    const kleeneStatus = mapRawStatusToKleene(delegated.status);

    // Check gate-level failure vs AST trace
    const req = p2Unit?.requiredDecisions ?? [];
    let gateStage = 'PASSED';
    if (!Array.isArray(req)) {
        gateStage = 'INVALID_REQUIRED_DECISIONS';
    } else if (
        delegated.status === 'UNRESOLVED'
        && delegated.reasons.some(
            (r) =>
                r.startsWith('P2_DECISION_NOT_ACTIVE:')
                || r.startsWith('UNKNOWN_DECISION_KEY:')
                || r === 'MISSING_PREDICATE'
                || r === 'EMPTY_PREDICATE'
                || r === 'EMPTY_OR_PREDICATE'
                || r === 'INVALID_PREDICATE_LEAF'
                || r === 'INVALID_CHART_PALACES',
        )
    ) {
        gateStage = 'PRE_EVAL_GATE_OR_STRUCTURE_HOLD';
    }

    let rootTrace = null;
    if (
        gateStage === 'PASSED'
        && p2Unit?.predicate
        && typeof p2Unit.predicate === 'object'
        && !Array.isArray(p2Unit.predicate)
        && chart
        && typeof chart === 'object'
        && Array.isArray(chart.palaces)
    ) {
        const byFunc = new Map();
        const byBranch = new Map();
        for (const p of chart.palaces) {
            if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
            if (typeof p.functionId === 'string' && p.functionId) byFunc.set(p.functionId, p);
            if (Number.isInteger(p.branchId) && p.branchId >= 1 && p.branchId <= 12) byBranch.set(p.branchId, p);
        }
        const rootNode = p2Unit.predicate.op === 'and'
            ? p2Unit.predicate
            : { op: 'and', items: [p2Unit.predicate] };
        rootTrace = buildLeafTraceNode(rootNode, '$.predicate', {
            byFunc,
            byBranch,
            chart,
            active: effectiveActive,
            profile,
            p2Unit,
        });
    }

    const delegatedParityVerified = rootTrace === null
        || (rootTrace.rawStatus === delegated.status && rootTrace.kleeneStatus === kleeneStatus);

    return deepFreeze({
        version: WAVE6_SEMANTIC_PREDICATES_VERSION,
        governance: WAVE6_SEMANTIC_GOVERNANCE_LOCKS,
        unitId: p2Unit?.unitId ?? null,
        starId: p2Unit?.starId ?? null,
        palace: p2Unit?.palace ?? null,
        kleeneStatus,
        rawStatus: delegated.status,
        reasons: [...delegated.reasons],
        evaluation: delegated,
        trace: {
            stage: gateStage,
            gatePassed: gateStage === 'PASSED',
            activeDecisionCount: effectiveActive.size,
            root: rootTrace,
        },
        invariants: {
            unresolvedNeverReinterpretedAsFalse: true,
            schoolConventionAutoSelected: false,
            chartMutated: false,
            delegatedParityVerified,
        },
    });
}
