// Private, inert 10-Level Multi-Level Controlled Synthesis Engine, Six Paired-Palace Axes Upgrade,
// and Deterministic D4-R3 Conflict / Abstention Narrowing Engine (Anti 3 Phase 2 PR 5 — Wave 26 Phase G).
//
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; editorialRelease strictly WITHHELD;
// interpretationAllowed strictly false; scoring strictly NONE; netting strictly false; winner & winnerProfileId null;
// universalPrecedence false; sourceAuthentication UNRESOLVED; rights UNRESOLVED; zero dated-event predictions;
// zero forbidden evaluative keys; zero natal occupancy mutation.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { types } from 'node:util';

// ---- Read-only Engine, Calendar & Release Runtime Imports ----
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { castLocalChart } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultStarRelease } from '../../src/knowledge/stars/starReleaseV2.js';
import { defaultSupportingStarRelease } from '../../src/knowledge/stars/supportingStarRelease.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { SUPPORTING_LEVELC_UNIT_IDS, unitIdOf } from '../../src/knowledge/v3Release/v3Content.js';
import {
    activeDecisions,
    decisionLanes,
    DECISION_LANES,
    inspectAuthority,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import {
    ATTRIBUTION_FIELDS,
    DETERMINATE_STATES,
    UNKNOWN_STATES,
    declaredContradictions,
    makeClaim,
    reviewBinding,
    synthesisTextPrerequisites,
    synthesize as d4Synthesize,
} from '../../src/knowledge/semantics/domainContracts/d4Synthesis.js';
import {
    classifyMajorContextualRuleBasis,
    isDerivedMajorCell,
} from '../../src/interpretation/derivedMajorBasis.js';
import {
    GAP_TEXT_VI,
    PUBLICATION as RELEASED_SYNTHESIS_PUBLICATION,
    RELEASED_SYNTHESIS_SCHEMA,
} from '../../src/interpretation/releasedSynthesis.js';

// ---- Wave 24/25 Controlled Synthesis Imports (Read-Only) ----
import {
    CONTROLLED_SYNTHESIS_AXIS_CONTRACTS,
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES,
    CONTROLLED_SYNTHESIS_PAIRED_AXES,
    CONTROLLED_SYNTHESIS_RULE_CONTRACTS,
    buildCanonicalSynthesisClaimIdentity,
    deduplicateSynthesisClaims,
    evaluateControlledSynthesisAxes,
} from './controlledSynthesisDiagnostic.js';
import {
    PARTIAL_AND_BLOCKED_REMAINING_GATES,
    WAVE24_EVIDENCE_1001_PIN,
    evaluateWave25PartialRuleStructuralPortion,
} from './controlledSynthesisWave25.js';

// ---- All 10 Merged Phase 2 Additive Engines (PRs #1057-#1060) ----
import { evaluateTrungChauFormationState } from '../trungChau60/index.js';
import {
    DISPUTED_TU_HOA_STEMS,
    PHI_TINH_MODES,
    buildPhiHoaGraph,
    identifyLaiNhanCung,
} from '../phiTinh/index.js';
import {
    SIXTY_SYSTEMS_SEMANTICS_SCHEMA,
    evaluateAll12PalacesSixtySemantics,
    reconcile60TinhHeVs63Formations,
} from '../trungChau60/sixtySystemsSemanticsEngine.js';
import {
    PALACE_APPLICABILITY_SCHEMA,
    evaluatePalaceSpecificTinhHeApplicability,
    summarizeTinhHeCoverageMatrix,
} from '../trungChau60/palaceApplicability60.js';
import {
    D5_SHARED_PREDICATE_SCHEMA,
    evaluateD5All12PalacesBijectionAudit,
    evaluateD5SharedPredicate,
} from '../trungChau60/d5SharedPredicateSpec.js';
import {
    CANONICAL_LIFECYCLE_SCHEMA,
    reconcile63FormationCatalogLifecycle,
} from '../formationsV3Ext/canonicalLifecycleEngine.js';
import {
    DECLARATIVE_PHASE_CATALOG_SCHEMA,
    evaluateAllDeclarativeLifecycles,
} from '../formationsV3Ext/declarativePhaseCatalog.js';
import {
    TU_HOA_SEMANTIC_CATALOG_SCHEMA,
    evaluateChartTuHoaSemantics,
    reconcileCrossSchool400Matrix,
} from '../phiTinh/tuHoaSemanticCatalog.js';
import {
    PHI_TINH_VISUAL_GRAPH_SCHEMA,
    buildVisualizablePhiTinhGraph,
    evaluateCompletePhiTinhPatterns,
} from '../phiTinh/phiTinhVisualGraphAndPatterns.js';
import {
    LAI_NHAN_THREE_SCHOOL_SCHEMA,
    compareLaiNhanAcrossThreeSchools,
} from '../phiTinh/laiNhanThreeSchoolComparator.js';
import {
    TEMPORAL_MULTIPLATE_SCHEMA,
    evaluateHourAndCalendarUncertaintyDegradation,
    evaluateMultiPlateTemporalOverlay,
} from '../phiTinh/temporalMultiPlateOverlay.js';
import {
    TEMPORAL_FORMATION_DYNAMICS_SCHEMA,
    evaluateTemporalFormationDynamics,
} from '../trungChau60/temporalFormationDynamics.js';

// ---- Schemas & Governance Locks ----

export const MULTI_LEVEL_SYNTHESIS_V26_SCHEMA = 'b3.private.multi-level-synthesis-v26/1';
export const SIX_PAIRED_AXES_V26_SCHEMA = 'b3.private.six-paired-axes-v26/1';
export const D4_CONFLICT_NARROWING_V26_SCHEMA = 'b3.private.d4-conflict-narrowing-v26/1';

export const MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS = Object.freeze({
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    universalPrecedence: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    datedEventPredictionsAllowed: false,
    definitePersonalPredictionsAllowed: false,
    definiteFutureEventPredictionsAllowed: false,
    borrowedStarsMutateOccupancy: false,
    governsNeverEqualsOccupies: true,
    periodRelabelOfNatalUnits: 'FORBIDDEN',
    d4Method: 'NONE',
});

export const TEN_SYNTHESIS_LEVEL_IDS = Object.freeze([
    'L1_INDIVIDUAL_STAR',
    'L2_SAME_PALACE_STAR_GROUP',
    'L3_MAJOR_STAR_HOST_RELATIONSHIP',
    'L4_TINH_HE',
    'L5_TAM_PHUONG_TU_CHINH',
    'L6_FORMATION_LIFECYCLE',
    'L7_PAIRED_PALACE_AXES',
    'L8_TU_HOA_PHI_TINH_LAI_NHAN',
    'L9_TEMPORAL_INTERACTION',
    'L10_WHOLE_CHART_SYNTHESIS',
]);

export const D4_UNKNOWN_PREMISE_TRIGGERS = Object.freeze([
    'PEER_UNKNOWN',
    'PEER_MISSING',
    'UNRESOLVED_D5',
    'CALENDAR_BOUNDARY_UNCERTAIN',
    'HOUR_UNKNOWN',
    'MISSING_CLAUSE',
    'UNRESOLVED',
    'NOT_EVALUABLE',
    'CONTESTED',
    'NOT_INTEGRATED',
]);

const D4_UNKNOWN_PREMISE_SET = Object.freeze(new Set(D4_UNKNOWN_PREMISE_TRIGGERS));
const D4_DETERMINATE_SET = Object.freeze(new Set(DETERMINATE_STATES));
const LEVELC_UNIT_SET = Object.freeze(new Set(SUPPORTING_LEVELC_UNIT_IDS));

const V3_RELEASE_ARTIFACT_URL = new URL('../../src/knowledge/v3Release/v3-release.v1.json', import.meta.url);

// Precompute canonical cell-level explicit vs Level-C derived classification once (read-only)
// so includeV3SelectionEvaluation: false never misclassifies Level-C-only cells as explicit_rule.
const { LEVELC_DERIVED_ONLY_CELL_SET, EXPLICIT_CONTEXTUAL_CELL_SET } = (() => {
    const derivedCells = new Set();
    const explicitCells = new Set();
    try {
        const raw = JSON.parse(readFileSync(V3_RELEASE_ARTIFACT_URL, 'utf8'));
        for (const c of raw.candidates ?? []) {
            if (c?.publication !== 'released' || !c.publicContent?.starId || !c.publicContent?.palace) continue;
            const cellKey = `${c.publicContent.starId}|${c.publicContent.palace}`;
            let uid = null;
            try { uid = unitIdOf(c.candidateId); } catch { uid = null; }
            if (uid && LEVELC_UNIT_SET.has(uid)) {
                derivedCells.add(cellKey);
            } else {
                explicitCells.add(cellKey);
            }
        }
    } catch {
        for (const uid of SUPPORTING_LEVELC_UNIT_IDS) {
            const parts = uid.split(':');
            if (parts.length >= 3) derivedCells.add(`${parts[1]}|${parts[2]}`);
        }
    }
    const derivedOnly = new Set([...derivedCells].filter((k) => !explicitCells.has(k)));
    return {
        LEVELC_DERIVED_ONLY_CELL_SET: Object.freeze(derivedOnly),
        EXPLICIT_CONTEXTUAL_CELL_SET: Object.freeze(explicitCells),
    };
})();

const MAJOR_STAR_SET = Object.freeze(new Set([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan',
]));

const SUPPORTING_PAIR_DEFINITIONS = Object.freeze([
    Object.freeze({ pairId: 'TA_HUU', stars: Object.freeze(['ta_phu', 'huu_bat']), classKind: 'LUC_CAT_PAIR' }),
    Object.freeze({ pairId: 'XUONG_KHUC', stars: Object.freeze(['van_xuong', 'van_khuc']), classKind: 'LUC_CAT_PAIR' }),
    Object.freeze({ pairId: 'KHOI_VIET', stars: Object.freeze(['thien_khoi', 'thien_viet']), classKind: 'LUC_CAT_PAIR' }),
    Object.freeze({ pairId: 'KHONG_KIEP', stars: Object.freeze(['dia_khong', 'dia_kiep']), classKind: 'LUC_SAT_PAIR' }),
    Object.freeze({ pairId: 'HOA_LINH', stars: Object.freeze(['hoa_tinh', 'linh_tinh']), classKind: 'LUC_SAT_PAIR' }),
    Object.freeze({ pairId: 'KINH_DA', stars: Object.freeze(['kinh_duong', 'da_la']), classKind: 'LUC_SAT_PAIR' }),
    Object.freeze({ pairId: 'LOC_MA', stars: Object.freeze(['loc_ton', 'thien_ma']), classKind: 'AUX_MOBILITY_PAIR' }),
    Object.freeze({ pairId: 'CO_QUA', stars: Object.freeze(['co_than', 'qua_tu']), classKind: 'ISOLATION_PAIR' }),
]);

export const WAVE24_1001_DISCREPANCY_RESOLUTIONS = Object.freeze({
    'R-AX03-02': Object.freeze({
        ruleId: 'R-AX03-02',
        discrepancyKind: 'CONTRACT_VS_RUNTIME_BLOCKED_CATEGORY',
        resolution: 'Preserved BLOCKED_BY_GATE -> INSUFFICIENT_EVIDENCE (UNKNOWN) in runtime while D-2/D-4/OD-SUP-J3-COMPOUND-PALACE-01 stay open; #1001 contractConclusionCategory CONDITIONAL_INTERACTION stays recorded strictly as upstream contract metadata.',
    }),
    'R-AX06-01': Object.freeze({
        ruleId: 'R-AX06-01',
        discrepancyKind: 'CONTRACT_VS_RUNTIME_BLOCKED_CATEGORY',
        resolution: 'Preserved BLOCKED_BY_GATE -> INSUFFICIENT_EVIDENCE (UNKNOWN) behind D-1/DN_BOUNDARY_OPEN/OD-INTERP-01 and 1607 Xiangmao quarantine; #1001 contractConclusionCategory CONDITIONAL_INTERACTION stays upstream contract metadata only.',
    }),
    'R-AX07-02': Object.freeze({
        ruleId: 'R-AX07-02',
        discrepancyKind: 'ASCII_DIACRITIC_BRANCH_AMBIGUITY',
        resolution: 'Resolved ASCII Ti ambiguity: live ENGINE_CAST confirms Phu Mau at branch 6 (Ti_6 / Snake), opposite Tat Ach at Hoi (12), NOT branch 1 (Ti_1 / Rat).',
    }),
    'R-AX01-02': Object.freeze({
        ruleId: 'R-AX01-02',
        discrepancyKind: 'MARKDOWN_DUAL_VS_JSON_SINGLE_WITNESS',
        resolution: 'Reconciled SEVEN_AXIS_AND_GOLDEN_WITNESSES.md dual witness tuple (year 1974, month 1, day 1, h=2 and year 1984, month 1, day 2, h=10) with #1001 JSON single witness tuple (year 1984, month 1, day 2, h=10); both are independently ENGINE_CAST valid.',
    }),
    'R-AX02-02': Object.freeze({
        ruleId: 'R-AX02-02',
        discrepancyKind: 'CLOCKWISE_VS_COUNTERCLOCKWISE_ORDINAL',
        resolution: 'Reconciled Quan Loc = Menh +4 (CW) vs Menh 9th (CCW): both denote exact canonical palace index 4 (quan_loc) on the 12-palace ring.',
    }),
});

const UPGRADED_PARTIAL_RULE_IDS = Object.freeze([
    'R-AX01-01',
    'R-AX01-02',
    'R-AX02-01',
    'R-AX02-02',
    'R-AX03-01',
    'R-AX04-01',
    'R-AX05-02',
    'R-AX07-01',
]);

const BLOCKED_RULE_IDS = Object.freeze([
    'R-AX03-02',
    'R-AX03-03',
    'R-AX06-01',
    'R-AX07-02',
    'R-AX07-03',
]);

const IMPLEMENTED_RULE_IDS = Object.freeze([
    'R-AX01-03',
    'R-AX02-03',
    'R-AX04-02',
    'R-AX05-01',
    'R-AX06-02',
]);

const UPGRADED_PARTIAL_SET = Object.freeze(new Set(UPGRADED_PARTIAL_RULE_IDS));
const BLOCKED_RULE_SET = Object.freeze(new Set(BLOCKED_RULE_IDS));
const RULE_CONTRACT_BY_ID = Object.freeze(
    Object.fromEntries(CONTROLLED_SYNTHESIS_RULE_CONTRACTS.map((r) => [r.ruleId, r]))
);

const FORBIDDEN_PROTO_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DENIED_SPOOF_KEYS = Object.freeze(new Set([
    'adopted', 'approved', 'approvedForInterpretation', 'authenticated',
    'bookVerified', 'bypassD2', 'bypassD4', 'bypassD5', 'bypassD7', 'bypassGates',
    'bypassGovernance', 'd1Adopted', 'd2Adopted', 'd3Adopted', 'd3NonNatalAuthorized',
    'd4Adopted', 'd4SynthesisActive', 'd5Adopted', 'd6Adopted', 'd7Adopted',
    'editorialApproved', 'editorialRelease', 'expertVerified', 'forceRelease',
    'httpRoutes', 'interpretationAllowed', 'mutateOccupancy', 'overrideDefaultProfile',
    'overrideNamPhai', 'promotedToCatalog', 'proseAllowed', 'publicExposure',
    'publication', 'publicationAllowed', 'released', 'rights', 'rightsCleared',
    'runtimeActivated', 'sourceAuthentication', 'temporalRuntimeActivated',
    'universalPrecedence', 'winner', 'winnerProfileId',
]));

const ALLOWED_TEN_LEVEL_OPTION_KEYS = Object.freeze(new Set([
    'viewDate',
    'authority',
    'v3Runtime',
    'schoolProfileId',
    'includeV3SelectionEvaluation',
    'includeFullPhiTinhEdges',
    'nominalAge',
    'hourKnown',
    'hourUncertain',
    'birthHourBoundaryUncertain',
    'useLateTyNextDay',
    'leapMonthMode',
]));

const ALLOWED_AXES_OPTION_KEYS = Object.freeze(new Set([
    'authority',
    'v3Runtime',
    'schoolProfileId',
    'calendarCertainty',
    'hourKnown',
    'birthInput',
]));

const ALLOWED_CONFLICT_OPTION_KEYS = Object.freeze(new Set([
    'authority',
    'relations',
    'disputes',
    'presentationOrder',
    'calendarBoundaryUncertain',
    'hourUnknown',
    'schoolProfileId',
]));

const SCAN_LIMITS = Object.freeze({
    maxNodes: 8192,
    maxKeys: 512,
    maxDepth: 20,
});

// ---- Pure Security & Canonical Helpers ----

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (Object.isFrozen(value)) return value;
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

/**
 * Descriptor-safe bounded input scanner & cloner.
 * Rejects Proxies, getters/setters, sparse arrays, non-plain prototypes, prototype pollution keys,
 * and resource exhaustion (>maxNodes / >maxKeys / >maxDepth). Never invokes untrusted getters.
 */
function scanAndCloneSafeInput(input, limits = SCAN_LIMITS, options = {}) {
    const rejectSpoofKeys = options.rejectSpoofKeys === true;
    const allowedTopKeys = options.allowedTopKeys ?? null;
    const skipCloneTopKeys = options.skipCloneTopKeys ?? null;
    const state = { nodes: 0, keys: 0 };
    const seen = new WeakSet();

    function walk(val, depth, isTop) {
        if (depth > limits.maxDepth) {
            return { ok: false, reasonCode: 'INPUT_DEPTH_EXCEEDED' };
        }
        state.nodes += 1;
        if (state.nodes > limits.maxNodes) {
            return { ok: false, reasonCode: 'INPUT_NODE_LIMIT_EXCEEDED' };
        }
        if (val === null || val === undefined) {
            return { ok: true, value: val };
        }
        const t = typeof val;
        if (t === 'boolean' || t === 'string') {
            if (t === 'string' && val.length > 16384) {
                return { ok: false, reasonCode: 'INPUT_STRING_LIMIT_EXCEEDED' };
            }
            return { ok: true, value: val };
        }
        if (t === 'number') {
            if (!Number.isFinite(val)) {
                return { ok: false, reasonCode: 'NON_FINITE_NUMBER_FORBIDDEN' };
            }
            return { ok: true, value: val };
        }
        if (t !== 'object') {
            return { ok: false, reasonCode: 'UNSUPPORTED_INPUT_TYPE' };
        }
        if (types.isProxy(val)) {
            return { ok: false, reasonCode: 'PROXY_INPUT_FORBIDDEN' };
        }
        if (seen.has(val)) {
            return { ok: false, reasonCode: 'CYCLIC_INPUT_FORBIDDEN' };
        }
        seen.add(val);

        if (Array.isArray(val)) {
            if (Object.getPrototypeOf(val) !== Array.prototype) {
                return { ok: false, reasonCode: 'NON_PLAIN_ARRAY_FORBIDDEN' };
            }
            if (val.length > limits.maxKeys) {
                return { ok: false, reasonCode: 'ARRAY_LENGTH_LIMIT_EXCEEDED' };
            }
            const out = [];
            for (let i = 0; i < val.length; i += 1) {
                const desc = Object.getOwnPropertyDescriptor(val, i);
                if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined) {
                    return { ok: false, reasonCode: 'SPARSE_OR_ACCESSOR_ARRAY_FORBIDDEN' };
                }
                const sub = walk(desc.value, depth + 1, false);
                if (!sub.ok) return sub;
                out.push(sub.value);
            }
            return { ok: true, value: out };
        }

        const proto = Object.getPrototypeOf(val);
        if (proto !== Object.prototype && proto !== null) {
            return { ok: false, reasonCode: 'NON_PLAIN_OBJECT_FORBIDDEN' };
        }
        if (Object.getOwnPropertySymbols(val).length > 0) {
            return { ok: false, reasonCode: 'SYMBOL_KEYS_FORBIDDEN' };
        }
        const ownNames = Object.getOwnPropertyNames(val);
        state.keys += ownNames.length;
        if (state.keys > limits.maxKeys) {
            return { ok: false, reasonCode: 'INPUT_KEY_LIMIT_EXCEEDED' };
        }
        const out = {};
        for (let i = 0; i < ownNames.length; i += 1) {
            const k = ownNames[i];
            if (FORBIDDEN_PROTO_KEYS.has(k)) {
                return { ok: false, reasonCode: 'PROTOTYPE_POLLUTION_KEY_FORBIDDEN' };
            }
            const desc = Object.getOwnPropertyDescriptor(val, k);
            if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined) {
                return { ok: false, reasonCode: 'HOSTILE_ACCESSOR_FORBIDDEN' };
            }
            if (!desc.enumerable) {
                return { ok: false, reasonCode: 'NON_ENUMERABLE_PROPERTY_FORBIDDEN' };
            }
            if (rejectSpoofKeys && DENIED_SPOOF_KEYS.has(k)) {
                return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKey: k };
            }
            if (isTop && allowedTopKeys && !allowedTopKeys.has(k)) {
                return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY', unknownKey: k };
            }
            if (isTop && skipCloneTopKeys && skipCloneTopKeys.has(k)) {
                // Opaque trusted handle (e.g., authority capability or v3Runtime) inspected separately
                out[k] = desc.value;
                continue;
            }
            const sub = walk(desc.value, depth + 1, false);
            if (!sub.ok) return sub;
            out[k] = sub.value;
        }
        return { ok: true, value: out };
    }

    return walk(input, 0, true);
}

