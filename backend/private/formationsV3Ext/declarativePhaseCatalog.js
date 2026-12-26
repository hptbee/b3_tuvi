// Declarative Per-Formation AST Phase Catalog (`b3.formations-ast.declarative-phase-catalog/1`).
//
// Additive-only private Layer-2 structural module under `backend/private/formationsV3Ext/`:
// - Encodes 18 key formations as declarative AST phase specs (`baseStructure`,
//   `establishment`, `reinforcement`, `breaker`, `transformation`, `rescue`) evaluated
//   strictly through `evaluateTreeV3Ext` and normalized through `computeCanonicalLifecycleState`,
//   eliminating procedural-vs-AST drift.
// - Covers:
//     * P0 Pilot (1): `FD-P3-28` (`combo_28`, Phiem Thuy Dao Hoa)
//     * Tier-1 D2P-3 Cohort (3): `FD-V07` (`combo_07`), `FD-V12A` (`combo_12`), `FD-V55A` (`combo_55`)
//     * Tier-2 Ming W1 `pureGeometrySpecs7` Cohort (7): `patterns-19/20`, `dinggui-04/05/18`, `dingfu-03/05`
//     * Wave 12/16/24/25 Flagship Contrasts (7): `combo_01`, `combo_10`, `combo_15`,
//       `combo_22`, `combo_41a`, `combo_44`, `combo_46`
//
// Strictly INERT / WITHHELD: zero public exposure, zero HTTP routes, zero scoring/netting,
// interpretationAllowed strictly false, sourceAuthentication/rights strictly UNRESOLVED.

import { types } from 'node:util';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { formationChartRecord } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { FORMATION_CAPTURES_V1, FORMATION_CONFLICT_VARIANTS_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { FORMATION_LIFECYCLE_METADATA_23 } from '../../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import { M, N, U } from '../../src/knowledge/semantics/formationsV3/status.js';
import {
    validateTreeV3Ext,
    isInertSpecProbeToken,
} from './schemaAndAuthority.js';
import {
    prepareFormationChartV3Ext,
    formationChartRecordV3Ext,
} from './operatorsBasicExt.js';
import { evaluateTreeV3Ext } from './evaluateExt.js';
import {
    CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    computeCanonicalLifecycleState,
} from './canonicalLifecycleEngine.js';

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const key of Object.getOwnPropertyNames(value)) {
                deepFreeze(value[key], seen);
            }
            Object.freeze(value);
        }
    }
    return value;
};

const uniqueSorted = (items) => [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))].sort();
const uniqueOrdered = (items) => [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))];

export const DECLARATIVE_PHASE_CATALOG_SCHEMA = 'b3.formations-ast.declarative-phase-catalog/1';

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SPOOF_KEYS = new Set([
    'approved', 'authorized', 'ownerAuthorized', 'releaseAuthorized',
    'bypassAuthority', 'bypassD2', 'bypassGates', 'overrideAuthority',
    'forceRelease', 'forceApplies', 'grantPublication', 'publicRelease',
    'interpretationAllowed', 'publication', 'editorialRelease', 'publicExposure',
    'winner', 'winnerProfileId', 'score', 'scores', 'weight', 'rank',
]);
const ALLOWED_EVAL_OPTIONS = new Set([
    'probeToken',
    'tuHoaProfileId',
    'schoolProfileId',
    'hour',
    'hourBranch',
    'chiHour',
    'yearStem',
    'canYear',
    'birthContext',
    'birthTime',
    'birthStem',
    'gender',
    'provenance',
    'adverseSignals',
    'polarityContrastSignals',
]);

function isPlainRecord(value) {
    if (value === null || typeof value !== 'object' || types.isProxy(value) || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function hasHostileDescriptors(obj, active = new WeakSet(), depth = 0, budget = { count: 0 }, maxNodes = 2048, maxDepth = 12) {
    if (obj === null || typeof obj !== 'object') return false;
    if (types.isProxy(obj) || depth > maxDepth || ++budget.count > maxNodes) return true;
    if (active.has(obj)) return true;
    active.add(obj);
    try {
        if (!Array.isArray(obj)) {
            const proto = Object.getPrototypeOf(obj);
            if (proto !== Object.prototype && proto !== null) return true;
        }
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || d.get !== undefined || d.set !== undefined) return true;
            if (!Array.isArray(obj) && !d.enumerable) return true;
            if (d.value !== null && typeof d.value === 'object') {
                if (hasHostileDescriptors(d.value, active, depth + 1, budget, maxNodes, maxDepth)) return true;
            }
        }
        return false;
    } catch {
        return true;
    } finally {
        active.delete(obj);
    }
}

function phaseSpec({ predicateId, ast, sourceSupported = true, evidenceRefs = [], blockingContracts = [], targetBreakerIds = null }) {
    return {
        predicateId,
        ast,
        sourceSupported,
        evidenceRefs,
        blockingContracts,
        ...(Array.isArray(targetBreakerIds) ? { targetBreakerIds } : {}),
    };
}

function buildCombo46Breaker12PalaceTptcAst() {
    return {
        op: 'or',
        items: PALACE_FUNCTION_ORDER.map((palaceId) => ({
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: palaceId, starIds: ['van_khuc', 'cu_mon'], at: 'target', quantifier: 'all' },
                { op: 'branch', target: palaceId, branches: ['Ngọ', 'Tuất'] },
                { op: 'stars_in_zone', target: palaceId, starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
            ],
        })),
    };
}

