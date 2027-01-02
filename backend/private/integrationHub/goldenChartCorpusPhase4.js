// Private, inert Phase 4 Golden-Chart & Adversarial Corpus (Anti 3 Workstream H).
// Exercises real ENGINE_CAST charts (convertB3 + calculateTuVi + normalizeChart / castLocalChart)
// plus explicit negative controls and hostile JS inputs across ALL 11 Workstream H dimensions covering
// Phase 4 modules without mutating the committed 106-entry goldenChartCorpus.js or Phase 2 corpus.
//
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; editorialRelease strictly WITHHELD;
// interpretationAllowed strictly false; scoring strictly NONE; netting strictly false; winner & winnerProfileId null;
// empiricalPredictionValidated strictly false; structuralCorrectnessEqualsEmpiricalValidation strictly false;
// definiteFutureEventPredictionsAllowed strictly false; zero forbidden evaluative keys.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { types, isDeepStrictEqual } from 'node:util';

import { b3LunarYearUncertainDates, convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import {
    DEEP_STAR_PALACE_INTERACTIONS_SCHEMA,
    PRIORITIZED_PALACES,
    SECONDARY_PALACES,
    evaluateDeepStarPalaceInteractions,
    evaluatePalaceDeepInteractions,
} from '../../src/interpretation/deepStarPalaceInteractions.js';
import {
    DERIVED_MAJOR_DECISION_KEY,
    DERIVED_MAJOR_UNIT_IDS,
    classifyMajorContextualRuleBasis,
    resolveMajorCellEffectiveBasis,
} from '../../src/interpretation/derivedMajorBasis.js';
import {
    buildControlledSevenThemesSynthesis,
    buildPhase4WholeChartIntelligence,
    buildReleasedChartSynthesis,
    buildReleasedSynthesis,
    classifyUnitRuleBasis,
} from '../../src/interpretation/releasedSynthesis.js';
import { inspectAuthority } from '../../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSharedVcdD51A } from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { getCachedPublishedDomainAuthority, loadPublishedDomainAuthority } from '../../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../../src/knowledge/semantics/domainContracts/simulation.js';
import { FORMATION_DEFINITIONS_V1, evaluateFormationBatch } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { FORMATION_DEFINITIONS_W1_PURE_7, evaluateW1Formation, loadW1FormationSources } from '../../src/knowledge/semantics/formationsV3/catalogW1.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { SHARED_DECLARATIVE_PHASE_SPECS, evaluateDynamicFormationLifecycle } from '../../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import {
    BUCKET_A_FORMATION_IDS,
    BUCKET_B_FORMATION_IDS,
    BUCKET_C_WAVE4_FORMATION_IDS,
    evaluateScope006FormationReadiness,
    evaluateScope006ReadinessBatch,
    evaluateWave4BucketCPrototype,
} from '../../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';
import {
    FORMATION_EXCLUSIONS_EXT_V2,
    FORMATION_EXCLUSIONS_V1,
    analyzeFormationSet,
} from '../../src/knowledge/semantics/formationsV3/structure.js';
import { castLocalChart } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    ORBIT_6_SELF_REFLECTED_IDS,
    SYS_55_UNIQUE_VACUUM_ID,
    UNVARIANTED_SECONDARY_PALACES,
    evaluateSharedTinhHe60Deep,
} from '../../src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import {
    evaluateSharedTuHoaPhiTinh,
    findDatedEventProblems,
} from '../../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { defaultSupportingStarRelease } from '../../src/knowledge/stars/supportingStarRelease.js';
import { tokenOf, unitIdOf } from '../../src/knowledge/v3Release/v3Content.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import {
    SHARED_TEMPORAL_DISPLAY_MAX_BYTES,
    buildSharedTemporalIntelligenceEnvelope,
    evaluateSharedTemporalDisplay,
} from '../../src/time/sharedTemporalDisplay.js';

import {
    computeCanonicalLifecycleState,
    reconcile63FormationCatalogLifecycle,
} from '../formationsV3Ext/canonicalLifecycleEngine.js';
import {
    DECLARATIVE_PHASE_CATALOG,
    evaluateAllDeclarativeLifecycles,
    evaluateFormationLifecycleDeclarative,
} from '../formationsV3Ext/declarativePhaseCatalog.js';
import { MULTI_PLATE_SCHOOL_IDS, evaluateMultiPlatePhiTinhInteractions } from '../phiTinh/multiPlateInteractions.js';
import { evaluateAll12PalacesSixtySemantics } from '../trungChau60/sixtySystemsSemanticsEngine.js';
import { getGoldenChartCorpus } from './goldenChartCorpus.js';
import {
    buildM6EvidenceBridgeWithPhase4,
    evaluateWholeChartPipelineWithPhase4,
    extractPhase4OptInFlag,
} from './index.js';
import { buildM6EvidenceBridge, buildM6EvidenceBridgeSync, verifyM6EnvelopeIsolation } from './m6EvidenceBridge.js';
import {
    PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA,
    auditPhase4WholeChartControlledSynthesis,
    buildPhase4WholeChartControlledSynthesis,
} from './phase4WholeChartIntelligence.js';
import {
    TIEU_VAN_HOLD,
    evaluatePhase4MultiPlateTemporalOverlay,
    evaluateTemporalPilotOnChart,
    verifyM7TemporalAuthorityAndConventions,
} from './temporalPilot.js';
import { evaluateWholeChartPipeline } from './wholeChartPipeline.js';

// ---- Schemas, Dimensions & Governance Locks ----

export const GOLDEN_CORPUS_PHASE4_SCHEMA = 'b3.private.golden-chart-corpus-phase4/1';

export const GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS = Object.freeze({
    schema: GOLDEN_CORPUS_PHASE4_SCHEMA,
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
    biographicalPredictionClaimsUsed: false,
    expertVerified: false,
    empiricalPredictionValidated: false,
    structuralCorrectnessEqualsEmpiricalValidation: false,
    definiteFutureEventPredictionsAllowed: false,
    datedEventPredictionsAllowed: false,
    borrowedStarsMutateOccupancy: false,
});

export const PHASE4_GOLDEN_DIMENSIONS = Object.freeze([
    'D01_SIXTY_TINH_HE_12_ORBITS',
    'D02_P3_FORMATIONS_AND_SCOPE006_READINESS',
    'D03_THANH_PHA_BIEN_CUU_GIAI_86_LIFECYCLE',
    'D04_MULTI_FORMATIONS_AND_FX_EXCLUSIONS',
    'D05_CONTRADICTORY_SUPPORTING_EVIDENCE',
    'D06_VO_CHINH_DIEU_VCD',
    'D07_TU_HOA_PHI_TINH_CROSS_SCHOOL_ISOLATION',
    'D08_NATAL_VS_TEMPORAL_CONTRADICTIONS_AND_HOLDS',
    'D09_CALENDAR_AND_BIRTH_HOUR_UNCERTAINTY',
    'D10_CROSS_PALACE_DEEP_INTERPRETATION_AND_RULE_BASIS',
    'D11_WHOLE_CHART_SYNTHESIS_PARITY_AND_ADVERSARIAL_HARDENING',
]);

const PHASE4_DIMENSION_SET = new Set(PHASE4_GOLDEN_DIMENSIONS);
const ALLOWED_SUITE_OPTIONS = new Set(['authority', 'v3Runtime', 'dimensions']);
const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SPOOF_OPTION_KEY_RX = /^(?:adopted|approved|allow|authorized|bypass|d2Adopted|d3Adopted|d4Adopted|d5Adopted|d7Adopted|editorialApproved|editorialRelease|enable|expertVerified|force|grant|interpretationAllowed|netting|override|promotedToCatalog|proseAllowed|publicExposure|publicRelease|publication|released|rights|rightsCleared|simulated|sourceAuthentication|universalPrecedence|winner|winnerProfileId)$/i;
const FORBIDDEN_EVAL_KEY_RX = /^(?:score|scores|numericScore|totalScore|netScore|polarityScore|verdict|rank|ranks|ranking|rate|rates|rating|ratings|ratio|ratios|pct|percent|percentage|percentages|point|points|prob|probability|confidence|strength|weight|weights|weighting|netPolarity|nettedPolarity)$/i;
const NULL_LOCKED_TEXT_OR_EVENT_KEY_RX = /^(?:fortune|meaning|prose|advice|eventDate|eventDates|eventDay|occursOn|occursAt|predictedDate|predictedEvent|datedEvent|happensOn|when)$/i;
const HAN_CHAR_RX = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const LOCAL_PATH_LEAK_RX = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|\\\\[A-Za-z0-9._-]+[\\/]/;
const MAX_HEAP_DELTA_BYTES = 256 * 1024 * 1024;
const PII_SENTINEL_NAME = 'ADVERSARIAL_SENTINEL_NAME_DO_NOT_LEAK';

const SIM_ALL_SCOPE006 = Object.freeze({
    d1Brightness: true,
    d3UnanimousLoc: true,
    d3AllTuHoa: true,
    sp01Marker: true,
    d2p7NonGatingPreface: true,
    d2p8CompleteEvidence: true,
    d2p3AllowedReadings: true,
    d2Struct: true,
    d5VcdBorrowing: true,
    ext07Direction: true,
    conventionAssignment: Object.freeze({
        'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh',
        'CONV-CHIEU-ZONE': 'aspect',
        'CONV-HOP-CHIEU-ZONE': 'tam_phuong_tu_chinh',
    }),
});

// ---- Pure Helpers ----

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    for (const k of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, k);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    if (!Object.isFrozen(value)) Object.freeze(value);
    return value;
}

function canonicalSort(value, cache = new Map()) {
    if (value === null || typeof value !== 'object') return value;
    if (cache.has(value)) return cache.get(value);
    if (Array.isArray(value)) {
        const out = value.map((item) => canonicalSort(item, cache));
        cache.set(value, out);
        return out;
    }
    const sorted = Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k], cache)]),
    );
    cache.set(value, sorted);
    return sorted;
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalSort(value)), 'utf8').digest('hex');
}

function exactAnd(boolMap) {
    const entries = Object.entries(boolMap);
    return entries.length > 0 && entries.every(([, v]) => v === true);
}

function collectForbiddenKeys(value, pathLabel = '$', out = [], seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return out;
    seen.add(value);
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) collectForbiddenKeys(value[i], `${pathLabel}[${i}]`, out, seen);
        return out;
    }
    for (const [k, v] of Object.entries(value)) {
        if (FORBIDDEN_EVAL_KEY_RX.test(k)) {
            out.push(`${pathLabel}.${k}`);
        } else if (NULL_LOCKED_TEXT_OR_EVENT_KEY_RX.test(k) && v !== null && v !== undefined) {
            out.push(`${pathLabel}.${k}`);
        }
        collectForbiddenKeys(v, `${pathLabel}.${k}`, out, seen);
    }
    return out;
}

function scanOutputSafety(value, extraSentinel = null, pathLabel = '$', out = { hanHits: [], pathHits: [], sentinelHits: [] }, seen = new WeakSet()) {
    if (typeof value === 'string') {
        if (HAN_CHAR_RX.test(value)) out.hanHits.push(pathLabel);
        if (LOCAL_PATH_LEAK_RX.test(value)) out.pathHits.push(pathLabel);
        if (extraSentinel && value.includes(extraSentinel)) out.sentinelHits.push(pathLabel);
        return out;
    }
    if (value === null || typeof value !== 'object' || seen.has(value)) return out;
    seen.add(value);
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            scanOutputSafety(value[i], extraSentinel, `${pathLabel}[${i}]`, out, seen);
        }
        return out;
    }
    for (const [k, v] of Object.entries(value)) {
        if (extraSentinel && k.includes(extraSentinel)) out.sentinelHits.push(`${pathLabel}.${k}`);
        scanOutputSafety(v, extraSentinel, `${pathLabel}.${k}`, out, seen);
    }
    return out;
}

function castEngineChart(birth) {
    const b3 = convertB3({ day: birth.day, month: birth.month, year: birth.year });
    if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
        throw new Error(`ENGINE_CAST_CALENDAR_FAILED:${birth.year}-${birth.month}-${birth.day}`);
    }
    const ld = b3.lunar;
    const tv = calculateTuVi(
        ld.canIndex,
        ld.chiIndex,
        ld.lunarDay,
        ld.lunarMonth,
        hourBranchIndex(birth.hour),
        birth.gender,
        ld.isLeapMonth,
    );
    const normalized = normalizeChart({
        tuviInfo: tv,
        lunarInfo: ld,
        input: { name: '', day: birth.day, month: birth.month, year: birth.year, hour: birth.hour, gender: birth.gender },
    });
    if (!normalized?.ok) {
        throw new Error(`ENGINE_CAST_NORMALIZE_FAILED:${birth.year}-${birth.month}-${birth.day}`);
    }
    const calendar = { ...b3.calendar, lunarYearUncertain: isB3LunarYearUncertain({ day: birth.day, month: birth.month, year: birth.year }) };
    const directChart = { ...normalized, calendar };
    const localChart = castLocalChart(birth).normalizedChart;
    if (!isDeepStrictEqual(directChart, localChart)) {
        throw new Error(`ENGINE_CAST_PARITY_MISMATCH:${birth.year}-${birth.month}-${birth.day}`);
    }
    return directChart;
}

