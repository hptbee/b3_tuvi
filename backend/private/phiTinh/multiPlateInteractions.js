// Pure Layer-3 Private Multi-Plate Natal (Bản Mệnh) <-> Đại Vận <-> Lưu Niên Phi Tinh Interaction Engine.
// Strictly PRIVATE & WITHHELD under `backend/private/phiTinh/`:
// - Zero public HTTP route exposure; zero mutation of caller charts or runtime Tứ Hóa tables.
// - Computes structural multi-plate Cung Can Phi Hóa overlaps:
//   * `songKyOverlaps` (`TRUNG_DIEP_HOA_KY` / `XUNG_BAN_MENH` / `XUNG_DAI_VAN`)
//   * `songLocOverlaps` (`TRUNG_DIEP_HOA_LOC` / `DOI_CUNG_SONG_LOC`)
//   * `tuHoaTriggerChains` (Đại Vận / Lưu Niên palace stem flying into Natal Tự Hóa palace)
//   * Cross-school comparison across `NAM_PHAI`, `TRUNG_CHAU`, `BAC_PHAI`, `KHAM_THIEN` (`winner: null`, `decisionOutcome: 'AI_NO_DECISION'`)
// - Strict governance locks: `publication: 'WITHHELD'`, `interpretationAllowed: false`, `publicExposure: false`,
//   `temporalActivation: 'BLOCKED_UNADOPTED'`, `definitePersonalPredictionsAllowed: false`, `netting: false`, `numericScore: null`.

import { types } from 'node:util';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { TU_HOA_SLOTS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { resolvePalaceStems } from './palaceStemsAndLaiNhan.js';
import { PHI_TINH_MODES, buildPhiHoaGraph } from './flyingAndGraph.js';
import {
    createTemporalEvalContext,
    evaluateDaiVanAndTrangSinhProfileWithContext,
    evaluateTieuVanAndLuuTinhOverlayWithContext,
    getContextNatalRecord,
    opposite17,
} from './temporalAndThreePlate.js';
import { COMPLETE_CROSS_SCHOOL_PROFILE_IDS, EXTENDED_TU_HOA_PROFILES } from './crossSchoolTuHoaMatrixExt.js';
import { classifyTetVsLapXuanWindow } from '../../src/time/sharedTemporalDisplay.js';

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

export const MULTI_PLATE_PHI_TINH_SCHEMA = 'b3.private.phi-tinh-multi-plate-interactions/1';

export const MULTI_PLATE_SCHOOL_IDS = Object.freeze([
    'NAM_PHAI',
    'TRUNG_CHAU',
    'BAC_PHAI',
    'KHAM_THIEN',
]);

export const MULTI_PLATE_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: MULTI_PLATE_PHI_TINH_SCHEMA,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    temporalActivation: 'BLOCKED_UNADOPTED',
    definitePersonalPredictionsAllowed: false,
    netting: false,
    numericScore: null,
    winner: null,
    decisionOutcome: 'AI_NO_DECISION',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
});

const SCHOOL_PROFILE_CONFIG = Object.freeze({
    NAM_PHAI: Object.freeze({
        schoolId: 'NAM_PHAI',
        profileId: 'RUNTIME_ENGINE',
        graphMode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        useCustomRows: false,
    }),
    TRUNG_CHAU: Object.freeze({
        schoolId: 'TRUNG_CHAU',
        profileId: 'trung-chau-vuong-dinh-chi-gywft',
        graphMode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        useCustomRows: true,
    }),
    BAC_PHAI: Object.freeze({
        schoolId: 'BAC_PHAI',
        profileId: 'bac-phai-phi-tinh-18-star-ref',
        graphMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        useCustomRows: true,
    }),
    KHAM_THIEN: Object.freeze({
        schoolId: 'KHAM_THIEN',
        profileId: 'bac-phai-kham-thien-attested-partial',
        graphMode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'bac-phai-kham-thien-18-star',
        useCustomRows: false,
    }),
});

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
    'activateTemporal',
    'active',
    'adopted',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'authority',
    'authorized',
    'bookVerified',
    'bypassGates',
    'd3Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd7Active',
    'd7Adopted',
    'd7TemporalAdopted',
    'definitePersonalPredictionsAllowed',
    'editorialApproved',
    'editorialRelease',
    'expertVerified',
    'forceWinner',
    'formulaCheckedAgainstSource',
    'interpretationAllowed',
    'netting',
    'numericScore',
    'overrideAuthority',
    'promotedToCatalog',
    'proseAllowed',
    'publicExposure',
    'publication',
    'released',
    'rights',
    'runtimeActivated',
    'score',
    'selectWinner',
    'sourceAuthentication',
    'temporalActivation',
    'temporalRuntimeActivated',
    'winner',
    'yearlyFortuneProseEmitted',
]);

const ALLOWED_TEMPORAL_INPUT_KEYS = new Set(['viewDate', 'nominalAge']);
const ALLOWED_OPTION_KEYS = new Set(['phiTinhMode']);

const CHART_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 24,
    keys: 2048,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const SMALL_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 128,
    depth: 6,
    keys: 32,
    string: 256,
    allowUndefined: true,
    truncate: false,
});

const ODD_CANH_GIO_BOUNDARY_HOURS = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
const EXTENDED_SIX_DISPUTED_CELLS = Object.freeze([
    'Mậu:hoa_khoa',
    'Canh:hoa_khoa',
    'Canh:hoa_ky',
    'Tân:hoa_quyen',
    'Nhâm:hoa_khoa',
    'Quý:hoa_khoa',
]);
const UNCOVERED_REPRESENTATIVE_DISPUTED_CELLS = Object.freeze([
    'Canh:hoa_ky',
    'Quý:hoa_khoa',
    'Tân:hoa_quyen',
]);
const UNCOVERED_REPRESENTATIVE_DISPUTED_SET = new Set(UNCOVERED_REPRESENTATIVE_DISPUTED_CELLS);

const HOA_SLOT_TO_SHORT = Object.freeze({
    hoa_loc: 'LOC',
    hoa_quyen: 'QUYEN',
    hoa_khoa: 'KHOA',
    hoa_ky: 'KY',
});

const OPTIONAL_BIRTH_BOOL_FLAGS = Object.freeze([
    'hourUnknown',
    'canhGioBoundary',
    'hourBoundaryUncertain',
    'canhGioBoundaryUncertainty',
]);

function hasValidOptionalBirthMeta(obj) {
    if (!isPlainRecord(obj)) return true;
    if (Object.hasOwn(obj, 'minute') && obj.minute !== undefined) {
        if (!Number.isSafeInteger(obj.minute) || obj.minute < 0 || obj.minute > 59) {
            return false;
        }
    }
    for (const flag of OPTIONAL_BIRTH_BOOL_FLAGS) {
        if (Object.hasOwn(obj, flag) && obj[flag] !== undefined && typeof obj[flag] !== 'boolean') {
            return false;
        }
    }
    return true;
}

function checkBirthHourUncertainty(rawObj, inputObj) {
    if (!hasValidOptionalBirthMeta(rawObj) || (inputObj !== rawObj && !hasValidOptionalBirthMeta(inputObj))) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    const hour = inputObj?.hour !== undefined ? inputObj.hour : rawObj?.hour;
    if (hour !== undefined && hour !== null && (!Number.isSafeInteger(hour) || hour < 0 || hour > 23)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    const rawMinute = inputObj?.minute !== undefined ? inputObj.minute : rawObj?.minute;
    const hasHourUnknownFlag = rawObj?.hourUnknown === true || inputObj?.hourUnknown === true;
    const hasCanhGioBoundaryFlag =
        rawObj?.canhGioBoundary === true || inputObj?.canhGioBoundary === true;
    const hasOtherBoundaryFlag =
        rawObj?.hourBoundaryUncertain === true
        || rawObj?.canhGioBoundaryUncertainty === true
        || inputObj?.hourBoundaryUncertain === true
        || inputObj?.canhGioBoundaryUncertainty === true;
    if (hasHourUnknownFlag || hour === null || hour === undefined) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'HOUR_UNKNOWN' };
    }
    if (hour === 23 || rawObj?.hour === 23) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' };
    }
    if (hasCanhGioBoundaryFlag && !ODD_CANH_GIO_BOUNDARY_HOURS.has(hour)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CANH_GIO_BOUNDARY_HOUR' };
    }
    if (
        (hasCanhGioBoundaryFlag && ODD_CANH_GIO_BOUNDARY_HOURS.has(hour))
        || hasOtherBoundaryFlag
        || (ODD_CANH_GIO_BOUNDARY_HOURS.has(hour) && rawMinute === 0)
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY' };
    }
    return { ok: true };
}