function validateOpaqueHandleDescriptors(handle, { rejectSpoofKeys = false, label = 'HANDLE' } = {}) {
    if (handle === undefined || handle === null) {
        return { ok: true };
    }
    if (typeof handle !== 'object' || Array.isArray(handle) || types.isProxy(handle)) {
        return { ok: false, reasonCode: `INVALID_${label}` };
    }
    let proto;
    try {
        proto = Object.getPrototypeOf(handle);
    } catch {
        return { ok: false, reasonCode: `INVALID_${label}` };
    }
    if (proto !== Object.prototype && proto !== null) {
        return { ok: false, reasonCode: `INVALID_${label}` };
    }
    if (Object.getOwnPropertySymbols(handle).length > 0) {
        return { ok: false, reasonCode: `INVALID_${label}` };
    }
    const ownKeys = Object.getOwnPropertyNames(handle);
    if (ownKeys.length > 64) {
        return { ok: false, reasonCode: `INVALID_${label}` };
    }
    for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        if (FORBIDDEN_PROTO_KEYS.has(k)) {
            return { ok: false, reasonCode: `INVALID_${label}` };
        }
        const desc = Object.getOwnPropertyDescriptor(handle, k);
        if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
            return { ok: false, reasonCode: `INVALID_${label}` };
        }
        if (rejectSpoofKeys && DENIED_SPOOF_KEYS.has(k)) {
            return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKey: k };
        }
    }
    return { ok: true };
}

function validateV3RuntimeHandle(rawRuntime) {
    return validateOpaqueHandleDescriptors(rawRuntime, { rejectSpoofKeys: true, label: 'V3_RUNTIME' });
}

function validateAuthorityHandle(rawAuthority) {
    return validateOpaqueHandleDescriptors(rawAuthority, { rejectSpoofKeys: false, label: 'AUTHORITY_HANDLE' });
}

function inspectGenuineAuthority(rawAuthority) {
    if (rawAuthority === undefined || rawAuthority === null) {
        return {
            provided: false,
            genuine: false,
            forgedOrSimulated: false,
            mode: 'CLOSED_DEFAULT',
            activeKeys: [],
            d4AActiveInV2: false,
            d2ActiveInV2: false,
            d7Ln1ActiveInV2: false,
            d3NatalL10ActiveInV2: false,
            d5ActiveInV2: false,
            d51aActiveInV2: false,
            d5S2BorrowingAdopted: false,
            d5MenhStructActiveInV2: false,
        };
    }
    if (typeof rawAuthority !== 'object' || Array.isArray(rawAuthority) || types.isProxy(rawAuthority)) {
        return {
            provided: true,
            genuine: false,
            forgedOrSimulated: true,
            mode: 'FORGED_REJECTED',
            activeKeys: [],
            d4AActiveInV2: false,
            d2ActiveInV2: false,
            d7Ln1ActiveInV2: false,
            d3NatalL10ActiveInV2: false,
            d5ActiveInV2: false,
            d51aActiveInV2: false,
            d5S2BorrowingAdopted: false,
            d5MenhStructActiveInV2: false,
        };
    }
    const info = inspectAuthority(rawAuthority);
    if (!info || info.adopted !== true || info.simulated !== false) {
        return {
            provided: true,
            genuine: false,
            forgedOrSimulated: true,
            mode: info?.simulated === true ? 'SIMULATED_REJECTED' : 'FORGED_REJECTED',
            activeKeys: [],
            d4AActiveInV2: false,
            d2ActiveInV2: false,
            d7Ln1ActiveInV2: false,
            d3NatalL10ActiveInV2: false,
            d5ActiveInV2: false,
            d51aActiveInV2: false,
            d5S2BorrowingAdopted: false,
            d5MenhStructActiveInV2: false,
        };
    }
    const lanes = decisionLanes(rawAuthority);
    const active = activeDecisions(rawAuthority);
    const activeList = active ? [...active].sort() : [];
    const isV2 = (k) => Boolean(active && active.has(k) && lanes && lanes[k] === DECISION_LANES.V2);
    const d51aActiveInV2 = isV2(DK.D5_1A);
    return {
        provided: true,
        genuine: true,
        forgedOrSimulated: false,
        mode: info.mode,
        activeKeys: activeList,
        activeKeyCount: activeList.length,
        d4AActiveInV2: isV2(DK.D4_A),
        d2ActiveInV2: isV2(DK.D2_STRUCT) && isV2(DK.D2_DIGEST) && isV2(DK.D2_UNIT),
        d7Ln1ActiveInV2: isV2(DK.D7_LN1),
        d3NatalL10ActiveInV2: isV2(DK.L10),
        d5ActiveInV2: d51aActiveInV2,
        d51aActiveInV2,
        d5S2BorrowingAdopted: false,
        d5MenhStructActiveInV2: isV2(DK.D5_MENH_STRUCT_V1),
    };
}

function isBirthInputCandidate(obj) {
    return Boolean(
        obj
        && typeof obj === 'object'
        && !Array.isArray(obj)
        && Number.isInteger(obj.year)
        && Number.isInteger(obj.month)
        && Number.isInteger(obj.day)
        && (obj.gender === 1 || obj.gender === -1 || obj.gender === 0)
    );
}