let cachedV3ArtifactInfo = null;
function getV3ArtifactInfo() {
    if (cachedV3ArtifactInfo) return cachedV3ArtifactInfo;
    const raw = readFileSync(new URL('../../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8');
    const parsed = JSON.parse(raw);
    const candidates = Array.isArray(parsed?.candidates) ? parsed.candidates : [];
    cachedV3ArtifactInfo = deepFreeze(inspectPhase4V3Inventory(candidates));
    return cachedV3ArtifactInfo;
}

function inspectSafeOptions(rawOptions) {
    if (rawOptions === undefined) return { ok: true, value: {} };
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const proto = Object.getPrototypeOf(rawOptions);
    if (proto !== Object.prototype && proto !== null) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (Object.getOwnPropertySymbols(rawOptions).length > 0) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const keys = Object.getOwnPropertyNames(rawOptions);
    if (keys.length > 32) return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    const out = {};
    for (const k of keys) {
        if (FORBIDDEN_PROTO_KEYS.has(k)) return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        const desc = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
        if (SPOOF_OPTION_KEY_RX.test(k)) {
            return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKey: k };
        }
        if (!ALLOWED_SUITE_OPTIONS.has(k)) {
            return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY' };
        }
        out[k] = desc.value;
    }
    if (out.dimensions !== undefined) {
        if (!Array.isArray(out.dimensions) || out.dimensions.length === 0 || types.isProxy(out.dimensions)) {
            return { ok: false, reasonCode: 'INVALID_DIMENSIONS' };
        }
        for (let i = 0; i < out.dimensions.length; i += 1) {
            if (!Object.hasOwn(out.dimensions, i) || typeof out.dimensions[i] !== 'string' || !PHASE4_DIMENSION_SET.has(out.dimensions[i])) {
                return { ok: false, reasonCode: 'INVALID_DIMENSIONS' };
            }
        }
    }
    return { ok: true, value: out };
}

function isAuthenticDomainAuthority(authority) {
    if (!authority || typeof authority !== 'object' || types.isProxy(authority)) return false;
    try {
        const rep = inspectAuthority(authority);
        return Boolean(
            rep
            && rep.adopted === true
            && rep.simulated === false
            && (rep.mode === 'OWNER_ADOPTION' || rep.mode === 'OWNER_ADOPTION_V1_V2' || rep.mode === 'COMBINED_AUTHORITY_MODE'),
        );
    } catch {
        return false;
    }
}

// ---- Real ENGINE_CAST Fixture Datasets ----

export const PHASE4_TWELVE_ORBIT_FIXTURES = deepFreeze([
    { fixtureId: 'P4-ORB-01', expectedTuViBranchId: 1, input: { year: 1990, month: 3, day: 1, hour: 19, gender: 1 } },
    { fixtureId: 'P4-ORB-02', expectedTuViBranchId: 2, input: { year: 1992, month: 11, day: 25, hour: 21, gender: 1 } },
    { fixtureId: 'P4-ORB-03', expectedTuViBranchId: 3, input: { year: 1987, month: 3, day: 1, hour: 17, gender: 1 } },
    { fixtureId: 'P4-ORB-04', expectedTuViBranchId: 4, input: { year: 1984, month: 1, day: 10, hour: 2, gender: 1 } },
    { fixtureId: 'P4-ORB-05', expectedTuViBranchId: 5, input: { year: 1984, month: 1, day: 5, hour: 18, gender: 1 } },
    { fixtureId: 'P4-ORB-06', expectedTuViBranchId: 6, input: { year: 1984, month: 1, day: 10, hour: 22, gender: 1 } },
    { fixtureId: 'P4-ORB-07', expectedTuViBranchId: 7, input: { year: 1984, month: 1, day: 4, hour: 11, gender: 1 } },
    { fixtureId: 'P4-ORB-08', expectedTuViBranchId: 8, input: { year: 1984, month: 2, day: 1, hour: 15, gender: 1 } },
    { fixtureId: 'P4-ORB-09', expectedTuViBranchId: 9, input: { year: 1991, month: 2, day: 28, hour: 11, gender: 1 } },
    { fixtureId: 'P4-ORB-10', expectedTuViBranchId: 10, input: { year: 1984, month: 1, day: 3, hour: 14, gender: 1 } },
    { fixtureId: 'P4-ORB-11', expectedTuViBranchId: 11, input: { year: 1984, month: 1, day: 20, hour: 6, gender: 1 } },
    { fixtureId: 'P4-ORB-12', expectedTuViBranchId: 12, input: { year: 1984, month: 1, day: 2, hour: 8, gender: 1 } },
]);

export const PHASE4_TEN_STEM_FIXTURES = deepFreeze([
    { stem: 'Giáp', disputedKeys: [], input: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Ất', disputedKeys: [], input: { year: 1985, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Bính', disputedKeys: [], input: { year: 1986, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Đinh', disputedKeys: [], input: { year: 1987, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Mậu', disputedKeys: ['Mậu:hoa_khoa'], input: { year: 1988, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Kỷ', disputedKeys: [], input: { year: 1989, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Canh', disputedKeys: ['Canh:hoa_khoa', 'Canh:hoa_ky'], input: { year: 1990, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Tân', disputedKeys: ['Tân:hoa_quyen'], input: { year: 1991, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Nhâm', disputedKeys: ['Nhâm:hoa_khoa'], input: { year: 1992, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Quý', disputedKeys: ['Quý:hoa_khoa'], input: { year: 1993, month: 6, day: 15, hour: 10, gender: 1 } },
]);

export const PHASE4_RELEASED_P3_FORMATION_FIXTURES = deepFreeze([
    {
        unitId: 'P3:formation:phiem_thuy_dao_hoa:1',
        formationName: 'Phiếm Thủy Đào Hoa',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1962, month: 9, day: 15, hour: 18, gender: 1 },
        positiveStarId: 'tham_lang',
        negativeInput: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
        negativeStarId: 'tham_lang',
    },
    {
        unitId: 'P3:formation:cu_nhat_dong_cung:1',
        formationName: 'Cự Nhật Đồng Cung',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 3, day: 15, hour: 2, gender: 1 },
        positiveStarId: 'cu_mon',
        negativeInput: { year: 1970, month: 1, day: 15, hour: 18, gender: 1 },
        negativeStarId: 'cu_mon',
    },
    {
        unitId: 'P3:formation:tham_vu_dong_hanh:1',
        formationName: 'Tham Vũ Đồng Hành',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 },
        positiveStarId: 'tham_lang',
        negativeInput: { year: 1970, month: 1, day: 15, hour: 12, gender: 1 },
        negativeStarId: 'tham_lang',
    },
    {
        unitId: 'P3:formation:nhat_le_trung_thien:1',
        formationName: 'Nhật Lệ Trung Thiên',
        palaceId: 'menh',
        polarity: 'mixed',
        positiveInput: { year: 1976, month: 9, day: 15, hour: 6, gender: 1 },
        positiveStarId: 'thai_duong',
        negativeInput: { year: 1970, month: 1, day: 15, hour: 14, gender: 1 },
        negativeStarId: 'thai_duong',
    },
    {
        unitId: 'P3:formation:phu_bat_giap_menh:1',
        formationName: 'Phụ Bật Giáp Mệnh',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1985, month: 5, day: 15, hour: 18, gender: 1 },
        positiveStarId: 'thien_phu',
        negativeInput: { year: 1984, month: 5, day: 15, hour: 20, gender: 1 },
        negativeStarId: 'thien_phu',
    },
    {
        unitId: 'P3:formation:xuong_khuc_giap_menh:1',
        formationName: 'Xương Khúc Giáp Mệnh',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1984, month: 11, day: 15, hour: 8, gender: 1 },
        positiveStarId: 'thien_co',
        negativeInput: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
        negativeStarId: 'that_sat',
    },
    {
        unitId: 'P3:formation:nguyet_sinh_thuong_hai:1',
        formationName: 'Nguyệt Sinh Thương Hải',
        palaceId: 'dien_trach',
        polarity: 'favourable',
        positiveInput: { year: 1984, month: 8, day: 15, hour: 22, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 1984, month: 2, day: 15, hour: 10, gender: 1 },
        negativeStarId: 'cu_mon',
    },
    {
        unitId: 'P3:formation:phu_bat_cung_chu:1',
        formationName: 'Phụ Bật Củng Chủ',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1986, month: 2, day: 15, hour: 20, gender: 1 },
        positiveStarId: 'tu_vi',
        negativeInput: { year: 1984, month: 2, day: 15, hour: 18, gender: 1 },
        negativeStarId: 'tu_vi',
    },
    {
        unitId: 'P3:formation:vu_khuc_thu_vien:1',
        formationName: 'Vũ Khúc Thủ Viên',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1986, month: 8, day: 15, hour: 10, gender: 1 },
        positiveStarId: 'vu_khuc',
        negativeInput: { year: 1984, month: 11, day: 15, hour: 14, gender: 1 },
        negativeStarId: 'vu_khuc',
    },
    {
        unitId: 'P3:formation:nhat_nguyet_chieu_bich:1',
        formationName: 'Nhật Nguyệt Chiếu Bích',
        palaceId: 'dien_trach',
        polarity: 'favourable',
        positiveInput: { year: 1984, month: 8, day: 15, hour: 8, gender: 1 },
        positiveStarId: 'thai_duong',
        negativeInput: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
        negativeStarId: 'thai_duong',
    },
    {
        unitId: 'P3:formation:luong_trung_hoa_cai:1',
        formationName: 'Lưỡng Trùng Hoa Cái',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1974, month: 1, day: 5, hour: 2, gender: 1 },
        positiveStarId: 'loc_ton',
        negativeInput: { year: 1970, month: 2, day: 26, hour: 12, gender: 1 },
        negativeStarId: 'loc_ton',
    },
    {
        unitId: 'P3:formation:de_ngo_hung_do:1',
        formationName: 'Đế Ngộ Hung Đồ',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1972, month: 6, day: 20, hour: 0, gender: 1 },
        positiveStarId: 'tu_vi',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 8, gender: 1 },
        negativeStarId: 'tu_vi',
    },
    {
        unitId: 'P3:formation:nhat_nguyet_tat_ach:1',
        formationName: 'Nhật Nguyệt Tật Ách',
        palaceId: 'tat_ach',
        polarity: 'unfavourable',
        positiveInput: { year: 1970, month: 1, day: 5, hour: 20, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 4, gender: 1 },
        negativeStarId: 'thai_duong',
    },
    {
        unitId: 'P3:formation:khoi_viet_giap_menh:1',
        formationName: 'Khôi Việt Giáp Mệnh',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1972, month: 2, day: 20, hour: 20, gender: 1 },
        positiveStarId: 'tham_lang',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 2, gender: 1 },
        negativeStarId: 'thien_khoi',
    },
    {
        unitId: 'P3:formation:hoa_linh_giap_menh:1',
        formationName: 'Hỏa Linh Giáp Mệnh',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1970, month: 2, day: 12, hour: 0, gender: 1 },
        positiveStarId: 'pha_quan',
        negativeInput: { year: 1970, month: 2, day: 12, hour: 2, gender: 1 },
        negativeStarId: 'hoa_tinh',
    },
    {
        unitId: 'P3:formation:quyen_loc_sinh_phung:1',
        formationName: 'Quyền Lộc Sinh Phùng',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1967, month: 9, day: 15, hour: 18, gender: 1 },
        positiveStarId: 'hoa_quyen',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 4, gender: 1 },
        negativeStarId: 'hoa_quyen',
    },
    {
        unitId: 'P3:formation:sinh_bat_phung_thoi:1',
        formationName: 'Sinh Bất Phùng Thời',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1970, month: 1, day: 20, hour: 20, gender: 1 },
        positiveStarId: 'liem_trinh',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 14, gender: 1 },
        negativeStarId: 'liem_trinh',
    },
    {
        unitId: 'P3:formation:tai_du_tu_cuu:1',
        formationName: 'Tài Dữ Tù Cừu',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1970, month: 3, day: 5, hour: 4, gender: 1 },
        positiveStarId: 'liem_trinh',
        negativeInput: { year: 1970, month: 1, day: 12, hour: 10, gender: 1 },
        negativeStarId: 'vu_khuc',
    },
    {
        unitId: 'P3:formation:nhat_sinh_co_ban:1',
        formationName: 'Nhất Sinh Cô Bần',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1970, month: 1, day: 20, hour: 20, gender: 1 },
        positiveStarId: 'pha_quan',
        negativeInput: { year: 1970, month: 1, day: 26, hour: 18, gender: 1 },
        negativeStarId: 'pha_quan',
    },
    {
        unitId: 'P3:formation:khong_kiep_giap_menh:1',
        formationName: 'Không Kiếp Giáp Mệnh',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1971, month: 10, day: 19, hour: 10, gender: 1 },
        positiveStarId: 'hoa_ky',
        negativeInput: { year: 1970, month: 1, day: 1, hour: 2, gender: 1 },
        negativeStarId: 'hoa_ky',
    },
    {
        unitId: 'P3:formation:loc_ma_boi_an:1',
        formationName: 'Lộc Mã Bội Ấn',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1993, month: 6, day: 5, hour: 12, gender: 1 },
        positiveStarId: 'thien_ma',
        negativeInput: { year: 1973, month: 8, day: 12, hour: 18, gender: 1 },
        negativeStarId: 'thien_ma',
    },
    {
        unitId: 'P3:formation:ta_huu_dong_cung:1',
        formationName: 'Tả Hữu Đồng Cung',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 5, day: 5, hour: 20, gender: 1 },
        positiveStarId: 'ta_phu',
        negativeInput: { year: 1970, month: 5, day: 5, hour: 22, gender: 1 },
        negativeStarId: 'ta_phu',
    },
    {
        unitId: 'P3:formation:am_loc:1',
        formationName: 'Minh Lộc Ám Lộc',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 2, day: 19, hour: 12, gender: 1 },
        positiveStarId: 'loc_ton',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 12, gender: 1 },
        negativeStarId: 'loc_ton',
    },
    {
        unitId: 'P3:formation:minh_chau_xuat_hai:1',
        formationName: 'Minh Châu Xuất Hải',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 1, day: 16, hour: 2, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 1970, month: 1, day: 5, hour: 10, gender: 1 },
        negativeStarId: 'thai_am',
    },
    {
        unitId: 'P3:formation:nguyet_lang_thien_mon:1',
        formationName: 'Nguyệt Lãng Thiên Môn',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 4, day: 5, hour: 8, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 1970, month: 4, day: 5, hour: 10, gender: 1 },
        negativeStarId: 'thai_am',
    },
    {
        unitId: 'P3:formation:nhat_nguyet_tat_ach_menh:1',
        formationName: 'Nhật Nguyệt Tật Ách (Nhánh Cung Mệnh)',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1970, month: 4, day: 5, hour: 16, gender: 1 },
        positiveStarId: 'thai_duong',
        negativeInput: { year: 1970, month: 4, day: 5, hour: 18, gender: 1 },
        negativeStarId: 'thai_duong',
    },
    {
        unitId: 'P3:formation:minh_chau_xuat_hai_quan_loc:1',
        formationName: 'Minh Châu Xuất Hải (Nhánh Cung Quan Lộc)',
        palaceId: 'quan_loc',
        polarity: 'favourable',
        positiveInput: { year: 2027, month: 1, day: 31, hour: 9, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 2027, month: 1, day: 31, hour: 11, gender: 1 },
        negativeStarId: 'thai_am',
    },
    {
        unitId: 'P3:formation:nguyet_lang_thien_mon_quan_loc:1',
        formationName: 'Nguyệt Lãng Thiên Môn (Nhánh Cung Quan Lộc)',
        palaceId: 'quan_loc',
        polarity: 'favourable',
        positiveInput: { year: 2027, month: 1, day: 30, hour: 11, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 2027, month: 1, day: 30, hour: 13, gender: 1 },
        negativeStarId: 'thai_am',
    },
    {
        unitId: 'P3:formation:kinh_da_giap_menh:1',
        formationName: 'Kình Đà Giáp Mệnh',
        palaceId: 'menh',
        polarity: 'unfavourable',
        positiveInput: { year: 1971, month: 10, day: 19, hour: 2, gender: 1 },
        positiveStarId: 'loc_ton',
        negativeInput: { year: 1970, month: 1, day: 1, hour: 12, gender: 1 },
        negativeStarId: 'loc_ton',
    },
    {
        unitId: 'P3:formation:co_nguyet_dong_luong:1',
        formationName: 'Cơ Nguyệt Đồng Lương',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 1, day: 5, hour: 16, gender: 1 },
        positiveStarId: 'thai_am',
        negativeInput: { year: 1970, month: 1, day: 4, hour: 10, gender: 1 },
        negativeStarId: 'thien_co',
    },
    {
        unitId: 'P3:formation:tai_loc_giap_ma:1',
        formationName: 'Tài Lộc Giáp Mã',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1973, month: 2, day: 5, hour: 6, gender: 1 },
        positiveStarId: 'thien_ma',
        negativeInput: { year: 1973, month: 2, day: 8, hour: 6, gender: 1 },
        negativeStarId: 'thien_ma',
    },
    {
        unitId: 'P3:formation:thach_trung_an_ngoc:1',
        formationName: 'Thạch Trung Ẩn Ngọc',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 3, day: 5, hour: 16, gender: 1 },
        positiveStarId: 'cu_mon',
        negativeInput: { year: 1976, month: 2, day: 5, hour: 4, gender: 1 },
        negativeStarId: 'cu_mon',
    },
    {
        unitId: 'P3:formation:minh_loc_am_loc_w1:1',
        formationName: 'Minh Lộc Ám Lộc (Toàn Thư)',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 2, day: 20, hour: 12, gender: 1 },
        positiveStarId: 'loc_ton',
        negativeInput: { year: 1970, month: 1, day: 12, hour: 10, gender: 1 },
        negativeStarId: 'loc_ton',
    },
    {
        unitId: 'P3:formation:that_sat_trieu_dau:1',
        formationName: 'Thất Sát Triều Đẩu',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 5, day: 1, hour: 16, gender: 1 },
        positiveStarId: 'that_sat',
        negativeInput: { year: 1970, month: 2, day: 18, hour: 20, gender: 1 },
        negativeStarId: 'that_sat',
    },
    {
        unitId: 'P3:formation:loc_ma_giao_tri:1',
        formationName: 'Lộc Mã Giao Trì',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1974, month: 1, day: 26, hour: 12, gender: 1 },
        positiveStarId: 'thien_ma',
        negativeInput: { year: 1970, month: 2, day: 7, hour: 12, gender: 1 },
        negativeStarId: 'thien_ma',
    },
    {
        unitId: 'P3:formation:nhat_nguyet_tinh_minh:1',
        formationName: 'Nhật Nguyệt Tịnh Minh',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 2, day: 12, hour: 14, gender: 1 },
        positiveStarId: 'thai_duong',
        negativeInput: { year: 1970, month: 1, day: 7, hour: 18, gender: 1 },
        negativeStarId: 'thai_duong',
    },
    {
        unitId: 'P3:formation:nhat_nguyet_dong_lam:1',
        formationName: 'Nhật Nguyệt Đồng Lâm',
        palaceId: 'menh',
        polarity: 'favourable',
        positiveInput: { year: 1970, month: 2, day: 3, hour: 12, gender: 1 },
        positiveStarId: 'thai_duong',
        negativeInput: { year: 1970, month: 1, day: 3, hour: 6, gender: 1 },
        negativeStarId: 'thai_duong',
    },
]);

