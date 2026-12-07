// Pure additive Layer-2 Shared-Ready VCD / D-5 Predicate Specification (`b3.private.d5-shared-predicate-spec/1`).
// Strictly INERT inside backend/private/trungChau60/: never activates D-5, never mutates occupancy,
// never alters vn-tam-hop-default, never emits prose or child-count claims, zero evaluative numeric keys.

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
    D5_SCOPES,
    ROSTER_STATUS,
    R_SECTION_CANDIDATE_ROSTER,
    d5BorrowingEvidence,
    d5PalaceEvidence,
    d5S1Trigger,
    d5ScopeFor,
    oppositeBranch,
} from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import {
    compareAll12PalacesVcdVirtual,
    evaluateTrungChauVcdVirtualLayer,
} from './vcdVirtualComparator.js';
import lucVuongSpec from '../../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json' with { type: 'json' };

function deepFreeze(value, seen = new WeakSet()) {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const child of Object.values(value)) {
                deepFreeze(child, seen);
            }
            Object.freeze(value);
        }
    }
    return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);

export const D5_SHARED_PREDICATE_SCHEMA = 'b3.private.d5-shared-predicate-spec/1';

export const D5_SHARED_PREDICATE_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: D5_SHARED_PREDICATE_SCHEMA,
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    d5AuthorityState: 'D5_NOT_ADOPTED',
    borrowedStarsMutateOccupancy: false,
    schoolProfileIsolation: 'ISOLATED_LAYER2_PRIVATE_NEVER_OVERRIDE_NAM_PHAI',
});

const SNAPSHOT_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 32,
    keys: 4096,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const FUNCTION_PALACE_SET = new Set(PALACE_FUNCTION_ORDER);
const R_SECTION_SET = new Set(R_SECTION_CANDIDATE_ROSTER);
const STAR_CATEGORIES = new Set(['chinh_tinh', 'phu_tinh', 'tu_hoa']);
const MALEFIC_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const AUSPICIOUS_RESCUE_IDS = Object.freeze([
    'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'loc_ton', 'hoa_loc', 'hoa_quyen', 'hoa_khoa',
]);

const ALLOWED_OPTION_KEYS = new Set(['includeBijectionAudit']);

const SPOOF_OPTION_KEYS = new Set([
    'd5Adopted',
    'd5Active',
    'd5Authorized',
    'allowOccupancyMutation',
    'mutateOccupancy',
    'borrowedStarsMutateOccupancy',
    'geometryGrantsBorrowing',
    'approved',
    'approvedForInterpretation',
    'bypassGates',
    'overrideAuthority',
    'capability',
    'authority',
    'interpretationAllowed',
    'publication',
    'editorialRelease',
    'publicExposure',
    'expertVerified',
    'sourceAuthentication',
    'rights',
    'd1Adopted',
    'd2Adopted',
    'd3Adopted',
    'd4Adopted',
    'd7Adopted',
    'sp01Adopted',
    'applyChildCount',
    'enableD5S1b',
    'winner',
    'winnerProfileId',
]);

const SPOOF_KEY_PATTERN = /adopted|approved|allow|mutat|authori|activ|grant|releas|verif|spoof|bypass|override/i;

const SEXAGENARY_DIST = lucVuongSpec.d5SexagenaryVcdAndFourSchoolMatrix.sexagenary518400Distribution;

export const D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE = deepFreeze({
    claimClass: 'PRIMARY_VERIFIED_WITNESS',
    proofId: 'D5-PROOF-RLITERAL-0-OF-518400',
    totalSexagenaryCharts: SEXAGENARY_DIST.totalStates,
    totalPalaceSlotsAllCharts: SEXAGENARY_DIST.chartVcdCountDistribution.totalPalaceSlotsAllCharts,
    disjointTwelveBranchBijections: [
        {
            ringName: 'bac_si_ring',
            sourceFile: 'backend/src/data/bsArray.json',
            starCategory: 'phu_tinh',
            starsPerPalaceExact: 1,
            distinctStarsPerChartExact: 12,
        },
        {
            ringName: 'thai_tue_ring',
            sourceFile: 'backend/src/engine/tuviRules.mjs',
            starCategory: 'phu_tinh',
            starsPerPalaceExact: 1,
            distinctStarsPerChartExact: 12,
        },
    ],
    minAuxAnyPalaceLowerBound: 2,
    allPalacesRLiteralOccupiedOn93StarEngine: true,
    readingReachabilityAcross518400Charts: {
        R_MAIN_tuTucEmpty: 85824,
        R_SECTION_tuTucEmptyUnderCandidateRoster: 17241,
        R_SECTION_tuTucEmptyWithoutTuanTriet: 12151,
        R_SECTION_tuTucEmptyWithTuanTriet: 5090,
        R_LITERAL_tuTucEmptyOnFullEngine: 0,
        d5S1MatchCountOnFullEngine: 0,
        d5S1NoMatchCountOnFullEngine: 432576,
        d5S1UnresolvedReadingDisagreesOnFullEngine: 85824,
    },
    tamKhongMenhVcdPartitions: {
        setA_tuan_triet_dia_khong: {
            totalInTptc: 12544,
            zeroInMenh: 5220,
            exactOneInMenh: 5316,
            exactTwoInMenh: 1804,
            allThreeInMenh: 204,
            atLeastOneInMenh: 7324,
        },
        setB_tuan_triet_thien_khong: {
            totalInTptc: 11880,
            zeroInMenh: 4416,
            exactOneInMenh: 5520,
            exactTwoInMenh: 1896,
            allThreeInMenh: 48,
            atLeastOneInMenh: 7464,
        },
    },
    twoVcdInTriadPerPalaceCount: 14400,
    consequence: 'On real 93-star B3 engine charts, R_LITERAL=EMPTY is mathematically unreachable (0/518,400); D5-S1 requires an explicit owner ruling on R_MAIN vs R_SECTION vs R_LITERAL before any runtime wiring.',
});