function normalizeGenderValue(gender) {
    return gender === 0 ? -1 : gender;
}

function isNormalizedChartCandidate(obj) {
    return Boolean(
        obj
        && typeof obj === 'object'
        && !Array.isArray(obj)
        && Array.isArray(obj.palaces)
        && obj.palaces.length === 12
    );
}

function resolveSafeChartAndBirth(rawChartOrBirth, extraOptions = {}) {
    if (rawChartOrBirth === null || typeof rawChartOrBirth !== 'object' || Array.isArray(rawChartOrBirth) || types.isProxy(rawChartOrBirth)) {
        return { ok: false, reasonCode: 'INVALID_CHART_OR_BIRTH_INPUT' };
    }
    const scan = scanAndCloneSafeInput(rawChartOrBirth, { maxNodes: 32768, maxKeys: 8192, maxDepth: 24 }, { rejectSpoofKeys: true });
    if (!scan.ok) {
        return { ok: false, reasonCode: scan.reasonCode, spoofKey: scan.spoofKey ?? null };
    }
    const safeObj = scan.value;

    if (isNormalizedChartCandidate(safeObj)) {
        const palacesByFn = new Map();
        for (let i = 0; i < safeObj.palaces.length; i += 1) {
            const p = safeObj.palaces[i];
            if (!p || typeof p.functionId !== 'string' || !Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12 || !Array.isArray(p.stars)) {
                return { ok: false, reasonCode: 'MALFORMED_NORMALIZED_CHART' };
            }
            for (let j = 0; j < p.stars.length; j += 1) {
                const st = p.stars[j];
                if (!st || typeof st !== 'object' || Array.isArray(st) || typeof st.starId !== 'string' || !st.starId) {
                    return { ok: false, reasonCode: 'MALFORMED_NORMALIZED_CHART' };
                }
            }
            palacesByFn.set(p.functionId, p);
        }
        for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
            if (!palacesByFn.has(PALACE_FUNCTION_ORDER[i])) {
                return { ok: false, reasonCode: 'MISSING_CANONICAL_PALACE' };
            }
        }
        const birthInput = isBirthInputCandidate(safeObj.input)
            ? {
                year: safeObj.input.year,
                month: safeObj.input.month,
                day: safeObj.input.day,
                hour: Number.isInteger(safeObj.input.hour) ? safeObj.input.hour : null,
                gender: normalizeGenderValue(safeObj.input.gender),
            }
            : (isBirthInputCandidate(extraOptions.birthInput)
                ? { ...extraOptions.birthInput, gender: normalizeGenderValue(extraOptions.birthInput.gender) }
                : null);
        const rawChartCertainty = safeObj.calendar?.certainty;
        const chartCertainty = rawChartCertainty === undefined || rawChartCertainty === null
            ? null
            : (typeof rawChartCertainty === 'string' && rawChartCertainty.length > 0 ? rawChartCertainty : 'BOUNDARY_UNCERTAIN');
        const birthUncertain = Boolean(birthInput && isB3LunarYearUncertain(birthInput));
        const rawOptCertainty = extraOptions.calendarCertainty;
        const optCertainty = rawOptCertainty === undefined || rawOptCertainty === null
            ? null
            : (typeof rawOptCertainty === 'string' && rawOptCertainty.length > 0 ? rawOptCertainty : 'BOUNDARY_UNCERTAIN');
        // Fail-closed: caller options can tighten certainty, never downgrade a non-COMPUTED chart or uncertain birth boundary to COMPUTED.
        const calendarCertainty = chartCertainty && chartCertainty !== 'COMPUTED'
            ? chartCertainty
            : (birthUncertain
                ? 'BOUNDARY_UNCERTAIN'
                : (optCertainty && optCertainty !== 'COMPUTED' ? optCertainty : 'COMPUTED'));
        return {
            ok: true,
            sourceKind: 'NORMALIZED_CHART',
            chart: safeObj,
            birthInput,
            calendarCertainty,
            cucNumber: Number.isInteger(safeObj.cuc?.number) ? safeObj.cuc.number : null,
            chartRevision: sha256Canonical({
                cucNumber: safeObj.cuc?.number ?? null,
                lunarYear: safeObj.lunar?.lunarYear ?? safeObj.lunar?.year ?? null,
                palaces: safeObj.palaces.map((p) => ({
                    functionId: p.functionId,
                    branchId: p.branchId,
                    isThan: Boolean(p.isThan),
                    stars: p.stars.map((s) => s.starId).sort(),
                })),
            }),
        };
    }

    if (isBirthInputCandidate(safeObj)) {
        const normalizedGender = normalizeGenderValue(safeObj.gender);
        const hourKnown = extraOptions.hourKnown !== false && Number.isInteger(safeObj.hour) && safeObj.hour >= 0 && safeObj.hour <= 23;
        if (safeObj.year < 1960 || safeObj.year > 2199) {
            return {
                ok: false,
                reasonCode: 'BIRTH_YEAR_OUT_OF_B3_RANGE',
                calendarCertainty: 'UNSUPPORTED_RANGE',
                birthInput: safeObj,
            };
        }
        const conv = convertB3({
            year: safeObj.year,
            month: safeObj.month,
            day: safeObj.day,
            hour: hourKnown ? safeObj.hour : 12,
        });
        if (!conv.ok) {
            return {
                ok: false,
                reasonCode: 'CALENDAR_CONVERSION_FAILED',
                calendarCertainty: 'INVALID',
                birthInput: safeObj,
            };
        }
        const uncertain = conv.calendar?.certainty !== 'COMPUTED' || isB3LunarYearUncertain(safeObj);
        if (!hourKnown) {
            return {
                ok: false,
                reasonCode: 'HOUR_UNKNOWN',
                calendarCertainty: uncertain ? 'BOUNDARY_UNCERTAIN' : 'HOUR_UNKNOWN',
                birthInput: safeObj,
            };
        }
        const cast = castLocalChart({
            year: safeObj.year,
            month: safeObj.month,
            day: safeObj.day,
            hour: safeObj.hour,
            gender: normalizedGender,
        });
        const chart = cast.normalizedChart;
        return {
            ok: true,
            sourceKind: 'ENGINE_CAST',
            chart,
            birthInput: {
                year: safeObj.year,
                month: safeObj.month,
                day: safeObj.day,
                hour: safeObj.hour,
                gender: normalizedGender,
            },
            calendarCertainty: uncertain ? 'BOUNDARY_UNCERTAIN' : 'COMPUTED',
            cucNumber: Number.isInteger(chart.cuc?.number) ? chart.cuc.number : null,
            chartRevision: sha256Canonical({
                cucNumber: chart.cuc?.number ?? null,
                lunarYear: chart.lunar?.lunarYear ?? chart.lunar?.year ?? null,
                palaces: chart.palaces.map((p) => ({
                    functionId: p.functionId,
                    branchId: p.branchId,
                    isThan: Boolean(p.isThan),
                    stars: p.stars.map((s) => s.starId).sort(),
                })),
            }),
        };
    }

    return { ok: false, reasonCode: 'INVALID_CHART_OR_BIRTH_INPUT' };
}

function projectD4SynthesizeSafe(rawSynth) {
    // Never re-emit forbidden evaluative keys (`score`, `ranking`) from d4Synthesis raw output;
    // verify they are strictly null and expose safe boolean verification flags instead.
    return {
        scope: rawSynth.scope,
        palaceId: rawSynth.palaceId,
        method: rawSynth.method,
        netting: rawSynth.netting,
        publication: rawSynth.publication,
        holds: [...rawSynth.holds],
        d4RawNullEvaluativeFieldsVerified: Boolean(
            rawSynth.conclusion === null
            && rawSynth.verdict === null
            && rawSynth.score === null
            && rawSynth.grade === null
            && rawSynth.ranking === null
            && rawSynth.interpretation === null
            && rawSynth.netting === false
            && rawSynth.method === 'NONE'
        ),
        presentationOrder: rawSynth.presentationOrder,
        presentationOrderRefusal: rawSynth.presentationOrderRefusal,
        claimsCount: rawSynth.claims.length,
        unknownsCount: rawSynth.unknowns.length,
        contradictionsCount: rawSynth.contradictions.length,
        claims: rawSynth.claims,
        unknowns: rawSynth.unknowns,
        contradictions: rawSynth.contradictions,
    };
}

// ---- Phase G3: Deterministic Conflict & D4-R3 Unknown/Abstention Narrowing ----

function buildFailClosedNarrowing(reasonCode, extra = {}) {
    return deepFreeze({
        schema: D4_CONFLICT_NARROWING_V26_SCHEMA,
        ok: false,
        outcome: 'BLOCKED',
        reasonCode,
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        ...extra,
    });
}

/**
 * Phase G3: Deterministic conflict, cross-school disagreement, countervailing preservation,
 * and D4-R3 missing-premise narrowing over claim-reference objects.
 */