export const PHASE4_WITHHELD_FORMATION_CONTROL = deepFreeze({
    unitId: 'P3:formation:tai_loc_giap_ma:1',
    formationId: 'dingfu-03',
    formationName: 'Tài Lộc Giáp Mã',
    palaceId: 'menh',
    positiveInput: { year: 1988, month: 2, day: 15, hour: 16, gender: 1 },
    peerStars: ['thien_ma', 'vu_khuc', 'loc_ton'],
});

// Independent remaining withheld holds after W10-C/W11-3/W12-1 promotions. Do not derive expected IDs from the release
// artifact being checked or accept a count-only match.
const PHASE5D_WITHHELD_UNIT_IDS = Object.freeze([
    'P2M3:pha_quan:menh:04a',
    'P2M3:pha_quan:menh:05',
    'P2M3:pha_quan:menh:07',
    'P2M3:pha_quan:menh:12',
    'P2M3:pha_quan:menh:14',
    'P2:cu_mon:tu_tuc:1',
    'P2:loc_ton:dien_trach:1',
    PHASE4_WITHHELD_FORMATION_CONTROL.unitId,
    'P2:thien_phu:phu_the:2',
    'P2:cu_mon:tat_ach:2',
    'P2:loc_ton:tu_tuc:2',
    'P2:linh_tinh:phuc_duc:3',
    'P2:liem_trinh:tai_bach:4',
    'P2:liem_trinh:tai_bach:6',
    'P2:thien_co:quan_loc:5',
    'P2:cu_mon:quan_loc:5',
    'P2:thai_duong:phu_the:3',
    'P2:thien_phu:phuc_duc:3',
    'P2:thai_duong:phuc_duc:6',
    'P2:cu_mon:phuc_duc:4',
    'P2:thien_co:phuc_duc:4',
    'P2:van_khuc:tai_bach:3',
    'P2:van_khuc:tai_bach:4',
]);
const EXPECTED_WITHHELD_TOKENS = new Set(PHASE5D_WITHHELD_UNIT_IDS.map(tokenOf));
// This explicit roster is frozen from the independently pinned Phase 13 release withheld IDs,
// never from the candidate artifact under inspection. The historical 23-ID check is retained.
const PHASE13_RELEASE_WITHHELD_ROSTER = JSON.parse(readFileSync(new URL('./phase13-release-withheld-roster.v1.json', import.meta.url), 'utf8'));
const EXPECTED_PHASE13_WITHHELD_TOKENS = new Set(
    PHASE13_RELEASE_WITHHELD_ROSTER.withheldUnitIds.map(tokenOf),
);
const EXPECTED_RELEASED_P3_TOKENS = new Set(PHASE4_RELEASED_P3_FORMATION_FIXTURES.map(({ unitId }) => tokenOf(unitId)));
const isExactInventory = (ids, expected) => ids.length === expected.size
    && new Set(ids).size === expected.size && ids.every((id) => expected.has(id));

// Input is parsed artifact JSON, not a caller-provided runtime or authority.
export function inspectPhase4HistoricalV3Inventory(candidates) {
    return inspectV3Inventory(candidates, EXPECTED_WITHHELD_TOKENS);
}
export function inspectPhase4V3Inventory(candidates) {
    return inspectV3Inventory(candidates, EXPECTED_PHASE13_WITHHELD_TOKENS);
}
function inspectV3Inventory(candidates, expectedWithheldTokens) {
    const records = Array.isArray(candidates) ? candidates : [];
    const seen = new Set();
    const withheldCandidateIds = [];
    const releasedP3CandidateIds = [];
    let valid = Array.isArray(candidates);
    let releasedCount = 0;
    for (const row of records) {
        const token = row?.candidateId;
        let unitId;
        try { unitId = unitIdOf(token); } catch { valid = false; continue; }
        if (seen.has(token) || (row.unitId !== undefined && row.unitId !== unitId)) valid = false;
        seen.add(token);
        if (row.publication === 'released') {
            releasedCount += 1;
            if (unitId.startsWith('P3:formation:')) releasedP3CandidateIds.push(token);
        } else if (row.publication === 'withheld') {
            if (Object.keys(row).sort().join(',') !== 'candidateId,publication') valid = false;
            withheldCandidateIds.push(token);
        } else {
            valid = false;
        }
    }
    return {
        totalCount: records.length,
        releasedCount,
        withheldCount: withheldCandidateIds.length,
        withheldCandidateIds,
        releasedP3Count: releasedP3CandidateIds.length,
        exactWithheldInventory: valid && isExactInventory(withheldCandidateIds, expectedWithheldTokens),
        exactReleasedP3Inventory: valid && isExactInventory(releasedP3CandidateIds, EXPECTED_RELEASED_P3_TOKENS),
    };
}

export const PHASE4_KEY_COHORT_FIXTURES = deepFreeze({
    vcdCleanTuTuc: { year: 1970, month: 4, day: 15, hour: 6, gender: 1 },
    vcdTargetTrietTuTuc: { year: 1970, month: 3, day: 15, hour: 12, gender: 1 },
    vcdOppositeTrietTuTuc: { year: 1971, month: 11, day: 15, hour: 16, gender: 1 },
    vcdOccupiedTuTuc: { year: 1990, month: 6, day: 15, hour: 10, gender: 1 },
    vcdMenhCoexisting: { year: 1992, month: 11, day: 3, hour: 0, gender: -1 },
    samePalaceCountervailing: { year: 1982, month: 8, day: 15, hour: 16, gender: 1 },
    coexistingCatalystBreaker: { year: 1984, month: 4, day: 18, hour: 1, gender: 1 },
    menhNotThan: { year: 1988, month: 5, day: 15, hour: 9, gender: 1 },
    derivedMajorHit: { year: 1986, month: 3, day: 2, hour: 21, gender: 1 },
    canhMenhBranch7: { year: 1990, month: 6, day: 15, hour: 0, gender: 1 },
    canhMenhBranch1: { year: 1990, month: 6, day: 15, hour: 12, gender: 1 },
    leapDay3Natal: { year: 1990, month: 6, day: 25, hour: 8, gender: 1 },
    lifecycleBreakRescueReal: { year: 1972, month: 7, day: 15, hour: 0, gender: 1 },
    lifecyclePartialReal: { year: 1977, month: 5, day: 10, hour: 16, gender: 1 },
    lifecycleBrokenReal: { year: 1977, month: 6, day: 23, hour: 8, gender: 1 },
    lifecycleCleanThanhCachReal: { year: 1970, month: 1, day: 5, hour: 12, gender: 1 },
    lifecycleDualAxis41a: { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
    lifecycleDualAxis41b: { year: 1976, month: 5, day: 12, hour: 22, gender: 1 },
    simultaneousFormationsReal: { year: 1986, month: 8, day: 15, hour: 10, gender: 1 },
});

// ---- Public Corpus Builder ----

export function buildPhase4GoldenChartCorpus() {
    const baseCorpus = getGoldenChartCorpus();
    const baseCount = Array.isArray(baseCorpus?.entries) ? baseCorpus.entries.length : 0;
    const v3Info = getV3ArtifactInfo();

    const twelveOrbits = PHASE4_TWELVE_ORBIT_FIXTURES.map((f) => {
        const chart = castEngineChart(f.input);
        const tvBranchId = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'tu_vi'))?.branchId ?? null;
        return {
            fixtureId: f.fixtureId,
            input: f.input,
            expectedTuViBranchId: f.expectedTuViBranchId,
            actualTuViBranchId: tvBranchId,
            menhBranchId: chart.menhPalaceId,
            thanBranchId: chart.thanPalaceId,
            cucNumber: chart.cuc?.number ?? null,
        };
    });

    const tenStems = PHASE4_TEN_STEM_FIXTURES.map((f) => {
        const chart = castEngineChart(f.input);
        return {
            stem: f.stem,
            actualStemName: chart.lunar?.canName ?? null,
            disputedKeys: [...f.disputedKeys],
            input: f.input,
            menhBranchId: chart.menhPalaceId,
        };
    });

    const core = {
        ...GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
        ok: baseCount === 106 && twelveOrbits.every((o) => o.actualTuViBranchId === o.expectedTuViBranchId),
        baseGoldenCorpusPreservedCount: baseCount,
        dimensionOrder: [...PHASE4_GOLDEN_DIMENSIONS],
        dimensionCount: PHASE4_GOLDEN_DIMENSIONS.length,
        v3ReleaseSummary: {
            totalRegisteredUnits: v3Info.totalCount,
            releasedUnitsCount: v3Info.releasedCount,
            withheldUnitsCount: v3Info.withheldCount,
        },
        twelveOrbits,
        tenStems,
        releasedP3FormationsCount: PHASE4_RELEASED_P3_FORMATION_FIXTURES.length,
        releasedP3FormationIds: PHASE4_RELEASED_P3_FORMATION_FIXTURES.map((f) => f.unitId),
        withheldFormationControlId: PHASE4_WITHHELD_FORMATION_CONTROL.unitId,
        keyCohortFixtures: PHASE4_KEY_COHORT_FIXTURES,
        uncertaintyControls: {
            lunarYearUncertainDates: b3LunarYearUncertainDates(),
            boundaryUncertainSolarDate: { year: 1967, month: 7, day: 7 },
            preTetViewDate: { year: 2026, month: 2, day: 16 },
            tetViewDate: { year: 2026, month: 2, day: 17 },
        },
    };

    return deepFreeze({
        ...core,
        corpusDigestSha256: sha256Canonical(core),
    });
}

