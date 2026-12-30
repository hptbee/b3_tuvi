// Phase H2-H4 Hardened Shared Temporal Structural Display Module.
// Strictly self-contained under backend/src/ (zero imports from outside backend/src/).
// Wired to live MDC-D7/1#D7-LN1 (calculation-only Luu Thai Tue pointer) and
// MDC-D3-TUHOA/1#OD-D3-TUHOA-AB (natal-only Tu Hoa & DV-5 parallel Dai Van display).
// Fail-closed UNRESOLVED_AUTHORITY on null, missing, simulated, or forged authority.
// Strict pointer allowlist (F-02): surfaces ONLY adopted LUU_THAI_TUE_QUANSHU_YEAR_BRANCH
// + DV-5 parallel DV-1/DV-4 candidate branch/age-range metadata (winner: null).
// Strictly filters out ANNUAL_THIEN_MA_T1 (P7-T05), ANNUAL_THIEN_DUC_NGUYET_DUC,
// DAI_VAN_TU_HOA, ANNUAL_TU_HOA, T1 annual luu-tinh branch IDs, 11 CAT3E Dau Quan,
// NGUYET_HAN, and childhood Dong Han.
// Zero free-text prose, zero ISO date strings outside metadata, datedEventProblems() === 0,
// scoring: 'NONE', netting: false, winner: null, publicRelease: 'WITHHELD'.

import { createHash } from 'node:crypto';
import { types as utilTypes } from 'node:util';
import { convertB3, isB3LunarYearUncertain, b3LunarYearUncertainDates } from '../calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../engine/constants.js';
import { hourBranchIndex } from '../engine/hourBranch.js';
import { normalizeChart } from '../engine/normalizeChart.js';
import { branchIndexRelations } from '../engine/palaceRelation.js';
import { calculateTuVi } from '../engine/tuviRules.mjs';
import { isPlainRecord, snapshotData } from '../knowledge/semantics/plainSnapshot.js';
import { COMBINED_AUTHORITY_MODE, DECISION_LANES, activeDecisions, decisionLanes, inspectAuthority } from '../knowledge/semantics/domainContracts/authority.js';
import { DK } from '../knowledge/semantics/domainContracts/contracts.js';
import { D7_DAU_QUAN_BOUNDARY_LOCK, D7_WAVE2_BOUNDARY_LOCKS, d7ConventionAdoption } from '../knowledge/semantics/domainContracts/d7Temporal.js';
import {
    LUU_THAI_TUE_PROFILE,
    LUU_THAI_TUE_SOURCES,
    luuThaiTuePosition,
} from './temporalStructure.js';
import { CLASSICAL_MAJOR_PROFILE, classicalMajorCapability } from './classicalMajor.js';
import { MODERN_MAJOR_PROFILE, modernMajorCapability } from './modernMajor.js';
import { classifyViewDate } from './calendarEvidence.js';
import { DERIVED_AGE_CONVENTION } from './derivedAge.js';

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

function canonicalValue(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalValue);
    const out = {};
    for (const k of Object.keys(value).sort()) {
        out[k] = canonicalValue(value[k]);
    }
    return out;
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');
}

export const SHARED_TEMPORAL_DISPLAY_SCHEMA = 'b3.shared.temporal-display/1';
export const PUBLIC_TEMPORAL_SURFACE_SCHEMA = 'b3.public.temporal-surface/1';
export const SHARED_TEMPORAL_DISPLAY_MAX_BYTES = 128 * 1024;
export const REQUIRED_TEMPORAL_AUTHORITY_KEYS = Object.freeze([DK.D7_LN1, DK.OD_D3_TUHOA_AB]);
export const D7_ASSESS_V1_KEY = DK.D7_ASSESS_V1 ?? 'MDC-D7-ASSESS/1#D7-ASSESS-V1';

export const TEMPORAL_DISPLAY_ALLOWED_POINTERS = Object.freeze([
    'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
    'DV1_QUANSHU_CLASSICAL_CANDIDATE',
    'DV4_IZTRO_MODERN_CANDIDATE',
]);

export const TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES = Object.freeze([
    'ANNUAL_THIEN_MA_T1',
    'P7_T05',
    'ANNUAL_THIEN_DUC_NGUYET_DUC',
    'DAI_VAN_TU_HOA',
    'ANNUAL_TU_HOA',
    'T1_ANNUAL_LUU_BRANCH_IDS',
    'CAT3E_DAU_QUAN_11_PALACES',
    'NGUYET_HAN',
    'DONG_HAN_CHILDHOOD',
    'GENERIC_LUU_NIEN',
]);

export const PHASE_H3_DOCTRINAL_LOCKS = deepFreeze({
    Q1_TRUC_PHU_VS_QUAN_PHU: {
        questionId: 'H3-Q1',
        disposition: 'KEEP_SEPARATE_WITHHOLD_ANNUAL',
        separateNatalStarIds: ['quan_phu_1ee7', 'quan_phu_f9', 'truc_phu', 'tau_thu', 'tuong_quan'],
        isolatedAnnualTriadHomonyms: [
            'phi_thien_tam_sat_tau_thu',
            'phi_thien_tam_sat_tuong_quan',
            'phi_thien_tam_sat_truc_phu',
        ],
        rawHanAutoAliasingForbidden: true,
        quanPhuGoodStarsEngineBucketIsUiArtifactOnly: true,
        annualPlacementStatus: 'BLOCKED',
    },
    Q2_KIEP_SAT_VS_DIA_KIEP: {
        questionId: 'H3-Q2',
        disposition: 'KEEP_SEPARATE_WITHHOLD_UNGLOSSED_TRANSIT',
        hourStarId: 'dia_kiep',
        yearBranchTriadStarId: 'kiep_sat',
        kiepSatReachableBranches: [3, 6, 9, 12],
        p2ShaWiderArmStatus: 'UNRESOLVED',
        unglossedTransitStatus: 'UNRESOLVED',
    },
    Q3_THIEN_MA_KHONG_VONG: {
        questionId: 'H3-Q3',
        disposition: 'KEEP_SEPARATE_WITHHOLD_P7_T05',
        khongVongIsClassWordPerClause: true,
        separateMechanismIds: ['dia_khong', 'thien_khong', 'isTuan', 'isTriet'],
        setA: ['isTuan', 'isTriet', 'dia_khong'],
        setB: ['isTuan', 'isTriet', 'thien_khong'],
        setsMerged: false,
        fiveElementPolarityInversionPreserved: true,
        blanketMaleficHardcodingForbidden: true,
        odSupKv01AppliesToKhongVong: false,
        odSupKv01Scope: 'THIEN_KHOI_THIEN_VIET_ONLY',
        annualThienMaT1Status: 'WITHHELD_FILTERED_OUT',
    },
    Q4_TANG_DIEU_CLUSTERS_AND_ANNUAL_NGUYET_DUC: {
        questionId: 'H3-Q4',
        disposition: 'WITHHOLD_ANNUAL_KEEP_SEPARATE_NATAL',
        luuTinhTangMonGroupStatus: 'BLOCKED',
        trucLaTamHanStatus: 'EXCLUDED_OPAQUE',
        tuePhaSeparatedFromDaiHao: true,
        luuKhocHuStatus: 'BLOCKED_T1_ONLY_OD_SRC_TB_01',
        annualNguyetDucStartBranchId: 1,
        natalNguyetDucStartBranchId: 6,
        annualAndNatalNguyetDucMerged: false,
        autoPhaCachLabellingForbidden: true,
        deterministicMortalityForbidden: true,
    },
    Q5_MENH_THAN_AGE30_HANDOVER: {
        questionId: 'H3-Q5',
        disposition: 'WITHHOLD_AGE30_CUTOFF_KEEP_SEPARATE_4_SCHOOLS',
        age30HardCutoffApplied: false,
        winnerProfileId: null,
        schools: [
            'nam_phai_toan_thu_joint',
            'vn_tam_hop_t1_age30_barred_od_src_tb_01',
            'trung_chau_dia_ban',
            'bac_phai_lai_nhan',
        ],
        evenOffsetInvariantOffsets: [0, 2, 4, 6, 8, 10],
    },
    Q6_LUU_LOC_AND_DONG_HAN: {
        questionId: 'H3-Q6',
        disposition: 'WITHHOLD_CLASSICAL_LUU_LOC_AND_ALL_DONG_HAN',
        luuTinhLocKinhDaStatus: 'BLOCKED',
        dongHanStatus: 'UNRESOLVED_NOT_APPLIED',
        conflictingChildhoodThresholdsAges: [13, 15, 16],
        preCucStatus: 'BEFORE_FIRST_PERIOD_PRE_CUC',
        post12thDecadeStatus: 'AFTER_LAST_PERIOD_POST_12TH_DECADE',
    },
});

export const SHARED_TEMPORAL_DISPLAY_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
    authorityContracts: ['MDC-D7/1', 'MDC-D3-TUHOA/1'],
    requiredDecisionKeys: [...REQUIRED_TEMPORAL_AUTHORITY_KEYS],
    mdcD7WidenedInPlace: false,
    publication: 'WITHHELD',
    publicRelease: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    scoring: 'NONE',
    netting: false,
    polarityNetting: 'NOT_PERFORMED',
    winner: null,
    winnerProfileId: null,
    interpretation: null,
    interpretationStatus: 'UNAVAILABLE',
    method: 'NONE',
    claimedReleasedDelta: 0,
    datedEventProblemsCount: 0,
    presentation: {
        claimKind: 'PERIOD_POSITION_NOT_EVENT',
        datedEvents: 'FORBIDDEN',
        periodRelabel: 'FORBIDDEN',
        noticeCode: 'POSITIONS_ARE_NOT_LIFE_EVENTS',
    },
});

const PRODUCT_RANGE_TUPLES = deepFreeze({
    from: { year: 1960, month: 1, day: 1 },
    to: { year: 2199, month: 12, day: 31 },
});

const UNCERTAIN_LUNAR_YEAR_TUPLES = deepFreeze(
    b3LunarYearUncertainDates().map((iso) => {
        const [year, month, day] = iso.split('-').map(Number);
        return { year, month, day };
    }),
);

const YEAR_1984_DIVERGENCE_SPANS = deepFreeze([
    { from: { year: 1984, month: 5, day: 30 }, to: { year: 1984, month: 6, day: 28 } },
    { from: { year: 1984, month: 11, day: 23 }, to: { year: 1984, month: 12, day: 31 } },
]);

const DAU_QUAN_HOLD = deepFreeze({
    boundaryId: D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId,
    adoptedByD7Ln1: D7_DAU_QUAN_BOUNDARY_LOCK.adoptedByD7Ln1,
    status: 'BLOCKED',
    gatedPalaceCount: D7_DAU_QUAN_BOUNDARY_LOCK.gatedPalaces.length,
    gatedPalaces: [...D7_DAU_QUAN_BOUNDARY_LOCK.gatedPalaces],
});

const TIEU_VAN_HOLD = deepFreeze({
    status: 'WITHHELD_NOT_ADOPTED',
    conventionId: 'TIEU_VAN_MODERN_IZTRO',
    classicalStatus: 'BLOCKED',
    reasonCode: 'TIEU_VAN_NOT_ADOPTED_UNDER_D7',
});