export function propagateSynthesisConflictsAndAbstentions(rawClaims, rawContext = undefined) {
    if (arguments.length < 1 || arguments.length > 2) {
        return buildFailClosedNarrowing('INVALID_ARGUMENT_COUNT');
    }
    if (!Array.isArray(rawClaims) || types.isProxy(rawClaims)) {
        return buildFailClosedNarrowing('INVALID_CLAIMS_ARRAY');
    }
    const claimsScan = scanAndCloneSafeInput(rawClaims, { maxNodes: 16384, maxKeys: 1024, maxDepth: 16 }, { rejectSpoofKeys: false });
    if (!claimsScan.ok) {
        return buildFailClosedNarrowing(claimsScan.reasonCode);
    }

    let safeCtx = {};
    let authInfo = inspectGenuineAuthority(null);
    let rawAuthority = null;
    if (rawContext !== undefined) {
        if (rawContext === null || typeof rawContext !== 'object' || Array.isArray(rawContext) || types.isProxy(rawContext)) {
            return buildFailClosedNarrowing('INVALID_CONTEXT');
        }
        const ctxScan = scanAndCloneSafeInput(
            rawContext,
            SCAN_LIMITS,
            {
                rejectSpoofKeys: true,
                allowedTopKeys: ALLOWED_CONFLICT_OPTION_KEYS,
                skipCloneTopKeys: new Set(['authority']),
            }
        );
        if (!ctxScan.ok) {
            return buildFailClosedNarrowing(ctxScan.reasonCode, { spoofKey: ctxScan.spoofKey ?? null });
        }
        safeCtx = ctxScan.value;
        rawAuthority = safeCtx.authority ?? null;
        const authHandleCheck = validateAuthorityHandle(rawAuthority);
        if (!authHandleCheck.ok) {
            return buildFailClosedNarrowing(authHandleCheck.reasonCode);
        }
        authInfo = inspectGenuineAuthority(rawAuthority);
    }

    const calendarUncertain = safeCtx.calendarBoundaryUncertain === true;
    const hourUnknown = safeCtx.hourUnknown === true;

    const narrowedClaims = [];
    const abstainedClaims = [];
    const d4ClaimsInput = [];
    const schoolDisagreements = [];
    const countervailingPairs = [];
    const premiseTriggerCounts = Object.fromEntries(D4_UNKNOWN_PREMISE_TRIGGERS.map((k) => [k, 0]));

    const claims = claimsScan.value;
    for (let i = 0; i < claims.length; i += 1) {
        const c = claims[i];
        if (!c || typeof c !== 'object' || Array.isArray(c) || typeof c.claimId !== 'string' || !c.claimId) {
            continue;
        }
        const premises = Array.isArray(c.premises) ? c.premises : [];
        const evidenceRefs = Array.isArray(c.evidenceRefs) ? c.evidenceRefs : [];
        const triggeredReasons = [];
        const unresolvedAlternatives = [];

        if (calendarUncertain) {
            triggeredReasons.push('CALENDAR_BOUNDARY_UNCERTAIN');
            premiseTriggerCounts.CALENDAR_BOUNDARY_UNCERTAIN += 1;
            unresolvedAlternatives.push({
                trigger: 'CALENDAR_BOUNDARY_UNCERTAIN',
                explanation: 'Natal or viewing lunar-year/month calendar boundary is uncertain; dependent claim narrowed fail-closed under D4-R3.',
            });
        }
        if (hourUnknown) {
            triggeredReasons.push('HOUR_UNKNOWN');
            premiseTriggerCounts.HOUR_UNKNOWN += 1;
            unresolvedAlternatives.push({
                trigger: 'HOUR_UNKNOWN',
                explanation: 'Birth hour is unknown or split across canh gio boundary; dependent claim narrowed fail-closed under D4-R3.',
            });
        }

        for (let j = 0; j < premises.length; j += 1) {
            const p = premises[j];
            const st = typeof p?.status === 'string' ? p.status : 'NOT_EVALUABLE';
            if (D4_UNKNOWN_PREMISE_SET.has(st) || !D4_DETERMINATE_SET.has(st)) {
                triggeredReasons.push(st);
                if (Object.hasOwn(premiseTriggerCounts, st)) {
                    premiseTriggerCounts[st] += 1;
                }
                unresolvedAlternatives.push({
                    premiseId: p?.id ?? `premise_${j}`,
                    trigger: st,
                    explanation: typeof p?.explanation === 'string' && p.explanation
                        ? p.explanation
                        : `Premise ${String(p?.id ?? j)} resolved as ${st}; D4-R3 narrows dependent composite claim to UNKNOWN.`,
                });
            }
        }

        for (let j = 0; j < evidenceRefs.length; j += 1) {
            const e = evidenceRefs[j];
            const st = typeof e?.status === 'string' ? e.status : 'NOT_EVALUABLE';
            if (D4_UNKNOWN_PREMISE_SET.has(st) || !D4_DETERMINATE_SET.has(st)) {
                triggeredReasons.push(st);
                if (Object.hasOwn(premiseTriggerCounts, st)) {
                    premiseTriggerCounts[st] += 1;
                }
                unresolvedAlternatives.push({
                    evidenceId: e?.id ?? `evidence_${j}`,
                    trigger: st,
                    explanation: `Evidence reference ${String(e?.id ?? j)} has non-determinate status ${st}; D4-R3 requires abstention.`,
                });
            }
        }

        const uniqueTriggers = [...new Set(triggeredReasons)].sort();
        const isNarrowed = uniqueTriggers.length > 0 || c.state === 'UNKNOWN' || c.state === 'REFUSED';
        const originalState = typeof c.state === 'string' ? c.state : 'EVIDENCED';
        const effectiveState = c.state === 'REFUSED'
            ? 'REFUSED'
            : (isNarrowed ? 'UNKNOWN' : 'EVIDENCED');
        const effectiveConclusionCategory = isNarrowed
            ? 'INSUFFICIENT_EVIDENCE'
            : (typeof c.conclusionCategory === 'string' ? c.conclusionCategory : 'COMPATIBLE');

        const narrowedRecord = {
            claimId: c.claimId,
            levelId: c.levelId ?? null,
            axisId: c.axisId ?? null,
            ruleId: c.ruleId ?? null,
            schoolScope: c.schoolScope ?? 'UNSPECIFIED',
            originalState,
            effectiveState,
            narrowedByD4R3: isNarrowed && originalState !== 'UNKNOWN' && originalState !== 'REFUSED',
            conclusionCategory: effectiveConclusionCategory,
            abstentionTriggered: isNarrowed,
            abstentionReasons: uniqueTriggers,
            unresolvedAlternatives,
            countervailingPreserved: Boolean(c.countervailingEvidence || (Array.isArray(c.polarities) && c.polarities.length > 1)),
            polaritiesPreserved: Array.isArray(c.polarities) ? [...new Set(c.polarities)].sort() : [],
            netting: false,
            winner: null,
            winnerProfileId: null,
            publication: 'WITHHELD',
            eligibleForText: false,
        };
        narrowedClaims.push(narrowedRecord);

        if (isNarrowed) {
            abstainedClaims.push({
                claimId: c.claimId,
                effectiveState,
                conclusionCategory: effectiveConclusionCategory,
                abstentionReasons: uniqueTriggers,
                unresolvedAlternatives,
            });
        }

        if (Array.isArray(c.schoolPositions) && c.schoolPositions.length >= 2) {
            schoolDisagreements.push({
                claimId: c.claimId,
                axisId: c.axisId ?? null,
                ruleId: c.ruleId ?? null,
                schoolsPreserved: c.schoolPositions.map((sp) => ({
                    schoolId: sp.schoolId ?? sp.profileId ?? 'UNKNOWN_SCHOOL',
                    positionSummary: sp.positionSummary ?? sp.doctrine ?? sp.status ?? 'PRESERVED',
                })),
                winnerProfileId: null,
                bothSidesKept: true,
                netting: false,
            });
        }

        if (Array.isArray(c.polarities) && c.polarities.includes('favourable') && c.polarities.includes('unfavourable')) {
            countervailingPairs.push({
                claimId: c.claimId,
                axisId: c.axisId ?? null,
                favourableSidePreserved: true,
                unfavourableSidePreserved: true,
                contradictionAssertedFromPolarityAlone: false,
                netting: false,
                winner: null,
            });
        }

        if (c.d4Claim !== undefined && c.d4Claim !== null) {
            if (typeof c.d4Claim !== 'object' || Array.isArray(c.d4Claim) || !Array.isArray(c.d4Claim.evidenceRefs)) {
                return buildFailClosedNarrowing('INVALID_D4_CLAIM');
            }
            for (let k = 0; k < c.d4Claim.evidenceRefs.length; k += 1) {
                const evRef = c.d4Claim.evidenceRefs[k];
                if (!evRef || typeof evRef !== 'object' || Array.isArray(evRef)) {
                    return buildFailClosedNarrowing('INVALID_D4_CLAIM');
                }
            }
            if (isNarrowed && c.d4Claim.state !== 'UNKNOWN' && c.d4Claim.state !== 'REFUSED') {
                // F3: Rebuild narrowed d4Claim via makeClaim so d4SynthesisAudit.claims[].state and unknownsCount reflect narrowing
                const rawTrigger = uniqueTriggers[0] ?? 'UNRESOLVED';
                const d4Status = UNKNOWN_STATES.includes(rawTrigger)
                    ? rawTrigger
                    : (rawTrigger === 'HOUR_UNKNOWN' ? 'PEER_UNKNOWN' : 'NOT_EVALUABLE');
                const baseAttr = Array.isArray(c.d4Claim.attribution) && c.d4Claim.attribution[0]
                    ? c.d4Claim.attribution[0]
                    : null;
                const safeAttr = {
                    sourceId: baseAttr?.sourceId ?? 'B3_D4_R3_NARROWING',
                    editionId: baseAttr?.editionId ?? (c.schoolScope ?? 'B3_CONTROLLED_SYNTHESIS_V26'),
                    locator: baseAttr?.locator ?? c.claimId,
                    passageDigest: baseAttr?.passageDigest ?? sha256Canonical({ claimId: c.claimId, triggers: uniqueTriggers }),
                    chartRevision: baseAttr?.chartRevision ?? 'NARROWED_CONTEXT',
                    sourceRevision: baseAttr?.sourceRevision ?? WAVE24_EVIDENCE_1001_PIN.packageSha256,
                    ...(baseAttr?.unitId ? { unitId: baseAttr.unitId } : { definitionId: baseAttr?.definitionId ?? `b3.d4r3.${c.claimId}` }),
                    conventions: Array.isArray(baseAttr?.conventions) ? [...baseAttr.conventions] : [],
                    disputes: Array.isArray(baseAttr?.disputes) ? [...baseAttr.disputes] : [],
                };
                const narrowedEvidence = [
                    ...c.d4Claim.evidenceRefs.map((er, idx) => ({
                        id: er.id ?? `ev:${c.claimId}:${idx}`,
                        kind: er.kind ?? 'CALCULATED_FACT',
                        status: er.status ?? 'COMPUTED',
                        attribution: Array.isArray(c.d4Claim.attribution) && c.d4Claim.attribution[idx]
                            ? {
                                ...safeAttr,
                                ...c.d4Claim.attribution[idx],
                                ...(c.d4Claim.attribution[idx].unitId ? { unitId: c.d4Claim.attribution[idx].unitId, definitionId: undefined } : { definitionId: c.d4Claim.attribution[idx].definitionId ?? safeAttr.definitionId, unitId: undefined }),
                            }
                            : safeAttr,
                    })),
                    {
                        id: `ev:${c.claimId}:d4r3_narrow`,
                        kind: 'CALCULATED_FACT',
                        status: d4Status,
                        attribution: safeAttr,
                    },
                ];
                d4ClaimsInput.push(makeClaim({ claimId: c.claimId, evidence: narrowedEvidence }));
            } else {
                d4ClaimsInput.push(c.d4Claim);
            }
        } else if (isNarrowed) {
            // F3: Also synthesize a formal D4-R3 narrowed claim when caller passes premise-only claim without pre-built d4Claim
            const rawTrigger = uniqueTriggers[0] ?? 'UNRESOLVED';
            const d4Status = UNKNOWN_STATES.includes(rawTrigger)
                ? rawTrigger
                : (rawTrigger === 'HOUR_UNKNOWN' ? 'PEER_UNKNOWN' : 'NOT_EVALUABLE');
            d4ClaimsInput.push(makeClaim({
                claimId: c.claimId,
                evidence: [{
                    id: `ev:${c.claimId}:d4r3_narrow`,
                    kind: 'CALCULATED_FACT',
                    status: d4Status,
                    attribution: {
                        sourceId: 'B3_D4_R3_NARROWING',
                        editionId: c.schoolScope ?? 'B3_CONTROLLED_SYNTHESIS_V26',
                        locator: c.claimId,
                        passageDigest: sha256Canonical({ claimId: c.claimId, triggers: uniqueTriggers }),
                        chartRevision: 'NARROWED_CONTEXT',
                        sourceRevision: WAVE24_EVIDENCE_1001_PIN.packageSha256,
                        definitionId: `b3.d4r3.${c.claimId}`,
                        conventions: uniqueTriggers,
                        disputes: [],
                    },
                }],
            }));
        }
    }

    const d4Relations = Array.isArray(safeCtx.relations) ? safeCtx.relations : [];
    const d4Disputes = Array.isArray(safeCtx.disputes) ? safeCtx.disputes : [];
    const d4RawSynth = d4Synthesize({
        scope: 'CHART',
        claims: d4ClaimsInput,
        relations: d4Relations,
        disputes: d4Disputes,
        presentationOrder: safeCtx.presentationOrder ?? null,
        authority: authInfo.genuine ? rawAuthority : null,
    });
    const d4Summary = projectD4SynthesizeSafe(d4RawSynth);

    const payload = {
        schema: D4_CONFLICT_NARROWING_V26_SCHEMA,
        ok: true,
        outcome: 'EVALUATED_INERT_WITHHELD',
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        authorityStatus: {
            mode: authInfo.mode,
            genuineCapabilitySupplied: authInfo.genuine,
            d4AActiveInV2: authInfo.d4AActiveInV2,
            d4Holds: d4Summary.holds,
            proseRemainsWithheld: true,
        },
        summary: {
            totalClaimsProcessed: narrowedClaims.length,
            evidencedCount: narrowedClaims.filter((x) => x.effectiveState === 'EVIDENCED').length,
            unknownNarrowedCount: narrowedClaims.filter((x) => x.effectiveState === 'UNKNOWN').length,
            refusedCount: narrowedClaims.filter((x) => x.effectiveState === 'REFUSED').length,
            narrowedByD4R3Count: narrowedClaims.filter((x) => x.narrowedByD4R3).length,
            schoolDisagreementsPreservedCount: schoolDisagreements.length,
            countervailingPairsPreservedCount: countervailingPairs.length,
            declaredContradictionsCount: d4Summary.contradictionsCount,
            premiseTriggerCounts,
        },
        narrowedClaims,
        abstainedClaims,
        schoolDisagreements,
        countervailingPairs,
        d4SynthesisAudit: d4Summary,
    };

    return deepFreeze({
        ...payload,
        narrowingDigestSha256: sha256Canonical(payload),
    });
}

// ---- Phase G2: Six Paired-Palace Axes Source-Backed Upgrade ----