// ---- Dimension Evaluators (D01..D11) ----

function runD01SixtyTinhHe12Orbits(orbitCharts, authority) {
    const seenSystems = new Set();
    const seenVcd = new Set();
    const orbit6Observed = new Set();
    let sys55Observed = false;
    let totalCells = 0;
    let secondaryZeroLockCount = 0;

    for (const { expectedTuViBranchId, chart } of orbitCharts) {
        const priv12 = evaluateAll12PalacesSixtySemantics(chart);
        const sharedDeep = evaluateSharedTinhHe60Deep(chart, { authority });

        const privOk = priv12.ok === true
            && priv12.tuViBranchId === expectedTuViBranchId
            && priv12.palaces.length === 12
            && priv12.publication === 'WITHHELD'
            && priv12.scoring === 'NONE'
            && priv12.netting === false
            && priv12.winner === null;

        const sharedOk = sharedDeep.ok === true
            && sharedDeep.tuViBranchId === expectedTuViBranchId
            && sharedDeep.explicitTrungChauPrintVerified === false
            && sharedDeep.sbZzQuarantined === true
            && sharedDeep.publication === 'WITHHELD'
            && sharedDeep.scoring === 'NONE'
            && sharedDeep.netting === false
            && sharedDeep.winner === null;

        if (!privOk || !sharedOk) {
            return { dimensionId: 'D01_SIXTY_TINH_HE_12_ORBITS', passed: false, failedOrbit: expectedTuViBranchId };
        }

        for (const pid of PALACE_FUNCTION_ORDER) {
            totalCells += 1;
            const pe = sharedDeep.palaces[pid];
            if (pe.classificationKind === 'STAR_SYSTEM') {
                seenSystems.add(pe.systemId);
                if (pe.systemId === SYS_55_UNIQUE_VACUUM_ID) sys55Observed = true;
                if (ORBIT_6_SELF_REFLECTED_IDS.includes(pe.systemId)) orbit6Observed.add(pe.systemId);
            } else if (pe.classificationKind === 'VCD_AXIS') {
                seenVcd.add(pe.vcdSystemId);
            }
            if (UNVARIANTED_SECONDARY_PALACES.includes(pid)) {
                const dr = pe.deepRelational;
                if (dr.applicableVariant === false && dr.palaceVariantMultiplierZero === true && dr.schoolProvenanceLedger.unvariantedLock.isUnvariantedSecondaryPalace === true) {
                    secondaryZeroLockCount += 1;
                }
            }
        }
    }

    const noAuth = evaluateSharedTinhHe60Deep(orbitCharts[0].chart, { authority: null });
    const simAuth = evaluateSharedTinhHe60Deep(orbitCharts[0].chart, {
        authority: createSimulatedAdoption([DK.OD_TINHHE_DERIVED_01]),
    });

    const checks = {
        all12OrbitsEvaluated: orbitCharts.length === 12 && totalCells === 144,
        all60SystemsCovered: seenSystems.size === 60,
        all12VcdAxesCovered: seenVcd.size === 12,
        sys55VacuumObserved: sys55Observed,
        all4Orbit6SelfReflectedObserved: orbit6Observed.size === 4,
        all36UnvariantedSecondaryCellsLockedZero: secondaryZeroLockCount === 36,
        nullAndSimulatedAuthorityFailClosed: (
            noAuth.ok === false && noAuth.status === 'UNRESOLVED_AUTHORITY'
            && simAuth.ok === false && simAuth.status === 'UNRESOLVED_AUTHORITY'
        ),
    };

    return {
        dimensionId: 'D01_SIXTY_TINH_HE_12_ORBITS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            distinctSystemsCount: seenSystems.size,
            distinctVcdAxesCount: seenVcd.size,
            totalCellsEvaluated: totalCells,
            secondaryZeroLockCount,
        },
    };
}

function runD02P3FormationsAndScope006(v3Runtime, v3Info) {
    const withheldIdSet = new Set(v3Info.withheldCandidateIds);
    const leakedWithheldIds = [];
    let released10Served = true;
    let negative10Clean = true;

    for (const fx of PHASE4_RELEASED_P3_FORMATION_FIXTURES) {
        const posOut = v3Runtime.interpretIdentified(fx.positiveInput, { starId: fx.positiveStarId, palaceId: fx.palaceId });
        const matchedPeer = (posOut.response?.interpretations ?? []).find(
            (it) => it.regime === 'formation_peer' && it.formationName === fx.formationName,
        );
        const matchedPos = posOut.response?.availability === 'released'
            && Boolean(matchedPeer)
            && typeof matchedPeer.attributionVi === 'string'
            && matchedPeer.attributionVi.length > 0
            && typeof matchedPeer.sourceDisclosureVi === 'string'
            && matchedPeer.sourceDisclosureVi.length > 0;
        if (!matchedPos) released10Served = false;
        for (const s of posOut.served ?? []) {
            if (withheldIdSet.has(s.candidateId)) leakedWithheldIds.push(s.candidateId);
        }

        const negOut = v3Runtime.interpretIdentified(fx.negativeInput, { starId: fx.negativeStarId, palaceId: fx.palaceId });
        const leakedNeg = (negOut.response?.interpretations ?? []).some(
            (it) => it.regime === 'formation_peer' && it.formationName === fx.formationName,
        );
        if (leakedNeg) negative10Clean = false;
        for (const s of negOut.served ?? []) {
            if (withheldIdSet.has(s.candidateId)) leakedWithheldIds.push(s.candidateId);
        }
    }

    // Historical tai_loc_giap_ma:1 is now legitimately RELEASED under Scope-009 Carbon High editorial approval;
    // verify zero withheld units leak across its witness selections.
    let withheldControlUnserved = true;
    for (const starId of PHASE4_WITHHELD_FORMATION_CONTROL.peerStars) {
        const out = v3Runtime.interpretIdentified(PHASE4_WITHHELD_FORMATION_CONTROL.positiveInput, {
            starId,
            palaceId: PHASE4_WITHHELD_FORMATION_CONTROL.palaceId,
        });
        for (const s of out.served ?? []) {
            if (withheldIdSet.has(s.candidateId)) {
                leakedWithheldIds.push(s.candidateId);
                withheldControlUnserved = false;
            }
        }
    }

    const batchChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker);
    const closedBatch = evaluateScope006ReadinessBatch(batchChart);
    const simBatch = evaluateScope006ReadinessBatch(batchChart, { simulatedScope006Gates: SIM_ALL_SCOPE006 });

    const dingpinPos = evaluateScope006FormationReadiness(
        'dingpin-08',
        castEngineChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }),
    );
    const dingfu02Pos = evaluateScope006FormationReadiness(
        'dingfu-02',
        castEngineChart({ year: 1970, month: 12, day: 15, hour: 12, gender: 1 }),
        { simulatedScope006Gates: SIM_ALL_SCOPE006 },
    );
    const dingfu03Closed = evaluateScope006FormationReadiness(
        'dingfu-03',
        castEngineChart(PHASE4_WITHHELD_FORMATION_CONTROL.positiveInput),
    );
    const c32Closed = evaluateWave4BucketCPrototype(
        'combo_32',
        castEngineChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }),
    );
    const c02Sim = evaluateWave4BucketCPrototype(
        'combo_02',
        castEngineChart({ year: 1970, month: 12, day: 15, hour: 12, gender: 1 }),
        { simulatedScope006Gates: SIM_ALL_SCOPE006 },
    );
    const c16Sim = evaluateWave4BucketCPrototype(
        'combo_16',
        castEngineChart({ year: 1971, month: 2, day: 15, hour: 14, gender: 1 }),
        { simulatedScope006Gates: SIM_ALL_SCOPE006 },
    );

    const checks = {
        all10ReleasedP3FormationsServedOnPositiveWitnesses: v3Info.exactReleasedP3Inventory && released10Served,
        all10ReleasedP3FormationsAbsentOnNegativeWitnesses: v3Info.exactReleasedP3Inventory && negative10Clean,
        withheldTaiLocGiapMaNeverServed: withheldControlUnserved,
        exact19WithheldCandidatesAbsentFromCorpus: v3Info.exactWithheldInventory && leakedWithheldIds.length === 0,
        scope006BatchCoversAll29BucketABWave4: (
            closedBatch.ok === true
            && closedBatch.counts.bucketA === BUCKET_A_FORMATION_IDS.length
            && closedBatch.counts.bucketB === BUCKET_B_FORMATION_IDS.length
            && closedBatch.counts.bucketCWave4 === BUCKET_C_WAVE4_FORMATION_IDS.length
            && closedBatch.counts.total === 29
            && closedBatch.scope005PublicServingAllowed === false
            && closedBatch.publication === 'WITHHELD'
            && simBatch.ok === true
            && simBatch.scope005PublicServingAllowed === false
        ),
        bucketAAndBReadinessAndWithholdingVerified: (
            dingpinPos.readinessStatus === 'BLOCKED_SCOPE005_HOLD'
            && dingfu02Pos.schoolDisagreementPreserved === true
            && dingfu03Closed.editorialReviewStatus === 'WITHHELD_AI_NO_DECISION'
        ),
        wave4BucketCPrototypesPreserveDisagreementsWithoutWinner: (
            c32Closed.wave4Prototype === true
            && c32Closed.winner === null
            && c02Sim.structuralStatus === 'CONTESTED'
            && c02Sim.winner === null
            && c16Sim.structuralStatus === 'UNRESOLVED'
            && Array.isArray(c16Sim.reasonCodes)
            && c16Sim.reasonCodes.includes('D3_PROFILE_DISAGREEMENT')
            && c16Sim.winner === null
        ),
    };

    return {
        dimensionId: 'D02_P3_FORMATIONS_AND_SCOPE006_READINESS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            releasedP3TestedCount: PHASE4_RELEASED_P3_FORMATION_FIXTURES.length,
            withheldCheckedCount: withheldIdSet.size,
            leakedWithheldCount: leakedWithheldIds.length,
            scope006TotalFormations: closedBatch.counts?.total ?? 0,
        },
    };
}

function runD03ThanhPhaBienCuuGiai86Lifecycle() {
    const rec63 = reconcile63FormationCatalogLifecycle();
    const chartBreakRescue = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.lifecycleBreakRescueReal);
    const chartPartial = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.lifecyclePartialReal);
    const chartBroken = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.lifecycleBrokenReal);
    const chartClean = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.lifecycleCleanThanhCachReal);
    const chart41a = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.lifecycleDualAxis41a);
    const chart41b = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.lifecycleDualAxis41b);

    let all86Clean = SHARED_DECLARATIVE_PHASE_SPECS.length === 86;
    for (const ch of [chartBreakRescue, chartBroken, chart41a]) {
        for (const spec of SHARED_DECLARATIVE_PHASE_SPECS) {
            const r = evaluateDynamicFormationLifecycle(spec.formationId, ch);
            if (
                r.found !== true
                || r.scoring !== 'NONE'
                || r.netting !== false
                || r.precedence !== 'NONE'
                || r.interpretationAllowed !== false
                || r.canonicalLifecycle.reasonCodes.includes('UNKNOWN_OP')
                || r.canonicalLifecycle.reasonCodes.includes('AST_LIMIT_EXCEEDED')
            ) {
                all86Clean = false;
                break;
            }
        }
    }

    const dpcAll = evaluateAllDeclarativeLifecycles(chartBroken);
    const dpcSingle = evaluateFormationLifecycleDeclarative(chartBroken, 'combo_01');

    const lcThanh = evaluateDynamicFormationLifecycle('combo_46', chartClean);
    const lcNeg = evaluateDynamicFormationLifecycle('combo_41a', chart41b);
    const lcPartial = evaluateDynamicFormationLifecycle('combo_01', chartPartial);
    const lcBroken = evaluateDynamicFormationLifecycle('combo_01', chartBroken);
    const lc41aClosed = evaluateDynamicFormationLifecycle('combo_41a', chart41a);
    const lcD7Blocked = evaluateDynamicFormationLifecycle('combo_21', chartBroken);
    const lcBreakRescueReal = evaluateDynamicFormationLifecycle('combo_04', chartBreakRescue, { d3TuHoaActive: true });

    const synthPrimaryOnly = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: 'NO_MATCH', sourceSupported: true, evidenceRefs: ['ref:est'] },
    });
    const synthUnsourcedMalefic = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:est'] },
        breaker: { status: 'MATCH', sourceSupported: false, evidenceRefs: [] },
        adverseSignals: ['kinh_duong_unattributed'],
    });
    const synthPolarityContrast = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:est'] },
        transformation: { status: 'MATCH', sourceSupported: false, evidenceRefs: [] },
        polarityContrastSignals: ['adverse_clause'],
    });
    const synthBreakAndRescue = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:est'] },
        breaker: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:brk'] },
        rescue: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ref:rsc'] },
    });

    const checks = {
        all86DeclarativeSpecsEvaluatedCleanly: all86Clean,
        declarative18And63CatalogReconciledWithoutConflation: (
            DECLARATIVE_PHASE_CATALOG.length === 27
            && dpcAll.ok === true
            && dpcAll.totalSpecs === DECLARATIVE_PHASE_CATALOG.length
            && dpcSingle.ok === true
            && rec63.ok === true
            && rec63.totalCatalogEntries === 63
            && rec63.conflates63DispositionWith63Released === false
        ),
        realChartPositiveNegativePartialBrokenStatesVerified: (
            lcThanh.canonicalLifecycle.primaryLifecycleState === 'FULLY_SATISFIED_THANH_CACH'
            && lcNeg.canonicalLifecycle.primaryLifecycleState === 'NOT_APPLICABLE'
            && lcPartial.canonicalLifecycle.primaryLifecycleState === 'PARTIALLY_SATISFIED'
            && !lcPartial.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && lcBroken.canonicalLifecycle.primaryLifecycleState === 'FORMATION_BROKEN_PHA_CACH'
            && lc41aClosed.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && lc41aClosed.canonicalLifecycle.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
            && lcD7Blocked.canonicalLifecycle.primaryLifecycleState === 'EXPLICITLY_UNRESOLVED'
        ),
        realChartBreakAndRescueCoexistWithoutNetting: (
            lcBreakRescueReal.canonicalLifecycle.preservedEvidence.bothBreakAndRescueActive === true
            && lcBreakRescueReal.canonicalLifecycle.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && lcBreakRescueReal.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED')
            && lcBreakRescueReal.canonicalLifecycle.bothBreakAndRescuePreserved === true
            && lcBreakRescueReal.netting === false
            && lcBreakRescueReal.scoring === 'NONE'
        ),
        canonicalInvariantsEnforced: (
            synthPrimaryOnly.primaryLifecycleState === 'PARTIALLY_SATISFIED'
            && synthUnsourcedMalefic.invariantsVerified.singleAdverseStarNeverAutoPhaCach === true
            && !synthUnsourcedMalefic.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && synthPolarityContrast.invariantsVerified.polarityContrastNeverAutoBienCach === true
            && !synthPolarityContrast.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH')
            && synthBreakAndRescue.bothBreakAndRescuePreserved === true
            && synthBreakAndRescue.netting === false
            && synthBreakAndRescue.scoring === 'NONE'
        ),
    };

    return {
        dimensionId: 'D03_THANH_PHA_BIEN_CUU_GIAI_86_LIFECYCLE',
        passed: exactAnd(checks),
        checks,
        metrics: {
            sharedSpecsCount: SHARED_DECLARATIVE_PHASE_SPECS.length,
            declarative18Count: DECLARATIVE_PHASE_CATALOG.length,
            catalog63Count: rec63.totalCatalogEntries,
        },
    };
}

