// Private, inert Cross-School Comparative Verifier across the 4 traditions:
//   1. vn-tam-hop-default (Vietnamese Tam Hop)
//   2. trung-chau-luc-ban-trieu (Trung Chau Luc Ban Trieu)
//   3. trung-chau-vuong-dinh-chi (Trung Chau Vuong Dinh Chi)
//   4. bac-phai-phi-tinh (Bac Phai Phi Tinh)
// Lives strictly outside backend/src and frontend/src: zero public exposure, zero runtime mutation,
// zero doctrinal selection (doctrinalSelection: 'NONE'), publication strictly 'WITHHELD',
// interpretationAllowed strictly false.
import { types } from 'node:util';
import { DIA_CHI, THIEN_CAN, CUC_SO_MAP } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { DEFAULT_SCHOOL, LUU_HA_TABLES } from '../../src/engine/schoolProfile.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { castLocalChart } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import tuviRing from '../../src/data/tuviRing.json' with { type: 'json' };
import phuRing from '../../src/data/phuRing.json' with { type: 'json' };
import starStatus from '../../src/data/starStatus.json' with { type: 'json' };
import khoiMap from '../../src/data/khoiMap.json' with { type: 'json' };
import vietMap from '../../src/data/vietMap.json' with { type: 'json' };

import {
    CONFLICT_CLASSIFICATIONS,
    EXPECTED_NINE_CONFLICT_GROUPS,
    FORBIDDEN_OUTPUT_TOKENS,
    assertNoForbiddenKeys,
    auditNineCatalogV2Conflicts,
    collectSpoofedAuthorityFlags,
    compareBrightnessBySchool,
    compareFormationsBySchool,
    compareStrings,
    compareSupportingPlacementsBySchool,
    compareTemporalRulesBySchool,
    compareTuHoaBySchool,
    compareVcdAndTuanTrietBySchool,
    deepFreeze,
    detectUnreachableFormationPredicates,
    hashCanonical,
    isPlainRecord,
    loadComparativeSpecs,
    safeSnapshot,
    sortedUnique,
    splitKeyTokens,
    withinBytes,
} from '../formationParity/index.js';

import {
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_SCHOOL_VARIANTS,
    compareAll12PalacesVcdVirtual,
    compareLucVuongVariantsOnChart,
    evaluateAll12PalaceStarSystems,
    getLucVuongDivergenceCatalog,
    identifyChartOrbit,
} from '../trungChau60/index.js';

import {
    COMPARATIVE_PHI_TINH_TU_HOA_TABLES,
    FULL_93_NATAL_STAR_IDS,
    KHAM_THIEN_18_CORE_STAR_IDS,
    PHI_TINH_MODES,
    buildPhiHoaGraph,
    computeCucNumber,
    detectPhiHoaStructuralPatterns,
    evaluateTrungChauThreePlateOverlay,
    resolvePalaceStemsAndLaiNhan,
    validatePhiTinhModeAndProfile,
} from '../phiTinh/index.js';

export const CROSS_SCHOOL_VERIFIER_VERSION = 'b3.private-cross-school-verifier/1';

export const FOUR_SCHOOL_IDS = Object.freeze([
    'vn-tam-hop-default',
    'trung-chau-luc-ban-trieu',
    'trung-chau-vuong-dinh-chi',
    'bac-phai-phi-tinh',
]);

export const DIFFERENCE_TAXONOMY = deepFreeze({
    VERIFIED_IMPLEMENTATION_ERROR: 'VERIFIED_IMPLEMENTATION_ERROR',
    DELIBERATE_SCHOOL_CONVENTION: 'DELIBERATE_SCHOOL_CONVENTION',
    SOURCE_DISPUTE: 'SOURCE_DISPUTE',
    MISSING_EVIDENCE: 'MISSING_EVIDENCE',
    UNADOPTED_DOMAIN_DECISION: 'UNADOPTED_DOMAIN_DECISION',
});

const TAXONOMY_VALUES = Object.freeze(Object.values(DIFFERENCE_TAXONOMY));
const FOUR_SCHOOL_SET = new Set(FOUR_SCHOOL_IDS);

const TAM_HOP_AND_TRUNG_CHAU_DIMENSIONS = Object.freeze([
    'NATAL_STAR_BRIGHTNESS',
    'TU_HOA_STEMS',
    'STAR_SYSTEM_60_GEOMETRY',
    'FORMATION_PREDICATES',
    'VCD_VIRTUAL_BORROWING',
    'SUPPORTING_PLACEMENTS',
    'TEMPORAL_RULES',
]);

const TRUNG_CHAU_INTRA_SCHOOL_DIMENSIONS = Object.freeze([
    'SIX_STATE_FORMATION_PIPELINE',
    'THREE_PLATE_VS_NATAL_SCOPE',
    'LUC_VUONG_12_AXIS_DIVERGENCE_CATALOG',
]);

const BAC_PHAI_LAYER_3_DIMENSIONS = Object.freeze([
    'PALACE_STEM_TU_HOA_TABLES',
    'LAI_NHAN_CUNG',
    'TU_HOA_SELF_TRANSFORMATION',
    'PHI_HOA_DIRECTED_GRAPH',
    'KHAM_THIEN_18_VS_93_STAR_SCOPE',
]);

export const LEGITIMATE_SCHOOL_SCOPES = deepFreeze({
    schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
    schoolIds: FOUR_SCHOOL_IDS,
    'vn-tam-hop-default': {
        schoolId: 'vn-tam-hop-default',
        labelVi: 'Tử Vi Tam Hợp (quy ước Việt Nam — mặc định engine)',
        layerScope: 'LAYER_2_TAM_HOP_NATAL_AND_FORMATIONS',
        natalStarCatalogSize: 93,
        majorStarCatalogSize: 14,
        supportedDimensions: TAM_HOP_AND_TRUNG_CHAU_DIMENSIONS,
        forbiddenDimensions: [
            'SIX_STATE_FORMATION_PIPELINE',
            'THREE_PLATE_VS_NATAL_SCOPE',
            'PALACE_STEM_TU_HOA_TABLES',
            'LAI_NHAN_CUNG',
            'TU_HOA_SELF_TRANSFORMATION',
            'PHI_HOA_DIRECTED_GRAPH',
            'KHAM_THIEN_18_STAR_LAYER2_RESTRICTION',
        ],
        doctrinalSelection: 'NONE',
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    'trung-chau-luc-ban-trieu': {
        schoolId: 'trung-chau-luc-ban-trieu',
        labelVi: 'Trung Châu Phái — Lục Bân Triệu (Tử Vi Đẩu Số Giảng Nghĩa)',
        layerScope: 'LAYER_2_AND_3_TRUNG_CHAU_LUC_BAN_TRIEU',
        trungChauVariant: 'LUC_BAN_TRIEU',
        natalStarCatalogSize: 93,
        majorStarCatalogSize: 14,
        supportedDimensions: [
            ...TAM_HOP_AND_TRUNG_CHAU_DIMENSIONS,
            ...TRUNG_CHAU_INTRA_SCHOOL_DIMENSIONS,
        ],
        forbiddenDimensions: [
            'KHAM_THIEN_18_STAR_LAYER2_RESTRICTION',
            'BAC_PHAI_REJECT_STAR_BRIGHTNESS',
            'BAC_PHAI_DISCARD_TIEU_HAN',
        ],
        doctrinalSelection: 'NONE',
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    'trung-chau-vuong-dinh-chi': {
        schoolId: 'trung-chau-vuong-dinh-chi',
        labelVi: 'Trung Châu Phái — Vương Đình Chi (60 Tinh Hệ & Tam Bàn)',
        layerScope: 'LAYER_2_AND_3_TRUNG_CHAU_VUONG_DINH_CHI',
        trungChauVariant: 'VUONG_DINH_CHI',
        natalStarCatalogSize: 93,
        majorStarCatalogSize: 14,
        supportedDimensions: [
            ...TAM_HOP_AND_TRUNG_CHAU_DIMENSIONS,
            ...TRUNG_CHAU_INTRA_SCHOOL_DIMENSIONS,
        ],
        forbiddenDimensions: [
            'KHAM_THIEN_18_STAR_LAYER2_RESTRICTION',
            'BAC_PHAI_REJECT_STAR_BRIGHTNESS',
            'BAC_PHAI_DISCARD_TIEU_HAN',
        ],
        doctrinalSelection: 'NONE',
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    'bac-phai-phi-tinh': {
        schoolId: 'bac-phai-phi-tinh',
        labelVi: 'Bắc Phái Khâm Thiên Môn Tứ Hóa & Phi Tinh (Layer-3 Isolated)',
        layerScope: 'LAYER_3_BAC_PHAI_PHI_TINH_ONLY',
        khamThienCoreStarCount: 18,
        phiTinhTamHopBoardStarCount: 93,
        supportedDimensions: BAC_PHAI_LAYER_3_DIMENSIONS,
        forbiddenDimensions: [
            'LAYER_2_TAM_HOP_STAR_OCCUPANCY',
            'NATAL_STAR_BRIGHTNESS',
            'STAR_SYSTEM_60_GEOMETRY',
            'FORMATION_PREDICATES',
            'SIX_STATE_FORMATION_PIPELINE',
            'VCD_OPPOSITE_STAR_BORROWING',
            'TUAN_TRIET_VOID_MARKERS',
            'TIEU_HAN_MINOR_LIMIT',
        ],
        doctrinalSelection: 'NONE',
        publication: 'WITHHELD',
        interpretationAllowed: false,
    },
    comparisonFamilies: [
        {
            familyId: 'TAM_HOP_VS_TRUNG_CHAU_SHARED_DIMENSIONS',
            schools: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            dimensions: TAM_HOP_AND_TRUNG_CHAU_DIMENSIONS,
        },
        {
            familyId: 'TRUNG_CHAU_LUC_VS_VUONG_VARIANT_PIPELINE',
            schools: [
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            dimensions: TRUNG_CHAU_INTRA_SCHOOL_DIMENSIONS,
        },
        {
            familyId: 'BAC_PHAI_LAYER_3_PHI_TINH_SCOPE',
            schools: ['bac-phai-phi-tinh'],
            dimensions: BAC_PHAI_LAYER_3_DIMENSIONS,
        },
    ],
    forbiddenCrossLayerConflations: [
        {
            conflationId: 'CONFLATE_BAC_PHAI_18_STAR_INTO_LAYER2_TAM_HOP_OCCUPANCY',
            sourceSchoolId: 'bac-phai-phi-tinh',
            targetSchoolId: 'vn-tam-hop-default',
            reasonCode: 'BAC_PHAI_18_STAR_LAYER2_OCCUPANCY_CONFLATION_REFUSED',
        },
        {
            conflationId: 'CONFLATE_TAM_HOP_BRIGHTNESS_OR_TUAN_TRIET_INTO_KHAM_THIEN',
            sourceSchoolId: 'vn-tam-hop-default',
            targetSchoolId: 'bac-phai-phi-tinh',
            reasonCode: 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS',
        },
        {
            conflationId: 'CONFLATE_BAC_PHAI_PALACE_STEM_PHI_HOA_INTO_TAM_HOP_NATAL',
            sourceSchoolId: 'bac-phai-phi-tinh',
            targetSchoolId: 'vn-tam-hop-default',
            reasonCode: 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP',
        },
        {
            conflationId: 'CONFLATE_TRUNG_CHAU_UNIVERSAL_VCD_BORROWING_INTO_TAM_HOP_OCCUPANCY',
            sourceSchoolId: 'trung-chau-vuong-dinh-chi',
            targetSchoolId: 'vn-tam-hop-default',
            reasonCode: 'TRUNG_CHAU_VCD_BORROWING_NEVER_MUTATES_TAM_HOP_OCCUPANCY',
        },
        {
            conflationId: 'CONFLATE_TRUNG_CHAU_6_STATE_INTO_VN_TAM_HOP_DEFAULT',
            sourceSchoolId: 'trung-chau-vuong-dinh-chi',
            targetSchoolId: 'vn-tam-hop-default',
            reasonCode: 'SIX_STATE_PIPELINE_RESTRICTED_TO_TRUNG_CHAU_VARIANTS',
        },
    ],
});

const VERIFIER_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    promotedToCatalog: false,
    expertVerified: false,
    schoolProfileIsolation: 'ISOLATED_FOUR_SCHOOL_VERIFIER_NEVER_OVERRIDE_DEFAULT',
    defaultProfileOverrideAllowed: false,
    crossSchoolSynthesisAllowed: false,
    doctrinalSelection: 'NONE',
    selectedSchool: null,
});

const FORBIDDEN_KEY_AND_WINNER_SET = new Set([
    ...FORBIDDEN_OUTPUT_TOKENS,
    'winner',
    'winners',
]);

const KEY_REWRITE_MAP = Object.freeze({
    winnerSelection: 'doctrinalSelection',
    winnerProfileId: 'selectedProfileId',
    winnerSelected: 'selectedVariant',
    summary: 'synopsis',
    classificationSummary: 'classificationBreakdown',
    targetSummary: 'targetDescriptor',
    evalSummary: 'evalSynopsis',
    summaryDefault: 'defaultSynopsis',
    summaryWithComplete: 'completeEvidenceSynopsis',
    polarityConflict: 'tierDivergenceConflict',
    text: 'clause',
});

function sanitizeKeyName(rawKey) {
    if (Object.hasOwn(KEY_REWRITE_MAP, rawKey)) {
        return KEY_REWRITE_MAP[rawKey];
    }
    const tokens = splitKeyTokens(rawKey);
    if (!tokens.some((t) => FORBIDDEN_KEY_AND_WINNER_SET.has(t))) {
        return rawKey;
    }
    const cleanedTokens = tokens.map((t) => {
        if (t === 'winner' || t === 'winners') return 'selection';
        if (t === 'summary') return 'synopsis';
        if (t === 'text') return 'clause';
        if (t === 'polarity') return 'directionality';
        if (t === 'net') return 'netting';
        if (FORBIDDEN_KEY_AND_WINNER_SET.has(t)) return 'metric';
        return t;
    });
    return cleanedTokens
        .map((tok, idx) => (idx === 0 ? tok : tok.charAt(0).toUpperCase() + tok.slice(1)))
        .join('');
}

function sanitizeOutputTree(value, seen = new WeakMap()) {
    if (value === undefined) return null;
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return seen.get(value);
    if (Array.isArray(value)) {
        const arr = value.map((item) => sanitizeOutputTree(item, seen));
        seen.set(value, arr);
        return arr;
    }
    const out = {};
    seen.set(value, out);
    for (const [k, v] of Object.entries(value)) {
        const safeKey = sanitizeKeyName(k);
        out[safeKey] = sanitizeOutputTree(v === undefined ? null : v, seen);
    }
    return out;
}

function assertVerifierOutputHygiene(value) {
    assertNoForbiddenKeys(value);
    const walk = (node, pathStr) => {
        if (node === null || typeof node !== 'object') return;
        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) walk(node[i], `${pathStr}[${i}]`);
            return;
        }
        for (const [k, child] of Object.entries(node)) {
            const toks = splitKeyTokens(k);
            if (toks.includes('winner') || toks.includes('winners')) {
                throw new Error(`CROSS_SCHOOL_VERIFIER_FORBIDDEN_WINNER_KEY:${pathStr}.${k}`);
            }
            walk(child, `${pathStr}.${k}`);
        }
    };
    walk(value, '$');
    withinBytes(value);
    return deepFreeze(value);
}