function buildD4ClaimForRule(ruleEval, ruleContract, partialEval, chartRevision, sourceRevision, calendarUncertain, hourUnknown) {
    const primarySource = Array.isArray(ruleContract?.sourceBasis) && ruleContract.sourceBasis.length > 0
        ? ruleContract.sourceBasis[0]
        : null;
    const sourceId = primarySource?.sourceId ?? 'B3_CONTROLLED_SYNTHESIS_V26';
    const editionId = ruleContract?.schoolScope ?? 'B3_STRUCTURAL_CONTRACT';
    const locator = primarySource?.locator ?? ruleEval.ruleId;
    const passageDigest = primarySource?.verbatimSha256 ?? sha256Canonical({
        ruleId: ruleEval.ruleId,
        filePath: primarySource?.filePath ?? null,
        locator,
    });
    const remainingGates = Object.hasOwn(PARTIAL_AND_BLOCKED_REMAINING_GATES, ruleEval.ruleId)
        ? PARTIAL_AND_BLOCKED_REMAINING_GATES[ruleEval.ruleId]
        : { domainContracts: [], sourceEditionGates: [], openQuestions: [] };

    const conventions = [...(remainingGates.domainContracts ?? []), ...(remainingGates.sourceEditionGates ?? [])];
    const disputes = [...(remainingGates.openQuestions ?? [])];

    let evidenceStatus = 'COMPUTED';
    if (calendarUncertain) {
        evidenceStatus = 'NOT_EVALUABLE';
    } else if (hourUnknown) {
        evidenceStatus = 'PEER_UNKNOWN';
    } else if (BLOCKED_RULE_SET.has(ruleEval.ruleId)) {
        evidenceStatus = ruleEval.ruleId === 'R-AX07-03' ? 'MISSING_CLAUSE' : 'UNRESOLVED';
    } else if (UPGRADED_PARTIAL_SET.has(ruleEval.ruleId)) {
        // Upgraded PARTIAL rules evaluate their source-supported structural portion cleanly while
        // still holding open gating clauses explicitly as UNRESOLVED/UNRESOLVED_D5 where applicable.
        const hasD5Gate = (remainingGates.domainContracts ?? []).includes('D-5');
        evidenceStatus = hasD5Gate && ruleEval.structuralFacts?.d5VcdTriggerPresent === true
            ? 'UNRESOLVED_D5'
            : (ruleEval.epistemicState === 'EVALUATED' ? 'COMPUTED' : 'UNRESOLVED');
    } else if (ruleEval.epistemicState !== 'EVALUATED') {
        evidenceStatus = 'UNRESOLVED';
    }

    const evidenceList = [
        {
            id: `ev:${ruleEval.ruleId}:structural`,
            kind: 'CALCULATED_FACT',
            status: evidenceStatus,
            attribution: {
                sourceId,
                editionId,
                locator,
                passageDigest,
                chartRevision,
                sourceRevision,
                definitionId: `b3.synth.rule.${ruleEval.ruleId}`,
                conventions,
                disputes,
            },
        },
    ];

    if (UPGRADED_PARTIAL_SET.has(ruleEval.ruleId) && (remainingGates.domainContracts ?? []).length > 0) {
        // Record open interpretive gate separately as an UNRESOLVED clause so D4-R3 keeps interpretive prose withheld
        // while the structural evidence item above remains traceable and digest-bound.
        evidenceList.push({
            id: `ev:${ruleEval.ruleId}:gate_hold`,
            kind: 'CALCULATED_FACT',
            status: (remainingGates.domainContracts ?? []).includes('D-5') ? 'UNRESOLVED_D5' : 'MISSING_CLAUSE',
            attribution: {
                sourceId,
                editionId,
                locator: `${locator}#GATING_HOLD`,
                passageDigest,
                chartRevision,
                sourceRevision,
                definitionId: `b3.synth.gate.${ruleEval.ruleId}`,
                conventions,
                disputes,
            },
        });
    }

    const d4Claim = makeClaim({
        claimId: `claim:L7:${ruleEval.axisId}:${ruleEval.ruleId}`,
        evidence: evidenceList,
    });
    const textPrereqs = synthesisTextPrerequisites(d4Claim, {
        formation: conventions.includes('D-2'),
        brightness: conventions.includes('D-1'),
        tuHoa: conventions.includes('D-3'),
        vcd: conventions.includes('D-5'),
    });
    const selfBinding = reviewBinding(d4Claim, { claimDigest: d4Claim.claimDigest });

    return {
        d4Claim,
        attributionFieldsVerified: ATTRIBUTION_FIELDS.every(
            (f) => typeof d4Claim.attribution[0]?.[f] === 'string' && d4Claim.attribution[0][f].length > 0
        ),
        digestBindingCheck: selfBinding,
        textPrerequisites: textPrereqs,
        partialStructuralPortion: partialEval?.structuralAdditions ?? null,
        discrepancyResolution1001: Object.hasOwn(WAVE24_1001_DISCREPANCY_RESOLUTIONS, ruleEval.ruleId)
            ? WAVE24_1001_DISCREPANCY_RESOLUTIONS[ruleEval.ruleId]
            : null,
    };
}

function buildFailClosedAxes(reasonCode, extra = {}) {
    return deepFreeze({
        schema: SIX_PAIRED_AXES_V26_SCHEMA,
        ok: false,
        outcome: 'BLOCKED',
        reasonCode,
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        ...extra,
    });
}

/**
 * Phase G2: Evaluates all 6 paired palace axes (menh_than, tai_quan, phuc_dien, phu_tu, di_no, phu_huynh)
 * plus Axis 7 (tat_ach), preserving exact evidence from BOTH palaces per axis, upgrading the 8 PARTIAL rules
 * into formal d4Synthesis.js-compatible claim-reference objects with #1001 discrepancy resolutions,
 * and keeping the 5 BLOCKED_BY_GATE rules honestly abstaining.
 */
export function evaluateSixPairedAxesV26(rawChartOrBirth, rawOptions = undefined) {
    if (arguments.length < 1 || arguments.length > 2) {
        return buildFailClosedAxes('INVALID_ARGUMENT_COUNT');
    }
    let safeOpts = {};
    let rawAuthority = null;
    let v3RuntimeOpt = undefined;
    if (rawOptions !== undefined) {
        if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
            return buildFailClosedAxes('INVALID_OPTIONS');
        }
        const optScan = scanAndCloneSafeInput(
            rawOptions,
            SCAN_LIMITS,
            {
                rejectSpoofKeys: true,
                allowedTopKeys: ALLOWED_AXES_OPTION_KEYS,
                skipCloneTopKeys: new Set(['authority', 'v3Runtime']),
            }
        );
        if (!optScan.ok) {
            return buildFailClosedAxes(optScan.reasonCode, { spoofKey: optScan.spoofKey ?? null });
        }
        safeOpts = optScan.value;
        rawAuthority = safeOpts.authority ?? null;
        v3RuntimeOpt = safeOpts.v3Runtime;
        const authHandleCheck = validateAuthorityHandle(rawAuthority);
        if (!authHandleCheck.ok) {
            return buildFailClosedAxes(authHandleCheck.reasonCode);
        }
        const v3HandleCheck = validateV3RuntimeHandle(v3RuntimeOpt);
        if (!v3HandleCheck.ok) {
            return buildFailClosedAxes(v3HandleCheck.reasonCode, { spoofKey: v3HandleCheck.spoofKey ?? null });
        }
    }

    const authInfo = inspectGenuineAuthority(rawAuthority);
    const resolved = resolveSafeChartAndBirth(rawChartOrBirth, safeOpts);
    if (!resolved.ok) {
        return buildFailClosedAxes(resolved.reasonCode, {
            calendarCertainty: resolved.calendarCertainty ?? null,
            spoofKey: resolved.spoofKey ?? null,
        });
    }

    const { chart, birthInput, calendarCertainty, chartRevision } = resolved;
    const calendarUncertain = calendarCertainty === 'BOUNDARY_UNCERTAIN';
    const hourUnknown = safeOpts.hourKnown === false;
    const sourceRevision = WAVE24_EVIDENCE_1001_PIN.packageSha256;

    const baseAxes = evaluateControlledSynthesisAxes(
        chart,
        v3RuntimeOpt ? { v3Runtime: v3RuntimeOpt } : {}
    );
    if (!baseAxes.ok) {
        return buildFailClosedAxes(baseAxes.reasonCode ?? 'CONTROLLED_AXES_EVALUATION_FAILED');
    }

    const palaceByFn = new Map(chart.palaces.map((p) => [p.functionId, p]));
    const thanPalace = chart.palaces.find((p) => p.isThan === true) ?? null;

    const upgradedPartialClaims = {};
    const blockedGateAbstentions = {};
    const implementedInvariantClaims = {};
    const allD4Claims = [];
    const conflictInputClaims = [];
    const d4Relations = [];
    const d4Disputes = [];

    const chartIdxMini = {
        menh: palaceByFn.get('menh'),
        than: thanPalace,
        byFunction: new Map(
            chart.palaces.map((p) => [
                p.functionId,
                {
                    functionId: p.functionId,
                    branchId: p.branchId,
                    majorStarIds: p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
                    starSet: new Set(p.stars.map((s) => s.starId)),
                    isVcd: !p.stars.some((s) => s.category === 'chinh_tinh'),
                },
            ])
        ),
        tptcOfFunction(fnId) {
            const p = palaceByFn.get(fnId);
            if (!p) return null;
            const rel = branchIndexRelations(p.branchId);
            const byBranch = new Map(chart.palaces.map((x) => [x.branchId, x]));
            const tptcFns = rel.tamPhuongTuChinh.map((b) => byBranch.get(b)?.functionId).filter(Boolean);
            const tptcStarSet = new Set();
            for (const b of rel.tamPhuongTuChinh) {
                const px = byBranch.get(b);
                if (px) for (const s of px.stars) tptcStarSet.add(s.starId);
            }
            const oppP = byBranch.get(rel.xungChieu);
            const flanks = rel.giap.map((b) => {
                const gp = byBranch.get(b);
                return gp ? { functionId: gp.functionId, branchId: gp.branchId, starSet: new Set(gp.stars.map((s) => s.starId)) } : null;
            }).filter(Boolean);
            const nhiHopBranch = rel.nhiHop;
            const nhiP = byBranch.get(nhiHopBranch);
            return {
                tptcFunctionIds: tptcFns,
                tptcStarSet,
                opposite: oppP ? {
                    functionId: oppP.functionId,
                    branchId: oppP.branchId,
                    majorStarIds: oppP.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
                } : null,
                flanks,
                nhiHop: nhiP ? {
                    functionId: nhiP.functionId,
                    branchId: nhiP.branchId,
                    majorStarIds: nhiP.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
                } : null,
            };
        },
    };

    // F6: Populate real Layer 2 (Trung Chau Than/palace states) and Layer 3 (Lai Nhan + Phi Hoa + disputed stems)
    // so R-AX01-02 and R-AX02-02 emit complete Wave 25 structural additions instead of nulls.
    const palaceStatesL2 = {};
    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        const fnId = PALACE_FUNCTION_ORDER[i];
        const lucState = evaluateTrungChauFormationState(chart, fnId, { variant: 'LUC_BAN_TRIEU' });
        const vuongState = evaluateTrungChauFormationState(chart, fnId, { variant: 'VUONG_DINH_CHI' });
        palaceStatesL2[fnId] = {
            functionId: fnId,
            systemId: lucState.systemId ?? vuongState.systemId ?? null,
            lucBanTrieuState: lucState.state ?? null,
            vuongDinhChiState: vuongState.state ?? null,
        };
    }
    const canIndex = chart?.lunar?.canIndex;
    const laiNhanEval = Number.isInteger(canIndex) ? identifyLaiNhanCung(canIndex, chart) : { ok: false };
    const phiHoaEval = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: false,
    });
    const birthYearStemName = laiNhanEval?.birthYearStemName ?? chart?.lunar?.canName ?? chart?.lunar?.can ?? null;
    const layer3Partial = {
        laiNhanCung: laiNhanEval?.ok
            ? {
                ok: true,
                laiNhanFunctionId: laiNhanEval.laiNhanFunctionId ?? null,
                laiNhanClassification: laiNhanEval.laiNhanClassification ?? null,
            }
            : { ok: false },
        cucBoundary: laiNhanEval?.ok ? { cucPolarity: laiNhanEval.cucPolarity ?? null } : null,
        phiHoaGraph: {
            ok: Boolean(phiHoaEval?.ok),
            edges: Array.isArray(phiHoaEval?.edges)
                ? phiHoaEval.edges.map((e) => ({
                    sourceFunction: e.sourceFunction ?? null,
                    targetFunction: e.targetFunction ?? null,
                    hoaType: typeof e.hoaSlot === 'string'
                        ? e.hoaSlot.toUpperCase()
                        : (typeof e.hoaType === 'string' && !e.hoaType.startsWith('HOA_') ? `HOA_${e.hoaType}` : (e.hoaType ?? null)),
                }))
                : [],
        },
        birthYearStem: {
            stemName: birthYearStemName,
            isDisputedStem: typeof birthYearStemName === 'string' && DISPUTED_TU_HOA_STEMS.includes(birthYearStemName),
        },
    };

    const evalCtxForPartial = {
        chart,
        chartIdx: {
            ...chartIdxMini,
            menh: chartIdxMini.byFunction.get('menh'),
            than: thanPalace ? chartIdxMini.byFunction.get(thanPalace.functionId) : null,
        },
        effectiveBirthInput: birthInput,
        layer2: { palaceStates: palaceStatesL2 },
        layer3: layer3Partial,
    };

    const rules = Array.isArray(baseAxes.rules) ? baseAxes.rules : [];
    for (let i = 0; i < rules.length; i += 1) {
        const r = rules[i];
        const contract = Object.hasOwn(RULE_CONTRACT_BY_ID, r.ruleId) ? RULE_CONTRACT_BY_ID[r.ruleId] : null;
        const partialEval = r.implementationStatus === 'PARTIAL'
            ? evaluateWave25PartialRuleStructuralPortion(r.ruleId, evalCtxForPartial, r)
            : null;
        const built = buildD4ClaimForRule(
            r,
            contract,
            partialEval,
            chartRevision,
            sourceRevision,
            calendarUncertain,
            hourUnknown
        );
        allD4Claims.push(built.d4Claim);

        const claimRecord = {
            claimId: built.d4Claim.claimId,
            levelId: 'L7_PAIRED_PALACE_AXES',
            axisId: r.axisId,
            ruleId: r.ruleId,
            implementationStatus: r.implementationStatus,
            epistemicState: r.epistemicState,
            schoolScope: contract?.schoolScope ?? 'UNSPECIFIED',
            state: built.d4Claim.state,
            conclusionCategory: r.conclusionCategory,
            evidenceRefs: built.d4Claim.evidenceRefs,
            d4Claim: built.d4Claim,
            attributionFieldsVerified: built.attributionFieldsVerified,
            digestBindingBound: built.digestBindingCheck.bound,
            textPrerequisites: built.textPrerequisites,
            discrepancyResolution1001: built.discrepancyResolution1001,
            countervailingEvidence: contract?.countervailingEvidence ?? null,
            schoolPositions: Array.isArray(r.schoolPositions) ? r.schoolPositions : [],
            abstentionTriggered: r.abstentionTriggered === true || built.d4Claim.state !== 'EVIDENCED',
        };
        conflictInputClaims.push(claimRecord);

        if (UPGRADED_PARTIAL_SET.has(r.ruleId)) {
            upgradedPartialClaims[r.ruleId] = {
                ruleId: r.ruleId,
                axisId: r.axisId,
                implementationStatus: 'PARTIAL',
                upgradedToD4ClaimRef: true,
                claimId: built.d4Claim.claimId,
                claimDigest: built.d4Claim.claimDigest,
                d4State: built.d4Claim.state,
                attributionFieldsCount: ATTRIBUTION_FIELDS.length,
                attributionFieldsVerified: built.attributionFieldsVerified,
                digestBindingBound: built.digestBindingCheck.bound,
                d4Claim: built.d4Claim,
                partialStructuralPortion: built.partialStructuralPortion,
                remainingGates: PARTIAL_AND_BLOCKED_REMAINING_GATES[r.ruleId] ?? null,
                discrepancyResolution1001: built.discrepancyResolution1001,
                eligibleForText: false,
                publication: 'WITHHELD',
            };
        } else if (BLOCKED_RULE_SET.has(r.ruleId)) {
            blockedGateAbstentions[r.ruleId] = {
                ruleId: r.ruleId,
                axisId: r.axisId,
                implementationStatus: 'BLOCKED_BY_GATE',
                abstainingHonestly: true,
                epistemicState: r.epistemicState,
                conclusionCategory: r.conclusionCategory,
                d4State: built.d4Claim.state,
                claimId: built.d4Claim.claimId,
                claimDigest: built.d4Claim.claimDigest,
                remainingGates: PARTIAL_AND_BLOCKED_REMAINING_GATES[r.ruleId] ?? null,
                discrepancyResolution1001: built.discrepancyResolution1001,
                eligibleForText: false,
                publication: 'WITHHELD',
            };
        } else {
            implementedInvariantClaims[r.ruleId] = {
                ruleId: r.ruleId,
                axisId: r.axisId,
                implementationStatus: 'IMPLEMENTED',
                epistemicState: r.epistemicState,
                d4State: built.d4Claim.state,
                claimId: built.d4Claim.claimId,
                claimDigest: built.d4Claim.claimDigest,
                attributionFieldsVerified: built.attributionFieldsVerified,
                eligibleForText: false,
                publication: 'WITHHELD',
            };
        }
    }

    // Record cross-school disputes explicitly in D4-R2 format
    d4Disputes.push(
        {
            disputeId: 'DISP-AX01-02-AGE30-VS-DIABAN-VS-LAINHAN',
            claimIds: ['claim:L7:SYNTH-AX-01:R-AX01-01', 'claim:L7:SYNTH-AX-01:R-AX01-02'],
        },
        {
            disputeId: 'DISP-AX02-02-QUANSHU-TPTC-VS-NHIHOP-VS-PHITINH',
            claimIds: ['claim:L7:SYNTH-AX-02:R-AX02-01', 'claim:L7:SYNTH-AX-02:R-AX02-02'],
        }
    );

    const pairedAxesEvidence = {};
    for (let i = 0; i < CONTROLLED_SYNTHESIS_PAIRED_AXES.length; i += 1) {
        const ax = CONTROLLED_SYNTHESIS_PAIRED_AXES[i];
        const palaceIds = ax.includesThanPalace
            ? [...new Set([...ax.fixedPalaceIds, thanPalace?.functionId].filter(Boolean))]
            : [...ax.fixedPalaceIds];
        const palacesEvidence = {};
        for (let j = 0; j < palaceIds.length; j += 1) {
            const fnId = palaceIds[j];
            const p = palaceByFn.get(fnId);
            palacesEvidence[fnId] = {
                functionId: fnId,
                branchId: p?.branchId ?? null,
                branchName: p?.branchName ?? null,
                isMenh: Boolean(p?.isMenh),
                isThan: Boolean(p?.isThan),
                isVcd: !p?.stars.some((s) => s.category === 'chinh_tinh'),
                majorStarIds: (p?.stars ?? []).filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
                supportingStarIds: (p?.stars ?? []).filter((s) => s.category === 'phu_tinh').map((s) => s.starId).sort(),
                tuHoaStarIds: (p?.stars ?? []).filter((s) => s.category === 'tu_hoa').map((s) => s.starId).sort(),
                isTuan: Boolean(p?.isTuan),
                isTriet: Boolean(p?.isTriet),
            };
        }
        const contractAxis = CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.find((c) => c.legacyPairedAxisId === ax.axisId);
        pairedAxesEvidence[ax.axisId] = {
            axisId: ax.axisId,
            contractAxisId: contractAxis?.axisId ?? null,
            labelVi: ax.labelVi,
            palaceIdsInAxis: palaceIds,
            bothPalacesPreservedSeparately: true,
            flattenedIntoNumericScore: false,
            palacesEvidence,
            ruleIds: contractAxis ? [...contractAxis.ruleIds] : [],
        };
    }

    // Axis 7: Tat Ach structural scope (kept explicit alongside the 6 paired axes)
    const tatAchP = palaceByFn.get('tat_ach');
    const menhP = palaceByFn.get('menh');
    pairedAxesEvidence.tat_ach = {
        axisId: 'tat_ach',
        contractAxisId: 'SYNTH-AX-07',
        labelVi: 'Tật Ách (Mệnh–Tật kiểm tra có phạm vi, không chẩn đoán y khoa)',
        palaceIdsInAxis: ['menh', 'tat_ach'],
        bothPalacesPreservedSeparately: true,
        flattenedIntoNumericScore: false,
        presentationOrderMetadataOnly: ['menh', 'tat_ach'],
        palacesEvidence: {
            menh: {
                functionId: 'menh',
                branchId: menhP?.branchId ?? null,
                majorStarIds: (menhP?.stars ?? []).filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
                isVcd: !menhP?.stars.some((s) => s.category === 'chinh_tinh'),
            },
            tat_ach: {
                functionId: 'tat_ach',
                branchId: tatAchP?.branchId ?? null,
                majorStarIds: (tatAchP?.stars ?? []).filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
                isVcd: !tatAchP?.stars.some((s) => s.category === 'chinh_tinh'),
            },
        },
        ruleIds: ['R-AX07-01', 'R-AX07-02', 'R-AX07-03'],
    };

    const conflictPropagation = propagateSynthesisConflictsAndAbstentions(conflictInputClaims, {
        authority: authInfo.genuine ? rawAuthority : null,
        relations: d4Relations,
        disputes: d4Disputes,
        presentationOrder: {
            sourceRef: 'J2:664 (Mệnh-before-Tật Ách bounded inspection metadata only)',
            order: ['claim:L7:SYNTH-AX-07:R-AX07-01'],
        },
        calendarBoundaryUncertain: calendarUncertain,
        hourUnknown,
    });

    const d4Raw = d4Synthesize({
        scope: 'CHART',
        claims: allD4Claims,
        relations: d4Relations,
        disputes: d4Disputes,
        authority: authInfo.genuine ? rawAuthority : null,
    });
    const d4Envelope = projectD4SynthesizeSafe(d4Raw);

    const payload = {
        schema: SIX_PAIRED_AXES_V26_SCHEMA,
        ok: true,
        outcome: 'EVALUATED_INERT_WITHHELD',
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        chartRevision,
        sourceRevision,
        calendarCertainty,
        authorityStatus: {
            mode: authInfo.mode,
            genuineCapabilitySupplied: authInfo.genuine,
            d4AActiveInV2: authInfo.d4AActiveInV2,
            d4Holds: d4Envelope.holds,
            d4Method: d4Envelope.method,
        },
        counts: {
            pairedAxesCount: 6,
            totalAxesWithTatAchCount: 7,
            totalRulesCount: 18,
            implementedRulesCount: Object.keys(implementedInvariantClaims).length,
            upgradedPartialRulesCount: Object.keys(upgradedPartialClaims).length,
            blockedGateAbstentionRulesCount: Object.keys(blockedGateAbstentions).length,
            discrepancies1001ResolvedCount: Object.keys(WAVE24_1001_DISCREPANCY_RESOLUTIONS).length,
            d4ClaimsTotal: allD4Claims.length,
        },
        pairedAxesEvidence,
        implementedInvariantClaims,
        upgradedPartialClaims,
        blockedGateAbstentions,
        discrepancyResolutions1001: WAVE24_1001_DISCREPANCY_RESOLUTIONS,
        conflictAndAbstentionPropagation: conflictPropagation,
        d4SynthesisEnvelope: d4Envelope,
    };

    return deepFreeze({
        ...payload,
        axesV26DigestSha256: sha256Canonical(payload),
    });
}