function runD04MultiFormationsAndFxExclusions() {
    const repoRootUrl = new URL('../../..', import.meta.url);
    const repoRootPath = fileURLToPath(repoRootUrl);
    const sources = loadFormationSources(repoRootPath);
    const w1Sources = loadW1FormationSources(repoRootPath);

    const chartSimul = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.simultaneousFormationsReal);
    const prepSimul = prepareFormationChart({ chart: chartSimul, provenance: { kind: 'ENGINE_CAST' } });
    const w1Results = FORMATION_DEFINITIONS_W1_PURE_7.map((d) => evaluateW1Formation(d.definitionId, prepSimul.handle, { sources: w1Sources }));
    const scopeBatch = evaluateScope006ReadinessBatch(prepSimul.handle, { simulatedScope006Gates: SIM_ALL_SCOPE006 });

    const mergedResults = [
        ...w1Results.map((r) => ({ definitionId: r.definitionId, status: r.status, reasonCodes: r.reasonCodes ?? [], matchedAnchors: r.matchedAnchors ?? [] })),
        ...scopeBatch.results.map((r) => ({ definitionId: r.definitionId, status: r.structuralStatus, reasonCodes: r.reasonCodes ?? [], matchedAnchors: [] })),
    ];
    const setSimul = analyzeFormationSet(mergedResults);

    const chartP3 = castEngineChart(PHASE4_RELEASED_P3_FORMATION_FIXTURES[0].positiveInput);
    const prepP3 = prepareFormationChart({ chart: chartP3, provenance: { kind: 'ENGINE_CAST' } });
    const v1Batch = evaluateFormationBatch(FORMATION_DEFINITIONS_V1.map((d) => d.definitionId), prepP3.handle, { sources });
    const v1Set = analyzeFormationSet(v1Batch.results);

    const allFxRules = [...FORMATION_EXCLUSIONS_V1, ...FORMATION_EXCLUSIONS_EXT_V2];
    const fxProbes = [];
    for (const rule of allFxRules) {
        const probeRes = analyzeFormationSet([
            { definitionId: rule.left, status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
            { definitionId: rule.right, status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
        ]);
        const check = [...probeRes.exclusionChecks, ...probeRes.interactions.extendedExclusionChecks].find(
            (c) => c.exclusionId === rule.exclusionId,
        );
        const bothInUnresolved = probeRes.interactions.unresolvedConflicts.includes(rule.left)
            && probeRes.interactions.unresolvedConflicts.includes(rule.right);
        fxProbes.push({
            exclusionId: rule.exclusionId,
            violatedDetected: check?.state === 'VIOLATED',
            bothPreservedWithoutWinner: bothInUnresolved && probeRes.precedence === 'NONE' && probeRes.netting === false,
        });
    }

    const realViolations = [...v1Set.exclusionChecks, ...v1Set.interactions.extendedExclusionChecks, ...setSimul.exclusionChecks, ...setSimul.interactions.extendedExclusionChecks]
        .filter((c) => c.state === 'VIOLATED');

    const checks = {
        simultaneousQualifyingFormationsWithoutPrecedenceOrNetting: (
            setSimul.interactions.simultaneousQualifying.includes('W3-PURE-05-DINGGUI-18')
            && setSimul.interactions.simultaneousQualifying.includes('W3-GATED-03-COMBO_45')
            && setSimul.precedence === 'NONE'
            && setSimul.netting === false
            && setSimul.interpretationAllowed === false
        ),
        realChartsExhibitZeroFxViolations: realViolations.length === 0 && v1Batch.valid === true,
        all8MutualExclusionRulesFx01ToFx08Enforced: (
            allFxRules.length === 8
            && fxProbes.length === 8
            && fxProbes.every((p) => p.violatedDetected && p.bothPreservedWithoutWinner)
        ),
    };

    return {
        dimensionId: 'D04_MULTI_FORMATIONS_AND_FX_EXCLUSIONS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            simultaneousQualifyingCount: setSimul.interactions.simultaneousQualifying.length,
            fxRulesVerifiedCount: fxProbes.length,
            realChartFxViolationCount: realViolations.length,
        },
    };
}

function runD05ContradictorySupportingEvidence(authority, v3Runtime) {
    const cbChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker);
    const cbDeep = evaluateDeepStarPalaceInteractions(cbChart);
    const cbPalaceIds = cbDeep.chartSummary?.coexistingCatalystBreakerPalaces ?? [];
    const cbInvariantsOk = cbPalaceIds.length >= 1 && cbPalaceIds.every((pid) => {
        const cb = cbDeep.byPalace[pid]?.dimensions?.catalystsAndBreakers;
        return Boolean(
            cb
            && cb.hasCatalysts === true
            && cb.hasBreakers === true
            && cb.simultaneousPresence === true
            && cb.coexistenceState === 'BOTH_CATALYSTS_AND_BREAKERS_PRESENT'
            && cb.bothSidesPreserved === true
            && cb.netting === false
            && cb.scoring === 'NONE'
            && cb.winner === null,
        );
    });

    const cvChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.vcdMenhCoexisting);
    const syn = buildReleasedChartSynthesis(cvChart, {
        v3Runtime,
        supportingRuntime: defaultSupportingStarRelease,
        authority,
    });
    const counterGroups = syn.wholeChart?.countervailingGroups ?? [];
    const adverseEv = (syn.wholeChart?.evidenceIndex ?? []).filter(
        (e) => e.sourcePolarity === 'unfavourable' || e.sourcePolarity === 'mixed',
    );
    const groupsPreservedOk = counterGroups.length >= 1 && counterGroups.every(
        (g) => g.bothSidesKept === true && g.netting === false && g.winner === null,
    );
    const evIdx = syn.wholeChart?.evidenceIndex ?? [];
    const palaceAdverseUnits = new Set(
        (syn.palaces ?? []).flatMap((p) => (p.evidence ?? [])
            .filter((e) => e.sourcePolarity === 'unfavourable' || e.sourcePolarity === 'mixed')
            .map((e) => e.unitId)),
    );
    const allAdverseCited = adverseEv.length >= 1 && adverseEv.every(
        (u) => evIdx.some((eu) => eu.unitId === u.unitId) && palaceAdverseUnits.has(u.unitId),
    );
    const attributionCompleteOk = evIdx.length >= 1 && evIdx.every(
        (eu) => typeof eu.sourceAttribution === 'string' && eu.sourceAttribution.length > 0
            && typeof eu.attributionVi === 'string' && eu.attributionVi.length > 0
            && typeof eu.sourceDisclosureVi === 'string' && eu.sourceDisclosureVi.length > 0,
    );

    const checks = {
        deepStarPalaceCoexistingCatalystsAndBreakersPreserved: cbInvariantsOk,
        releasedSynthesisCountervailingGroupsKeepBothSides: syn.ok === true && groupsPreservedOk,
        adverseUnitsPreservedWithoutDropOrNetting: allAdverseCited && syn.wholeChart?.method === 'NONE' && attributionCompleteOk,
    };

    return {
        dimensionId: 'D05_CONTRADICTORY_SUPPORTING_EVIDENCE',
        passed: exactAnd(checks),
        checks,
        metrics: {
            coexistingCatalystBreakerPalacesCount: cbPalaceIds.length,
            countervailingGroupCount: counterGroups.length,
            adverseEvidenceCount: adverseEv.length,
        },
    };
}

function runD06VoChinhDieuVcd(authority) {
    const cleanChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.vcdCleanTuTuc);
    const cleanSnap = sha256Canonical(cleanChart);
    const targetTrietChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.vcdTargetTrietTuTuc);
    const oppTrietChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.vcdOppositeTrietTuTuc);
    const occChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.vcdOccupiedTuTuc);
    const menhVcdChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.vcdMenhCoexisting);

    const cleanRes = evaluateSharedVcdD51A(cleanChart, authority);
    const targetTrietRes = evaluateSharedVcdD51A(targetTrietChart, authority);
    const oppTrietRes = evaluateSharedVcdD51A(oppTrietChart, authority);
    const occRes = evaluateSharedVcdD51A(occChart, authority);
    const noAuthRes = evaluateSharedVcdD51A(cleanChart, null);
    const simAuthRes = evaluateSharedVcdD51A(cleanChart, createSimulatedAdoption([DK.D5_1A]));
    const deepVcdRes = evaluateDeepStarPalaceInteractions(menhVcdChart);

    const nonTuTucAllHeld = Object.values(cleanRes.nonTuTucScopes ?? {}).every(
        (sc) => sc.status === 'WITHHELD' && sc.reason === 'OUT_OF_D5_1A_SCOPE' && sc.borrowedStarsMutateOccupancy === false,
    );
    const deepVcdMirrorClean = deepVcdRes.chartSummary?.vcdPalaceIds?.length >= 2
        && deepVcdRes.borrowedStarsMutateOccupancy === false
        && deepVcdRes.chartSummary.vcdPalaceIds.every((pid) => {
            const opp = deepVcdRes.byPalace[pid]?.dimensions?.oppositeAndVcdMirror;
            return Boolean(
                opp
                && opp.isVcd === true
                && Array.isArray(opp.occupyingMajorStarIds)
                && opp.occupyingMajorStarIds.length === 0
                && opp.borrowedStarsMutateOccupancy === false
                && opp.vcdStructuralMirror?.borrowedForStructuralReferenceOnly === true
                && opp.vcdStructuralMirror?.oppositeStemBorrowed === false
                && opp.vcdStructuralMirror?.brightnessAtEmptyBranch === 'NOT_EVALUATED',
            );
        });

    const checks = {
        cleanTuTucD51ABorrowingContextNonMutating: (
            cleanRes.authorityActive === true
            && cleanRes.status === 'BORROWING_CONTEXT_ONLY'
            && cleanRes.invariants.borrowedStarsMutateOccupancy === false
            && cleanRes.invariants.oppositeStemBorrowed === false
            && cleanRes.invariants.brightnessAtEmptyBranch === 'NOT_EVALUATED'
            && cleanRes.invariants.childCountPredictionAllowed === false
            && cleanRes.invariants.fabricatedProseAllowed === false
            && cleanRes.proseAllowed === false
            && cleanRes.publication === 'WITHHELD'
            && sha256Canonical(cleanChart) === cleanSnap
        ),
        nonTuTucAndChildCountStayWithheld: (
            nonTuTucAllHeld
            && cleanRes.d5S1bChildCountScope?.status === 'WITHHELD'
            && cleanRes.d5S1bChildCountScope?.childCountPrediction === null
        ),
        tuanTrietTargetAndOppositeHoldUnresolved: (
            targetTrietRes.status === 'UNRESOLVED' && targetTrietRes.reason === 'TUAN_TRIET_UNCERTAINTY'
            && oppTrietRes.status === 'UNRESOLVED' && oppTrietRes.reason === 'TUAN_TRIET_UNCERTAINTY'
            && targetTrietRes.borrowedContext.length === 0
            && oppTrietRes.borrowedContext.length === 0
        ),
        occupiedTuTucAndMissingAuthorityHandledCorrectly: (
            occRes.status === 'NOT_APPLICABLE'
            && noAuthRes.status === 'UNRESOLVED_AUTHORITY'
            && simAuthRes.status === 'UNRESOLVED_AUTHORITY'
        ),
        deepStarPalaceVcdMirrorPreservesZeroOccupancyMutation: deepVcdMirrorClean,
    };

    return {
        dimensionId: 'D06_VO_CHINH_DIEU_VCD',
        passed: exactAnd(checks),
        checks,
        metrics: {
            cleanBorrowedContextCount: cleanRes.borrowedContext?.length ?? 0,
            menhVcdChartVcdPalacesCount: deepVcdRes.chartSummary?.vcdPalaceIds?.length ?? 0,
        },
    };
}