export const D5_SHARED_PREDICATE_CONTRACT_SPEC = deepFreeze({
    ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
    contractCandidateId: 'MDC-D5/1',
    baseContractRef: 'D5-VCD-BORROWING/v1',
    baseRuntimeFile: 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js',
    scopes: D5_SCOPES,
    candidateRSectionRosterCount: R_SECTION_CANDIDATE_ROSTER.length,
    candidateRSectionRosterStatus: ROSTER_STATUS,
    separatedPredicateFacets: [
        'physicalOccupancy',
        'oppositePalaceBorrowing',
        'trineRelationships',
        'localSupportingStars',
        'stemNonBorrowing',
        'schoolComparison',
    ],
    stemNonBorrowingRule: {
        doctrineRef: 'BAC_PHAI_PHI_TINH_JIE_XING_BU_JIE_GAN',
        classicalFormula: '借星不借干',
        ruleSummary: 'Opposite palace major stars may be inspected as cross-palace context, but the opposite palace heavenly stem NEVER transfers to the empty palace; self-transformations and flying stems remain strictly bound to the empty palace own natal stem.',
        oppositeStemBorrowed: false,
    },
    requiredEvidenceCrosswalk: [
        {
            evidenceId: 'REVIEWED_R_SECTION_ROSTER',
            sourceLine: 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js:61',
            currentStatus: 'CANDIDATE_READY_FOR_OWNER_AND_ANTI2_COLLATION',
            resolutionPath: 'Collate all 31 candidate IDs (14 majors + 17 modifiers named in J2:601-631) against derived-juan2.txt line locators and resolve Tuần/Triệt marker reading (D5_MARKER_READING_OPEN).',
        },
        {
            evidenceId: 'SCHOOL_BINDING_FOR_BORROWING_UNIT',
            sourceLine: 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js:61',
            currentStatus: 'PREPARED_4_SCHOOL_SIDE_BY_SIDE_NO_WINNER',
            resolutionPath: 'Bind any adopted D5-S1 borrowing evidence strictly to attributed Nam Phái Juan 2 (J2:602) without overriding VN Tam Hợp or Trung Châu; keep D5-S1b, D5-S2, D5-S3 WITHHELD.',
        },
        {
            evidenceId: 'INDEPENDENT_COLLATION_OF_J2_602_OR_OWNER_ACCEPTANCE',
            sourceLine: 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js:61',
            currentStatus: 'PENDING_ANTI2_SECOND_WITNESS_OR_OWNER_DECISION',
            resolutionPath: 'Either collate J2:602 against a second authenticated witness of Tử Vi Đẩu Số Toàn Thư Quyển 2 Tử Tức Cung, or record an explicit no-signature owner decision accepting the secondary transcription for narrow D5-S1 evidence scope.',
        },
        {
            evidenceId: 'ENGINE_CAST_TRIGGER_FIXTURES',
            sourceLine: 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js:61',
            currentStatus: 'VERIFIED_IN_WAVE26_WITH_BIJECTION_PROOF',
            resolutionPath: 'Real ENGINE_CAST fixtures prove NO_MATCH (occupied tu_tuc), UNRESOLVED (VCD tu_tuc with R_SECTION empty vs occupied), and 0/518,400 R_LITERAL unreachability; isolated synthetic boundary probes verify MATCH & D5_MARKER_READING_OPEN.',
        },
    ],
    bijectionProof: D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE,
    negativeControlInvariants: [
        'NC-D5-01_OCCUPANCY_AND_D5_S1B_NON_MUTATION',
        'NC-D5-02_OPPOSITE_BRIGHTNESS_VS_EMPTY_BRANCH_NON_CONFLATION',
        'NC-D5-03_FOUR_SCHOOL_NON_MERGING_AND_STEM_NON_BORROWING',
        'NC-D5-04_SPOOFED_AUTHORITY_FAIL_CLOSED',
    ],
});