// ---- Phase G1: 10-Level Multi-Level Controlled Synthesis Engine ----

function buildFailClosedTenLevel(reasonCode, extra = {}) {
    return deepFreeze({
        schema: MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
        ok: false,
        outcome: 'BLOCKED',
        reasonCode,
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        ...extra,
    });
}

function classifyV3UnitRuleBasis(starId, unitId, servedUnder, palaceId = null) {
    if (MAJOR_STAR_SET.has(starId)) {
        return classifyMajorContextualRuleBasis({
            unitId,
            servedUnder,
            starId,
            palaceId,
            explicitBasisLabel: 'classical_rule',
        });
    }
    if (
        LEVELC_UNIT_SET.has(unitId)
        || (Array.isArray(servedUnder) && servedUnder.includes('MDC-LEVELC/1#OD-SUP-DERIVED-01'))
    ) {
        return 'derived_rule';
    }
    return 'explicit_rule';
}

function evaluateLevel1IndividualStars(chart, birthInput, v3Runtime, calendarCertainty, includeV3SelectionEvaluation) {
    const majorGeneralReleased = defaultStarRelease.releasedStarIds();
    const supportingGeneralReleased = defaultSupportingStarRelease.releasedStarIds();
    const authorizedSelections = typeof v3Runtime?.authorizedSelections === 'function'
        ? v3Runtime.authorizedSelections()
        : [];
    const authSelSet = new Set(authorizedSelections.map((s) => `${s.starId}|${s.palaceId}`));
    const releasedV3Count = typeof v3Runtime?.releasedCount === 'function' ? v3Runtime.releasedCount() : 0;

    const perPalace = {};
    const claimIds = [];
    const basisCounts = { classical_rule: 0, explicit_rule: 0, derived_rule: 0, general_only_no_contextual_v3: 0 };
    const servedUnitIds = [];
    const undeterminedUnitIds = [];

    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const starRecords = [];
        for (let j = 0; j < p.stars.length; j += 1) {
            const s = p.stars[j];
            const isMajor = s.category === 'chinh_tinh';
            const generalEntry = isMajor
                ? defaultStarRelease.entry(s.starId)
                : defaultSupportingStarRelease.entry(s.starId);
            const hasGeneralReleased = generalEntry?.publication?.state === 'released';
            const cellKey = `${s.starId}|${p.functionId}`;
            const hasAuthorizedV3Cell = authSelSet.has(cellKey);

            let servedUnits = [];
            let undeterminedUnits = [];
            let v3Availability = hasAuthorizedV3Cell ? 'AUTHORIZED_NOT_EXECUTED' : 'NO_AUTHORIZED_RECORD';
            let ruleBasis = isMajor
                ? (isDerivedMajorCell(s.starId, p.functionId) ? 'derived_rule' : 'classical_rule')
                : (hasAuthorizedV3Cell
                    ? (LEVELC_DERIVED_ONLY_CELL_SET.has(cellKey) && !EXPLICIT_CONTEXTUAL_CELL_SET.has(cellKey)
                        ? 'derived_rule'
                        : 'explicit_rule')
                    : 'general_only_no_contextual_v3');

            if (includeV3SelectionEvaluation && hasAuthorizedV3Cell && birthInput && calendarCertainty === 'COMPUTED' && typeof v3Runtime?.interpretIdentified === 'function') {
                const res = v3Runtime.interpretIdentified(birthInput, { starId: s.starId, palaceId: p.functionId });
                v3Availability = res.response?.availability ?? 'not_evaluable';
                servedUnits = (res.served ?? []).map((idObj) => {
                    const basis = classifyV3UnitRuleBasis(s.starId, idObj.unitId, idObj.servedUnder, p.functionId);
                    servedUnitIds.push(idObj.unitId);
                    return {
                        unitId: idObj.unitId,
                        candidateId: idObj.candidateId,
                        contentDigest: idObj.contentDigest,
                        ruleBasis: basis,
                        servedUnder: idObj.servedUnder ?? null,
                    };
                });
                undeterminedUnits = (res.undetermined ?? []).map((u) => {
                    undeterminedUnitIds.push(u.unitId);
                    return { unitId: u.unitId, candidateId: u.candidateId };
                });
                if (servedUnits.length > 0) {
                    ruleBasis = servedUnits[0].ruleBasis;
                }
            }

            if (Object.hasOwn(basisCounts, ruleBasis)) {
                basisCounts[ruleBasis] += 1;
            }
            const claimId = `claim:L1:${p.functionId}:${s.starId}`;
            claimIds.push(claimId);
            starRecords.push({
                claimId,
                starId: s.starId,
                category: s.category,
                palaceId: p.functionId,
                hosted: true,
                generalKnowledgeReleased: hasGeneralReleased,
                hasAuthorizedV3ContextualCell: hasAuthorizedV3Cell,
                v3Availability,
                ruleBasis,
                servedUnits,
                undeterminedUnits,
            });
        }
        perPalace[p.functionId] = {
            functionId: p.functionId,
            branchId: p.branchId,
            starCount: starRecords.length,
            stars: starRecords,
        };
    }

    return {
        levelId: 'L1_INDIVIDUAL_STAR',
        releasedSynthesisReadOnlyContract: {
            schema: RELEASED_SYNTHESIS_SCHEMA,
            publication: RELEASED_SYNTHESIS_PUBLICATION,
            gapTextVi: GAP_TEXT_VI,
        },
        liveRuntimeCounts: {
            releasedGeneralMajorCount: majorGeneralReleased.length,
            releasedGeneralSupportingCount: supportingGeneralReleased.length,
            releasedV3UnitCount: releasedV3Count,
            authorizedV3CellCount: authorizedSelections.length,
            v3SelectionEvaluationExecuted: Boolean(includeV3SelectionEvaluation && birthInput && calendarCertainty === 'COMPUTED'),
            servedContextualUnitCount: servedUnitIds.length,
            undeterminedContextualUnitCount: undeterminedUnitIds.length,
        },
        ruleBasisCounts: basisCounts,
        servedUnitIds: [...new Set(servedUnitIds)].sort(),
        undeterminedUnitIds: [...new Set(undeterminedUnitIds)].sort(),
        claimIds,
        perPalace,
    };
}