export const TEMPORAL_ASSESSMENT_SCHEMA = 'b3.temporal-assessment/1';
const B3_D3_DISPUTED_CELLS = new Set(['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']);
const B3_EXTENDED_SECONDARY_SPLIT_CELLS = new Set(['Mậu:hoa_khoa', 'Quý:hoa_khoa']);
const NATAL_HOA_SLOTS = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);

const ALLOWED_BIRTH_KEYS = new Set([
    'day',
    'month',
    'year',
    'hour',
    'minute',
    'gender',
    'name',
    'hourUnknown',
    'canhGioBoundary',
]);
const ALLOWED_VIEW_KEYS = new Set(['date', 'timezone', 'yearBoundary', 'nominalAge']);
const ALLOWED_OPTIONS_KEYS = new Set(['authority', 'natalSynthesis']);
const SPOOF_KEY_RX = /authority|adopted|approved|allow|bypass|override|grant|releas|verif|spoof|winner/i;
const ODD_CANH_GIO_BOUNDARY_HOURS = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
const TIMEZONE = 'Asia/Ho_Chi_Minh';
const YEAR_BOUNDARY = 'lunar_new_year';
const RELEASED_SYNTHESIS_SCHEMA_ID = 'b3.private-released-synthesis/1';
const DERIVED_DECISION_KEYS = new Set([
    'MDC-LEVELC/1#OD-SUP-DERIVED-01',
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
    'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
]);
const DERIVED_FALLBACK_DECISION_KEYS = new Set([
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
]);