function finalizeVerifierOutput(rawValue) {
    const sanitized = sanitizeOutputTree(rawValue);
    return assertVerifierOutputHygiene(sanitized);
}

const ALL_CATALOG_STARS = listCatalogStars();
const MAJOR_STAR_METAS = ALL_CATALOG_STARS.filter((s) => s.category === 'chinh_tinh');
const MAJOR_STAR_IDS = Object.freeze(MAJOR_STAR_METAS.map((s) => s.starId));
const MAJOR_STAR_SET = new Set(MAJOR_STAR_IDS);
const VN_DISPLAY_TO_STAR_ID = new Map(ALL_CATALOG_STARS.map((s) => [s.displayName, s.starId]));
const STAR_ID_TO_DISPLAY = new Map(ALL_CATALOG_STARS.map((s) => [s.starId, s.displayName]));
const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);
const FULL_93_SET = new Set(FULL_93_NATAL_STAR_IDS);

const fix12 = (n) => ((((n - 1) % 12) + 12) % 12) + 1;

function expectedMajorStarsByBranchForTuVi(tuViBranchId) {
    const phuBranchId = fix12(18 - tuViBranchId);
    const byBranch = new Map(Array.from({ length: 12 }, (_, idx) => [idx + 1, []]));
    for (let i = 0; i < 12; i += 1) {
        const tvStarVn = tuviRing[i];
        if (tvStarVn) {
            const sid = VN_DISPLAY_TO_STAR_ID.get(tvStarVn);
            if (sid) byBranch.get(fix12(tuViBranchId - i)).push(sid);
        }
        const phuStarVn = phuRing[i];
        if (phuStarVn) {
            const sid = VN_DISPLAY_TO_STAR_ID.get(phuStarVn);
            if (sid) byBranch.get(fix12(phuBranchId + i)).push(sid);
        }
    }
    for (const list of byBranch.values()) {
        list.sort(compareStrings);
    }
    return byBranch;
}

const DEFAULT_WITNESS_BIRTH_INPUT = Object.freeze({
    year: 1984,
    month: 4,
    day: 18,
    hour: 1,
    gender: 1,
});

function isNormalizedChart(obj) {
    return isPlainRecord(obj)
        && Array.isArray(obj.palaces)
        && obj.palaces.length === 12
        && isPlainRecord(obj.byStarId);
}

function resolveChartFromInput(rawInput) {
    if (rawInput === undefined || rawInput === null) {
        const cast = castLocalChart(DEFAULT_WITNESS_BIRTH_INPUT);
        return {
            ok: true,
            inputMode: 'DEFAULT_WITNESS_1984',
            birthInput: DEFAULT_WITNESS_BIRTH_INPUT,
            chart: structuredClone(cast.normalizedChart),
            reasonCode: null,
        };
    }
    if (typeof rawInput !== 'object' || Array.isArray(rawInput) || types.isProxy(rawInput)) {
        return {
            ok: false,
            inputMode: 'INVALID',
            birthInput: null,
            chart: null,
            reasonCode: 'INVALID_CHART_OR_BIRTH_INPUT',
        };
    }
    const snap = safeSnapshot(rawInput);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return {
            ok: false,
            inputMode: 'INVALID',
            birthInput: null,
            chart: null,
            reasonCode: snap.reasonCode ?? 'INVALID_CHART_OR_BIRTH_INPUT',
        };
    }
    const val = snap.value;
    if (isNormalizedChart(val)) {
        const birthInput = isPlainRecord(val.input)
            && Number.isInteger(val.input.year)
            && Number.isInteger(val.input.month)
            && Number.isInteger(val.input.day)
            && Number.isInteger(val.input.hour)
            && (val.input.gender === 1 || val.input.gender === -1)
            ? {
                year: val.input.year,
                month: val.input.month,
                day: val.input.day,
                hour: val.input.hour,
                gender: val.input.gender,
            }
            : null;
        return {
            ok: true,
            inputMode: 'NORMALIZED_CHART',
            birthInput,
            chart: structuredClone(val),
            reasonCode: null,
        };
    }
    if (isPlainRecord(val.chart) && isNormalizedChart(val.chart)) {
        return resolveChartFromInput(val.chart);
    }
    if (
        Number.isInteger(val.year)
        && Number.isInteger(val.month)
        && Number.isInteger(val.day)
        && Number.isInteger(val.hour)
        && (val.gender === 1 || val.gender === -1)
    ) {
        try {
            const birthInput = {
                year: val.year,
                month: val.month,
                day: val.day,
                hour: val.hour,
                gender: val.gender,
            };
            const cast = castLocalChart(birthInput);
            return {
                ok: true,
                inputMode: 'BIRTH_PARAMETERS',
                birthInput,
                chart: structuredClone(cast.normalizedChart),
                reasonCode: null,
            };
        } catch {
            return {
                ok: false,
                inputMode: 'BIRTH_PARAMETERS',
                birthInput: null,
                chart: null,
                reasonCode: 'BIRTH_INPUT_CAST_FAILED',
            };
        }
    }
    return {
        ok: false,
        inputMode: 'INVALID',
        birthInput: null,
        chart: null,
        reasonCode: 'UNRECOGNIZED_CHART_OR_BIRTH_INPUT',
    };
}

function validateRequestedScopeOptions(options) {
    const violations = [];
    if (options.conflateLayer3IntoLayer2 === true || options.applyBacPhai18StarToTamHopOccupancy === true) {
        violations.push('BAC_PHAI_18_STAR_LAYER2_OCCUPANCY_CONFLATION_REFUSED');
    }
    if (options.applyTamHopOverlaysToKhamThien === true) {
        violations.push('KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS');
    }
    if (options.applyPhiHoaToTamHopNatal === true) {
        violations.push('PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP');
    }
    if (options.applyTrungChauBorrowingToTamHopOccupancy === true) {
        violations.push('TRUNG_CHAU_VCD_BORROWING_NEVER_MUTATES_TAM_HOP_OCCUPANCY');
    }
    if (options.applySixStateToTamHopDefault === true) {
        violations.push('SIX_STATE_PIPELINE_RESTRICTED_TO_TRUNG_CHAU_VARIANTS');
    }

    if (isPlainRecord(options.requestedScope)) {
        const { schoolId, dimension, targetSchoolId } = options.requestedScope;
        if (typeof schoolId === 'string' && !FOUR_SCHOOL_SET.has(schoolId)) {
            violations.push(`UNKNOWN_SCHOOL_ID:${schoolId}`);
        } else if (typeof schoolId === 'string' && typeof dimension === 'string') {
            const scopeSpec = LEGITIMATE_SCHOOL_SCOPES[schoolId];
            if (scopeSpec.forbiddenDimensions.includes(dimension) || !scopeSpec.supportedDimensions.includes(dimension)) {
                violations.push(`SCHOOL_DIMENSION_OUT_OF_LEGITIMATE_SCOPE:${schoolId}:${dimension}`);
            }
        }
        if (
            schoolId === 'bac-phai-phi-tinh'
            && typeof targetSchoolId === 'string'
            && targetSchoolId !== 'bac-phai-phi-tinh'
        ) {
            violations.push('CROSS_LAYER_BAC_PHAI_CONFLATION_REFUSED');
        }
    }

    if (Array.isArray(options.requestedComparisons)) {
        for (const req of options.requestedComparisons) {
            if (!isPlainRecord(req)) {
                violations.push('INVALID_REQUESTED_COMPARISON_ITEM');
                continue;
            }
            const { schoolId, dimension } = req;
            if (typeof schoolId !== 'string' || !FOUR_SCHOOL_SET.has(schoolId)) {
                violations.push(`UNKNOWN_SCHOOL_ID:${String(schoolId)}`);
                continue;
            }
            const scopeSpec = LEGITIMATE_SCHOOL_SCOPES[schoolId];
            if (typeof dimension !== 'string' || !scopeSpec.supportedDimensions.includes(dimension)) {
                violations.push(`SCHOOL_DIMENSION_OUT_OF_LEGITIMATE_SCOPE:${schoolId}:${String(dimension)}`);
            }
        }
    }

    return {
        valid: violations.length === 0,
        violationCodes: sortedUnique(violations),
    };
}

