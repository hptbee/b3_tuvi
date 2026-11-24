// Pure Layer-3 Bắc Phái Phi Tinh / Phi Hóa directed 12-palace graph & D-3 natal guard module.
// Strictly isolated under backend/private/phiTinh/: zero I/O, zero network/server/env/console surface,
// zero mutation of caller charts or backend/src/knowledge/tuHoa/profiles.v1.json, and WITHHELD / non-prose only.
import { createHash } from 'node:crypto';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
    D3_CONTRACT,
    carriersByProfile,
    createD3Hook,
    hoaGuardReasons,
    lexicalGuardKinds,
    profileSetIdentity,
    unassignedCellGuard,
} from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    tuHoaCarrier,
} from '../../src/knowledge/tuHoa/tuHoaProfiles.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            Object.freeze(value);
        }
        for (const key of Object.keys(value)) {
            deepFreeze(value[key], seen);
        }
    }
    return value;
}

const canonicalValue = (value) =>
    value !== null && typeof value === 'object'
        ? Array.isArray(value)
            ? value.map(canonicalValue)
            : Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalValue(value[k])]))
        : value;

const sha256Canonical = (value) =>
    createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');

const fix12 = (x) => ((((x - 1) % 12) + 12) % 12) + 1;
const opposite17 = (branchId) => fix12(branchId + 6);

const OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 2048,
    depth: 16,
    keys: 256,
    string: 4096,
    allowUndefined: true,
});

const CHART_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 24,
    keys: 1024,
    string: 16384,
    allowUndefined: true,
});

export const PHI_TINH_MODES = Object.freeze({
    BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET: 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET',
    PHI_TINH_TAM_HOP_FULL_MAJOR_AUX: 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX',
});

export const KHAM_THIEN_18_CORE_STAR_IDS = Object.freeze([
    'tu_vi',
    'thien_co',
    'thai_duong',
    'vu_khuc',
    'thien_dong',
    'liem_trinh',
    'thien_phu',
    'thai_am',
    'tham_lang',
    'cu_mon',
    'thien_tuong',
    'thien_luong',
    'that_sat',
    'pha_quan',
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
]);

export const FULL_93_NATAL_STAR_IDS = Object.freeze(
    listCatalogStars()
        .filter((s) => s.category === 'chinh_tinh' || s.category === 'phu_tinh')
        .map((s) => s.starId),
);
if (FULL_93_NATAL_STAR_IDS.length !== 93) {
    throw new Error(`PHI_TINH_STAR_CATALOG_INCOMPLETE: expected 93 natal stars, got ${FULL_93_NATAL_STAR_IDS.length}`);
}

const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);
const FULL_93_NATAL_SET = new Set(FULL_93_NATAL_STAR_IDS);
const COMMITTED_B3_PROFILE_SET = new Set(TU_HOA_PROFILE_IDS);
const FUNCTION_ID_SET = new Set(PALACE_FUNCTION_ORDER);
const NOI_CUC_SET = new Set(['menh', 'tai_bach', 'tat_ach', 'quan_loc', 'dien_trach', 'phuc_duc']);
const TU_CHINH_VI_SET = new Set(['menh', 'dien_trach', 'thien_di', 'tu_tuc']);

const HOA_SLOT_TO_SHORT = Object.freeze({
    hoa_loc: 'LOC',
    hoa_quyen: 'QUYEN',
    hoa_khoa: 'KHOA',
    hoa_ky: 'KY',
});

const FORBIDDEN_NAM_PHAI_OR_TAM_HOP_TOKENS = new Set([
    'NAM_PHAI',
    'TAM_HOP',
    'vn-tam-hop-default',
    'VN_TAM_HOP',
    'TRUNG_CHAU',
    'TRUNG_CHAU_TAM_HOP',
]);

const DENIED_AUTHORITY_BOOLEAN_KEYS = Object.freeze([
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'bookVerified',
    'd3TuHoaActive',
    'd7Adopted',
    'd7TemporalAdopted',
    'editorialApproved',
    'expertVerified',
    'formulaCheckedAgainstSource',
    'interpretationAllowed',
    'promotedToCatalog',
    'proseAllowed',
    'released',
    'runtimeActivated',
    'temporalRuntimeActivated',
    'yearlyFortuneProseEmitted',
]);

// Isolated comparative Tứ Hóa tables for Layer-3 research/sensitivity only.
// Strictly read-only and never registered into backend/src/knowledge/tuHoa/profiles.v1.json.
const TRUNG_CHAU_COMPARATIVE_CELLS = Object.freeze({
    Giáp: { hoa_loc: ['liem_trinh'], hoa_quyen: ['pha_quan'], hoa_khoa: ['vu_khuc'], hoa_ky: ['thai_duong'] },
    Ất: { hoa_loc: ['thien_co'], hoa_quyen: ['thien_luong'], hoa_khoa: ['tu_vi'], hoa_ky: ['thai_am'] },
    Bính: { hoa_loc: ['thien_dong'], hoa_quyen: ['thien_co'], hoa_khoa: ['van_xuong'], hoa_ky: ['liem_trinh'] },
    Đinh: { hoa_loc: ['thai_am'], hoa_quyen: ['thien_dong'], hoa_khoa: ['thien_co'], hoa_ky: ['cu_mon'] },
    Mậu: {
        hoa_loc: ['tham_lang'],
        hoa_quyen: ['thai_am'],
        hoa_khoa: ['thai_duong', 'huu_bat'],
        hoa_ky: ['thien_co'],
    },
    Kỷ: { hoa_loc: ['vu_khuc'], hoa_quyen: ['tham_lang'], hoa_khoa: ['thien_luong'], hoa_ky: ['van_khuc'] },
    Canh: {
        hoa_loc: ['thai_duong'],
        hoa_quyen: ['vu_khuc'],
        hoa_khoa: ['thien_phu', 'thai_am', 'thien_dong'],
        hoa_ky: ['thien_dong', 'thai_am'],
    },
    Tân: {
        hoa_loc: ['cu_mon'],
        hoa_quyen: ['thai_duong', 'thien_luong'],
        hoa_khoa: ['van_khuc'],
        hoa_ky: ['van_xuong'],
    },
    Nhâm: { hoa_loc: ['thien_luong'], hoa_quyen: ['tu_vi'], hoa_khoa: ['thien_phu'], hoa_ky: ['vu_khuc'] },
    Quý: {
        hoa_loc: ['pha_quan'],
        hoa_quyen: ['cu_mon'],
        hoa_khoa: ['thai_am', 'thai_duong'],
        hoa_ky: ['tham_lang'],
    },
});

export const COMPARATIVE_PHI_TINH_TU_HOA_TABLES = deepFreeze({
    'trung-chau-vuong-dinh-chi': {
        profileId: 'trung-chau-vuong-dinh-chi',
        committedInProfilesV1: false,
        epistemicClass: 'UNRESOLVED_OR_GATED',
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
        cells: structuredClone(TRUNG_CHAU_COMPARATIVE_CELLS),
    },
    'trung-chau-luc-ban-trieu': {
        profileId: 'trung-chau-luc-ban-trieu',
        committedInProfilesV1: false,
        epistemicClass: 'UNRESOLVED_OR_GATED',
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
        cells: structuredClone(TRUNG_CHAU_COMPARATIVE_CELLS),
    },
    'bac-phai-kham-thien-18-star': {
        profileId: 'bac-phai-kham-thien-18-star',
        committedInProfilesV1: false,
        epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
        cells: {
            Giáp: {
                hoa_loc: 'liem_trinh',
                hoa_quyen: 'pha_quan',
                hoa_khoa: 'UNRESOLVED_OR_GATED',
                hoa_ky: 'thai_duong',
            },
            Ất: {
                hoa_loc: 'thien_co',
                hoa_quyen: 'thien_luong',
                hoa_khoa: 'UNRESOLVED_OR_GATED',
                hoa_ky: 'thai_am',
            },
            Bính: {
                hoa_loc: 'UNRESOLVED_OR_GATED',
                hoa_quyen: 'UNRESOLVED_OR_GATED',
                hoa_khoa: 'van_xuong',
                hoa_ky: 'liem_trinh',
            },
            Đinh: {
                hoa_loc: 'thai_am',
                hoa_quyen: 'UNRESOLVED_OR_GATED',
                hoa_khoa: 'UNRESOLVED_OR_GATED',
                hoa_ky: 'UNRESOLVED_OR_GATED',
            },
            Mậu: {
                hoa_loc: 'UNRESOLVED_OR_GATED',
                hoa_quyen: 'thai_am',
                hoa_khoa: 'huu_bat',
                hoa_ky: 'UNRESOLVED_OR_GATED',
            },
            Kỷ: {
                hoa_loc: 'UNRESOLVED_OR_GATED',
                hoa_quyen: 'tham_lang',
                hoa_khoa: 'UNRESOLVED_OR_GATED',
                hoa_ky: 'van_khuc',
            },
            Canh: {
                hoa_loc: 'thai_duong',
                hoa_quyen: 'UNRESOLVED_OR_GATED',
                hoa_khoa: 'UNRESOLVED_OR_GATED',
                hoa_ky: 'UNRESOLVED_OR_GATED',
            },
            Tân: {
                hoa_loc: 'UNRESOLVED_OR_GATED',
                hoa_quyen: 'thai_duong',
                hoa_khoa: 'van_khuc',
                hoa_ky: 'van_xuong',
            },
            Nhâm: {
                hoa_loc: 'UNRESOLVED_OR_GATED',
                hoa_quyen: 'UNRESOLVED_OR_GATED',
                hoa_khoa: 'ta_phu',
                hoa_ky: 'UNRESOLVED_OR_GATED',
            },
            Quý: {
                hoa_loc: 'pha_quan',
                hoa_quyen: 'UNRESOLVED_OR_GATED',
                hoa_khoa: 'thai_am',
                hoa_ky: 'tham_lang',
            },
        },
    },
});