function checkNatalLeapDay15Conflict(chart) {
    if (chart?.lunar?.isLeapMonth === true && chart?.lunar?.lunarDay === 15) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
    }
    return { ok: true };
}

function buildExtendedDisputedSlotsDisclosure(stemsAndAnchors, palaceStems) {
    const distinctCarriersByCell = {};
    for (const cellKey of EXTENDED_SIX_DISPUTED_CELLS) {
        const [stemName, slot] = cellKey.split(':');
        const slotIdx = TU_HOA_SLOTS.indexOf(slot);
        distinctCarriersByCell[cellKey] = uniqueSorted(
            COMPLETE_CROSS_SCHOOL_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid].rows[stemName][slotIdx]),
        );
    }

    const plateEntries = [
        ['NATAL', stemsAndAnchors.natalStemName],
        ['DAI_VAN', stemsAndAnchors.daiVanStemName],
        ['LUU_NIEN', stemsAndAnchors.luuNienStemName],
    ];
    const activePlateDisputedHits = [];
    for (const [plate, stemName] of plateEntries) {
        for (const slot of TU_HOA_SLOTS) {
            const cellKey = `${stemName}:${slot}`;
            if (!Object.hasOwn(distinctCarriersByCell, cellKey)) continue;
            activePlateDisputedHits.push({
                plate,
                stemName,
                slot,
                cellKey,
                uncoveredByRepresentative4Schools: UNCOVERED_REPRESENTATIVE_DISPUTED_SET.has(cellKey),
                distinctCompleteCarriers: distinctCarriersByCell[cellKey],
            });
        }
    }

    const palaceDisputedCells = uniqueSorted(
        (palaceStems ?? []).flatMap((p) =>
            TU_HOA_SLOTS
                .map((slot) => `${p.stemName}:${slot}`)
                .filter((cellKey) => Object.hasOwn(distinctCarriersByCell, cellKey)),
        ),
    );
    const affectedActiveCells = uniqueSorted(activePlateDisputedHits.map((h) => h.cellKey));
    const affectedUncoveredActiveCells = uniqueSorted(
        activePlateDisputedHits
            .filter((h) => h.uncoveredByRepresentative4Schools)
            .map((h) => h.cellKey),
    );

    return {
        allSixDisputedCells: [...EXTENDED_SIX_DISPUTED_CELLS],
        uncoveredRepresentativeCells: [...UNCOVERED_REPRESENTATIVE_DISPUTED_CELLS],
        activePlateStems: {
            natal: stemsAndAnchors.natalStemName,
            daiVan: stemsAndAnchors.daiVanStemName,
            luuNien: stemsAndAnchors.luuNienStemName,
        },
        activePlateDisputedHits,
        affectedActiveCells,
        affectedUncoveredActiveCells,
        palaceDisputedCells,
        hasActivePlateDisputedSlot: activePlateDisputedHits.length > 0,
        hasUncoveredActivePlateDisputedSlot: affectedUncoveredActiveCells.length > 0,
        hasActiveCanhHoaKyDispute: affectedActiveCells.includes('Canh:hoa_ky'),
        hasAnyPalaceCanhHoaKyDispute: palaceDisputedCells.includes('Canh:hoa_ky'),
        hasAnyPalaceDisputedSlot: palaceDisputedCells.length > 0,
        distinctCarriersByCell,
        resolution: 'DISCLOSED_CROSS_SCHOOL_SPLIT',
        winner: null,
    };
}

function buildBlockedResult(reasonCode, extra = {}) {
    return deepFreeze({
        ok: false,
        status: 'BLOCKED',
        reasonCode,
        ...MULTI_PLATE_GOVERNANCE_LOCKS,
        plates: null,
        songKyOverlaps: [],
        songLocOverlaps: [],
        tuHoaTriggerChains: [],
        crossSchoolComparison: null,
        ...extra,
    });
}

function scanForUnsafeOrSpoofKeys(rawValue, maxDepthOrOpts = 12) {
    const opts = typeof maxDepthOrOpts === 'number'
        ? { maxDepth: maxDepthOrOpts }
        : (maxDepthOrOpts ?? {});
    const maxDepth = opts.maxDepth ?? 12;
    const maxNodes = opts.maxNodes ?? 4096;
    const maxKeys = opts.maxKeys ?? 2048;
    const spoofFound = [];
    const seen = new WeakSet();
    let unsafeReason = null;
    let visitedNodes = 0;

    const walk = (node, depth) => {
        if (unsafeReason !== null) return;
        visitedNodes += 1;
        if (visitedNodes > maxNodes) {
            unsafeReason = 'INPUT_NODE_LIMIT_EXCEEDED';
            return;
        }
        if (depth > maxDepth) {
            unsafeReason = 'INPUT_DEPTH_EXCEEDED';
            return;
        }
        if (node === null || typeof node !== 'object') return;
        if (types.isProxy(node)) {
            unsafeReason = 'PROXY_INPUT_REJECTED';
            return;
        }
        if (seen.has(node)) {
            unsafeReason = 'CIRCULAR_INPUT_REJECTED';
            return;
        }
        seen.add(node);

        if (Array.isArray(node)) {
            if (Object.getPrototypeOf(node) !== Array.prototype) {
                unsafeReason = 'NON_PLAIN_OBJECT_REJECTED';
                return;
            }
            if (node.length > maxKeys) {
                unsafeReason = 'INPUT_KEY_LIMIT_EXCEEDED';
                return;
            }
            const own = Reflect.ownKeys(node);
            if (own.length > maxKeys + 1) {
                unsafeReason = 'INPUT_KEY_LIMIT_EXCEEDED';
                return;
            }
            // Dense array check matching plainSnapshot.js & temporalMultiPlateOverlay.js:
            // own keys must be '0'..'len-1' + 'length' with enumerable data descriptors (never invoke getters).
            if (own.length !== node.length + 1 || own[node.length] !== 'length') {
                unsafeReason = 'SPARSE_OR_EXTRA_ARRAY_PROPERTY_REJECTED';
                return;
            }
            for (let i = 0; i < node.length; i += 1) {
                const key = own[i];
                if (typeof key !== 'string' || key !== String(i)) {
                    unsafeReason = 'SPARSE_OR_EXTRA_ARRAY_PROPERTY_REJECTED';
                    return;
                }
                const desc = Object.getOwnPropertyDescriptor(node, key);
                if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
                    unsafeReason = 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED';
                    return;
                }
                walk(desc.value, depth + 1);
                if (unsafeReason !== null) return;
            }
            return;
        }
        if (!isPlainRecord(node)) {
            unsafeReason = 'NON_PLAIN_OBJECT_REJECTED';
            return;
        }
        const keys = Reflect.ownKeys(node);
        if (keys.length > maxKeys) {
            unsafeReason = 'INPUT_KEY_LIMIT_EXCEEDED';
            return;
        }
        for (const key of keys) {
            if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
                unsafeReason = 'FORBIDDEN_KEY_REJECTED';
                return;
            }
            const desc = Object.getOwnPropertyDescriptor(node, key);
            if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
                unsafeReason = 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED';
                return;
            }
            if (key === 'allowLateTySingleChartOverride') {
                unsafeReason = 'LATE_TY_OVERRIDE_FORBIDDEN';
                return;
            }
            if (SPOOF_KEYS.has(key)) {
                spoofFound.push(key);
            }
            walk(desc.value, depth + 1);
            if (unsafeReason !== null) return;
        }
    };

    walk(rawValue, 0);
    if (unsafeReason !== null) {
        return { ok: false, reasonCode: unsafeReason, spoofKeys: [] };
    }
    if (spoofFound.length > 0) {
        return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKeys: uniqueSorted(spoofFound) };
    }
    return { ok: true, spoofKeys: [] };
}

function checkNatalCalendarCertaintyFromBirth(birthInput, chart) {
    const conv = convertB3({ year: birthInput.year, month: birthInput.month, day: birthInput.day });
    if (
        !conv.ok
        || conv.calendar?.certainty !== 'COMPUTED'
        || isB3LunarYearUncertain(birthInput)
        || chart?.calendar?.certainty !== 'COMPUTED'
        || chart?.calendar?.lunarYearUncertain === true
    ) {
        return { ok: false, reasonCode: 'NATAL_CALENDAR_UNCERTAIN' };
    }
    return { ok: true };
}