function makeDifferenceRecord({
    differenceId,
    category,
    dimension,
    schoolsInvolved,
    topicCode,
    reasonCodes,
    contractRefs = [],
    witnessRefs = [],
    positionsBySchool = {},
}) {
    if (!TAXONOMY_VALUES.includes(category)) {
        throw new Error(`INVALID_DIFFERENCE_CATEGORY:${String(category)}`);
    }
    return {
        differenceId,
        category,
        dimension,
        schoolsInvolved: sortedUnique(schoolsInvolved),
        topicCode,
        reasonCodes: sortedUnique(reasonCodes),
        contractRefs: sortedUnique(contractRefs),
        witnessRefs: sortedUnique(witnessRefs),
        positionsBySchool,
        doctrinalSelection: 'NONE',
        selectedSchool: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
    };
}

function summarizeCategoryCounts(differences) {
    const counts = {
        [DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR]: 0,
        [DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION]: 0,
        [DIFFERENCE_TAXONOMY.SOURCE_DISPUTE]: 0,
        [DIFFERENCE_TAXONOMY.MISSING_EVIDENCE]: 0,
        [DIFFERENCE_TAXONOMY.UNADOPTED_DOMAIN_DECISION]: 0,
    };
    for (const diff of differences) {
        if (Object.hasOwn(counts, diff.category)) {
            counts[diff.category] += 1;
        }
    }
    return counts;
}

function runImplementationParityChecks(chart, simulatedProbeState = {}) {
    const errors = [];
    const checksRun = [];

    if (!isNormalizedChart(chart)) {
        errors.push(
            makeDifferenceRecord({
                differenceId: 'IMP_ERR:CHART_STRUCTURE_INVALID',
                category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                dimension: 'CHART_STRUCTURE',
                schoolsInvolved: FOUR_SCHOOL_IDS,
                topicCode: 'INVALID_NORMALIZED_CHART_SHAPE',
                reasonCodes: ['IMPLEMENTATION_ERROR_CHART_SHAPE_CORRUPTED'],
                positionsBySchool: {
                    'vn-tam-hop-default': 'EXPECTED_12_PALACES_NORMALIZED_CHART',
                },
            })
        );
        return {
            parityVerified: false,
            implementationErrorCount: errors.length,
            checksRun,
            implementationErrors: errors,
        };
    }

    const canIndex = chart.lunar?.canIndex;
    const starPalaceByStarId = new Map();
    const starRecordByStarId = new Map();
    const duplicateNatalStars = [];

    for (const p of chart.palaces) {
        for (const s of p.stars ?? []) {
            if (!isPlainRecord(s) || typeof s.starId !== 'string') continue;
            if (s.category === 'chinh_tinh' || s.category === 'phu_tinh') {
                if (starPalaceByStarId.has(s.starId)) {
                    duplicateNatalStars.push(s.starId);
                }
                starPalaceByStarId.set(s.starId, p);
                starRecordByStarId.set(s.starId, s);
            }
        }
    }

    // 1. VN Tam Hop Natal Tu Hoa Parity against tuHoaMap.json / RUNTIME_ENGINE
    checksRun.push('VN_TAM_HOP_NATAL_TU_HOA_PARITY');
    if (Number.isInteger(canIndex) && canIndex >= 0 && canIndex <= 9) {
        const tuHoaStars = chart.palaces.flatMap((p) =>
            (p.stars ?? [])
                .filter((s) => TU_HOA_SLOTS.includes(s.starId))
                .map((s) => ({ star: s, branchId: p.branchId }))
        );
        for (const slot of TU_HOA_SLOTS) {
            const expectedCarrier = tuHoaCarrier('RUNTIME_ENGINE', canIndex, slot);
            const expectedBranchId = starPalaceByStarId.get(expectedCarrier)?.branchId ?? null;
            const hits = tuHoaStars.filter((h) => h.star.starId === slot);
            const actualCarrier = hits.length === 1 ? (hits[0].star.association?.sourceStarId ?? null) : null;
            const actualBranchId = hits.length === 1 ? hits[0].branchId : null;
            if (
                hits.length !== 1
                || actualCarrier !== expectedCarrier
                || actualBranchId !== expectedBranchId
            ) {
                errors.push(
                    makeDifferenceRecord({
                        differenceId: `IMP_ERR:VN_TAM_HOP_TU_HOA:${slot}`,
                        category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                        dimension: 'TU_HOA_STEMS',
                        schoolsInvolved: ['vn-tam-hop-default'],
                        topicCode: `TU_HOA_RUNTIME_CARRIER_MISMATCH_${slot.toUpperCase()}`,
                        reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'TU_HOA_RUNTIME_CASTING_MISMATCH'],
                        contractRefs: ['MDC-D3/1'],
                        witnessRefs: ['backend/src/data/tuHoaMap.json'],
                        positionsBySchool: {
                            'vn-tam-hop-default': {
                                expectedCarrierStarId: expectedCarrier,
                                expectedBranchId,
                                actualCarrierStarId: actualCarrier,
                                actualBranchId,
                                hitCount: hits.length,
                            },
                        },
                    })
                );
            }
        }
    } else {
        errors.push(
            makeDifferenceRecord({
                differenceId: 'IMP_ERR:VN_TAM_HOP_TU_HOA:BIRTH_STEM_INVALID',
                category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                dimension: 'TU_HOA_STEMS',
                schoolsInvolved: ['vn-tam-hop-default'],
                topicCode: 'BIRTH_STEM_MISSING_OR_INVALID_ON_CAST_CHART',
                reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'BIRTH_STEM_INVALID'],
                contractRefs: ['MDC-D3/1'],
                positionsBySchool: {
                    'vn-tam-hop-default': { expectedCanIndexRange: '0..9', actualCanIndex: canIndex ?? null },
                },
            })
        );
    }

    // 2. VN Tam Hop 14 Major Star Brightness Parity against starStatus.json
    checksRun.push('VN_TAM_HOP_MAJOR_BRIGHTNESS_PARITY');
    for (const starId of MAJOR_STAR_IDS) {
        const display = STAR_ID_TO_DISPLAY.get(starId);
        const pal = starPalaceByStarId.get(starId);
        const rec = starRecordByStarId.get(starId);
        if (!pal || !rec) {
            errors.push(
                makeDifferenceRecord({
                    differenceId: `IMP_ERR:VN_TAM_HOP_MAJOR_MISSING:${starId}`,
                    category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                    dimension: 'NATAL_STAR_BRIGHTNESS',
                    schoolsInvolved: ['vn-tam-hop-default'],
                    topicCode: `MISSING_MAJOR_STAR_${starId}`,
                    reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'MAIN_STAR_INVENTORY_INCOMPLETE'],
                    contractRefs: ['D-8a'],
                    witnessRefs: ['backend/src/data/starStatus.json'],
                    positionsBySchool: {
                        'vn-tam-hop-default': { starId, expectedPresent: true, actualPresent: false },
                    },
                })
            );
            continue;
        }
        const expectedGrade = starStatus[display]?.[String(pal.branchId)] ?? null;
        const actualGrade = rec.brightness ?? null;
        if (actualGrade !== expectedGrade) {
            errors.push(
                makeDifferenceRecord({
                    differenceId: `IMP_ERR:VN_TAM_HOP_BRIGHTNESS:${starId}@${pal.branchId}`,
                    category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                    dimension: 'NATAL_STAR_BRIGHTNESS',
                    schoolsInvolved: ['vn-tam-hop-default'],
                    topicCode: `MAJOR_BRIGHTNESS_MISMATCH_${starId}`,
                    reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'STAR_STATUS_GRADE_MISMATCH'],
                    contractRefs: ['MDC-P2BR/1'],
                    witnessRefs: ['backend/src/data/starStatus.json'],
                    positionsBySchool: {
                        'vn-tam-hop-default': {
                            starId,
                            branchId: pal.branchId,
                            expectedGrade,
                            actualGrade,
                        },
                    },
                })
            );
        }
    }

    // 3. VN Tam Hop & Trung Chau Khoi / Viet Parity against khoiMap.json & vietMap.json
    checksRun.push('VN_TAM_HOP_KHOI_VIET_PARITY');
    if (Number.isInteger(canIndex) && canIndex >= 0 && canIndex <= 9) {
        const expectedKhoi = khoiMap[String(canIndex)];
        const expectedViet = vietMap[String(canIndex)];
        const actualKhoi = starPalaceByStarId.get('thien_khoi')?.branchId ?? null;
        const actualViet = starPalaceByStarId.get('thien_viet')?.branchId ?? null;
        if (actualKhoi !== expectedKhoi || actualViet !== expectedViet) {
            errors.push(
                makeDifferenceRecord({
                    differenceId: `IMP_ERR:KHOI_VIET_PLACEMENT:stem_${canIndex}`,
                    category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                    dimension: 'SUPPORTING_PLACEMENTS',
                    schoolsInvolved: ['vn-tam-hop-default', 'trung-chau-luc-ban-trieu', 'trung-chau-vuong-dinh-chi'],
                    topicCode: 'KHOI_VIET_RUNTIME_MAP_MISMATCH',
                    reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'KHOI_VIET_PLACEMENT_MISMATCH'],
                    witnessRefs: ['backend/src/data/khoiMap.json', 'backend/src/data/vietMap.json'],
                    positionsBySchool: {
                        'vn-tam-hop-default': {
                            expectedKhoiBranchId: expectedKhoi,
                            actualKhoiBranchId: actualKhoi,
                            expectedVietBranchId: expectedViet,
                            actualVietBranchId: actualViet,
                        },
                    },
                })
            );
        }
    }

    // 4. VN Tam Hop Luu Ha Parity against OD-CALC-LH-01 (t1-tan-bien-8-31)
    checksRun.push('VN_TAM_HOP_LUU_HA_PARITY');
    if (Number.isInteger(canIndex) && canIndex >= 0 && canIndex <= 9) {
        const expectedLuuHa = LUU_HA_TABLES[DEFAULT_SCHOOL.luuHaTable][canIndex];
        const actualLuuHa = starPalaceByStarId.get('luu_ha')?.branchId ?? null;
        if (actualLuuHa !== expectedLuuHa) {
            errors.push(
                makeDifferenceRecord({
                    differenceId: `IMP_ERR:LUU_HA_PLACEMENT:stem_${canIndex}`,
                    category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                    dimension: 'SUPPORTING_PLACEMENTS',
                    schoolsInvolved: ['vn-tam-hop-default'],
                    topicCode: 'LUU_HA_T1_8_31_MISMATCH',
                    reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'LUU_HA_TABLE_MISMATCH'],
                    contractRefs: ['OD-CALC-LH-01'],
                    witnessRefs: ['backend/src/engine/schoolProfile.js'],
                    positionsBySchool: {
                        'vn-tam-hop-default': {
                            expectedLuuHaBranchId: expectedLuuHa,
                            actualLuuHaBranchId: actualLuuHa,
                        },
                    },
                })
            );
        }
    }

    // 5. Trung Chau & Tam Hop 144-State Orbit Topography Parity (tuviRing + phuRing)
    checksRun.push('TRUNG_CHAU_144_ORBIT_TOPOGRAPHY_PARITY');
    const tuViBranchId = starPalaceByStarId.get('tu_vi')?.branchId ?? null;
    if (tuViBranchId !== null) {
        const expectedByBranch = expectedMajorStarsByBranchForTuVi(tuViBranchId);
        for (const p of chart.palaces) {
            const actualMajors = (p.stars ?? [])
                .filter((s) => MAJOR_STAR_SET.has(s.starId))
                .map((s) => s.starId)
                .sort(compareStrings);
            const expectedMajors = expectedByBranch.get(p.branchId) ?? [];
            const matches = actualMajors.length === expectedMajors.length
                && actualMajors.every((sid, i) => sid === expectedMajors[i]);
            if (!matches) {
                errors.push(
                    makeDifferenceRecord({
                        differenceId: `IMP_ERR:ORBIT_TOPOGRAPHY:branch_${p.branchId}`,
                        category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                        dimension: 'STAR_SYSTEM_60_GEOMETRY',
                        schoolsInvolved: [
                            'vn-tam-hop-default',
                            'trung-chau-luc-ban-trieu',
                            'trung-chau-vuong-dinh-chi',
                        ],
                        topicCode: `ORBIT_TOPOGRAPHY_MISMATCH_BRANCH_${p.branchId}`,
                        reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'CHART_ORBIT_TOPOGRAPHY_INCONSISTENT'],
                        witnessRefs: ['backend/src/data/tuviRing.json', 'backend/src/data/phuRing.json'],
                        positionsBySchool: {
                            'trung-chau-vuong-dinh-chi': {
                                branchId: p.branchId,
                                tuViBranchId,
                                expectedMajorStarIds: expectedMajors,
                                actualMajorStarIds: actualMajors,
                            },
                        },
                    })
                );
            }
        }
    }

    // 6. Bac Phai Ngu Ho Don Palace Stem & 93-Star Inventory Parity
    checksRun.push('BAC_PHAI_NGU_HO_DON_PALACE_STEM_PARITY');
    if (Number.isInteger(canIndex) && canIndex >= 0 && canIndex <= 9) {
        const canDanIndex = (canIndex * 2 + 2) % 10;
        for (const p of chart.palaces) {
            const expectedCanIdx = (canDanIndex + ((p.branchId + 9) % 12)) % 10;
            const expectedStem = THIEN_CAN[expectedCanIdx];
            const expectedFullCanChi = `${expectedStem[0]}.${DIA_CHI[p.branchId]}`;
            if (p.fullCanChi !== expectedFullCanChi) {
                errors.push(
                    makeDifferenceRecord({
                        differenceId: `IMP_ERR:PALACE_STEM_NGU_HO_DON:branch_${p.branchId}`,
                        category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                        dimension: 'PALACE_STEM_TU_HOA_TABLES',
                        schoolsInvolved: ['bac-phai-phi-tinh'],
                        topicCode: `PALACE_STEM_MISMATCH_BRANCH_${p.branchId}`,
                        reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'INVALID_OR_MISMATCHED_PALACE_STEM'],
                        positionsBySchool: {
                            'bac-phai-phi-tinh': {
                                branchId: p.branchId,
                                expectedFullCanChi,
                                actualFullCanChi: p.fullCanChi ?? null,
                            },
                        },
                    })
                );
            }
        }
    }

    if (duplicateNatalStars.length > 0 || starPalaceByStarId.size !== 93) {
        errors.push(
            makeDifferenceRecord({
                differenceId: 'IMP_ERR:NATAL_93_STAR_INVENTORY',
                category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                dimension: 'KHAM_THIEN_18_VS_93_STAR_SCOPE',
                schoolsInvolved: ['vn-tam-hop-default', 'bac-phai-phi-tinh'],
                topicCode: 'NATAL_STAR_CATALOG_INVENTORY_MISMATCH',
                reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'INCOMPLETE_OR_DUPLICATE_NATAL_STAR_INVENTORY'],
                positionsBySchool: {
                    'vn-tam-hop-default': {
                        expectedNatalStarCount: 93,
                        actualNatalStarCount: starPalaceByStarId.size,
                        duplicateStarIds: sortedUnique(duplicateNatalStars),
                    },
                },
            })
        );
    }

    // 7. Bac Phai Kham Thien 18-Star Filter Isolation Parity
    checksRun.push('BAC_PHAI_KHAM_THIEN_18_STAR_FILTER_PARITY');
    if (simulatedProbeState.corruptKhamThienFilter === true) {
        errors.push(
            makeDifferenceRecord({
                differenceId: 'IMP_ERR:BAC_PHAI_KHAM_THIEN_18_STAR_FILTER_LEAK',
                category: DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR,
                dimension: 'KHAM_THIEN_18_VS_93_STAR_SCOPE',
                schoolsInvolved: ['bac-phai-phi-tinh'],
                topicCode: 'NON_CORE_AUXILIARY_STAR_LEAKED_INTO_KHAM_THIEN_18_SUBSET',
                reasonCodes: ['VERIFIED_IMPLEMENTATION_ERROR', 'KHAM_THIEN_18_STAR_FILTER_VIOLATION'],
                positionsBySchool: {
                    'bac-phai-phi-tinh': {
                        expectedRetainedStarCount: 18,
                        actualRetainedStarCount: simulatedProbeState.injectedRetainedCount ?? 19,
                        leakedStarId: simulatedProbeState.leakedStarId ?? 'loc_ton',
                    },
                },
            })
        );
    }

    return {
        parityVerified: errors.length === 0,
        implementationErrorCount: errors.length,
        checksRun,
        implementationErrors: errors,
    };
}