const COMPARATIVE_PROFILE_SET = new Set(Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES));

function hasSpoofedAuthorityFlags(record) {
    if (!isPlainRecord(record)) return false;
    for (const key of DENIED_AUTHORITY_BOOLEAN_KEYS) {
        if (record[key] === true) return true;
    }
    if (
        (typeof record.publication === 'string' && record.publication.toUpperCase() === 'RELEASED') ||
        (typeof record.editorialRelease === 'string' && record.editorialRelease.toUpperCase() === 'RELEASED')
    ) {
        return true;
    }
    return false;
}

function hasTemporalActivationFlags(record) {
    return isPlainRecord(record) && (record.activateTemporal === true || record.d3NonNatalAuthorized === true);
}

function resolveChartCalendarUncertaintyReason(chart, options = null) {
    if (isPlainRecord(options) && options.calendarBoundaryUncertain === true) {
        return 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    }
    if (!isPlainRecord(chart)) {
        return null;
    }
    if (
        chart.lunarYearUncertain === true ||
        chart.calendarBoundaryUncertain === true ||
        chart.provenance?.lunarYearUncertain === true ||
        chart.provenance?.calendarBoundaryUncertain === true ||
        chart.lunar?.yearBoundaryUncertain === true ||
        chart.lunar?.lunarYearUncertain === true ||
        chart.lunar?.calendarBoundaryUncertain === true
    ) {
        return 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    }
    if (chart.input !== undefined && chart.input !== null && !isPlainRecord(chart.input)) {
        return 'CALENDAR_CERTAINTY_NOT_COMPUTED';
    }
    if (isPlainRecord(chart.input)) {
        const { day, month, year } = chart.input;
        const hasDateInput =
            (day !== undefined && day !== null) ||
            (month !== undefined && month !== null) ||
            (year !== undefined && year !== null);
        if (hasDateInput) {
            if (
                Number.isSafeInteger(day) &&
                Number.isSafeInteger(month) &&
                Number.isSafeInteger(year) &&
                isB3LunarYearUncertain({ day, month, year })
            ) {
                return 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return 'CALENDAR_CERTAINTY_NOT_COMPUTED';
            }
        }
    }
    if (chart.calendar !== undefined && chart.calendar !== null && !isPlainRecord(chart.calendar)) {
        return 'CALENDAR_CERTAINTY_NOT_COMPUTED';
    }
    if (chart.calendar?.certainty === 'BOUNDARY_UNCERTAIN') {
        return 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
    }
    if (
        (chart.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED') ||
        (isPlainRecord(chart.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
        return 'CALENDAR_CERTAINTY_NOT_COMPUTED';
    }
    return null;
}

function resolveCarrierFromKnownProfile(tuHoaProfileId, stemIndex, slot) {
    if (COMMITTED_B3_PROFILE_SET.has(tuHoaProfileId)) {
        return {
            ok: true,
            carrierStarId: tuHoaCarrier(tuHoaProfileId, stemIndex, slot),
            candidates: null,
            reasonCode: null,
        };
    }
    const table = COMPARATIVE_PHI_TINH_TU_HOA_TABLES[tuHoaProfileId];
    const stemName = TU_HOA_STEMS[stemIndex];
    const entry = table?.cells?.[stemName]?.[slot];
    if (typeof entry === 'string') {
        if (entry === 'UNRESOLVED_OR_GATED') {
            return {
                ok: false,
                carrierStarId: null,
                candidates: [],
                reasonCode: 'COMPARATIVE_CELL_UNRESOLVED_OR_GATED',
            };
        }
        return {
            ok: true,
            carrierStarId: entry,
            candidates: [entry],
            reasonCode: null,
        };
    }
    if (Array.isArray(entry)) {
        if (entry.length === 1 && typeof entry[0] === 'string') {
            return {
                ok: true,
                carrierStarId: entry[0],
                candidates: entry,
                reasonCode: null,
            };
        }
        return {
            ok: false,
            carrierStarId: null,
            candidates: entry,
            reasonCode: 'COMPARATIVE_CELL_DISPUTED_CANDIDATES',
        };
    }
    return {
        ok: false,
        carrierStarId: null,
        candidates: [],
        reasonCode: 'COMPARATIVE_CELL_UNRESOLVED_OR_GATED',
    };
}

function validateCustomProfileRows(customRows) {
    if (customRows === undefined) return { ok: true, rows: null };
    if (!isPlainRecord(customRows)) return { ok: false, reasonCode: 'INVALID_CUSTOM_PROFILE_ROWS' };
    for (const [stemName, row] of Object.entries(customRows)) {
        if (!TU_HOA_STEMS.includes(stemName) || !Array.isArray(row) || row.length !== 4) {
            return { ok: false, reasonCode: 'INVALID_CUSTOM_PROFILE_ROWS' };
        }
        if (new Set(row).size !== 4) {
            return { ok: false, reasonCode: 'INVALID_CUSTOM_PROFILE_ROWS' };
        }
        for (const sid of row) {
            const star = typeof sid === 'string' ? getStarById(sid) : null;
            if (!star || (star.category !== 'chinh_tinh' && star.category !== 'phu_tinh')) {
                return { ok: false, reasonCode: 'INVALID_CUSTOM_PROFILE_ROWS' };
            }
        }
    }
    return { ok: true, rows: customRows };
}

function validateOmitStarIds(omitStarIds) {
    if (omitStarIds === undefined) return { ok: true, set: new Set() };
    if (!Array.isArray(omitStarIds)) return { ok: false, reasonCode: 'INVALID_OMIT_STAR_IDS' };
    for (const sid of omitStarIds) {
        if (typeof sid !== 'string' || sid.length === 0) {
            return { ok: false, reasonCode: 'INVALID_OMIT_STAR_IDS' };
        }
    }
    return { ok: true, set: new Set(omitStarIds) };
}

function validateChartStructureAndStems(chart, options = {}) {
    const requireCompleteModeInventory = isPlainRecord(options)
        ? (options.requireCompleteModeInventory ?? null)
        : null;
    if (!isPlainRecord(chart) || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
    }
    const calReason = resolveChartCalendarUncertaintyReason(chart, options);
    if (calReason !== null) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: calReason };
    }
    const birthYearStemIndex = chart.lunar?.canIndex;
    if (!Number.isInteger(birthYearStemIndex) || birthYearStemIndex < 0 || birthYearStemIndex > 9) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_YEAR_STEM' };
    }
    if (
        chart.lunar?.canName !== undefined &&
        chart.lunar?.canName !== null &&
        chart.lunar.canName !== THIEN_CAN[birthYearStemIndex]
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_BIRTH_STEM_MISMATCH' };
    }

    const palaceByBranch = new Map();
    const seenFunctions = new Set();
    for (const palace of chart.palaces) {
        if (!isPlainRecord(palace)) return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
        const b = palace.branchId;
        if (!Number.isInteger(b) || b < 1 || b > 12 || palaceByBranch.has(b)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
        }
        if (typeof palace.functionId !== 'string' || !FUNCTION_ID_SET.has(palace.functionId)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
        }
        if (seenFunctions.has(palace.functionId)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
        }
        if (!Array.isArray(palace.stars)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
        }
        seenFunctions.add(palace.functionId);
        palaceByBranch.set(b, palace);
    }

    const menhPalace = [...palaceByBranch.values()].find((p) => p.functionId === 'menh');
    if (!menhPalace) return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };

    const canDanIndex = (birthYearStemIndex * 2 + 2) % 10;
    const orderedPalaces = [];
    const rawStarLocations = new Map();

    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const palace = palaceByBranch.get(branchId);
        const forwardIdx = (((branchId - menhPalace.branchId) % 12) + 12) % 12;
        if (palace.functionId !== PALACE_FUNCTION_ORDER[forwardIdx]) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
        }
        const canIndex = (canDanIndex + ((branchId + 9) % 12)) % 10;
        const stemName = THIEN_CAN[canIndex];
        const expectedFullCanChi = `${stemName[0]}.${DIA_CHI[branchId]}`;
        if (
            palace.fullCanChi !== undefined &&
            palace.fullCanChi !== null &&
            palace.fullCanChi !== expectedFullCanChi
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_OR_MISMATCHED_PALACE_STEM' };
        }

        for (const star of palace.stars) {
            if (!isPlainRecord(star) || typeof star.starId !== 'string' || star.starId.length === 0) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
            }
            const catalogStar = getStarById(star.starId);
            if (!catalogStar || (star.category !== undefined && star.category !== catalogStar.category)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
            }
            if (catalogStar.category === 'tu_hoa' || catalogStar.category === 'marker') continue;
            if (!FULL_93_NATAL_SET.has(star.starId)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_OR_INVALID_CHART' };
            }
            if (rawStarLocations.has(star.starId)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'DUPLICATE_STAR_PLACEMENT_IN_CHART' };
            }
            rawStarLocations.set(star.starId, { palace, star });
        }

        orderedPalaces.push({
            branchId,
            branchName: DIA_CHI[branchId],
            functionId: palace.functionId,
            canIndex,
            stemName,
            fullCanChi: expectedFullCanChi,
            isTuan: Boolean(palace.isTuan),
            isTriet: Boolean(palace.isTriet),
            palace,
        });
    }

    if (requireCompleteModeInventory === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET) {
        for (const coreStarId of KHAM_THIEN_18_CORE_STAR_IDS) {
            if (!rawStarLocations.has(coreStarId)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_CHART_STAR_INVENTORY' };
            }
        }
    } else if (requireCompleteModeInventory === PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX) {
        for (const natalStarId of FULL_93_NATAL_STAR_IDS) {
            if (!rawStarLocations.has(natalStarId)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INCOMPLETE_CHART_STAR_INVENTORY' };
            }
        }
    }

    return {
        ok: true,
        birthYearStemIndex,
        canDanIndex,
        menhBranchId: menhPalace.branchId,
        orderedPalaces,
        palaceByBranch,
        rawStarLocations,
    };
}