// Mirror of dated-event & deterministic-mortality guard (self-contained; zero import of temporalEvaluation.js).
const EVENT_KEYS = new Set([
    'eventDate',
    'eventDates',
    'eventDay',
    'occursOn',
    'occursAt',
    'predictedDate',
    'predictedEvent',
    'datedEvent',
    'happensOn',
    'when',
]);
const FORBIDDEN_TEXT_PATTERNS = [
    /\b\d{4}-\d{1,2}-\d{1,2}\b/u,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/u,
    /(?:^|[\s,(])ngày\s+\d{1,2}/iu,
    /(?:^|[\s,(])tháng\s+\d{1,2}(?:\s|$|,)/iu,
    /(?:^|[\s,(])năm\s+\d{4}/iu,
    /(?:^|[\s,(])(?:sẽ|chắc chắn)\s/iu,
    /(?:作死限斷|mạng\s+vong|tất\s+phải|chắc\s+chắn\s+chết|\bwill\s+die\b|\bcertain(?:ly)?\s+(?:die|death|fatal)\b)/iu,
];

function findDatedEventProblems(value, path = '$', depth = 0) {
    if (depth > 24) return [path];
    if (typeof value === 'string') return FORBIDDEN_TEXT_PATTERNS.some((re) => re.test(value)) ? [path] : [];
    if (!value || typeof value !== 'object') return [];
    const out = [];
    for (const [k, v] of Object.entries(value)) {
        if (EVENT_KEYS.has(k) && v !== null && v !== undefined) out.push(`${path}.${k}`);
        out.push(...findDatedEventProblems(v, `${path}.${k}`, depth + 1));
    }
    return out;
}

function dateKey({ year, month, day }) {
    return year * 10000 + month * 100 + day;
}

function nextSolarDateTuple({ year, month, day }) {
    const d = new Date(Date.UTC(year, month - 1, day + 1));
    return {
        year: d.getUTCFullYear(),
        month: d.getUTCMonth() + 1,
        day: d.getUTCDate(),
    };
}

function isWithin1984DivergenceSpan(date) {
    const k = dateKey(date);
    return (k >= 19840530 && k <= 19840628) || (k >= 19841123 && k <= 19841231);
}

/**
 * Conservative E-4b Tet vs Lap Xuan divergence classifier (F-03).
 * Never hardcodes Feb 4: Feb 3..5 is always flagged APPROXIMATE_SOLAR_TERM_WINDOW.
 */
export function classifyTetVsLapXuanWindow(solarDate, lunarYear) {
    const { year, month, day } = solarDate;
    const tetRelative = lunarYear === year ? 'POST_TET' : lunarYear === year - 1 ? 'PRE_TET' : 'OTHER';
    if (month === 2 && day >= 3 && day <= 5) {
        return {
            windowStatus: 'APPROXIMATE_SOLAR_TERM_WINDOW',
            divergesOrUncertain: true,
            tetYearRelativeToCivil: tetRelative,
            solarTermBound: { month: 2, minDay: 3, maxDay: 5 },
            e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
        };
    }
    if (lunarYear === year - 1 && (month > 2 || (month === 2 && day >= 6))) {
        return {
            windowStatus: 'PRE_TET_POST_LAP_XUAN',
            divergesOrUncertain: true,
            tetYearRelativeToCivil: 'PRE_TET',
            solarTermBound: { month: 2, minDay: 3, maxDay: 5 },
            e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
        };
    }
    if (lunarYear === year && (month === 1 || (month === 2 && day <= 2))) {
        return {
            windowStatus: 'POST_TET_PRE_LAP_XUAN',
            divergesOrUncertain: true,
            tetYearRelativeToCivil: 'POST_TET',
            solarTermBound: { month: 2, minDay: 3, maxDay: 5 },
            e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
        };
    }
    return {
        windowStatus: 'NO_TET_LAP_XUAN_DIVERGENCE',
        divergesOrUncertain: false,
        tetYearRelativeToCivil: tetRelative,
        solarTermBound: { month: 2, minDay: 3, maxDay: 5 },
        e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    };
}

function hasD7AssessV1Authority(authority) {
    let report = null;
    try { report = inspectAuthority(authority); } catch { report = null; }
    if (!report || report.adopted !== true || report.simulated !== false) return false;
    if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
    try {
        const lanes = decisionLanes(authority);
        const active = activeDecisions(authority);
        return Boolean(lanes && active && active.has(D7_ASSESS_V1_KEY) && lanes[D7_ASSESS_V1_KEY] === DECISION_LANES.V2);
    } catch {
        return false;
    }
}

function buildPublicSurfaceHoldSummary(display, authority) {
    const reasons = [];
    if (!display?.ok) {
        reasons.push(display?.reasonCode ?? 'FAIL_CLOSED_BOUNDARY');
    }
    const leap = display?.calendarGuard?.leapMonthStatus;
    if (leap?.natalIsLeapMonth && Number.isInteger(leap.natalLunarDay) && leap.natalLunarDay <= 15) {
        reasons.push('LEAP_MONTH_DAY_LE_15_HOLD');
    }
    if (leap?.viewIsLeapMonth && Number.isInteger(leap.viewLunarDay) && leap.viewLunarDay <= 15) {
        reasons.push('VIEW_LEAP_MONTH_DAY_LE_15_HOLD');
    }
    if (display?.calendarGuard?.year1984Disclosure?.withinDivergenceSpan === true) {
        reasons.push('CALENDAR_1984_UTC7_VS_UTC8_HOLD');
    }
    if (display?.calendarGuard?.e4bTetVsLapXuan?.birth?.divergesOrUncertain || display?.calendarGuard?.e4bTetVsLapXuan?.view?.divergesOrUncertain) {
        reasons.push('E4B_TET_VS_LAP_XUAN_HOLD');
    }
    if (!hasValidTemporalDisplayAuthority(authority) || !hasD7AssessV1Authority(authority)) {
        reasons.push('D7_ASSESS_V1_NOT_ADOPTED');
    }
    const uniqueReasons = [...new Set(reasons)];
    const held = uniqueReasons.length > 0;
    return {
        schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA,
        contract: 'MDC-D7-ASSESS/1',
        decisionKey: D7_ASSESS_V1_KEY,
        d7AssessActive: hasD7AssessV1Authority(authority),
        held,
        status: held ? 'HELD' : 'READY',
        availability: held ? 'withheld' : 'released_structural_only',
        reasonCodes: uniqueReasons,
        filteredOutSurfaces: [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES],
        datedEventProblemsCount: 0,
        interpretation: null,
        method: 'NONE',
        publication: 'WITHHELD',
    };
}

function hasValidTemporalDisplayAuthority(authority) {
    let report = null;
    try { report = inspectAuthority(authority); } catch { report = null; }
    if (!report || report.adopted !== true || report.simulated !== false) return false;
    if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
    let lanes = null;
    let active = null;
    try {
        lanes = decisionLanes(authority);
        active = activeDecisions(authority);
    } catch {
        return false;
    }
    if (!lanes || !active) return false;
    return (
        active.has(DK.D7_LN1)
        && lanes[DK.D7_LN1] === DECISION_LANES.V2
        && active.has(DK.OD_D3_TUHOA_AB)
        && lanes[DK.OD_D3_TUHOA_AB] === DECISION_LANES.V2
        && d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', authority) === 'OWNER_ADOPTED'
    );
}

function failClosed(status, reasonCode, extra = {}) {
    const payload = {
        ...SHARED_TEMPORAL_DISPLAY_GOVERNANCE_LOCKS,
        ok: false,
        status,
        reasonCode,
        canSelectSingleChart: false,
        allowedPointers: [...TEMPORAL_DISPLAY_ALLOWED_POINTERS],
        filteredOutSurfaces: [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES],
        doctrinalLocks: PHASE_H3_DOCTRINAL_LOCKS,
        tieuVanHold: TIEU_VAN_HOLD,
        dauQuanHold: DAU_QUAN_HOLD,
        nguyetHanHold: { status: 'BLOCKED', reasonCode: 'NGUYET_HAN_BLOCKED_E_A9_04_U06' },
        luuThaiTue: null,
        dv5Parallel: null,
        natalCitationOverlay: null,
        ...extra,
    };
    if (findDatedEventProblems(payload).length > 0) {
        throw new Error('DATED_EVENT_CLAIM_REFUSED');
    }
    return deepFreeze(payload);
}

function checkKeys(obj, allowed, scope) {
    if (!isPlainRecord(obj)) return { ok: false, reasonCode: `INVALID_${scope}` };
    for (const k of Object.keys(obj)) {
        if (k === 'allowLateTySingleChartOverride') {
            return { ok: false, reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN' };
        }
        if (!allowed.has(k)) {
            return {
                ok: false,
                reasonCode: SPOOF_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : `UNKNOWN_${scope}_KEY`,
            };
        }
    }
    return { ok: true };
}

function validateDateTuple(tuple) {
    if (!isPlainRecord(tuple)) return false;
    const keys = Object.keys(tuple);
    if (keys.length !== 3 || !keys.includes('day') || !keys.includes('month') || !keys.includes('year')) return false;
    return [tuple.day, tuple.month, tuple.year].every(Number.isSafeInteger);
}

const strOrNull = (v) => (typeof v === 'string' ? v : null);
const stringsOf = (v) => (isPlainArray(v) ? arrayOwnDataItems(v).filter((x) => typeof x === 'string') : []);

function ownDataValue(holder, key) {
    if (holder === null || typeof holder !== 'object' || utilTypes.isProxy(holder)) {
        return { found: false, data: false, value: undefined };
    }
    try {
        const d = Object.getOwnPropertyDescriptor(holder, key);
        if (!d) return { found: false, data: false, value: undefined };
        return Object.hasOwn(d, 'value')
            ? { found: true, data: true, value: d.value }
            : { found: true, data: false, value: undefined };
    } catch {
        return { found: false, data: false, value: undefined };
    }
}

function ownDataField(holder, key, fallback = undefined) {
    const d = ownDataValue(holder, key);
    return d.found && d.data ? d.value : fallback;
}

function isPlainArray(v) {
    if (v === null || typeof v !== 'object' || utilTypes.isProxy(v) || !Array.isArray(v)) return false;
    try {
        return Object.getPrototypeOf(v) === Array.prototype;
    } catch {
        return false;
    }
}

function arrayOwnDataItems(arr) {
    if (!isPlainArray(arr)) return [];
    const out = [];
    for (let i = 0; i < arr.length; i += 1) {
        const d = ownDataValue(arr, String(i));
        out.push(d.found && d.data ? d.value : undefined);
    }
    return out;
}

function regimeOfEvidence(e) {
    const content = ownDataField(e, 'content', null);
    const explicit = strOrNull(ownDataField(e, 'regime', null))
        ?? strOrNull(isPlainRecord(content) ? ownDataField(content, 'regime', null) : null);
    if (explicit === 'derived_rule' || explicit === 'derived_fallback' || explicit === 'formation_peer' || explicit === 'explicit_rule') return explicit;
    const served = stringsOf(ownDataField(e, 'servedUnder', null));
    if (served.some((k) => DERIVED_FALLBACK_DECISION_KEYS.has(k))) return 'derived_fallback';
    if (served.some((k) => DERIVED_DECISION_KEYS.has(k))) return 'derived_rule';
    return 'explicit_rule';
}

function extractSecondSelectionRefs(natalSynthesis) {
    const wholeChart = ownDataField(natalSynthesis, 'wholeChart', null);
    const idx = isPlainRecord(wholeChart) ? ownDataField(wholeChart, 'evidenceIndex', null) : null;
    if (!isPlainArray(idx)) return [];
    const out = [];
    for (const entry of arrayOwnDataItems(idx)) {
        if (!isPlainRecord(entry)) continue;
        const citedBy = ownDataField(entry, 'citedBy', null);
        if (!isPlainArray(citedBy)) continue;
        const evidenceId = strOrNull(ownDataField(entry, 'evidenceId', null));
        const homeFunctionId = strOrNull(ownDataField(entry, 'homeFunctionId', null));
        for (const ref of arrayOwnDataItems(citedBy)) {
            if (!isPlainRecord(ref) || ownDataField(ref, 'via', null) !== 'SECOND_SELECTION') continue;
            out.push({
                evidenceId,
                homeFunctionId,
                functionId: strOrNull(ownDataField(ref, 'functionId', null)),
                starId: strOrNull(ownDataField(ref, 'starId', null)),
                disclosure: 'CROSS_PALACE_DEDUP_PRIMARY_CITED_ELSEWHERE',
            });
        }
    }
    return out.sort((a, b) => `${a.evidenceId}|${a.starId}`.localeCompare(`${b.evidenceId}|${b.starId}`));
}

function buildAllowlistedNatalCitationOverlay(chart, allowedBranchEntries, natalSynthesis) {
    if (natalSynthesis === undefined || natalSynthesis === null) {
        return {
            status: 'NOT_REQUESTED',
            citationsOnly: true,
            periodRelabel: 'FORBIDDEN',
            overlays: [],
        };
    }
    if (!isPlainRecord(natalSynthesis)) {
        return {
            status: 'NOT_EVALUABLE',
            reasonCode: 'RELEASED_SYNTHESIS_UNAVAILABLE',
            citationsOnly: true,
            periodRelabel: 'FORBIDDEN',
            overlays: [],
        };
    }
    const rawPalaces = ownDataField(natalSynthesis, 'palaces', null);
    const palaceEntries = isPlainArray(rawPalaces) && rawPalaces.length === 12
        ? arrayOwnDataItems(rawPalaces)
        : null;
    const synthOk = ownDataField(natalSynthesis, 'schema', null) === RELEASED_SYNTHESIS_SCHEMA_ID
        && ownDataField(natalSynthesis, 'ok', undefined) !== false
        && palaceEntries !== null
        && palaceEntries.every((p) => isPlainRecord(p) && typeof ownDataField(p, 'functionId', null) === 'string');
    if (!synthOk) {
        return {
            status: 'NOT_EVALUABLE',
            reasonCode: strOrNull(ownDataField(natalSynthesis, 'code', null)) ?? 'RELEASED_SYNTHESIS_UNAVAILABLE',
            citationsOnly: true,
            periodRelabel: 'FORBIDDEN',
            overlays: [],
        };
    }

    const secondSelectionRefs = extractSecondSelectionRefs(natalSynthesis);

    const byBranch = new Map();
    for (const entry of allowedBranchEntries) {
        if (!Number.isInteger(entry.branchId) || entry.branchId < 1 || entry.branchId > 12) continue;
        if (!byBranch.has(entry.branchId)) byBranch.set(entry.branchId, []);
        byBranch.get(entry.branchId).push(entry);
    }

    const overlays = [];
    for (const branchId of [...byBranch.keys()].sort((a, b) => a - b)) {
        const chartPalace = chart.palaces.find((p) => p.branchId === branchId);
        const synthPalace = chartPalace
            ? palaceEntries.find((p) => ownDataField(p, 'functionId', null) === chartPalace.functionId)
            : null;
        const synthStructure = synthPalace ? ownDataField(synthPalace, 'structure', null) : null;
        const synthBranchId = isPlainRecord(synthStructure) ? ownDataField(synthStructure, 'branchId', null) : null;
        if (!chartPalace || !synthPalace || synthBranchId !== branchId) {
            return {
                status: 'NOT_EVALUABLE',
                reasonCode: 'TEMPORAL_NATAL_OVERLAY_LAYOUT_MISMATCH',
                citationsOnly: true,
                periodRelabel: 'FORBIDDEN',
                overlays: [],
            };
        }
        const rawEvidence = ownDataField(synthPalace, 'evidence', null);
        const evidence = isPlainArray(rawEvidence)
            ? arrayOwnDataItems(rawEvidence).filter((e) => (
                isPlainRecord(e)
                && ownDataField(e, 'kind', null) === 'RELEASED_UNIT'
                && ownDataField(e, 'palaceId', null) === chartPalace.functionId
            ))
            : [];
        const explicitStarsHere = new Set(
            evidence
                .filter((e) => regimeOfEvidence(e) === 'explicit_rule')
                .map((e) => strOrNull(ownDataField(e, 'starId', null)))
                .filter(Boolean),
        );
        const citations = evidence
            .map((e) => {
                const regime = regimeOfEvidence(e);
                const starId = strOrNull(ownDataField(e, 'starId', null));
                return {
                    citationKind: 'RELEASED_NATAL_UNIT',
                    readingLayer: 'NATAL',
                    timing: 'NATAL_NOT_PERIOD_BOUND',
                    periodRelabel: 'FORBIDDEN',
                    periodApplicability: 'UNRESOLVED_D7_OPEN',
                    regime,
                    explicitRulePresent: regime === 'explicit_rule' || (starId !== null && explicitStarsHere.has(starId)),
                    unitId: strOrNull(ownDataField(e, 'unitId', null)),
                    candidateId: strOrNull(ownDataField(e, 'candidateId', null)),
                    contentDigest: strOrNull(ownDataField(e, 'contentDigest', null)),
                    functionId: chartPalace.functionId,
                    starId,
                    cohostStarIds: stringsOf(ownDataField(e, 'cohostStarIds', null)),
                    hostCategory: strOrNull(ownDataField(e, 'hostCategory', null)),
                    sourcePolarity: strOrNull(ownDataField(e, 'sourcePolarity', null)),
                    servedUnder: stringsOf(ownDataField(e, 'servedUnder', null)),
                    interpretation: null,
                };
            })
            .sort((a, b) => String(a.unitId).localeCompare(String(b.unitId)));

        const crossPalaceDedupRefs = secondSelectionRefs.filter((x) => x.functionId === chartPalace.functionId);

        overlays.push({
            branchId,
            branchIndex: branchId - 1,
            branchName: DIA_CHI[branchId],
            palaceId: chartPalace.id,
            natalFunctionId: chartPalace.functionId,
            isMenh: chartPalace.isMenh === true,
            isThan: chartPalace.isThan === true,
            pointers: byBranch.get(branchId).map((p) => ({ ...p })),
            natalCitations: citations,
            crossPalaceDedupRefs,
            natalCitationStatus: citations.length ? 'CITED' : 'NO_RELEASED_NATAL_READING_IN_PALACE',
            link: {
                relation: 'PERIOD_POINTER_REACHES_NATAL_PALACE',
                resolution: 'UNRESOLVED_D7_OPEN',
                periodReading: null,
                notice: 'NATAL_READINGS_ARE_CITED_AS_NATAL_NOT_AS_PERIOD_READINGS',
            },
            interpretation: null,
        });
    }

    return {
        status: 'AVAILABLE',
        synthesisDigest: strOrNull(ownDataField(natalSynthesis, 'synthesisDigest', null)),
        citationsOnly: true,
        periodRelabel: 'FORBIDDEN',
        overlays,
        counts: {
            overlays: overlays.length,
            palacesWithCitations: overlays.filter((o) => o.natalCitations.length > 0).length,
            citations: overlays.reduce((n, o) => n + o.natalCitations.length, 0),
            derivedCitations: overlays.reduce(
                (n, o) => n + o.natalCitations.filter((c) => c.regime === 'derived_rule' || c.regime === 'derived_fallback').length,
                0,
            ),
            explicitCitations: overlays.reduce(
                (n, o) => n + o.natalCitations.filter((c) => c.regime === 'explicit_rule').length,
                0,
            ),
        },
    };
}

function buildUnavailableDaiVanCandidates(reason) {
    return {
        dv1Candidate: {
            pointerId: 'DV1_QUANSHU_CLASSICAL_CANDIDATE',
            profileId: CLASSICAL_MAJOR_PROFILE,
            adoption: 'NOT_ADOPTED',
            resolution: 'UNRESOLVED',
            status: 'NOT_APPLIED',
            reason,
            schoolMixing: 'none_no_modern_fallback',
            branchId: null,
            branchIndex: null,
            branchName: null,
            palaceId: null,
            natalFunctionId: null,
            periodIndex: null,
            startAge: null,
            endAge: null,
            decadeStem: null,
            decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
        },
        dv4Candidate: {
            pointerId: 'DV4_IZTRO_MODERN_CANDIDATE',
            profileId: MODERN_MAJOR_PROFILE,
            adoption: 'NOT_ADOPTED',
            resolution: 'UNRESOLVED',
            status: 'NOT_APPLIED',
            reason,
            branchId: null,
            branchIndex: null,
            branchName: null,
            palaceId: null,
            natalFunctionId: null,
            periodIndex: null,
            startAge: null,
            endAge: null,
            decadeStem: null,
            decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
        },
    };
}

function computeChartDigest(chart) {
    const { calendar: _calendar, ...chartCore } = chart;
    return sha256Canonical({ ...chartCore, input: { ...chart.input, name: '' } });
}

function hasD3TuHoaAbAuthority(authority) {
    let report = null;
    try { report = inspectAuthority(authority); } catch { report = null; }
    if (!report || report.adopted !== true || report.simulated !== false) return false;
    if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
    try {
        const lanes = decisionLanes(authority);
        const active = activeDecisions(authority);
        return Boolean(
            lanes
            && active
            && active.has(DK.OD_D3_TUHOA_AB)
            && lanes[DK.OD_D3_TUHOA_AB] === DECISION_LANES.V2,
        );
    } catch {
        return false;
    }
}

function evaluateSharedTemporalDisplayInternal(rawBirthInput, rawViewRequest, options = {}) {
    const optCheck = checkKeys(options, ALLOWED_OPTIONS_KEYS, 'OPTIONS');
    if (!optCheck.ok) {
        return { display: failClosed('BLOCKED', optCheck.reasonCode), context: null };
    }

    const authority = safeAuthorityOption(options);
    if (!hasValidTemporalDisplayAuthority(authority)) {
        return {
            display: failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY'),
            context: { hasD3Authority: hasD3TuHoaAbAuthority(authority) },
        };
    }

    if (
        isPlainRecord(rawBirthInput)
        && (
            Object.hasOwn(rawBirthInput, 'palaces')
            || Object.hasOwn(rawBirthInput, 'chart')
            || Object.hasOwn(rawBirthInput, 'normalizedChart')
            || Object.hasOwn(rawBirthInput, 'stars')
        )
    ) {
        return { display: failClosed('BLOCKED', 'BLOCKED_CLIENT_CHART_FORBIDDEN'), context: null };
    }
    const birthSnap = snapshotData(rawBirthInput, {
        nodes: 64,
        depth: 4,
        keys: 16,
        string: 256,
        allowUndefined: true,
        truncate: false,
    });
    if (!birthSnap.ok || !isPlainRecord(birthSnap.value)) {
        return { display: failClosed('BLOCKED', 'INVALID_BIRTH_INPUT'), context: null };
    }
    const birthRaw = birthSnap.value;
    const birthKeyCheck = checkKeys(birthRaw, ALLOWED_BIRTH_KEYS, 'BIRTH_INPUT');
    if (!birthKeyCheck.ok) {
        return { display: failClosed('BLOCKED', birthKeyCheck.reasonCode), context: null };
    }

    const viewSnap = snapshotData(rawViewRequest, {
        nodes: 64,
        depth: 4,
        keys: 16,
        string: 256,
        allowUndefined: true,
        truncate: false,
    });
    if (!viewSnap.ok || !isPlainRecord(viewSnap.value)) {
        return { display: failClosed('BLOCKED', 'INVALID_VIEW_REQUEST'), context: null };
    }
    const viewRaw = viewSnap.value;
    if (Object.hasOwn(viewRaw, 'year')) {
        return { display: failClosed('BLOCKED', 'CIVIL_YEAR_NOT_ACCEPTED'), context: null };
    }
    const viewKeyCheck = checkKeys(viewRaw, ALLOWED_VIEW_KEYS, 'VIEW_REQUEST');
    if (!viewKeyCheck.ok) {
        return { display: failClosed('BLOCKED', viewKeyCheck.reasonCode), context: null };
    }

    if (viewRaw.timezone !== TIMEZONE) {
        return {
            display: failClosed('BLOCKED', viewRaw.timezone === undefined ? 'TIMEZONE_UNSPECIFIED' : 'UNSUPPORTED_TIMEZONE'),
            context: null,
        };
    }
    if (viewRaw.yearBoundary !== undefined && viewRaw.yearBoundary !== YEAR_BOUNDARY) {
        return { display: failClosed('BLOCKED', 'UNSUPPORTED_YEAR_BOUNDARY'), context: null };
    }
    if (!validateDateTuple(viewRaw.date)) {
        return { display: failClosed('BLOCKED', 'INVALID_VIEW_DATE'), context: null };
    }
    if (
        viewRaw.nominalAge !== undefined
        && (!Number.isSafeInteger(viewRaw.nominalAge) || viewRaw.nominalAge < 1 || viewRaw.nominalAge > 160)
    ) {
        return { display: failClosed('BLOCKED', 'INVALID_NOMINAL_AGE'), context: null };
    }

    const { day, month, year, hour, minute, gender, hourUnknown, canhGioBoundary, name } = birthRaw;
    if (
        ![day, month, year, gender].every(Number.isSafeInteger)
        || ![1, -1].includes(gender)
        || (name !== undefined && (typeof name !== 'string' || name.length > 100))
        || (minute !== undefined && (!Number.isSafeInteger(minute) || minute < 0 || minute > 59))
        || (hourUnknown !== undefined && typeof hourUnknown !== 'boolean')
        || (canhGioBoundary !== undefined && typeof canhGioBoundary !== 'boolean')
    ) {
        return { display: failClosed('BLOCKED', 'INVALID_BIRTH_INPUT'), context: null };
    }
    if (hour !== undefined && hour !== null && (!Number.isSafeInteger(hour) || hour < 0 || hour > 23)) {
        return { display: failClosed('BLOCKED', 'INVALID_BIRTH_INPUT'), context: null };
    }
    const isHourUnknown = hourUnknown === true || hour === null || hour === undefined;

    const birthDate = { year, month, day };
    const viewDate = { year: viewRaw.date.year, month: viewRaw.date.month, day: viewRaw.date.day };

    const birthConv = convertB3(birthDate);
    if (!birthConv.ok) {
        return {
            display: failClosed(
                'BLOCKED',
                birthConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE' ? 'OUTSIDE_PRODUCT_RANGE' : 'INVALID_BIRTH_DATE',
                { supportedRange: PRODUCT_RANGE_TUPLES },
            ),
            context: { viewDate, hasD3Authority: true },
        };
    }
    const viewConv = convertB3(viewDate);
    if (!viewConv.ok) {
        return {
            display: failClosed(
                'BLOCKED',
                viewConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE' ? 'OUTSIDE_PRODUCT_RANGE' : 'INVALID_VIEW_DATE',
                { supportedRange: PRODUCT_RANGE_TUPLES },
            ),
            context: { viewDate, hasD3Authority: true },
        };
    }

    // F-03(c): consistent viewDate < birthDate fail-closed handling (even within the same lunar year).
    if (dateKey(viewDate) < dateKey(birthDate)) {
        return {
            display: failClosed('BLOCKED', 'VIEW_PRECEDES_BIRTH_DATE', {
                calendarGuard: {
                    birthDate,
                    viewDate,
                    productConvention: 'CALENDAR_B3_VIETNAMESE_UTC7_V1',
                    timezone: TIMEZONE,
                    supportedRange: PRODUCT_RANGE_TUPLES,
                },
            }),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }

    const birthYearUncertain = isB3LunarYearUncertain(birthDate);
    const viewYearUncertain = isB3LunarYearUncertain(viewDate);
    const year1984Disclosure = birthDate.year === 1984 || viewDate.year === 1984
        ? {
            code: 'CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE',
            productConvention: 'CALENDAR_B3_VIETNAMESE_UTC7_V1',
            timezone: TIMEZONE,
            civilDaysDiverged: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.civilDaysDiverged,
            chartDiffs: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.chartDiffs,
            utc8LeapMonth10Status: 'UNRESOLVED',
            withinDivergenceSpan: isWithin1984DivergenceSpan(birthDate) || isWithin1984DivergenceSpan(viewDate),
            divergenceSpans: YEAR_1984_DIVERGENCE_SPANS,
        }
        : null;

    const e4bTetVsLapXuan = {
        yearBoundaryApplied: 'YEAR_BOUNDARY_TET',
        gateStatus: 'OPEN_TET_CONVENTION_ONLY',
        birth: classifyTetVsLapXuanWindow(birthDate, birthConv.lunar.lunarYear),
        view: classifyTetVsLapXuanWindow(viewDate, viewConv.lunar.lunarYear),
    };

    const viewCls = classifyViewDate(viewDate);
    const calendarGuardBase = {
        birthDate,
        viewDate,
        productConvention: 'CALENDAR_B3_VIETNAMESE_UTC7_V1',
        timezone: TIMEZONE,
        supportedRange: PRODUCT_RANGE_TUPLES,
        knownLunarYearUncertainDates: UNCERTAIN_LUNAR_YEAR_TUPLES,
        birthCalendarCertainty: birthConv.calendar.certainty,
        viewCalendarCertainty: viewConv.calendar.certainty,
        birthLunarYearUncertain: birthYearUncertain,
        viewLunarYearUncertain: viewYearUncertain,
        viewDateEvidence: viewCls.evidence,
        viewConventionReasons: [...viewCls.conventionReasons],
        year1984Disclosure,
        e4bTetVsLapXuan,
        leapMonthStatus: {
            natalIsLeapMonth: birthConv.lunar.isLeapMonth === true,
            natalLunarDay: birthConv.lunar.lunarDay,
            viewIsLeapMonth: viewConv.lunar.isLeapMonth === true,
            viewLunarDay: viewConv.lunar.lunarDay,
            leapMonthFortuneStatus: 'BLOCKED',
            viewLeapMonthEffectOnYearPointer: 'NOT_RELEVANT_TO_YEAR_POINTER',
        },
    };

    // F-03: 4 lunar-year boundary-uncertain dates fail closed UNRESOLVED.
    if (birthYearUncertain || viewYearUncertain) {
        return {
            display: failClosed('UNRESOLVED', 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN', {
                calendarGuard: calendarGuardBase,
                dynamicsState: 'UNCERTAIN_TEMPORAL_BOUNDARY',
            }),
            context: { viewDate, viewConv: null, hasD3Authority: true },
        };
    }

    // F-03: Month/day BOUNDARY_UNCERTAIN fails closed on multi-plate display.
    if (birthConv.calendar.certainty !== 'COMPUTED' || viewConv.calendar.certainty !== 'COMPUTED') {
        return {
            display: failClosed('UNRESOLVED', 'CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN', {
                calendarGuard: calendarGuardBase,
                dynamicsState: 'UNCERTAIN_TEMPORAL_BOUNDARY',
            }),
            context: { viewDate, viewConv: null, hasD3Authority: true },
        };
    }

    // F-03: Natal leap month day === 15 split conflict fails closed UNRESOLVED.
    if (birthConv.lunar.isLeapMonth === true && birthConv.lunar.lunarDay === 15) {
        return {
            display: failClosed('UNRESOLVED', 'LEAP_MONTH_DAY15_SPLIT_CONFLICT', {
                calendarGuard: {
                    ...calendarGuardBase,
                    leapMonthStatus: {
                        ...calendarGuardBase.leapMonthStatus,
                        day15Conflict: true,
                        b3Rule: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.b3Rule,
                        externalRule: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.externalRule,
                    },
                },
            }),
            context: { viewDate, viewConv: null, hasD3Authority: true },
        };
    }

    // F-03: Hour uncertainty gates (HOUR_UNKNOWN, hour === 23 late-Ty, odd canh gio boundary).
    if (isHourUnknown) {
        return {
            display: failClosed('UNRESOLVED', 'HOUR_UNKNOWN', {
                calendarGuard: calendarGuardBase,
                hourUncertainty: {
                    status: 'HOUR_UNKNOWN',
                    canSelectSingleChart: false,
                    candidates: [],
                },
            }),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }
    if (hour === 23) {
        const nextDate = nextSolarDateTuple(birthDate);
        const nextValid = convertB3(nextDate).ok;
        return {
            display: failClosed('UNRESOLVED', 'DUAL_CANDIDATE_LATE_TY_BOUNDARY', {
                calendarGuard: calendarGuardBase,
                hourUncertainty: {
                    status: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY',
                    canSelectSingleChart: false,
                    lateTyOverrideSupported: false,
                    candidates: [
                        { candidateId: 'LATE_TY_KEEP_SOLAR_DATE', solarDate: birthDate, hour: 23 },
                        {
                            candidateId: 'EARLY_TY_NEXT_SOLAR_DATE',
                            solarDate: nextDate,
                            hour: 0,
                            withinSupportedRange: nextValid,
                        },
                    ],
                },
            }),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }
    if (canhGioBoundary === true && !ODD_CANH_GIO_BOUNDARY_HOURS.has(hour)) {
        return {
            display: failClosed('BLOCKED', 'INVALID_CANH_GIO_BOUNDARY_HOUR', {
                calendarGuard: calendarGuardBase,
            }),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }
    const isCanhGioEdge = ODD_CANH_GIO_BOUNDARY_HOURS.has(hour) && (canhGioBoundary === true || minute === 0);
    if (isCanhGioEdge) {
        const lowerHour = hour - 1;
        return {
            display: failClosed('UNRESOLVED', 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY', {
                calendarGuard: calendarGuardBase,
                hourUncertainty: {
                    status: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY',
                    canSelectSingleChart: false,
                    candidates: [
                        {
                            candidateId: 'LOWER_CANH_GIO_CANDIDATE',
                            solarDate: birthDate,
                            hour: lowerHour,
                            hourBranchIndex: hourBranchIndex(lowerHour),
                        },
                        {
                            candidateId: 'UPPER_CANH_GIO_CANDIDATE',
                            solarDate: birthDate,
                            hour,
                            hourBranchIndex: hourBranchIndex(hour),
                        },
                    ],
                },
            }),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }

    // Server-side-only birth casting (never accepts pre-cast client charts).
    const ld = birthConv.lunar;
    const tv = calculateTuVi(
        ld.canIndex,
        ld.chiIndex,
        ld.lunarDay,
        ld.lunarMonth,
        hourBranchIndex(hour),
        gender,
        ld.isLeapMonth,
    );
    const chart = normalizeChart({
        tuviInfo: tv,
        lunarInfo: ld,
        input: { name: '', day, month, year, hour, gender },
    });
    if (!chart.ok) {
        return {
            display: failClosed('BLOCKED', 'CHART_CAST_FAILED', { calendarGuard: calendarGuardBase }),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }

    // Surface 1: Adopted LUU_THAI_TUE_QUANSHU_YEAR_BRANCH (MDC-D7/1#D7-LN1), calculation pointer only.
    const thaiTueRes = luuThaiTuePosition(chart, {
        view: { date: viewDate, timezone: TIMEZONE },
        conventions: { yearBoundary: YEAR_BOUNDARY },
    });
    if (thaiTueRes.status !== 'SUPPORTED') {
        return {
            display: failClosed(
                thaiTueRes.evidenceStatus === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED',
                thaiTueRes.reason ?? 'LUU_THAI_TUE_UNAVAILABLE',
                { calendarGuard: calendarGuardBase },
            ),
            context: { viewDate, viewConv, hasD3Authority: true },
        };
    }
    const thaiTueBranchId = DIA_CHI.indexOf(thaiTueRes.branch);
    const luuThaiTue = {
        pointerId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
        conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
        authorityRef: DK.D7_LN1,
        adoption: 'OWNER_ADOPTED',
        resolution: 'RESOLVED',
        profile: LUU_THAI_TUE_PROFILE,
        sources: [...LUU_THAI_TUE_SOURCES],
        flowYearMenhRotation: 'not_applied',
        viewingLunarYear: thaiTueRes.view.lunarYear,
        yearBranch: thaiTueRes.branch,
        branchId: thaiTueBranchId,
        branchIndex: thaiTueBranchId - 1,
        palaceId: thaiTueRes.palaceId,
        natalFunctionId: thaiTueRes.functionId,
        evidenceStatus: thaiTueRes.evidenceStatus,
        conventionReasons: [...thaiTueRes.conventionReasons],
        interpretation: null,
        publicRelease: 'WITHHELD',
    };

    // Surface 2: Parallel DV-5 named candidate metadata (DV-1 vs DV-4, winner: null, 0 decade Tu Hoa).
    const cucNumber = chart.cuc.number;
    const derivedNominalAge = viewConv.lunar.lunarYear - ld.lunarYear + 1;
    const nominalAge = viewRaw.nominalAge !== undefined ? viewRaw.nominalAge : derivedNominalAge;
    const ageOrigin = viewRaw.nominalAge !== undefined ? 'CALLER_SUPPLIED' : DERIVED_AGE_CONVENTION;
    const minAge = cucNumber;
    const maxAge = cucNumber + 119;

    let daiVanBoundsStatus = 'IN_RANGE';
    let dv1Candidate;
    let dv4Candidate;
    if (nominalAge < minAge) {
        daiVanBoundsStatus = 'BEFORE_FIRST_PERIOD_PRE_CUC';
        ({ dv1Candidate, dv4Candidate } = buildUnavailableDaiVanCandidates(daiVanBoundsStatus));
    } else if (nominalAge > maxAge) {
        daiVanBoundsStatus = 'AFTER_LAST_PERIOD_POST_12TH_DECADE';
        ({ dv1Candidate, dv4Candidate } = buildUnavailableDaiVanCandidates(daiVanBoundsStatus));
    } else {
        const dv1Raw = classicalMajorCapability(chart, {
            gender,
            majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge },
        });
        const dv1Placed = dv1Raw.status === 'SUPPORTED_WITH_CONVENTION' && dv1Raw.palaceMapping === 'mapped';
        const dv1BranchId = dv1Placed ? DIA_CHI.indexOf(dv1Raw.branch) : null;
        dv1Candidate = {
            pointerId: 'DV1_QUANSHU_CLASSICAL_CANDIDATE',
            profileId: CLASSICAL_MAJOR_PROFILE,
            adoption: 'NOT_ADOPTED',
            resolution: 'UNRESOLVED',
            status: dv1Placed ? 'SUPPORTED_WITH_CONVENTION' : dv1Raw.status,
            reason: dv1Placed
                ? null
                : dv1Raw.reason === 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT'
                    ? 'CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED'
                    : dv1Raw.reason,
            schoolMixing: 'none_no_modern_fallback',
            branchId: dv1BranchId,
            branchIndex: dv1BranchId !== null ? dv1BranchId - 1 : null,
            branchName: dv1Placed ? dv1Raw.branch : null,
            palaceId: dv1Placed ? dv1Raw.palaceId : null,
            natalFunctionId: dv1Placed ? dv1Raw.functionId : null,
            periodIndex: dv1Placed ? dv1Raw.periodIndex : null,
            startAge: dv1Placed ? dv1Raw.startAge : null,
            endAge: dv1Placed ? dv1Raw.endAge : null,
            decadeStem: null,
            decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
        };

        const dv4Raw = modernMajorCapability(
            chart,
            { gender, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge } },
            birthConv.calendar,
        );
        const dv4Placed = dv4Raw.status === 'branch_placed' && dv4Raw.palaceMapping === 'mapped';
        const dv4BranchId = dv4Placed ? DIA_CHI.indexOf(dv4Raw.branch) : null;
        dv4Candidate = {
            pointerId: 'DV4_IZTRO_MODERN_CANDIDATE',
            profileId: MODERN_MAJOR_PROFILE,
            adoption: 'NOT_ADOPTED',
            resolution: 'UNRESOLVED',
            status: dv4Placed ? 'SUPPORTED_CANDIDATE' : dv4Raw.status,
            reason: dv4Placed ? null : dv4Raw.reason,
            natalLeapDay1To14Disclosed: ld.isLeapMonth === true && ld.lunarDay < 15,
            branchId: dv4BranchId,
            branchIndex: dv4BranchId !== null ? dv4BranchId - 1 : null,
            branchName: dv4Placed ? dv4Raw.branch : null,
            palaceId: dv4Placed ? dv4Raw.palaceId : null,
            natalFunctionId: dv4Placed ? dv4Raw.functionId : null,
            periodIndex: dv4Placed ? dv4Raw.decadeIndex : null,
            startAge: dv4Placed ? dv4Raw.decadeStartAge : null,
            endAge: dv4Placed ? dv4Raw.decadeEndAge : null,
            decadeStem: null,
            decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
        };
    }

    const dv5Parallel = {
        posture: 'DV-5_PARALLEL_NAMED_CANDIDATES',
        authorityRef: DK.OD_D3_TUHOA_AB,
        winner: null,
        winnerProfileId: null,
        expertVerified: false,
        pendingHumanChecks: [...D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.pendingHumanChecks],
        cucNumber,
        nominalAge,
        ageOrigin,
        daiVanBoundsStatus,
        dongHanApplied: false,
        dongHanStatus: 'UNRESOLVED_NOT_APPLIED',
        dv1Candidate,
        dv4Candidate,
        dv1VsDv4AgreeOnBranch:
            dv1Candidate.branchId !== null && dv4Candidate.branchId !== null
                ? dv1Candidate.branchId === dv4Candidate.branchId
                : null,
    };

    // Strict F-02 pointer allowlist for optional read-only natal-citation overlay.
    const allowedPointerList = [
        {
            pointerId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
            source: 'LUU_THAI_TUE',
            sourceProfileId: LUU_THAI_TUE_PROFILE,
            profileAdoption: 'OWNER_ADOPTED',
            resolution: 'RESOLVED',
            branchId: luuThaiTue.branchId,
        },
        ...(dv1Candidate.branchId !== null
            ? [{
                pointerId: 'DV1_QUANSHU_CLASSICAL_CANDIDATE',
                source: 'DAI_VAN',
                sourceProfileId: CLASSICAL_MAJOR_PROFILE,
                profileAdoption: 'NOT_ADOPTED',
                resolution: 'UNRESOLVED',
                branchId: dv1Candidate.branchId,
            }]
            : []),
        ...(dv4Candidate.branchId !== null
            ? [{
                pointerId: 'DV4_IZTRO_MODERN_CANDIDATE',
                source: 'DAI_VAN',
                sourceProfileId: MODERN_MAJOR_PROFILE,
                profileAdoption: 'NOT_ADOPTED',
                resolution: 'UNRESOLVED',
                branchId: dv4Candidate.branchId,
            }]
            : []),
    ];

    const natalSynthDesc = ownDataValue(options, 'natalSynthesis');
    const rawNatalSynthesis = natalSynthDesc.found
        ? (natalSynthDesc.data ? natalSynthDesc.value : Symbol.for('invalid_accessor'))
        : undefined;
    const natalCitationOverlay = buildAllowlistedNatalCitationOverlay(
        chart,
        allowedPointerList,
        rawNatalSynthesis,
    );

    const menhPalace = chart.palaces.find((p) => p.isMenh === true);
    const thanPalace = chart.palaces.find((p) => p.isThan === true);
    const menhThanOffset = menhPalace && thanPalace
        ? (((thanPalace.branchId - menhPalace.branchId) % 12) + 12) % 12
        : null;

    const payload = {
        ...SHARED_TEMPORAL_DISPLAY_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_BOUNDED_TEMPORAL_DISPLAY',
        reasonCode: null,
        canSelectSingleChart: true,
        allowedPointers: [...TEMPORAL_DISPLAY_ALLOWED_POINTERS],
        filteredOutSurfaces: [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES],
        natalAnchor: {
            lunarYear: ld.lunarYear,
            lunarMonth: ld.lunarMonth,
            lunarDay: ld.lunarDay,
            isLeapMonth: ld.isLeapMonth === true,
            yearStem: ld.canName,
            yearBranch: ld.chiName,
            cucNumber,
            menhBranchId: menhPalace?.branchId ?? null,
            thanBranchId: thanPalace?.branchId ?? null,
            thanFunctionId: thanPalace?.functionId ?? null,
            menhThanEvenOffset: menhThanOffset,
            age30HardCutoffApplied: false,
        },
        calendarGuard: calendarGuardBase,
        hourUncertainty: {
            status: 'SINGLE_CANDIDATE_UNAMBIGUOUS',
            canSelectSingleChart: true,
            hour,
            hourBranchIndex: hourBranchIndex(hour),
        },
        luuThaiTue,
        dv5Parallel,
        natalCitationOverlay,
        doctrinalLocks: PHASE_H3_DOCTRINAL_LOCKS,
        tieuVanHold: TIEU_VAN_HOLD,
        dauQuanHold: DAU_QUAN_HOLD,
        nguyetHanHold: { status: 'BLOCKED', reasonCode: 'NGUYET_HAN_BLOCKED_E_A9_04_U06' },
    };

    if (findDatedEventProblems(payload).length > 0) {
        throw new Error('DATED_EVENT_CLAIM_REFUSED');
    }
    const serializedBytes = Buffer.byteLength(JSON.stringify(payload), 'utf8');
    if (serializedBytes > SHARED_TEMPORAL_DISPLAY_MAX_BYTES) {
        return { display: failClosed('BLOCKED', 'RESPONSE_LIMIT_EXCEEDED'), context: null };
    }

    const frozenDisplay = deepFreeze({
        ...payload,
        displayDigest: sha256Canonical(payload),
    });

    return {
        display: frozenDisplay,
        context: {
            chart,
            lunar: ld,
            birthDate,
            viewDate,
            viewConv,
            menhPalace,
            thanPalace,
            hasD3Authority: true,
        },
    };
}

/**
 * Evaluates the hardened Phase H2-H4 bounded multi-plate temporal structural display.
 * Requires raw birth input (rejects pre-cast client charts), a dated view request, and a genuine
 * server-owned combined AUTHORITY_V2 capability carrying MDC-D7/1#D7-LN1 + MDC-D3-TUHOA/1#OD-D3-TUHOA-AB.
 */
export function evaluateSharedTemporalDisplay(rawBirthInput, rawViewRequest, options = {}) {
    return evaluateSharedTemporalDisplayInternal(rawBirthInput, rawViewRequest, options).display;
}

/**
 * Public-surface D7 assessment / temporal display gate.
 * Always fails closed (`held: true`) on `leapDay <= 15`, `hour === 23`, `hourUnknown`, `1984 UTC+7/8`,
 * `E-4b` Tet-vs-Lập Xuân boundary divergence, and unadopted `MDC-D7-ASSESS/1#D7-ASSESS-V1`.
 * Keeps all 10 `TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES` strictly locked and `datedEventProblemsCount === 0`.
 */
function safeAuthorityOption(options) {
    if (!isPlainRecord(options)) return null;
    const d = ownDataValue(options, 'authority');
    return d.found && d.data ? (d.value ?? null) : null;
}

export function evaluatePublicTemporalDisplaySurface(rawBirthInput, rawViewRequest, options = {}) {
    const { display } = evaluateSharedTemporalDisplayInternal(rawBirthInput, rawViewRequest, options);
    const boundary = buildPublicSurfaceHoldSummary(display, safeAuthorityOption(options));
    const changedVsInvariant = {
        invariantNatalFields: [
            'menh_palace_and_major_stars',
            'than_overlay_and_cuc_number',
            'twelve_palace_structure_and_tuan_triet',
            'unanimous_natal_tu_hoa',
        ],
        viewDependentFields: [
            'luu_thai_tue_year_branch_pointer',
            'nominal_age_and_dv1_dv4_active_decade',
            'view_date_calendar_boundary_status',
        ],
        natalChartStableAcrossViewDates: true,
        luuThaiTueVariesWithViewingLunarYear: true,
        activeDecadeVariesWithNominalAge: true,
        activeLuuThaiTueBranch: boundary.held ? null : (display.luuThaiTue?.yearBranch ?? null),
        activeNominalAge: boundary.held ? null : (display.dv5Parallel?.nominalAge ?? null),
        cucNumber: boundary.held ? null : (display.dv5Parallel?.cucNumber ?? null),
        temporalTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
        decadeStem: null,
    };
    const payload = {
        ...SHARED_TEMPORAL_DISPLAY_GOVERNANCE_LOCKS,
        ...boundary,
        ok: !boundary.held && display.ok === true,
        canSelectSingleChart: !boundary.held && display.canSelectSingleChart === true,
        allowedPointers: [...TEMPORAL_DISPLAY_ALLOWED_POINTERS],
        filteredOutSurfaces: [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES],
        calendarGuard: display.calendarGuard ?? null,
        hourUncertainty: display.hourUncertainty ?? null,
        luuThaiTue: boundary.held ? null : display.luuThaiTue,
        dv5Parallel: boundary.held ? null : display.dv5Parallel,
        changedVsInvariant,
        tieuVanHold: display.tieuVanHold,
        dauQuanHold: display.dauQuanHold,
        nguyetHanHold: display.nguyetHanHold,
    };
    if (findDatedEventProblems(payload).length > 0) {
        throw new Error('DATED_EVENT_CLAIM_REFUSED');
    }
    return deepFreeze(payload);
}

function buildNatalTuHoaSummaryForAssessment(chart, lunar, hasD3Authority) {
    if (!hasD3Authority) {
        return {
            status: 'UNRESOLVED_AUTHORITY',
            contractId: 'MDC-D3-TUHOA/1',
            decisionKey: DK.OD_D3_TUHOA_AB,
            timing: 'NATAL',
            nonNatalStatus: 'WITHHELD',
            unanimousSlotCount: 0,
            disputedSlotCount: 0,
            slots: [],
        };
    }
    const stemIndex = lunar.canIndex;
    const stemName = THIEN_CAN[stemIndex];
    const hoaStarBySlot = new Map();
    for (const p of chart.palaces) {
        for (const s of p.stars ?? []) {
            if (s && s.category === 'tu_hoa' && typeof s.starId === 'string') {
                hoaStarBySlot.set(s.starId, { palace: p, star: s });
            }
        }
    }

    const slots = NATAL_HOA_SLOTS.map((hoaSlot) => {
        const isB3Disputed = B3_D3_DISPUTED_CELLS.has(`${stemName}:${hoaSlot}`);
        const isExtendedSplit = B3_EXTENDED_SECONDARY_SPLIT_CELLS.has(`${stemName}:${hoaSlot}`);
        const isGated = isB3Disputed || isExtendedSplit;
        const found = hoaStarBySlot.get(hoaSlot) ?? null;
        const carrierStarId = !isGated ? (found?.star?.association?.sourceStarId ?? null) : null;
        return {
            timing: 'NATAL',
            stemIndex,
            stemName,
            hoaSlot,
            b3Unanimous: !isB3Disputed,
            extendedSecondaryDisputed: isExtendedSplit,
            status: isGated ? 'UNRESOLVED_OR_GATED' : 'B3_UNANIMOUS_NATAL_DETERMINATE',
            carrierStarId,
            branchId: !isGated ? (found?.palace?.branchId ?? null) : null,
            branchName: !isGated && found?.palace ? DIA_CHI[found.palace.branchId] : null,
            natalFunctionId: !isGated ? (found?.palace?.functionId ?? null) : null,
            gatingReason: isB3Disputed
                ? 'B3_D3_DISPUTED_SLOT'
                : (isExtendedSplit ? 'EXTENDED_SECONDARY_SPLIT_GATED' : null),
        };
    });

    return {
        status: 'AVAILABLE',
        contractId: 'MDC-D3-TUHOA/1',
        decisionKey: DK.OD_D3_TUHOA_AB,
        timing: 'NATAL',
        nonNatalStatus: 'WITHHELD',
        unanimousSlotCount: slots.filter((s) => s.status === 'B3_UNANIMOUS_NATAL_DETERMINATE').length,
        disputedSlotCount: slots.filter((s) => s.status === 'UNRESOLVED_OR_GATED').length,
        slots,
    };
}

/**
 * Pure Phase 4 Shared Temporal Intelligence Envelope (`b3.temporal-assessment/1`).
 * Composes `evaluateSharedTemporalDisplay` with structured, non-netted, non-scoring,
 * zero-dated-event `temporalAssessment` across all 7 analytical fields + `governance`.
 */
export function buildSharedTemporalIntelligenceEnvelope(rawBirthInput, rawViewRequest, options = {}) {
    const { display, context } = evaluateSharedTemporalDisplayInternal(rawBirthInput, rawViewRequest, options);
    const viewDate = context?.viewDate ?? display.calendarGuard?.viewDate ?? null;
    const viewConv = context?.viewConv ?? null;
    const hasD3Authority = context?.hasD3Authority === true;

    const viewLunarResolved = display.ok === true
        && !display.calendarGuard?.viewLunarYearUncertain
        && display.calendarGuard?.viewCalendarCertainty === 'COMPUTED';

    const relevantPeriod = {
        viewDate: viewDate ? { year: viewDate.year, month: viewDate.month, day: viewDate.day } : null,
        timezone: TIMEZONE,
        yearBoundary: YEAR_BOUNDARY,
        viewingLunarYear: viewLunarResolved
            ? (display.luuThaiTue?.viewingLunarYear ?? viewConv?.lunar?.lunarYear ?? null)
            : null,
        yearStem: viewLunarResolved ? (viewConv?.lunar?.canName ?? null) : null,
        yearBranch: viewLunarResolved
            ? (display.luuThaiTue?.yearBranch ?? viewConv?.lunar?.chiName ?? null)
            : null,
        nominalAge: display.dv5Parallel?.nominalAge ?? null,
        ageOrigin: display.dv5Parallel?.ageOrigin ?? null,
        activeLuuThaiTue: display.luuThaiTue
            ? {
                conventionId: display.luuThaiTue.conventionId,
                adoption: display.luuThaiTue.adoption,
                resolution: display.luuThaiTue.resolution,
                branchId: display.luuThaiTue.branchId,
                yearBranch: display.luuThaiTue.yearBranch,
                palaceId: display.luuThaiTue.palaceId,
                natalFunctionId: display.luuThaiTue.natalFunctionId,
            }
            : null,
        daiVanCandidates: display.dv5Parallel
            ? {
                posture: display.dv5Parallel.posture,
                winner: null,
                winnerProfileId: null,
                daiVanBoundsStatus: display.dv5Parallel.daiVanBoundsStatus,
                dv1Candidate: display.dv5Parallel.dv1Candidate,
                dv4Candidate: display.dv5Parallel.dv4Candidate,
                dv1VsDv4AgreeOnBranch: display.dv5Parallel.dv1VsDv4AgreeOnBranch,
            }
            : null,
        tieuVanHold: TIEU_VAN_HOLD,
        nguyetHanHold: display.nguyetHanHold,
        dauQuanHold: display.dauQuanHold,
    };

    const chart = context?.chart ?? null;
    const lunar = context?.lunar ?? null;
    const menhPalace = context?.menhPalace ?? null;
    const thanPalace = context?.thanPalace ?? null;

    const natalTuHoaSummary = chart && lunar
        ? buildNatalTuHoaSummaryForAssessment(chart, lunar, hasD3Authority)
        : {
            status: display.status === 'UNRESOLVED_AUTHORITY' ? 'UNRESOLVED_AUTHORITY' : 'UNAVAILABLE',
            contractId: 'MDC-D3-TUHOA/1',
            decisionKey: DK.OD_D3_TUHOA_AB,
            timing: 'NATAL',
            nonNatalStatus: 'WITHHELD',
            unanimousSlotCount: 0,
            disputedSlotCount: 0,
            slots: [],
        };

    const natalBaseline = display.ok && chart && lunar
        ? {
            status: 'AVAILABLE',
            chartDigest: computeChartDigest(chart),
            menhBranchId: menhPalace?.branchId ?? null,
            menhBranchName: menhPalace ? DIA_CHI[menhPalace.branchId] : null,
            menhFunctionId: 'menh',
            thanBranchId: thanPalace?.branchId ?? null,
            thanBranchName: thanPalace ? DIA_CHI[thanPalace.branchId] : null,
            thanFunctionId: thanPalace?.functionId ?? null,
            cucNumber: chart.cuc.number,
            cucName: chart.cuc.name,
            birthStemIndex: lunar.canIndex,
            birthStemName: lunar.canName,
            birthBranchName: lunar.chiName,
            natalTuHoaSummary,
        }
        : {
            status: 'UNAVAILABLE',
            reasonCode: display.reasonCode,
            chartDigest: null,
            menhBranchId: null,
            menhBranchName: null,
            menhFunctionId: null,
            thanBranchId: null,
            thanBranchName: null,
            thanFunctionId: null,
            cucNumber: null,
            cucName: null,
            birthStemIndex: null,
            birthStemName: null,
            birthBranchName: null,
            natalTuHoaSummary,
        };

    const changedStructuralConditions = [];
    if (display.ok && menhPalace) {
        const menhBranchId = menhPalace.branchId;
        const menhRel = branchIndexRelations(menhBranchId);
        const ltt = display.luuThaiTue;
        if (ltt.branchId === menhBranchId) {
            changedStructuralConditions.push({
                conditionId: 'LTT_COINCIDES_NATAL_MENH',
                layer: 'LUU_THAI_TUE',
                pointerId: ltt.pointerId,
                branchId: ltt.branchId,
                natalFunctionId: ltt.natalFunctionId,
                relation: 'same_palace',
                relationScope: 'OCCUPANCY_POINTER_ONLY',
                adoption: ltt.adoption,
                resolution: ltt.resolution,
            });
        }
        if (thanPalace && ltt.branchId === thanPalace.branchId) {
            changedStructuralConditions.push({
                conditionId: 'LTT_COINCIDES_NATAL_THAN',
                layer: 'LUU_THAI_TUE',
                pointerId: ltt.pointerId,
                branchId: ltt.branchId,
                natalFunctionId: ltt.natalFunctionId,
                relation: 'same_palace',
                relationScope: 'OCCUPANCY_POINTER_ONLY',
                adoption: ltt.adoption,
                resolution: ltt.resolution,
            });
        }

        const pointerSpecs = [
            {
                pointerId: ltt.pointerId,
                layer: 'LUU_THAI_TUE',
                branchId: ltt.branchId,
                natalFunctionId: ltt.natalFunctionId,
                adoption: ltt.adoption,
                resolution: ltt.resolution,
            },
            ...(display.dv5Parallel.dv1Candidate.branchId !== null
                ? [{
                    pointerId: display.dv5Parallel.dv1Candidate.pointerId,
                    layer: 'DAI_VAN',
                    branchId: display.dv5Parallel.dv1Candidate.branchId,
                    natalFunctionId: display.dv5Parallel.dv1Candidate.natalFunctionId,
                    adoption: display.dv5Parallel.dv1Candidate.adoption,
                    resolution: display.dv5Parallel.dv1Candidate.resolution,
                }]
                : []),
            ...(display.dv5Parallel.dv4Candidate.branchId !== null
                ? [{
                    pointerId: display.dv5Parallel.dv4Candidate.pointerId,
                    layer: 'DAI_VAN',
                    branchId: display.dv5Parallel.dv4Candidate.branchId,
                    natalFunctionId: display.dv5Parallel.dv4Candidate.natalFunctionId,
                    adoption: display.dv5Parallel.dv4Candidate.adoption,
                    resolution: display.dv5Parallel.dv4Candidate.resolution,
                }]
                : []),
        ];

        for (const ptr of pointerSpecs) {
            changedStructuralConditions.push({
                conditionId: 'POINTER_REACHES_NATAL_PALACE',
                layer: ptr.layer,
                pointerId: ptr.pointerId,
                branchId: ptr.branchId,
                targetFunctionId: ptr.natalFunctionId,
                relation: 'same_palace',
                relationScope: 'OCCUPANCY_POINTER_ONLY',
                adoption: ptr.adoption,
                resolution: ptr.resolution,
            });
            if (menhRel && ptr.branchId === menhRel.xungChieu) {
                changedStructuralConditions.push({
                    conditionId: 'POINTER_REACHES_NATAL_PALACE',
                    layer: ptr.layer,
                    pointerId: ptr.pointerId,
                    branchId: ptr.branchId,
                    targetFunctionId: 'menh',
                    targetBranchId: menhBranchId,
                    relation: 'opposite_1_7',
                    relationScope: 'GEOMETRY_NOT_OCCUPANCY',
                    adoption: ptr.adoption,
                    resolution: ptr.resolution,
                });
            } else if (menhRel && menhRel.tamHop.includes(ptr.branchId)) {
                changedStructuralConditions.push({
                    conditionId: 'POINTER_REACHES_NATAL_PALACE',
                    layer: ptr.layer,
                    pointerId: ptr.pointerId,
                    branchId: ptr.branchId,
                    targetFunctionId: 'menh',
                    targetBranchId: menhBranchId,
                    relation: 'tam_hop',
                    relationScope: 'GEOMETRY_NOT_OCCUPANCY',
                    adoption: ptr.adoption,
                    resolution: ptr.resolution,
                });
            }
        }

        if (display.dv5Parallel.dv1VsDv4AgreeOnBranch === false) {
            changedStructuralConditions.push({
                conditionId: 'DV1_VS_DV4_BRANCH_DIVERGENCE',
                layer: 'DAI_VAN',
                dv1BranchId: display.dv5Parallel.dv1Candidate.branchId,
                dv1FunctionId: display.dv5Parallel.dv1Candidate.natalFunctionId,
                dv4BranchId: display.dv5Parallel.dv4Candidate.branchId,
                dv4FunctionId: display.dv5Parallel.dv4Candidate.natalFunctionId,
                resolution: 'UNRESOLVED',
                winner: null,
            });
        }
        if (display.dv5Parallel.daiVanBoundsStatus !== 'IN_RANGE') {
            changedStructuralConditions.push({
                conditionId: display.dv5Parallel.daiVanBoundsStatus,
                layer: 'DAI_VAN',
                nominalAge: display.dv5Parallel.nominalAge,
                cucNumber: display.dv5Parallel.cucNumber,
                resolution: 'UNRESOLVED',
            });
        }
        const e4bBirth = display.calendarGuard?.e4bTetVsLapXuan?.birth;
        const e4bView = display.calendarGuard?.e4bTetVsLapXuan?.view;
        const e4bBirthDiverges = Boolean(e4bBirth?.divergesOrUncertain);
        const e4bViewDiverges = Boolean(e4bView?.divergesOrUncertain);
        if (e4bBirthDiverges || e4bViewDiverges) {
            changedStructuralConditions.push({
                conditionId: 'E4B_TET_VS_LAP_XUAN_SENSITIVITY',
                layer: 'CALENDAR',
                affectedSides: [
                    ...(e4bBirthDiverges ? ['BIRTH'] : []),
                    ...(e4bViewDiverges ? ['VIEW'] : []),
                ],
                windowStatus: e4bViewDiverges ? e4bView.windowStatus : e4bBirth.windowStatus,
                birthWindowStatus: e4bBirth?.windowStatus ?? null,
                viewWindowStatus: e4bView?.windowStatus ?? null,
                resolution: 'DISCLOSED_TET_CONVENTION_ONLY',
            });
        }
        if (display.calendarGuard?.year1984Disclosure?.withinDivergenceSpan) {
            changedStructuralConditions.push({
                conditionId: 'CALENDAR_1984_UTC7_VS_UTC8_SENSITIVITY',
                layer: 'CALENDAR',
                civilDaysDiverged: display.calendarGuard.year1984Disclosure.civilDaysDiverged,
                resolution: 'DISCLOSED_UTC7_CONVENTION_ONLY',
            });
        }
    } else {
        changedStructuralConditions.push({
            conditionId: 'TEMPORAL_EVALUATION_WITHHELD_OR_UNCERTAIN',
            status: display.status,
            reasonCode: display.reasonCode,
            resolution: 'UNRESOLVED',
        });
    }

    const supportingEvidence = [];
    const countervailingEvidence = [];
    if (display.ok) {
        supportingEvidence.push(
            {
                evidenceKind: 'AUTHORITY_POINTER',
                refId: DK.D7_LN1,
                source: LUU_THAI_TUE_PROFILE,
                sources: [...LUU_THAI_TUE_SOURCES],
                layer: 'LUU_THAI_TUE',
                status: 'OWNER_ADOPTED',
                netting: false,
            },
            {
                evidenceKind: 'AUTHORITY_NATAL_TU_HOA',
                refId: DK.OD_D3_TUHOA_AB,
                source: 'MDC-D3-TUHOA/1',
                layer: 'NATAL',
                status: 'OWNER_ADOPTED',
                netting: false,
            },
            {
                evidenceKind: 'CALCULATION_CANDIDATE_PROFILE',
                refId: CLASSICAL_MAJOR_PROFILE,
                source: 'Toan Thu classical DV-1',
                layer: 'DAI_VAN',
                status: 'NOT_ADOPTED',
                netting: false,
            },
            {
                evidenceKind: 'CALCULATION_CANDIDATE_PROFILE',
                refId: MODERN_MAJOR_PROFILE,
                source: 'iztro modern DV-4',
                layer: 'DAI_VAN',
                status: 'NOT_ADOPTED',
                netting: false,
            },
        );
        for (const ov of display.natalCitationOverlay?.overlays ?? []) {
            for (const c of ov.natalCitations ?? []) {
                const entry = {
                    evidenceKind: 'RELEASED_NATAL_UNIT_CITATION',
                    unitId: c.unitId,
                    candidateId: c.candidateId,
                    contentDigest: c.contentDigest,
                    functionId: c.functionId,
                    starId: c.starId,
                    sourcePolarity: c.sourcePolarity,
                    regime: c.regime,
                    explicitRulePresent: c.explicitRulePresent,
                    timing: c.timing,
                    periodRelabel: c.periodRelabel,
                    netting: false,
                };
                if (c.sourcePolarity === 'unfavourable' || c.sourcePolarity === 'mixed') {
                    countervailingEvidence.push({
                        disclosureId: `NATAL_UNIT_OPPOSING_OR_MIXED:${c.unitId}`,
                        category: 'OPPOSING_POLARITY_NATAL_CITATION',
                        bothSidesKept: true,
                        winner: null,
                        ...entry,
                    });
                } else {
                    supportingEvidence.push(entry);
                }
            }
        }
    }

    if (display.dv5Parallel?.dv1VsDv4AgreeOnBranch === false) {
        countervailingEvidence.push({
            disclosureId: 'DV1_VS_DV4_PARALLEL_DISAGREEMENT',
            category: 'DISPUTED_SCHOOL_CONVENTION',
            status: 'UNRESOLVED',
            dv1BranchId: display.dv5Parallel.dv1Candidate.branchId,
            dv4BranchId: display.dv5Parallel.dv4Candidate.branchId,
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }
    if (display.ok) {
        countervailingEvidence.push({
            disclosureId: 'START_AGE_CUC_VS_CUC_MINUS_1_CONVENTION',
            category: 'DISPUTED_START_AGE_CONVENTION',
            status: 'UNRESOLVED',
            cucNumber: display.dv5Parallel.cucNumber,
            alternativeStartAge: display.dv5Parallel.cucNumber - 1,
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }
    if (display.dv5Parallel?.dv1Candidate?.reason === 'CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED') {
        countervailingEvidence.push({
            disclosureId: 'LEAP_DAY_1_14_CLASSICAL_DV1_BLOCKED',
            category: 'LEAP_MONTH_CONVENTION_CONFLICT',
            status: 'BLOCKED',
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }
    const e4bBirthCountervailing = display.calendarGuard?.e4bTetVsLapXuan?.birth;
    const e4bViewCountervailing = display.calendarGuard?.e4bTetVsLapXuan?.view;
    const e4bBirthCountervailingDiverges = Boolean(e4bBirthCountervailing?.divergesOrUncertain);
    const e4bViewCountervailingDiverges = Boolean(e4bViewCountervailing?.divergesOrUncertain);
    if (e4bBirthCountervailingDiverges || e4bViewCountervailingDiverges) {
        countervailingEvidence.push({
            disclosureId: 'E4B_TET_VS_LAP_XUAN_DIVERGENCE',
            category: 'CALENDAR_YEAR_BOUNDARY_CONFLICT',
            status: 'DISCLOSED_OPEN',
            affectedSides: [
                ...(e4bBirthCountervailingDiverges ? ['BIRTH'] : []),
                ...(e4bViewCountervailingDiverges ? ['VIEW'] : []),
            ],
            windowStatus: e4bViewCountervailingDiverges
                ? e4bViewCountervailing.windowStatus
                : e4bBirthCountervailing.windowStatus,
            birthWindowStatus: e4bBirthCountervailing?.windowStatus ?? null,
            viewWindowStatus: e4bViewCountervailing?.windowStatus ?? null,
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }
    if (display.calendarGuard?.year1984Disclosure?.withinDivergenceSpan === true) {
        countervailingEvidence.push({
            disclosureId: 'CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE',
            category: 'TIMEZONE_CONVERSION_DISCLOSURE',
            status: 'DISCLOSED_OPEN',
            civilDaysDiverged: display.calendarGuard.year1984Disclosure.civilDaysDiverged,
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }
    if (natalTuHoaSummary.disputedSlotCount > 0) {
        countervailingEvidence.push({
            disclosureId: 'D3_DISPUTED_STEM_SLOTS_PRESERVED',
            category: 'CROSS_SCHOOL_TU_HOA_DISPUTE',
            status: 'UNRESOLVED_OR_GATED',
            disputedSlotCount: natalTuHoaSummary.disputedSlotCount,
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }
    if (!display.ok) {
        countervailingEvidence.push({
            disclosureId: display.reasonCode ?? 'FAIL_CLOSED_BOUNDARY',
            category: 'FAIL_CLOSED_BOUNDARY',
            status: display.status,
            reasonCode: display.reasonCode,
            bothSidesKept: true,
            netting: false,
            winner: null,
        });
    }

    const applicableSchool = {
        schoolsKeptSeparate: true,
        winner: null,
        winnerProfileId: null,
        bySurface: {
            calendar: {
                conventionId: 'CALENDAR_B3_VIETNAMESE_UTC7_V1',
                adoption: 'OWNER_ADOPTED',
                timezone: TIMEZONE,
                yearBoundary: 'YEAR_BOUNDARY_TET',
            },
            luuThaiTue: {
                schoolId: 'QUANSHU_MING_QING',
                profileId: LUU_THAI_TUE_PROFILE,
                conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
                adoption: display.luuThaiTue?.adoption ?? 'NOT_ADOPTED',
                flowYearMenhRotation: 'not_applied',
            },
            daiVanClassical: {
                schoolId: 'NAM_PHAI_QUANSHU',
                profileId: CLASSICAL_MAJOR_PROFILE,
                conventionId: 'DAI_VAN_CLASSICAL_QUANSHU',
                adoption: 'NOT_ADOPTED',
                decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
            },
            daiVanModern: {
                schoolId: 'IZTRO_MODERN',
                profileId: MODERN_MAJOR_PROFILE,
                conventionId: 'DAI_VAN_MODERN_IZTRO',
                adoption: 'NOT_ADOPTED',
                decadeTuHoaStatus: 'WITHHELD_NON_NATAL_L10',
            },
            tieuVan: {
                schoolId: 'IZTRO_MODERN',
                conventionId: 'TIEU_VAN_MODERN_IZTRO',
                adoption: 'NOT_ADOPTED',
                status: TIEU_VAN_HOLD.status,
            },
            natalTuHoa: {
                contractId: 'MDC-D3-TUHOA/1',
                decisionKey: DK.OD_D3_TUHOA_AB,
                timing: 'NATAL',
                nonNatalStatus: 'WITHHELD',
            },
        },
    };

    const unresolvedAssumptions = [
        ...(display.ok === false
            ? [{
                assumptionId: `FAIL_CLOSED_GATE:${display.reasonCode}`,
                category: 'CALENDAR_OR_HOUR_OR_AUTHORITY_GATE',
                status: display.status,
                reasonCode: display.reasonCode,
            }]
            : []),
        ...(display.calendarGuard?.birthLunarYearUncertain || display.calendarGuard?.viewLunarYearUncertain
            ? [{
                assumptionId: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                category: 'CALENDAR_UNCERTAINTY',
                status: 'UNRESOLVED',
                reasonCode: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN',
            }]
            : []),
        ...(display.hourUncertainty && display.hourUncertainty.canSelectSingleChart === false
            ? [{
                assumptionId: `HOUR_UNCERTAINTY:${display.hourUncertainty.status}`,
                category: 'HOUR_UNCERTAINTY',
                status: 'UNRESOLVED',
                reasonCode: display.reasonCode ?? display.hourUncertainty.status,
            }]
            : []),
        {
            assumptionId: 'CUC_VS_CUC_MINUS_1_START_AGE',
            category: 'DISPUTED_CONVENTION',
            status: 'UNRESOLVED',
            reasonCode: 'START_AGE_CUC_VS_CUC_MINUS_1_OPEN',
        },
        {
            assumptionId: 'DV1_VS_DV4_DAI_VAN_ANCHOR',
            category: 'DISPUTED_CONVENTION',
            status: 'UNRESOLVED',
            reasonCode: 'DV5_PARALLEL_NAMED_CANDIDATES',
            pendingHumanChecks: [...D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.pendingHumanChecks],
        },
        {
            assumptionId: 'TIEU_VAN_HOLD',
            category: 'BLOCKED_OR_WITHHELD_TEMPORAL_LAYER',
            status: TIEU_VAN_HOLD.status,
            reasonCode: TIEU_VAN_HOLD.reasonCode,
        },
        {
            assumptionId: 'DAU_QUAN_11_NON_MENH_HOLD',
            category: 'BLOCKED_OR_WITHHELD_TEMPORAL_LAYER',
            status: DAU_QUAN_HOLD.status,
            reasonCode: DAU_QUAN_HOLD.boundaryId,
        },
        {
            assumptionId: 'NGUYET_HAN_HOLD',
            category: 'BLOCKED_OR_WITHHELD_TEMPORAL_LAYER',
            status: 'BLOCKED',
            reasonCode: 'NGUYET_HAN_BLOCKED_E_A9_04_U06',
        },
        {
            assumptionId: 'DONG_HAN_CHILDHOOD',
            category: 'BLOCKED_OR_WITHHELD_TEMPORAL_LAYER',
            status: 'UNRESOLVED_NOT_APPLIED',
            reasonCode: 'Q6_LUU_LOC_AND_DONG_HAN',
        },
        {
            assumptionId: 'NON_NATAL_TU_HOA_DAI_VAN_AND_ANNUAL',
            category: 'BLOCKED_NON_NATAL_GATE',
            status: 'WITHHELD',
            reasonCode: 'WITHHELD_NON_NATAL_L10',
        },
        {
            assumptionId: 'MENH_THAN_AGE30_CUTOFF',
            category: 'DISPUTED_CONVENTION',
            status: 'UNRESOLVED',
            reasonCode: 'AGE_30_HARD_CUTOFF_NOT_APPLIED',
        },
    ];

    const publicSurfaceBoundary = buildPublicSurfaceHoldSummary(display, safeAuthorityOption(options));

    const temporalAssessment = {
        schema: TEMPORAL_ASSESSMENT_SCHEMA,
        relevantPeriod,
        natalBaseline,
        changedStructuralConditions,
        supportingEvidence,
        countervailingEvidence,
        applicableSchool,
        unresolvedAssumptions,
        publicSurfaceBoundary,
        governance: {
            publication: 'WITHHELD',
            publicRelease: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            periodRelabelOfNatalUnits: 'FORBIDDEN',
            datedEvents: 'FORBIDDEN',
            datedEventProblemsCount: 0,
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            expertVerified: false,
        },
    };

    const envelope = {
        ...display,
        temporalAssessment,
    };

    if (findDatedEventProblems(envelope).length > 0) {
        throw new Error('DATED_EVENT_CLAIM_REFUSED');
    }
    const serializedBytes = Buffer.byteLength(JSON.stringify(envelope), 'utf8');
    if (serializedBytes > SHARED_TEMPORAL_DISPLAY_MAX_BYTES) {
        return failClosed('BLOCKED', 'RESPONSE_LIMIT_EXCEEDED');
    }

    return deepFreeze(envelope);
}

export const buildTemporalAssessment = buildSharedTemporalIntelligenceEnvelope;