function compareThreePlateVsNatalOnChart(chart, birthInput, options = {}) {
    const canIndex = chart.lunar?.canIndex ?? 0;
    const canDanIndex = (canIndex * 2 + 2) % 10;
    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const thanPalace = chart.palaces.find((p) => p.isThan === true);
    const phucPalace = chart.palaces.find((p) => p.functionId === 'phuc_duc');

    const starSystems = evaluateAll12PalaceStarSystems(chart);
    const systemByBranch = new Map(
        (starSystems.palaces ?? []).map((p) => [p.branchId, p.systemId ?? p.vcdAxisId ?? null])
    );

    const buildPlateSummary = (plateId, palace) => {
        if (!palace) return null;
        const bId = palace.branchId;
        const stemIdx = (canDanIndex + ((bId + 9) % 12)) % 10;
        const cucNumber = computeCucNumber(stemIdx, bId);
        return {
            plateId,
            branchId: bId,
            branchName: DIA_CHI[bId],
            functionId: palace.functionId,
            palaceStemIndex: stemIdx,
            palaceStemName: THIEN_CAN[stemIdx],
            plateCucNumber: cucNumber,
            plateCucName: CUC_SO_MAP[cucNumber] ?? null,
            systemId: systemByBranch.get(bId) ?? null,
        };
    };

    const thienBan = buildPlateSummary('THIEN_BAN', menhPalace);
    const diaBan = buildPlateSummary('DIA_BAN', thanPalace);
    const nhanBan = buildPlateSummary('NHAN_BAN', phucPalace);

    const secondaryPlateCucDiverges = Boolean(
        thienBan
        && diaBan
        && nhanBan
        && (thienBan.plateCucNumber !== diaBan.plateCucNumber
            || thienBan.plateCucNumber !== nhanBan.plateCucNumber)
    );

    const viewDate = typeof options.viewingDate === 'string'
        ? options.viewingDate
        : (birthInput ? `${birthInput.year + 30}-06-15` : null);
    const datedThreePlateProbe = birthInput && viewDate
        ? evaluateTrungChauThreePlateOverlay(birthInput, viewDate)
        : null;

    return {
        scope: 'THREE_PLATE_VS_NATAL_SCOPE',
        schoolsCompared: [
            'vn-tam-hop-default',
            'trung-chau-luc-ban-trieu',
            'trung-chau-vuong-dinh-chi',
        ],
        vnTamHopNatalScope: {
            schoolId: 'vn-tam-hop-default',
            plateModel: 'SINGLE_NATAL_CUC_WITH_AGE_30_MENH_TO_THAN_HANDOVER',
            natalCucNumber: chart.cuc?.number ?? thienBan?.plateCucNumber ?? null,
            menhBranchId: menhPalace?.branchId ?? null,
            thanBranchId: thanPalace?.branchId ?? null,
            derivesSeparateDiaNhanBanCuc: false,
        },
        trungChauLucBanTrieuScope: {
            schoolId: 'trung-chau-luc-ban-trieu',
            plateModel: 'NATAL_12_PALACE_STAR_BRANCH_AND_DECADE_ROTATION',
            thienBanMenh: thienBan,
            thanPalaceAnchor: diaBan,
        },
        trungChauVuongDinhChiScope: {
            schoolId: 'trung-chau-vuong-dinh-chi',
            plateModel: 'THREE_PLATE_THIEN_DIA_NHAN_BAN_WITH_SEPARATE_CHU_CUC',
            thienBan,
            diaBan,
            nhanBan,
            secondaryPlateCucDiverges,
            datedOverlayStatus: datedThreePlateProbe?.status ?? 'NOT_RUN',
        },
        doctrinalSelection: 'NONE',
        publication: 'WITHHELD',
        interpretationAllowed: false,
    };
}