function runD07TuHoaPhiTinhCrossSchoolIsolation(authority) {
    let all10StemsOk = true;
    let totalDisputedSlotsObserved = 0;
    let thatSatHoaCount = 0;

    for (const st of PHASE4_TEN_STEM_FIXTURES) {
        const res = evaluateSharedTuHoaPhiTinh(st.input, { authority });
        const natal = res.natalTuHoaAndSongLoc;
        const graph = res.phiTinhTopologyGraph;
        const ln = res.laiNhanStructural;

        const slots = natal?.natalSlots ?? [];
        const disputedRows = slots.filter((s) => !s.b3Unanimous || s.extendedSecondaryDisputed);
        const expectedDisputed = [...st.disputedKeys].sort();
        const actualDisputed = disputedRows.map((d) => `${d.stemName}:${d.hoaSlot}`).sort();
        const disputedAllNullCarrier = disputedRows.every(
            (d) => d.slotStatus === 'UNRESOLVED_OR_GATED'
                && d.carrierStarId === null
                && Array.isArray(d.b3DistinctCarriers)
                && (d.b3DistinctCarriers.length >= 2 || d.extendedSecondaryDisputed),
        );
        const slotsThatSat = slots.filter((s) => s.carrierStarId === 'that_sat').length;
        thatSatHoaCount += slotsThatSat;
        totalDisputedSlotsObserved += actualDisputed.length;

        const graphOk = graph?.ok === true
            && graph.nodeCount === 12
            && graph.edgeCount === 48
            && graph.topologyOnly === true
            && graph.semanticProseAuthorized === false;
        const laiNhanOk = ln?.ok === true
            && ln.schoolsMerged === false
            && ln.schools?.nam_phai_toan_thu?.applicability === 'ABSENT_NOT_USED'
            && ln.schools?.trung_chau_three_plate?.applicability === 'ABSENT_REPLACED_BY_THREE_PLATE'
            && ln.schools?.bac_phai_kham_thien?.laiNhanProjected === true;

        if (!res.ok || slots.length !== 4 || !isDeepStrictEqual(actualDisputed, expectedDisputed) || !disputedAllNullCarrier || !graphOk || !laiNhanOk) {
            all10StemsOk = false;
        }
    }

    const nonNatalTiming = evaluateSharedTuHoaPhiTinh(PHASE4_TEN_STEM_FIXTURES[0].input, { authority, timing: 'DAI_HAN' });
    const nonNatalLayer = evaluateSharedTuHoaPhiTinh(PHASE4_TEN_STEM_FIXTURES[0].input, { authority, layer: 'LUU_NIEN' });
    const mp = evaluateMultiPlatePhiTinhInteractions(PHASE4_TEN_STEM_FIXTURES[6].input, { viewDate: { day: 15, month: 6, year: 2026 } });

    const checks = {
        all10StemsEvaluatedWith6DisputedSlotsFailClosed: all10StemsOk && totalDisputedSlotsObserved === 6,
        thatSatZeroTuHoaSlots: thatSatHoaCount === 0,
        nonNatalTuHoaStrictlyWithheld: (
            nonNatalTiming.ok === false
            && nonNatalTiming.status === 'WITHHELD'
            && nonNatalTiming.reasonCode === 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10'
            && nonNatalLayer.ok === false
            && nonNatalLayer.status === 'WITHHELD'
            && nonNatalLayer.reasonCode === 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10'
        ),
        multiPlate4SchoolsIsolatedWithoutWinner: (
            mp.ok === true
            && isDeepStrictEqual([...mp.crossSchoolComparison.schools], [...MULTI_PLATE_SCHOOL_IDS])
            && mp.crossSchoolComparison.winner === null
            && mp.crossSchoolComparison.decisionOutcome === 'AI_NO_DECISION'
            && mp.temporalActivation === 'BLOCKED_UNADOPTED'
        ),
    };

    return {
        dimensionId: 'D07_TU_HOA_PHI_TINH_CROSS_SCHOOL_ISOLATION',
        passed: exactAnd(checks),
        checks,
        metrics: {
            stemsEvaluatedCount: PHASE4_TEN_STEM_FIXTURES.length,
            disputedSlotsFailClosedCount: totalDisputedSlotsObserved,
            multiPlateSchoolsCount: mp.crossSchoolComparison?.schools?.length ?? 0,
        },
    };
}