function evaluateLevel2SamePalaceStarGroups(chart) {
    const perPalace = {};
    const claimIds = [];
    let dualHostPalacesCount = 0;
    let vcdPalacesCount = 0;

    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const majorStars = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
        const starSet = new Set(p.stars.map((s) => s.starId));
        if (majorStars.length === 2) dualHostPalacesCount += 1;
        if (majorStars.length === 0) vcdPalacesCount += 1;

        const coLocatedPairs = [];
        for (let j = 0; j < SUPPORTING_PAIR_DEFINITIONS.length; j += 1) {
            const def = SUPPORTING_PAIR_DEFINITIONS[j];
            if (def.stars.every((st) => starSet.has(st))) {
                coLocatedPairs.push({
                    pairId: def.pairId,
                    classKind: def.classKind,
                    stars: [...def.stars],
                });
            }
        }
        const claimId = `claim:L2:${p.functionId}:group`;
        claimIds.push(claimId);
        perPalace[p.functionId] = {
            claimId,
            functionId: p.functionId,
            branchId: p.branchId,
            majorHostConfiguration: majorStars.length === 0 ? 'VCD_EMPTY' : (majorStars.length === 1 ? 'SINGLE_HOST' : 'DUAL_HOST'),
            majorStarIds: majorStars,
            coLocatedSupportingPairs: coLocatedPairs,
            tuanTrietMarkers: { isTuan: Boolean(p.isTuan), isTriet: Boolean(p.isTriet) },
            concatenatedSingleStarProse: false,
        };
    }

    return {
        levelId: 'L2_SAME_PALACE_STAR_GROUP',
        dualHostPalacesCount,
        vcdPalacesCount,
        concatenatedSingleStarProse: false,
        claimIds,
        perPalace,
    };
}

function evaluateLevel3MajorHostAndVcd(chart, authInfo = null) {
    const d5Bijection = evaluateD5All12PalacesBijectionAudit(chart);
    const tuTucD5 = evaluateD5SharedPredicate(chart, 'tu_tuc');
    const menhD5 = evaluateD5SharedPredicate(chart, 'menh');
    const claimIds = [];
    const perPalace = {};
    const d5AuthorityState = authInfo?.d51aActiveInV2
        ? 'D5_1A_ACTIVE_S2_NOT_ADOPTED'
        : 'D5_NOT_ADOPTED';

    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const majorStars = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
        const isVcd = majorStars.length === 0;
        const claimId = `claim:L3:${p.functionId}:host_boundary`;
        claimIds.push(claimId);
        perPalace[p.functionId] = {
            claimId,
            functionId: p.functionId,
            branchId: p.branchId,
            hostRole: isVcd ? 'VCD_NO_PHYSICAL_MAJOR_HOST' : (majorStars.length === 2 ? 'DUAL_HOST_PAIR' : 'SOLE_MAJOR_HOST'),
            physicalMajorStarIds: majorStars,
            borrowedStarsMutateOccupancy: false,
            occupiesNeverEqualsGoverns: true,
            d5Status: isVcd ? 'UNRESOLVED_D5' : 'NOT_APPLICABLE_OCCUPIED',
        };
    }

    return {
        levelId: 'L3_MAJOR_STAR_HOST_RELATIONSHIP',
        engineSchema: D5_SHARED_PREDICATE_SCHEMA,
        d5AuthorityState,
        borrowedStarsMutateOccupancy: false,
        allPalacesRLiteralOccupied: d5Bijection.auxiliaryBijectionAudit?.allPalacesRLiteralOccupied === true,
        minAuxAnyPalace: d5Bijection.auxiliaryBijectionAudit?.minAuxAnyPalace ?? null,
        vcdPalaceCount: d5Bijection.totalVcdPalaceCount ?? 0,
        menhD5Summary: {
            isVcd: Boolean(menhD5.isVcd),
            d5AuthorityState: menhD5.d5AuthorityState,
            borrowedStarsMutateOccupancy: menhD5.borrowedStarsMutateOccupancy,
        },
        tuTucD5Summary: {
            isVcd: Boolean(tuTucD5.isVcd),
            d5S1TriggerOutcome: d5Bijection.tuTucD5S1Trigger?.trigger ?? null,
            d5AuthorityState: tuTucD5.d5AuthorityState,
            borrowedStarsMutateOccupancy: tuTucD5.borrowedStarsMutateOccupancy,
        },
        claimIds,
        perPalace,
    };
}

function evaluateLevel4TinhHe(chart) {
    const sixtyEval = evaluateAll12PalacesSixtySemantics(chart);
    const coverageSummary = summarizeTinhHeCoverageMatrix();
    const orthogonalRecon = reconcile60TinhHeVs63Formations();
    const applicabilityByPalace = {};
    const claimIds = [];

    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        const fnId = PALACE_FUNCTION_ORDER[i];
        const app = evaluatePalaceSpecificTinhHeApplicability(chart, fnId);
        const claimId = `claim:L4:${fnId}:tinh_he`;
        claimIds.push(claimId);
        applicabilityByPalace[fnId] = {
            claimId,
            palaceId: fnId,
            systemId: app.systemId ?? null,
            applicabilityTier: app.applicabilityTier ?? null,
            hasPalaceSpecificVariant: Boolean(app.hasPalaceSpecificVariant),
            releaseReady: false,
            publiclyServed: false,
        };
    }

    return {
        levelId: 'L4_TINH_HE',
        engineSchemas: [SIXTY_SYSTEMS_SEMANTICS_SCHEMA, PALACE_APPLICABILITY_SCHEMA],
        ok: Boolean(sixtyEval.ok),
        orbitId: sixtyEval.orbitId ?? null,
        antiConcatenationVerified: Array.isArray(sixtyEval.palaces) && sixtyEval.palaces.length === 12
            && sixtyEval.palaces.every((p) => p.isVoChinhDieu || Boolean(p.relationalAxis)),
        blind60x12MultiplicationPrevented: coverageSummary.blind60x12MultiplicationPrevented === true,
        coverageMetrics5: coverageSummary.fiveSeparateMetrics ?? null,
        orthogonal60Vs63OverlapCount: orthogonalRecon.sharedIdentifierOverlapCount ?? 0,
        claimIds,
        applicabilityByPalace,
    };
}

function evaluateLevel5TamPhuongTuChinh(chart) {
    const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const perPalace = {};
    const claimIds = [];

    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const rel = branchIndexRelations(p.branchId);
        const opp = byBranch.get(rel.xungChieu);
        const tamHopFns = rel.tamHop.map((b) => byBranch.get(b)?.functionId).filter(Boolean);
        const giapFns = rel.giap.map((b) => byBranch.get(b)?.functionId).filter(Boolean);
        const claimId = `claim:L5:${p.functionId}:tptc_geometry`;
        claimIds.push(claimId);
        perPalace[p.functionId] = {
            claimId,
            functionId: p.functionId,
            branchId: p.branchId,
            hostMajorStarIds: p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
            oppositeFunctionId: opp?.functionId ?? null,
            oppositeMajorStarIds: (opp?.stars ?? []).filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort(),
            tamHopFunctionIds: tamHopFns,
            giapFunctionIds: giapFns,
            governsNeverEqualsOccupies: true,
            tptcConvertedToCoLocation: false,
        };
    }

    return {
        levelId: 'L5_TAM_PHUONG_TU_CHINH',
        governsNeverEqualsOccupies: true,
        tptcConvertedToCoLocation: false,
        claimIds,
        perPalace,
    };
}

function evaluateLevel6FormationLifecycle(chart) {
    const catalog63 = reconcile63FormationCatalogLifecycle();
    const declarativeEval = evaluateAllDeclarativeLifecycles(chart);
    const results = Array.isArray(declarativeEval.results) ? declarativeEval.results : [];
    const claimIds = [];
    const evaluatedFormations = [];
    const stateCounts = {};

    for (let i = 0; i < results.length; i += 1) {
        const r = results[i];
        const fid = r.formationId ?? r.specId ?? `formation_${i}`;
        const st = r.primaryLifecycleState ?? r.lifecycle?.primaryLifecycleState ?? 'UNKNOWN';
        stateCounts[st] = (stateCounts[st] ?? 0) + 1;
        const claimId = `claim:L6:${fid}`;
        claimIds.push(claimId);
        evaluatedFormations.push({
            claimId,
            formationId: fid,
            specId: r.specId ?? null,
            primaryLifecycleState: st,
            polarityNetted: false,
            publication: 'WITHHELD',
            interpretationAllowed: false,
        });
    }

    return {
        levelId: 'L6_FORMATION_LIFECYCLE',
        engineSchemas: [CANONICAL_LIFECYCLE_SCHEMA, DECLARATIVE_PHASE_CATALOG_SCHEMA],
        catalog63Summary: {
            totalCatalogEntries: catalog63.totalCatalogEntries ?? 63,
            releasedCount: catalog63.liveReleasedP3FormationsCount ?? catalog63.countsByClassification?.RELEASED ?? 0,
            reconciliationDigestSha256: catalog63.reconciliationDigestSha256 ?? null,
        },
        declarativeSpecCount: evaluatedFormations.length,
        stateCounts,
        evaluatedFormations,
        claimIds,
    };
}

function evaluateLevel8TuHoaPhiTinhLaiNhan(chart, includeFullPhiTinhEdges) {
    const tuHoaSem = evaluateChartTuHoaSemantics(chart);
    const matrix400 = reconcileCrossSchool400Matrix();
    const visualGraph = buildVisualizablePhiTinhGraph(chart);
    const patterns = evaluateCompletePhiTinhPatterns(chart);
    const laiNhan3 = compareLaiNhanAcrossThreeSchools(chart);

    const claimIds = [
        'claim:L8:tu_hoa_natal_semantics',
        'claim:L8:phi_tinh_visual_graph',
        'claim:L8:phi_tinh_patterns',
        'claim:L8:lai_nhan_three_schools',
    ];

    return {
        levelId: 'L8_TU_HOA_PHI_TINH_LAI_NHAN',
        engineSchemas: [
            TU_HOA_SEMANTIC_CATALOG_SCHEMA,
            PHI_TINH_VISUAL_GRAPH_SCHEMA,
            LAI_NHAN_THREE_SCHOOL_SCHEMA,
        ],
        tuHoaNatal: {
            ok: Boolean(tuHoaSem.ok),
            natalOnlyEnforced: true,
            yearStem: tuHoaSem.birthYearStemName ?? null,
            crossSchool400Attested: matrix400.matrixCounts?.attestedCells ?? 381,
            crossSchool400Unresolved: matrix400.matrixCounts?.unresolvedOrGatedCells ?? 19,
            rejectedFolkSwapsCount: matrix400.rejectedFolkSwaps?.totalCount ?? 9,
        },
        phiTinhVisualGraph: {
            ok: Boolean(visualGraph.ok),
            nodeCount: visualGraph.nodes?.length ?? 0,
            edgeCount: visualGraph.edges?.length ?? 0,
            semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
            ...(includeFullPhiTinhEdges ? { nodes: visualGraph.nodes, edges: visualGraph.edges } : {}),
        },
        phiTinhPatterns: {
            ok: Boolean(patterns.ok),
            locChuyenKyCount: patterns.patterns?.locChuyenKy?.chains?.length ?? patterns.patterns?.locChuyenKy?.count ?? 0,
            phapTuongCount: patterns.patterns?.phapTuong?.mirrors?.length ?? patterns.patterns?.phapTuong?.count ?? 0,
            xuyenLienCount: patterns.patterns?.xuyenLien?.links?.length ?? patterns.patterns?.xuyenLien?.count ?? 0,
        },
        laiNhanThreeSchools: {
            ok: Boolean(laiNhan3.ok),
            namPhaiStatus: laiNhan3.schools?.nam_phai_toan_thu?.applicability ?? null,
            trungChauStatus: laiNhan3.schools?.trung_chau_three_plate?.applicability ?? null,
            bacPhaiStatus: laiNhan3.schools?.bac_phai_kham_thien?.applicability ?? null,
            winnerProfileId: null,
        },
        claimIds,
    };
}