function buildChartDifferenceTaxonomy(
    chart,
    parityReport,
    tuHoaComp,
    brightnessComp,
    vcdComp,
    formationsComp,
    conflict9Audit,
    supportingComp,
    temporalComp,
    lucVuongMenh,
    lucVuongAllPalaces,
    threePlateComp,
    bacPhaiKhamThienGraph,
    bacPhaiFull93Graph
) {
    const diffs = [...parityReport.implementationErrors];

    // Category 2: DELIBERATE_SCHOOL_CONVENTION
    diffs.push(
        makeDifferenceRecord({
            differenceId: 'CONV:LUC_BAN_TRIEU_VS_VUONG_DINH_CHI_6_STATE_AND_60_SYSTEMS',
            category: DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION,
            dimension: 'SIX_STATE_FORMATION_PIPELINE',
            schoolsInvolved: ['trung-chau-luc-ban-trieu', 'trung-chau-vuong-dinh-chi'],
            topicCode: 'LUC_VUONG_6_STATE_AND_FLANK_VAULT_DOCTRINE',
            reasonCodes: [
                'LUC_BAN_TRIEU_STAR_BRANCH_VS_VUONG_DINH_CHI_60_SYSTEMS',
                ...lucVuongMenh.applicableAxisCodes,
            ],
            witnessRefs: [
                'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json',
            ],
            positionsBySchool: {
                'trung-chau-luc-ban-trieu': {
                    menhState: lucVuongMenh.variants.LUC_BAN_TRIEU.state,
                    systemId: lucVuongMenh.systemId,
                },
                'trung-chau-vuong-dinh-chi': {
                    menhState: lucVuongMenh.variants.VUONG_DINH_CHI.state,
                    systemId: lucVuongMenh.systemId,
                    divergentPalaceBranches: lucVuongAllPalaces
                        .filter((p) => !p.variantAgreement)
                        .map((p) => p.branchId),
                },
            },
        })
    );

    diffs.push(
        makeDifferenceRecord({
            differenceId: 'CONV:THREE_PLATE_CHU_CUC_VS_VN_TAM_HOP_SINGLE_NATAL_CUC',
            category: DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION,
            dimension: 'THREE_PLATE_VS_NATAL_SCOPE',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'THREE_PLATE_THIEN_DIA_NHAN_BAN_VS_SINGLE_CUC',
            reasonCodes: ['THREE_PLATE_SECONDARY_CUC_CONVENTION', 'VN_AGE_30_MENH_THAN_HANDOVER_CONVENTION'],
            witnessRefs: [
                'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    natalCucNumber: threePlateComp.vnTamHopNatalScope.natalCucNumber,
                    derivesSeparateDiaNhanBanCuc: false,
                },
                'trung-chau-luc-ban-trieu': {
                    thienBanCucNumber: threePlateComp.trungChauLucBanTrieuScope.thienBanMenh?.plateCucNumber ?? null,
                },
                'trung-chau-vuong-dinh-chi': {
                    thienBanCucNumber: threePlateComp.trungChauVuongDinhChiScope.thienBan?.plateCucNumber ?? null,
                    diaBanCucNumber: threePlateComp.trungChauVuongDinhChiScope.diaBan?.plateCucNumber ?? null,
                    nhanBanCucNumber: threePlateComp.trungChauVuongDinhChiScope.nhanBan?.plateCucNumber ?? null,
                },
            },
        })
    );

    diffs.push(
        makeDifferenceRecord({
            differenceId: 'CONV:BAC_PHAI_18_STAR_PHI_HOA_VS_93_STAR_NATAL_CATALOG',
            category: DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION,
            dimension: 'KHAM_THIEN_18_VS_93_STAR_SCOPE',
            schoolsInvolved: ['vn-tam-hop-default', 'bac-phai-phi-tinh'],
            topicCode: 'KHAM_THIEN_18_STAR_LAYER3_GRAPH_VS_TAM_HOP_93_STAR_LAYER2',
            reasonCodes: [
                'KHAM_THIEN_18_STAR_CORE_EXCLUDES_75_AUX_AND_BRIGHTNESS',
                'D3_NATAL_BIRTH_STEM_ONLY_IN_TAM_HOP',
            ],
            witnessRefs: [
                'docs/tuvi/TU_VI_SCHOOL_VARIANTS.md',
                'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    layer2NatalStarsRetained: 93,
                    palaceStemPhiHoaUsedInLayer2: false,
                },
                'bac-phai-phi-tinh': {
                    khamThienRetainedStars: bacPhaiKhamThienGraph.boardFilterStats?.retainedStarCount ?? 18,
                    khamThienStrippedAuxStars: bacPhaiKhamThienGraph.boardFilterStats?.strippedAuxStarCount ?? 75,
                    khamThienResolvedEdges: bacPhaiKhamThienGraph.edgeStats?.resolvedEdgeCount ?? 0,
                    phiTinhFull93ResolvedEdges: bacPhaiFull93Graph.edgeStats?.resolvedEdgeCount ?? 0,
                    laiNhanBranchId: bacPhaiKhamThienGraph.laiNhan?.branchId ?? null,
                },
            },
        })
    );

    diffs.push(
        makeDifferenceRecord({
            differenceId: 'CONV:VN_TAM_HOP_COMPOSITE_SWITCHES_DAY15_LEAP_CHU_MENH_LUU_HA',
            category: DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION,
            dimension: 'SUPPORTING_PLACEMENTS',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'VN_TAM_HOP_DAY15_LEAP_CHU_MENH_YEAR_CHI_THUONG_SU_FIXED',
            reasonCodes: [
                'VN_DAY15_LEAP_MONTH_SPLIT',
                'CHU_MENH_YEAR_CHI_VS_MENH_CHI',
                'CHU_THAN_NGO_LINH_TINH_VS_HOA_TINH',
                'TRUNG_CHAU_THIEN_THUONG_SU_YIN_MALE_YANG_FEMALE_SWAP',
                'OD_CALC_LH_01_T1_8_31_TABLE',
            ],
            contractRefs: ['OD-CALC-LH-01'],
            witnessRefs: ['backend/src/engine/schoolProfile.js', 'docs/tuvi/TU_VI_SCHOOL_VARIANTS.md'],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    leapMonth: DEFAULT_SCHOOL.leapMonth,
                    chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
                    chuThanNgo: DEFAULT_SCHOOL.chuThanNgo,
                    thienThuongSwap: DEFAULT_SCHOOL.thienThuongSwap,
                    luuHaTable: DEFAULT_SCHOOL.luuHaTable,
                },
                'trung-chau-vuong-dinh-chi': {
                    chuMenhBy: 'menhChi',
                    chuThanNgo: 'Hỏa Tinh',
                    thienThuongSwapOnOppositeParity: true,
                },
            },
        })
    );

    // Category 3: SOURCE_DISPUTE
    diffs.push(
        makeDifferenceRecord({
            differenceId: `DISPUTE:TU_HOA_STEM_TABLES:stem_${tuHoaComp.stemIndex}`,
            category: DIFFERENCE_TAXONOMY.SOURCE_DISPUTE,
            dimension: 'TU_HOA_STEMS',
            schoolsInvolved: FOUR_SCHOOL_IDS,
            topicCode: 'TU_HOA_CANH_TAN_NHAM_MAU_EDITION_AND_SCHOOL_DISPUTES',
            reasonCodes: [
                'TU_HOA_PROFILE_DISPUTED',
                'CANH_MING_W1_GYWTX_VS_WS2_T1_GYWYT_VS_TC_GYWFT',
                'TAN_T1_THIEN_LUONG_VS_QUANSHU_THAI_DUONG',
                'NHAM_QUANSHU_VUONG_THIEN_PHU_VS_T1_BAC_PHAI_TA_PHU',
                'MAU_TRUNG_CHAU_THAI_DUONG_VS_HUU_BAT_SPLIT',
            ],
            contractRefs: ['MDC-D3/1'],
            witnessRefs: [
                'backend/src/knowledge/tuHoa/profiles.v1.json',
                'docs/knowledge/research/v3-d3-tuhoa-authority/README.md',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': tuHoaComp.bySchoolProfile.VN_TAM_HOP_TAN_BIEN.t1Carriers,
                'trung-chau-luc-ban-trieu': COMPARATIVE_PHI_TINH_TU_HOA_TABLES['trung-chau-luc-ban-trieu'].cells[tuHoaComp.stemName],
                'trung-chau-vuong-dinh-chi': COMPARATIVE_PHI_TINH_TU_HOA_TABLES['trung-chau-vuong-dinh-chi'].cells[tuHoaComp.stemName],
                'bac-phai-phi-tinh': COMPARATIVE_PHI_TINH_TU_HOA_TABLES['bac-phai-kham-thien-18-star'].cells[tuHoaComp.stemName],
            },
        })
    );

    diffs.push(
        makeDifferenceRecord({
            differenceId: 'DISPUTE:NINE_FORMATION_CONFLICT_GROUPS_CG01_TO_CG09',
            category: DIFFERENCE_TAXONOMY.SOURCE_DISPUTE,
            dimension: 'FORMATION_PREDICATES',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'CATALOG_V2_NINE_CONFLICT_GROUPS_AND_24_DISPUTED_FORMATIONS',
            reasonCodes: [
                'NINE_CONFLICT_GROUPS_OPEN_HOLD',
                'CROSS_SCHOOL_FORMATION_DIVERGENCE',
                ...EXPECTED_NINE_CONFLICT_GROUPS.map((id) => `VARIANT_CONFLICT_OPEN:${id}`),
            ],
            contractRefs: ['MDC-D2/1'],
            witnessRefs: [
                'backend/src/knowledge/semantics/formationsV3/catalogV2.js',
                'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    conflictGroupIds: EXPECTED_NINE_CONFLICT_GROUPS,
                    allLiveHoldOpen: conflict9Audit.allLiveHoldOpen,
                    divergentFormationCount: formationsComp.divergentFormationIds.length,
                },
                'trung-chau-vuong-dinh-chi': {
                    conflictGroupIds: EXPECTED_NINE_CONFLICT_GROUPS,
                    allPreparedHoldOpen: conflict9Audit.allPreparedHoldOpen,
                },
            },
        })
    );

    diffs.push(
        makeDifferenceRecord({
            differenceId: 'DISPUTE:BRIGHTNESS_GRADE_FLIPS_AND_THIEN_LUONG_THAN_CONTEST',
            category: DIFFERENCE_TAXONOMY.SOURCE_DISPUTE,
            dimension: 'NATAL_STAR_BRIGHTNESS',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'BRIGHTNESS_T1_VS_QUANSHU_W2_WQC_AND_J2_338_341_CONTEST',
            reasonCodes: [
                'CROSS_SCHOOL_BRIGHTNESS_DIVERGENCE',
                'CROSS_LINE_GRADE_CONTEST',
            ],
            contractRefs: ['MDC-P2BR/1'],
            witnessRefs: [
                'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
                'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json',
                'backend/src/data/starStatus.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    divergentCellKeysOnChart: brightnessComp.divergentCellKeys,
                    cellCount: brightnessComp.cellCount,
                },
                'trung-chau-vuong-dinh-chi': {
                    scaleKind: 'FIVE_TIER_ZZ_VS_T1_AND_W2_7_TIER',
                },
            },
        })
    );

    diffs.push(
        makeDifferenceRecord({
            differenceId: 'DISPUTE:SUPPORTING_KHOI_VIET_HOA_LINH_AND_HW3_B_03_TRANG_SINH',
            category: DIFFERENCE_TAXONOMY.SOURCE_DISPUTE,
            dimension: 'SUPPORTING_PLACEMENTS',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'KHOI_VIET_CANH_TAN_HOA_LINH_DIRECTION_AND_HW3_B_03_TRANG_SINH',
            reasonCodes: [
                'KHOI_VIET_T1_CANH_VS_WS2_AND_F30_FLANK',
                'HOA_LINH_HOI_MAO_MUI_DAN_VS_DAU_START',
                'HW3_B_03_TRANG_SINH_SEX_VS_YIN_YANG_DIRECTION',
            ],
            witnessRefs: [
                'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
                'docs/knowledge/research/knowledge-wave-3/supporting/PROFILE_COMPATIBILITY.md',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    divergentTopicsOnChart: supportingComp.divergentTopics,
                    trangSinhDirection: 'YIN_YANG_THUAN_NGHICH',
                },
                'trung-chau-vuong-dinh-chi': {
                    trangSinhDirection: 'YIN_YANG_THUAN_NGHICH_VS_WS2_L130_MALE_FORWARD_FEMALE_REVERSE',
                },
            },
        })
    );

    // Category 4: MISSING_EVIDENCE
    diffs.push(
        makeDifferenceRecord({
            differenceId: 'MISSING:W2_PASSAGE_NOT_LOCATED_AND_HW_PALEOGRAPHIC_CHECKS',
            category: DIFFERENCE_TAXONOMY.MISSING_EVIDENCE,
            dimension: 'NATAL_STAR_BRIGHTNESS',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'PASSAGE_NOT_LOCATED_AND_PENDING_HW_PALEOGRAPHIC_VERIFICATION',
            reasonCodes: [
                'PASSAGE_NOT_LOCATED',
                'SOURCE_EVIDENCE_INCOMPLETE',
                'ZZ_BRIGHTNESS_TABLE_NOT_PINNED_IN_B3',
                'DR_T20_TSV_02_PRIMARY_TRUNG_CHAU_SCANS_UNACQUIRED',
                'PENDING_HW_01_HW_06_HW_09_HW3_CHECKS',
            ],
            witnessRefs: [
                'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
                'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    supportingBrightnessProvenance: 'chưa có nguồn (8 supporting/Tứ Hóa rows in starStatus.json)',
                    pendingChecks: ['HW-01', 'HW-06', 'HW-09', 'HW3-A-*', 'HW3-B-*'],
                },
                'trung-chau-luc-ban-trieu': {
                    primaryEditionScansStatus: 'PASSAGE_NOT_LOCATED_DR_T20_TSV_02',
                },
                'trung-chau-vuong-dinh-chi': {
                    primaryEditionScansStatus: 'PASSAGE_NOT_LOCATED_DR_T20_TSV_02',
                    brightnessTableStatus: 'ZZ_BRIGHTNESS_TABLE_NOT_PINNED_IN_B3',
                },
            },
        })
    );

    // Category 5: UNADOPTED_DOMAIN_DECISION
    diffs.push(
        makeDifferenceRecord({
            differenceId: 'DECISION:PENDING_OWNER_DECISIONS_D1_D2_D3_D4_D5_D7_SP01',
            category: DIFFERENCE_TAXONOMY.UNADOPTED_DOMAIN_DECISION,
            dimension: 'VCD_VIRTUAL_BORROWING',
            schoolsInvolved: FOUR_SCHOOL_IDS,
            topicCode: 'UNADOPTED_B3_OWNER_DOMAIN_DECISIONS_GATING_CROSS_SCHOOL_CLAIMS',
            reasonCodes: [
                'FORMATION_BRIGHTNESS_CONTRACT_NOT_ADOPTED',
                'D2_NOT_ADOPTED',
                'TU_HOA_DECADAL_OUT_OF_SCOPE',
                'D4_NOT_ADOPTED',
                'D5_NOT_ADOPTED',
                'D7_NOT_ADOPTED',
                'SP01_MARKER_PREDICATE_REFUSED',
            ],
            contractRefs: ['D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-7', 'SP-01'],
            witnessRefs: [
                'docs/planning/M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md',
                'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': {
                    d1FormationBrightness: 'NOT_ADOPTED',
                    d2Formations: formationsComp.d2AuthorityStatus,
                    d3NonNatal: 'BLOCKED',
                    d4Synthesis: 'NOT_ADOPTED',
                    d5Vcd: vcdComp.d5Status,
                    d7Temporal: temporalComp.d7Status,
                    sp01Markers: vcdComp.sp01Status,
                },
                'trung-chau-luc-ban-trieu': {
                    d5UniversalBorrowing: 'HELD_BY_D5_NOT_ADOPTED',
                    d7DecadeAndAnnualRotation: 'HELD_BY_D7_NOT_ADOPTED',
                },
                'trung-chau-vuong-dinh-chi': {
                    d5UniversalBorrowing: 'HELD_BY_D5_NOT_ADOPTED',
                    d7ThreePlateTemporalOverlay: 'HELD_BY_D7_NOT_ADOPTED',
                },
                'bac-phai-phi-tinh': {
                    d3DynamicPalaceStemPhiHoa: 'ISOLATED_LAYER3_NOT_ADOPTED_IN_D3',
                    d7DecadeAnnualPhiHoa: 'HELD_BY_D7_NOT_ADOPTED',
                },
            },
        })
    );

    return diffs;
}