function runD08NatalVsTemporalContradictionsAndHolds(authority) {
    const view2026 = { day: 15, month: 6, year: 2026 };
    const preTetReq = { date: { day: 16, month: 2, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' };
    const tetReq = { date: { day: 17, month: 2, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' };
    const view2026Req = { date: view2026, timezone: 'Asia/Ho_Chi_Minh' };

    const dispPre = evaluateSharedTemporalDisplay(PHASE4_KEY_COHORT_FIXTURES.canhMenhBranch7, preTetReq, { authority });
    const dispTet = evaluateSharedTemporalDisplay(PHASE4_KEY_COHORT_FIXTURES.canhMenhBranch7, tetReq, { authority });
    const envMain = buildSharedTemporalIntelligenceEnvelope(PHASE4_KEY_COHORT_FIXTURES.canhMenhBranch7, view2026Req, { authority });
    const envLeap = buildSharedTemporalIntelligenceEnvelope(PHASE4_KEY_COHORT_FIXTURES.leapDay3Natal, view2026Req, { authority });
    const envPost12 = evaluateSharedTemporalDisplay(
        PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker,
        { date: view2026, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 130 },
        { authority },
    );

    const overlayDerived = evaluatePhase4MultiPlateTemporalOverlay(PHASE4_KEY_COHORT_FIXTURES.derivedMajorHit, view2026);
    const overlay12th = evaluatePhase4MultiPlateTemporalOverlay(PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker, view2026, { nominalAge: 123 });
    const overlayPreCuc = evaluatePhase4MultiPlateTemporalOverlay(PHASE4_KEY_COHORT_FIXTURES.canhMenhBranch7, view2026, { nominalAge: 1 });
    const pilotDiag = evaluateTemporalPilotOnChart(PHASE4_KEY_COHORT_FIXTURES.derivedMajorHit, { viewDate: view2026 }, { includeMultiPlateDiagnostic: true });
    const m7Ver = verifyM7TemporalAuthorityAndConventions(PHASE4_KEY_COHORT_FIXTURES.derivedMajorHit, { viewDate: view2026, nominalAge: 43 }, { includeMultiPlateDiagnostic: true });

    const condIds = envMain.temporalAssessment?.changedStructuralConditions?.map((c) => c.conditionId) ?? [];
    const envBytes = Buffer.byteLength(JSON.stringify(envMain), 'utf8');

    const checks = {
        preTetVsTetLunarBoundaryVerified: (
            dispPre.ok === true && dispPre.luuThaiTue?.viewingLunarYear === 2025 && dispPre.luuThaiTue?.branchId === 6
            && dispTet.ok === true && dispTet.luuThaiTue?.viewingLunarYear === 2026 && dispTet.luuThaiTue?.branchId === 7
        ),
        sharedTemporalEnvelopeHoldsAndContradictionsPreserved: (
            envMain.ok === true
            && envBytes <= SHARED_TEMPORAL_DISPLAY_MAX_BYTES
            && envMain.tieuVanHold?.status === 'WITHHELD_NOT_ADOPTED'
            && envMain.dauQuanHold?.status === 'BLOCKED'
            && envMain.nguyetHanHold?.status === 'BLOCKED'
            && envMain.temporalAssessment?.relevantPeriod?.daiVanCandidates?.winner === null
            && condIds.includes('LTT_COINCIDES_NATAL_MENH')
            && condIds.includes('DV1_VS_DV4_BRANCH_DIVERGENCE')
            && envMain.temporalAssessment?.governance?.periodRelabelOfNatalUnits === 'FORBIDDEN'
            && envMain.temporalAssessment?.governance?.datedEvents === 'FORBIDDEN'
        ),
        leapDay1To14AndPreCucAndPost12thDecadeBounded: (
            envLeap.ok === true
            && envLeap.dv5Parallel?.dv1Candidate?.reason === 'CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED'
            && overlayPreCuc.ok === true && overlayPreCuc.layers?.DAI_VAN?.boundsStatus === 'BEFORE_FIRST_PERIOD_PRE_CUC'
            && overlay12th.ok === true && overlay12th.layers?.DAI_VAN?.boundsStatus === 'IN_RANGE' && overlay12th.view?.ageOrigin === 'EXPLICIT_OVERRIDE'
            && overlayDerived.ok === true && overlayDerived.view?.ageOrigin === 'VIEW_DATE_DERIVED'
            && envPost12.ok === true && envPost12.dv5Parallel?.daiVanBoundsStatus === 'AFTER_LAST_PERIOD_POST_12TH_DECADE'
        ),
        temporalPilotAndM7VerificationPreserveContradictionsAndZeroDatedEvents: (
            pilotDiag.ok === true
            && pilotDiag.contradictionPreservation === true
            && isDeepStrictEqual(pilotDiag.tieuVanHold, TIEU_VAN_HOLD)
            && m7Ver.ok === true
            && datedEventProblems(envMain).length === 0
            && findDatedEventProblems(envMain).length === 0
            && datedEventProblems(pilotDiag).length === 0
            && datedEventProblems(m7Ver).length === 0
        ),
    };

    return {
        dimensionId: 'D08_NATAL_VS_TEMPORAL_CONTRADICTIONS_AND_HOLDS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            sharedTemporalEnvelopeBytes: envBytes,
            maxBudgetBytes: SHARED_TEMPORAL_DISPLAY_MAX_BYTES,
        },
    };
}

function runD09CalendarAndBirthHourUncertainty(authority) {
    const baseBirth = PHASE4_KEY_COHORT_FIXTURES.canhMenhBranch7;
    const baseChart = castEngineChart(baseBirth);
    const uncertainDates = b3LunarYearUncertainDates();
    const view2026Req = { date: { day: 15, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' };

    let allUncertainLunarDatesFailClosed = uncertainDates.length === 4;
    for (const iso of uncertainDates) {
        const [year, month, day] = iso.split('-').map(Number);
        const birthUnc = { day, month, year, hour: 8, gender: 1 };
        const t = evaluateSharedTuHoaPhiTinh(birthUnc, { authority });
        const s = evaluateSharedTinhHe60Deep(birthUnc, { authority });
        const env = buildSharedTemporalIntelligenceEnvelope(baseBirth, { date: { day, month, year }, timezone: 'Asia/Ho_Chi_Minh' }, { authority });
        const syn = buildPhase4WholeChartControlledSynthesis(birthUnc, { authority });
        if (t.ok || s.ok || env.ok || syn.ok) {
            allUncertainLunarDatesFailClosed = false;
        }
    }

    const boundary1967 = { day: 7, month: 7, year: 1967, hour: 8, gender: 1 };
    const dingpinPosChart = castEngineChart({ year: 1974, month: 1, day: 5, hour: 2, gender: 1 });
    const deepCalUnc = evaluateDeepStarPalaceInteractions({ ...baseChart, calendar: { certainty: 'BOUNDARY_UNCERTAIN' } });
    const tuHoa1967 = evaluateSharedTuHoaPhiTinh(boundary1967, { authority });
    const tinhHe1967 = evaluateSharedTinhHe60Deep(boundary1967, { authority });
    const syn1967 = buildPhase4WholeChartControlledSynthesis(boundary1967, { authority });
    const scope006Cal = evaluateScope006FormationReadiness('dingpin-08', dingpinPosChart, {
        calendarBoundaryUncertain: true,
        simulatedScope006Gates: SIM_ALL_SCOPE006,
    });

    const hourUnknownBirth = { ...baseBirth, hour: null, hourUnknown: true };
    const lateTyBirth = { ...baseBirth, hour: 23 };
    const canhGioMin0Birth = { ...baseBirth, hour: 1, minute: 0 };
    const canhGioFlagBirth = { ...baseBirth, hour: 7, canhGioBoundary: true };
    const lateTyOverrideBirth = { ...baseBirth, hour: 23, allowLateTySingleChartOverride: true };

    const hourUnknownChecks = [
        evaluateSharedTuHoaPhiTinh(hourUnknownBirth, { authority }),
        evaluateSharedTinhHe60Deep(hourUnknownBirth, { authority }),
        buildSharedTemporalIntelligenceEnvelope(hourUnknownBirth, view2026Req, { authority }),
        buildPhase4WholeChartControlledSynthesis(hourUnknownBirth, { authority }),
    ].every((r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === 'HOUR_UNKNOWN');

    const lateTyChecks = [
        evaluateSharedTuHoaPhiTinh(lateTyBirth, { authority }),
        evaluateSharedTinhHe60Deep(lateTyBirth, { authority }),
        buildSharedTemporalIntelligenceEnvelope(lateTyBirth, view2026Req, { authority }),
        buildPhase4WholeChartControlledSynthesis(lateTyBirth, { authority }),
    ].every((r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

    const canhGioChecks = [
        evaluateSharedTuHoaPhiTinh(canhGioMin0Birth, { authority }),
        evaluateSharedTuHoaPhiTinh(canhGioFlagBirth, { authority }),
        buildSharedTemporalIntelligenceEnvelope(canhGioMin0Birth, view2026Req, { authority }),
        buildPhase4WholeChartControlledSynthesis(canhGioFlagBirth, { authority }),
    ].every((r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');

    const lateTyOverrideBlocked = evaluateSharedTuHoaPhiTinh(lateTyOverrideBirth, { authority });
    const overlayLateTy = evaluatePhase4MultiPlateTemporalOverlay(lateTyBirth, { day: 15, month: 6, year: 2026 });

    const checks = {
        allUncertainLunarYearDatesFailClosed: allUncertainLunarDatesFailClosed,
        boundary1967AndChartCalendarFlagsFailClosed: (
            deepCalUnc.ok === false && deepCalUnc.status === 'UNRESOLVED'
            && tuHoa1967.ok === false && tuHoa1967.status === 'UNRESOLVED'
            && tinhHe1967.ok === false && tinhHe1967.status === 'UNRESOLVED'
            && syn1967.ok === false && syn1967.status === 'UNRESOLVED'
            && scope006Cal.structuralStatus === 'UNRESOLVED'
        ),
        hourUnknownFailClosedAcrossAllModules: hourUnknownChecks,
        lateTy23FailClosedAndOverrideRejected: (
            lateTyChecks
            && lateTyOverrideBlocked.ok === false
            && lateTyOverrideBlocked.status === 'BLOCKED'
            && lateTyOverrideBlocked.reasonCode === 'LATE_TY_OVERRIDE_FORBIDDEN'
            && overlayLateTy.outcome === 'UNRESOLVED'
        ),
        canhGioBoundaryFailClosedAcrossAllModules: canhGioChecks,
    };

    return {
        dimensionId: 'D09_CALENDAR_AND_BIRTH_HOUR_UNCERTAINTY',
        passed: exactAnd(checks),
        checks,
        metrics: {
            uncertainLunarDatesTestedCount: uncertainDates.length,
        },
    };
}

function runD10CrossPalaceDeepAndRuleBasis(authority, v3Runtime) {
    const menhNotThanChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.menhNotThan);
    const derivedChart = castEngineChart(PHASE4_KEY_COHORT_FIXTURES.derivedMajorHit);

    const deep12 = evaluateDeepStarPalaceInteractions(menhNotThanChart);
    const thanOverlay = evaluatePalaceDeepInteractions(menhNotThanChart, 'than');

    const derivedPalace = evaluatePalaceDeepInteractions(derivedChart, 'tai_bach');
    const derivedMc = derivedPalace.dimensions.epistemicRuleBasis.majorStarClassifications.find((m) => m.starId === 'that_sat');

    const explicitOverridePalace = evaluatePalaceDeepInteractions(derivedChart, 'tai_bach', {
        explicitCellKeys: new Set(['that_sat:tai_bach']),
    });
    const explicitMc = explicitOverridePalace.dimensions.epistemicRuleBasis.majorStarClassifications.find((m) => m.starId === 'that_sat');

    const all8DerivedClassifyCorrectly = DERIVED_MAJOR_UNIT_IDS.every(
        (uid) => classifyMajorContextualRuleBasis({ unitId: uid }) === 'derived_rule'
            && classifyUnitRuleBasis({ unitId: uid, hostCategory: 'chinh_tinh' }).ruleBasis === 'derived_rule',
    );

    const precedenceCheck = resolveMajorCellEffectiveBasis([
        { unitId: 'P2:that_sat:tai_bach:1', servedUnder: [DERIVED_MAJOR_DECISION_KEY] },
        { unitId: 'P2:that_sat:tai_bach:2', servedUnder: [] },
    ]);
    const derivedOnlyCheck = resolveMajorCellEffectiveBasis([
        { unitId: 'P2:that_sat:tai_bach:1', servedUnder: [DERIVED_MAJOR_DECISION_KEY] },
    ]);

    // Check live V3 runtime synthesis tags served derived major units properly
    const synDerived = buildReleasedChartSynthesis(derivedChart, {
        v3Runtime,
        supportingRuntime: defaultSupportingStarRelease,
        authority,
    });
    const servedDerivedUnits = (synDerived.wholeChart?.evidenceIndex ?? []).filter(
        (e) => e.ruleBasis === 'derived_rule' && e.isDerivedMajorRule === true,
    );

    const checks = {
        prioritizedAndSecondary12PalaceOrderingPreserved: (
            deep12.schema === DEEP_STAR_PALACE_INTERACTIONS_SCHEMA
            && deep12.palaceCount === 12
            && isDeepStrictEqual([...PRIORITIZED_PALACES, ...SECONDARY_PALACES], deep12.palaces.map((p) => p.palaceId))
        ),
        menhNotThanDistinctionEnforced: (
            thanOverlay.isThanOverlay === true
            && thanOverlay.isThan === true
            && thanOverlay.palaceId !== 'menh'
            && thanOverlay.dimensions.epistemicRuleBasis.menhVsThanDistinction.menhThanCoLocated === false
            && thanOverlay.dimensions.epistemicRuleBasis.menhVsThanDistinction.thanIsOverlayNot13thPalace === true
            && deep12.menhEqualsThan === false
            && deep12.governsEqualsOccupies === false
        ),
        all8DerivedMajorUnitsClassifiedAsDerivedRuleNeverClassical: all8DerivedClassifyCorrectly,
        explicitRuleSupersedesDerivedRule: (
            derivedMc?.isDerivedMajorCell === true
            && derivedMc?.ruleBasis === 'derived_rule'
            && derivedMc?.derivedDecisionKey === DERIVED_MAJOR_DECISION_KEY
            && explicitMc?.ruleBasis === 'explicit_rule'
            && explicitMc?.explicitRulePresent === true
            && precedenceCheck.ruleBasis === 'explicit_rule'
            && precedenceCheck.suppressedDerivedCount === 1
            && derivedOnlyCheck.ruleBasis === 'derived_rule'
            && servedDerivedUnits.length >= 1
        ),
    };

    return {
        dimensionId: 'D10_CROSS_PALACE_DEEP_INTERPRETATION_AND_RULE_BASIS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            derivedMajorUnitIdsCount: DERIVED_MAJOR_UNIT_IDS.length,
            servedDerivedMajorUnitsOnChart: servedDerivedUnits.length,
        },
    };
}

function runD11WholeChartSynthesisAndAdversarialHardening(authority, v3Runtime, v3Info) {
    const birthGiap = PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker;
    const birthCanh = PHASE4_KEY_COHORT_FIXTURES.vcdOccupiedTuTuc;
    const view2026 = { day: 15, month: 6, year: 2026 };
    const withheldIdSet = new Set(v3Info.withheldCandidateIds);

    // 1. Default-off bit-identical vs opt-in parity + M6 envelope isolation
    const pipeBase = evaluateWholeChartPipeline(birthGiap, { viewDate: view2026 });
    const pipeDef = evaluateWholeChartPipelineWithPhase4(birthGiap, { viewDate: view2026 });
    const pipeFalse = evaluateWholeChartPipelineWithPhase4(birthGiap, { viewDate: view2026, includePhase4WholeChartIntelligence: false });
    const pipeOptIn = evaluateWholeChartPipelineWithPhase4(birthGiap, {
        viewDate: view2026,
        includePhase4WholeChartIntelligence: true,
        authority,
        v3Runtime,
    });

    const bridgeBase = buildM6EvidenceBridgeSync(birthGiap);
    const bridgeDef = buildM6EvidenceBridgeWithPhase4(birthGiap);
    const bridgeFalse = buildM6EvidenceBridgeWithPhase4(birthGiap, { includePhase4WholeChartIntelligence: false });
    const bridgeOptIn = buildM6EvidenceBridgeWithPhase4(birthGiap, {
        includePhase4WholeChartIntelligence: true,
        multiPlateObservation: { viewDate: view2026 },
        authority,
        v3Runtime,
    });
    const bridgeIso = verifyM6EnvelopeIsolation(bridgeOptIn);

    // 2. Shared Phase 4 Whole-Chart Intelligence + Controlled Seven Themes + Private Synthesis parity
    const chartGiap = castEngineChart(birthGiap);
    const chartFreezeSnap = sha256Canonical(chartGiap);
    deepFreeze(chartGiap);

    const relSyn1 = buildReleasedChartSynthesis(chartGiap, {
        v3Runtime,
        supportingRuntime: defaultSupportingStarRelease,
        authority,
    });
    const relSyn2 = buildReleasedChartSynthesis(chartGiap, {
        v3Runtime,
        supportingRuntime: defaultSupportingStarRelease,
        authority,
    });
    const directP4 = buildPhase4WholeChartIntelligence({
        chart: chartGiap,
        birth: birthGiap,
        palaces: relSyn1.palaces,
        evidenceIndex: relSyn1.wholeChart.evidenceIndex,
        formationLinkage: relSyn1.wholeChart.formationLinkage,
        vcdStructuralEvidence: relSyn1.vcdStructuralEvidence,
        axes6Plus1: relSyn1.wholeChart.axes6Plus1,
        d4Entailment: relSyn1.d4Entailment,
        authority,
    });
    const directThemes = buildControlledSevenThemesSynthesis({
        chart: chartGiap,
        birth: birthGiap,
        palaces: relSyn1.palaces,
        evidenceIndex: relSyn1.wholeChart.evidenceIndex,
        starSystem60Deep: directP4.starSystem60Deep,
        formationLifecycle86: directP4.formationLifecycle86,
        tuHoaAndPhiTinhTopology: directP4.tuHoaAndPhiTinhTopology,
        temporalBoundaryLocks: directP4.temporalBoundaryLocks,
        vcdStructuralEvidence: relSyn1.vcdStructuralEvidence,
        axes6Plus1: relSyn1.wholeChart.axes6Plus1,
        crossSchoolDisagreements: directP4.crossSchoolDisagreements,
        unknownPropagation: directP4.unknownPropagation,
        authority,
    });

    const p4Ctrl1 = buildPhase4WholeChartControlledSynthesis(birthGiap, { authority, v3Runtime, viewDate: view2026 });
    const p4Ctrl2 = buildPhase4WholeChartControlledSynthesis(birthGiap, { authority, v3Runtime, viewDate: view2026 });
    const p4Audit = auditPhase4WholeChartControlledSynthesis(p4Ctrl1);

    // 3. Immutability check across frozen chart
    const deepAfterFreeze = evaluateDeepStarPalaceInteractions(chartGiap);
    const tinhHeAfterFreeze = evaluateSharedTinhHe60Deep(chartGiap, { authority });
    const tuHoaAfterFreeze = evaluateSharedTuHoaPhiTinh(chartGiap, { authority });
    const chartFreezeAfterSha = sha256Canonical(chartGiap);

    // 4. PII sentinel check
    const piiChart = { ...chartGiap, input: { ...chartGiap.input, name: PII_SENTINEL_NAME } };
    const piiSyn = buildReleasedChartSynthesis(piiChart, { v3Runtime, supportingRuntime: defaultSupportingStarRelease, authority });
    const piiDeep = evaluateDeepStarPalaceInteractions(piiChart);
    const piiTemporal = buildSharedTemporalIntelligenceEnvelope({ ...birthCanh, name: PII_SENTINEL_NAME }, { date: view2026, timezone: 'Asia/Ho_Chi_Minh' }, { authority });

    // 5. Authority integrity (null, simulated, forged, spoofed)
    const simAuth = createSimulatedAdoption([DK.D4_A, DK.D4_ENTAILMENT_V1, DK.D7_LN1, DK.OD_D3_TUHOA_AB, DK.OD_TINHHE_DERIVED_01, DK.D5_1A]);
    const forgedAuth = { kind: 'b3-domain-contract-authority', mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false, decisions: [DK.OD_TINHHE_DERIVED_01] };
    const authorityFailClosedOk = [null, simAuth, forgedAuth].every((badAuth) => {
        const c = buildPhase4WholeChartControlledSynthesis(birthGiap, { authority: badAuth });
        const t = buildSharedTemporalIntelligenceEnvelope(birthGiap, { date: view2026, timezone: 'Asia/Ho_Chi_Minh' }, { authority: badAuth });
        const g = evaluateSharedTuHoaPhiTinh(birthGiap, { authority: badAuth });
        return c.ok === false && c.status === 'UNRESOLVED_AUTHORITY' && t.ok === false && t.status === 'UNRESOLVED_AUTHORITY' && g.ok === false && g.status === 'UNRESOLVED_AUTHORITY';
    });

    // 6. Hostile extractPhase4OptInFlag & hostile JS payload controls
    let trapHits = 0;
    const proxyOpts = new Proxy({ includePhase4WholeChartIntelligence: true }, {
        get() { trapHits += 1; return true; },
        ownKeys() { trapHits += 1; return ['includePhase4WholeChartIntelligence']; },
        getOwnPropertyDescriptor() { trapHits += 1; return { value: true, enumerable: true, configurable: true }; },
    });
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'includePhase4WholeChartIntelligence', {
        enumerable: true,
        get() { trapHits += 1; return true; },
    });
    const nonEnumOpts = {};
    Object.defineProperty(nonEnumOpts, 'includePhase4WholeChartIntelligence', {
        value: true,
        enumerable: false,
    });
    const protoInheritedOpts = Object.create({ includePhase4WholeChartIntelligence: true });
    const symbolOpts = { [Symbol('evil')]: true, includePhase4WholeChartIntelligence: true };
    const protoKeyOpts = JSON.parse('{"includePhase4WholeChartIntelligence":true,"__proto__":{"p4Polluted":true}}');
    const constructorKeyOpts = { includePhase4WholeChartIntelligence: true, constructor: {} };
    const prototypeKeyOpts = { includePhase4WholeChartIntelligence: true, prototype: {} };
    const tooManyKeysOpts = Object.fromEntries(Array.from({ length: 65 }, (_, idx) => [`k${idx}`, idx]));
    const nonBoolOpts = { includePhase4WholeChartIntelligence: 'true' };

    const hostileOptionCases = [
        null,
        [],
        'true',
        42,
        proxyOpts,
        getterOpts,
        nonEnumOpts,
        protoInheritedOpts,
        symbolOpts,
        protoKeyOpts,
        constructorKeyOpts,
        prototypeKeyOpts,
        tooManyKeysOpts,
        nonBoolOpts,
    ];
    const optInHardeningOk = hostileOptionCases.every((badOpt) => {
        const ext = extractPhase4OptInFlag(badOpt);
        const pRes = evaluateWholeChartPipelineWithPhase4(birthGiap, badOpt);
        const bRes = buildM6EvidenceBridgeWithPhase4(birthGiap, badOpt);
        return (
            ext.ok === false && ext.reasonCode === 'INVALID_OPTIONS'
            && pRes.ok === false && pRes.reasonCode === 'INVALID_OPTIONS' && pRes.publication === 'WITHHELD'
            && bRes.ok === false && bRes.reasonCode === 'INVALID_OPTIONS' && bRes.publication === 'WITHHELD'
        );
    });

    const circularChart = { kind: 'circular' };
    circularChart.self = circularChart;
    const sparseChart = new Array(12);
    const hostileChartOk = [proxyOpts, getterOpts, circularChart, sparseChart, protoKeyOpts].every((badChart) => {
        const dRes = evaluateDeepStarPalaceInteractions(badChart);
        const p4Res = buildPhase4WholeChartControlledSynthesis(badChart, { authority });
        const mpRes = evaluateMultiPlatePhiTinhInteractions(badChart, { viewDate: view2026 });
        return dRes.ok === false && p4Res.ok === false && mpRes.ok === false;
    });

    // 7. Zero leaks (Han, local path, PII, WITHHELD candidates, forbidden evaluative keys, dated events)
    const phase4DatedTargets = [
        relSyn1.phase4WholeChartIntelligence,
        directP4,
        directThemes,
        p4Ctrl1,
        pipeOptIn.layers.layer4.phase4WholeChartIntelligence,
        bridgeOptIn.experimentalStructuralEnvelope.phase4WholeChartIntelligence,
        piiDeep,
        piiTemporal,
    ];
    const phase4AuditTargets = [relSyn1.palaces, piiSyn.palaces, ...phase4DatedTargets];
    const piiAndPathTargets = [pipeOptIn, bridgeOptIn, piiSyn, ...phase4AuditTargets];
    const serializedTargets = JSON.stringify([relSyn1, directP4, p4Ctrl1, pipeOptIn.layers.layer4.phase4WholeChartIntelligence, bridgeOptIn.experimentalStructuralEnvelope.phase4WholeChartIntelligence]);
    const leakedWithheldIds = [...withheldIdSet].filter((cid) => serializedTargets.includes(cid));
    const safetyAudit = { hanHits: [], pathHits: [], sentinelHits: [] };
    const piiAndPathAudit = { hanHits: [], pathHits: [], sentinelHits: [] };
    const forbiddenKeyHits = [];
    let datedCount = 0;
    for (const target of phase4AuditTargets) {
        scanOutputSafety(target, PII_SENTINEL_NAME, '$', safetyAudit);
        collectForbiddenKeys(target, '$', forbiddenKeyHits);
    }
    for (const target of phase4DatedTargets) {
        datedCount += datedEventProblems(target).length + findDatedEventProblems(target).length;
    }
    for (const target of piiAndPathTargets) {
        scanOutputSafety(target, PII_SENTINEL_NAME, '$', piiAndPathAudit);
    }

    const checks = {
        defaultOffBitIdenticalVsOptIn: (
            isDeepStrictEqual(pipeBase, pipeDef)
            && isDeepStrictEqual(pipeDef, pipeFalse)
            && pipeDef.layers.layer4.phase4WholeChartIntelligence === undefined
            && pipeOptIn.ok === true
            && pipeOptIn.layers.layer4.phase4WholeChartIntelligence?.schema === PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA
            && isDeepStrictEqual(bridgeBase, bridgeDef)
            && isDeepStrictEqual(bridgeDef, bridgeFalse)
            && bridgeDef.experimentalStructuralEnvelope.phase4WholeChartIntelligence === undefined
            && bridgeOptIn.ok === true
            && bridgeOptIn.experimentalStructuralEnvelope.phase4WholeChartIntelligence?.ok === true
            && bridgeIso.isolated === true
        ),
        traceCompletenessAndDeterministicDigests: (
            relSyn1.ok === true
            && relSyn1.synthesisDigest === relSyn2.synthesisDigest
            && isDeepStrictEqual(directP4.sevenThemes, directThemes)
            && directThemes.traceStatus === 'COMPLETE'
            && directThemes.all11DomainsCovered === true
            && directThemes.themeCount === 7
            && p4Ctrl1.ok === true
            && p4Ctrl1.synthesisDigestSha256 === p4Ctrl2.synthesisDigestSha256
            && p4Audit.ok === true
        ),
        frozenChartImmutabilityPreserved: (
            deepAfterFreeze.ok === true
            && tinhHeAfterFreeze.ok === true
            && tuHoaAfterFreeze.ok === true
            && chartFreezeAfterSha === chartFreezeSnap
        ),
        authorityIntegrityAndHostileInputsFailClosed: (
            authorityFailClosedOk
            && optInHardeningOk
            && hostileChartOk
            && trapHits === 0
            && ({}).p4Polluted === undefined
            && Object.hasOwn(Object.prototype, 'p4Polluted') === false
        ),
        zeroLeaksAndZeroEvaluativeOrDatedViolations: (
            v3Info.exactWithheldInventory
            && leakedWithheldIds.length === 0
            && safetyAudit.hanHits.length === 0
            && piiAndPathAudit.pathHits.length === 0
            && piiAndPathAudit.sentinelHits.length === 0
            && forbiddenKeyHits.length === 0
            && datedCount === 0
        ),
    };

    return {
        dimensionId: 'D11_WHOLE_CHART_SYNTHESIS_PARITY_AND_ADVERSARIAL_HARDENING',
        passed: exactAnd(checks),
        checks,
        metrics: {
            trapHits,
            leakedWithheldCount: leakedWithheldIds.length,
            hanHitsCount: safetyAudit.hanHits.length,
            pathHitsCount: piiAndPathAudit.pathHits.length,
            piiSentinelHitsCount: piiAndPathAudit.sentinelHits.length,
            forbiddenKeyHitsCount: forbiddenKeyHits.length,
            datedEventProblemsCount: datedCount,
        },
    };
}

// ---- Main Suite Runners ----

export function runPhase4GoldenAdversarialSuite(rawOptions = undefined) {
    if (arguments.length > 1) {
        return deepFreeze({
            ...GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
            ok: false,
            outcome: 'BLOCKED',
            reasonCode: 'INVALID_ARGUMENT_COUNT',
        });
    }

    const optCheck = inspectSafeOptions(rawOptions);
    if (!optCheck.ok) {
        return deepFreeze({
            ...GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
            ok: false,
            outcome: 'BLOCKED',
            reasonCode: optCheck.reasonCode,
            ...(optCheck.spoofKey ? { spoofKey: optCheck.spoofKey } : {}),
        });
    }

    const safeOpts = optCheck.value;
    const hasExplicitAuthority = Object.hasOwn(safeOpts, 'authority');
    const authority = hasExplicitAuthority
        ? safeOpts.authority
        : (getCachedPublishedDomainAuthority() ?? loadPublishedDomainAuthority());
    if (!isAuthenticDomainAuthority(authority)) {
        return deepFreeze({
            ...GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
            ok: false,
            outcome: 'BLOCKED',
            status: 'UNRESOLVED_AUTHORITY',
            reasonCode: 'UNRESOLVED_AUTHORITY',
        });
    }

    const v3Runtime = safeOpts.v3Runtime ?? defaultV3Release;
    if (typeof v3Runtime?.interpretIdentified !== 'function' || typeof v3Runtime?.authorizedSelections !== 'function') {
        return deepFreeze({
            ...GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
            ok: false,
            outcome: 'BLOCKED',
            reasonCode: 'INVALID_V3_RUNTIME',
        });
    }

    const requestedDims = Array.isArray(safeOpts.dimensions) && safeOpts.dimensions.length > 0
        ? new Set(safeOpts.dimensions)
        : new Set(PHASE4_GOLDEN_DIMENSIONS);

    const heapBeforeBytes = process.memoryUsage().heapUsed;
    const corpus = buildPhase4GoldenChartCorpus();
    const orbitCharts = PHASE4_TWELVE_ORBIT_FIXTURES.map((f) => ({
        ...f,
        chart: castEngineChart(f.input),
    }));
    const v3Info = getV3ArtifactInfo();

    const resultsByDimension = {};
    if (requestedDims.has('D01_SIXTY_TINH_HE_12_ORBITS')) {
        resultsByDimension.D01_SIXTY_TINH_HE_12_ORBITS = runD01SixtyTinhHe12Orbits(orbitCharts, authority);
    }
    if (requestedDims.has('D02_P3_FORMATIONS_AND_SCOPE006_READINESS')) {
        resultsByDimension.D02_P3_FORMATIONS_AND_SCOPE006_READINESS = runD02P3FormationsAndScope006(v3Runtime, v3Info);
    }
    if (requestedDims.has('D03_THANH_PHA_BIEN_CUU_GIAI_86_LIFECYCLE')) {
        resultsByDimension.D03_THANH_PHA_BIEN_CUU_GIAI_86_LIFECYCLE = runD03ThanhPhaBienCuuGiai86Lifecycle();
    }
    if (requestedDims.has('D04_MULTI_FORMATIONS_AND_FX_EXCLUSIONS')) {
        resultsByDimension.D04_MULTI_FORMATIONS_AND_FX_EXCLUSIONS = runD04MultiFormationsAndFxExclusions();
    }
    if (requestedDims.has('D05_CONTRADICTORY_SUPPORTING_EVIDENCE')) {
        resultsByDimension.D05_CONTRADICTORY_SUPPORTING_EVIDENCE = runD05ContradictorySupportingEvidence(authority, v3Runtime);
    }
    if (requestedDims.has('D06_VO_CHINH_DIEU_VCD')) {
        resultsByDimension.D06_VO_CHINH_DIEU_VCD = runD06VoChinhDieuVcd(authority);
    }
    if (requestedDims.has('D07_TU_HOA_PHI_TINH_CROSS_SCHOOL_ISOLATION')) {
        resultsByDimension.D07_TU_HOA_PHI_TINH_CROSS_SCHOOL_ISOLATION = runD07TuHoaPhiTinhCrossSchoolIsolation(authority);
    }
    if (requestedDims.has('D08_NATAL_VS_TEMPORAL_CONTRADICTIONS_AND_HOLDS')) {
        resultsByDimension.D08_NATAL_VS_TEMPORAL_CONTRADICTIONS_AND_HOLDS = runD08NatalVsTemporalContradictionsAndHolds(authority);
    }
    if (requestedDims.has('D09_CALENDAR_AND_BIRTH_HOUR_UNCERTAINTY')) {
        resultsByDimension.D09_CALENDAR_AND_BIRTH_HOUR_UNCERTAINTY = runD09CalendarAndBirthHourUncertainty(authority);
    }
    if (requestedDims.has('D10_CROSS_PALACE_DEEP_INTERPRETATION_AND_RULE_BASIS')) {
        resultsByDimension.D10_CROSS_PALACE_DEEP_INTERPRETATION_AND_RULE_BASIS = runD10CrossPalaceDeepAndRuleBasis(authority, v3Runtime);
    }
    if (requestedDims.has('D11_WHOLE_CHART_SYNTHESIS_PARITY_AND_ADVERSARIAL_HARDENING')) {
        resultsByDimension.D11_WHOLE_CHART_SYNTHESIS_PARITY_AND_ADVERSARIAL_HARDENING = runD11WholeChartSynthesisAndAdversarialHardening(authority, v3Runtime, v3Info);
    }

    const heapAfterBytes = process.memoryUsage().heapUsed;
    const heapDeltaBytes = heapAfterBytes - heapBeforeBytes;
    const heapBoundedOk = heapDeltaBytes <= MAX_HEAP_DELTA_BYTES;

    const dimEntries = Object.values(resultsByDimension);
    const allDimensionsPassed = dimEntries.length > 0
        && dimEntries.every((d) => d.passed === true)
        && corpus.ok === true
        && corpus.baseGoldenCorpusPreservedCount === 106
        && heapBoundedOk;

    const payload = {
        ...GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
        ok: allDimensionsPassed,
        outcome: allDimensionsPassed ? 'EVALUATED_INERT_WITHHELD' : 'VERIFICATION_FAILED',
        baseGoldenCorpusPreservedCount: corpus.baseGoldenCorpusPreservedCount,
        corpusDigestSha256: corpus.corpusDigestSha256,
        dimensionsEvaluatedCount: dimEntries.length,
        allDimensionsPassed,
        heapBoundedOk,
        resultsByDimension,
    };

    const digestInputs = {
        ...payload,
        resultsByDimension: canonicalSort(resultsByDimension),
    };

    return deepFreeze({
        ...payload,
        heapDeltaBytes,
        suiteDigestSha256: sha256Canonical(digestInputs),
    });
}

export async function runPhase4GoldenAdversarialSuiteAsync(rawOptions = undefined) {
    if (arguments.length > 1) {
        return runPhase4GoldenAdversarialSuite(rawOptions, arguments[1]);
    }
    const syncRes = runPhase4GoldenAdversarialSuite(rawOptions);
    if (!syncRes.ok) return syncRes;

    const optCheck = inspectSafeOptions(rawOptions);
    const safeOpts = optCheck.ok ? optCheck.value : {};
    const authority = Object.hasOwn(safeOpts, 'authority')
        ? safeOpts.authority
        : (getCachedPublishedDomainAuthority() ?? loadPublishedDomainAuthority());
    const v3Runtime = safeOpts.v3Runtime ?? defaultV3Release;
    const birthGiap = PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker;
    const chartGiap = castEngineChart(birthGiap);

    const [synAsync, bridgeAsync] = await Promise.all([
        buildReleasedSynthesis(birthGiap, { authority }),
        buildM6EvidenceBridge(birthGiap),
    ]);
    const synSync = buildReleasedChartSynthesis(chartGiap, {
        v3Runtime,
        supportingRuntime: defaultSupportingStarRelease,
        authority,
    });
    const bridgeSync = buildM6EvidenceBridgeSync(birthGiap);

    const asyncChecks = {
        releasedSynthesisSyncAsyncParity: (
            synAsync.ok === true
            && synSync.ok === true
            && synAsync.synthesisDigest === synSync.synthesisDigest
            && isDeepStrictEqual(synAsync, synSync)
        ),
        m6EvidenceBridgeSyncAsyncParity: (
            bridgeAsync.ok === true
            && bridgeSync.ok === true
            && bridgeAsync.bridgeDigest === bridgeSync.bridgeDigest
            && isDeepStrictEqual(bridgeAsync, bridgeSync)
        ),
    };

    return deepFreeze({
        ...syncRes,
        ok: syncRes.ok && exactAnd(asyncChecks),
        asyncParityChecks: asyncChecks,
    });
}