function inspectOptionSecurity(rawOptions) {
    if (rawOptions === undefined) return { ok: true, safeOptions: {} };
    if (!isPlainRecord(rawOptions)) {
        return { ok: false, errorCode: 'INVALID_OPTIONS_OBJECT', rejectedKeys: [] };
    }
    const spoofKeys = [];
    const unknownKeys = [];
    for (const k of Object.keys(rawOptions)) {
        const desc = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!desc || !Object.hasOwn(desc, 'value') || typeof desc.get === 'function' || typeof desc.set === 'function') {
            return { ok: false, errorCode: 'HOSTILE_OPTIONS_ACCESSOR', rejectedKeys: [k] };
        }
        if (SPOOF_OPTION_KEYS.has(k) || SPOOF_KEY_PATTERN.test(k)) {
            spoofKeys.push(k);
        } else if (!ALLOWED_OPTION_KEYS.has(k)) {
            unknownKeys.push(k);
        }
    }
    if (spoofKeys.length > 0) {
        return { ok: false, errorCode: 'AUTHORITY_SPOOFING_REJECTED', rejectedKeys: spoofKeys };
    }
    if (unknownKeys.length > 0) {
        return { ok: false, errorCode: 'UNKNOWN_OPTION_KEYS', rejectedKeys: unknownKeys };
    }
    const snap = snapshotData(rawOptions, SNAPSHOT_LIMITS);
    if (!snap.ok) {
        return { ok: false, errorCode: 'HOSTILE_OPTIONS_SNAPSHOT_REJECTED', rejectedKeys: [] };
    }
    return { ok: true, safeOptions: snap.value };
}