function extractBirthInputAndChart(rawChart, ctxHandle = undefined) {
    if (rawChart === null || rawChart === undefined || typeof rawChart !== 'object') {
        return { ok: false, reasonCode: 'INVALID_CHART_INPUT' };
    }
    const scan = scanForUnsafeOrSpoofKeys(rawChart, 12);
    if (!scan.ok) return scan;

    const snap = snapshotData(rawChart, CHART_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_CHART_SNAPSHOT' };
    }
    const data = snap.value;

    // Case 1: Caller passed a normalized chart from `castLocalChart(...).normalizedChart`.
    if (Array.isArray(data.palaces) && isPlainRecord(data.input)) {
        if (data.ok === false || data.palaces.length !== 12) {
            return { ok: false, reasonCode: 'INVALID_CHART_LAYOUT' };
        }
        if (
            !isPlainRecord(data.calendar)
            || data.calendar.certainty !== 'COMPUTED'
            || data.calendar.lunarYearUncertain === true
        ) {
            return { ok: false, reasonCode: 'NATAL_CALENDAR_UNCERTAIN' };
        }
        const hourCheck = checkBirthHourUncertainty(data, data.input);
        if (!hourCheck.ok) return hourCheck;
        const birthInput = {
            day: data.input.day,
            month: data.input.month,
            year: data.input.year,
            hour: data.input.hour,
            gender: data.input.gender,
        };
        let dataDigest;
        try {
            dataDigest = chartDigest(data);
        } catch {
            return { ok: false, reasonCode: 'INVALID_CHART_SNAPSHOT' };
        }
        const cached = getContextNatalRecord(birthInput, ctxHandle);
        if (cached) {
            if (cached.digest !== dataDigest) {
                return { ok: false, reasonCode: 'CHART_INPUT_MISMATCH' };
            }
            const calCheck = checkNatalCalendarCertaintyFromBirth(birthInput, cached.chart);
            if (!calCheck.ok) return calCheck;
            const leapCheck = checkNatalLeapDay15Conflict(cached.chart);
            if (!leapCheck.ok) return leapCheck;
            return { ok: true, chart: cached.chart, birthInput: cached.input, digest: cached.digest };
        }
        let chart;
        try {
            chart = castLocalChart(birthInput)?.normalizedChart;
        } catch {
            return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        if (!chart?.ok) return { ok: false, reasonCode: 'CHART_CAST_FAILED' };
        if (chart.calendar?.certainty !== 'COMPUTED' || chart.calendar?.lunarYearUncertain === true) {
            return { ok: false, reasonCode: 'NATAL_CALENDAR_UNCERTAIN' };
        }
        const leapCheck = checkNatalLeapDay15Conflict(chart);
        if (!leapCheck.ok) return leapCheck;
        try {
            const recastDigest = chartDigest(chart);
            if (dataDigest !== recastDigest) {
                return { ok: false, reasonCode: 'CHART_INPUT_MISMATCH' };
            }
            return { ok: true, chart, birthInput, digest: recastDigest };
        } catch {
            return { ok: false, reasonCode: 'INVALID_CHART_SNAPSHOT' };
        }
    }

    // Case 2: Caller passed a birth input `{ day, month, year, hour, gender }`.
    if (
        Number.isSafeInteger(data.day)
        && Number.isSafeInteger(data.month)
        && Number.isSafeInteger(data.year)
        && (data.gender === 1 || data.gender === -1)
    ) {
        const hourCheck = checkBirthHourUncertainty(data, data);
        if (!hourCheck.ok) return hourCheck;
        if (!Number.isSafeInteger(data.hour)) {
            return { ok: false, reasonCode: 'INVALID_CHART_INPUT' };
        }
        const birthInput = {
            day: data.day,
            month: data.month,
            year: data.year,
            hour: data.hour,
            gender: data.gender,
        };
        const cached = getContextNatalRecord(birthInput, ctxHandle);
        if (cached) {
            const calCheck = checkNatalCalendarCertaintyFromBirth(birthInput, cached.chart);
            if (!calCheck.ok) return calCheck;
            const leapCheck = checkNatalLeapDay15Conflict(cached.chart);
            if (!leapCheck.ok) return leapCheck;
            return { ok: true, chart: cached.chart, birthInput: cached.input, digest: cached.digest };
        }
        let cast;
        try {
            cast = castLocalChart(birthInput);
        } catch {
            return { ok: false, reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        const chart = cast?.normalizedChart;
        if (!chart || !chart.ok) {
            return { ok: false, reasonCode: 'CHART_CAST_FAILED' };
        }
        if (chart.calendar?.certainty !== 'COMPUTED' || chart.calendar?.lunarYearUncertain === true) {
            return { ok: false, reasonCode: 'NATAL_CALENDAR_UNCERTAIN' };
        }
        const leapCheck = checkNatalLeapDay15Conflict(chart);
        if (!leapCheck.ok) return leapCheck;
        return { ok: true, chart, birthInput, digest: chartDigest(chart) };
    }

    return { ok: false, reasonCode: 'INVALID_CHART_INPUT' };
}

function isValidCivilDate({ year, month, day }) {
    if (!Number.isSafeInteger(year) || !Number.isSafeInteger(month) || !Number.isSafeInteger(day)) {
        return false;
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) {
        return false;
    }
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return (
        utcDate.getUTCFullYear() === year
        && utcDate.getUTCMonth() === month - 1
        && utcDate.getUTCDate() === day
    );
}

function validateTemporalInput(rawTemporalInput, { maxNominalAge = 120 } = {}) {
    if (rawTemporalInput === null || rawTemporalInput === undefined || typeof rawTemporalInput !== 'object') {
        return { ok: false, reasonCode: 'INVALID_TEMPORAL_INPUT' };
    }
    const scan = scanForUnsafeOrSpoofKeys(rawTemporalInput, 6);
    if (!scan.ok) return scan;

    const snap = snapshotData(rawTemporalInput, SMALL_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_TEMPORAL_INPUT' };
    }
    for (const key of Object.keys(snap.value)) {
        if (!ALLOWED_TEMPORAL_INPUT_KEYS.has(key)) {
            return { ok: false, reasonCode: 'UNKNOWN_TEMPORAL_INPUT_KEY' };
        }
    }
    let parsedViewDate = null;
    if (typeof snap.value.viewDate === 'string') {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(snap.value.viewDate);
        if (!m) {
            return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
        }
        parsedViewDate = {
            year: Number(m[1]),
            month: Number(m[2]),
            day: Number(m[3]),
        };
    } else if (
        isPlainRecord(snap.value.viewDate)
        && Number.isSafeInteger(snap.value.viewDate.day)
        && Number.isSafeInteger(snap.value.viewDate.month)
        && Number.isSafeInteger(snap.value.viewDate.year)
        && Object.keys(snap.value.viewDate).length === 3
    ) {
        parsedViewDate = {
            day: snap.value.viewDate.day,
            month: snap.value.viewDate.month,
            year: snap.value.viewDate.year,
        };
    } else {
        return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
    }
    if (!isValidCivilDate(parsedViewDate)) {
        return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
    }
    const viewConv = convertB3(parsedViewDate);
    if (!viewConv.ok) {
        return {
            ok: false,
            reasonCode: viewConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE' ? 'DATE_OUT_OF_SUPPORTED_RANGE' : 'INVALID_VIEW_DATE',
        };
    }
    if (isB3LunarYearUncertain(parsedViewDate)) {
        return {
            ok: false,
            status: 'UNRESOLVED',
            reasonCode: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        };
    }
    if (viewConv.calendar?.certainty !== 'COMPUTED') {
        return {
            ok: false,
            status: 'UNRESOLVED',
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        };
    }
    if (
        snap.value.nominalAge !== undefined
        && (!Number.isSafeInteger(snap.value.nominalAge) || snap.value.nominalAge < 1 || snap.value.nominalAge > maxNominalAge)
    ) {
        return { ok: false, reasonCode: 'INVALID_NOMINAL_AGE' };
    }
    return {
        ok: true,
        value: {
            viewDate: parsedViewDate,
            viewDateIso: `${String(parsedViewDate.year).padStart(4, '0')}-${String(parsedViewDate.month).padStart(2, '0')}-${String(parsedViewDate.day).padStart(2, '0')}`,
            nominalAge: snap.value.nominalAge,
        },
    };
}

function validateOptions(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, value: {} };
    }
    const scan = scanForUnsafeOrSpoofKeys(rawOptions, 4);
    if (!scan.ok) return scan;

    const snap = snapshotData(rawOptions, SMALL_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    for (const key of Object.keys(snap.value)) {
        if (!ALLOWED_OPTION_KEYS.has(key)) {
            return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY' };
        }
    }
    if (
        snap.value.phiTinhMode !== undefined
        && !Object.values(PHI_TINH_MODES).includes(snap.value.phiTinhMode)
    ) {
        return { ok: false, reasonCode: 'INVALID_PHI_TINH_MODE' };
    }
    return { ok: true, value: snap.value };
}

function resolveStemTuHoaCarrier(profileId, stemName, slot) {
    const profile = EXTENDED_TU_HOA_PROFILES[profileId];
    if (!profile || !profile.rows || !Array.isArray(profile.rows[stemName])) {
        return { ok: false, reasonCode: 'PROFILE_ROW_MISSING', starId: null };
    }
    const slotIdx = TU_HOA_SLOTS.indexOf(slot);
    const carrier = profile.rows[stemName][slotIdx];
    if (!carrier || carrier === 'UNRESOLVED_OR_GATED') {
        return { ok: false, reasonCode: 'UNRESOLVED_OR_GATED', starId: null };
    }
    return { ok: true, reasonCode: null, starId: carrier };
}

function buildStarLocationIndex(chart) {
    const byStarId = new Map();
    const palaceByBranch = new Map();
    for (const palace of chart.palaces) {
        palaceByBranch.set(palace.branchId, palace);
        for (const star of palace.stars) {
            if (!star || typeof star.starId !== 'string') continue;
            if (star.category === 'tu_hoa' || star.category === 'marker') continue;
            if (!byStarId.has(star.starId)) {
                byStarId.set(star.starId, {
                    starId: star.starId,
                    branchId: palace.branchId,
                    branchName: DIA_CHI[palace.branchId],
                    functionId: palace.functionId,
                });
            }
        }
    }
    return { byStarId, palaceByBranch };
}

function computePlateFourTransformations(plateName, stemName, profileId, starLocationByStarId) {
    const slots = {};
    let unresolvedSlotCount = 0;

    for (const slot of TU_HOA_SLOTS) {
        const carrierRes = resolveStemTuHoaCarrier(profileId, stemName, slot);
        if (!carrierRes.ok) {
            unresolvedSlotCount += 1;
            slots[slot] = {
                plate: plateName,
                stemName,
                slot,
                hoaType: HOA_SLOT_TO_SHORT[slot],
                status: 'UNRESOLVED_OR_GATED',
                reasonCode: carrierRes.reasonCode,
                starId: null,
                targetBranchId: null,
                targetBranchName: null,
                targetFunctionId: null,
            };
            continue;
        }
        const loc = starLocationByStarId.get(carrierRes.starId) ?? null;
        if (!loc) {
            unresolvedSlotCount += 1;
            slots[slot] = {
                plate: plateName,
                stemName,
                slot,
                hoaType: HOA_SLOT_TO_SHORT[slot],
                status: 'CARRIER_NOT_FOUND_ON_CHART',
                reasonCode: 'CARRIER_NOT_FOUND_ON_CHART',
                starId: carrierRes.starId,
                targetBranchId: null,
                targetBranchName: null,
                targetFunctionId: null,
            };
            continue;
        }
        slots[slot] = {
            plate: plateName,
            stemName,
            slot,
            hoaType: HOA_SLOT_TO_SHORT[slot],
            status: 'RESOLVED',
            reasonCode: null,
            starId: loc.starId,
            targetBranchId: loc.branchId,
            targetBranchName: loc.branchName,
            targetFunctionId: loc.functionId,
        };
    }

    return { plate: plateName, stemName, unresolvedSlotCount, slots };
}

function computeSongKyOverlaps(natalPlate, daiVanPlate, luuNienPlate, anchors, palaceByBranch) {
    const overlaps = [];
    const nKy = natalPlate.slots.hoa_ky;
    const dvKy = daiVanPlate.slots.hoa_ky;
    const lnKy = luuNienPlate.slots.hoa_ky;

    const branchInfo = (branchId) => ({
        branchId,
        branchName: DIA_CHI[branchId],
        natalFunctionId: palaceByBranch.get(branchId)?.functionId ?? null,
    });

    // 1. Same-palace Hóa Kỵ overlaps (`TRUNG_DIEP_HOA_KY`)
    const pairs = [
        ['NATAL', nKy, 'DAI_VAN', dvKy],
        ['NATAL', nKy, 'LUU_NIEN', lnKy],
        ['DAI_VAN', dvKy, 'LUU_NIEN', lnKy],
    ];
    for (const [pA, eA, pB, eB] of pairs) {
        if (eA.status === 'RESOLVED' && eB.status === 'RESOLVED' && eA.targetBranchId === eB.targetBranchId) {
            overlaps.push({
                overlapType: 'TRUNG_DIEP_HOA_KY',
                periodKey: `${pA}+${pB}`,
                plates: [pA, pB],
                ...branchInfo(eA.targetBranchId),
                stars: [eA.starId, eB.starId],
                carrierRelation:
                    eA.starId === eB.starId ? 'DUPLICATE_CARRIER_SAME_STAR' : 'DISTINCT_CARRIERS_CO_LOCATED',
                edgeOrientation: 'SAME_PALACE',
                relation: 'SAME_PALACE_CO_LANDING',
                sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
                gatingContracts: ['D-3', 'D-7'],
            });
        }
    }

    if (
        nKy.status === 'RESOLVED'
        && dvKy.status === 'RESOLVED'
        && lnKy.status === 'RESOLVED'
        && nKy.targetBranchId === dvKy.targetBranchId
        && dvKy.targetBranchId === lnKy.targetBranchId
    ) {
        const distinctKyCarriers = new Set([nKy.starId, dvKy.starId, lnKy.starId]);
        overlaps.push({
            overlapType: 'TRUNG_DIEP_HOA_KY',
            periodKey: 'NATAL+DAI_VAN+LUU_NIEN',
            plates: ['NATAL', 'DAI_VAN', 'LUU_NIEN'],
            ...branchInfo(nKy.targetBranchId),
            stars: [nKy.starId, dvKy.starId, lnKy.starId],
            carrierRelation:
                distinctKyCarriers.size === 1 ? 'DUPLICATE_CARRIER_SAME_STAR' : 'DISTINCT_CARRIERS_CO_LOCATED',
            edgeOrientation: 'SAME_PALACE',
            relation: 'TRIPLE_PLATE_CO_LANDING',
            sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
            gatingContracts: ['D-3', 'D-7'],
        });
    }

    // 2. Opposite `1-7` clashes against Natal Hóa Kỵ / Natal Mệnh (`XUNG_BAN_MENH`)
    const checkClash = (sourcePlate, edge, targetBranchId, overlapType, targetLabel) => {
        if (edge.status !== 'RESOLVED' || targetBranchId === null) return;
        if (opposite17(edge.targetBranchId) === targetBranchId) {
            overlaps.push({
                overlapType,
                periodKey: `${sourcePlate}->${targetLabel}`,
                plates: [sourcePlate],
                sourceBranchId: edge.targetBranchId,
                sourceBranchName: edge.targetBranchName,
                sourceFunctionId: edge.targetFunctionId,
                clashedTargetLabel: targetLabel,
                ...branchInfo(targetBranchId),
                stars: [edge.starId],
                carrierRelation: 'SINGLE_PLATE_OPPOSITE_CLASH',
                edgeOrientation: 'OPPOSITE_1_7_AXIS',
                relation: 'OPPOSITE_1_7_CLASH',
                sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
                gatingContracts: ['D-3', 'D-7'],
            });
        }
    };

    checkClash('DAI_VAN', dvKy, nKy.targetBranchId, 'XUNG_BAN_MENH', 'NATAL_HOA_KY_PALACE');
    checkClash('LUU_NIEN', lnKy, nKy.targetBranchId, 'XUNG_BAN_MENH', 'NATAL_HOA_KY_PALACE');
    checkClash('DAI_VAN', dvKy, anchors.natalMenhBranchId, 'XUNG_BAN_MENH', 'NATAL_MENH_PALACE');
    checkClash('LUU_NIEN', lnKy, anchors.natalMenhBranchId, 'XUNG_BAN_MENH', 'NATAL_MENH_PALACE');

    // 3. Opposite `1-7` clashes against Đại Vận Hóa Kỵ / Đại Vận Mệnh (`XUNG_DAI_VAN`)
    checkClash('LUU_NIEN', lnKy, dvKy.targetBranchId, 'XUNG_DAI_VAN', 'DAI_VAN_HOA_KY_PALACE');
    checkClash('LUU_NIEN', lnKy, anchors.daiVanBranchId, 'XUNG_DAI_VAN', 'DAI_VAN_PALACE');
    checkClash('NATAL', nKy, anchors.daiVanBranchId, 'XUNG_DAI_VAN', 'DAI_VAN_PALACE');

    return overlaps;
}

function computeSongLocOverlaps(natalPlate, daiVanPlate, luuNienPlate, palaceByBranch) {
    const overlaps = [];
    const nLoc = natalPlate.slots.hoa_loc;
    const dvLoc = daiVanPlate.slots.hoa_loc;
    const lnLoc = luuNienPlate.slots.hoa_loc;

    const branchInfo = (branchId) => ({
        branchId,
        branchName: DIA_CHI[branchId],
        natalFunctionId: palaceByBranch.get(branchId)?.functionId ?? null,
    });

    const pairs = [
        ['NATAL', nLoc, 'DAI_VAN', dvLoc],
        ['NATAL', nLoc, 'LUU_NIEN', lnLoc],
        ['DAI_VAN', dvLoc, 'LUU_NIEN', lnLoc],
    ];

    for (const [pA, eA, pB, eB] of pairs) {
        if (eA.status !== 'RESOLVED' || eB.status !== 'RESOLVED') continue;
        if (eA.targetBranchId === eB.targetBranchId) {
            overlaps.push({
                overlapType: 'TRUNG_DIEP_HOA_LOC',
                periodKey: `${pA}+${pB}`,
                plates: [pA, pB],
                ...branchInfo(eA.targetBranchId),
                stars: [eA.starId, eB.starId],
                carrierRelation:
                    eA.starId === eB.starId ? 'DUPLICATE_CARRIER_SAME_STAR' : 'DISTINCT_CARRIERS_CO_LOCATED',
                edgeOrientation: 'SAME_PALACE',
                relation: 'SAME_PALACE_CONVERGENCE',
                classicalStaticSongLocConflated: false,
                sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
                gatingContracts: ['D-3', 'D-7'],
            });
        } else if (opposite17(eA.targetBranchId) === eB.targetBranchId) {
            overlaps.push({
                overlapType: 'DOI_CUNG_SONG_LOC',
                periodKey: `${pA}+${pB}`,
                plates: [pA, pB],
                branchAId: eA.targetBranchId,
                branchAName: eA.targetBranchName,
                branchBId: eB.targetBranchId,
                branchBName: eB.targetBranchName,
                stars: [eA.starId, eB.starId],
                carrierRelation: 'DISTINCT_CARRIERS_OPPOSITE_1_7',
                edgeOrientation: 'OPPOSITE_1_7_AXIS',
                relation: 'OPPOSITE_1_7_CONVERGENCE',
                classicalStaticSongLocConflated: false,
                sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
                gatingContracts: ['D-3', 'D-7'],
            });
        }
    }

    if (
        nLoc.status === 'RESOLVED'
        && dvLoc.status === 'RESOLVED'
        && lnLoc.status === 'RESOLVED'
        && nLoc.targetBranchId === dvLoc.targetBranchId
        && dvLoc.targetBranchId === lnLoc.targetBranchId
    ) {
        const distinctLocCarriers = new Set([nLoc.starId, dvLoc.starId, lnLoc.starId]);
        overlaps.push({
            overlapType: 'TRUNG_DIEP_HOA_LOC',
            periodKey: 'NATAL+DAI_VAN+LUU_NIEN',
            plates: ['NATAL', 'DAI_VAN', 'LUU_NIEN'],
            ...branchInfo(nLoc.targetBranchId),
            stars: [nLoc.starId, dvLoc.starId, lnLoc.starId],
            carrierRelation:
                distinctLocCarriers.size === 1 ? 'DUPLICATE_CARRIER_SAME_STAR' : 'DISTINCT_CARRIERS_CO_LOCATED',
            edgeOrientation: 'SAME_PALACE',
            relation: 'TRIPLE_PLATE_CONVERGENCE',
            classicalStaticSongLocConflated: false,
            sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
            gatingContracts: ['D-3', 'D-7'],
        });
    }

    return overlaps;
}

function computeTuHoaTriggerChains(phiHoaGraph, daiVanPlate, luuNienPlate, anchors) {
    // Collect Natal Tự Hóa events indexed by source palace branchId.
    const natalTuHoaByBranch = new Map();
    if (phiHoaGraph?.ok && Array.isArray(phiHoaGraph.edges)) {
        for (const edge of phiHoaGraph.edges) {
            if (edge.edgeStatus !== 'RESOLVED') continue;
            if (edge.tuHoaAxis === 'LY_TAM' || edge.tuHoaAxis === 'HUONG_TAM') {
                const list = natalTuHoaByBranch.get(edge.sourceBranchId) ?? [];
                list.push({
                    tuHoaAxis: edge.tuHoaAxis,
                    hoaSlot: edge.hoaSlot,
                    hoaType: edge.hoaType,
                    starId: edge.starId,
                    sourceStem: edge.sourceStem,
                    targetBranchId: edge.targetBranchId,
                });
                natalTuHoaByBranch.set(edge.sourceBranchId, list);
            }
        }
    }

    const chains = [];
    const temporalPlates = [
        { plateName: 'DAI_VAN', plate: daiVanPlate, originBranchId: anchors.daiVanBranchId },
        { plateName: 'LUU_NIEN', plate: luuNienPlate, originBranchId: anchors.luuNienBranchId },
    ];

    for (const { plateName, plate, originBranchId } of temporalPlates) {
        for (const slot of TU_HOA_SLOTS) {
            const edge = plate.slots[slot];
            if (edge.status !== 'RESOLVED' || edge.targetBranchId === null) continue;
            const natalEvents = natalTuHoaByBranch.get(edge.targetBranchId);
            if (!natalEvents || natalEvents.length === 0) continue;

            const triggerSelfEdge = edge.targetBranchId === originBranchId;
            const triggerOppositeEdge = opposite17(originBranchId) === edge.targetBranchId;
            const triggerEdgeOrientation = triggerSelfEdge
                ? 'SELF_LY_TAM_FROM_PERIOD_ANCHOR'
                : triggerOppositeEdge
                  ? 'OPPOSITE_1_7_HUONG_TAM_FROM_PERIOD_ANCHOR'
                  : 'CROSS_PALACE_FROM_PERIOD_ANCHOR';

            chains.push({
                triggerPlate: plateName,
                triggerOriginBranchId: originBranchId,
                triggerStem: plate.stemName,
                triggerHoaSlot: slot,
                triggerHoaType: edge.hoaType,
                triggerCarrierStarId: edge.starId,
                targetBranchId: edge.targetBranchId,
                targetBranchName: edge.targetBranchName,
                targetFunctionId: edge.targetFunctionId,
                triggerSelfEdge,
                triggerOppositeEdge,
                triggerEdgeOrientation,
                natalTuHoaOrientations: uniqueSorted(natalEvents.map((ev) => ev.tuHoaAxis)),
                chainType: `${edge.hoaType}_TRIGGERS_NATAL_TU_HOA`,
                natalTuHoaEvents: natalEvents,
            });
        }
    }

    return {
        natalTuHoaPalaceCount: natalTuHoaByBranch.size,
        chains,
    };
}

function summarizeUnresolvedPlateOutcomes(natalPlate, daiVanPlate, luuNienPlate) {
    const unresolvedSlots = [];
    for (const [plateKey, plateObj] of [
        ['natal', natalPlate],
        ['daiVan', daiVanPlate],
        ['luuNien', luuNienPlate],
    ]) {
        for (const slot of TU_HOA_SLOTS) {
            const cell = plateObj.slots[slot];
            if (cell.status !== 'RESOLVED') {
                unresolvedSlots.push({
                    plateKey,
                    plate: cell.plate,
                    stemName: cell.stemName,
                    slot,
                    status: cell.status,
                    reasonCode: cell.reasonCode,
                });
            }
        }
    }
    return {
        hasUnresolvedSlots: unresolvedSlots.length > 0,
        totalUnresolvedSlots: unresolvedSlots.length,
        unresolvedByPlate: {
            natal: natalPlate.unresolvedSlotCount,
            daiVan: daiVanPlate.unresolvedSlotCount,
            luuNien: luuNienPlate.unresolvedSlotCount,
        },
        unresolvedSlots,
    };
}

function summarizeDistinctPeriods(stemsAndAnchors) {
    const repeatedPeriodStems = [];
    if (stemsAndAnchors.natalStemName === stemsAndAnchors.daiVanStemName) {
        repeatedPeriodStems.push('NATAL+DAI_VAN');
    }
    if (stemsAndAnchors.natalStemName === stemsAndAnchors.luuNienStemName) {
        repeatedPeriodStems.push('NATAL+LUU_NIEN');
    }
    if (stemsAndAnchors.daiVanStemName === stemsAndAnchors.luuNienStemName) {
        repeatedPeriodStems.push('DAI_VAN+LUU_NIEN');
    }
    const distinctStems = new Set([
        stemsAndAnchors.natalStemName,
        stemsAndAnchors.daiVanStemName,
        stemsAndAnchors.luuNienStemName,
    ]);
    return {
        natalStemName: stemsAndAnchors.natalStemName,
        daiVanStemName: stemsAndAnchors.daiVanStemName,
        luuNienStemName: stemsAndAnchors.luuNienStemName,
        distinctPeriodStemCount: distinctStems.size,
        repeatedPeriodStems,
    };
}

function computeLocTuyKyTauOverlaps(natalPlate, daiVanPlate, luuNienPlate) {
    const overlaps = [];
    const plates = [
        ['NATAL', natalPlate],
        ['DAI_VAN', daiVanPlate],
        ['LUU_NIEN', luuNienPlate],
    ];
    for (const [pLoc, locPlate] of plates) {
        const locEdge = locPlate.slots.hoa_loc;
        if (locEdge.status !== 'RESOLVED' || locEdge.targetBranchId === null) continue;
        for (const [pKy, kyPlate] of plates) {
            const kyEdge = kyPlate.slots.hoa_ky;
            if (kyEdge.status !== 'RESOLVED' || kyEdge.targetBranchId === null) continue;
            if (locEdge.targetBranchId === kyEdge.targetBranchId) {
                overlaps.push({
                    overlapType: 'SAME_PALACE_HOA_LOC_PLUS_KY',
                    detectorId: 'LOC_TUY_KY_TAU',
                    periodKey: `${pLoc}+${pKy}`,
                    locPlate: pLoc,
                    kyPlate: pKy,
                    plates: pLoc === pKy ? [pLoc] : [pLoc, pKy],
                    locStem: locPlate.stemName,
                    kyStem: kyPlate.stemName,
                    locStarId: locEdge.starId,
                    kyStarId: kyEdge.starId,
                    branchId: locEdge.targetBranchId,
                    branchName: locEdge.targetBranchName,
                    natalFunctionId: locEdge.targetFunctionId,
                    isSamePlate: pLoc === pKy,
                    edgeOrientation: 'SAME_PALACE',
                    sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
                    gatingContracts: ['D-3', 'D-7'],
                    netting: false,
                    winner: null,
                });
            }
        }
    }
    return overlaps;
}

function computeLocChuyenKyChains(phiHoaGraph, natalPlate, daiVanPlate, luuNienPlate, anchors) {
    const kyEdgeBySourceBranch = new Map();
    if (phiHoaGraph?.ok && Array.isArray(phiHoaGraph.edges)) {
        for (const edge of phiHoaGraph.edges) {
            if (edge.edgeStatus === 'RESOLVED' && edge.hoaSlot === 'hoa_ky') {
                kyEdgeBySourceBranch.set(edge.sourceBranchId, edge);
            }
        }
    }

    const chains = [];
    const periodPlates = [
        ['NATAL', natalPlate, anchors.natalMenhBranchId],
        ['DAI_VAN', daiVanPlate, anchors.daiVanBranchId],
        ['LUU_NIEN', luuNienPlate, anchors.luuNienBranchId],
    ];
    for (const [plateName, plateObj, originBranchId] of periodPlates) {
        const locEdge = plateObj.slots.hoa_loc;
        if (locEdge.status !== 'RESOLVED' || locEdge.targetBranchId === null) continue;
        const viaBranchId = locEdge.targetBranchId;
        const viaKyEdge = kyEdgeBySourceBranch.get(viaBranchId);
        if (!viaKyEdge || viaKyEdge.targetBranchId === null) continue;
        chains.push({
            chainType: 'LOC_THEN_KY_CHAIN',
            detectorId: 'LOC_CHUYEN_KY',
            sourcePlate: plateName,
            fromBranchId: originBranchId,
            fromBranchName: DIA_CHI[originBranchId],
            fromStem: plateObj.stemName,
            locStarId: locEdge.starId,
            viaBranchId,
            viaBranchName: locEdge.targetBranchName,
            viaFunctionId: locEdge.targetFunctionId,
            viaStem: viaKyEdge.sourceStem,
            kyStarId: viaKyEdge.starId,
            toBranchId: viaKyEdge.targetBranchId,
            toBranchName: DIA_CHI[viaKyEdge.targetBranchId],
            toFunctionId: viaKyEdge.targetFunction,
            closesBackToOrigin: viaKyEdge.targetBranchId === originBranchId,
            returnsToViaPalace: viaKyEdge.targetBranchId === viaBranchId,
            sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
            gatingContracts: ['D-3', 'D-7'],
            netting: false,
            winner: null,
        });
    }
    return chains;
}

function evaluateForSchool(schoolId, chart, starIndex, stemsAndAnchors, modeOverride) {
    const cfg = SCHOOL_PROFILE_CONFIG[schoolId];
    const mode = modeOverride ?? cfg.graphMode;
    const graphOptions = {
        mode,
        tuHoaProfileId: cfg.tuHoaProfileId,
        ...(cfg.useCustomRows ? { customProfileRows: EXTENDED_TU_HOA_PROFILES[cfg.profileId].rows } : {}),
    };

    const phiHoaGraph = buildPhiHoaGraph(chart, graphOptions);
    const natalPlate = computePlateFourTransformations(
        'NATAL',
        stemsAndAnchors.natalStemName,
        cfg.profileId,
        starIndex.byStarId,
    );
    const daiVanPlate = computePlateFourTransformations(
        'DAI_VAN',
        stemsAndAnchors.daiVanStemName,
        cfg.profileId,
        starIndex.byStarId,
    );
    const luuNienPlate = computePlateFourTransformations(
        'LUU_NIEN',
        stemsAndAnchors.luuNienStemName,
        cfg.profileId,
        starIndex.byStarId,
    );

    const songKyOverlaps = computeSongKyOverlaps(
        natalPlate,
        daiVanPlate,
        luuNienPlate,
        stemsAndAnchors,
        starIndex.palaceByBranch,
    );
    const songLocOverlaps = computeSongLocOverlaps(
        natalPlate,
        daiVanPlate,
        luuNienPlate,
        starIndex.palaceByBranch,
    );
    const tuHoaRes = computeTuHoaTriggerChains(phiHoaGraph, daiVanPlate, luuNienPlate, stemsAndAnchors);
    const locTuyKyTauOverlaps = computeLocTuyKyTauOverlaps(natalPlate, daiVanPlate, luuNienPlate);
    const locChuyenKyChains = computeLocChuyenKyChains(
        phiHoaGraph,
        natalPlate,
        daiVanPlate,
        luuNienPlate,
        stemsAndAnchors,
    );
    const unresolvedOutcomeSummary = summarizeUnresolvedPlateOutcomes(natalPlate, daiVanPlate, luuNienPlate);
    const distinctPeriodSummary = summarizeDistinctPeriods(stemsAndAnchors);

    return {
        schoolId,
        profileId: cfg.profileId,
        graphMode: mode,
        phiHoaGraphOk: Boolean(phiHoaGraph?.ok),
        natalTuHoaPalaceCount: tuHoaRes.natalTuHoaPalaceCount,
        distinctPeriodSummary,
        unresolvedOutcomeSummary,
        plates: {
            natal: natalPlate,
            daiVan: daiVanPlate,
            luuNien: luuNienPlate,
        },
        songKyOverlaps,
        songLocOverlaps,
        tuHoaTriggerChains: tuHoaRes.chains,
        locTuyKyTauOverlaps,
        locChuyenKyChains,
    };
}

function evaluateMultiPlateCore(
    rawChart,
    rawTemporalInput,
    rawOptions = {},
    ctxHandle = undefined,
    { allowExplicitAgeOverride = false } = {},
) {
    const optRes = validateOptions(rawOptions);
    if (!optRes.ok) {
        return buildBlockedResult(optRes.reasonCode, {
            ...(optRes.spoofKeys?.length ? { rejectedSpoofKeys: optRes.spoofKeys } : {}),
        });
    }

    const chartRes = extractBirthInputAndChart(rawChart, ctxHandle);
    if (!chartRes.ok) {
        return buildBlockedResult(chartRes.reasonCode, {
            ...(chartRes.status ? { status: chartRes.status } : {}),
            ...(chartRes.spoofKeys?.length ? { rejectedSpoofKeys: chartRes.spoofKeys } : {}),
        });
    }

    const tempRes = validateTemporalInput(rawTemporalInput, {
        maxNominalAge: allowExplicitAgeOverride ? 125 : 120,
    });
    if (!tempRes.ok) {
        return buildBlockedResult(tempRes.reasonCode, {
            ...(tempRes.status ? { status: tempRes.status } : {}),
            ...(tempRes.spoofKeys?.length ? { rejectedSpoofKeys: tempRes.spoofKeys } : {}),
        });
    }

    const { chart, birthInput, digest } = chartRes;
    const { viewDate, nominalAge: explicitNominalAge } = tempRes.value;
    const { phiTinhMode } = optRes.value;

    // 1. Resolve Natal 12-palace Ngũ Hổ Độn stems.
    const palaceStemsRes = resolvePalaceStems(chart.lunar?.canIndex, chart);
    if (!palaceStemsRes.ok) {
        return buildBlockedResult(palaceStemsRes.reasonCode ?? 'PALACE_STEMS_RESOLUTION_FAILED');
    }

    const evalCtx =
        ctxHandle
        ?? createTemporalEvalContext({
            input: birthInput,
            chart,
            digest,
            viewDate,
        });

    // 2. Resolve Lưu Niên overlay for `viewDate` (also provides canonical `nominalAge`).
    const luuNienRes = evaluateTieuVanAndLuuTinhOverlayWithContext(birthInput, viewDate, undefined, evalCtx);
    if (!luuNienRes.ok) {
        return buildBlockedResult(luuNienRes.reasonCode ?? 'LUU_NIEN_OVERLAY_FAILED');
    }

    // An overlay can be ok while the viewing lunar year remains unresolved.
    // Never derive settled plate relationships from incomplete annual facts.
    if (luuNienRes.status !== 'EVALUATED_INERT_WITHHELD' || luuNienRes.ln1Status !== 'SUPPORTED') {
        return buildBlockedResult(luuNienRes.reasonCode ?? 'LUU_NIEN_OVERLAY_UNRESOLVED');
    }
    if (!Number.isSafeInteger(luuNienRes.viewingLunarYear) ||
        typeof luuNienRes.viewingCanName !== 'string' || !luuNienRes.viewingCanName ||
        !Number.isInteger(luuNienRes.ln1BranchId) || luuNienRes.ln1BranchId < 1 || luuNienRes.ln1BranchId > 12 ||
        typeof luuNienRes.ln1BranchName !== 'string' || !luuNienRes.ln1BranchName ||
        typeof luuNienRes.ln1NatalFunctionId !== 'string' || !luuNienRes.ln1NatalFunctionId) {
        return buildBlockedResult('LUU_NIEN_OVERLAY_INCOMPLETE');
    }
    const viewUtcMs = Date.UTC(viewDate.year, viewDate.month - 1, viewDate.day);
    const birthUtcMs = Date.UTC(birthInput.year, birthInput.month - 1, birthInput.day);
    if (viewUtcMs < birthUtcMs) {
        return buildBlockedResult('VIEW_DATE_BEFORE_BIRTH');
    }

    const derivedNominalAge = luuNienRes.nominalAge;
    const effectiveNominalAge = allowExplicitAgeOverride && explicitNominalAge !== undefined
        ? explicitNominalAge
        : derivedNominalAge;

    if (!allowExplicitAgeOverride) {
        if (!Number.isSafeInteger(derivedNominalAge) || derivedNominalAge < 1 || derivedNominalAge > 120) {
            return buildBlockedResult('INVALID_NOMINAL_AGE');
        }
        if (explicitNominalAge !== undefined && explicitNominalAge !== derivedNominalAge) {
            return buildBlockedResult('NOMINAL_AGE_VIEW_DATE_MISMATCH');
        }
    } else if (!Number.isSafeInteger(effectiveNominalAge) || effectiveNominalAge < 1 || effectiveNominalAge > 125) {
        return buildBlockedResult('INVALID_NOMINAL_AGE');
    }

    // 3. Resolve Đại Vận profile for `effectiveNominalAge` reusing the same call-scoped temporal context.
    const daiVanRes = evaluateDaiVanAndTrangSinhProfileWithContext(
        birthInput,
        effectiveNominalAge <= 120 ? { nominalAge: effectiveNominalAge } : undefined,
        evalCtx,
    );
    if (!daiVanRes.ok) {
        return buildBlockedResult(daiVanRes.reasonCode ?? 'DAI_VAN_PROFILE_FAILED');
    }

    const dvAtAge = effectiveNominalAge <= 120
        ? daiVanRes.requestedAgeComparison
        : daiVanRes.periods.find((p) => effectiveNominalAge >= p.startAge && effectiveNominalAge <= p.endAge) ?? null;
    if (!dvAtAge || dvAtAge.dv4Status !== 'branch_placed' || !dvAtAge.dv4DecadeStem) {
        return buildBlockedResult(dvAtAge?.dv4Reason ?? 'DAI_VAN_BEFORE_FIRST_PERIOD_OR_UNPLACED', {
            nominalAge: effectiveNominalAge,
        });
    }

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const stemsAndAnchors = {
        natalStemIndex: chart.lunar.canIndex,
        natalStemName: THIEN_CAN[chart.lunar.canIndex],
        natalMenhBranchId: menhPalace.branchId,
        natalMenhBranchName: DIA_CHI[menhPalace.branchId],
        daiVanBranchId: dvAtAge.dv4BranchId,
        daiVanBranchName: dvAtAge.dv4BranchName,
        daiVanNatalFunctionId: dvAtAge.dv4NatalFunctionId,
        daiVanStemName: dvAtAge.dv4DecadeStem,
        luuNienLunarYear: luuNienRes.viewingLunarYear,
        luuNienStemName: luuNienRes.viewingCanName,
        luuNienBranchId: luuNienRes.ln1BranchId,
        luuNienBranchName: luuNienRes.ln1BranchName,
        luuNienNatalFunctionId: luuNienRes.ln1NatalFunctionId,
        nominalAge: effectiveNominalAge,
        viewDate,
    };

    const starIndex = buildStarLocationIndex(chart);
    const bySchool = {};
    for (const schoolId of MULTI_PLATE_SCHOOL_IDS) {
        bySchool[schoolId] = evaluateForSchool(schoolId, chart, starIndex, stemsAndAnchors, phiTinhMode);
    }

    // Compute cross-school agreement summary without selecting any winner.
    // Explicitly disclose DV1 vs DV4 branch divergence and extended 6-slot cross-school Tu Hoa disputes
    // (including Tan:hoa_quyen, Quy:hoa_khoa, Canh:hoa_ky not spanned by the 4 representative school profiles).
    const dv1VsDv4AgreeOnBranch =
        Boolean(dvAtAge.dv1BranchId !== null && dvAtAge.dv1BranchId !== undefined && dvAtAge.dv4BranchId !== null)
        && dvAtAge.dv1BranchId === dvAtAge.dv4BranchId;
    const dv1VsDv4Diverges = !dv1VsDv4AgreeOnBranch;
    const dv1VsDv4Disclosure = {
        posture: 'DV-5_PARALLEL_NAMED_CANDIDATES',
        activePlateAnchorConvention: 'DV4_IZTRO_MODERN_CANDIDATE',
        dv1Status: dvAtAge.dv1Status ?? null,
        dv1Reason: dvAtAge.dv1Reason ?? null,
        dv1BranchId: dvAtAge.dv1BranchId ?? null,
        dv1BranchName: dvAtAge.dv1BranchName ?? null,
        dv1NatalFunctionId: dvAtAge.dv1NatalFunctionId ?? null,
        dv1DecadeStem: null,
        dv4BranchId: dvAtAge.dv4BranchId,
        dv4BranchName: dvAtAge.dv4BranchName,
        dv4NatalFunctionId: dvAtAge.dv4NatalFunctionId,
        dv4DecadeStem: dvAtAge.dv4DecadeStem,
        dv1VsDv4AgreeOnBranch,
        dv1VsDv4Diverges,
        resolution: 'UNRESOLVED',
        winner: null,
    };
    const extendedDisputedSlotsDisclosure = buildExtendedDisputedSlotsDisclosure(
        stemsAndAnchors,
        palaceStemsRes.palaces,
    );
    const birthE4b = classifyTetVsLapXuanWindow(
        { year: birthInput.year, month: birthInput.month, day: birthInput.day },
        chart.lunar?.lunarYear,
    );
    const viewE4b = classifyTetVsLapXuanWindow(
        viewDate,
        stemsAndAnchors.luuNienLunarYear,
    );
    const e4bTetVsLapXuanDisclosure = {
        convention: 'TET_LUNAR_NEW_YEAR_VS_LAP_XUAN',
        birth: birthE4b,
        view: viewE4b,
        divergesOrUncertain: Boolean(birthE4b.divergesOrUncertain || viewE4b.divergesOrUncertain),
        resolution: 'UNRESOLVED',
        winner: null,
    };

    const serialize = (val) => JSON.stringify(val);
    const kySignatures = new Set(MULTI_PLATE_SCHOOL_IDS.map((s) => serialize(bySchool[s].songKyOverlaps)));
    const locSignatures = new Set(MULTI_PLATE_SCHOOL_IDS.map((s) => serialize(bySchool[s].songLocOverlaps)));
    const chainSignatures = new Set(MULTI_PLATE_SCHOOL_IDS.map((s) => serialize(bySchool[s].tuHoaTriggerChains)));
    const locTuyKyTauSignatures = new Set(MULTI_PLATE_SCHOOL_IDS.map((s) => serialize(bySchool[s].locTuyKyTauOverlaps)));
    const locChuyenKySignatures = new Set(MULTI_PLATE_SCHOOL_IDS.map((s) => serialize(bySchool[s].locChuyenKyChains)));

    const representativeSchoolsAgreement = {
        songKy: kySignatures.size === 1,
        songLoc: locSignatures.size === 1,
        tuHoaTriggerChains: chainSignatures.size === 1,
        locTuyKyTau: locTuyKyTauSignatures.size === 1,
        locChuyenKy: locChuyenKySignatures.size === 1,
    };

    const baseline = bySchool.NAM_PHAI;

    return deepFreeze({
        ok: true,
        status: 'EVALUATED_INERT_WITHHELD',
        reasonCode: null,
        ...MULTI_PLATE_GOVERNANCE_LOCKS,
        plates: {
            natal: {
                stemName: stemsAndAnchors.natalStemName,
                menhBranchId: stemsAndAnchors.natalMenhBranchId,
                menhBranchName: stemsAndAnchors.natalMenhBranchName,
                palaceStems: palaceStemsRes.palaces,
            },
            daiVan: {
                nominalAge: effectiveNominalAge,
                ...(allowExplicitAgeOverride
                    ? { ageOrigin: explicitNominalAge !== undefined ? 'EXPLICIT_OVERRIDE' : 'VIEW_DATE_DERIVED' }
                    : {}),
                branchId: stemsAndAnchors.daiVanBranchId,
                branchName: stemsAndAnchors.daiVanBranchName,
                natalFunctionId: stemsAndAnchors.daiVanNatalFunctionId,
                decadeStemName: stemsAndAnchors.daiVanStemName,
            },
            luuNien: {
                viewDate,
                viewingLunarYear: stemsAndAnchors.luuNienLunarYear,
                stemName: stemsAndAnchors.luuNienStemName,
                branchId: stemsAndAnchors.luuNienBranchId,
                branchName: stemsAndAnchors.luuNienBranchName,
                natalFunctionId: stemsAndAnchors.luuNienNatalFunctionId,
            },
        },
        referenceSchool: 'NAM_PHAI',
        songKyOverlaps: baseline.songKyOverlaps,
        songLocOverlaps: baseline.songLocOverlaps,
        tuHoaTriggerChains: baseline.tuHoaTriggerChains,
        crossSchoolComparison: {
            schools: MULTI_PLATE_SCHOOL_IDS,
            winner: null,
            decisionOutcome: 'AI_NO_DECISION',
            allSchoolsAgreeSongKy:
                representativeSchoolsAgreement.songKy
                && !dv1VsDv4Diverges
                && !extendedDisputedSlotsDisclosure.hasActiveCanhHoaKyDispute,
            allSchoolsAgreeSongLoc:
                representativeSchoolsAgreement.songLoc
                && !dv1VsDv4Diverges,
            allSchoolsAgreeTuHoaTriggerChains:
                representativeSchoolsAgreement.tuHoaTriggerChains
                && !dv1VsDv4Diverges
                && !extendedDisputedSlotsDisclosure.hasActivePlateDisputedSlot
                && !extendedDisputedSlotsDisclosure.hasAnyPalaceDisputedSlot,
            allSchoolsAgreeLocTuyKyTau:
                representativeSchoolsAgreement.locTuyKyTau
                && !dv1VsDv4Diverges
                && !extendedDisputedSlotsDisclosure.hasActiveCanhHoaKyDispute,
            allSchoolsAgreeLocChuyenKy:
                representativeSchoolsAgreement.locChuyenKy
                && !dv1VsDv4Diverges
                && !extendedDisputedSlotsDisclosure.hasAnyPalaceCanhHoaKyDispute,
            representativeSchoolsAgreement,
            dv1VsDv4Disclosure,
            extendedDisputedSlotsDisclosure,
            e4bTetVsLapXuanDisclosure,
            referenceLocTuyKyTauOverlaps: baseline.locTuyKyTauOverlaps,
            referenceLocChuyenKyChains: baseline.locChuyenKyChains,
            bySchool,
        },
    });
}

/**
 * Computes structural multi-plate Cung Can Phi Hóa overlaps across
 * Natal (Bản Mệnh) <-> Đại Vận <-> Lưu Niên, with 4-school comparison
 * (`NAM_PHAI`, `TRUNG_CHAU`, `BAC_PHAI`, `KHAM_THIEN`) and strict WITHHELD/D-7 locks.
 */
export function evaluateMultiPlatePhiTinhInteractions(rawChart, rawTemporalInput, rawOptions = {}) {
    if (arguments.length > 3) {
        return buildBlockedResult('EXTRA_ARGUMENTS_FORBIDDEN');
    }
    return evaluateMultiPlatePhiTinhInteractionsWithContext(rawChart, rawTemporalInput, rawOptions, undefined);
}

/**
 * Call-scoped context-reusing variant of `evaluateMultiPlatePhiTinhInteractions` (#983).
 * Shares validated natal cast and viewDate conversion via `TemporalEvalContext` with zero global mutable cache.
 */
export function evaluateMultiPlatePhiTinhInteractionsWithContext(
    rawChart,
    rawTemporalInput,
    rawOptions = {},
    ctxHandle = undefined,
) {
    if (arguments.length > 4) {
        return buildBlockedResult('EXTRA_ARGUMENTS_FORBIDDEN');
    }
    return evaluateMultiPlateCore(rawChart, rawTemporalInput, rawOptions, ctxHandle, {
        allowExplicitAgeOverride: false,
    });
}

/**
 * Overlay-only variant supporting explicit Đại Vận span `nominalAge` override (up to `cucNumber + 119`).
 * Strictly preserves `evaluateMultiPlatePhiTinhInteractions` mismatch/1..120 contract for direct callers.
 */
export function evaluateMultiPlatePhiTinhInteractionsForOverlay(
    rawChart,
    rawTemporalInput,
    rawOptions = {},
    ctxHandle = undefined,
) {
    if (arguments.length > 4) {
        return buildBlockedResult('EXTRA_ARGUMENTS_FORBIDDEN');
    }
    return evaluateMultiPlateCore(rawChart, rawTemporalInput, rawOptions, ctxHandle, {
        allowExplicitAgeOverride: true,
    });
}