const RAW_DECLARATIVE_PHASE_SPECS = [
    // =========================================================================
    // 1. P0 Pilot (1): FD-P3-28 (combo_28)
    // =========================================================================
    {
        specId: 'DPC-P0-FD-P3-28',
        formationId: 'combo_28',
        definitionId: 'FD-P3-28',
        cohort: 'P0_PILOT',
        name: 'Phiếm Thủy Đào Hoa',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-P3-28:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Hợi', 'Tý'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt#T1-PHU-GIAI-84'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-P3-28:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Hợi', 'Tý'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'target', quantifier: 'any' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt#T1-PHU-GIAI-84',
                    'docs/knowledge/decisions/phiem-thuy-dao-hoa.json#T1-DECISION-28',
                ],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },

    // =========================================================================
    // 2. Tier-1 D2P-3 Conflict Tie-Break Cohort (3): FD-V07, FD-V12A, FD-V55A
    // =========================================================================
    {
        specId: 'DPC-T1-FD-V07',
        formationId: 'combo_07',
        definitionId: 'FD-V07A',
        cohort: 'TIER1_D2P3',
        name: 'Cự Nhật Đồng Cung',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'D2P-3_CONFLICT_TIEBREAK'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V07:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thai_duong'], at: 'target', quantifier: 'any' },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/cu-nhat-dong-cung/span.txt#phu-giai/88'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V07:establishment',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thai_duong'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/passages/cu-nhat-dong-cung/span.txt#phu-giai/88',
                    'docs/knowledge/decisions/cu-nhat-dong-cung.json',
                ],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T1-FD-V12A',
        formationId: 'combo_12',
        definitionId: 'FD-V12A',
        cohort: 'TIER1_D2P3',
        name: 'Tham Vũ Đồng Hành',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'D2P-3_CONFLICT_TIEBREAK'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V12A:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/tham-vu-dong-hanh/span.txt#phu-giai/83'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V12A:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Mùi'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/passages/tham-vu-dong-hanh/span.txt#phu-giai/83',
                    'docs/knowledge/decisions/tham-vu-dong-hanh.json',
                ],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T1-FD-V55A',
        formationId: 'combo_55',
        definitionId: 'FD-V55A',
        cohort: 'TIER1_D2P3',
        name: 'Nhật Lệ Trung Thiên',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'D2P-3_CONFLICT_TIEBREAK'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V55A:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/nhat-le-trung-thien/span.txt#phu-giai/70'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V55A:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Ngọ'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/passages/nhat-le-trung-thien/span.txt#phu-giai/70',
                    'docs/knowledge/decisions/nhat-le-trung-thien.json',
                ],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },

    // =========================================================================
    // 3. Tier-2 Ming W1 pureGeometrySpecs7 Cohort (7)
    // =========================================================================
    {
        specId: 'DPC-T2-PATTERNS-19',
        formationId: 'patterns-19',
        definitionId: 'W3-PURE-01-PATTERNS-19',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Phụ Bật Giáp Mệnh',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'patterns-19:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['ta_phu', 'huu_bat'] },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt:L168', 'w1_shisi_A.txt:L21-25'],
            }),
            establishment: phaseSpec({
                predicateId: 'patterns-19:establishment',
                ast: { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt:L168', 'w1_shisi_A.txt:L21-25', 'w1_shisi_B.txt:L17-21'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T2-PATTERNS-20',
        formationId: 'patterns-20',
        definitionId: 'W3-PURE-02-PATTERNS-20',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Xương Khúc Giáp Mệnh',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'patterns-20:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['van_xuong', 'van_khuc'] },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt', 'w1_shisi_A.txt:L21-25'],
            }),
            establishment: phaseSpec({
                predicateId: 'patterns-20:establishment',
                ast: { op: 'flank_split', target: 'menh', starIds: ['van_xuong', 'van_khuc'] },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt', 'w1_gusui_G.txt', 'w1_shisi_A.txt:L21-25'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T2-DINGGUI-04',
        formationId: 'dinggui-04',
        definitionId: 'W3-PURE-03-DINGGUI-04',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Nguyệt Sinh Thương Hải',
        anchors: ['dien_trach'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-04:base',
                ast: { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_am'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt#dinggui-04'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-04:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'dien_trach', branches: ['Tý'] },
                        { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_am'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt#dinggui-04'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T2-DINGGUI-05',
        formationId: 'dinggui-05',
        definitionId: 'W3-PURE-04-DINGGUI-05',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Phụ Bật Củng Chủ',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-05:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt#dinggui-05'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-05:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                                { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt#dinggui-05'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T2-DINGGUI-18',
        formationId: 'dinggui-18',
        definitionId: 'W3-PURE-05-DINGGUI-18',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Vũ Khúc Thủ Viên',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-18:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['vu_khuc'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L43'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-18:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['vu_khuc'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L43'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T2-DINGFU-03',
        formationId: 'dingfu-03',
        definitionId: 'W3-PURE-06-DINGFU-03',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Tài Lộc Giáp Mã',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingfu-03:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L30'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingfu-03:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                        { op: 'flank_split', target: 'menh', starIds: ['vu_khuc', 'loc_ton'] },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L30'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-T2-DINGFU-05',
        formationId: 'dingfu-05',
        definitionId: 'W3-PURE-07-DINGFU-05',
        cohort: 'TIER2_W1_PURE_GEOMETRY',
        name: 'Nhật Nguyệt Chiếu Bích',
        anchors: ['dien_trach'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingfu-05:base',
                ast: { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L31'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingfu-05:establishment',
                ast: { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L31'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },

    // =========================================================================
    // 4. Wave 12/16/24/25 Flagship Contrasts (7):
    //    combo_01, combo_10, combo_15, combo_22, combo_41a, combo_44, combo_46
    // =========================================================================
    {
        specId: 'DPC-W25-COMBO-01',
        formationId: 'combo_01',
        definitionId: 'FD-01',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Tử Phủ Đồng Cung',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'MDC-D3/1#FORMATIONS', 'D2P-7_UNDEFINED_SET'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_01:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Dần', 'Thân'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/tu-phu-dong-cung/span.txt#phu-giai/57', 'A3-SPEC-WM22-01'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_01:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Dần', 'Thân'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-01#establishment'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_01:reinforcement',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-01#loc_ton_tptc'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_01:breaker_6sat',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
                        {
                            op: 'stars_in_zone',
                            target: 'menh',
                            starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
                            at: 'tam_phuong_tu_chinh',
                            quantifier: 'any',
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['WAVE25_COMBO01_BREAKER_AST#6sat', 'A3-SPEC-WM22-01#breaker'],
            }),
            transformation: null,
            rescue: phaseSpec({
                predicateId: 'combo_01:rescue_loc_tam_hoa',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', target: 'menh', at: 'tam_phuong_tu_chinh' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'tam_phuong_tu_chinh' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-01#transformation_or_restoration'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
                targetBreakerIds: ['combo_01:breaker_6sat'],
            }),
        },
    },
    {
        specId: 'DPC-W24-COMBO-10',
        formationId: 'combo_10',
        definitionId: 'WF12-03',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Nhật Chiếu Lôi Môn',
        anchors: ['menh', 'quan_loc'],
        requiredContracts: ['MDC-D2/1', 'MDC-D3/1#FORMATIONS', 'DN_BOUNDARY_OPEN'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_10:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-04#base'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_10:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                        { op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-04#establishment'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_10:reinforcement',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                        { op: 'birth_stem', stems: ['Ất', 'Tân', 'Nhâm', 'Quý', 'Mậu'], mode: 'include' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-04#transformation_or_restoration'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_10:breaker',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'birth_time', bucket: 'NIGHT', boundaryPolicy: 'DN_AGREE_STRICT' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', sourceStarId: 'thai_duong', target: 'menh', at: 'tam_phuong_tu_chinh' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-04#breaker'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-W24-COMBO-15',
        formationId: 'combo_15',
        definitionId: 'W3-GATED-01-COMBO_15',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Thạch Trung Ẩn Ngọc',
        anchors: ['menh', 'than'],
        requiredContracts: ['MDC-D2/1', 'MDC-D3/1#FORMATIONS', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_15:base',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'and',
                            items: [
                                { op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] },
                                { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L90-92',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L77',
                    'W3-GATED-01-COMBO_15',
                ],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_15:establishment',
                ast: {
                    op: 'and',
                    items: [
                        {
                            op: 'or',
                            items: [
                                {
                                    op: 'and',
                                    items: [
                                        { op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] },
                                        { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                                        {
                                            op: 'or',
                                            items: [
                                                { op: 'tu_hoa', starIds: ['hoa_khoa'], target: 'menh', at: 'tam_hop' },
                                                { op: 'tu_hoa', starIds: ['hoa_quyen'], target: 'menh', at: 'tam_hop' },
                                                { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'tam_hop' },
                                            ],
                                        },
                                    ],
                                },
                                {
                                    op: 'and',
                                    items: [
                                        { op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] },
                                        { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                                        {
                                            op: 'or',
                                            items: [
                                                { op: 'tu_hoa', starIds: ['hoa_khoa'], target: 'than', at: 'tam_hop' },
                                                { op: 'tu_hoa', starIds: ['hoa_quyen'], target: 'than', at: 'tam_hop' },
                                                { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'than', at: 'tam_hop' },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                        { op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'exclude' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L90-92',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L77',
                    'W3-GATED-01-COMBO_15',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_15:reinforcement',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'and',
                            items: [
                                { op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] },
                                { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                                { op: 'stars_in_zone', target: 'than', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L90-92',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L77',
                ],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_15:breaker',
                ast: {
                    op: 'and',
                    items: [
                        {
                            op: 'or',
                            items: [
                                {
                                    op: 'and',
                                    items: [
                                        { op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] },
                                        { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                                    ],
                                },
                                {
                                    op: 'and',
                                    items: [
                                        { op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] },
                                        { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                                    ],
                                },
                            ],
                        },
                        { op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'include' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L77'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-W25-COMBO-22',
        formationId: 'combo_22',
        definitionId: 'WF12-08',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Tài Ấm Giáp Ấn',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'MDC-D3/1#FORMATIONS'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_22:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['thien_luong'], offset: 1, quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-07#base'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_22:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['thien_luong'], offset: 1, quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: -1, quantifier: 'all' },
                                { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: 1, quantifier: 'all' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-07#establishment'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_22:breaker_hinh_ky_giap_an',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: -1, quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['kinh_duong', 'thien_hinh'], offset: 1, quantifier: 'any' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-07#breaker'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_22:transform_loc_ton_kinh_duong',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: -1, quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-SPEC-WM22-07#transformation_or_restoration'],
            }),
            rescue: null,
        },
    },
    {
        specId: 'DPC-W24-COMBO-41A',
        formationId: 'combo_41a',
        definitionId: 'WF16-05A',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Kình Dương Nhập Miếu (Tứ Mộ)',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'MDC-D3/1#FORMATIONS'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_41a:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO41-SPLIT#base'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_41a:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO41-SPLIT#combo_41a_establishment'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_41a:breaker_host_scoped',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'target' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO41-SPLIT#combo_41a_breaker_host_scoped'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_41a:transform_duong_hoa_tumo',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'hoa_tinh'], at: 'target', quantifier: 'all' },
                        {
                            op: 'not',
                            item: { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO41-SPLIT#combo_41a_duong_hoa_tumo_transform'],
            }),
            rescue: null,
        },
    },
    {
        specId: 'DPC-W24-COMBO-44',
        formationId: 'combo_44',
        definitionId: 'W3-GATED-02-COMBO_44',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Đế Ngộ Hung Đồ',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'MDC-D3/1#FORMATIONS'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_44:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218',
                    'W3-GATED-02-COMBO_44',
                ],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_44:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: 'tu_vi', target: 'menh' },
                            ],
                        },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218',
                    'W3-GATED-02-COMBO_44',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'combo_44:bien_cach_moral_corruption',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: 'tu_vi', target: 'menh' },
                            ],
                        },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218',
                    'W3-GATED-02-COMBO_44',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: null,
        },
    },
    {
        specId: 'DPC-W24-COMBO-46',
        formationId: 'combo_46',
        definitionId: 'WF16-07',
        cohort: 'WAVE_FLAGSHIP_CONTRASTS',
        name: 'Khúc Ám Đồng Cung',
        anchors: ['menh'],
        requiredContracts: ['MDC-D2/1', 'W1_PRIMARY_REVIEW_AND_CATALOG_REGISTRATION'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_46:base',
                ast: { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO46-PARITY#establishment_any_palace', 'WS1:365,367'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_46:establishment',
                ast: { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO46-PARITY#establishment_any_palace', 'WS1:365,367'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_46:breaker_12_palace_tptc',
                ast: buildCombo46Breaker12PalaceTptcAst(),
                sourceSupported: true,
                evidenceRefs: ['A3-W16-COMBO46-PARITY#breaker_existing_12_palace_tptc_ast', 'WS1:365,367', 'IZ2:403'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-P5C-COMBO-19',
        formationId: 'combo_19',
        definitionId: 'FD-P3-19',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Lộc Mã Giao Trì',
        anchors: ['menh'],
        requiredContracts: ['OD-S6-COMBO19-ANCHOR-01', 'SP-01'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_19:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'opposite', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/loc-ma-giao-tri/span.txt#1'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_19:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'opposite', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/loc-ma-giao-tri/span.txt#1', 'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L14-15'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_19:breaker_companion_q3_t1_ma',
                ast: {
                    op: 'and',
                    items: [
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'opposite', quantifier: 'all' },
                            ],
                        },
                        {
                            op: 'or',
                            items: [
                                { op: 'marker', markers: ['tuan', 'triet'], target: 'menh', scope: 'target' },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_hinh'], at: 'target', quantifier: 'all' },
                                { op: 'branch', target: 'menh', branches: ['Hợi'] },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: [
                    'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L21-22',
                    'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L25-26',
                    'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L27',
                ],
                blockingContracts: ['SP-01'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-P5C-PATTERNS-27',
        formationId: 'patterns-27',
        definitionId: 'W3-DISP-21-PATTERNS_27',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Hỏa Linh Giáp Mệnh',
        anchors: ['menh'],
        requiredContracts: ['MDC-D3/1#FORMATIONS', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'patterns-27:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['hoa_tinh', 'linh_tinh'] },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34', 'W3-DISP-21-PATTERNS_27'],
            }),
            establishment: phaseSpec({
                predicateId: 'patterns-27:establishment',
                ast: { op: 'flank_split', target: 'menh', starIds: ['hoa_tinh', 'linh_tinh'] },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34', 'W3-DISP-21-PATTERNS_27#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'patterns-27:bien_cach_giap_ky',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['hoa_tinh', 'linh_tinh'] },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' },
                                { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: -1, quantifier: 'all' },
                                { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: 1, quantifier: 'all' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: phaseSpec({
                predicateId: 'patterns-27:cuu_giai_cat_da_thuong_kha',
                ast: { op: 'undefined_set', label: 'cát đa thượng khả (吉多尚可)', evidenceRef: 'w1_shisi_A.txt:L30-34' },
                sourceSupported: true,
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
        },
    },
    {
        specId: 'DPC-P5C-W1-COMBO-58',
        formationId: 'combo_58',
        definitionId: 'W3-W1-COMBO_58',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Kình Đà Giáp Mệnh (Minh W1)',
        anchors: ['menh'],
        requiredContracts: ['MDC-D3/1#FORMATIONS', 'MDC-D1-D6/1#D1', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:base',
                ast: { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
            }),
            establishment: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:bien_cach_duong_da_giap_ky',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:cuu_giai_loc_ton_mv_cat_tinh',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                        { op: 'brightness', target: 'menh', starId: 'loc_ton', grade: 'M|V' },
                        { op: 'undefined_set', label: 'cát tinh (吉星)', evidenceRef: 'w1_shisi_B.txt:L27-28' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
                blockingContracts: ['MDC-D1-D6/1#D1', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
        },
    },
    {
        specId: 'DPC-P5C-COMBO-26',
        formationId: 'combo_26',
        definitionId: 'FD-V26A',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Mã Lạc Không Vong',
        anchors: ['menh'],
        requiredContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_26:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'w1_dingju_C.txt:L53-55'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_26:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                        { op: 'marker', markers: ['tuan', 'triet'], target: 'menh', scope: 'target' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'w1_dingju_C.txt:L53-55'],
                blockingContracts: ['SP-01'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: phaseSpec({
                predicateId: 'combo_26:rescue_cross_school_19_5_vs_w1',
                ast: { op: 'undefined_set', label: 'nhiều sao sáng sủa tốt đẹp (T1 19.5 vs W1 vô dụng)', evidenceRef: 'w1_dingju_C.txt:L53-55' },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'w1_dingju_C.txt:L53-55'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
        },
    },
    {
        specId: 'DPC-P5C-COMBO-27',
        formationId: 'combo_27',
        definitionId: 'FD-P3-27',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Cự Hỏa Kình Dương',
        anchors: ['menh'],
        requiredContracts: ['CONV-HOI-HOP-ZONE', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_27:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_tinh', 'kinh_duong', 'da_la'], at: { convention: 'CONV-HOI-HOP-ZONE' }, quantifier: 'all' },
                        { op: 'undefined_set', label: 'nhiều sao xấu xa ác độc', evidenceRef: 'phu-giai/90 "cùng với nhiều sao xấu xa ác độc" names no star set' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_27:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_tinh', 'kinh_duong', 'da_la'], at: { convention: 'CONV-HOI-HOP-ZONE' }, quantifier: 'all' },
                        { op: 'undefined_set', label: 'nhiều sao xấu xa ác độc', evidenceRef: 'phu-giai/90 "cùng với nhiều sao xấu xa ác độc" names no star set' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'combo_27:bien_cach_many_bad_stars',
                ast: { op: 'undefined_set', label: 'nhiều sao xấu xa ác độc', evidenceRef: 'docs/knowledge/passages/cu-hoa-kinh-duong/span.txt' },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
            rescue: null,
        },
    },
    {
        specId: 'DPC-P5C-COMBO-45',
        formationId: 'combo_45',
        definitionId: 'W3-GATED-03-COMBO_45',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Nhật Nguyệt Tật Ách',
        anchors: ['tat_ach', 'menh'],
        requiredContracts: ['SP-01'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_45:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'tat_ach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L152', 'W3-GATED-03-COMBO_45'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_45:establishment',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'tat_ach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                                {
                                    op: 'or',
                                    items: [
                                        { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'tat_ach' },
                                        { op: 'stars_in_zone', target: 'tat_ach', starIds: ['dia_khong'], at: 'target', quantifier: 'any' },
                                    ],
                                },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                                {
                                    op: 'or',
                                    items: [
                                        { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'menh' },
                                        { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong'], at: 'target', quantifier: 'any' },
                                    ],
                                },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L152', 'W3-GATED-03-COMBO_45'],
                blockingContracts: ['SP-01'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-P5C-DINGGUI-25',
        formationId: 'dinggui-25',
        definitionId: 'W3-DISP-23-DINGGUI_25',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Minh Lộc Ám Lộc',
        anchors: ['menh'],
        requiredContracts: ['MDC-D3/1#FORMATIONS'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-25:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'nhi_hop', quantifier: 'all' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L49', 'w1_gusui_G.txt:L118-119', 'W3-DISP-23-DINGGUI_25'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-25:establishment',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                                { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'nhi_hop' },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'target' },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'nhi_hop', quantifier: 'all' },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: 'thien_co', target: 'menh' },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_gusui_G.txt:L118-119', 'w1_shisi_A.txt:L13', 'W3-DISP-23-DINGGUI_25#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-P5C-DINGFU-02',
        formationId: 'dingfu-02',
        definitionId: 'W3-DISP-24-DINGFU_02',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Nhật Nguyệt Giáp Tài',
        anchors: ['menh', 'tai_bach'],
        requiredContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingfu-02:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['thai_duong', 'thai_am'] },
                        { op: 'flank_split', target: 'tai_bach', starIds: ['thai_duong', 'thai_am'] },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L29', 'w1_gusui_G.txt:L210', 'w1_tongyuan_H.txt:L53'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingfu-02:establishment',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['vu_khuc'], at: 'target', quantifier: 'all' },
                                { op: 'flank_split', target: 'menh', starIds: ['thai_duong', 'thai_am'] },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'stars_in_zone', target: 'tai_bach', starIds: ['vu_khuc'], at: 'target', quantifier: 'all' },
                                { op: 'flank_split', target: 'tai_bach', starIds: ['thai_duong', 'thai_am'] },
                            ],
                        },
                        {
                            op: 'and',
                            items: [
                                { op: 'branch', target: 'tai_bach', branches: ['Mùi'] },
                                { op: 'stars_in_zone', target: 'tai_bach', starIds: ['thien_phu'], at: 'target', quantifier: 'all' },
                                { op: 'relative_offset_branch', target: 'tai_bach', starIds: ['thai_duong'], offset: -1 },
                                { op: 'relative_offset_branch', target: 'tai_bach', starIds: ['thai_am'], offset: 1 },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['w1_dingju_C.txt:L29', 'w1_gusui_G.txt:L210', 'w1_tongyuan_H.txt:L53', 'W3-DISP-24-DINGFU_02'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        specId: 'DPC-P5C-COMBO-05',
        formationId: 'combo_05',
        definitionId: 'FD-V05A',
        cohort: 'PHASE5C_DEEP_LIFECYCLE',
        name: 'Nhật Nguyệt Tịnh Minh',
        anchors: ['menh', 'quan_loc'],
        requiredContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_05:base',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'or',
                            items: [
                                { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Sửu'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Tý'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                                { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mùi'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Mão'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                            ],
                        },
                        {
                            op: 'or',
                            items: [
                                { op: 'and', items: [{ op: 'branch', target: 'quan_loc', branches: ['Sửu'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Tý'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                                { op: 'and', items: [{ op: 'branch', target: 'quan_loc', branches: ['Mùi'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Mão'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt', 'w1_shisi_A.txt:L37-42'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_05:establishment',
                ast: {
                    op: 'or',
                    items: [
                        {
                            op: 'or',
                            items: [
                                { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Sửu'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Tý'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                                { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mùi'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Mão'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                            ],
                        },
                        {
                            op: 'or',
                            items: [
                                { op: 'and', items: [{ op: 'branch', target: 'quan_loc', branches: ['Sửu'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Tý'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                                { op: 'and', items: [{ op: 'branch', target: 'quan_loc', branches: ['Mùi'] }, { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Mão'] }, { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Hợi'] }] },
                            ],
                        },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt', 'w1_shisi_A.txt:L37-42'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'FD-V05A:breaker_q19_5',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'marker', markers: ['tuan', 'triet'], scope: 'UNSPECIFIED' },
                        { op: 'undefined_set', label: 'Sát tinh', evidenceRef: '19.5 names Sát tinh without a source-bound set' },
                        { op: 'undefined_set', label: 'Bại tinh', evidenceRef: '19.5 names Bại tinh without a source-bound set' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt#19.5'],
                blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
            transformation: null,
            rescue: null,
        },
    },
];

// Additive conflict-variant declarative specs for all FORMATION_CONFLICT_VARIANTS_V1
// definitions not already present in the 27-entry DECLARATIVE_PHASE_CATALOG
// (all 9 B-variants FD-V05B/V07B/V11B/V12B/V26B/V34B/V38B/V48B/V55B plus
// A-variants FD-V11A/V34A/V38A/V48A) so every A/B variant resolves independently
// without aliasing while preserving DECLARATIVE_PHASE_CATALOG.length === 27.
const BASE_DECL_DEF_IDS = new Set(RAW_DECLARATIVE_PHASE_SPECS.map((s) => s.definitionId));
const META23_BY_COMBO_ID = new Map(FORMATION_LIFECYCLE_METADATA_23.map((m) => [m.combinationId, m]));

const CONFLICT_VARIANT_BASE_OVERRIDES = {
    'FD-V07B': { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thai_duong'], at: 'target', quantifier: 'any' },
    'FD-V12B': { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' },
    'FD-V26B': { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
    'FD-V55B': { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
};

const Q195_VARIANT_DEF_IDS = new Set(['FD-V05B', 'FD-V11A', 'FD-V11B', 'FD-V38A', 'FD-V38B']);

const RAW_CONFLICT_VARIANT_DECLARATIVE_SPECS = [
    ...FORMATION_CONFLICT_VARIANTS_V1
        .filter((def) => !BASE_DECL_DEF_IDS.has(def.definitionId))
        .map((def) => {
            const meta = META23_BY_COMBO_ID.get(def.formationId);
            const primaryReading = def.readings[0];
            const conditionAst = primaryReading.condition;
            const exclusionAst = primaryReading.exclusion ?? null;
            const evRefs = uniqueOrdered([
                primaryReading.evidenceRef,
                meta ? `${meta.spanFile}#${meta.locator}` : null,
            ]);
            const baseAst = CONFLICT_VARIANT_BASE_OVERRIDES[def.definitionId] ?? conditionAst;
            const hasQ195Breaker = Q195_VARIANT_DEF_IDS.has(def.definitionId) && Boolean(def.qualifiers?.[0]?.tree);
            const isV26B = def.definitionId === 'FD-V26B';
            const estBlocking = [];
            if (isV26B) estBlocking.push('SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE');
            if (def.definitionId === 'FD-V34B') estBlocking.push('MDC-D1-D6/1#D1', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE');
            if (def.definitionId === 'FD-V55B') estBlocking.push('MDC-D1-D6/1#D1');

            return {
                specId: `DPC-CV-${def.definitionId}`,
                formationId: def.formationId,
                definitionId: def.definitionId,
                cohort: 'CONFLICT_VARIANT_ADDITIVE',
                name: def.name,
                anchors: meta?.anchors ?? ['menh'],
                requiredContracts: ['MDC-D2/1', 'CONFLICT_HOLD_UNDECIDED'],
                phases: {
                    baseStructure: phaseSpec({
                        predicateId: `${def.definitionId}:base`,
                        ast: baseAst,
                        sourceSupported: def.usage === 'source_bound',
                        evidenceRefs: evRefs,
                    }),
                    establishment: phaseSpec({
                        predicateId: `${def.definitionId}:establishment`,
                        ast: conditionAst,
                        sourceSupported: def.usage === 'source_bound',
                        evidenceRefs: evRefs,
                        blockingContracts: estBlocking,
                    }),
                    reinforcement: null,
                    breaker: hasQ195Breaker
                        ? phaseSpec({
                            predicateId: `${def.definitionId}:breaker_q19_5`,
                            ast: def.qualifiers[0].tree,
                            sourceSupported: true,
                            evidenceRefs: uniqueOrdered([
                                primaryReading.evidenceRef,
                                meta ? `${meta.spanFile}#19.5` : null,
                            ]),
                            blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
                        })
                        : (exclusionAst
                            ? phaseSpec({
                                predicateId: `${def.definitionId}:breaker`,
                                ast: exclusionAst,
                                sourceSupported: def.usage === 'source_bound',
                                evidenceRefs: evRefs,
                            })
                            : null),
                    transformation: null,
                    rescue: isV26B
                        ? phaseSpec({
                            predicateId: 'FD-V26B:rescue_cross_school_19_5_vs_w1',
                            ast: {
                                op: 'undefined_set',
                                label: 'nhiều sao sáng sủa tốt đẹp (T1 19.5 vs W1 vô dụng)',
                                evidenceRef: 'w1_dingju_C.txt:L53-55',
                            },
                            sourceSupported: true,
                            evidenceRefs: [primaryReading.evidenceRef, 'docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'w1_dingju_C.txt:L53-55'],
                            blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
                        })
                        : null,
                },
            };
        }),
    ...FORMATION_CAPTURES_V1
        .filter((def) => def.definitionId === 'FD-C60A' || def.definitionId === 'FD-C60B')
        .map((def) => {
            const primaryReading = def.readings[0];
            const conditionAst = primaryReading.condition;
            const evRefs = uniqueOrdered([
                primaryReading.evidenceRef,
                `catalogV2.js#${def.definitionId}`,
            ]);
            return {
                specId: `DPC-CV-${def.definitionId}`,
                formationId: def.formationId,
                definitionId: def.definitionId,
                cohort: 'CONFLICT_VARIANT_ADDITIVE',
                name: def.name,
                anchors: def.anchors ?? ['menh'],
                evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
                requiredContracts: ['OD-SRC-TB-01', 'CONFLICT_HOLD_UNDECIDED'],
                phases: {
                    baseStructure: phaseSpec({
                        predicateId: `${def.definitionId}:base`,
                        ast: conditionAst,
                        sourceSupported: false,
                        evidenceRefs: evRefs,
                    }),
                    establishment: phaseSpec({
                        predicateId: `${def.definitionId}:establishment`,
                        ast: conditionAst,
                        sourceSupported: false,
                        evidenceRefs: evRefs,
                    }),
                    reinforcement: null,
                    breaker: null,
                    transformation: null,
                    rescue: null,
                },
            };
        }),
];

const RAW_ADDITIVE_MING_W1_DECLARATIVE_SPECS = [
    {
        specId: 'DPC-W1-COMBO-57',
        formationId: 'combo_57',
        definitionId: 'W3-W1-COMBO_57',
        cohort: 'PHASE5B_MING_W1_ADDITIVE',
        name: 'Không Kiếp Giáp Mệnh (Minh W1)',
        anchors: ['menh'],
        requiredContracts: ['MDC-D3/1#FORMATIONS', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'W3-W1-COMBO_57:base',
                ast: { op: 'flank_split', target: 'menh', starIds: ['dia_khong', 'dia_kiep'] },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34', 'W3-W1-COMBO_57'],
            }),
            establishment: phaseSpec({
                predicateId: 'W3-W1-COMBO_57:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['dia_khong', 'dia_kiep'] },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34', 'W3-W1-COMBO_57'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'W3-W1-COMBO_57:bien_cach_giap_ky',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['dia_khong', 'dia_kiep'] },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' },
                    ],
                },
                sourceSupported: true,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34', 'W3-W1-COMBO_57'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            rescue: null,
        },
    },
];

// Validate every AST tree at module load so malformed specs fail loudly during testing.
for (const spec of [
    ...RAW_DECLARATIVE_PHASE_SPECS,
    ...RAW_CONFLICT_VARIANT_DECLARATIVE_SPECS,
    ...RAW_ADDITIVE_MING_W1_DECLARATIVE_SPECS,
]) {
    for (const phaseName of ['baseStructure', 'establishment', 'reinforcement', 'breaker', 'transformation', 'rescue']) {
        const phase = spec.phases[phaseName];
        if (!phase) continue;
        const validation = validateTreeV3Ext(phase.ast);
        if (!validation.valid) {
            throw new Error(
                `DECLARATIVE_PHASE_AST_INVALID:${spec.specId}:${phaseName}:${JSON.stringify(validation.errors)}`
            );
        }
    }
}

export const DECLARATIVE_PHASE_CATALOG = deepFreeze(RAW_DECLARATIVE_PHASE_SPECS);
export const CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS = deepFreeze(RAW_CONFLICT_VARIANT_DECLARATIVE_SPECS);
export const ADDITIVE_MING_W1_DECLARATIVE_PHASE_SPECS = deepFreeze(RAW_ADDITIVE_MING_W1_DECLARATIVE_SPECS);

const SPEC_LOOKUP = new Map();
for (const spec of DECLARATIVE_PHASE_CATALOG) {
    SPEC_LOOKUP.set(spec.formationId, spec);
    SPEC_LOOKUP.set(spec.specId, spec);
    SPEC_LOOKUP.set(spec.definitionId, spec);
}
for (const spec of [...CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS, ...ADDITIVE_MING_W1_DECLARATIVE_PHASE_SPECS]) {
    if (!SPEC_LOOKUP.has(spec.formationId)) {
        SPEC_LOOKUP.set(spec.formationId, spec);
    }
    SPEC_LOOKUP.set(spec.specId, spec);
    SPEC_LOOKUP.set(spec.definitionId, spec);
}

export function getDeclarativePhaseSpec(formationIdOrSpecId) {
    if (typeof formationIdOrSpecId !== 'string' || formationIdOrSpecId.length === 0) return null;
    return SPEC_LOOKUP.get(formationIdOrSpecId) ?? null;
}

function safeDataProp(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || FORBIDDEN_PROTO_KEYS.has(key)) {
        return { ok: false, present: false, value: undefined };
    }
    try {
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) return { ok: true, present: false, value: undefined };
        if (d.get !== undefined || d.set !== undefined) return { ok: false, present: true, value: undefined };
        return { ok: true, present: true, value: d.value };
    } catch {
        return { ok: false, present: false, value: undefined };
    }
}

function hasHostileShallowOwnProps(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || d.get !== undefined || d.set !== undefined || !d.enumerable) return true;
        }
        return false;
    } catch {
        return true;
    }
}

function detectCalendarUncertainty(chartObj, provenanceObj, optionsProvenance = null) {
    if (
        chartObj?.lunarYearUncertain === true
        || chartObj?.calendarBoundaryUncertain === true
        || chartObj?.calendar?.lunarYearUncertain === true
        || chartObj?.calendar?.calendarBoundaryUncertain === true
        || chartObj?.calendar?.certainty === 'BOUNDARY_UNCERTAIN'
        || provenanceObj?.lunarYearUncertain === true
        || provenanceObj?.calendarBoundaryUncertain === true
        || optionsProvenance?.lunarYearUncertain === true
        || optionsProvenance?.calendarBoundaryUncertain === true
        || chartObj?.lunar?.yearBoundaryUncertain === true
        || chartObj?.lunar?.lunarYearUncertain === true
        || chartObj?.lunar?.calendarBoundaryUncertain === true
    ) {
        return { uncertain: true, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (
        (chartObj?.calendarCertainty !== undefined && chartObj.calendarCertainty !== 'COMPUTED')
        || (chartObj?.calendar?.certainty !== undefined && chartObj.calendar.certainty !== 'COMPUTED')
    ) {
        return { uncertain: true, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    const solarCandidates = [
        chartObj?.input,
        chartObj?.input?.solar,
        chartObj?.birthContext?.solar,
        chartObj?.solar,
        chartObj?.calendar?.solar,
    ];
    for (const solar of solarCandidates) {
        if (!solar || typeof solar !== 'object') continue;
        const y = Object.hasOwn(solar, 'year') ? solar.year : undefined;
        const m = Object.hasOwn(solar, 'month') ? solar.month : undefined;
        const d = Object.hasOwn(solar, 'day') ? solar.day : undefined;
        const hasAnyDate = (y !== undefined && y !== null) || (m !== undefined && m !== null) || (d !== undefined && d !== null);
        if (!hasAnyDate) continue;
        if (!Number.isSafeInteger(y) || !Number.isSafeInteger(m) || !Number.isSafeInteger(d)) {
            return { uncertain: true, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        if (isB3LunarYearUncertain({ year: y, month: m, day: d })) {
            return { uncertain: true, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        const b3 = convertB3({ year: y, month: m, day: d });
        if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
            return { uncertain: true, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
    }
    return { uncertain: false, reasonCode: null };
}

function ownOpt(options, key) {
    return options && typeof options === 'object' && Object.hasOwn(options, key) ? options[key] : undefined;
}

function normalizeComparableString(v) {
    return typeof v === 'string' ? v.trim().normalize('NFC') : null;
}

function extractCanonicalBirthForwarding(options) {
    const out = {};
    const hourVal = ownOpt(options, 'hour');
    const hourBranchVal = ownOpt(options, 'hourBranch');
    const chiHourVal = ownOpt(options, 'chiHour');
    const yearStemVal = ownOpt(options, 'yearStem');
    const canYearVal = ownOpt(options, 'canYear');
    const genderVal = ownOpt(options, 'gender');
    const birthContextVal = ownOpt(options, 'birthContext');
    const birthTimeVal = ownOpt(options, 'birthTime');
    const birthStemVal = ownOpt(options, 'birthStem');

    if (hourVal !== undefined) out.hour = hourVal;
    if (hourBranchVal !== undefined) out.hourBranch = hourBranchVal;
    if (chiHourVal !== undefined) out.chiHour = chiHourVal;
    if (yearStemVal !== undefined) out.yearStem = yearStemVal;
    if (canYearVal !== undefined) out.canYear = canYearVal;
    if (genderVal !== undefined) out.gender = genderVal;
    if (birthContextVal !== undefined) out.birthContext = birthContextVal;

    // Backwards-compatible alias mapping: never silently drop conflicting aliases (SEC-F03)
    if (birthTimeVal !== undefined) {
        if (Number.isInteger(birthTimeVal)) {
            if (out.hour !== undefined && out.hour !== birthTimeVal) {
                return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
            }
            out.hour = birthTimeVal;
        } else if (typeof birthTimeVal === 'string') {
            const btNorm = normalizeComparableString(birthTimeVal);
            if (out.hourBranch !== undefined && normalizeComparableString(out.hourBranch) !== btNorm) {
                return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
            }
            if (out.chiHour !== undefined && normalizeComparableString(out.chiHour) !== btNorm) {
                return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
            }
            out.hourBranch = birthTimeVal;
        } else if (isPlainRecord(birthTimeVal) && !hasHostileDescriptors(birthTimeVal)) {
            const btHour = ownOpt(birthTimeVal, 'hour');
            const btBranch = ownOpt(birthTimeVal, 'hourBranch');
            const btChi = ownOpt(birthTimeVal, 'chiHour');
            if (btHour !== undefined) {
                if (out.hour !== undefined && out.hour !== btHour) {
                    return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
                }
                out.hour = btHour;
            }
            if (btBranch !== undefined) {
                if (out.hourBranch !== undefined && normalizeComparableString(out.hourBranch) !== normalizeComparableString(btBranch)) {
                    return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
                }
                out.hourBranch = btBranch;
            }
            if (btChi !== undefined) {
                if (out.chiHour !== undefined && normalizeComparableString(out.chiHour) !== normalizeComparableString(btChi)) {
                    return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
                }
                out.chiHour = btChi;
            }
        } else {
            return { ok: false, reasonCode: 'BIRTH_TIME_FACT_CONFLICT' };
        }
    }

    if (birthStemVal !== undefined) {
        const bsNorm = normalizeComparableString(birthStemVal);
        if (out.yearStem !== undefined) {
            if (bsNorm === null || normalizeComparableString(out.yearStem) !== bsNorm) {
                return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
            }
        } else {
            out.yearStem = birthStemVal;
        }
        if (out.canYear !== undefined) {
            if (bsNorm === null || normalizeComparableString(out.canYear) !== bsNorm) {
                return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
            }
        }
    }

    return { ok: true, forward: out };
}

/**
 * Preserves an existing prepared handle's trusted provenance (`kind`, `castStarIds`, `markersCast`)
 * and merges calendar-uncertainty flags OR-wise from caller options — never downgrading uncertainty
 * or upgrading `SYNTHETIC_PARTIAL` to `ENGINE_CAST` (SEC-F01).
 */
function mergeHandleProvenance(handleProv, optionsProv) {
    const base = isPlainRecord(handleProv) ? { ...handleProv } : { kind: 'ENGINE_CAST' };
    const optProv = isPlainRecord(optionsProv) ? optionsProv : null;
    if (optProv) {
        if (ownOpt(optProv, 'lunarYearUncertain') === true) base.lunarYearUncertain = true;
        if (ownOpt(optProv, 'calendarBoundaryUncertain') === true) base.calendarBoundaryUncertain = true;
    }
    return base;
}

function resolvePreparedHandle(rawChart, options) {
    if (rawChart === null || rawChart === undefined || typeof rawChart !== 'object' || types.isProxy(rawChart)) {
        return { ok: false, reasonCode: 'INVALID_CHART' };
    }
    const extracted = extractCanonicalBirthForwarding(options);
    if (!extracted.ok) {
        return { ok: false, reasonCode: extracted.reasonCode };
    }
    const canonicalForward = extracted.forward;
    const hasBirthForwarding = Object.keys(canonicalForward).length > 0;
    const optProv = ownOpt(options, 'provenance');
    const wrapPreparedFromChart = (chartObj, provenanceObj, fromPreparedHandle = false) => {
        const effectiveProvenance = fromPreparedHandle
            ? mergeHandleProvenance(provenanceObj, optProv)
            : (optProv ?? provenanceObj ?? { kind: 'ENGINE_CAST' });
        const prepared = prepareFormationChartV3Ext({
            chart: chartObj,
            provenance: effectiveProvenance,
            ...canonicalForward,
        });
        if (!prepared.valid || !prepared.handle) {
            const firstErr = prepared.errors?.[0];
            const errCode = typeof firstErr === 'string' ? firstErr : (firstErr?.code ?? 'CHART_PREPARATION_FAILED');
            return { ok: false, reasonCode: errCode };
        }
        const rec = formationChartRecordV3Ext(prepared.handle);
        if (!rec || rec.valid !== true) {
            return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
        }
        return { ok: true, handle: prepared.handle, chart: rec.chart ?? chartObj, provenance: rec.provenance ?? effectiveProvenance ?? null };
    };
    const existingExtRecord = formationChartRecordV3Ext(rawChart);
    if (existingExtRecord) {
        if (existingExtRecord.valid !== true) {
            return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
        }
        if (hasBirthForwarding) {
            return wrapPreparedFromChart(existingExtRecord.chart, existingExtRecord.provenance, true);
        }
        return { ok: true, handle: rawChart, chart: existingExtRecord.chart, provenance: existingExtRecord.provenance };
    }
    const existingV1Record = formationChartRecord(rawChart);
    if (existingV1Record) {
        if (existingV1Record.valid !== true) {
            return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
        }
        if (hasBirthForwarding) {
            return wrapPreparedFromChart(existingV1Record.chart, existingV1Record.provenance, true);
        }
        return { ok: true, handle: rawChart, chart: existingV1Record.chart, provenance: existingV1Record.provenance };
    }
    if (!isPlainRecord(rawChart) || hasHostileShallowOwnProps(rawChart)) {
        return { ok: false, reasonCode: 'HOSTILE_CHART_DESCRIPTOR' };
    }
    const handleProp = safeDataProp(rawChart, 'handle');
    if (!handleProp.ok) {
        return { ok: false, reasonCode: 'HOSTILE_CHART_DESCRIPTOR' };
    }
    if (handleProp.present && handleProp.value && typeof handleProp.value === 'object' && !types.isProxy(handleProp.value)) {
        const recExt = formationChartRecordV3Ext(handleProp.value);
        if (recExt) {
            if (recExt.valid !== true) return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
            if (hasBirthForwarding) {
                return wrapPreparedFromChart(recExt.chart, recExt.provenance, true);
            }
            return { ok: true, handle: handleProp.value, chart: recExt.chart, provenance: recExt.provenance };
        }
        const recV1 = formationChartRecord(handleProp.value);
        if (recV1) {
            if (recV1.valid !== true) return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
            if (hasBirthForwarding) {
                return wrapPreparedFromChart(recV1.chart, recV1.provenance, true);
            }
            return { ok: true, handle: handleProp.value, chart: recV1.chart, provenance: recV1.provenance };
        }
        return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
    }
    if (hasHostileDescriptors(rawChart)) {
        return { ok: false, reasonCode: 'HOSTILE_CHART_DESCRIPTOR' };
    }
    return wrapPreparedFromChart(rawChart, null, false);
}

function evaluateSinglePhaseAst(phase, handle, treeOptions) {
    if (!phase) return null;
    const res = evaluateTreeV3Ext(phase.ast, handle, treeOptions);
    const blockedOperands = uniqueSorted(
        (res.blocked ?? []).map((b) => b?.reasonCode ?? b?.operand).filter(Boolean)
    );
    const reasonCodes = uniqueOrdered([
        ...(res.reasonCode ? [res.reasonCode] : []),
        ...blockedOperands,
    ]);
    return {
        signal: {
            status: res.status === M || res.status === N ? res.status : U,
            sourceSupported: phase.sourceSupported === true,
            evidenceRefs: phase.evidenceRefs,
            predicateId: phase.predicateId,
            matchedStars: [],
            matchedPalaces: uniqueSorted(res.anchors?.matched ?? []),
            reasonCodes,
            blockedOperands,
            ...(Array.isArray(phase.targetBreakerIds) ? { targetBreakerIds: phase.targetBreakerIds } : {}),
        },
        rawTreeResult: {
            predicateId: phase.predicateId,
            status: res.status,
            blocked: res.blocked ?? [],
            anchors: res.anchors ?? null,
        },
    };
}

/**
 * Evaluates one formation from `DECLARATIVE_PHASE_CATALOG` strictly via `evaluateTreeV3Ext`
 * across all declared phases, then reduces through `computeCanonicalLifecycleState`.
 */
export function evaluateFormationLifecycleDeclarative(chart, formationId, options = {}) {
    if (arguments.length < 2 || arguments.length > 3) {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            formationId: typeof formationId === 'string' ? formationId : null,
            primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            reasonCodes: ['INVALID_ARGUMENT_COUNT'],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    if (options !== undefined && (!isPlainRecord(options) || hasHostileDescriptors(options))) {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            formationId: typeof formationId === 'string' ? formationId : null,
            primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            reasonCodes: ['INVALID_EVALUATION_OPTIONS'],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    for (const k of Object.keys(options ?? {})) {
        if (SPOOF_KEYS.has(k)) {
            return deepFreeze({
                schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
                ok: false,
                formationId: typeof formationId === 'string' ? formationId : null,
                primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
                activeStates: ['EXPLICITLY_UNRESOLVED'],
                reasonCodes: ['AUTHORITY_SPOOF_REJECTED'],
                bothBreakAndRescuePreserved: true,
                contradictoryEvidencePreserved: true,
                ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
            });
        }
        if (!ALLOWED_EVAL_OPTIONS.has(k)) {
            return deepFreeze({
                schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
                ok: false,
                formationId: typeof formationId === 'string' ? formationId : null,
                primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
                activeStates: ['EXPLICITLY_UNRESOLVED'],
                reasonCodes: [`UNKNOWN_EVALUATION_OPTION:${k}`],
                bothBreakAndRescuePreserved: true,
                contradictoryEvidencePreserved: true,
                ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
            });
        }
    }

    if (options !== undefined && Object.hasOwn(options, 'probeToken') && options.probeToken !== undefined) {
        if (!isInertSpecProbeToken(options.probeToken)) {
            return deepFreeze({
                schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
                ok: false,
                formationId: typeof formationId === 'string' ? formationId : null,
                primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
                activeStates: ['EXPLICITLY_UNRESOLVED'],
                reasonCodes: ['AUTHORITY_SPOOF_REJECTED'],
                bothBreakAndRescuePreserved: true,
                contradictoryEvidencePreserved: true,
                ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
            });
        }
    }

    if (options?.schoolProfileId === 'MODERN_HEURISTIC_DO_NOT_ADOPT') {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            formationId: typeof formationId === 'string' ? formationId : null,
            primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            reasonCodes: ['QUARANTINED_SCHOOL_PROFILE_REJECTED'],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }

    const spec = getDeclarativePhaseSpec(formationId);
    if (!spec) {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            formationId: typeof formationId === 'string' ? formationId : null,
            primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            reasonCodes: [`UNKNOWN_DECLARATIVE_FORMATION:${String(formationId)}`],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }

    const prepared = resolvePreparedHandle(chart, options ?? {});
    if (!prepared.ok) {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            specId: spec.specId,
            formationId: spec.formationId,
            definitionId: spec.definitionId,
            name: spec.name,
            primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            reasonCodes: [prepared.reasonCode],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }

    const cal = detectCalendarUncertainty(prepared.chart, prepared.provenance, ownOpt(options, 'provenance') ?? null);
    if (cal.uncertain) {
        const calLifecycle = computeCanonicalLifecycleState({
            formationId: spec.formationId,
            definitionId: spec.definitionId,
            name: spec.name,
            calendarUncertain: true,
            calendarReasonCode: cal.reasonCode,
        });
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            specId: spec.specId,
            cohort: spec.cohort,
            formationId: spec.formationId,
            definitionId: spec.definitionId,
            name: spec.name,
            evaluationMode: 'DECLARATIVE_AST_V3_EXT',
            primaryLifecycleState: calLifecycle.primaryLifecycleState,
            activeStates: calLifecycle.activeStates,
            lifecycle: calLifecycle,
            phaseTreeResults: {},
            reasonCodes: [cal.reasonCode],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }

    const treeOptions = {};
    if (options?.probeToken && isInertSpecProbeToken(options.probeToken)) {
        treeOptions.authority = {
            allowInertSpecProbe: true,
            probeToken: options.probeToken,
        };
        if (typeof options.tuHoaProfileId === 'string' && options.tuHoaProfileId.length > 0) {
            treeOptions.tuHoaProfileId = options.tuHoaProfileId;
        }
    }
    if (typeof options?.schoolProfileId === 'string' && options.schoolProfileId.length > 0) {
        treeOptions.schoolProfileId = options.schoolProfileId;
    }

    const baseEval = evaluateSinglePhaseAst(spec.phases.baseStructure, prepared.handle, treeOptions);
    const estEval = evaluateSinglePhaseAst(spec.phases.establishment, prepared.handle, treeOptions);
    const reinfEval = evaluateSinglePhaseAst(spec.phases.reinforcement, prepared.handle, treeOptions);
    const brkEval = evaluateSinglePhaseAst(spec.phases.breaker, prepared.handle, treeOptions);
    const transEval = evaluateSinglePhaseAst(spec.phases.transformation, prepared.handle, treeOptions);
    const rescueEval = evaluateSinglePhaseAst(spec.phases.rescue, prepared.handle, treeOptions);

    const blockingContracts = uniqueSorted([
        ...spec.requiredContracts,
        ...(spec.phases.establishment?.blockingContracts ?? []),
        ...(spec.phases.breaker?.blockingContracts ?? []),
        ...(spec.phases.rescue?.blockingContracts ?? []),
    ]);

    const geometryActiveForHold = Boolean(
        spec.evidenceHoldReason
        && ((baseEval && baseEval.signal.status !== N) || (estEval && estEval.signal.status !== N))
    );
    const extraUnresolvedReasons = geometryActiveForHold ? [spec.evidenceHoldReason] : [];

    const lifecycle = computeCanonicalLifecycleState({
        formationId: spec.formationId,
        definitionId: spec.definitionId,
        name: spec.name,
        sourceTaxonomy: 'FORMATIONS_V3_EXT_EVALUATE',
        ...(baseEval ? { baseStructure: baseEval.signal } : {}),
        ...(estEval ? { establishment: estEval.signal } : {}),
        ...(reinfEval ? { reinforcement: reinfEval.signal } : {}),
        ...(brkEval ? { breaker: brkEval.signal } : {}),
        ...(transEval ? { transformation: transEval.signal } : {}),
        ...(rescueEval ? { rescue: rescueEval.signal } : {}),
        ...(Array.isArray(options?.adverseSignals) ? { adverseSignals: options.adverseSignals } : {}),
        ...(Array.isArray(options?.polarityContrastSignals) ? { polarityContrastSignals: options.polarityContrastSignals } : {}),
        ...(extraUnresolvedReasons.length > 0 ? { unresolvedReasons: extraUnresolvedReasons } : {}),
        blockingContracts,
    });

    const chosenMatchedPalaces = estEval?.signal.status === M
        ? estEval.signal.matchedPalaces
        : (baseEval?.signal.status === M ? baseEval.signal.matchedPalaces : []);
    const matchedPalaceSet = new Set(chosenMatchedPalaces);
    const filteredActiveAnchors = (spec.anchors ?? []).filter((anc) => matchedPalaceSet.has(anc));
    const activeAnchors = filteredActiveAnchors.length > 0 ? filteredActiveAnchors : [...chosenMatchedPalaces];

    return deepFreeze({
        schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
        ok: lifecycle.ok,
        specId: spec.specId,
        cohort: spec.cohort,
        formationId: spec.formationId,
        definitionId: spec.definitionId,
        name: spec.name,
        anchors: spec.anchors,
        activeAnchors,
        evaluationMode: 'DECLARATIVE_AST_V3_EXT',
        primaryLifecycleState: lifecycle.primaryLifecycleState,
        activeStates: lifecycle.activeStates,
        lifecycle,
        phaseTreeResults: {
            baseStructure: baseEval?.rawTreeResult ?? null,
            establishment: estEval?.rawTreeResult ?? null,
            reinforcement: reinfEval?.rawTreeResult ?? null,
            breaker: brkEval?.rawTreeResult ?? null,
            transformation: transEval?.rawTreeResult ?? null,
            rescue: rescueEval?.rawTreeResult ?? null,
        },
        reasonCodes: lifecycle.reasonCodes,
        bothBreakAndRescuePreserved: true,
        contradictoryEvidencePreserved: true,
        ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

/**
 * Evaluates all 18 declarative AST phase specs on a chart in one deterministic pass
 * with deduplication by `(formationId, definitionId)` and non-netted cross-formation surfacing.
 */
export function evaluateAllDeclarativeLifecycles(chart, options = {}) {
    if (arguments.length < 1 || arguments.length > 2) {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            totalSpecs: DECLARATIVE_PHASE_CATALOG.length,
            deduplicatedCount: 0,
            results: [],
            byFormationId: {},
            stateHistogram: {},
            coOccurringFormations: [],
            contradictions: [],
            blockedOperands: [],
            zeroDuplicateInterpretations: true,
            zeroNumericScoreAggregation: true,
            zeroPolarityNetting: true,
            reasonCodes: ['INVALID_ARGUMENT_COUNT'],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    if (options !== undefined && (!isPlainRecord(options) || hasHostileDescriptors(options))) {
        return deepFreeze({
            schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
            ok: false,
            totalSpecs: DECLARATIVE_PHASE_CATALOG.length,
            deduplicatedCount: 0,
            results: [],
            byFormationId: {},
            stateHistogram: {},
            coOccurringFormations: [],
            contradictions: [],
            blockedOperands: [],
            zeroDuplicateInterpretations: true,
            zeroNumericScoreAggregation: true,
            zeroPolarityNetting: true,
            reasonCodes: ['INVALID_EVALUATION_OPTIONS'],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    const results = [];
    const byFormationId = {};
    const seenKeys = new Set();
    const stateHistogram = {};
    const activeEntries = [];
    const contradictions = [];
    const blockedOperands = [];
    let allOk = true;
    for (const spec of DECLARATIVE_PHASE_CATALOG) {
        const dedupKey = `${spec.formationId}::${spec.definitionId}`;
        if (seenKeys.has(dedupKey)) continue;
        seenKeys.add(dedupKey);
        const r = evaluateFormationLifecycleDeclarative(chart, spec.definitionId, options);
        results.push(r);
        byFormationId[spec.formationId] = r;
        if (!r.ok) allOk = false;
        const st = r.primaryLifecycleState ?? 'EXPLICITLY_UNRESOLVED';
        stateHistogram[st] = (stateHistogram[st] ?? 0) + 1;
        if (st !== 'NOT_APPLICABLE') activeEntries.push(r);
        if (r.lifecycle?.preservedEvidence?.bothBreakAndRescueActive || r.lifecycle?.preservedEvidence?.contradictorySignalsCoexisting) {
            contradictions.push({
                kind: 'INTRA_FORMATION_COUNTERVAILING',
                formationId: spec.formationId,
                definitionId: spec.definitionId,
                primaryLifecycleState: st,
                activeStates: [...(r.activeStates ?? [])],
                winner: null,
                netting: false,
            });
        }
        blockedOperands.push(...(r.lifecycle?.axes?.unresolved?.blockedOperands ?? []));
    }
    const coOccurringFormations = [];
    for (let i = 0; i < activeEntries.length; i += 1) {
        for (let j = i + 1; j < activeEntries.length; j += 1) {
            coOccurringFormations.push({
                pair: [activeEntries[i].formationId, activeEntries[j].formationId],
                states: {
                    [activeEntries[i].formationId]: activeEntries[i].primaryLifecycleState,
                    [activeEntries[j].formationId]: activeEntries[j].primaryLifecycleState,
                },
                netting: false,
                winner: null,
            });
        }
    }
    return deepFreeze({
        schema: DECLARATIVE_PHASE_CATALOG_SCHEMA,
        ok: allOk,
        totalSpecs: DECLARATIVE_PHASE_CATALOG.length,
        deduplicatedCount: results.length,
        results,
        byFormationId,
        stateHistogram,
        coOccurringFormations,
        contradictions,
        blockedOperands: uniqueSorted(blockedOperands),
        zeroDuplicateInterpretations: true,
        zeroNumericScoreAggregation: true,
        zeroPolarityNetting: true,
        bothBreakAndRescuePreserved: true,
        contradictoryEvidencePreserved: true,
        ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    });
}