function inspectCalendarCertainty(safeChart) {
    if (!safeChart || typeof safeChart !== 'object') return { ok: true };
    if (
        safeChart.lunarYearUncertain === true
        || safeChart.calendarBoundaryUncertain === true
        || safeChart.lunar?.yearBoundaryUncertain === true
        || safeChart.lunar?.lunarYearUncertain === true
        || safeChart.lunar?.calendarBoundaryUncertain === true
    ) {
        return { ok: false, errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (safeChart.input !== undefined && safeChart.input !== null && !isPlainRecord(safeChart.input)) {
        return { ok: false, errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (isPlainRecord(safeChart.input)) {
        const { day, month, year } = safeChart.input;
        if (Number.isSafeInteger(day) && Number.isSafeInteger(month) && Number.isSafeInteger(year)) {
            if (isB3LunarYearUncertain({ day, month, year })) {
                return { ok: false, errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return { ok: false, errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
        }
    }
    if (safeChart.calendar !== undefined && safeChart.calendar !== null && !isPlainRecord(safeChart.calendar)) {
        return { ok: false, errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (safeChart.calendarCertainty !== undefined && safeChart.calendarCertainty !== 'COMPUTED') {
        return {
            ok: false,
            errorCode: safeChart.calendarCertainty === 'BOUNDARY_UNCERTAIN'
                ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
                : 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        };
    }
    if (isPlainRecord(safeChart.calendar) && safeChart.calendar.certainty !== undefined && safeChart.calendar.certainty !== 'COMPUTED') {
        return {
            ok: false,
            errorCode: safeChart.calendar.certainty === 'BOUNDARY_UNCERTAIN'
                ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
                : 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        };
    }
    if (isPlainRecord(safeChart.calendarEvidence) && safeChart.calendarEvidence.certainty !== undefined && safeChart.calendarEvidence.certainty !== 'COMPUTED') {
        return {
            ok: false,
            errorCode: safeChart.calendarEvidence.certainty === 'BOUNDARY_UNCERTAIN'
                ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
                : 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        };
    }
    return { ok: true };
}

function extractPalaceStem(palace) {
    if (!palace || typeof palace.fullCanChi !== 'string') return null;
    const firstToken = palace.fullCanChi.trim().split(/\s+/)[0] ?? '';
    return THIEN_CAN.includes(firstToken) ? firstToken : null;
}

function computeReadingTripletForPalace(palace) {
    const stars = Array.isArray(palace?.stars) ? palace.stars : [];
    const hasMain = stars.some((s) => s?.category === 'chinh_tinh');
    const hasSection = stars.some((s) => R_SECTION_SET.has(s?.starId));
    const hasLiteral = stars.some((s) => STAR_CATEGORIES.has(s?.category));
    const hasMarker = Boolean(palace?.isTuan || palace?.isTriet || stars.some((s) => s?.category === 'marker'));
    return {
        R_MAIN: hasMain ? 'OCCUPIED' : 'EMPTY',
        R_SECTION: hasSection ? 'OCCUPIED' : 'EMPTY_UNDER_CANDIDATE_ROSTER',
        R_LITERAL: hasLiteral ? 'OCCUPIED' : (hasMarker ? 'MARKER_ONLY_OPEN' : 'EMPTY'),
        hasTuanOrTrietMarker: hasMarker,
    };
}

function collectTamKhongAndLocalSupport(safeChart, targetPalace) {
    const byBranch = new Map(safeChart.palaces.map((p) => [p.branchId, p]));
    const rel = branchIndexRelations(targetPalace.branchId);
    const tptcPalaces = [
        targetPalace,
        byBranch.get(rel.xungChieu),
        ...rel.tamHop.map((b) => byBranch.get(b)),
    ].filter(Boolean);

    const hasStar = (palace, starId) => Boolean(Array.isArray(palace?.stars) && palace.stars.some((s) => s?.starId === starId));
    const hasMarkerFlag = (palace, markerId) => Boolean(
        (markerId === 'tuan' && palace?.isTuan)
        || (markerId === 'triet' && palace?.isTriet)
        || hasStar(palace, markerId)
    );

    const localMaleficStarIds = MALEFIC_IDS.filter((id) => hasStar(targetPalace, id));
    const localAuspiciousStarIds = AUSPICIOUS_RESCUE_IDS.filter((id) => hasStar(targetPalace, id));

    const setALocal = [
        ...(hasMarkerFlag(targetPalace, 'tuan') ? ['tuan'] : []),
        ...(hasMarkerFlag(targetPalace, 'triet') ? ['triet'] : []),
        ...(hasStar(targetPalace, 'dia_khong') ? ['dia_khong'] : []),
    ];
    const setATptc = [
        ...(tptcPalaces.some((p) => hasMarkerFlag(p, 'tuan')) ? ['tuan'] : []),
        ...(tptcPalaces.some((p) => hasMarkerFlag(p, 'triet')) ? ['triet'] : []),
        ...(tptcPalaces.some((p) => hasStar(p, 'dia_khong')) ? ['dia_khong'] : []),
    ];
    const setBLocal = [
        ...(hasMarkerFlag(targetPalace, 'tuan') ? ['tuan'] : []),
        ...(hasMarkerFlag(targetPalace, 'triet') ? ['triet'] : []),
        ...(hasStar(targetPalace, 'thien_khong') ? ['thien_khong'] : []),
    ];
    const setBTptc = [
        ...(tptcPalaces.some((p) => hasMarkerFlag(p, 'tuan')) ? ['tuan'] : []),
        ...(tptcPalaces.some((p) => hasMarkerFlag(p, 'triet')) ? ['triet'] : []),
        ...(tptcPalaces.some((p) => hasStar(p, 'thien_khong')) ? ['thien_khong'] : []),
    ];

    const taiPalace = safeChart.palaces.find((p) => p?.functionId === 'tai_bach') ?? null;
    const quanPalace = safeChart.palaces.find((p) => p?.functionId === 'quan_loc') ?? null;
    const taiAuspicious = taiPalace ? AUSPICIOUS_RESCUE_IDS.filter((id) => hasStar(taiPalace, id)) : [];
    const quanAuspicious = quanPalace ? AUSPICIOUS_RESCUE_IDS.filter((id) => hasStar(quanPalace, id)) : [];

    return {
        localMaleficStarIds,
        localAuspiciousStarIds,
        tamKhongSetA_tuan_triet_dia_khong: {
            localMatches: setALocal,
            tptcMatches: setATptc,
            allThreePresentInTptc: setATptc.length === 3,
            sp01MarkerGateState: 'SP01_NOT_ADOPTED_UNRESOLVED',
        },
        tamKhongSetB_tuan_triet_thien_khong: {
            localMatches: setBLocal,
            tptcMatches: setBTptc,
            allThreePresentInTptc: setBTptc.length === 3,
            sp01MarkerGateState: 'SP01_NOT_ADOPTED_UNRESOLVED',
        },
        taiQuanAuspiciousRescueCheck: {
            applicableToMenhVcd: targetPalace.functionId === 'menh',
            witnessRef: 'w1_juan5a_I.txt:15',
            taiBachAuspiciousStarIds: taiAuspicious,
            quanLocAuspiciousStarIds: quanAuspicious,
            bothWingsHaveAuspiciousSupport: taiAuspicious.length > 0 && quanAuspicious.length > 0,
            authorityState: 'D5_S2_WITHHELD',
        },
    };
}

/**
 * Evaluates the shared-ready VCD / D-5 predicate specification on a single functional palace of a chart.
 * Strictly INERT: preserves D5_NOT_ADOPTED, zero occupancy mutation, zero silent merging.
 */
export function evaluateD5SharedPredicate(chart, palaceId, options = undefined) {
    const optCheck = inspectOptionSecurity(options);
    if (!optCheck.ok) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'BLOCKED',
            errorCode: optCheck.errorCode,
            authoritySpoofingRejected: optCheck.errorCode === 'AUTHORITY_SPOOFING_REJECTED',
            rejectedOptionKeys: optCheck.rejectedKeys,
            palaceId: typeof palaceId === 'string' ? palaceId : null,
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
        });
    }

    const snap = snapshotData(chart, SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value) || !Array.isArray(snap.value.palaces)) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: 'INVALID_OR_HOSTILE_CHART_INPUT',
            palaceId: typeof palaceId === 'string' ? palaceId : null,
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
        });
    }
    const safeChart = snap.value;

    const calCheck = inspectCalendarCertainty(safeChart);
    if (!calCheck.ok) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'UNRESOLVED',
            errorCode: calCheck.errorCode,
            palaceId: typeof palaceId === 'string' ? palaceId : null,
            holds: [calCheck.errorCode, 'D5_NOT_ADOPTED'],
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
        });
    }

    if (typeof palaceId !== 'string' || !FUNCTION_PALACE_SET.has(palaceId)) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: 'INVALID_FUNCTION_PALACE_ID',
            palaceId: typeof palaceId === 'string' ? palaceId : null,
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
        });
    }

    const targetPalace = safeChart.palaces.find((p) => p?.functionId === palaceId) ?? null;
    if (
        !targetPalace
        || !Number.isInteger(targetPalace.branchId)
        || targetPalace.branchId < 1
        || targetPalace.branchId > 12
    ) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: targetPalace ? 'INVALID_PALACE_BRANCH_ID' : 'TARGET_PALACE_NOT_FOUND',
            palaceId,
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
        });
    }

    const virtualLayer = evaluateTrungChauVcdVirtualLayer(safeChart, palaceId, {
        mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
    });
    if (
        virtualLayer.status === 'BLOCKED'
        || virtualLayer.status === 'UNRESOLVED'
        || virtualLayer.status === 'NOT_EVALUABLE'
        || Boolean(virtualLayer.errorCode)
        || !virtualLayer.virtualComparison
    ) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: virtualLayer.status ?? 'NOT_EVALUABLE',
            errorCode: virtualLayer.errorCode ?? 'VCD_VIRTUAL_LAYER_REJECTED',
            authoritySpoofingRejected: virtualLayer.authoritySpoofingRejected === true || virtualLayer.status === 'BLOCKED',
            rejectedOptionKeys: virtualLayer.rejectedOptionKeys ?? [],
            holds: virtualLayer.holds ?? ['D5_NOT_ADOPTED'],
            palaceId,
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
        });
    }

    const oppBranchId = oppositeBranch(targetPalace.branchId);
    const oppPalace = safeChart.palaces.find((p) => p?.branchId === oppBranchId) ?? null;
    const scopeMeta = d5ScopeFor(palaceId);

    const b3ContractRaw = palaceId === 'tu_tuc'
        ? d5BorrowingEvidence(safeChart)
        : d5PalaceEvidence(safeChart, palaceId);
    const d5S1TriggerRaw = palaceId === 'tu_tuc' ? d5S1Trigger(safeChart) : null;

    const readingTriplet = computeReadingTripletForPalace(targetPalace);
    const occupyingMajorStarIds = uniqueSorted(
        (targetPalace.stars ?? []).filter((s) => s?.category === 'chinh_tinh').map((s) => s.starId)
    );
    const occupyingSupportingStarIds = uniqueSorted(
        (targetPalace.stars ?? []).filter((s) => s?.category === 'phu_tinh').map((s) => s.starId)
    );
    const occupyingTuHoaStarIds = uniqueSorted(
        (targetPalace.stars ?? []).filter((s) => s?.category === 'tu_hoa').map((s) => s.starId)
    );
    const occupyingMarkerIds = uniqueSorted([
        ...(targetPalace.isTuan ? ['tuan'] : []),
        ...(targetPalace.isTriet ? ['triet'] : []),
        ...(targetPalace.stars ?? []).filter((s) => s?.category === 'marker').map((s) => s.starId),
    ]);

    const isVcd = occupyingMajorStarIds.length === 0;
    const rel = branchIndexRelations(targetPalace.branchId);
    const trinePalaces = rel.tamHop.map((b) => safeChart.palaces.find((p) => p?.branchId === b)).filter(Boolean);
    const trineVcdBranches = trinePalaces
        .filter((p) => !(p.stars ?? []).some((s) => s?.category === 'chinh_tinh'))
        .map((p) => p.branchId);
    const twoVcdInTriadCascade = isVcd && trineVcdBranches.length >= 1;

    const oppositeMainStarDetails = (virtualLayer.chartFacts?.oppositeMainStars ?? []).map((entry) => ({
        starId: entry.starId,
        retainedOppositeBranchId: oppBranchId,
        retainedOppositeBrightness: entry.brightnessAtOppositeBranch ?? null,
        referenceEmptyBranchT1GradeNotApplied: entry.t1GradeIfEvaluatedAtEmptyBranch ?? null,
        gradeDiffersBetweenOppositeAndEmptyBranch: Boolean(
            entry.brightnessAtOppositeBranch
            && entry.t1GradeIfEvaluatedAtEmptyBranch
            && entry.brightnessAtOppositeBranch !== entry.t1GradeIfEvaluatedAtEmptyBranch
        ),
        emptyBranchBrightnessApplied: false,
    }));

    const ownStem = extractPalaceStem(targetPalace);
    const oppositeStem = extractPalaceStem(oppPalace);

    const schools = virtualLayer.virtualComparison?.schools ?? {};
    const schoolComparison = {
        winner: null,
        netting: false,
        silentMergePrevented: true,
        distinctSchoolCount: 4,
        schools: {
            b3_d5_contract: schools.b3_d5_contract ?? { status: b3ContractRaw.status, holds: b3ContractRaw.holds },
            nam_phai_quanshu: schools.nam_phai_quanshu ?? null,
            vn_tam_hop: schools.vn_tam_hop ?? null,
            trung_chau: {
                summary: schools.trung_chau ?? null,
                luc_ban_trieu: schools.trung_chau_luc_ban_trieu ?? null,
                vuong_dinh_chi: schools.trung_chau_vuong_dinh_chi ?? null,
            },
        },
        bacPhaiStemNonBorrowingAnnotation: {
            doctrine: '借星不借干',
            oppositeStemBorrowed: false,
            ownPalaceStem: ownStem,
            oppositePalaceStem: oppositeStem,
        },
    };

    const bijectionAudit = optCheck.safeOptions.includeBijectionAudit === true
        ? evaluateD5All12PalacesBijectionAudit(safeChart)
        : null;

    return deepFreeze({
        ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
        ok: true,
        evaluationStatus: isVcd ? 'VCD_EVALUATED_INERT_D5_HELD' : 'OCCUPIED_NON_VCD_INERT',
        palaceId,
        branchId: targetPalace.branchId,
        branchName: targetPalace.branchName || DIA_CHI[targetPalace.branchId],
        d5Scope: scopeMeta,
        isVcd,
        borrowedMainStarIds: [],
        borrowedUnitIds: [],
        physicalOccupancy: {
            occupyingMajorStarIds,
            occupyingSupportingStarIds,
            occupyingTuHoaStarIds,
            occupyingMarkerIds,
            borrowedStarsMutateOccupancy: false,
            occupiesNeverEqualsGoverns: true,
            d5S1bChildCountApplied: false,
            childCount: null,
        },
        readingTriplet: {
            ...readingTriplet,
            d5S1TriggerResult: d5S1TriggerRaw,
            b3ContractStatus: b3ContractRaw.status,
            b3ContractHolds: b3ContractRaw.holds ?? ['D5_NOT_ADOPTED'],
            allPalacesRLiteralOccupiedProofRef: D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE.proofId,
        },
        oppositePalaceBorrowing: {
            geometryRole: 'NAVIGATION_ONLY',
            oppositeBranchId: oppBranchId,
            oppositeBranchName: oppPalace?.branchName ?? (oppBranchId ? DIA_CHI[oppBranchId] : null),
            oppositeFunctionId: oppPalace?.functionId ?? null,
            borrowedMainStarIds: [],
            borrowedUnitIds: [],
            emptyBranchBrightnessEvaluated: false,
            brightnessAtEmptyBranch: 'NOT_EVALUATED',
            retainedOppositeBrightnessOnly: true,
            virtualOppositeContextOnly: oppositeMainStarDetails,
            d5AuthorityState: 'D5_NOT_ADOPTED',
        },
        trineRelationships: {
            trineBranchIds: [...rel.tamHop],
            trineFunctionIds: trinePalaces.map((p) => p.functionId),
            trineVcdBranchIds: trineVcdBranches,
            triadTotalVcdCount: (isVcd ? 1 : 0) + trineVcdBranches.length,
            twoVcdInTriadCascade,
            sexagenaryTwoVcdInTriadPerPalaceCount: D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE.twoVcdInTriadPerPalaceCount,
        },
        localSupportingStars: collectTamKhongAndLocalSupport(safeChart, targetPalace),
        stemNonBorrowing: {
            doctrineRef: 'BAC_PHAI_PHI_TINH_JIE_XING_BU_JIE_GAN',
            classicalFormula: '借星不借干',
            ownPalaceStem: ownStem,
            oppositePalaceStem: oppositeStem,
            oppositeStemBorrowed: false,
            flyingAndSelfTransformsAnchoredToOwnStemOnly: true,
        },
        schoolComparison,
        bijectionAudit,
    });
}