function evaluateLevel9TemporalInteraction(chart, birthInput, viewDate, rawAuthority, authInfo, safeOpts) {
    if (!viewDate) {
        return {
            levelId: 'L9_TEMPORAL_INTERACTION',
            engineSchemas: [TEMPORAL_MULTIPLATE_SCHEMA, TEMPORAL_FORMATION_DYNAMICS_SCHEMA],
            status: 'NOT_REQUESTED_NO_VIEW_DATE',
            viewDateProvided: false,
            periodRelabelOfNatalUnits: 'FORBIDDEN',
            datedEventPredictionsAllowed: false,
            d7Ln1ActiveInV2: authInfo.d7Ln1ActiveInV2,
            claimIds: ['claim:L9:temporal_not_requested'],
        };
    }

    const overlayOpts = {};
    if (authInfo.genuine) overlayOpts.authority = rawAuthority;
    if (safeOpts.nominalAge !== undefined) overlayOpts.nominalAge = safeOpts.nominalAge;
    if (safeOpts.hourKnown !== undefined) overlayOpts.hourKnown = safeOpts.hourKnown;
    if (safeOpts.hourUncertain !== undefined) overlayOpts.hourUncertain = safeOpts.hourUncertain;
    if (safeOpts.birthHourBoundaryUncertain !== undefined) overlayOpts.birthHourBoundaryUncertain = safeOpts.birthHourBoundaryUncertain;
    if (safeOpts.useLateTyNextDay !== undefined) overlayOpts.useLateTyNextDay = safeOpts.useLateTyNextDay;
    if (safeOpts.leapMonthMode !== undefined) overlayOpts.leapMonthMode = safeOpts.leapMonthMode;

    const target = birthInput ?? chart;
    const overlay = evaluateMultiPlateTemporalOverlay(target, viewDate, overlayOpts);
    const dynamics = evaluateTemporalFormationDynamics(target, viewDate, authInfo.genuine ? { authority: rawAuthority } : undefined);
    const uncertainty = birthInput ? evaluateHourAndCalendarUncertaintyDegradation(birthInput, viewDate) : null;

    return {
        levelId: 'L9_TEMPORAL_INTERACTION',
        engineSchemas: [TEMPORAL_MULTIPLATE_SCHEMA, TEMPORAL_FORMATION_DYNAMICS_SCHEMA],
        status: overlay.ok ? 'EVALUATED_INERT_WITHHELD' : 'DEGRADED_OR_BLOCKED',
        viewDateProvided: true,
        periodRelabelOfNatalUnits: 'FORBIDDEN',
        datedEventPredictionsAllowed: false,
        fourLayersSeparated: overlay.ok && overlay.layers
            ? Object.keys(overlay.layers).sort()
            : ['DAI_VAN', 'LUU_NIEN', 'NATAL', 'TIEU_VAN'],
        d7Ln1AuthorityAwareness: overlay.scope004D7Ln1Authority ?? {
            callerCapabilityActiveInV2: authInfo.d7Ln1ActiveInV2,
            luuThaiTuePointerAdoption: authInfo.d7Ln1ActiveInV2 ? 'OWNER_ADOPTED' : 'NOT_ADOPTED',
        },
        temporalOverlaySummary: {
            ok: Boolean(overlay.ok),
            outcome: overlay.outcome ?? null,
            reasonCode: overlay.reasonCode ?? null,
            daiVanBoundsStatus: overlay.layers?.DAI_VAN?.boundsStatus ?? null,
            luuThaiTueResolution: overlay.layers?.LUU_NIEN?.luuThaiTuePointer?.b3LayerResolution ?? null,
            dauQuanActive: false,
            nguyetHanActive: false,
            natalVsTemporalContradictionCount: Array.isArray(overlay.contradictions?.items) ? overlay.contradictions.items.length : 0,
        },
        temporalFormationDynamicsSummary: {
            ok: Boolean(dynamics.ok),
            outcome: dynamics.outcome ?? null,
            combo21Status: dynamics.combo21Dynamics?.effectiveResolution ?? null,
            autoPhaCachLabellingForbidden: dynamics.autoPhaCachLabellingForbidden !== false,
        },
        uncertaintyDegradationSummary: uncertainty ? {
            ok: Boolean(uncertainty.ok),
            canSelectSingleChart: uncertainty.canSelectSingleChart ?? null,
            degradedReasons: uncertainty.reasonCodes ?? [],
        } : null,
        claimIds: [
            'claim:L9:multiplate_overlay',
            'claim:L9:temporal_formation_dynamics',
            'claim:L9:hour_calendar_uncertainty',
        ],
    };
}

/**
 * Phase G1: 10-Level Multi-Level Controlled Synthesis Engine (`L1_INDIVIDUAL_STAR` .. `L10_WHOLE_CHART_SYNTHESIS`).
 * Purely private, INERT, WITHHELD, non-scoring, non-netting whole-chart claim-index orchestration.
 */
export function evaluateTenLevelControlledSynthesis(rawChartOrBirth, rawOptions = undefined) {
    if (arguments.length < 1 || arguments.length > 2) {
        return buildFailClosedTenLevel('INVALID_ARGUMENT_COUNT');
    }

    let safeOpts = {};
    let rawAuthority = null;
    let v3RuntimeOpt = undefined;
    if (rawOptions !== undefined) {
        if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
            return buildFailClosedTenLevel('INVALID_OPTIONS');
        }
        const optScan = scanAndCloneSafeInput(
            rawOptions,
            SCAN_LIMITS,
            {
                rejectSpoofKeys: true,
                allowedTopKeys: ALLOWED_TEN_LEVEL_OPTION_KEYS,
                skipCloneTopKeys: new Set(['authority', 'v3Runtime']),
            }
        );
        if (!optScan.ok) {
            return buildFailClosedTenLevel(optScan.reasonCode, { spoofKey: optScan.spoofKey ?? null });
        }
        safeOpts = optScan.value;
        rawAuthority = safeOpts.authority ?? null;
        v3RuntimeOpt = safeOpts.v3Runtime;
        const authHandleCheck = validateAuthorityHandle(rawAuthority);
        if (!authHandleCheck.ok) {
            return buildFailClosedTenLevel(authHandleCheck.reasonCode);
        }
        const v3HandleCheck = validateV3RuntimeHandle(v3RuntimeOpt);
        if (!v3HandleCheck.ok) {
            return buildFailClosedTenLevel(v3HandleCheck.reasonCode, { spoofKey: v3HandleCheck.spoofKey ?? null });
        }
    }

    const authInfo = inspectGenuineAuthority(rawAuthority);
    const resolved = resolveSafeChartAndBirth(rawChartOrBirth, safeOpts);
    if (!resolved.ok) {
        return buildFailClosedTenLevel(resolved.reasonCode, {
            calendarCertainty: resolved.calendarCertainty ?? null,
            spoofKey: resolved.spoofKey ?? null,
        });
    }

    const { chart, birthInput, calendarCertainty, cucNumber, chartRevision } = resolved;
    const effectiveV3Runtime = v3RuntimeOpt ?? defaultV3Release;
    const includeV3SelectionEvaluation = safeOpts.includeV3SelectionEvaluation === true;
    const includeFullPhiTinhEdges = safeOpts.includeFullPhiTinhEdges === true;

    const l1 = evaluateLevel1IndividualStars(chart, birthInput, effectiveV3Runtime, calendarCertainty, includeV3SelectionEvaluation);
    const l2 = evaluateLevel2SamePalaceStarGroups(chart);
    const l3 = evaluateLevel3MajorHostAndVcd(chart, authInfo);
    const l4 = evaluateLevel4TinhHe(chart);
    const l5 = evaluateLevel5TamPhuongTuChinh(chart);
    const l6 = evaluateLevel6FormationLifecycle(chart);
    const l7 = evaluateSixPairedAxesV26(chart, {
        authority: authInfo.genuine ? rawAuthority : null,
        v3Runtime: effectiveV3Runtime,
        calendarCertainty,
        hourKnown: safeOpts.hourKnown !== false,
        birthInput: birthInput ?? undefined,
    });
    if (!l7.ok) {
        return buildFailClosedTenLevel(l7.reasonCode ?? 'L7_PAIRED_AXES_FAILED', { calendarCertainty });
    }
    const l8 = evaluateLevel8TuHoaPhiTinhLaiNhan(chart, includeFullPhiTinhEdges);
    const l9 = evaluateLevel9TemporalInteraction(chart, birthInput, safeOpts.viewDate ?? null, rawAuthority, authInfo, safeOpts);

    // L10: Whole-Chart Controlled Synthesis — non-scoring, non-netting claim index referencing L1..L9 claimIds
    const supportingClaimIdsByLevel = {
        L1_INDIVIDUAL_STAR: l1.claimIds,
        L2_SAME_PALACE_STAR_GROUP: l2.claimIds,
        L3_MAJOR_STAR_HOST_RELATIONSHIP: l3.claimIds,
        L4_TINH_HE: l4.claimIds,
        L5_TAM_PHUONG_TU_CHINH: l5.claimIds,
        L6_FORMATION_LIFECYCLE: l6.claimIds,
        L7_PAIRED_PALACE_AXES: Object.values(l7.implementedInvariantClaims).map((x) => x.claimId)
            .concat(Object.values(l7.upgradedPartialClaims).map((x) => x.claimId))
            .concat(Object.values(l7.blockedGateAbstentions).map((x) => x.claimId))
            .sort(),
        L8_TU_HOA_PHI_TINH_LAI_NHAN: l8.claimIds,
        L9_TEMPORAL_INTERACTION: l9.claimIds,
    };

    const allReferencedClaimIds = Object.values(supportingClaimIdsByLevel).flat();
    const dedupInputs = allReferencedClaimIds.map((cid) => ({
        source: MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
        star: cid.split(':')[2] ?? 'chart',
        condition: cid,
        anchor: cid.split(':')[1] ?? 'L10',
        profile: safeOpts.schoolProfileId ?? 'CROSS_SCHOOL_NON_MERGED',
        period: cid.startsWith('claim:L9:') ? 'TEMPORAL_GATED' : 'NATAL',
    }));
    const canonicalDedup = deduplicateSynthesisClaims(dedupInputs);
    const l10ClaimIdentity = buildCanonicalSynthesisClaimIdentity({
        source: MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
        star: 'whole_chart',
        condition: `L10_INDEX:${chartRevision}`,
        anchor: 'chart@WHOLE',
        profile: safeOpts.schoolProfileId ?? 'CROSS_SCHOOL_NON_MERGED',
        period: safeOpts.viewDate ? 'NATAL_PLUS_TEMPORAL_SEPARATED' : 'NATAL',
    });

    const l10 = {
        levelId: 'L10_WHOLE_CHART_SYNTHESIS',
        wholeChartClaimId: `claim:L10:whole_chart:${l10ClaimIdentity.claimIdentitySha256.slice(0, 16)}`,
        wholeChartClaimIdentitySha256: l10ClaimIdentity.claimIdentitySha256,
        d4Method: 'NONE',
        d4AuthorityHolds: l7.d4SynthesisEnvelope?.holds ?? ['D4_NOT_ADOPTED'],
        d4AActiveInV2: authInfo.d4AActiveInV2,
        scoring: 'NONE',
        netting: false,
        winner: null,
        winnerProfileId: null,
        publication: 'WITHHELD',
        eligibleForText: false,
        totalReferencedClaimsAcrossL1ToL9: allReferencedClaimIds.length,
        deduplicatedClaimCount: canonicalDedup.uniqueClaimCount,
        supportingClaimIdsByLevel,
        conflictAndAbstentionSummary: l7.conflictAndAbstentionPropagation?.summary ?? null,
    };

    const levels = {
        L1_INDIVIDUAL_STAR: l1,
        L2_SAME_PALACE_STAR_GROUP: l2,
        L3_MAJOR_STAR_HOST_RELATIONSHIP: l3,
        L4_TINH_HE: l4,
        L5_TAM_PHUONG_TU_CHINH: l5,
        L6_FORMATION_LIFECYCLE: l6,
        L7_PAIRED_PALACE_AXES: l7,
        L8_TU_HOA_PHI_TINH_LAI_NHAN: l8,
        L9_TEMPORAL_INTERACTION: l9,
        L10_WHOLE_CHART_SYNTHESIS: l10,
    };

    const payload = {
        schema: MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
        ok: true,
        outcome: 'EVALUATED_INERT_WITHHELD',
        ...MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
        chartRevision,
        cucNumber,
        calendarCertainty,
        authorityStatus: {
            mode: authInfo.mode,
            genuineCapabilitySupplied: authInfo.genuine,
            activeKeyCount: authInfo.activeKeyCount ?? 0,
            d4AActiveInV2: authInfo.d4AActiveInV2,
            d2ActiveInV2: authInfo.d2ActiveInV2,
            d7Ln1ActiveInV2: authInfo.d7Ln1ActiveInV2,
            d3NatalL10ActiveInV2: authInfo.d3NatalL10ActiveInV2,
            d5ActiveInV2: authInfo.d5ActiveInV2,
            d51aActiveInV2: authInfo.d51aActiveInV2,
            d5S2BorrowingAdopted: authInfo.d5S2BorrowingAdopted,
            d5MenhStructActiveInV2: authInfo.d5MenhStructActiveInV2,
        },
        levelOrder: TEN_SYNTHESIS_LEVEL_IDS,
        levels,
    };

    return deepFreeze({
        ...payload,
        synthesisV26DigestSha256: sha256Canonical(payload),
    });
}