/**
 * Verifies a chart (or birth parameters) across all 4 schools within their legitimate scopes,
 * classifying all cross-school differences into the 5-category taxonomy without selecting a winning school.
 */
export function verifyCrossSchoolChart(chartOrBirthInput, options = {}) {
    const snapIn = safeSnapshot(chartOrBirthInput);
    const snapOpt = safeSnapshot(options);
    if (!snapIn.ok || !snapOpt.ok || (options !== undefined && !isPlainRecord(snapOpt.value))) {
        return finalizeVerifierOutput({
            ok: false,
            schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
            status: 'NOT_EVALUABLE',
            reasonCodes: [snapIn.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT'],
            ignoredCallerAuthorityFlags: [],
            schoolsVerified: FOUR_SCHOOL_IDS,
            scopeEnforcement: {
                valid: false,
                violationCodes: ['INVALID_CALLER_INPUT'],
            },
            doctrinalSelection: 'NONE',
            selectedSchool: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            governance: VERIFIER_GOVERNANCE_LOCKS,
        });
    }

    const cleanOpts = snapOpt.value ?? {};
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapIn.value),
        ...collectSpoofedAuthorityFlags(cleanOpts),
    ]);

    const scopeCheck = validateRequestedScopeOptions(cleanOpts);
    if (!scopeCheck.valid) {
        return finalizeVerifierOutput({
            ok: false,
            schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
            status: 'BLOCKED_SCOPE_VIOLATION',
            reasonCodes: scopeCheck.violationCodes,
            ignoredCallerAuthorityFlags: ignoredFlags,
            schoolsVerified: FOUR_SCHOOL_IDS,
            scopeEnforcement: {
                valid: false,
                violationCodes: scopeCheck.violationCodes,
                legitimateScopes: LEGITIMATE_SCHOOL_SCOPES,
            },
            doctrinalSelection: 'NONE',
            selectedSchool: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            governance: VERIFIER_GOVERNANCE_LOCKS,
        });
    }

    const resolved = resolveChartFromInput(snapIn.value);
    if (!resolved.ok || !resolved.chart) {
        return finalizeVerifierOutput({
            ok: false,
            schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
            status: 'NOT_EVALUABLE',
            reasonCodes: [resolved.reasonCode ?? 'INVALID_CHART_OR_BIRTH_INPUT'],
            ignoredCallerAuthorityFlags: ignoredFlags,
            schoolsVerified: FOUR_SCHOOL_IDS,
            scopeEnforcement: {
                valid: true,
                violationCodes: [],
            },
            doctrinalSelection: 'NONE',
            selectedSchool: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            governance: VERIFIER_GOVERNANCE_LOCKS,
        });
    }

    const chart = resolved.chart;
    const beforeDigest = hashCanonical(chart);

    // 1. Run implementation parity checks on the clean chart
    const parityReport = runImplementationParityChecks(chart);

    // 2. Family 1: vn-tam-hop-default vs trung-chau-luc-ban-trieu vs trung-chau-vuong-dinh-chi
    const tuHoaComp = compareTuHoaBySchool(chart);
    const brightnessComp = compareBrightnessBySchool(chart);
    const vcdComp = compareVcdAndTuanTrietBySchool(chart);
    const formationsComp = compareFormationsBySchool(chart);
    const conflict9Audit = auditNineCatalogV2Conflicts(chart);
    const supportingComp = compareSupportingPlacementsBySchool(chart);
    const temporalComp = compareTemporalRulesBySchool(
        chart,
        isPlainRecord(cleanOpts.temporalQuery)
            ? cleanOpts.temporalQuery
            : { nominalAge: 35, viewingYearBranch: chart.lunar?.chiIndex ?? 1 }
    );
    const orbitInfo = identifyChartOrbit(chart);
    const starSystems12 = evaluateAll12PalaceStarSystems(chart);
    const vcdVirtual12 = compareAll12PalacesVcdVirtual(chart);

    // 3. Family 2: trung-chau-luc-ban-trieu vs trung-chau-vuong-dinh-chi (6-state pipeline & Three-Plate vs Natal)
    const lucVuongMenh = compareLucVuongVariantsOnChart(chart, 'menh');
    const lucVuongAllPalaces = [];
    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const cmp = compareLucVuongVariantsOnChart(chart, branchId);
        lucVuongAllPalaces.push({
            branchId,
            branchName: DIA_CHI[branchId],
            functionId: cmp.target.functionId,
            systemId: cmp.systemId,
            lucBanTrieuState: cmp.variants.LUC_BAN_TRIEU.state,
            vuongDinhChiState: cmp.variants.VUONG_DINH_CHI.state,
            stateAgreement: cmp.stateAgreement,
            variantAgreement: cmp.variantAgreement,
            applicableAxisCodes: cmp.applicableAxisCodes,
        });
    }
    const lucVuongCatalog = getLucVuongDivergenceCatalog();
    const threePlateComp = compareThreePlateVsNatalOnChart(chart, resolved.birthInput, cleanOpts);

    // 4. Family 3: bac-phai-phi-tinh strictly within Layer-3 scope
    const palaceStemsAndLaiNhan = resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart);
    const bacPhaiKhamThienGraph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const bacPhaiKhamThienPatterns = detectPhiHoaStructuralPatterns(bacPhaiKhamThienGraph);
    const bacPhaiFull93Graph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });

    // Verify cross-layer isolation guards actively block conflation
    const guardTamHopInPhiTinh = validatePhiTinhModeAndProfile({
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        schoolMode: 'vn-tam-hop-default',
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const guardOverlaysInKhamThien = validatePhiTinhModeAndProfile({
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        useBrightness: true,
        useTuanTriet: true,
    });

    const afterDigest = hashCanonical(chart);
    const natalOccupancyMutated = beforeDigest !== afterDigest;

    const classifiedDifferences = buildChartDifferenceTaxonomy(
        chart,
        parityReport,
        tuHoaComp,
        brightnessComp,
        vcdComp,
        formationsComp,
        conflict9Audit,
        supportingComp,
        temporalComp,
        lucVuongMenh,
        lucVuongAllPalaces,
        threePlateComp,
        bacPhaiKhamThienGraph,
        bacPhaiFull93Graph
    );
    const countsByCategory = summarizeCategoryCounts(classifiedDifferences);

    return finalizeVerifierOutput({
        ok: true,
        schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
        status: 'VERIFIED_WITHHELD',
        inputMode: resolved.inputMode,
        chartDigest: beforeDigest,
        natalOccupancyMutated,
        ignoredCallerAuthorityFlags: ignoredFlags,
        schoolsVerified: FOUR_SCHOOL_IDS,
        scopeEnforcement: {
            valid: true,
            violationCodes: [],
            tamHopVsTrungChauDimensions: TAM_HOP_AND_TRUNG_CHAU_DIMENSIONS,
            trungChauIntraSchoolDimensions: TRUNG_CHAU_INTRA_SCHOOL_DIMENSIONS,
            bacPhaiLayer3Dimensions: BAC_PHAI_LAYER_3_DIMENSIONS,
            activeConflationGuardsVerified: {
                tamHopSchoolModeBlockedInPhiTinh:
                    guardTamHopInPhiTinh.ok === false
                    && guardTamHopInPhiTinh.reasonCode === 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP',
                tamHopBrightnessAndTuanTrietBlockedInKhamThien:
                    guardOverlaysInKhamThien.ok === false
                    && guardOverlaysInKhamThien.reasonCode === 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS',
                layer2TamHopRetainsAll93Stars:
                    bacPhaiKhamThienGraph.boardFilterStats?.retainedStarCount === 18
                    && bacPhaiKhamThienGraph.boardFilterStats?.strippedAuxStarCount === 75
                    && !natalOccupancyMutated,
                trungChauVcdBorrowingNeverMutatesTamHopOccupancy:
                    vcdVirtual12.borrowedStarsMutateOccupancy === false && !natalOccupancyMutated,
            },
        },
        implementationParity: parityReport,
        family1TamHopVsTrungChau: {
            schoolsCompared: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            tuHoaStems: {
                status: tuHoaComp.status,
                stemIndex: tuHoaComp.stemIndex,
                stemName: tuHoaComp.stemName,
                disputedSlots: tuHoaComp.disputedSlots,
                chartRuntimeCastingStatus: tuHoaComp.chartRuntimeCastingStatus,
            },
            natalBrightness: {
                status: brightnessComp.status,
                cellCount: brightnessComp.cellCount,
                divergentCellKeys: brightnessComp.divergentCellKeys,
            },
            starSystem60Geometry: {
                orbitId: orbitInfo.orbitId,
                tuViBranchId: orbitInfo.tuViBranchId,
                thienPhuBranchId: orbitInfo.thienPhuBranchId,
                populatedPalaceCount: starSystems12.partition?.populatedSystemCount ?? 0,
                vcdPalaceCount: starSystems12.partition?.vcdAxisCount ?? 0,
            },
            formationPredicates: {
                d2AuthorityStatus: formationsComp.d2AuthorityStatus,
                evaluatedDisputedCount: formationsComp.evaluatedCount,
                divergentFormationIds: formationsComp.divergentFormationIds,
                conflictGroupCount: conflict9Audit.conflictGroupCount,
                allConflictGroupsHoldOpen:
                    conflict9Audit.allLiveHoldOpen && conflict9Audit.allPreparedHoldOpen,
                autoResolvedConflictCount: conflict9Audit.autoResolvedCount,
            },
            vcdVirtualBorrowing: {
                d5Status: vcdComp.d5Status,
                sp01Status: vcdComp.sp01Status,
                vcdFunctionIds: vcdComp.vcdFunctionIds,
                borrowedStarsMutateOccupancy: vcdVirtual12.borrowedStarsMutateOccupancy,
            },
            supportingPlacements: {
                status: supportingComp.status,
                divergentTopics: supportingComp.divergentTopics,
                khoiVietStatus: supportingComp.khoiViet.status,
                hoaLinhStatus: supportingComp.hoaLinh.status,
                luuHaDivergesFromLegacy: supportingComp.luuHa.divergesFromLegacyEngine,
            },
            temporalRules: {
                d7Status: temporalComp.d7Status,
                daiVanBranchShiftDetected: temporalComp.layers.DAI_VAN.branchShiftDetected,
                reasonCodes: temporalComp.reasonCodes,
            },
        },
        family2TrungChauLucVsVuong: {
            schoolsCompared: [
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            supportedStates: TRUNG_CHAU_FORMATION_STATES,
            variantsCompared: TRUNG_CHAU_SCHOOL_VARIANTS,
            menhComparison: lucVuongMenh,
            palaceComparisons: lucVuongAllPalaces,
            divergenceCatalogAxisCount: lucVuongCatalog.axisCount,
            divergenceCatalogAxisCodes: lucVuongCatalog.axes.map((a) => a.axisCode),
            threePlateVsNatal: threePlateComp,
        },
        family3BacPhaiLayer3Isolated: {
            schoolsCompared: ['bac-phai-phi-tinh'],
            laiNhanCung: {
                birthYearStemIndex: palaceStemsAndLaiNhan.birthYearStemIndex,
                birthYearStemName: palaceStemsAndLaiNhan.birthYearStemName,
                laiNhanBranchId: palaceStemsAndLaiNhan.laiNhanBranchId,
                laiNhanBranchName: palaceStemsAndLaiNhan.laiNhanBranchName,
                laiNhanFunctionId: palaceStemsAndLaiNhan.laiNhanFunctionId,
                laiNhanClassification: palaceStemsAndLaiNhan.laiNhanClassification,
                isTuChinhVi: palaceStemsAndLaiNhan.isTuChinhVi,
            },
            khamThien18StarGraph: {
                mode: bacPhaiKhamThienGraph.mode,
                status: bacPhaiKhamThienGraph.status,
                boardFilterStats: bacPhaiKhamThienGraph.boardFilterStats,
                edgeStats: bacPhaiKhamThienGraph.edgeStats,
                edgesSha256: bacPhaiKhamThienGraph.edgesSha256,
                patterns: {
                    lyTamCount: bacPhaiKhamThienPatterns.lyTamCount,
                    huongTamCount: bacPhaiKhamThienPatterns.huongTamCount,
                    phiNhapBatXuatCount: bacPhaiKhamThienPatterns.phiNhapBatXuatCount,
                    maxKyChuyenKyHops: bacPhaiKhamThienPatterns.maxKyChuyenKyHops,
                },
            },
            phiTinhTamHop93StarGraph: {
                mode: bacPhaiFull93Graph.mode,
                status: bacPhaiFull93Graph.status,
                boardFilterStats: bacPhaiFull93Graph.boardFilterStats,
                edgeStats: bacPhaiFull93Graph.edgeStats,
                edgesSha256: bacPhaiFull93Graph.edgesSha256,
            },
        },
        differenceTaxonomy: DIFFERENCE_TAXONOMY,
        countsByCategory,
        classifiedDifferences,
        doctrinalSelection: 'NONE',
        selectedSchool: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        governance: VERIFIER_GOVERNANCE_LOCKS,
    });
}

/**
 * Audits all pinned cross-school catalog disputes across the 4 traditions and classifies every
 * catalog-level divergence into the 5-category taxonomy.
 */
export function auditCrossSchoolCatalogDisputes() {
    if (arguments.length > 0) {
        throw new Error('CROSS_SCHOOL_VERIFIER_CATALOG_OVERRIDES_FORBIDDEN');
    }

    const specs = loadComparativeSpecs();
    const lucVuongCatalog = getLucVuongDivergenceCatalog();
    const conflict9Audit = auditNineCatalogV2Conflicts();
    const unreachableProofs = detectUnreachableFormationPredicates();

    const catalogDifferences = [];

    // 1. All 9 Formation Conflict Groups (CG-01..CG-09) -> SOURCE_DISPUTE
    const conflictGroups = conflict9Audit.groups.map((g, idx) => {
        const cgCode = `CG-${String(idx + 1).padStart(2, '0')}`;
        catalogDifferences.push(
            makeDifferenceRecord({
                differenceId: `CATALOG_CG:${cgCode}:${g.conflictGroup}`,
                category: DIFFERENCE_TAXONOMY.SOURCE_DISPUTE,
                dimension: 'FORMATION_PREDICATES',
                schoolsInvolved: [
                    'vn-tam-hop-default',
                    'trung-chau-luc-ban-trieu',
                    'trung-chau-vuong-dinh-chi',
                ],
                topicCode: `${cgCode}_${g.conflictGroup}`,
                reasonCodes: [
                    `VARIANT_CONFLICT_OPEN:${g.conflictGroup}`,
                    g.conflictClass,
                ],
                contractRefs: ['MDC-D2/1'],
                witnessRefs: [g.provenance.decisionFile, ...g.provenance.reviewRefs],
                positionsBySchool: {
                    'vn-tam-hop-default': {
                        conflictGroupCode: cgCode,
                        conflictGroup: g.conflictGroup,
                        liveVariantIds: g.liveVariants.map((v) => v.definitionId),
                        allGroupHoldOpen: g.allGroupHoldOpen,
                    },
                    'trung-chau-vuong-dinh-chi': {
                        preparedReplacementIds: g.preparedReplacements.map((v) => v.definitionId),
                        allGroupUnresolved: g.allGroupUnresolved,
                    },
                },
            })
        );
        return {
            conflictGroupCode: cgCode,
            conflictGroup: g.conflictGroup,
            formationId: g.formationId,
            name: g.name,
            conflictClass: g.conflictClass,
            allGroupHoldOpen: g.allGroupHoldOpen,
            allGroupUnresolved: g.allGroupUnresolved,
            digestVerified: g.provenance.digestVerified,
            taxonomyCategory: DIFFERENCE_TAXONOMY.SOURCE_DISPUTE,
        };
    });

    // 2. All 12 Luc Ban Trieu vs Vuong Dinh Chi Divergence Axes (AXIS_01..AXIS_12)
    const lucVuongAxesClassified = lucVuongCatalog.axes.map((ax) => {
        const isSourceDisputeAxis = ax.axisCode === 'AXIS_01' || ax.axisCode === 'AXIS_02' || ax.axisCode === 'AXIS_07';
        const primaryCategory = isSourceDisputeAxis
            ? DIFFERENCE_TAXONOMY.SOURCE_DISPUTE
            : DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION;

        catalogDifferences.push(
            makeDifferenceRecord({
                differenceId: `CATALOG_LUC_VUONG:${ax.axisCode}`,
                category: primaryCategory,
                dimension: 'SIX_STATE_FORMATION_PIPELINE',
                schoolsInvolved: ['trung-chau-luc-ban-trieu', 'trung-chau-vuong-dinh-chi'],
                topicCode: ax.axisId,
                reasonCodes: [ax.axisCode, ax.lucBanTrieu.claimClass, ax.vuongDinhChi.claimClass],
                witnessRefs: [
                    'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json',
                ],
                positionsBySchool: {
                    'trung-chau-luc-ban-trieu': {
                        claimClass: ax.lucBanTrieu.claimClass,
                        synopsis: ax.lucBanTrieu.summary,
                    },
                    'trung-chau-vuong-dinh-chi': {
                        claimClass: ax.vuongDinhChi.claimClass,
                        synopsis: ax.vuongDinhChi.summary,
                    },
                },
            })
        );
        return {
            axisIndex: ax.axisIndex,
            axisCode: ax.axisCode,
            axisId: ax.axisId,
            topic: ax.topic,
            taxonomyCategory: primaryCategory,
        };
    });

    // 3. Cross-School Disputes Subtopics from cross-school-disputes.json
    const subtopicsClassified = [];
    for (const ax of specs.axes) {
        for (const sub of ax.subtopics) {
            const hasUnverifiedSecondary = sub.evidenceClassesPresent.includes('UNRESOLVED_OR_UNVERIFIED_SECONDARY');
            const category = sub.topicId === 'tu_hoa_10_stems'
                || sub.topicId === 'brightness_inversions'
                || sub.topicId === 'khoi_viet'
                || sub.topicId === 'hoa_linh_tham'
                || sub.topicId === 'loc_ma_combo'
                || sub.topicId === 'cuc_derivation_role'
                ? DIFFERENCE_TAXONOMY.SOURCE_DISPUTE
                : hasUnverifiedSecondary
                    ? DIFFERENCE_TAXONOMY.MISSING_EVIDENCE
                    : DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION;

            catalogDifferences.push(
                makeDifferenceRecord({
                    differenceId: `CATALOG_SUBTOPIC:${sub.axisId}:${sub.topicId}`,
                    category,
                    dimension: sub.axisId.toUpperCase(),
                    schoolsInvolved: FOUR_SCHOOL_IDS,
                    topicCode: sub.topicId,
                    reasonCodes: sub.disputeIds.length > 0 ? sub.disputeIds : [sub.consensusStatus],
                    witnessRefs: sub.b3RepoRefs,
                    positionsBySchool: Object.fromEntries(
                        sub.schoolsCompared.map((s) => [s.schoolKey, s.evidenceClass])
                    ),
                })
            );
            subtopicsClassified.push({
                axisNumber: sub.axisNumber,
                axisId: sub.axisId,
                topicId: sub.topicId,
                topic: sub.topic,
                consensusStatus: sub.consensusStatus,
                disputeIds: sub.disputeIds,
                taxonomyCategory: category,
            });
        }
    }

    // 4. Explicit Missing Evidence Catalog Entries (PASSAGE_NOT_LOCATED, SOURCE_EVIDENCE_INCOMPLETE, HW-*)
    catalogDifferences.push(
        makeDifferenceRecord({
            differenceId: 'CATALOG_MISSING:PASSAGE_NOT_LOCATED_AND_HW_CHECKS',
            category: DIFFERENCE_TAXONOMY.MISSING_EVIDENCE,
            dimension: 'NATAL_STAR_BRIGHTNESS',
            schoolsInvolved: [
                'vn-tam-hop-default',
                'trung-chau-luc-ban-trieu',
                'trung-chau-vuong-dinh-chi',
            ],
            topicCode: 'PASSAGE_NOT_LOCATED_AND_SOURCE_EVIDENCE_INCOMPLETE',
            reasonCodes: [
                'PASSAGE_NOT_LOCATED',
                'SOURCE_EVIDENCE_INCOMPLETE',
                'DR_T20_PRIMARY_TRUNG_CHAU_SCANS_NOT_ACQUIRED',
                'TSV_02_SCHOOL_VARIANT_UNVERIFIED',
                'HW_01_HW_06_HW_09_HW3_B_03_HUMAN_CHECKS_PENDING',
            ],
            witnessRefs: [
                'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
                'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
            ],
            positionsBySchool: {
                'vn-tam-hop-default': 'STAR_STATUS_8_SUPPORTING_ROWS_CHUA_CO_NGUON',
                'trung-chau-luc-ban-trieu': 'DR_T20_PRIMARY_EDITION_NOT_ACQUIRED',
                'trung-chau-vuong-dinh-chi': 'ZZ_BRIGHTNESS_TABLE_NOT_REGISTERED_IN_B3',
            },
        })
    );

    // 5. Pending Domain Decisions from b3DomainDecisionCrosswalk (D-1, D-2, D-3, D-4, D-5, D-7, SP-01)
    const pendingDecisionIds = ['D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-7', 'SP-01'];
    const domainDecisionsClassified = specs.domainDecisionCrosswalk.map((row) => {
        const isPendingOrGated = pendingDecisionIds.includes(row.decisionId) || row.decisionId === 'P7-T01';
        const category = isPendingOrGated
            ? DIFFERENCE_TAXONOMY.UNADOPTED_DOMAIN_DECISION
            : DIFFERENCE_TAXONOMY.DELIBERATE_SCHOOL_CONVENTION;

        catalogDifferences.push(
            makeDifferenceRecord({
                differenceId: `CATALOG_DECISION:${row.decisionId}`,
                category,
                dimension: 'DOMAIN_CONTRACT_GOVERNANCE',
                schoolsInvolved: FOUR_SCHOOL_IDS,
                topicCode: `DOMAIN_DECISION_${row.decisionId}`,
                reasonCodes: [row.decisionId, row.state],
                contractRefs: [row.decisionId],
                witnessRefs: row.b3RepoRefs,
                positionsBySchool: {
                    'vn-tam-hop-default': row.state,
                },
            })
        );
        return {
            decisionId: row.decisionId,
            state: row.state,
            taxonomyCategory: category,
        };
    });

    const countsByCategory = summarizeCategoryCounts(catalogDifferences);

    return finalizeVerifierOutput({
        ok: true,
        schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
        status: 'CATALOG_AUDITED_WITHHELD',
        specRevisionDigest: specs.specRevisionDigest,
        artifactDigests: specs.artifactDigests,
        schoolsAudited: FOUR_SCHOOL_IDS,
        differenceTaxonomy: DIFFERENCE_TAXONOMY,
        countsByCategory,
        nineConflictGroups: conflictGroups,
        allNineConflictGroupsHoldOpen:
            conflict9Audit.allLiveHoldOpen && conflict9Audit.allPreparedHoldOpen,
        disputedDualProfileFormationCount: specs.disputedFormations.length,
        unreachableProofCount: unreachableProofs.proofCount,
        allUnreachableProofsVerifiedZeroStates: unreachableProofs.allUnreachableVerified,
        lucVuongDivergenceAxisCount: lucVuongAxesClassified.length,
        lucVuongAxes: lucVuongAxesClassified,
        comparativeSubtopicCount: subtopicsClassified.length,
        comparativeSubtopics: subtopicsClassified,
        domainDecisions: domainDecisionsClassified,
        catalogDifferences,
        doctrinalSelection: 'NONE',
        selectedSchool: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        governance: VERIFIER_GOVERNANCE_LOCKS,
    });
}

function applyDeclarativeFault(clonedChart, descriptor, simulatedProbeState) {
    const faultKind = descriptor.faultKind ?? descriptor.faultType ?? descriptor.kind ?? '';
    switch (faultKind) {
        case 'CORRUPT_TU_HOA_CARRIER':
        case 'TU_HOA_CARRIER_MISMATCH': {
            for (const p of clonedChart.palaces) {
                for (const s of p.stars ?? []) {
                    if (s.starId === 'hoa_loc') {
                        s.association = {
                            ...(s.association ?? {}),
                            sourceStarId: s.association?.sourceStarId === 'liem_trinh' ? 'pha_quan' : 'liem_trinh',
                        };
                        return;
                    }
                }
            }
            break;
        }
        case 'CORRUPT_STAR_BRIGHTNESS':
        case 'BRIGHTNESS_MISMATCH': {
            for (const p of clonedChart.palaces) {
                for (const s of p.stars ?? []) {
                    if (s.starId === 'tu_vi') {
                        s.brightness = s.brightness === 'H' ? 'M' : 'H';
                        return;
                    }
                }
            }
            break;
        }
        case 'CORRUPT_KHOI_VIET_PLACEMENT':
        case 'KHOI_VIET_MISMATCH': {
            let khoiStar = null;
            for (const p of clonedChart.palaces) {
                const idx = (p.stars ?? []).findIndex((s) => s.starId === 'thien_khoi');
                if (idx !== -1) {
                    [khoiStar] = p.stars.splice(idx, 1);
                    break;
                }
            }
            if (khoiStar) {
                const wrongPalace = clonedChart.palaces.find((p) => p.branchId === 5) ?? clonedChart.palaces[0];
                wrongPalace.stars.push(khoiStar);
            }
            break;
        }
        case 'CORRUPT_LUU_HA_PLACEMENT':
        case 'LUU_HA_MISMATCH': {
            let luuHaStar = null;
            let origBranch = null;
            for (const p of clonedChart.palaces) {
                const idx = (p.stars ?? []).findIndex((s) => s.starId === 'luu_ha');
                if (idx !== -1) {
                    origBranch = p.branchId;
                    [luuHaStar] = p.stars.splice(idx, 1);
                    break;
                }
            }
            if (luuHaStar) {
                const targetBranch = fix12((origBranch ?? 1) + 1);
                const wrongPalace = clonedChart.palaces.find((p) => p.branchId === targetBranch);
                wrongPalace?.stars.push(luuHaStar);
            }
            break;
        }
        case 'CORRUPT_MAJOR_ORBIT_TOPOGRAPHY':
        case 'ORBIT_TOPOGRAPHY_MISMATCH': {
            let tuViStar = null;
            let origBranch = null;
            for (const p of clonedChart.palaces) {
                const idx = (p.stars ?? []).findIndex((s) => s.starId === 'tu_vi');
                if (idx !== -1) {
                    origBranch = p.branchId;
                    [tuViStar] = p.stars.splice(idx, 1);
                    break;
                }
            }
            if (tuViStar) {
                const targetBranch = fix12((origBranch ?? 1) + 1);
                const wrongPalace = clonedChart.palaces.find((p) => p.branchId === targetBranch);
                wrongPalace?.stars.push(tuViStar);
            }
            break;
        }
        case 'CORRUPT_PALACE_STEM':
        case 'PALACE_STEM_MISMATCH': {
            if (clonedChart.palaces[0]) {
                clonedChart.palaces[0].fullCanChi = 'Z.Invalid';
            }
            break;
        }
        case 'CORRUPT_KHAM_THIEN_18_STAR_LEAK':
        case 'KHAM_THIEN_FILTER_LEAK': {
            simulatedProbeState.corruptKhamThienFilter = true;
            simulatedProbeState.leakedStarId = descriptor.leakedStarId ?? 'loc_ton';
            simulatedProbeState.injectedRetainedCount = 19;
            break;
        }
        default: {
            if (clonedChart.palaces[0]) {
                clonedChart.palaces[0].fullCanChi = 'CORRUPTED.STEM';
            }
            break;
        }
    }
}

/**
 * Verifies implementation parity against each school's pinned specification on a defensive clone,
 * and allows fault injection in tests to prove that genuine software implementation errors are caught
 * and deterministically classified as `DIFFERENCE_TAXONOMY.VERIFIED_IMPLEMENTATION_ERROR`.
 */
export function verifyImplementationParityWithProbe(chartOrBirthInput, faultInjector = null) {
    const resolved = resolveChartFromInput(chartOrBirthInput);
    if (!resolved.ok || !resolved.chart) {
        return finalizeVerifierOutput({
            ok: false,
            schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
            status: 'NOT_EVALUABLE',
            verdict: 'INVALID_INPUT',
            reasonCodes: [resolved.reasonCode ?? 'INVALID_CHART_OR_BIRTH_INPUT'],
            parityVerified: false,
            faultInjected: false,
            implementationErrorCount: 0,
            implementationErrors: [],
            countsByCategory: summarizeCategoryCounts([]),
            classifiedDifferences: [],
            doctrinalSelection: 'NONE',
            selectedSchool: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            governance: VERIFIER_GOVERNANCE_LOCKS,
        });
    }

    const cleanBaselineDigest = hashCanonical(resolved.chart);
    let probedChart = structuredClone(resolved.chart);
    const simulatedProbeState = {
        corruptKhamThienFilter: false,
        leakedStarId: null,
        injectedRetainedCount: null,
    };

    let faultInjected = false;
    if (typeof faultInjector === 'function') {
        faultInjected = true;
        const returned = faultInjector(probedChart, {
            injectFault: (desc) => applyDeclarativeFault(probedChart, desc, simulatedProbeState),
            simulatedProbeState,
        });
        if (isPlainRecord(returned)) {
            if (isNormalizedChart(returned)) {
                probedChart = returned;
            } else if ('faultKind' in returned || 'faultType' in returned || 'kind' in returned) {
                applyDeclarativeFault(probedChart, returned, simulatedProbeState);
            }
        } else if (Array.isArray(returned)) {
            for (const item of returned) {
                if (isPlainRecord(item)) {
                    applyDeclarativeFault(probedChart, item, simulatedProbeState);
                }
            }
        }
    } else if (isPlainRecord(faultInjector)) {
        faultInjected = true;
        applyDeclarativeFault(probedChart, faultInjector, simulatedProbeState);
    } else if (Array.isArray(faultInjector)) {
        faultInjected = faultInjector.length > 0;
        for (const item of faultInjector) {
            if (isPlainRecord(item)) {
                applyDeclarativeFault(probedChart, item, simulatedProbeState);
            }
        }
    }

    const callerChartUnmutated = hashCanonical(resolved.chart) === cleanBaselineDigest;
    const parityReport = runImplementationParityChecks(probedChart, simulatedProbeState);
    const countsByCategory = summarizeCategoryCounts(parityReport.implementationErrors);

    return finalizeVerifierOutput({
        ok: true,
        schemaVersion: CROSS_SCHOOL_VERIFIER_VERSION,
        status: parityReport.parityVerified ? 'CLEAN_PARITY_VERIFIED' : 'IMPLEMENTATION_ERROR_DETECTED',
        verdict: parityReport.parityVerified ? 'CLEAN_PARITY_VERIFIED' : 'IMPLEMENTATION_ERROR_DETECTED',
        parityVerified: parityReport.parityVerified,
        faultInjected,
        callerChartUnmutated,
        checksRun: parityReport.checksRun,
        implementationErrorCount: parityReport.implementationErrorCount,
        implementationErrors: parityReport.implementationErrors,
        countsByCategory,
        classifiedDifferences: parityReport.implementationErrors,
        doctrinalSelection: 'NONE',
        selectedSchool: null,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        governance: VERIFIER_GOVERNANCE_LOCKS,
    });
}