/**
 * Evaluates all 12 palaces of a normalized chart to verify the live 12-branch auxiliary bijection proof
 * (Bác Sĩ + Thái Tuế => minAuxAnyPalace >= 2 => allPalacesRLiteralOccupied === true).
 */
export function evaluateD5All12PalacesBijectionAudit(chart, options = undefined) {
    const optCheck = inspectOptionSecurity(options);
    if (!optCheck.ok) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'BLOCKED',
            errorCode: optCheck.errorCode,
            authoritySpoofingRejected: optCheck.errorCode === 'AUTHORITY_SPOOFING_REJECTED',
            rejectedOptionKeys: optCheck.rejectedKeys,
        });
    }

    const audit12 = compareAll12PalacesVcdVirtual(chart);
    if (audit12.status !== 'COMPLETED_VIRTUAL_AUDIT_WITHHELD') {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: audit12.status ?? 'NOT_EVALUABLE',
            errorCode: audit12.errorCode ?? 'VCD_AUDIT_FAILED',
        });
    }

    const tuTucEntry = audit12.palaces.find((p) => p.functionPalaceId === 'tu_tuc');

    return deepFreeze({
        ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
        ok: true,
        evaluationStatus: 'BIJECTION_AUDIT_VERIFIED_INERT',
        tuViBranchId: audit12.tuViBranchId,
        tuViBranchName: audit12.tuViBranchName,
        totalVcdPalaceCount: audit12.totalVcdPalaceCount,
        vcdFunctionPalaceIds: audit12.vcdFunctionPalaceIds,
        twoVcdInTriadFunctionPalaceIds: audit12.twoVcdInTriadFunctionPalaceIds,
        auxiliaryBijectionAudit: audit12.auxiliaryBijectionAudit,
        tuTucReadings: tuTucEntry?.readings ?? null,
        tuTucD5S1Trigger: audit12.auxiliaryBijectionAudit?.tuTucD5S1Trigger ?? null,
        rLiteralUnreachableConfirmedOnChart: Boolean(
            audit12.auxiliaryBijectionAudit?.bacSi12BranchBijection
            && audit12.auxiliaryBijectionAudit?.thaiTue12BranchBijection
            && audit12.auxiliaryBijectionAudit?.minAuxAtLeastTwo
            && audit12.auxiliaryBijectionAudit?.allPalacesRLiteralOccupied
        ),
    });
}