export function resolvePalaceStemsAndLaiNhan(rawBirthYearStemIndex, rawChart = null, rawOptions = {}) {
    const optSnap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'INVALID_PHI_TINH_OPTIONS',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    const options = optSnap.value;
    if (hasTemporalActivationFlags(options)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            expertVerified: false,
            runtimeActivated: false,
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    if (hasSpoofedAuthorityFlags(options)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    if (!Number.isInteger(rawBirthYearStemIndex) || rawBirthYearStemIndex < 0 || rawBirthYearStemIndex > 9) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'INVALID_BIRTH_YEAR_STEM',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    let chart = null;
    if (rawChart !== null && rawChart !== undefined) {
        const chartSnap = snapshotData(rawChart, CHART_SNAPSHOT_LIMITS);
        if (!chartSnap.ok || !isPlainRecord(chartSnap.value)) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        chart = chartSnap.value;
        const chartCalReason = resolveChartCalendarUncertaintyReason(chart, options);
        if (chartCalReason !== null) {
            return deepFreeze({
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: chartCalReason,
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        if (isPlainRecord(chart.lunar) && chart.lunar.canIndex !== rawBirthYearStemIndex) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'CHART_BIRTH_STEM_MISMATCH',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
    } else {
        const optCalReason = resolveChartCalendarUncertaintyReason(null, options);
        if (optCalReason !== null) {
            return deepFreeze({
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: optCalReason,
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
    }

    const canDanIndex = (rawBirthYearStemIndex * 2 + 2) % 10;
    if (chart?.palaces !== undefined && chart?.palaces !== null) {
        if (!Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
    }
    const chartPalaces = Array.isArray(chart?.palaces) ? chart.palaces : null;
    const menhCandidates = new Set();
    if (options.menhBranchId !== undefined) {
        if (!Number.isInteger(options.menhBranchId) || options.menhBranchId < 1 || options.menhBranchId > 12) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        menhCandidates.add(options.menhBranchId);
    }
    if (chart?.menhBranchId !== undefined && chart?.menhBranchId !== null) {
        if (!Number.isInteger(chart.menhBranchId) || chart.menhBranchId < 1 || chart.menhBranchId > 12) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        menhCandidates.add(chart.menhBranchId);
    }
    if (chartPalaces !== null) {
        const seenBranchIds = new Set();
        let menhCount = 0;
        for (const p of chartPalaces) {
            if (!isPlainRecord(p) || !Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12 || seenBranchIds.has(p.branchId)) {
                return deepFreeze({
                    ok: false,
                    status: 'BLOCKED',
                    reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                    publication: 'WITHHELD',
                    editorialRelease: 'WITHHELD',
                    temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                    interpretationAllowed: false,
                    proseAllowed: false,
                });
            }
            seenBranchIds.add(p.branchId);
            if (p.functionId !== undefined && (!FUNCTION_ID_SET.has(p.functionId))) {
                return deepFreeze({
                    ok: false,
                    status: 'BLOCKED',
                    reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                    publication: 'WITHHELD',
                    editorialRelease: 'WITHHELD',
                    temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                    interpretationAllowed: false,
                    proseAllowed: false,
                });
            }
            if (p.functionId === 'menh') {
                menhCount += 1;
                menhCandidates.add(p.branchId);
            }
        }
        if (chartPalaces.some((p) => p.functionId !== undefined) && menhCount !== 1) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
    }
    if (menhCandidates.size > 1 || (chart !== null && menhCandidates.size === 0)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    const menhBranchId = menhCandidates.size === 1 ? [...menhCandidates][0] : 3;

    const naive12BranchHits = [];
    const canonicalDanToHoiHits = [];
    const palaces = [];

    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const canIndex = (canDanIndex + ((branchId + 9) % 12)) % 10;
        const stemName = THIEN_CAN[canIndex];
        const forwardIdx = (((branchId - menhBranchId) % 12) + 12) % 12;
        const chartPalace = chartPalaces?.find((p) => isPlainRecord(p) && p.branchId === branchId);
        const expectedFunctionId = PALACE_FUNCTION_ORDER[forwardIdx];
        if (chartPalace?.functionId !== undefined && chartPalace.functionId !== expectedFunctionId) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INCOMPLETE_OR_INVALID_CHART',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        const functionId = expectedFunctionId;
        const expectedFullCanChi = `${stemName[0]}.${DIA_CHI[branchId]}`;
        if (
            chartPalace?.fullCanChi !== undefined &&
            chartPalace?.fullCanChi !== null &&
            chartPalace.fullCanChi !== expectedFullCanChi
        ) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INVALID_OR_MISMATCHED_PALACE_STEM',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        if (canIndex === rawBirthYearStemIndex) {
            naive12BranchHits.push(branchId);
            if (branchId >= 3) canonicalDanToHoiHits.push(branchId);
        }
        palaces.push({
            branchId,
            branchName: DIA_CHI[branchId],
            functionId,
            canIndex,
            stemName,
            fullCanChi: expectedFullCanChi,
        });
    }

    const laiNhanBranchId = canonicalDanToHoiHits[0];
    const laiNhanPalace = palaces.find((p) => p.branchId === laiNhanBranchId);
    const laiNhanFunctionId = laiNhanPalace.functionId;
    const laiNhanClassification =
        laiNhanFunctionId === 'menh'
            ? 'NOI_CUC_TU_LAP_MENH'
            : NOI_CUC_SET.has(laiNhanFunctionId)
              ? 'NOI_CUC_INTERNAL_SPHERE'
              : 'NGOAI_CUC_EXTERNAL_RELATIONAL';

    return deepFreeze({
        ok: true,
        status: 'RESOLVED',
        reasonCode: null,
        birthYearStemIndex: rawBirthYearStemIndex,
        birthYearStemName: THIEN_CAN[rawBirthYearStemIndex],
        canDanIndex,
        canDanName: THIEN_CAN[canDanIndex],
        laiNhanBranchId,
        laiNhanBranchName: DIA_CHI[laiNhanBranchId],
        laiNhanFunctionId,
        laiNhanClassification,
        isTuChinhVi: TU_CHINH_VI_SET.has(laiNhanFunctionId),
        naive12BranchHits,
        canonicalDanToHoiHits,
        palaces,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
        interpretationAllowed: false,
        proseAllowed: false,
    });
}

export function validatePhiTinhModeAndProfile(rawOptions = {}) {
    const blocked = (reasonCode, extra = {}) =>
        deepFreeze({
            ok: false,
            valid: false,
            status: 'BLOCKED',
            reasonCode,
            mode: null,
            schoolMode: null,
            tuHoaProfileId: null,
            profileKind: null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
            ...extra,
        });

    const snap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return blocked('INVALID_PHI_TINH_OPTIONS');
    }
    const opts = snap.value;

    if (hasTemporalActivationFlags(opts)) {
        return blocked('TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    }
    if (hasSpoofedAuthorityFlags(opts)) {
        return blocked('AUTHORITY_SPOOFING_FORBIDDEN');
    }

    const { mode, tuHoaProfileId, schoolMode, useTuanTriet, useBrightness } = opts;

    if (
        (typeof schoolMode === 'string' && FORBIDDEN_NAM_PHAI_OR_TAM_HOP_TOKENS.has(schoolMode)) ||
        (typeof mode === 'string' && FORBIDDEN_NAM_PHAI_OR_TAM_HOP_TOKENS.has(mode))
    ) {
        return blocked('PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP');
    }

    if (
        mode !== PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET &&
        mode !== PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX
    ) {
        return blocked('INVALID_PHI_TINH_MODE');
    }

    let resolvedSchoolMode;
    if (schoolMode === undefined) {
        resolvedSchoolMode =
            mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET
                ? 'BAC_PHAI_KHAM_THIEN'
                : 'BAC_PHAI_PHI_TINH_LAI';
    } else if (schoolMode === 'BAC_PHAI_KHAM_THIEN' || schoolMode === 'BAC_PHAI_PHI_TINH_LAI') {
        const expectedMode =
            schoolMode === 'BAC_PHAI_KHAM_THIEN'
                ? PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET
                : PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX;
        if (mode !== expectedMode) {
            return blocked('SUB_MODE_STAR_SCOPE_MISMATCH', { mode, schoolMode });
        }
        resolvedSchoolMode = schoolMode;
    } else if (
        schoolMode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET ||
        schoolMode === PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX
    ) {
        if (schoolMode !== mode) {
            return blocked('SUB_MODE_STAR_SCOPE_MISMATCH', { mode, schoolMode });
        }
        resolvedSchoolMode =
            mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET
                ? 'BAC_PHAI_KHAM_THIEN'
                : 'BAC_PHAI_PHI_TINH_LAI';
    } else {
        return blocked('INVALID_PHI_TINH_MODE');
    }

    if (
        mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET &&
        (useTuanTriet === true || useBrightness === true)
    ) {
        return blocked('KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS', {
            mode,
            schoolMode: resolvedSchoolMode,
        });
    }

    if (typeof tuHoaProfileId !== 'string' || tuHoaProfileId.length === 0 || tuHoaProfileId === 'vn-toan-tap-v1') {
        return blocked('MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE', {
            mode,
            schoolMode: resolvedSchoolMode,
        });
    }

    let profileKind = null;
    if (COMMITTED_B3_PROFILE_SET.has(tuHoaProfileId)) {
        profileKind = 'B3_COMMITTED_D3_PROFILE';
    } else if (COMPARATIVE_PROFILE_SET.has(tuHoaProfileId)) {
        profileKind = 'ISOLATED_COMPARATIVE_TABLE';
    } else {
        return blocked('MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE', {
            mode,
            schoolMode: resolvedSchoolMode,
        });
    }

    return deepFreeze({
        ok: true,
        valid: true,
        status: 'VALID',
        reasonCode: null,
        mode,
        schoolMode: resolvedSchoolMode,
        tuHoaProfileId,
        profileKind,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
    });
}

export function computeFlyingTransformation(rawParams) {
    const blockedEdge = (reasonCode, partial = {}) =>
        deepFreeze({
            edgeId: `phi_hoa:BLOCKED:${reasonCode}`,
            fromBranchId: partial.fromBranchId ?? null,
            fromFunctionId: partial.fromFunctionId ?? null,
            palaceStemIndex: partial.palaceStemIndex ?? null,
            palaceStemName: partial.palaceStemName ?? null,
            slot: partial.slot ?? null,
            hoaType: partial.hoaType ?? null,
            carrierStarId: partial.carrierStarId ?? null,
            toBranchId: null,
            toFunctionId: null,
            tuHoaAxis: 'NONE',
            d3CrossProfileDeterminate: false,
            targetAuxiliaryMetadata: null,
            status: 'BLOCKED',
            reasonCode,
            mode: partial.mode ?? null,
            tuHoaProfileId: partial.tuHoaProfileId ?? null,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });

    const snap = snapshotData(rawParams, CHART_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return blockedEdge('INVALID_FLYING_TRANSFORMATION_INPUT');
    }
    const params = snap.value;

    if (hasTemporalActivationFlags(params)) {
        return blockedEdge('TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    }
    if (hasSpoofedAuthorityFlags(params)) {
        return blockedEdge('AUTHORITY_SPOOFING_FORBIDDEN');
    }

    const modeCheck = validatePhiTinhModeAndProfile({
        mode: params.mode,
        tuHoaProfileId: params.tuHoaProfileId,
        schoolMode: params.schoolMode,
        useTuanTriet: params.useTuanTriet,
        useBrightness: params.useBrightness,
    });
    if (!modeCheck.ok) {
        return blockedEdge(modeCheck.reasonCode, {
            mode: modeCheck.mode,
            tuHoaProfileId: modeCheck.tuHoaProfileId,
        });
    }

    const { fromBranchId, palaceStemIndex, slot, chart, overrideCarrier, strictDisputeMode } = params;
    const { mode, tuHoaProfileId } = modeCheck;

    if (!Number.isInteger(fromBranchId) || fromBranchId < 1 || fromBranchId > 12) {
        return blockedEdge('INVALID_SOURCE_BRANCH_ID', { mode, tuHoaProfileId });
    }
    if (!Number.isInteger(palaceStemIndex) || palaceStemIndex < 0 || palaceStemIndex > 9) {
        return blockedEdge('INVALID_PALACE_STEM_INDEX', { fromBranchId, mode, tuHoaProfileId });
    }
    if (typeof slot !== 'string' || !TU_HOA_SLOTS.includes(slot)) {
        return blockedEdge('INVALID_TU_HOA_SLOT', {
            fromBranchId,
            palaceStemIndex,
            palaceStemName: THIEN_CAN[palaceStemIndex],
            mode,
            tuHoaProfileId,
        });
    }

    const customRowsCheck = validateCustomProfileRows(params.customProfileRows);
    if (!customRowsCheck.ok) {
        return blockedEdge(customRowsCheck.reasonCode, {
            fromBranchId,
            palaceStemIndex,
            palaceStemName: THIEN_CAN[palaceStemIndex],
            slot,
            hoaType: HOA_SLOT_TO_SHORT[slot],
            mode,
            tuHoaProfileId,
        });
    }
    const omitCheck = validateOmitStarIds(params.omitStarIds);
    if (!omitCheck.ok) {
        return blockedEdge(omitCheck.reasonCode, {
            fromBranchId,
            palaceStemIndex,
            palaceStemName: THIEN_CAN[palaceStemIndex],
            slot,
            hoaType: HOA_SLOT_TO_SHORT[slot],
            mode,
            tuHoaProfileId,
        });
    }

    if (overrideCarrier !== undefined) {
        const star = typeof overrideCarrier === 'string' ? getStarById(overrideCarrier) : null;
        if (!star || (star.category !== 'chinh_tinh' && star.category !== 'phu_tinh')) {
            return blockedEdge('INVALID_CARRIER_STAR_OVERRIDE', {
                fromBranchId,
                palaceStemIndex,
                palaceStemName: THIEN_CAN[palaceStemIndex],
                slot,
                hoaType: HOA_SLOT_TO_SHORT[slot],
                mode,
                tuHoaProfileId,
            });
        }
    }

    const chartCheck = validateChartStructureAndStems(chart, params);
    if (!chartCheck.ok) {
        if (chartCheck.status === 'UNRESOLVED') {
            return deepFreeze({
                edgeId: `phi_hoa:UNRESOLVED:${chartCheck.reasonCode}`,
                fromBranchId,
                fromFunctionId: null,
                palaceStemIndex,
                palaceStemName: THIEN_CAN[palaceStemIndex],
                slot,
                hoaType: HOA_SLOT_TO_SHORT[slot],
                carrierStarId: null,
                toBranchId: null,
                toFunctionId: null,
                tuHoaAxis: 'NONE',
                d3CrossProfileDeterminate: false,
                targetAuxiliaryMetadata: null,
                status: 'UNRESOLVED',
                reasonCode: chartCheck.reasonCode,
                mode,
                tuHoaProfileId,
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        return blockedEdge(chartCheck.reasonCode, {
            fromBranchId,
            palaceStemIndex,
            palaceStemName: THIEN_CAN[palaceStemIndex],
            slot,
            hoaType: HOA_SLOT_TO_SHORT[slot],
            mode,
            tuHoaProfileId,
        });
    }

    const palaceStemName = THIEN_CAN[palaceStemIndex];
    const hoaType = HOA_SLOT_TO_SHORT[slot];
    const fromPalace = chartCheck.palaceByBranch.get(fromBranchId);
    const fromFunctionId = fromPalace.functionId;
    const edgeId = `phi_hoa:${mode}:${tuHoaProfileId}:b${fromBranchId}:s${palaceStemIndex}:${slot}`;

    const byProfile = carriersByProfile(palaceStemIndex, slot);
    const isB3Disputed = new Set(Object.values(byProfile)).size > 1;

    // Build mode-filtered board star lookup:
    // - BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET strips all 75 non-core auxiliary stars, Tuần/Triệt, and brightness.
    // - PHI_TINH_TAM_HOP_FULL_MAJOR_AUX retains all 93 natal stars and auxiliary metadata.
    const starLocation = new Map();
    for (const [starId, entry] of chartCheck.rawStarLocations.entries()) {
        if (omitCheck.set.has(starId)) continue;
        if (mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET) {
            if (KHAM_THIEN_18_SET.has(starId)) {
                starLocation.set(starId, {
                    branchId: entry.palace.branchId,
                    functionId: entry.palace.functionId,
                    auxiliaryMetadata: null,
                });
            }
        } else {
            starLocation.set(starId, {
                branchId: entry.palace.branchId,
                functionId: entry.palace.functionId,
                auxiliaryMetadata: {
                    brightness: entry.star.brightness ?? null,
                    isTuan: Boolean(entry.palace.isTuan),
                    isTriet: Boolean(entry.palace.isTriet),
                },
            });
        }
    }

    let carrierStarId = null;
    const customRowCarrier = customRowsCheck.rows?.[palaceStemName]?.[TU_HOA_SLOTS.indexOf(slot)];
    if (overrideCarrier !== undefined) {
        carrierStarId = overrideCarrier;
    } else if (customRowCarrier !== undefined) {
        carrierStarId = customRowCarrier;
    } else {
        const resolved = resolveCarrierFromKnownProfile(tuHoaProfileId, palaceStemIndex, slot);
        if (!resolved.ok) {
            return deepFreeze({
                edgeId,
                fromBranchId,
                fromFunctionId,
                palaceStemIndex,
                palaceStemName,
                slot,
                hoaType,
                carrierStarId: null,
                toBranchId: null,
                toFunctionId: null,
                tuHoaAxis: 'NONE',
                d3CrossProfileDeterminate: false,
                targetAuxiliaryMetadata: null,
                status: 'UNRESOLVED',
                reasonCode: resolved.reasonCode,
                mode,
                tuHoaProfileId,
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        carrierStarId = resolved.carrierStarId;
    }

    if (strictDisputeMode === true && isB3Disputed) {
        return deepFreeze({
            edgeId,
            fromBranchId,
            fromFunctionId,
            palaceStemIndex,
            palaceStemName,
            slot,
            hoaType,
            carrierStarId,
            toBranchId: null,
            toFunctionId: null,
            tuHoaAxis: 'NONE',
            d3CrossProfileDeterminate: false,
            targetAuxiliaryMetadata: null,
            status: 'UNRESOLVED',
            reasonCode: 'UNRESOLVED_DISPUTED_STEM',
            mode,
            tuHoaProfileId,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    if (mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET && !KHAM_THIEN_18_SET.has(carrierStarId)) {
        return deepFreeze({
            edgeId,
            fromBranchId,
            fromFunctionId,
            palaceStemIndex,
            palaceStemName,
            slot,
            hoaType,
            carrierStarId,
            toBranchId: null,
            toFunctionId: null,
            tuHoaAxis: 'NONE',
            d3CrossProfileDeterminate: !isB3Disputed,
            targetAuxiliaryMetadata: null,
            status: 'UNRESOLVED_UNMAPPED_CARRIER',
            reasonCode: 'UNMAPPED_IN_KHAM_THIEN_CORE',
            mode,
            tuHoaProfileId,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    const loc = starLocation.get(carrierStarId);
    if (!loc) {
        return deepFreeze({
            edgeId,
            fromBranchId,
            fromFunctionId,
            palaceStemIndex,
            palaceStemName,
            slot,
            hoaType,
            carrierStarId,
            toBranchId: null,
            toFunctionId: null,
            tuHoaAxis: 'NONE',
            d3CrossProfileDeterminate: !isB3Disputed,
            targetAuxiliaryMetadata: null,
            status: 'UNRESOLVED_STAR_ABSENT',
            reasonCode: 'STAR_ABSENT_IN_CHART',
            mode,
            tuHoaProfileId,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    const toBranchId = loc.branchId;
    const tuHoaAxis =
        toBranchId === fromBranchId
            ? 'LY_TAM'
            : toBranchId === opposite17(fromBranchId)
              ? 'HUONG_TAM'
              : 'NONE';

    return deepFreeze({
        edgeId,
        fromBranchId,
        fromFunctionId,
        palaceStemIndex,
        palaceStemName,
        slot,
        hoaType,
        carrierStarId,
        toBranchId,
        toFunctionId: loc.functionId,
        tuHoaAxis,
        d3CrossProfileDeterminate: !isB3Disputed,
        targetAuxiliaryMetadata: loc.auxiliaryMetadata,
        status: 'RESOLVED',
        reasonCode: null,
        mode,
        tuHoaProfileId,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
    });
}

export function buildPhiHoaGraph(rawChart, rawOptions = {}) {
    const blockedGraph = (reasonCode, extra = {}) =>
        deepFreeze({
            ok: false,
            status: extra.status ?? 'BLOCKED',
            reasonCode,
            mode: extra.mode ?? null,
            schoolMode: extra.schoolMode ?? null,
            starScopeMode: extra.mode ?? null,
            tuHoaProfileId: extra.tuHoaProfileId ?? null,
            profileKind: extra.profileKind ?? null,
            strictDisputeMode: false,
            laiNhan: null,
            boardFilterStats: null,
            edgeStats: {
                totalEdges: 0,
                resolvedEdgeCount: 0,
                failedClosedEdgeCount: 0,
                disputedEdgeCount: 0,
            },
            edges: [],
            edgesSha256: null,
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            interpretationAllowed: false,
            proseAllowed: false,
            runtimeActivated: false,
            expertVerified: false,
        });

    const optSnap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
        return blockedGraph('INVALID_PHI_TINH_OPTIONS');
    }
    const options = optSnap.value;

    if (hasTemporalActivationFlags(options)) {
        return blockedGraph('TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    }
    if (hasSpoofedAuthorityFlags(options)) {
        return blockedGraph('AUTHORITY_SPOOFING_FORBIDDEN');
    }

    const modeCheck = validatePhiTinhModeAndProfile({
        mode: options.mode,
        tuHoaProfileId: options.tuHoaProfileId,
        schoolMode: options.schoolMode,
        useTuanTriet: options.useTuanTriet,
        useBrightness: options.useBrightness,
    });
    if (!modeCheck.ok) {
        return blockedGraph(modeCheck.reasonCode, {
            mode: modeCheck.mode,
            schoolMode: modeCheck.schoolMode,
            tuHoaProfileId: modeCheck.tuHoaProfileId,
        });
    }

    const customRowsCheck = validateCustomProfileRows(options.customProfileRows);
    if (!customRowsCheck.ok) {
        return blockedGraph(customRowsCheck.reasonCode, modeCheck);
    }
    const omitCheck = validateOmitStarIds(options.omitStarIds);
    if (!omitCheck.ok) {
        return blockedGraph(omitCheck.reasonCode, modeCheck);
    }

    const chartSnap = snapshotData(rawChart, CHART_SNAPSHOT_LIMITS);
    if (!chartSnap.ok || !isPlainRecord(chartSnap.value)) {
        return blockedGraph('INCOMPLETE_OR_INVALID_CHART', modeCheck);
    }
    const chart = chartSnap.value;

    const { mode, schoolMode, tuHoaProfileId, profileKind } = modeCheck;
    const graphCalReason = resolveChartCalendarUncertaintyReason(chart, options);
    if (graphCalReason !== null) {
        return blockedGraph(graphCalReason, { ...modeCheck, status: 'UNRESOLVED' });
    }
    const chartCheck = validateChartStructureAndStems(chart, { requireCompleteModeInventory: mode });
    if (!chartCheck.ok) {
        return blockedGraph(chartCheck.reasonCode, { ...modeCheck, status: chartCheck.status ?? 'BLOCKED' });
    }

    const laiNhanRes = resolvePalaceStemsAndLaiNhan(chartCheck.birthYearStemIndex, chart, {});
    if (!laiNhanRes.ok) {
        return blockedGraph(laiNhanRes.reasonCode, { ...modeCheck, status: laiNhanRes.status ?? 'BLOCKED' });
    }

    const strictDisputeMode = options.strictDisputeMode === true;
    const omittedStarIds = omitCheck.set;

    let retainedStarCount = 0;
    let strippedAuxStarCount = 0;
    let strippedTuanTrietFlags = 0;
    const starLocation = new Map();

    for (const srcPal of chartCheck.orderedPalaces) {
        const p = srcPal.palace;
        if (mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET) {
            if (p.isTuan) strippedTuanTrietFlags += 1;
            if (p.isTriet) strippedTuanTrietFlags += 1;
        }
        for (const s of p.stars) {
            if (!s.starId || s.category === 'tu_hoa' || s.category === 'marker') continue;
            if (omittedStarIds.has(s.starId)) continue;
            if (mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET) {
                if (KHAM_THIEN_18_SET.has(s.starId)) {
                    retainedStarCount += 1;
                    starLocation.set(s.starId, { palace: p, star: s });
                } else {
                    strippedAuxStarCount += 1;
                }
            } else {
                retainedStarCount += 1;
                starLocation.set(s.starId, { palace: p, star: s });
            }
        }
    }

    const edges = [];
    let resolvedEdgeCount = 0;
    let failedClosedEdgeCount = 0;
    let disputedEdgeCount = 0;

    for (const src of chartCheck.orderedPalaces) {
        for (const slot of TU_HOA_SLOTS) {
            const hoaType = HOA_SLOT_TO_SHORT[slot];
            const byProfile = carriersByProfile(src.canIndex, slot);
            const isB3Disputed = new Set(Object.values(byProfile)).size > 1;

            const customCarrier = customRowsCheck.rows?.[src.stemName]?.[TU_HOA_SLOTS.indexOf(slot)];
            let starId = null;
            let comparativeFailureCode = null;
            if (customCarrier !== undefined) {
                starId = customCarrier;
            } else {
                const resolved = resolveCarrierFromKnownProfile(tuHoaProfileId, src.canIndex, slot);
                if (!resolved.ok) {
                    comparativeFailureCode = resolved.reasonCode;
                } else {
                    starId = resolved.carrierStarId;
                }
            }

            const isDisputedCell =
                isB3Disputed || comparativeFailureCode === 'COMPARATIVE_CELL_DISPUTED_CANDIDATES';
            if (isDisputedCell) disputedEdgeCount += 1;

            if (comparativeFailureCode !== null) {
                failedClosedEdgeCount += 1;
                edges.push({
                    sourceBranchId: src.branchId,
                    sourceFunction: src.functionId,
                    sourceCanIndex: src.canIndex,
                    sourceStem: src.stemName,
                    hoaType,
                    hoaSlot: slot,
                    starId: null,
                    targetBranchId: null,
                    targetFunction: null,
                    tuHoaAxis: 'NONE',
                    edgeStatus:
                        comparativeFailureCode === 'COMPARATIVE_CELL_DISPUTED_CANDIDATES'
                            ? 'UNRESOLVED_DISPUTED_STEM'
                            : 'UNRESOLVED_COMPARATIVE_CELL',
                    d3CrossProfileDeterminate: false,
                    targetAuxiliaryMetadata: null,
                });
                continue;
            }

            if (strictDisputeMode && isB3Disputed) {
                failedClosedEdgeCount += 1;
                edges.push({
                    sourceBranchId: src.branchId,
                    sourceFunction: src.functionId,
                    sourceCanIndex: src.canIndex,
                    sourceStem: src.stemName,
                    hoaType,
                    hoaSlot: slot,
                    starId,
                    targetBranchId: null,
                    targetFunction: null,
                    tuHoaAxis: 'NONE',
                    edgeStatus: 'UNRESOLVED_DISPUTED_STEM',
                    d3CrossProfileDeterminate: false,
                    targetAuxiliaryMetadata: null,
                });
                continue;
            }

            if (mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET && !KHAM_THIEN_18_SET.has(starId)) {
                failedClosedEdgeCount += 1;
                edges.push({
                    sourceBranchId: src.branchId,
                    sourceFunction: src.functionId,
                    sourceCanIndex: src.canIndex,
                    sourceStem: src.stemName,
                    hoaType,
                    hoaSlot: slot,
                    starId,
                    targetBranchId: null,
                    targetFunction: null,
                    tuHoaAxis: 'NONE',
                    edgeStatus: 'UNMAPPED_IN_KHAM_THIEN_CORE',
                    d3CrossProfileDeterminate: !isB3Disputed,
                    targetAuxiliaryMetadata: null,
                });
                continue;
            }

            const loc = starLocation.get(starId);
            if (!loc) {
                failedClosedEdgeCount += 1;
                edges.push({
                    sourceBranchId: src.branchId,
                    sourceFunction: src.functionId,
                    sourceCanIndex: src.canIndex,
                    sourceStem: src.stemName,
                    hoaType,
                    hoaSlot: slot,
                    starId,
                    targetBranchId: null,
                    targetFunction: null,
                    tuHoaAxis: 'NONE',
                    edgeStatus: 'STAR_ABSENT_IN_CHART',
                    d3CrossProfileDeterminate: !isB3Disputed,
                    targetAuxiliaryMetadata: null,
                });
                continue;
            }

            resolvedEdgeCount += 1;
            const targetBranchId = loc.palace.branchId;
            const tuHoaAxis =
                targetBranchId === src.branchId
                    ? 'LY_TAM'
                    : targetBranchId === opposite17(src.branchId)
                      ? 'HUONG_TAM'
                      : 'NONE';

            edges.push({
                sourceBranchId: src.branchId,
                sourceFunction: src.functionId,
                sourceCanIndex: src.canIndex,
                sourceStem: src.stemName,
                hoaType,
                hoaSlot: slot,
                starId,
                targetBranchId,
                targetFunction: loc.palace.functionId,
                tuHoaAxis,
                edgeStatus: 'RESOLVED',
                d3CrossProfileDeterminate: !isB3Disputed,
                targetAuxiliaryMetadata:
                    mode === PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX
                        ? {
                              brightness: loc.star.brightness ?? null,
                              isTuan: Boolean(loc.palace.isTuan),
                              isTriet: Boolean(loc.palace.isTriet),
                          }
                        : null,
            });
        }
    }

    return deepFreeze({
        ok: true,
        status: failedClosedEdgeCount === 0 ? 'RESOLVED' : 'PARTIAL_UNRESOLVED',
        reasonCode: null,
        mode,
        schoolMode,
        starScopeMode: mode,
        tuHoaProfileId,
        profileKind,
        strictDisputeMode,
        laiNhan: {
            birthYearStemIndex: laiNhanRes.birthYearStemIndex,
            birthYearStemName: laiNhanRes.birthYearStemName,
            canDanIndex: laiNhanRes.canDanIndex,
            canDanName: laiNhanRes.canDanName,
            branchId: laiNhanRes.laiNhanBranchId,
            branchName: laiNhanRes.laiNhanBranchName,
            functionId: laiNhanRes.laiNhanFunctionId,
            classification: laiNhanRes.laiNhanClassification,
            isTuChinhVi: laiNhanRes.isTuChinhVi,
        },
        boardFilterStats: {
            retainedStarCount,
            strippedAuxStarCount,
            strippedTuanTrietFlags,
        },
        edgeStats: {
            totalEdges: edges.length,
            resolvedEdgeCount,
            failedClosedEdgeCount,
            disputedEdgeCount,
        },
        edges,
        edgesSha256: sha256Canonical(edges),
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
        interpretationAllowed: false,
        proseAllowed: false,
        runtimeActivated: false,
        expertVerified: false,
    });
}

export function traceKyChuyenKyFromEdges(rawEdges, startBranchId, maxHops = 12) {
    const snap = snapshotData(rawEdges, CHART_SNAPSHOT_LIMITS);
    if (!snap.ok || !Array.isArray(snap.value)) {
        return deepFreeze({
            ok: false,
            startBranchId: Number.isInteger(startBranchId) ? startBranchId : null,
            hopCount: 0,
            path: [],
            terminationReason: 'INVALID_EDGES_INPUT',
            cycleBranches: [],
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    if (!Number.isInteger(startBranchId) || startBranchId < 1 || startBranchId > 12) {
        return deepFreeze({
            ok: false,
            startBranchId: null,
            hopCount: 0,
            path: [],
            terminationReason: 'INVALID_START_BRANCH_ID',
            cycleBranches: [],
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    if (!Number.isInteger(maxHops) || maxHops < 1 || maxHops > 12) {
        return deepFreeze({
            ok: false,
            startBranchId,
            hopCount: 0,
            path: [],
            terminationReason: 'INVALID_CYCLE_HOP_LIMIT',
            cycleBranches: [],
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    const edges = snap.value;
    const kyBySource = new Map();
    for (const e of edges) {
        const starOk =
            e?.edgeStatus !== 'RESOLVED' ||
            (typeof e?.starId === 'string' && FULL_93_NATAL_SET.has(e.starId));
        if (
            !isPlainRecord(e) ||
            !Number.isInteger(e.sourceBranchId) ||
            e.sourceBranchId < 1 ||
            e.sourceBranchId > 12 ||
            !starOk ||
            (e.edgeStatus === 'RESOLVED' &&
                (!Number.isInteger(e.targetBranchId) || e.targetBranchId < 1 || e.targetBranchId > 12))
        ) {
            return deepFreeze({
                ok: false,
                startBranchId,
                hopCount: 0,
                path: [],
                terminationReason: 'INVALID_EDGE_LIST',
                cycleBranches: [],
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        if (e.hoaType === 'KY' || e.hoaSlot === 'hoa_ky') {
            if (kyBySource.has(e.sourceBranchId)) {
                return deepFreeze({
                    ok: false,
                    startBranchId,
                    hopCount: 0,
                    path: [],
                    terminationReason: 'DUPLICATE_KY_EDGE_IN_GRAPH',
                    cycleBranches: [],
                    publication: 'WITHHELD',
                    interpretationAllowed: false,
                    proseAllowed: false,
                });
            }
            kyBySource.set(e.sourceBranchId, e);
        }
    }
    const pathBranches = [startBranchId];
    const seenAtIdx = new Map([[startBranchId, 0]]);
    let cur = startBranchId;
    let hopCount = 0;

    while (hopCount < maxHops) {
        const edge = kyBySource.get(cur);
        if (
            !edge ||
            edge.edgeStatus !== 'RESOLVED' ||
            !Number.isInteger(edge.targetBranchId) ||
            edge.targetBranchId < 1 ||
            edge.targetBranchId > 12
        ) {
            return deepFreeze({
                ok: false,
                startBranchId,
                hopCount,
                path: pathBranches,
                terminationReason:
                    edge?.edgeStatus === 'UNRESOLVED_DISPUTED_STEM'
                        ? 'HALTED_UNRESOLVED_DISPUTED_STEM'
                        : 'HALTED_UNRESOLVED_EDGE',
                cycleBranches: [],
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        hopCount += 1;
        const next = edge.targetBranchId;
        if (next === cur) {
            return deepFreeze({
                ok: true,
                startBranchId,
                hopCount,
                path: pathBranches,
                terminationReason: 'SELF_LOOP_LY_TAM_KY',
                cycleBranches: [cur],
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        if (seenAtIdx.has(next)) {
            const cycleStartIdx = seenAtIdx.get(next);
            return deepFreeze({
                ok: true,
                startBranchId,
                hopCount,
                path: pathBranches,
                terminationReason: 'CYCLE_DETECTED',
                cycleBranches: pathBranches.slice(cycleStartIdx),
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        pathBranches.push(next);
        seenAtIdx.set(next, pathBranches.length - 1);
        cur = next;
    }

    return deepFreeze({
        ok: false,
        startBranchId,
        hopCount,
        path: pathBranches,
        terminationReason: 'MAX_HOP_GUARD_ABORT',
        cycleBranches: [],
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
    });
}

function canonicalizeCycle(cycle) {
    if (!cycle.length) return '';
    let minIdx = 0;
    for (let i = 1; i < cycle.length; i += 1) {
        if (cycle[i] < cycle[minIdx]) minIdx = i;
    }
    const rotated = [...cycle.slice(minIdx), ...cycle.slice(0, minIdx)];
    return JSON.stringify(rotated);
}

export function detectPhiHoaStructuralPatterns(rawGraph) {
    const snap = snapshotData(rawGraph, CHART_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value) || !Array.isArray(snap.value.edges)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'INVALID_PHI_HOA_GRAPH',
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    const graph = snap.value;
    if (hasTemporalActivationFlags(graph)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    if (hasSpoofedAuthorityFlags(graph)) {
        return deepFreeze({
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN',
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }
    if (
        graph.ok === false ||
        graph.status === 'BLOCKED' ||
        graph.status === 'NOT_EVALUABLE' ||
        (graph.status === 'UNRESOLVED' && graph.edges.length === 0)
    ) {
        const isCleanUpstreamUnresolved =
            graph.ok === false &&
            graph.status === 'UNRESOLVED' &&
            Array.isArray(graph.edges) &&
            graph.edges.length === 0 &&
            typeof graph.reasonCode === 'string' &&
            graph.reasonCode.length > 0;
        return deepFreeze({
            ok: false,
            status: isCleanUpstreamUnresolved ? 'UNRESOLVED' : 'BLOCKED',
            reasonCode: isCleanUpstreamUnresolved ? graph.reasonCode : 'INVALID_PHI_HOA_GRAPH',
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    const VALID_HOA_TYPES = new Set(['LOC', 'QUYEN', 'KHOA', 'KY']);
    const seenPair = new Set();
    for (const e of graph.edges) {
        const resolvedValid =
            e?.edgeStatus !== 'RESOLVED' ||
            (Number.isInteger(e.targetBranchId) &&
                e.targetBranchId >= 1 &&
                e.targetBranchId <= 12 &&
                typeof e.starId === 'string' &&
                FULL_93_NATAL_SET.has(e.starId));
        if (
            !isPlainRecord(e) ||
            !Number.isInteger(e.sourceBranchId) ||
            e.sourceBranchId < 1 ||
            e.sourceBranchId > 12 ||
            typeof e.hoaType !== 'string' ||
            !VALID_HOA_TYPES.has(e.hoaType) ||
            !resolvedValid
        ) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INVALID_PHI_HOA_GRAPH',
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        if (e.edgeStatus === 'RESOLVED' && e.tuHoaAxis !== undefined) {
            const expectedAxis =
                e.targetBranchId === e.sourceBranchId
                    ? 'LY_TAM'
                    : e.targetBranchId === opposite17(e.sourceBranchId)
                      ? 'HUONG_TAM'
                      : 'NONE';
            if (e.tuHoaAxis !== expectedAxis) {
                return deepFreeze({
                    ok: false,
                    status: 'BLOCKED',
                    reasonCode: 'INVALID_PHI_HOA_GRAPH',
                    publication: 'WITHHELD',
                    interpretationAllowed: false,
                    proseAllowed: false,
                });
            }
        }
        const pairKey = `${e.sourceBranchId}:${e.hoaType}`;
        if (seenPair.has(pairKey)) {
            return deepFreeze({
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INVALID_PHI_HOA_GRAPH',
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        seenPair.add(pairKey);
    }

    const resolved = graph.edges.filter((e) => e.edgeStatus === 'RESOLVED');
    const lyTam = resolved.filter((e) => e.targetBranchId === e.sourceBranchId);
    const huongTam = resolved.filter((e) => e.targetBranchId === opposite17(e.sourceBranchId));
    const locXuat = lyTam.filter((e) => e.hoaType === 'LOC');

    const lyTamKeySet = new Set(lyTam.map((e) => `${e.sourceBranchId}:${e.hoaType}`));
    const nonSelfIncoming = resolved.filter((e) => e.targetBranchId !== e.sourceBranchId);
    const phiNhapBatXuat = nonSelfIncoming.filter((e) => !lyTamKeySet.has(`${e.targetBranchId}:${e.hoaType}`));
    const phiNhapDischarged = nonSelfIncoming.filter((e) => lyTamKeySet.has(`${e.targetBranchId}:${e.hoaType}`));

    let maxKyChuyenKyHops = 0;
    const cycleMap = new Map();
    const kyTraces = {};
    for (let b = 1; b <= 12; b += 1) {
        const tr = traceKyChuyenKyFromEdges(graph.edges, b, 12);
        kyTraces[b] = tr;
        if (tr.hopCount > maxKyChuyenKyHops) maxKyChuyenKyHops = tr.hopCount;
        if (tr.cycleBranches.length > 0) {
            const k = canonicalizeCycle(tr.cycleBranches);
            if (!cycleMap.has(k)) cycleMap.set(k, JSON.parse(k));
        }
    }

    const kyBySrc = new Map(graph.edges.filter((e) => e.hoaType === 'KY').map((e) => [e.sourceBranchId, e]));
    const locBySrc = new Map(graph.edges.filter((e) => e.hoaType === 'LOC').map((e) => [e.sourceBranchId, e]));
    const locTuyKyTau = [];
    for (let b = 1; b <= 12; b += 1) {
        const kyE = kyBySrc.get(b);
        if (!kyE || kyE.edgeStatus !== 'RESOLVED') {
            locTuyKyTau.push({ startBranchId: b, status: kyE?.edgeStatus ?? 'UNRESOLVED' });
            continue;
        }
        const locE = locBySrc.get(kyE.targetBranchId);
        if (!locE || locE.edgeStatus !== 'RESOLVED') {
            locTuyKyTau.push({ startBranchId: b, status: locE?.edgeStatus ?? 'UNRESOLVED' });
            continue;
        }
        const originLoc = locBySrc.get(b);
        locTuyKyTau.push({
            startBranchId: b,
            status: 'RESOLVED',
            kyTargetBranchId: kyE.targetBranchId,
            kyStarId: kyE.starId,
            followLocTargetBranchId: locE.targetBranchId,
            followLocStarId: locE.starId,
            kyDestSelfLocXuat: locE.targetBranchId === kyE.targetBranchId,
            returnsToOrigin: locE.targetBranchId === b,
            hitsOppositeOfOrigin: locE.targetBranchId === opposite17(b),
            convergesWithOriginLoc: Boolean(
                originLoc?.edgeStatus === 'RESOLVED' && originLoc.targetBranchId === locE.targetBranchId,
            ),
        });
    }

    const locTuyKyTauHighlights = locTuyKyTau.filter(
        (x) => x.returnsToOrigin || x.hitsOppositeOfOrigin || x.convergesWithOriginLoc || x.kyDestSelfLocXuat,
    );

    return deepFreeze({
        ok: true,
        status: 'RESOLVED',
        reasonCode: null,
        lyTamCount: lyTam.length,
        huongTamCount: huongTam.length,
        renhuai123OmittedHuongTamCount: huongTam.length,
        lyTamCompact: lyTam.map((e) => ({
            branchId: e.sourceBranchId,
            hoaType: e.hoaType,
            starId: e.starId,
        })),
        huongTamCompact: huongTam.map((e) => ({
            sourceBranchId: e.sourceBranchId,
            targetBranchId: e.targetBranchId,
            hoaType: e.hoaType,
            starId: e.starId,
        })),
        locXuatCompact: locXuat.map((e) => ({
            branchId: e.sourceBranchId,
            starId: e.starId,
        })),
        phiNhapBatXuatCount: phiNhapBatXuat.length,
        phiNhapDischargedCount: phiNhapDischarged.length,
        maxKyChuyenKyHops,
        distinctKyCycles: [...cycleMap.values()],
        kyTraces,
        locTuyKyTau,
        locTuyKyTauHighlights,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
    });
}

function evaluateLeafOnComparativeTable(profileId, stemIndex, leaf, presentSet) {
    if (!Number.isInteger(stemIndex) || stemIndex < 0 || stemIndex > 9) {
        return { status: 'UNRESOLVED', reasonCode: 'BIRTH_STEM_UNKNOWN' };
    }
    if (leaf.op === 'tu_hoa') {
        if (!TU_HOA_SLOTS.includes(leaf.hoa)) {
            return { status: 'UNRESOLVED', reasonCode: 'TU_HOA_UNASSIGNED_CELL' };
        }
        const resolved = resolveCarrierFromKnownProfile(profileId, stemIndex, leaf.hoa);
        if (!resolved.ok) {
            return { status: 'UNRESOLVED', reasonCode: resolved.reasonCode };
        }
        if (resolved.carrierStarId !== leaf.star) {
            return { status: 'NO_MATCH', reasonCode: null };
        }
        return { status: presentSet.has(leaf.star) ? 'MATCH' : 'NO_MATCH', reasonCode: null };
    }

    const markerSlot =
        typeof leaf.starId === 'string' && TU_HOA_SLOTS.includes(leaf.starId)
            ? leaf.starId
            : typeof leaf.star === 'string' && TU_HOA_SLOTS.includes(leaf.star)
              ? leaf.star
              : null;
    if (markerSlot !== null) {
        const resolved = resolveCarrierFromKnownProfile(profileId, stemIndex, markerSlot);
        if (!resolved.ok) {
            return { status: 'UNRESOLVED', reasonCode: resolved.reasonCode };
        }
        return { status: presentSet.has(resolved.carrierStarId) ? 'MATCH' : 'NO_MATCH', reasonCode: null };
    }
    return { status: 'UNRESOLVED', reasonCode: 'UNSUPPORTED_HOA_MARKER' };
}

export function evaluateD3NatalGuardVector(rawVectorInput) {
    const blockedVector = (reasonCode) =>
        deepFreeze({
            ok: false,
            contract: D3_CONTRACT,
            vectorId: null,
            status: 'BLOCKED',
            mergedResult: 'UNRESOLVED',
            raisesConflictReason: null,
            reasonCode,
            reasons: [reasonCode],
            perProfileStatus: {},
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });

    const snap = snapshotData(rawVectorInput, OPTIONS_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return blockedVector('INVALID_D3_VECTOR_INPUT');
    }
    const raw = snap.value;

    if (hasTemporalActivationFlags(raw) || hasTemporalActivationFlags(raw.input)) {
        return blockedVector('TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    }
    if (hasSpoofedAuthorityFlags(raw) || hasSpoofedAuthorityFlags(raw.input)) {
        return blockedVector('AUTHORITY_SPOOFING_FORBIDDEN');
    }

    const vectorId = typeof raw.vectorId === 'string' ? raw.vectorId : null;
    if (raw.targetScope === 'GUARDS' || vectorId === 'TV-D3-08-UNASSIGNED-AND-GUARDS') {
        const probeLeaf = { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' };
        const unass = unassignedCellGuard({ stemIndex: -1, slot: 'hoa_loc' });
        const unassSlot = unassignedCellGuard({ stemIndex: 0, slot: 'unassigned_slot' });
        const decRes = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADE' })(probeLeaf, 'condition', '$', {
            natal: { canIndex: 0 },
            evalLeaf: () => ({ status: 'MATCH' }),
        });
        const unkRes = createD3Hook('RUNTIME_ENGINE', { layer: 'NATAL' })(probeLeaf, 'condition', '$', {
            natal: { canIndex: null },
            evalLeaf: () => ({ status: 'MATCH' }),
        });
        const lexicalSample = lexicalGuardKinds('化吉又逢化科權祿');
        const guardReasons = hoaGuardReasons(
            { condition: probeLeaf, exclusion: null },
            {
                huaX: true,
                generic: lexicalSample.generic,
                temporal: lexicalSample.temporal,
                temporalSlots: lexicalSample.temporalSlots,
            },
        );
        const reasons = [
            unass.reason,
            decRes.detail?.reasons?.[0],
            unkRes.detail?.reasons?.[0],
            ...guardReasons,
        ].filter(Boolean);

        return deepFreeze({
            ok: true,
            contract: D3_CONTRACT,
            vectorId: vectorId ?? 'TV-D3-08-UNASSIGNED-AND-GUARDS',
            targetScope: 'GUARDS',
            status: 'UNRESOLVED',
            mergedResult: 'UNRESOLVED',
            raisesConflictReason: null,
            reasonCode: null,
            reasons,
            perProfileStatus: {},
            guardsVerified: {
                unassignedStatus: unass.result,
                unassignedReason: unass.reason,
                unassignedInvalidSlotReason: unassSlot.reason,
                decadalStatus: decRes.status,
                decadalReason: decRes.detail?.reasons?.[0] ?? null,
                unknownStemStatus: unkRes.status,
                unknownStemReason: unkRes.detail?.reasons?.[0] ?? null,
                lexicalAndHuaXGuardReasons: guardReasons,
            },
            profileSetSha256: profileSetIdentity().profileSetSha256,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    const spec = isPlainRecord(raw.input) ? raw.input : raw;
    if (!isPlainRecord(spec.leaf) || typeof spec.leaf.op !== 'string' || spec.leaf.op.length === 0) {
        return deepFreeze({
            ok: false,
            contract: D3_CONTRACT,
            vectorId,
            status: 'NOT_EVALUABLE',
            mergedResult: 'UNRESOLVED',
            raisesConflictReason: null,
            reasonCode: 'INVALID_D3_LEAF',
            reasons: ['INVALID_D3_LEAF'],
            perProfileStatus: {},
            publication: 'WITHHELD',
            interpretationAllowed: false,
            proseAllowed: false,
        });
    }

    if (spec.stars !== undefined && (!Array.isArray(spec.stars) || spec.stars.some((s) => typeof s !== 'string'))) {
        return blockedVector('INVALID_D3_STARS_LIST');
    }

    const layer = spec.layer === undefined ? 'NATAL' : spec.layer;
    if (typeof layer !== 'string' || layer.length === 0) {
        return blockedVector('INVALID_D3_LAYER');
    }

    const clauseLexical = typeof spec.clause === 'string' ? lexicalGuardKinds(spec.clause) : null;
    const rawGuards = isPlainRecord(spec.guards) ? spec.guards : {};
    const effectiveGuards = {
        huaX: rawGuards.huaX === true,
        generic: rawGuards.generic === true || Boolean(clauseLexical?.generic),
        temporal: rawGuards.temporal === true || Boolean(clauseLexical?.temporal),
        temporalSlots: Array.isArray(rawGuards.temporalSlots)
            ? rawGuards.temporalSlots
            : clauseLexical?.temporalSlots ?? ['hoa_loc'],
    };
    const hasLexicalOrHuaXGuard = effectiveGuards.huaX || effectiveGuards.generic || effectiveGuards.temporal;
    const activeGuardReasons = hasLexicalOrHuaXGuard
        ? hoaGuardReasons({ condition: spec.leaf, exclusion: spec.exclusion ?? null }, effectiveGuards)
        : [];

    const presentSet = new Set(spec.stars ?? []);
    const perProfileStatus = {};
    const collectedReasons = new Set(activeGuardReasons);

    for (const pid of TU_HOA_PROFILE_IDS) {
        const hook = createD3Hook(pid, { layer, guards: effectiveGuards });
        if (hasLexicalOrHuaXGuard && typeof hook.beginTree === 'function') {
            hook.beginTree(spec.leaf, 'condition');
            const forced = hook.forceNode('condition', '$');
            if (forced || activeGuardReasons.length > 0) {
                perProfileStatus[pid] = 'UNRESOLVED';
                for (const r of forced?.detail?.reasons ?? []) collectedReasons.add(r);
                continue;
            }
        }
        const out = hook(spec.leaf, 'condition', '$', {
            natal: { canIndex: spec.stemIndex },
            evalLeaf: (node) => ({
                status: typeof node.starId === 'string' && presentSet.has(node.starId) ? 'MATCH' : 'NO_MATCH',
            }),
        });
        if (!out) {
            return deepFreeze({
                ok: false,
                contract: D3_CONTRACT,
                vectorId,
                status: 'NOT_EVALUABLE',
                mergedResult: 'UNRESOLVED',
                raisesConflictReason: null,
                reasonCode: 'NON_HOA_LEAF_OUT_OF_D3_SCOPE',
                reasons: ['NON_HOA_LEAF_OUT_OF_D3_SCOPE'],
                perProfileStatus: {},
                publication: 'WITHHELD',
                interpretationAllowed: false,
                proseAllowed: false,
            });
        }
        perProfileStatus[pid] = out.status;
        for (const r of out.detail?.reasons ?? []) {
            collectedReasons.add(r);
        }
    }

    const comparativeStatus = {};
    if (layer === 'NATAL' && !hasLexicalOrHuaXGuard) {
        for (const compId of Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES)) {
            comparativeStatus[compId] = evaluateLeafOnComparativeTable(
                compId,
                spec.stemIndex,
                spec.leaf,
                presentSet,
            ).status;
        }
    }

    const includeComparative = spec.includeComparative === true || raw.includeComparative === true;
    const statusPool = includeComparative
        ? [...Object.values(perProfileStatus), ...Object.values(comparativeStatus)]
        : Object.values(perProfileStatus);
    const distinctStatuses = [...new Set(statusPool)];

    let mergedResult;
    let raisesConflictReason = null;
    if (distinctStatuses.length === 1) {
        mergedResult = distinctStatuses[0];
    } else {
        mergedResult = 'UNRESOLVED';
        raisesConflictReason = 'TU_HOA_PROFILE_DEPENDENT';
        collectedReasons.add('TU_HOA_PROFILE_DEPENDENT');
    }

    const comparativeDriftDisputed =
        Object.keys(comparativeStatus).length > 0 &&
        new Set([...Object.values(perProfileStatus), ...Object.values(comparativeStatus)]).size > 1;

    const reasons = [...collectedReasons].sort();

    return deepFreeze({
        ok: true,
        contract: D3_CONTRACT,
        vectorId,
        cellKey: typeof raw.cellKey === 'string' ? raw.cellKey : null,
        layer,
        status: mergedResult,
        mergedResult,
        raisesConflictReason,
        reasonCode: raisesConflictReason ?? (mergedResult === 'UNRESOLVED' ? reasons[0] ?? 'UNRESOLVED' : null),
        reasons,
        perProfileStatus,
        comparativeStatus,
        comparativeDriftDisputed,
        profileSetSha256: profileSetIdentity().profileSetSha256,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
    });
}