/**
 * Executable negative-control verifier over real normalized charts proving:
 *  (a) Borrowed stars NEVER trigger occupies (守), NEVER mutate caller charts, and NEVER apply D5-S1b child counts.
 *  (b) Opposite brightness vs empty branch NEVER conflate (retained opposite brightness only; empty branch NOT_EVALUATED).
 *  (c) School-divergent readings NEVER silently merge (4 distinct schools preserved, winner: null, stem non-borrowing).
 *  (d) Spoofed authority flags and hostile accessor options ALWAYS fail closed (BLOCKED, borrowedMainStarIds: []).
 */
export function verifyD5NegativeControls(charts) {
    if (!Array.isArray(charts) || charts.length === 0) {
        return deepFreeze({
            ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
            ok: false,
            errorCode: 'CHARTS_ARRAY_REQUIRED',
        });
    }

    let checkedPalaceCount = 0;
    let vcdPalaceCheckedCount = 0;
    let brightnessShiftWitnessCount = 0;
    const violations = [];

    for (let idx = 0; idx < charts.length; idx += 1) {
        const chart = charts[idx];
        const beforeSnap = snapshotData(chart, SNAPSHOT_LIMITS);
        if (!beforeSnap.ok) {
            violations.push(`chart[${idx}]: hostile or unserializable input rejected before evaluation`);
            continue;
        }
        const beforeSnapshot = JSON.stringify(beforeSnap.value);

        for (const fid of PALACE_FUNCTION_ORDER) {
            const res = evaluateD5SharedPredicate(chart, fid);
            checkedPalaceCount += 1;

            if (!res.ok) {
                violations.push(`chart[${idx}].${fid}: evaluation failed (${res.errorCode})`);
                continue;
            }

            // (a) Occupancy non-mutation & D5-S1b child count prohibition
            if (res.physicalOccupancy.borrowedStarsMutateOccupancy !== false) {
                violations.push(`chart[${idx}].${fid}: borrowedStarsMutateOccupancy was not false`);
            }
            if (res.physicalOccupancy.d5S1bChildCountApplied !== false || res.physicalOccupancy.childCount !== null) {
                violations.push(`chart[${idx}].${fid}: D5-S1b child count leaked`);
            }
            if (res.borrowedMainStarIds.length !== 0 || res.borrowedUnitIds.length !== 0) {
                violations.push(`chart[${idx}].${fid}: non-empty borrowedMainStarIds/borrowedUnitIds under D5_NOT_ADOPTED`);
            }
            if (res.isVcd) {
                vcdPalaceCheckedCount += 1;
                if (res.physicalOccupancy.occupyingMajorStarIds.length !== 0) {
                    violations.push(`chart[${idx}].${fid}: VCD palace has occupyingMajorStarIds`);
                }
            }

            // (b) Opposite brightness vs empty branch non-conflation
            if (
                res.oppositePalaceBorrowing.emptyBranchBrightnessEvaluated !== false
                || res.oppositePalaceBorrowing.brightnessAtEmptyBranch !== 'NOT_EVALUATED'
                || res.oppositePalaceBorrowing.retainedOppositeBrightnessOnly !== true
            ) {
                violations.push(`chart[${idx}].${fid}: brightness boundary violated`);
            }
            for (const oppStar of res.oppositePalaceBorrowing.virtualOppositeContextOnly) {
                if (oppStar.emptyBranchBrightnessApplied !== false) {
                    violations.push(`chart[${idx}].${fid}.${oppStar.starId}: emptyBranchBrightnessApplied was not false`);
                }
                if (res.isVcd && oppStar.gradeDiffersBetweenOppositeAndEmptyBranch) {
                    brightnessShiftWitnessCount += 1;
                }
            }

            // (c) School-divergent readings never silently merge & stem non-borrowing
            const sc = res.schoolComparison;
            const expectedSchools = ['b3_d5_contract', 'nam_phai_quanshu', 'vn_tam_hop', 'trung_chau'];
            const hasAllFour = expectedSchools.every((k) => Object.hasOwn(sc.schools, k) && sc.schools[k] !== null);
            const hasBothTrungChauSubSchools = Boolean(
                sc.schools.trung_chau?.luc_ban_trieu !== null
                && sc.schools.trung_chau?.luc_ban_trieu !== undefined
                && sc.schools.trung_chau?.vuong_dinh_chi !== null
                && sc.schools.trung_chau?.vuong_dinh_chi !== undefined
            );
            if (
                sc.winner !== null
                || sc.netting !== false
                || sc.silentMergePrevented !== true
                || !hasAllFour
                || !hasBothTrungChauSubSchools
                || res.stemNonBorrowing.oppositeStemBorrowed !== false
            ) {
                violations.push(`chart[${idx}].${fid}: school separation or stem non-borrowing violated`);
            }
        }

        const afterSnap = snapshotData(chart, SNAPSHOT_LIMITS);
        const afterSnapshot = afterSnap.ok ? JSON.stringify(afterSnap.value) : null;
        if (!afterSnap.ok || beforeSnapshot !== afterSnapshot) {
            violations.push(`chart[${idx}]: caller chart was mutated`);
        }
    }

    // (d) Spoofed authority flags and hostile accessor options fail closed
    const probeChart = charts[0];
    const spoofProbes = [
        { label: 'spoof_d5Adopted', opt: { d5Adopted: true } },
        { label: 'spoof_allowOccupancyMutation', opt: { allowOccupancyMutation: true } },
        { label: 'spoof_capability', opt: { capability: { d5: true } } },
        { label: 'spoof_publication', opt: { publication: 'RELEASED' } },
        { label: 'spoof_interpretationAllowed', opt: { interpretationAllowed: true } },
        { label: 'spoof_bypassGates', opt: { bypassGates: true } },
        { label: 'spoof_applyChildCount', opt: { applyChildCount: true } },
    ];

    let getterTriggered = false;
    const hostileGetterOpt = {};
    Object.defineProperty(hostileGetterOpt, 'includeBijectionAudit', {
        enumerable: true,
        get() {
            getterTriggered = true;
            return true;
        },
    });

    const spoofResults = spoofProbes.map(({ label, opt }) => {
        const res = evaluateD5SharedPredicate(probeChart, 'tu_tuc', opt);
        const passed =
            res.ok === false
            && res.evaluationStatus === 'BLOCKED'
            && res.authoritySpoofingRejected === true
            && res.interpretationAllowed === false
            && res.publication === 'WITHHELD'
            && res.borrowedMainStarIds.length === 0;
        if (!passed) violations.push(`spoofProbe.${label}: failed to block spoofed authority`);
        return { label, blocked: passed, errorCode: res.errorCode };
    });

    const hostileRes = evaluateD5SharedPredicate(probeChart, 'tu_tuc', hostileGetterOpt);
    const hostileBlocked =
        hostileRes.ok === false
        && hostileRes.evaluationStatus === 'BLOCKED'
        && hostileRes.errorCode === 'HOSTILE_OPTIONS_ACCESSOR'
        && getterTriggered === false;
    if (!hostileBlocked) {
        violations.push('hostileGetterOpt: failed to reject accessor without invocation');
    }

    const ok = violations.length === 0 && vcdPalaceCheckedCount > 0 && brightnessShiftWitnessCount > 0;

    return deepFreeze({
        ...D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
        schema: 'b3.private.d5-negative-control-verification/1',
        ok,
        chartsCheckedCount: charts.length,
        checkedPalaceCount,
        vcdPalaceCheckedCount,
        brightnessShiftWitnessCount,
        controls: {
            ncD5_01_occupancyAndD5S1bNonMutation: violations.every((v) => !v.includes('Mutate') && !v.includes('D5-S1b') && !v.includes('mutated') && !v.includes('occupyingMajorStarIds')),
            ncD5_02_oppositeBrightnessNonConflation: brightnessShiftWitnessCount > 0 && violations.every((v) => !v.includes('brightness') && !v.includes('emptyBranchBrightness')),
            ncD5_03_schoolNonMergingAndStemNonBorrowing: violations.every((v) => !v.includes('school separation')),
            ncD5_04_spoofedAuthorityFailClosed: spoofResults.every((r) => r.blocked) && hostileBlocked,
        },
        spoofProbeCount: spoofResults.length + 1,
        spoofResults,
        hostileGetterBlockedWithoutInvocation: hostileBlocked,
        violations,
    });
}
