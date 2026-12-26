// Phase D / Phase 4 Shared Runtime: Two-Regime 60 Tinh Hệ Evaluator (`MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01`).
// Strictly self-contained under backend/src/knowledge/semantics/ (zero private module imports).
// Enforces fail-closed authority gating, Regime D-A (Nam Phái Toàn Thư W1/J2 verified non-falsified spans),
// Regime D-B (clean-room controlled derived relational system, explicitTrungChauPrintVerified: false),
// SB_ZZ quarantine, 0/60 unvarianted lock on phu_mau/no_boc/huynh_de, zero scoring/netting/winner selection,
// and deep relational synthesis (4-zone catalysts/breakers, natal L-10 Tứ Hóa, triad/opposite/Mệnh-Thân/VCD transformations).

import { types } from 'node:util';
import { convertB3, isB3LunarYearUncertain } from '../../../calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../../engine/constants.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { branchIndexRelations } from '../../../engine/palaceRelation.js';
import { getStarById, listCatalogStars } from '../../../engine/starCatalog.js';
import { wrapIndex } from '../../../engine/starNames.js';
import { calculateTuVi } from '../../../engine/tuviRules.mjs';
import tuHoaMap from '../../../data/tuHoaMap.json' with { type: 'json' };
import tuviRing from '../../../data/tuviRing.json' with { type: 'json' };
import phuRing from '../../../data/phuRing.json' with { type: 'json' };
import v3ReleaseArtifact from '../../v3Release/v3-release.v1.json' with { type: 'json' };
import supportingStarReleaseArtifact from '../../stars/supporting-star-release.v1.json' with { type: 'json' };
import { isPlainRecord, ownData, snapshotData } from '../plainSnapshot.js';
import { COMBINED_AUTHORITY_MODE, activeDecisions, inspectAuthority } from '../domainContracts/authority.js';
import { DK } from '../domainContracts/contracts.js';
import sharedData from './sharedTinhHeData.json' with { type: 'json' };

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

export const SHARED_TINH_HE_SCHEMA = 'b3.shared.trung-chau-60-runtime/1';
export const DEEP_RELATIONAL_SCHEMA = 'b3.shared.tinh-he-60-deep-relational/1';
export const DEEP_SUMMARY_SCHEMA = 'b3.shared.tinh-he-60-deep-summary/1';
export const REQUIRED_TINH_HE_DECISION_KEY = DK.OD_TINHHE_DERIVED_01;
export const REGIME_DA_SOURCE_ATTRIBUTION = 'Nam Phái / Tử Vi Đẩu Số Toàn Thư (W1/J2)';
export const REGIME_DB_TYPED_BADGE_VI =
    'Hệ trục sao đối xung – tam hợp (suy dẫn cấu trúc có kiểm soát; chưa đối chiếu bản in Trung Châu Phái)';

export const PRIORITIZED_TINH_HE_PALACES = Object.freeze([
    'menh',
    'than',
    'quan_loc',
    'tai_bach',
    'phuc_duc',
    'phu_the',
    'thien_di',
]);

export const PRIORITIZED_CANONICAL_PALACES = Object.freeze([
    'menh',
    'quan_loc',
    'tai_bach',
    'phuc_duc',
    'phu_the',
    'thien_di',
]);

export const UNVARIANTED_SECONDARY_PALACES = Object.freeze([
    'phu_mau',
    'no_boc',
    'huynh_de',
]);

export const SECONDARY_CONTRACT_BOUNDED_FILTERS = deepFreeze({
    tu_tuc: ['thien_dong', 'thai_am', 'thien_phu', 'that_sat', 'pha_quan', 'tham_lang'],
    dien_trach: ['thien_phu', 'thai_am', 'vu_khuc', 'pha_quan', 'tham_lang'],
    tat_ach: ['liem_trinh', 'that_sat', 'thien_luong', 'thai_duong', 'thai_am', 'cu_mon'],
});

const SECONDARY_POLICY_BOUNDARIES = Object.freeze({
    tu_tuc: 'NEVER_CERTAIN_FERTILITY_PREDICTION_AND_NEVER_APPLY_D5_S1B_CHILD_COUNTS',
    dien_trach: 'STRUCTURAL_ESTATE_AND_TREASURY_DISCIPLINE_ONLY_WITHHELD',
    tat_ach: 'NON_DIAGNOSTIC_STRUCTURAL_CONSTITUTION_CLASSIFIER_ONLY_NEVER_MEDICAL_CLAIM',
});

export const DEEP_RELATIONAL_CATALYSTS = Object.freeze([
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
    'thien_khoi',
    'thien_viet',
    'loc_ton',
    'thien_ma',
]);

export const DEEP_RELATIONAL_BREAKER_STARS = Object.freeze([
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
    'dia_khong',
    'dia_kiep',
]);

export const DEEP_RELATIONAL_BREAKER_MARKERS = Object.freeze([
    'isTuan',
    'isTriet',
]);

const CATALYST_SET = new Set(DEEP_RELATIONAL_CATALYSTS);
const BREAKER_STAR_SET = new Set(DEEP_RELATIONAL_BREAKER_STARS);

export const L10_TU_HOA_SLOTS = Object.freeze([
    'hoa_loc',
    'hoa_quyen',
    'hoa_khoa',
    'hoa_ky',
]);

// Exact L-10 natal Tứ Hóa consensus across all B3 pinned profiles and extended secondary comparative tables.
// Six stem slots are strictly UNRESOLVED_DISPUTED_STEM and never pick a winning carrier star.
export const L10_DISPUTED_STEM_SLOTS = deepFreeze({
    'Mậu:hoa_khoa': {
        stemName: 'Mậu',
        hoaSlot: 'hoa_khoa',
        disputeScope: 'EXTENDED_SECONDARY_SCHOOL_DISPUTE',
        candidateCarrierStarIds: ['huu_bat', 'thai_duong'],
    },
    'Canh:hoa_khoa': {
        stemName: 'Canh',
        hoaSlot: 'hoa_khoa',
        disputeScope: 'B3_D3_PROFILE_DISPUTE',
        candidateCarrierStarIds: ['thai_am', 'thien_dong', 'thien_phu'],
    },
    'Canh:hoa_ky': {
        stemName: 'Canh',
        hoaSlot: 'hoa_ky',
        disputeScope: 'B3_D3_PROFILE_DISPUTE',
        candidateCarrierStarIds: ['thai_am', 'thien_dong', 'thien_tuong'],
    },
    'Tân:hoa_quyen': {
        stemName: 'Tân',
        hoaSlot: 'hoa_quyen',
        disputeScope: 'B3_D3_PROFILE_DISPUTE',
        candidateCarrierStarIds: ['thai_duong', 'thien_luong'],
    },
    'Nhâm:hoa_khoa': {
        stemName: 'Nhâm',
        hoaSlot: 'hoa_khoa',
        disputeScope: 'B3_D3_PROFILE_DISPUTE',
        candidateCarrierStarIds: ['ta_phu', 'thien_phu'],
    },
    'Quý:hoa_khoa': {
        stemName: 'Quý',
        hoaSlot: 'hoa_khoa',
        disputeScope: 'EXTENDED_SECONDARY_SCHOOL_DISPUTE',
        candidateCarrierStarIds: ['thai_am', 'thai_duong'],
    },
});

const L10_UNANIMOUS_ROWS_BY_STEM = deepFreeze({
    Giáp: ['liem_trinh', 'pha_quan', 'vu_khuc', 'thai_duong'],
    Ất: ['thien_co', 'thien_luong', 'tu_vi', 'thai_am'],
    Bính: ['thien_dong', 'thien_co', 'van_xuong', 'liem_trinh'],
    Đinh: ['thai_am', 'thien_dong', 'thien_co', 'cu_mon'],
    Mậu: ['tham_lang', 'thai_am', null, 'thien_co'],
    Kỷ: ['vu_khuc', 'tham_lang', 'thien_luong', 'van_khuc'],
    Canh: ['thai_duong', 'vu_khuc', null, null],
    Tân: ['cu_mon', null, 'van_khuc', 'van_xuong'],
    Nhâm: ['thien_luong', 'tu_vi', null, 'vu_khuc'],
    Quý: ['pha_quan', 'cu_mon', null, 'tham_lang'],
});

export const TRIAD_ARCHETYPE_GROUPS = deepFreeze([
    { groupId: 'TU_PHU_VU_TUONG', labelVi: 'Tử–Phủ–Vũ–Tướng', members: ['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong', 'liem_trinh'] },
    { groupId: 'SAT_PHA_THAM', labelVi: 'Sát–Phá–Tham', members: ['that_sat', 'pha_quan', 'tham_lang'] },
    { groupId: 'CO_NGUYET_DONG_LUONG', labelVi: 'Cơ–Nguyệt–Đồng–Lương', members: ['thien_co', 'thai_am', 'thien_dong', 'thien_luong'] },
    { groupId: 'CU_NHAT', labelVi: 'Cự–Nhật', members: ['thai_duong', 'cu_mon'] },
]);

const TRIAD_ARCHETYPE_SETS = TRIAD_ARCHETYPE_GROUPS.map((g) => ({
    ...g,
    memberSet: new Set(g.members),
}));

export const SYS_55_UNIQUE_VACUUM_ID = 'SYS_55_thai_duong_cu_mon_寅申';
export const ORBIT_6_SELF_REFLECTED_IDS = Object.freeze([
    'SYS_53_thai_am_thien_dong_子午',
    'SYS_54_tham_lang_vu_khuc_丑未',
    'SYS_55_thai_duong_cu_mon_寅申',
    'SYS_58_thien_co_thien_luong_辰戌',
]);
const ORBIT_6_SELF_REFLECTED_SET = new Set(ORBIT_6_SELF_REFLECTED_IDS);

export const SHARED_TINH_HE_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: SHARED_TINH_HE_SCHEMA,
    contractId: 'MDC-TINHHE-DERIVED/1',
    requiredDecisionKey: REQUIRED_TINH_HE_DECISION_KEY,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    explicitTrungChauPrintVerified: false,
    sbZzQuarantined: true,
    drT20Open: true,
    tsv02Open: true,
    borrowedStarsMutateOccupancy: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
});

const BRANCH_VN_1_TO_12 = Object.freeze([
    '', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi',
]);
const BRANCH_ID_BY_VN = new Map(BRANCH_VN_1_TO_12.slice(1).map((name, idx) => [name, idx + 1]));
const VALID_PALACE_IDS = new Set([...PALACE_FUNCTION_ORDER, 'than']);
const PRIORITIZED_SET = new Set(PRIORITIZED_TINH_HE_PALACES);
const UNVARIANTED_SET = new Set(UNVARIANTED_SECONDARY_PALACES);

const ALL_CATALOG_STARS = listCatalogStars();
const ALL_CATALOG_VN_TO_ID = new Map(ALL_CATALOG_STARS.map((s) => [s.displayName, s.starId]));
const MAJOR_CATALOG = ALL_CATALOG_STARS.filter((s) => s.category === 'chinh_tinh');
const VN_TO_MAJOR_ID = new Map(MAJOR_CATALOG.map((s) => [s.displayName, s.starId]));

// Verify L-10 consensus matrix against runtime tuHoaMap.json at load (fail-closed if drifted)
for (let stemIdx = 0; stemIdx < THIEN_CAN.length; stemIdx += 1) {
    const stemName = THIEN_CAN[stemIdx];
    const runtimeNames = tuHoaMap[String(stemIdx)];
    const consensusRow = L10_UNANIMOUS_ROWS_BY_STEM[stemName];
    if (!Array.isArray(runtimeNames) || runtimeNames.length !== 4 || !Array.isArray(consensusRow)) {
        throw new Error(`SHARED_TINH_HE_L10_STEM_INTEGRITY_ERROR:${stemName}`);
    }
    for (let slotIdx = 0; slotIdx < 4; slotIdx += 1) {
        const slot = L10_TU_HOA_SLOTS[slotIdx];
        const runtimeStarId = ALL_CATALOG_VN_TO_ID.get(runtimeNames[slotIdx]);
        const disputedSpec = L10_DISPUTED_STEM_SLOTS[`${stemName}:${slot}`];
        if (!runtimeStarId || runtimeStarId === 'that_sat') {
            throw new Error(`SHARED_TINH_HE_L10_CARRIER_INVALID:${stemName}:${slot}`);
        }
        if (disputedSpec) {
            if (
                consensusRow[slotIdx] !== null
                || !disputedSpec.candidateCarrierStarIds.includes(runtimeStarId)
                || disputedSpec.candidateCarrierStarIds.includes('that_sat')
            ) {
                throw new Error(`SHARED_TINH_HE_L10_DISPUTED_PARITY_ERROR:${stemName}:${slot}`);
            }
        } else if (consensusRow[slotIdx] !== runtimeStarId) {
            throw new Error(`SHARED_TINH_HE_L10_UNANIMOUS_PARITY_ERROR:${stemName}:${slot}`);
        }
    }
}

// Precompute canonical 14-major placement tables across all 12 Tử Vi branch positions (1..12)
const CANONICAL_SEATS_BY_TUVI = Array.from({ length: 13 }, () => null);
for (let tv = 1; tv <= 12; tv += 1) {
    const tp = wrapIndex(18 - tv);
    const seats = Array.from({ length: 13 }, () => []);
    for (let i = 0; i < 12; i += 1) {
        if (tuviRing[i]) {
            const b = wrapIndex(tv - i);
            seats[b].push(VN_TO_MAJOR_ID.get(tuviRing[i]));
        }
        if (phuRing[i]) {
            const b = wrapIndex(tp + i);
            seats[b].push(VN_TO_MAJOR_ID.get(phuRing[i]));
        }
    }
    for (let b = 1; b <= 12; b += 1) seats[b].sort();
    CANONICAL_SEATS_BY_TUVI[tv] = deepFreeze(seats);
}

function parsePoleGeometry(rawText) {
    const m = /^tuVi=([^|]+)\|seat=([^|]+)\|opp=([^|]+)\|extEmpty=(\d+)$/.exec(String(rawText ?? ''));
    if (!m) return null;
    const tuViBranchId = BRANCH_ID_BY_VN.get(m[1]) ?? 0;
    const seatBranchId = BRANCH_ID_BY_VN.get(m[2]) ?? 0;
    const oppBranchId = BRANCH_ID_BY_VN.get(m[3]) ?? 0;
    const extEmptyCount = Number(m[4]);
    if (!tuViBranchId || !seatBranchId || !oppBranchId) return null;
    return { tuViBranchId, seatBranchId, oppBranchId, extEmptyCount };
}

// Build bijective (tuViBranchId, seatBranchId) -> system / VCD index
const CELL_INDEX = new Map();
const SYSTEM_BY_ID = new Map();
const SYSTEM_BY_SHORT_CODE = new Map();
const VCD_BY_ID = new Map();

for (const sys of sharedData.systems) {
    const poleA = parsePoleGeometry(sys.poleA.poleGeometry);
    const poleB = parsePoleGeometry(sys.poleB.poleGeometry);
    if (!poleA || !poleB) throw new Error(`SHARED_TINH_HE_INVALID_POLE:${sys.systemId}`);
    const entry = deepFreeze({
        ...sys,
        poleAGeometry: poleA,
        poleBGeometry: poleB,
        isDualStar: sys.hostKind === 'DUAL_HOST',
        isVacuum: sys.systemId === SYS_55_UNIQUE_VACUUM_ID,
        isOrbit6SelfReflected: ORBIT_6_SELF_REFLECTED_SET.has(sys.systemId),
    });
    SYSTEM_BY_ID.set(entry.systemId, entry);
    SYSTEM_BY_SHORT_CODE.set(entry.shortCode, entry);
    CELL_INDEX.set(`${poleA.tuViBranchId}:${poleA.seatBranchId}`, { kind: 'STAR_SYSTEM', pole: 'poleA', entry, poleGeometry: poleA });
    CELL_INDEX.set(`${poleB.tuViBranchId}:${poleB.seatBranchId}`, { kind: 'STAR_SYSTEM', pole: 'poleB', entry, poleGeometry: poleB });
}

for (const ax of sharedData.vcdAxes) {
    const poleA = parsePoleGeometry(ax.poleA.poleGeometry);
    const poleB = parsePoleGeometry(ax.poleB.poleGeometry);
    if (!poleA || !poleB) throw new Error(`SHARED_TINH_HE_INVALID_VCD_POLE:${ax.vcdSystemId}`);
    const entry = deepFreeze({ ...ax, poleAGeometry: poleA, poleBGeometry: poleB });
    VCD_BY_ID.set(entry.vcdSystemId, entry);
    CELL_INDEX.set(`${poleA.tuViBranchId}:${poleA.seatBranchId}`, { kind: 'VCD_AXIS', pole: 'poleA', entry, poleGeometry: poleA });
    CELL_INDEX.set(`${poleB.tuViBranchId}:${poleB.seatBranchId}`, { kind: 'VCD_AXIS', pole: 'poleB', entry, poleGeometry: poleB });
}

if (CELL_INDEX.size !== 144 || SYSTEM_BY_ID.size !== 60 || VCD_BY_ID.size !== 12) {
    throw new Error('SHARED_TINH_HE_BIJECTION_INTEGRITY_ERROR');
}

// Read-only clean-room index of already-released V3 major×palace candidate IDs & supporting-star release IDs
const RELEASED_V3_BY_STAR_PALACE = new Map();
for (const cand of v3ReleaseArtifact?.candidates ?? []) {
    if (cand?.publication !== 'released') continue;
    const starId = cand?.publicContent?.starId;
    const palace = cand?.publicContent?.palace;
    if (typeof starId !== 'string' || typeof palace !== 'string') continue;
    const key = `${starId}:${palace}`;
    if (!RELEASED_V3_BY_STAR_PALACE.has(key)) RELEASED_V3_BY_STAR_PALACE.set(key, []);
    RELEASED_V3_BY_STAR_PALACE.get(key).push(cand.candidateId);
}
for (const list of RELEASED_V3_BY_STAR_PALACE.values()) list.sort();

const RELEASED_SUPPORTING_STAR_IDS = new Set(
    (supportingStarReleaseArtifact?.stars ?? [])
        .filter((s) => s?.publication === 'released' && typeof s?.starId === 'string')
        .map((s) => s.starId),
);

const SPOOF_OPTION_PATTERN = /adopted|approved|allow|mutat|bypass|override|grant|releas|verif|spoof|winner/i;
const ALLOWED_EVAL_OPTIONS = new Set(['authority', 'palaceId']);
const ALLOWED_DEEP_EVAL_OPTIONS = new Set(['authority', 'palaceId', 'tuHoaContext', 'formations']);
const ALLOWED_DEEP_RELATIONAL_OPTIONS = new Set(['authority', 'tuHoaContext', 'formations']);

function hasValidTinhHeAuthority(authority) {
    if (authority === null || typeof authority !== 'object' || types.isProxy(authority)) return false;
    try {
        const report = inspectAuthority(authority);
        if (!report || report.adopted !== true || report.simulated !== false) return false;
        if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
        return activeDecisions(authority).has(REQUIRED_TINH_HE_DECISION_KEY);
    } catch {
        return false;
    }
}

function failClosed(status, reasonCode, extra = {}) {
    return deepFreeze({
        ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
        ok: false,
        status,
        reasonCode,
        ...extra,
    });
}

function inspectOptionsSafe(options, allowedKeys) {
    if (options === undefined) {
        return { ok: true, safe: {} };
    }
    if (!isPlainRecord(options)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_OPTIONS' };
    }
    const ownKeys = Reflect.ownKeys(options);
    const safe = {};
    for (const k of ownKeys) {
        if (typeof k !== 'string') {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_OPTIONS' };
        }
        const desc = ownData(options, k);
        if (!desc.found || !desc.data) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'HOSTILE_OPTIONS_ACCESSOR' };
        }
        if (!allowedKeys.has(k)) {
            return {
                ok: false,
                status: 'BLOCKED',
                reasonCode: SPOOF_OPTION_PATTERN.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY',
            };
        }
        safe[k] = desc.value;
    }
    return { ok: true, safe };
}

function resolveChart(rawChartOrBirth) {
    if (rawChartOrBirth === null || typeof rawChartOrBirth !== 'object' || types.isProxy(rawChartOrBirth)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const snap = snapshotData(rawChartOrBirth, {
        nodes: 32768,
        depth: 24,
        keys: 2048,
        string: 16384,
        allowUndefined: true,
        truncate: false,
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const val = snap.value;
    if (
        val.lunarYearUncertain === true
        || val.calendarBoundaryUncertain === true
        || val.lunar?.yearBoundaryUncertain === true
        || val.lunar?.lunarYearUncertain === true
        || val.lunar?.calendarBoundaryUncertain === true
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (
        val.calendar?.certainty === 'BOUNDARY_UNCERTAIN'
        || val.calendarCertainty === 'BOUNDARY_UNCERTAIN'
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_BOUNDARY_UNCERTAIN' };
    }
    if (
        (val.calendarCertainty !== undefined && val.calendarCertainty !== 'COMPUTED')
        || (isPlainRecord(val.calendar) && val.calendar.certainty !== undefined && val.calendar.certainty !== 'COMPUTED')
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }

    const isBirthInputLike =
        Object.hasOwn(val, 'day')
        && Object.hasOwn(val, 'month')
        && Object.hasOwn(val, 'year')
        && Object.hasOwn(val, 'gender')
        && (
            Object.hasOwn(val, 'hour')
            || val.hourUnknown === true
            || val.hourCertainty === 'HOUR_UNKNOWN'
            || val.hourStatus === 'HOUR_UNKNOWN'
        )
        && !Object.hasOwn(val, 'palaces');

    if (isBirthInputLike) {
        const { day, month, year, hour, gender, hourUnknown, hourCertainty, hourStatus } = val;
        if (![day, month, year, gender].every(Number.isSafeInteger) || ![1, -1].includes(gender)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        if (isB3LunarYearUncertain({ day, month, year })) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        const b3 = convertB3({ day, month, year });
        if (!b3.ok) return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        if (b3.calendar?.certainty !== 'COMPUTED') {
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: b3.calendar?.certainty === 'BOUNDARY_UNCERTAIN'
                    ? 'CALENDAR_BOUNDARY_UNCERTAIN'
                    : 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            };
        }
        if (b3.lunar?.isLeapMonth === true && b3.lunar?.lunarDay === 15) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
        }
        if (
            hourUnknown === true
            || hourCertainty === 'HOUR_UNKNOWN'
            || hourStatus === 'HOUR_UNKNOWN'
            || hour === null
            || hour === undefined
            || hour === 'HOUR_UNKNOWN'
        ) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'HOUR_UNKNOWN' };
        }
        if (!Number.isSafeInteger(hour) || hour < 0 || hour > 23) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        if (hour === 23) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' };
        }
        const ld = b3.lunar;
        const tv = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
        const normalized = normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name: '', day, month, year, hour, gender } });
        if (!normalized.ok) return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED' };
        return { ok: true, chart: normalized };
    }

    if (
        val.hourUnknown === true
        || val.hourCertainty === 'HOUR_UNKNOWN'
        || val.hourStatus === 'HOUR_UNKNOWN'
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'HOUR_UNKNOWN' };
    }

    if (val.ok !== true || !Array.isArray(val.palaces) || val.palaces.length !== 12) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    let thanCount = 0;
    for (const p of val.palaces) {
        if (
            !isPlainRecord(p)
            || !Number.isInteger(p.branchId)
            || p.branchId < 1
            || p.branchId > 12
            || seenBranches.has(p.branchId)
            || typeof p.functionId !== 'string'
            || !VALID_PALACE_IDS.has(p.functionId)
            || p.functionId === 'than'
            || seenFunctions.has(p.functionId)
            || !Array.isArray(p.stars)
            || (p.goodStars !== undefined && !Array.isArray(p.goodStars))
            || (p.badStars !== undefined && !Array.isArray(p.badStars))
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
        for (const s of p.stars) {
            if (!isPlainRecord(s) || typeof s.starId !== 'string') {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
            }
        }
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
        if (p.isThan === true) thanCount += 1;
    }
    if (seenBranches.size !== 12 || seenFunctions.size !== 12 || thanCount !== 1) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    if (val.lunar !== undefined) {
        if (
            !isPlainRecord(val.lunar)
            || !Number.isInteger(val.lunar.canIndex)
            || val.lunar.canIndex < 0
            || val.lunar.canIndex > 9
            || !Number.isInteger(val.lunar.chiIndex)
            || val.lunar.chiIndex < 1
            || val.lunar.chiIndex > 12
            || (val.lunar.isLeapMonth !== undefined && typeof val.lunar.isLeapMonth !== 'boolean')
            || (val.lunar.lunarDay !== undefined
                && (!Number.isInteger(val.lunar.lunarDay) || val.lunar.lunarDay < 1 || val.lunar.lunarDay > 30))
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
    }
    if (
        (isPlainRecord(val.lunar) && ((val.lunar.isLeapMonth === true && val.lunar.lunarDay === 15) || val.lunar.leapMonthDay === 15))
        || (isPlainRecord(val.calendar) && val.calendar.leapDay15 === true)
        || (isPlainRecord(val.input) && ((val.input.isLeapMonth === true && val.input.lunarDay === 15) || val.input.leapMonthDay === 15))
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
    }
    if (isPlainRecord(val.input)) {
        const { day, month, year, hour, hourUnknown, hourCertainty, hourStatus } = val.input;
        if (Number.isSafeInteger(day) && Number.isSafeInteger(month) && Number.isSafeInteger(year)) {
            if (isB3LunarYearUncertain({ day, month, year })) {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return {
                    ok: false,
                    status: 'UNRESOLVED',
                    reasonCode: b3.calendar?.certainty === 'BOUNDARY_UNCERTAIN'
                        ? 'CALENDAR_BOUNDARY_UNCERTAIN'
                        : 'CALENDAR_CERTAINTY_NOT_COMPUTED',
                };
            }
            if (b3.lunar?.isLeapMonth === true && b3.lunar?.lunarDay === 15) {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
            }
        }
        if (
            hourUnknown === true
            || hourCertainty === 'HOUR_UNKNOWN'
            || hourStatus === 'HOUR_UNKNOWN'
            || (Object.hasOwn(val.input, 'hour') && (hour === null || hour === 'HOUR_UNKNOWN'))
        ) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'HOUR_UNKNOWN' };
        }
        if (
            Object.hasOwn(val.input, 'hour')
            && hour !== null
            && hour !== undefined
            && hour !== 'HOUR_UNKNOWN'
            && !Number.isSafeInteger(hour)
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
        if (hour === 23) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' };
        }
    }
    return { ok: true, chart: val };
}

function findTuViBranch(chart) {
    for (const p of chart.palaces) {
        if (Array.isArray(p.stars) && p.stars.some((s) => s?.starId === 'tu_vi' && s?.category === 'chinh_tinh')) {
            return p.branchId;
        }
    }
    return null;
}

function parseTuHoaContext(rawTuHoaContext, chart) {
    if (rawTuHoaContext === undefined || rawTuHoaContext === null) {
        return { ok: true, provided: false, natalObj: null };
    }
    if (types.isProxy(rawTuHoaContext)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_TU_HOA_CONTEXT' };
    }
    const snap = snapshotData(rawTuHoaContext, {
        nodes: 16384,
        depth: 16,
        keys: 1024,
        string: 16384,
        allowUndefined: true,
        truncate: false,
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_TU_HOA_CONTEXT' };
    }
    const ctx = snap.value;
    if (
        (ctx.timing !== undefined && ctx.timing !== 'NATAL')
        || (ctx.layer !== undefined && ctx.layer !== 'NATAL')
        || ctx.nonNatal === true
    ) {
        return { ok: false, status: 'WITHHELD', reasonCode: 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10' };
    }
    if (ctx.ok === false) {
        return {
            ok: false,
            status: typeof ctx.status === 'string' ? ctx.status : 'BLOCKED',
            reasonCode: typeof ctx.reasonCode === 'string' ? ctx.reasonCode : 'TU_HOA_CONTEXT_NOT_OK',
        };
    }
    const natalObj = isPlainRecord(ctx.natalTuHoaAndSongLoc) ? ctx.natalTuHoaAndSongLoc : ctx;
    if (
        (natalObj.timing !== undefined && natalObj.timing !== 'NATAL')
        || (natalObj.layer !== undefined && natalObj.layer !== 'NATAL')
    ) {
        return { ok: false, status: 'WITHHELD', reasonCode: 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10' };
    }
    const chartStem = chart?.lunar?.canIndex;
    if (
        Number.isInteger(natalObj.birthYearStemIndex)
        && Number.isInteger(chartStem)
        && natalObj.birthYearStemIndex !== chartStem
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'TU_HOA_STEM_MISMATCH' };
    }
    return { ok: true, provided: true, natalObj };
}

function parseFormationsContext(rawFormations) {
    if (rawFormations === undefined || rawFormations === null) {
        return { ok: true, provided: false, items: [] };
    }
    if (types.isProxy(rawFormations)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FORMATIONS_CONTEXT' };
    }
    const snap = snapshotData(rawFormations, {
        nodes: 16384,
        depth: 12,
        keys: 1024,
        string: 8192,
        allowUndefined: true,
        truncate: false,
    });
    if (!snap.ok) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FORMATIONS_CONTEXT' };
    }
    const val = snap.value;
    if (!Array.isArray(val) && !isPlainRecord(val)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FORMATIONS_CONTEXT' };
    }
    let rawList = [];
    if (Array.isArray(val)) {
        rawList = val;
    } else if (Array.isArray(val.results)) {
        rawList = val.results;
    } else if (Array.isArray(val.formations)) {
        rawList = val.formations;
    } else if (Array.isArray(val.matchedFormationIds)) {
        rawList = val.matchedFormationIds.map((id) => ({ formationId: id, matched: true }));
    }

    const items = [];
    for (const item of rawList) {
        if (typeof item === 'string') {
            items.push({ formationId: item, matched: true, branchIds: [], palaceIds: [] });
            continue;
        }
        if (!isPlainRecord(item)) continue;
        const fid = item.definitionId ?? item.formationId ?? item.combinationId ?? item.id ?? null;
        if (typeof fid !== 'string' || fid.length === 0) continue;
        const matched =
            item.matched === true
            || item.status === 'MATCH'
            || item.status === 'APPLIES'
            || item.intrinsicResult === 'APPLIES';
        if (!matched) continue;
        const branchIds = Array.isArray(item.branchIds)
            ? item.branchIds.filter((b) => Number.isInteger(b) && b >= 1 && b <= 12)
            : Number.isInteger(item.branchId) ? [item.branchId] : [];
        const palaceIds = [
            ...(Array.isArray(item.palaceIds) ? item.palaceIds : []),
            ...(Array.isArray(item.matchedPalaces) ? item.matchedPalaces : []),
            ...(typeof item.palaceId === 'string' ? [item.palaceId] : []),
            ...(typeof item.anchorPalaceId === 'string' ? [item.anchorPalaceId] : []),
        ].filter((p) => typeof p === 'string');
        items.push({ formationId: fid, matched: true, branchIds, palaceIds });
    }
    return { ok: true, provided: true, items };
}

function hasMarker(palace, markerKey) {
    if (!palace) return false;
    if (markerKey === 'isTuan') {
        return Boolean(
            palace.isTuan === true
            || (Array.isArray(palace.stars) && palace.stars.some((s) => s?.starId === 'tuan')),
        );
    }
    if (markerKey === 'isTriet') {
        return Boolean(
            palace.isTriet === true
            || (Array.isArray(palace.stars) && palace.stars.some((s) => s?.starId === 'triet')),
        );
    }
    return false;
}

function collectCatalystsAndBreakers(chart, branchId, definingStars, oppositeStars) {
    const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const rel = branchIndexRelations(branchId);
    const zoneBranchMap = {
        host: [branchId],
        opposite: [rel.xungChieu],
        tam_hop: [...rel.tamHop],
        flanking: [...rel.giap],
    };

    const zones = {};
    const catalystHits = [];
    const breakerHits = [];

    for (const [zoneName, branches] of Object.entries(zoneBranchMap)) {
        const zoneCatalysts = [];
        const zoneBreakers = [];
        for (const b of branches) {
            const p = byBranch.get(b);
            if (!p) continue;
            for (const s of p.stars ?? []) {
                if (!s || typeof s.starId !== 'string') continue;
                if (CATALYST_SET.has(s.starId)) {
                    zoneCatalysts.push(s.starId);
                    catalystHits.push({ starId: s.starId, zone: zoneName, branchId: b, functionId: p.functionId });
                }
                if (BREAKER_STAR_SET.has(s.starId)) {
                    zoneBreakers.push(s.starId);
                    breakerHits.push({ id: s.starId, kind: 'star', zone: zoneName, branchId: b, functionId: p.functionId });
                }
            }
            for (const mk of DEEP_RELATIONAL_BREAKER_MARKERS) {
                if (hasMarker(p, mk)) {
                    zoneBreakers.push(mk);
                    breakerHits.push({ id: mk, kind: 'marker', zone: zoneName, branchId: b, functionId: p.functionId });
                }
            }
        }
        zones[zoneName] = {
            branches: [...branches],
            catalysts: uniqueSorted(zoneCatalysts),
            breakers: uniqueSorted(zoneBreakers),
        };
    }

    catalystHits.sort((a, b) => compareStrings(`${a.zone}:${a.starId}:${a.branchId}`, `${b.zone}:${b.starId}:${b.branchId}`));
    breakerHits.sort((a, b) => compareStrings(`${a.zone}:${a.id}:${a.branchId}`, `${b.zone}:${b.id}:${b.branchId}`));

    const allCatalystsTptc = uniqueSorted([
        ...zones.host.catalysts,
        ...zones.opposite.catalysts,
        ...zones.tam_hop.catalysts,
    ]);
    const allBreakersTptc = uniqueSorted([
        ...zones.host.breakers,
        ...zones.opposite.breakers,
        ...zones.tam_hop.breakers,
    ]);
    const allCatalystsAllZones = uniqueSorted([
        ...allCatalystsTptc,
        ...zones.flanking.catalysts,
    ]);
    const allBreakersAllZones = uniqueSorted([
        ...allBreakersTptc,
        ...zones.flanking.breakers,
    ]);

    const tptcCatSet = new Set(allCatalystsTptc);
    const flankCatSet = new Set(zones.flanking.catalysts);
    const classifyPair = (a, b) => {
        const hasA = tptcCatSet.has(a);
        const hasB = tptcCatSet.has(b);
        const flankA = flankCatSet.has(a);
        const flankB = flankCatSet.has(b);
        return {
            inTptc: hasA && hasB ? 'PAIR_COMPLETE' : (hasA || hasB) ? 'SINGLETON' : 'ABSENT',
            inFlanking: flankA && flankB ? 'FLANKING_PAIR' : (flankA || flankB) ? 'SINGLE_FLANK' : 'ABSENT',
        };
    };

    const thamOnAxis = definingStars.includes('tham_lang') || oppositeStars.includes('tham_lang');
    const tptcBrkSet = new Set(allBreakersTptc);
    const hoaLinhPresent = ['hoa_tinh', 'linh_tinh'].filter((id) => tptcBrkSet.has(id));
    const exclusionBreakers = ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'isTuan', 'isTriet'].filter((id) => tptcBrkSet.has(id));

    return {
        zones,
        zoneHits: {
            catalysts: catalystHits,
            breakers: breakerHits,
        },
        allCatalystsTptc,
        allBreakersTptc,
        allCatalystsAllZones,
        allBreakersAllZones,
        pairChecks: {
            taPhuHuuBat: classifyPair('ta_phu', 'huu_bat'),
            vanXuongVanKhuc: classifyPair('van_xuong', 'van_khuc'),
            thienKhoiThienViet: classifyPair('thien_khoi', 'thien_viet'),
            hoaLinhTham: {
                thamLangOnAxis: thamOnAxis,
                martialStarsPresent: hoaLinhPresent,
                synergyCandidate: thamOnAxis && hoaLinhPresent.length > 0,
                exclusionBreakersPresent: exclusionBreakers,
                exclusionTriggered: thamOnAxis && hoaLinhPresent.length > 0 && exclusionBreakers.length > 0,
            },
        },
        coexistence: {
            hasCatalysts: allCatalystsAllZones.length > 0,
            hasBreakers: allBreakersAllZones.length > 0,
            simultaneousPresence: allCatalystsAllZones.length > 0 && allBreakersAllZones.length > 0,
            bothSidesKept: true,
            netting: false,
            scoring: 'NONE',
            winner: null,
        },
    };
}

function computeNatalTuHoaL10(chart, branchId, parsedTuHoa) {
    const rel = branchIndexRelations(branchId);
    const tamHopSet = new Set(rel.tamHop);
    const flankingSet = new Set(rel.giap);
    const zoneOfBranch = (b) => {
        if (b === branchId) return 'host';
        if (b === rel.xungChieu) return 'opposite';
        if (tamHopSet.has(b)) return 'tam_hop';
        if (flankingSet.has(b)) return 'flanking';
        return 'external';
    };

    // Index every non-tu_hoa, non-marker catalog star on the chart
    const starLocation = new Map();
    for (const p of chart.palaces) {
        for (const s of p.stars ?? []) {
            if (!s || typeof s.starId !== 'string') continue;
            if (s.category === 'tu_hoa' || s.category === 'marker') continue;
            starLocation.set(s.starId, {
                starId: s.starId,
                starCategory: s.category ?? (getStarById(s.starId)?.category ?? null),
                branchId: p.branchId,
                branchName: DIA_CHI[p.branchId],
                functionId: p.functionId,
                zone: zoneOfBranch(p.branchId),
            });
        }
    }

    const stemIndex = Number.isInteger(chart.lunar?.canIndex) ? chart.lunar.canIndex : null;
    const stemName = stemIndex !== null ? THIEN_CAN[stemIndex] : null;

    if (stemName === null) {
        return {
            timing: 'NATAL',
            nonNatalMultiPlateStatus: 'WITHHELD',
            stemIndex: null,
            stemName: null,
            status: 'UNRESOLVED_MISSING_NATAL_STEM',
            slots: L10_TU_HOA_SLOTS.map((hoaSlot) => ({
                hoaSlot,
                status: 'UNRESOLVED_MISSING_NATAL_STEM',
                unanimous: false,
                disputed: false,
                carrierStarId: null,
                candidateCarrierStarIds: [],
                disputeScope: null,
                placement: null,
                hitZone: null,
                starCategory: null,
                winner: null,
            })),
            hostIntersections: [],
            oppositeIntersections: [],
            tamHopIntersections: [],
            disputedSlots: [],
            hasDisputedStemSlot: false,
            disputedStemReasonCode: null,
            tuHoaContextProvided: parsedTuHoa.provided,
            tuHoaContextAligned: parsedTuHoa.provided ? true : null,
            songLocContext: null,
            winner: null,
            netting: false,
            scoring: 'NONE',
        };
    }

    const consensusRow = L10_UNANIMOUS_ROWS_BY_STEM[stemName];
    const slots = [];
    const hostIntersections = [];
    const oppositeIntersections = [];
    const tamHopIntersections = [];
    const disputedSlots = [];

    for (let idx = 0; idx < L10_TU_HOA_SLOTS.length; idx += 1) {
        const hoaSlot = L10_TU_HOA_SLOTS[idx];
        const disputedSpec = L10_DISPUTED_STEM_SLOTS[`${stemName}:${hoaSlot}`];
        if (disputedSpec) {
            const candidateZones = uniqueSorted(
                disputedSpec.candidateCarrierStarIds
                    .map((sid) => starLocation.get(sid)?.zone)
                    .filter((z) => z && z !== 'external'),
            );
            const slotObj = {
                hoaSlot,
                status: 'UNRESOLVED_DISPUTED_STEM',
                unanimous: false,
                disputed: true,
                carrierStarId: null,
                candidateCarrierStarIds: [...disputedSpec.candidateCarrierStarIds],
                disputeScope: disputedSpec.disputeScope,
                potentialSystemHitZones: candidateZones,
                placement: null,
                hitZone: null,
                starCategory: null,
                winner: null,
            };
            slots.push(slotObj);
            disputedSlots.push({
                stemName,
                hoaSlot,
                slotKey: `${stemName}:${hoaSlot}`,
                status: 'UNRESOLVED_DISPUTED_STEM',
                disputeScope: disputedSpec.disputeScope,
                candidateCarrierStarIds: [...disputedSpec.candidateCarrierStarIds],
                potentialSystemHitZones: candidateZones,
                winner: null,
            });
        } else {
            const carrierStarId = consensusRow[idx];
            const loc = starLocation.get(carrierStarId) ?? null;
            const hitZone = loc ? loc.zone : null;
            const slotObj = {
                hoaSlot,
                status: 'UNANIMOUS_RESOLVED',
                unanimous: true,
                disputed: false,
                carrierStarId,
                placement: loc ? { branchId: loc.branchId, branchName: loc.branchName, functionId: loc.functionId } : null,
                hitZone,
                starCategory: loc?.starCategory ?? (getStarById(carrierStarId)?.category ?? null),
                winner: null,
            };
            slots.push(slotObj);

            if (loc && (hitZone === 'host' || hitZone === 'opposite' || hitZone === 'tam_hop')) {
                const hitEntry = {
                    hoaSlot,
                    carrierStarId,
                    starCategory: slotObj.starCategory,
                    branchId: loc.branchId,
                    branchName: loc.branchName,
                    functionId: loc.functionId,
                };
                if (hitZone === 'host') hostIntersections.push(hitEntry);
                else if (hitZone === 'opposite') oppositeIntersections.push(hitEntry);
                else tamHopIntersections.push(hitEntry);
            }
        }
    }

    let songLocContext = null;
    if (parsedTuHoa.provided && isPlainRecord(parsedTuHoa.natalObj?.natalStaticSongLoc)) {
        const sl = parsedTuHoa.natalObj.natalStaticSongLoc;
        songLocContext = {
            wnRef: typeof sl.wnRef === 'string' ? sl.wnRef : 'WN-04',
            status: typeof sl.status === 'string' ? sl.status : 'UNRESOLVED',
            geometricRelation: typeof sl.geometricRelation === 'string' ? sl.geometricRelation : 'UNRESOLVED',
            songLocTrungPhungMatched: sl.songLocTrungPhungMatched ?? null,
            minhLocAmLocMatched: sl.minhLocAmLocMatched ?? null,
            bothKept: true,
            netting: false,
        };
    }

    return {
        timing: 'NATAL',
        nonNatalMultiPlateStatus: 'WITHHELD',
        stemIndex,
        stemName,
        status: disputedSlots.length > 0 ? 'PARTIAL_WITH_DISPUTED_STEM_SLOTS' : 'UNANIMOUS_ALL_4_SLOTS',
        slots,
        hostIntersections,
        oppositeIntersections,
        tamHopIntersections,
        disputedSlots,
        hasDisputedStemSlot: disputedSlots.length > 0,
        disputedStemReasonCode: disputedSlots.length > 0 ? 'UNRESOLVED_DISPUTED_STEM' : null,
        tuHoaContextProvided: parsedTuHoa.provided,
        tuHoaContextAligned: parsedTuHoa.provided ? true : null,
        songLocContext,
        winner: null,
        netting: false,
        scoring: 'NONE',
    };
}

function classifyTriadGroups(starIds) {
    const starSet = new Set(starIds);
    const matched = TRIAD_ARCHETYPE_SETS.filter((g) => g.members.some((m) => starSet.has(m)));
    return {
        labelsVi: matched.map((g) => g.labelVi),
        groupIds: matched.map((g) => g.groupId),
    };
}

function summarizeCellAtBranch(chartByBranch, tuViBranchId, branchId) {
    const palace = chartByBranch.get(branchId);
    const cell = CELL_INDEX.get(`${tuViBranchId}:${branchId}`);
    if (!palace || !cell) return null;
    const isVcd = cell.kind === 'VCD_AXIS';
    return {
        branchId,
        branchName: DIA_CHI[branchId],
        functionId: palace.functionId,
        systemId: isVcd ? null : cell.entry.systemId,
        vcdSystemId: isVcd ? cell.entry.vcdSystemId : null,
        majorStars: isVcd ? [] : [...cell.entry.definingStars],
        isVcd,
    };
}

function computeStructuralTransformations(chart, tuViBranchId, branchId, resolvedFunctionPalaceId, isThanOverlay, cell, parsedFormations) {
    const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const rel = branchIndexRelations(branchId);
    const hostSummary = summarizeCellAtBranch(byBranch, tuViBranchId, branchId);
    const oppSummary = summarizeCellAtBranch(byBranch, tuViBranchId, rel.xungChieu);
    const oppCell = CELL_INDEX.get(`${tuViBranchId}:${rel.xungChieu}`);
    const tamForwardSummary = summarizeCellAtBranch(byBranch, tuViBranchId, rel.tamHop[0]);
    const tamBackwardSummary = summarizeCellAtBranch(byBranch, tuViBranchId, rel.tamHop[1]);

    const isVcdHost = cell.kind === 'VCD_AXIS';
    const sys = isVcdHost ? null : cell.entry;
    const ax = isVcdHost ? cell.entry : null;

    let axisPattern;
    if (isVcdHost) axisPattern = 'VCD_OPPOSITE_STRUCTURAL_MIRROR';
    else if (sys.oppositeIsVcd) axisPattern = 'HOST_RADIATING_INTO_OPPOSITE_VCD';
    else if (sys.isDualStar) axisPattern = 'DUAL_HOST_VS_OPPOSITE_COUNTERVECTOR';
    else axisPattern = 'SOLO_HOST_OPPOSITE_TENSION';

    const oppositePole = {
        axisPattern,
        hostSystemId: hostSummary.systemId,
        hostVcdSystemId: hostSummary.vcdSystemId,
        hostMajorStars: hostSummary.majorStars,
        oppositeBranchId: oppSummary.branchId,
        oppositeBranchName: oppSummary.branchName,
        oppositeFunctionId: oppSummary.functionId,
        oppositeSystemId: oppSummary.systemId,
        oppositeVcdSystemId: oppSummary.vcdSystemId,
        oppositeShortCode: oppCell?.kind === 'STAR_SYSTEM' ? oppCell.entry.shortCode : null,
        oppositePole: oppCell?.pole ?? null,
        oppositeMajorStars: oppSummary.majorStars,
        oppositeIsVcd: oppSummary.isVcd,
        isSelfReflectedOrbit6: Boolean(sys?.isOrbit6SelfReflected),
        isVacuumSys55: Boolean(sys?.isVacuum),
    };

    const trinePalaces = [
        { role: 'host', ...hostSummary },
        { role: 'tam_hop_forward', ...tamForwardSummary },
        { role: 'tam_hop_backward', ...tamBackwardSummary },
    ];
    const trineMajorStars = trinePalaces.flatMap((p) => p.majorStars);
    const tptcMajorStars = [...trineMajorStars, ...oppSummary.majorStars];
    const trineClass = classifyTriadGroups(trineMajorStars);
    const tptcClass = classifyTriadGroups(tptcMajorStars);
    const emptyTrinePalaceCount = trinePalaces.filter((p) => p.isVcd).length;
    const externalEmptyTptcCount = [tamForwardSummary, tamBackwardSummary, oppSummary].filter((p) => p.isVcd).length;

    let coherenceKind;
    if (trineClass.groupIds.length === 1 && emptyTrinePalaceCount === 0) {
        coherenceKind = 'PURE_TRIAD_ALL_3_POPULATED';
    } else if (trineClass.groupIds.length === 1) {
        coherenceKind = 'PURE_TRIAD_WITH_VCD_WING';
    } else {
        coherenceKind = 'DUAL_GROUP_INTERACTION';
    }

    const tamPhuongTuChinhTriad = {
        trinePalaces,
        oppositePalace: { role: 'opposite', ...oppSummary },
        trineGroupsPresent: trineClass.labelsVi,
        trineGroupIdsPresent: trineClass.groupIds,
        tptcGroupsPresent: tptcClass.labelsVi,
        tptcGroupIdsPresent: tptcClass.groupIds,
        coherenceKind,
        emptyTrinePalaceCount,
        externalEmptyTptcCount,
        nonConcatenationMode: 'TRIAD_COHERENCE_RELATIONAL',
    };

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const thanPalace = chart.palaces.find((p) => p.isThan === true);
    const targetPalace = byBranch.get(branchId);
    const isMenhPalace = resolvedFunctionPalaceId === 'menh';
    const isThanPalace = targetPalace?.isThan === true;
    const resonanceActive = isMenhPalace || isThanPalace;
    const menhThanCoLocated = menhPalace.branchId === thanPalace.branchId;
    const menhThanOffsetMod12 = ((thanPalace.branchId - menhPalace.branchId) % 12 + 12) % 12;

    let crossPalaceLinkKind = 'EVEN_OFFSET_AXIS';
    if (menhThanOffsetMod12 === 0) crossPalaceLinkKind = 'CO_LOCATED';
    else if (menhThanOffsetMod12 === 6) crossPalaceLinkKind = 'OPPOSITE_1_7';
    else if (menhThanOffsetMod12 === 4 || menhThanOffsetMod12 === 8) crossPalaceLinkKind = 'TAM_HOP_TRINE';

    let resonanceRole = 'NON_MENH_NON_THAN_PALACE';
    if (resonanceActive) {
        if (menhThanCoLocated) resonanceRole = 'MENH_THAN_CO_LOCATED_SINGLE_PALACE';
        else if (isMenhPalace) resonanceRole = 'MENH_PRIMARY_ANCHOR_RESONATING_WITH_THAN';
        else resonanceRole = 'THAN_RESIDENCE_RESONATING_WITH_MENH';
    }

    const menhSummary = summarizeCellAtBranch(byBranch, tuViBranchId, menhPalace.branchId);
    const thanSummary = summarizeCellAtBranch(byBranch, tuViBranchId, thanPalace.branchId);

    const menhThanResonance = {
        isMenhPalace,
        isThanPalace,
        isThanOverlay,
        resonanceActive,
        resonanceRole,
        menhThanCoLocated,
        menhThanOffsetMod12,
        crossPalaceLinkKind,
        menhAnchor: {
            branchId: menhSummary.branchId,
            branchName: menhSummary.branchName,
            functionId: 'menh',
            systemId: menhSummary.systemId,
            vcdSystemId: menhSummary.vcdSystemId,
            majorStars: menhSummary.majorStars,
        },
        thanAnchor: {
            branchId: thanSummary.branchId,
            branchName: thanSummary.branchName,
            functionId: thanPalace.functionId,
            systemId: thanSummary.systemId,
            vcdSystemId: thanSummary.vcdSystemId,
            majorStars: thanSummary.majorStars,
        },
        age30HardCutoffApplied: false,
    };

    const d5ScopeId = isVcdHost
        ? (resolvedFunctionPalaceId === 'tu_tuc' ? 'D5-S1' : resolvedFunctionPalaceId === 'menh' ? 'D5-S2' : 'D5-S3')
        : null;
    const vcdStructuralMirror = isVcdHost
        ? {
            isVcdHost: true,
            oppositeIsVcd: false,
            status: 'UNRESOLVED_D5',
            d5ScopeId,
            borrowedStarsMutateOccupancy: false,
            hostOccupyingMajorStars: [],
            oppositeMirrorBranchId: oppSummary.branchId,
            oppositeMirrorBranchName: oppSummary.branchName,
            oppositeMirrorFunctionId: oppSummary.functionId,
            oppositeMirrorSystemId: oppSummary.systemId,
            oppositeVcdSystemId: null,
            oppositeMirrorMajorStars: [...ax.borrowedOppositeStars],
            oppositeStemBorrowed: false,
            brightnessAtEmptyBranch: 'NOT_EVALUATED',
        }
        : sys.oppositeIsVcd
            ? {
                isVcdHost: false,
                oppositeIsVcd: true,
                status: 'OPPOSITE_PALACE_IS_VCD_UNRESOLVED_D5',
                d5ScopeId: null,
                borrowedStarsMutateOccupancy: false,
                hostOccupyingMajorStars: [...sys.definingStars],
                oppositeMirrorBranchId: oppSummary.branchId,
                oppositeMirrorBranchName: oppSummary.branchName,
                oppositeMirrorFunctionId: oppSummary.functionId,
                oppositeMirrorSystemId: null,
                oppositeVcdSystemId: oppSummary.vcdSystemId,
                oppositeMirrorMajorStars: [],
                oppositeStemBorrowed: false,
                brightnessAtEmptyBranch: 'NOT_EVALUATED',
            }
            : {
                isVcdHost: false,
                oppositeIsVcd: false,
                status: 'NOT_VCD_POPULATED_AXIS',
                d5ScopeId: null,
                borrowedStarsMutateOccupancy: false,
                hostOccupyingMajorStars: [...sys.definingStars],
                oppositeMirrorBranchId: oppSummary.branchId,
                oppositeMirrorBranchName: oppSummary.branchName,
                oppositeMirrorFunctionId: oppSummary.functionId,
                oppositeMirrorSystemId: oppSummary.systemId,
                oppositeVcdSystemId: null,
                oppositeMirrorMajorStars: [...sys.oppositeStars],
                oppositeStemBorrowed: false,
                brightnessAtEmptyBranch: 'NOT_EVALUATED',
            };

    const tptcBranchSet = new Set([branchId, rel.xungChieu, ...rel.tamHop]);
    const tptcPalaceIds = new Set(
        [...tptcBranchSet].map((b) => byBranch.get(b)?.functionId).filter(Boolean),
    );
    if (isThanPalace) tptcPalaceIds.add('than');
    const matchedFormationIds = parsedFormations.provided
        ? uniqueSorted(parsedFormations.items.map((x) => x.formationId))
        : [];
    const intersectingTptcFormationIds = parsedFormations.provided
        ? uniqueSorted(
            parsedFormations.items
                .filter((x) => (
                    x.branchIds.some((b) => tptcBranchSet.has(b))
                    || x.palaceIds.some((pid) => tptcPalaceIds.has(pid))
                    || (x.branchIds.length === 0 && x.palaceIds.length === 0)
                ))
                .map((x) => x.formationId),
        )
        : [];

    return {
        oppositePole,
        tamPhuongTuChinhTriad,
        menhThanResonance,
        vcdStructuralMirror,
        formationsContext: {
            provided: parsedFormations.provided,
            matchedFormationIds,
            intersectingTptcFormationIds,
        },
    };
}

function computeSchoolProvenanceLedger(requestedPalaceId, resolvedFunctionPalaceId, isThanOverlay, cell, regimeDAStatus, regimeDBStatus, secondaryApplicable) {
    const isVcd = cell.kind === 'VCD_AXIS';
    const sys = isVcd ? null : cell.entry;
    const isUnvarianted = UNVARIANTED_SET.has(requestedPalaceId);
    const isPrioritized = PRIORITIZED_SET.has(requestedPalaceId);
    const filterList = SECONDARY_CONTRACT_BOUNDED_FILTERS[requestedPalaceId] ?? null;
    const matchedDefiningStars = !isVcd && filterList
        ? sys.definingStars.filter((sid) => filterList.includes(sid))
        : [];

    const namPhaiToanThu = {
        regimeId: 'REGIME_D_A',
        sourceAttribution: REGIME_DA_SOURCE_ATTRIBUTION,
        status: regimeDAStatus,
        hasVerifiedVerse: Boolean(sys && sys.verifiedClassicalSpans.length > 0),
        verifiedVerseCount: sys ? sys.verifiedClassicalSpans.length : 0,
        verifiedLocators: sys ? sys.verifiedClassicalSpans.map((sp) => sp.locator) : [],
        verifiedSpanSha256s: sys ? sys.verifiedClassicalSpans.map((sp) => sp.spanLfSha256) : [],
        quarantinedFalsifiedCount: sys ? sys.falsifiedClassicalVariants.length : 0,
        quarantinedFalsifiedLocators: sys ? sys.falsifiedClassicalVariants.map((fv) => fv.locator) : [],
        catalogTotals: { verifiedSystems: 46, emptySystems: 14, totalSystems: 60 },
        explicitTrungChauPrintVerified: false,
    };

    const applicableVariant = !isVcd && !isUnvarianted && (isPrioritized || secondaryApplicable);
    const palaceApplicabilityTier = isVcd
        ? 'VCD_HELD_UNDER_D5'
        : isUnvarianted
            ? 'UNVARIANTED_SECONDARY_PALACES'
            : isThanOverlay
                ? 'PRIORITIZED_DUAL_PALACE_OVERLAY'
                : isPrioritized
                    ? 'PRIORITIZED_CANONICAL_PALACE'
                    : 'SECONDARY_CONTRACT_BOUNDED_SUBSET';

    const controlledDerived = {
        regimeId: 'REGIME_D_B',
        controlledDerivedOnly: true,
        authenticatedTrungChauDoctrine: false,
        explicitTrungChauPrintVerified: false,
        palaceApplicabilityTier,
        status: regimeDBStatus,
        applicableVariant,
        unvariantedLockEnforced: isUnvarianted,
        unvariantedZeroOutOfSixty: isUnvarianted,
        secondaryBoundedFilter: filterList
            ? {
                palaceId: requestedPalaceId,
                filterStarIds: [...filterList],
                matchedDefiningStars,
                matched: !isVcd && matchedDefiningStars.length > 0,
                policyBoundary: SECONDARY_POLICY_BOUNDARIES[requestedPalaceId],
            }
            : null,
        sbZzQuarantined: true,
        borrowedStarsMutateOccupancy: false,
        publication: 'WITHHELD',
        scoring: 'NONE',
        netting: false,
        winner: null,
    };

    const unresolvedTrungChauPrint = {
        explicitTrungChauPrintVerified: false,
        drT20Open: true,
        tsv02Open: true,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        openBlockingGates: [
            'DR-T20_PRIMARY_PRINT_COLLATION',
            'TSV-02_SCHOOL_VARIANT_VERIFICATION',
            'EDITORIAL_REVIEW_B3_RELEASE_POLICY_3',
        ],
    };

    return {
        namPhaiToanThu,
        controlledDerived,
        unresolvedTrungChauPrint,
        unvariantedLock: {
            isUnvariantedSecondaryPalace: isUnvarianted,
            lockedZeroPalaces: [...UNVARIANTED_SECONDARY_PALACES],
            palaceVariantMultiplierZero: isUnvarianted,
            blind60x12MultiplicationPrevented: true,
        },
    };
}

function buildDeepRelationalPayload({
    chart,
    tuViBranchId,
    requestedPalaceId,
    resolvedFunctionPalaceId,
    isThanOverlay,
    branchId,
    cell,
    regimeDAStatus,
    regimeDBStatus,
    secondaryApplicable,
    parsedTuHoa,
    parsedFormations,
}) {
    const isVcd = cell.kind === 'VCD_AXIS';
    const sys = isVcd ? null : cell.entry;
    const definingStars = isVcd ? [] : [...sys.definingStars];
    const oppositeStars = isVcd ? [...cell.entry.borrowedOppositeStars] : [...sys.oppositeStars];
    const isUnvarianted = UNVARIANTED_SET.has(requestedPalaceId);
    const isPrioritized = PRIORITIZED_SET.has(requestedPalaceId);
    const applicableVariant = !isVcd && !isUnvarianted && (isPrioritized || secondaryApplicable);

    const catalystsAndBreakers = collectCatalystsAndBreakers(chart, branchId, definingStars, oppositeStars);
    const natalTuHoaL10 = computeNatalTuHoaL10(chart, branchId, parsedTuHoa);
    const structuralTransformations = computeStructuralTransformations(
        chart,
        tuViBranchId,
        branchId,
        resolvedFunctionPalaceId,
        isThanOverlay,
        cell,
        parsedFormations,
    );
    const schoolProvenanceLedger = computeSchoolProvenanceLedger(
        requestedPalaceId,
        resolvedFunctionPalaceId,
        isThanOverlay,
        cell,
        regimeDAStatus,
        regimeDBStatus,
        secondaryApplicable,
    );

    return {
        schemaVersion: DEEP_RELATIONAL_SCHEMA,
        palaceId: requestedPalaceId,
        resolvedFunctionPalaceId,
        isThanOverlay,
        branchId,
        branchName: DIA_CHI[branchId],
        classificationKind: cell.kind,
        systemId: isVcd ? null : sys.systemId,
        vcdSystemId: isVcd ? cell.entry.vcdSystemId : null,
        palaceVariantStatus: regimeDBStatus,
        applicableVariant,
        palaceVariantMultiplierZero: isUnvarianted,
        palaceSpecificSemanticVariantAllowed: applicableVariant,
        structuralGeometryOnly: isUnvarianted,
        borrowedStarsMutateOccupancy: false,
        explicitTrungChauPrintVerified: false,
        sbZzQuarantined: true,
        publication: 'WITHHELD',
        scoring: 'NONE',
        netting: false,
        winner: null,
        catalystsAndBreakers,
        natalTuHoaL10,
        structuralTransformations,
        schoolProvenanceLedger,
    };
}

function collectWitnessedModifiers(chart, targetBranchId, resolvedFunctionPalaceId, definingStars) {
    const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const rel = branchIndexRelations(targetBranchId);
    const tptcBranches = [targetBranchId, rel.xungChieu, ...rel.tamHop];
    const tptcStarIds = new Set();
    const hostStarIds = new Set();

    for (const b of tptcBranches) {
        const pal = byBranch.get(b);
        for (const s of pal?.stars ?? []) {
            if (typeof s?.starId === 'string') {
                tptcStarIds.add(s.starId);
                if (b === targetBranchId) hostStarIds.add(s.starId);
            }
        }
    }

    const modifiers = [];

    // 1. W1_E_172 singleton Tả Phù / Hữu Bật check
    const hasTaPhu = tptcStarIds.has('ta_phu');
    const hasHuuBat = tptcStarIds.has('huu_bat');
    if (hasTaPhu !== hasHuuBat) {
        modifiers.push({
            modifierId: 'W1_E_172_SINGLETON_TA_HUU',
            witnessLocator: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:172',
            presentStarId: hasTaPhu ? 'ta_phu' : 'huu_bat',
            missingPairStarId: hasTaPhu ? 'huu_bat' : 'ta_phu',
            releasedSupportingReference: RELEASED_SUPPORTING_STAR_IDS.has(hasTaPhu ? 'ta_phu' : 'huu_bat'),
        });
    } else if (hasTaPhu && hasHuuBat) {
        modifiers.push({
            modifierId: 'PAIR_COMPLETE_TA_HUU',
            witnessLocator: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:172',
            presentStarIds: ['ta_phu', 'huu_bat'],
            releasedSupportingReference: RELEASED_SUPPORTING_STAR_IDS.has('ta_phu') && RELEASED_SUPPORTING_STAR_IDS.has('huu_bat'),
        });
    }

    // 2. W1_F_105 Hỏa/Linh Tham synergy vs exclusion check
    if (definingStars.includes('tham_lang') && (tptcStarIds.has('hoa_tinh') || tptcStarIds.has('linh_tinh'))) {
        const exclusionHits = ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'].filter((id) => tptcStarIds.has(id));
        modifiers.push({
            modifierId: 'W1_F_105_HOA_LINH_THAM',
            witnessLocator: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt:104-105',
            martialStarsPresent: ['hoa_tinh', 'linh_tinh'].filter((id) => tptcStarIds.has(id)),
            exclusionBreakersPresent: exclusionHits,
            exclusionTriggered: exclusionHits.length > 0,
        });
    }

    // 3. T1 §3.47 Giải Thần adverse modifier in Tài Bạch / Điền Trạch
    if ((resolvedFunctionPalaceId === 'tai_bach' || resolvedFunctionPalaceId === 'dien_trach') && hostStarIds.has('giai_than')) {
        modifiers.push({
            modifierId: 'T1_SEC_3_47_GIAI_THAN_ADVERSE_TAI_DIEN',
            witnessLocator: 'T1_SEC_3_47',
            palaceId: resolvedFunctionPalaceId,
            presentStarId: 'giai_than',
            releasedSupportingReference: RELEASED_SUPPORTING_STAR_IDS.has('giai_than'),
        });
    }

    return modifiers;
}

function evaluateSinglePalace(chart, tuViBranchId, requestedPalaceId, deepContext = {}) {
    const isThanOverlay = requestedPalaceId === 'than';
    const targetPalace = isThanOverlay
        ? chart.palaces.find((p) => p.isThan === true)
        : chart.palaces.find((p) => p.functionId === requestedPalaceId);
    if (!targetPalace) {
        return { ok: false, errorCode: 'PALACE_NOT_FOUND', palaceId: requestedPalaceId };
    }

    const resolvedFunctionPalaceId = targetPalace.functionId;
    const branchId = targetPalace.branchId;
    const cell = CELL_INDEX.get(`${tuViBranchId}:${branchId}`);
    if (!cell) {
        return { ok: false, errorCode: 'ORBIT_CELL_NOT_FOUND', palaceId: requestedPalaceId };
    }

    const parsedTuHoa = deepContext.parsedTuHoa ?? { ok: true, provided: false, natalObj: null };
    const parsedFormations = deepContext.parsedFormations ?? { ok: true, provided: false, items: [] };

    const rel = branchIndexRelations(branchId);
    const canonicalSeats = CANONICAL_SEATS_BY_TUVI[tuViBranchId];
    const tamHopWingsPreBorrow = rel.tamHop.map((wingBranchId) => ({
        branchId: wingBranchId,
        branchName: DIA_CHI[wingBranchId],
        majorStars: [...canonicalSeats[wingBranchId]],
        isVcd: canonicalSeats[wingBranchId].length === 0,
    }));

    if (cell.kind === 'VCD_AXIS') {
        const ax = cell.entry;
        const deepRelational = buildDeepRelationalPayload({
            chart,
            tuViBranchId,
            requestedPalaceId,
            resolvedFunctionPalaceId,
            isThanOverlay,
            branchId,
            cell,
            regimeDAStatus: 'VCD_AXIS_NOT_POPULATED_SYSTEM',
            regimeDBStatus: 'UNRESOLVED_D5_VCD_HELD',
            secondaryApplicable: false,
            parsedTuHoa,
            parsedFormations,
        });
        return {
            ok: true,
            palaceId: requestedPalaceId,
            resolvedFunctionPalaceId,
            isThanOverlay,
            branchId,
            branchName: DIA_CHI[branchId],
            classificationKind: 'VCD_AXIS',
            systemId: null,
            vcdSystemId: ax.vcdSystemId,
            orbitId: ax.orbitId,
            pole: cell.pole,
            borrowedStarsMutateOccupancy: false,
            regimeDA: {
                regimeId: 'REGIME_D_A',
                mode: 'classical_axis_explicit',
                status: 'VCD_AXIS_NOT_POPULATED_SYSTEM',
                sourceAttribution: REGIME_DA_SOURCE_ATTRIBUTION,
                explicitTrungChauPrintVerified: false,
                verifiedClassicalSpans: [],
                quarantinedFalsifiedVariants: [],
            },
            regimeDB: {
                regimeId: 'REGIME_D_B',
                mode: 'controlled_derived_relational_system',
                status: 'UNRESOLVED_D5_VCD_HELD',
                typedBadgeVi: REGIME_DB_TYPED_BADGE_VI,
                explicitTrungChauPrintVerified: false,
                sbZzQuarantined: true,
                borrowedStarsMutateOccupancy: false,
                oppositeUnmutatedStarIds: [...ax.borrowedOppositeStars],
                tamHopWingsPreBorrow,
                winner: null,
                scoring: 'NONE',
                netting: false,
            },
            deepRelational,
        };
    }

    const sys = cell.entry;
    const isPrioritized = PRIORITIZED_SET.has(requestedPalaceId);
    const isUnvarianted = UNVARIANTED_SET.has(requestedPalaceId);
    const secondaryFilter = SECONDARY_CONTRACT_BOUNDED_FILTERS[requestedPalaceId] ?? null;
    const secondaryApplicable = secondaryFilter
        ? sys.definingStars.some((sid) => secondaryFilter.includes(sid))
        : false;
    const regimeDBApplicable = isPrioritized || secondaryApplicable;

    // Clean-room already-released V3 candidate IDs for the host major stars in this function palace
    const releasedV3AnchorUnits = [];
    for (const starId of sys.definingStars) {
        const ids = RELEASED_V3_BY_STAR_PALACE.get(`${starId}:${resolvedFunctionPalaceId}`) ?? [];
        for (const candidateId of ids) {
            releasedV3AnchorUnits.push({ starId, palaceId: resolvedFunctionPalaceId, candidateId });
        }
    }

    const witnessedModifiers = collectWitnessedModifiers(chart, branchId, resolvedFunctionPalaceId, sys.definingStars);

    // Regime D-A: strictly verified non-falsified W1/J2 spans (0 falsified lines ever emitted here!)
    const regimeDA = {
        regimeId: 'REGIME_D_A',
        mode: 'classical_axis_explicit',
        status: sys.regimeDAStatus,
        sourceAttribution: REGIME_DA_SOURCE_ATTRIBUTION,
        explicitTrungChauPrintVerified: false,
        verifiedClassicalSpans: sys.verifiedClassicalSpans.map((sp) => ({
            file: sp.file,
            startLine: sp.startLine,
            endLine: sp.endLine,
            locator: sp.locator,
            spanLfSha256: sp.spanLfSha256,
            palacesAddressed: [...sp.palacesAddressed],
            sourceAttribution: REGIME_DA_SOURCE_ATTRIBUTION,
        })),
        quarantinedFalsifiedVariants: sys.falsifiedClassicalVariants.map((fv) => ({
            ...fv,
            positiveAnchorAllowed: false,
        })),
        errataNotes: [...sys.errataNotes],
    };

    // Regime D-B: clean-room controlled derived relational system (0 unauthenticated prose laundering, SB_ZZ quarantined)
    const regimeDB = isUnvarianted
        ? {
            regimeId: 'REGIME_D_B',
            mode: 'controlled_derived_relational_system',
            status: 'UNVARIANTED_SECONDARY_PALACE_LOCKED_ZERO',
            palaceApplicabilityTier: 'UNVARIANTED_SECONDARY_PALACES',
            applicableVariant: false,
            typedBadgeVi: REGIME_DB_TYPED_BADGE_VI,
            explicitTrungChauPrintVerified: false,
            sbZzQuarantined: true,
            borrowedStarsMutateOccupancy: false,
            winner: null,
            scoring: 'NONE',
            netting: false,
        }
        : !regimeDBApplicable
            ? {
                regimeId: 'REGIME_D_B',
                mode: 'controlled_derived_relational_system',
                status: 'SECONDARY_PALACE_UNVARIANTED_NO_CONTRACT_MATCH',
                palaceApplicabilityTier: 'SECONDARY_CONTRACT_BOUNDED_SUBSET',
                applicableVariant: false,
                typedBadgeVi: REGIME_DB_TYPED_BADGE_VI,
                explicitTrungChauPrintVerified: false,
                sbZzQuarantined: true,
                borrowedStarsMutateOccupancy: false,
                winner: null,
                scoring: 'NONE',
                netting: false,
            }
            : {
                regimeId: 'REGIME_D_B',
                mode: 'controlled_derived_relational_system',
                status: 'CONTROLLED_DERIVED_STRUCTURAL_READY',
                palaceApplicabilityTier: isThanOverlay
                    ? 'PRIORITIZED_DUAL_PALACE_OVERLAY'
                    : isPrioritized
                        ? 'PRIORITIZED_CANONICAL_PALACE'
                        : 'SECONDARY_CONTRACT_BOUNDED_SUBSET',
                applicableVariant: true,
                typedBadgeVi: REGIME_DB_TYPED_BADGE_VI,
                explicitTrungChauPrintVerified: false,
                sbZzQuarantined: true,
                borrowedStarsMutateOccupancy: false,
                cleanRoomInputWhitelist: [
                    'DETERMINISTIC_ORBIT_GEOMETRY',
                    'RELEASED_V3_AND_SUPPORTING_REFERENCES',
                    'WITNESSED_STRUCTURAL_MODIFIERS_W1_T1',
                ],
                relationalStructure: {
                    axisType: sys.isVacuum
                        ? 'VACUUM_TRIAD_CASCADE_INTERPLAY'
                        : sys.isDualStar
                            ? 'DUAL_CO_HOST_INTERPLAY'
                            : 'SOLO_WITH_OPPOSITE_TENSION',
                    definingStars: [...sys.definingStars],
                    oppositeStars: [...sys.oppositeStars],
                    oppositeIsVcd: sys.oppositeIsVcd,
                    isVacuum: sys.isVacuum,
                    isOrbit6SelfReflected: sys.isOrbit6SelfReflected,
                    tamHopWingsPreBorrow,
                },
                releasedV3AnchorUnits,
                witnessedModifiers,
                winner: null,
                scoring: 'NONE',
                netting: false,
            };

    const deepRelational = buildDeepRelationalPayload({
        chart,
        tuViBranchId,
        requestedPalaceId,
        resolvedFunctionPalaceId,
        isThanOverlay,
        branchId,
        cell,
        regimeDAStatus: sys.regimeDAStatus,
        regimeDBStatus: regimeDB.status,
        secondaryApplicable,
        parsedTuHoa,
        parsedFormations,
    });

    return {
        ok: true,
        palaceId: requestedPalaceId,
        resolvedFunctionPalaceId,
        isThanOverlay,
        branchId,
        branchName: DIA_CHI[branchId],
        classificationKind: 'STAR_SYSTEM',
        systemIndex: sys.systemIndex,
        shortCode: sys.shortCode,
        systemId: sys.systemId,
        orbitId: sys.orbitId,
        branchPairVn: sys.branchPairVn,
        pole: cell.pole,
        definingStars: [...sys.definingStars],
        oppositeStars: [...sys.oppositeStars],
        oppositeIsVcd: sys.oppositeIsVcd,
        borrowedStarsMutateOccupancy: false,
        regimeDA,
        regimeDB,
        deepRelational,
    };
}

function buildDeepSummary(palaces, thanOverlay) {
    const entries = Object.values(palaces);
    const populated = entries.filter((p) => p.classificationKind === 'STAR_SYSTEM');
    const vcd = entries.filter((p) => p.classificationKind === 'VCD_AXIS');
    const firstDeep = entries[0]?.deepRelational;
    const tuHoa = firstDeep?.natalTuHoaL10;

    let totalHostOrOppTuHoaHits = 0;
    const coexistingCatalystBreakerPalaces = [];
    for (const p of entries) {
        const dr = p.deepRelational;
        if (dr.catalystsAndBreakers.coexistence.simultaneousPresence) {
            coexistingCatalystBreakerPalaces.push(p.palaceId);
        }
        totalHostOrOppTuHoaHits +=
            dr.natalTuHoaL10.hostIntersections.length + dr.natalTuHoaL10.oppositeIntersections.length;
    }
    coexistingCatalystBreakerPalaces.sort(compareStrings);

    return {
        schemaVersion: DEEP_SUMMARY_SCHEMA,
        evaluatedCanonicalPalaceCount: entries.length,
        thanOverlayEvaluated: Boolean(thanOverlay?.ok),
        populatedSystemPalaceCount: populated.length,
        vcdPalaceCount: vcd.length,
        prioritizedApplicableCount: entries.filter(
            (p) => PRIORITIZED_SET.has(p.palaceId) && p.deepRelational.applicableVariant,
        ).length,
        secondaryContractMatchedCount: entries.filter(
            (p) => Object.hasOwn(SECONDARY_CONTRACT_BOUNDED_FILTERS, p.palaceId) && p.deepRelational.applicableVariant,
        ).length,
        unvariantedLockedZeroPalaces: [...UNVARIANTED_SECONDARY_PALACES],
        unvariantedLockedZeroCount: entries.filter(
            (p) => UNVARIANTED_SET.has(p.palaceId) && p.deepRelational.applicableVariant === false,
        ).length,
        blind60x12MultiplicationPrevented: true,
        regimeDAVerifiedPalaceCount: populated.filter(
            (p) => p.regimeDA.status === 'VERIFIED_CLASSICAL_AXIS_VERSE',
        ).length,
        regimeDAEmptyPalaceCount: populated.filter(
            (p) => p.regimeDA.status === 'NO_NON_FALSIFIED_CLASSICAL_VERSE',
        ).length,
        coexistingCatalystBreakerPalaces,
        natalTuHoaStemName: tuHoa?.stemName ?? null,
        natalTuHoaDisputedSlotCount: tuHoa?.disputedSlots?.length ?? 0,
        natalTuHoaDisputedSlotKeys: (tuHoa?.disputedSlots ?? []).map((d) => d.slotKey),
        natalTuHoaUnanimousHostOrOppositeHits: totalHostOrOppTuHoaHits,
        menhThanCoLocated: firstDeep?.structuralTransformations?.menhThanResonance?.menhThanCoLocated ?? null,
        menhThanOffsetMod12: firstDeep?.structuralTransformations?.menhThanResonance?.menhThanOffsetMod12 ?? null,
        thanCanonicalFunctionId: firstDeep?.structuralTransformations?.menhThanResonance?.thanAnchor?.functionId ?? null,
        publication: 'WITHHELD',
        explicitTrungChauPrintVerified: false,
        sbZzQuarantined: true,
        scoring: 'NONE',
        netting: false,
        winner: null,
    };
}

/**
 * Inspects the full 60-system shared catalog and palace-applicability matrix under live MDC-TINHHE-DERIVED/1 authority.
 * Fails closed (`UNRESOLVED_AUTHORITY`) when authority is missing, null, forged, or simulated.
 */
export function inspectSharedTinhHeCatalog(options = {}) {
    const optRes = inspectOptionsSafe(options, new Set(['authority']));
    if (!optRes.ok) {
        return failClosed(optRes.status, optRes.reasonCode);
    }
    if (!hasValidTinhHeAuthority(optRes.safe.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }

    const systems = sharedData.systems.map((sys) => ({
        systemIndex: sys.systemIndex,
        shortCode: sys.shortCode,
        systemId: sys.systemId,
        orbitId: sys.orbitId,
        hostKind: sys.hostKind,
        definingStars: [...sys.definingStars],
        oppositeStars: [...sys.oppositeStars],
        oppositeIsVcd: sys.oppositeIsVcd,
        branchPairVn: sys.branchPairVn,
        regimeDAStatus: sys.regimeDAStatus,
        verifiedClassicalSpans: sys.verifiedClassicalSpans.map((sp) => ({
            file: sp.file,
            startLine: sp.startLine,
            endLine: sp.endLine,
            locator: sp.locator,
            spanLfSha256: sp.spanLfSha256,
            palacesAddressed: [...sp.palacesAddressed],
            sourceAttribution: REGIME_DA_SOURCE_ATTRIBUTION,
        })),
        quarantinedFalsifiedVariants: sys.falsifiedClassicalVariants.map((fv) => ({
            ...fv,
            positiveAnchorAllowed: false,
        })),
        errataNotes: [...sys.errataNotes],
    }));

    const palaceApplicability = {};
    for (const pid of [...PALACE_FUNCTION_ORDER, 'than']) {
        if (PRIORITIZED_SET.has(pid)) {
            palaceApplicability[pid] = {
                tier: pid === 'than' ? 'PRIORITIZED_DUAL_PALACE_OVERLAY' : 'PRIORITIZED_CANONICAL_PALACE',
                applicableSystemCount: 60,
                unvariantedSystemCount: 0,
            };
        } else if (UNVARIANTED_SET.has(pid)) {
            palaceApplicability[pid] = {
                tier: 'UNVARIANTED_SECONDARY_PALACES',
                applicableSystemCount: 0,
                unvariantedSystemCount: 60,
            };
        } else {
            const filter = new Set(SECONDARY_CONTRACT_BOUNDED_FILTERS[pid]);
            const count = systems.filter((s) => s.definingStars.some((st) => filter.has(st))).length;
            palaceApplicability[pid] = {
                tier: 'SECONDARY_CONTRACT_BOUNDED_SUBSET',
                applicableSystemCount: count,
                unvariantedSystemCount: 60 - count,
            };
        }
    }

    return deepFreeze({
        ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
        ok: true,
        status: 'ACTIVE_UNDER_MDC_TINHHE_DERIVED_1',
        reasonCode: null,
        totalSystems: systems.length,
        totalVcdAxes: sharedData.vcdAxes.length,
        bijectiveCellCount: CELL_INDEX.size,
        regimeDASummary: {
            verifiedSystemCount: systems.filter((s) => s.regimeDAStatus === 'VERIFIED_CLASSICAL_AXIS_VERSE').length,
            noValidVerseSystemCount: systems.filter((s) => s.regimeDAStatus === 'NO_NON_FALSIFIED_CLASSICAL_VERSE').length,
            sourceAttribution: REGIME_DA_SOURCE_ATTRIBUTION,
            falsifiedPositiveAnchorsEmitted: 0,
        },
        regimeDBSummary: {
            populatedSystemsCovered: 60,
            prioritizedPalaces: [...PRIORITIZED_TINH_HE_PALACES],
            unvariantedSecondaryPalaces: [...UNVARIANTED_SECONDARY_PALACES],
            typedBadgeVi: REGIME_DB_TYPED_BADGE_VI,
            palaceApplicability,
        },
        systems,
    });
}

/**
 * Evaluates deep relational semantics for a single palace evaluation against a validated chart under live authority.
 * Accepts optional natal `tuHoaContext` and `formations` context while strictly enforcing L-10 disputed-stem locks,
 * 4-zone catalysts/breakers coexistence, cross-palace structural transformations, school provenance ledger,
 * and fail-closed calendar/hour/authority gating.
 */
export function evaluateDeepRelationalStarSystem(palaceEval, chart, options = {}) {
    const optRes = inspectOptionsSafe(options, ALLOWED_DEEP_RELATIONAL_OPTIONS);
    if (!optRes.ok) {
        return failClosed(optRes.status, optRes.reasonCode);
    }
    if (!hasValidTinhHeAuthority(optRes.safe.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }

    if (palaceEval === null || typeof palaceEval !== 'object' || types.isProxy(palaceEval)) {
        return failClosed('BLOCKED', 'INVALID_PALACE_EVALUATION');
    }
    const evalSnap = snapshotData(palaceEval, {
        nodes: 16384,
        depth: 16,
        keys: 1024,
        string: 16384,
        allowUndefined: true,
        truncate: false,
    });
    if (!evalSnap.ok || !isPlainRecord(evalSnap.value)) {
        return failClosed('BLOCKED', 'INVALID_PALACE_EVALUATION');
    }
    const pEval = evalSnap.value;
    if (pEval.ok !== undefined && typeof pEval.ok !== 'boolean') {
        return failClosed('BLOCKED', 'INVALID_PALACE_EVALUATION');
    }
    if (pEval.ok === false) {
        return failClosed(
            typeof pEval.status === 'string' ? pEval.status : 'BLOCKED',
            typeof pEval.reasonCode === 'string' ? pEval.reasonCode : 'PALACE_EVALUATION_FAILED',
        );
    }

    // Refuse any tampered governance-lock override on supplied palaceEval
    if (
        pEval.explicitTrungChauPrintVerified === true
        || pEval.borrowedStarsMutateOccupancy === true
        || pEval.sbZzQuarantined === false
        || (pEval.winner !== undefined && pEval.winner !== null)
        || pEval.netting === true
        || (pEval.scoring !== undefined && pEval.scoring !== 'NONE')
        || (isPlainRecord(pEval.regimeDB) && (
            pEval.regimeDB.explicitTrungChauPrintVerified === true
            || pEval.regimeDB.borrowedStarsMutateOccupancy === true
            || pEval.regimeDB.sbZzQuarantined === false
            || (pEval.regimeDB.winner !== undefined && pEval.regimeDB.winner !== null)
            || pEval.regimeDB.netting === true
            || (pEval.regimeDB.scoring !== undefined && pEval.regimeDB.scoring !== 'NONE')
        ))
    ) {
        return failClosed('BLOCKED', 'GOVERNANCE_LOCK_VIOLATION');
    }

    const chartRes = resolveChart(chart);
    if (!chartRes.ok) {
        return failClosed(chartRes.status, chartRes.reasonCode);
    }
    const resolvedChart = chartRes.chart;
    const tuViBranchId = findTuViBranch(resolvedChart);
    if (!tuViBranchId) {
        return failClosed('BLOCKED', 'TUVI_STAR_NOT_FOUND');
    }

    const requestedPalaceId = typeof pEval.palaceId === 'string' && VALID_PALACE_IDS.has(pEval.palaceId)
        ? pEval.palaceId
        : (typeof pEval.resolvedFunctionPalaceId === 'string' && VALID_PALACE_IDS.has(pEval.resolvedFunctionPalaceId)
            ? pEval.resolvedFunctionPalaceId
            : null);
    if (!requestedPalaceId) {
        return failClosed('BLOCKED', 'INVALID_PALACE_EVALUATION');
    }

    const isThanOverlay = requestedPalaceId === 'than' || pEval.isThanOverlay === true;
    const targetPalace = isThanOverlay
        ? resolvedChart.palaces.find((p) => p.isThan === true)
        : resolvedChart.palaces.find((p) => p.functionId === requestedPalaceId);
    if (!targetPalace) {
        return failClosed('BLOCKED', 'PALACE_NOT_FOUND');
    }
    if (
        (Number.isInteger(pEval.branchId) && pEval.branchId !== targetPalace.branchId)
        || (typeof pEval.resolvedFunctionPalaceId === 'string' && pEval.resolvedFunctionPalaceId !== targetPalace.functionId)
    ) {
        return failClosed('BLOCKED', 'PALACE_EVALUATION_CHART_MISMATCH');
    }

    const cell = CELL_INDEX.get(`${tuViBranchId}:${targetPalace.branchId}`);
    if (!cell) {
        return failClosed('BLOCKED', 'ORBIT_CELL_NOT_FOUND');
    }
    if (typeof pEval.classificationKind === 'string' && pEval.classificationKind !== cell.kind) {
        return failClosed('BLOCKED', 'PALACE_EVALUATION_CELL_MISMATCH');
    }
    if (cell.kind === 'STAR_SYSTEM' && typeof pEval.systemId === 'string' && pEval.systemId !== cell.entry.systemId) {
        return failClosed('BLOCKED', 'PALACE_EVALUATION_CELL_MISMATCH');
    }
    if (cell.kind === 'VCD_AXIS' && typeof pEval.vcdSystemId === 'string' && pEval.vcdSystemId !== cell.entry.vcdSystemId) {
        return failClosed('BLOCKED', 'PALACE_EVALUATION_CELL_MISMATCH');
    }

    const parsedTuHoa = parseTuHoaContext(optRes.safe.tuHoaContext, resolvedChart);
    if (!parsedTuHoa.ok) {
        return failClosed(parsedTuHoa.status, parsedTuHoa.reasonCode);
    }
    const parsedFormations = parseFormationsContext(optRes.safe.formations);
    if (!parsedFormations.ok) {
        return failClosed(parsedFormations.status, parsedFormations.reasonCode);
    }

    const single = evaluateSinglePalace(resolvedChart, tuViBranchId, requestedPalaceId, {
        parsedTuHoa,
        parsedFormations,
    });
    if (!single.ok) {
        return failClosed('BLOCKED', single.errorCode ?? 'PALACE_EVALUATION_FAILED');
    }

    return deepFreeze({
        ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_DEEP_RELATIONAL_UNDER_MDC_TINHHE_DERIVED_1',
        reasonCode: null,
        ...single.deepRelational,
    });
}

/**
 * Evaluates both Regime D-A and Regime D-B plus additive `deepRelational` on a cast chart (or solar birth input)
 * under live MDC-TINHHE-DERIVED/1 authority.
 * Fails closed (`UNRESOLVED_AUTHORITY`) without a valid minted authority carrying MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01.
 */
export function evaluateSharedTinhHe60(rawChartOrBirth, options = {}) {
    const optRes = inspectOptionsSafe(options, ALLOWED_EVAL_OPTIONS);
    if (!optRes.ok) {
        return failClosed(optRes.status, optRes.reasonCode);
    }
    const safeOpts = optRes.safe;
    if (!hasValidTinhHeAuthority(safeOpts.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }
    if (safeOpts.palaceId !== undefined && (typeof safeOpts.palaceId !== 'string' || !VALID_PALACE_IDS.has(safeOpts.palaceId))) {
        return failClosed('BLOCKED', 'UNKNOWN_PALACE_ID');
    }

    const chartRes = resolveChart(rawChartOrBirth);
    if (!chartRes.ok) {
        return failClosed(chartRes.status, chartRes.reasonCode);
    }
    const { chart } = chartRes;
    const tuViBranchId = findTuViBranch(chart);
    if (!tuViBranchId) {
        return failClosed('BLOCKED', 'TUVI_STAR_NOT_FOUND');
    }

    if (safeOpts.palaceId) {
        const single = evaluateSinglePalace(chart, tuViBranchId, safeOpts.palaceId);
        if (!single.ok) {
            return failClosed('BLOCKED', single.errorCode);
        }
        return deepFreeze({
            ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
            ok: true,
            status: 'EVALUATED_UNDER_MDC_TINHHE_DERIVED_1',
            reasonCode: null,
            tuViBranchId,
            tuViBranchName: DIA_CHI[tuViBranchId],
            palaceEvaluation: single,
        });
    }

    const palaces = {};
    for (const pid of PALACE_FUNCTION_ORDER) {
        const ev = evaluateSinglePalace(chart, tuViBranchId, pid);
        if (!ev.ok) {
            return failClosed('BLOCKED', ev.errorCode ?? 'PALACE_EVALUATION_FAILED', { failedPalaceId: pid });
        }
        palaces[pid] = ev;
    }
    const thanOverlay = evaluateSinglePalace(chart, tuViBranchId, 'than');
    if (!thanOverlay.ok) {
        return failClosed('BLOCKED', thanOverlay.errorCode ?? 'THAN_OVERLAY_EVALUATION_FAILED', { failedPalaceId: 'than' });
    }

    return deepFreeze({
        ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_UNDER_MDC_TINHHE_DERIVED_1',
        reasonCode: null,
        tuViBranchId,
        tuViBranchName: DIA_CHI[tuViBranchId],
        palaces,
        thanOverlay,
    });
}

/**
 * Deepened chart-wide evaluator supporting optional `tuHoaContext` & `formations` and emitting `deepSummary`
 * metrics alongside all backward-compatible `evaluateSharedTinhHe60` fields.
 */
export function evaluateSharedTinhHe60Deep(rawChartOrBirth, options = {}) {
    const optRes = inspectOptionsSafe(options, ALLOWED_DEEP_EVAL_OPTIONS);
    if (!optRes.ok) {
        return failClosed(optRes.status, optRes.reasonCode);
    }
    const safeOpts = optRes.safe;
    if (!hasValidTinhHeAuthority(safeOpts.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }
    if (safeOpts.palaceId !== undefined && (typeof safeOpts.palaceId !== 'string' || !VALID_PALACE_IDS.has(safeOpts.palaceId))) {
        return failClosed('BLOCKED', 'UNKNOWN_PALACE_ID');
    }

    const chartRes = resolveChart(rawChartOrBirth);
    if (!chartRes.ok) {
        return failClosed(chartRes.status, chartRes.reasonCode);
    }
    const { chart } = chartRes;
    const tuViBranchId = findTuViBranch(chart);
    if (!tuViBranchId) {
        return failClosed('BLOCKED', 'TUVI_STAR_NOT_FOUND');
    }

    const parsedTuHoa = parseTuHoaContext(safeOpts.tuHoaContext, chart);
    if (!parsedTuHoa.ok) {
        return failClosed(parsedTuHoa.status, parsedTuHoa.reasonCode);
    }
    const parsedFormations = parseFormationsContext(safeOpts.formations);
    if (!parsedFormations.ok) {
        return failClosed(parsedFormations.status, parsedFormations.reasonCode);
    }
    const deepContext = { parsedTuHoa, parsedFormations };

    if (safeOpts.palaceId) {
        const single = evaluateSinglePalace(chart, tuViBranchId, safeOpts.palaceId, deepContext);
        if (!single.ok) {
            return failClosed('BLOCKED', single.errorCode);
        }
        return deepFreeze({
            ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
            ok: true,
            status: 'EVALUATED_DEEP_UNDER_MDC_TINHHE_DERIVED_1',
            reasonCode: null,
            tuViBranchId,
            tuViBranchName: DIA_CHI[tuViBranchId],
            palaceEvaluation: single,
            deepSummary: {
                schemaVersion: DEEP_SUMMARY_SCHEMA,
                evaluatedCanonicalPalaceCount: single.isThanOverlay ? 0 : 1,
                thanOverlayEvaluated: single.isThanOverlay,
                palaceId: single.palaceId,
                applicableVariant: single.deepRelational.applicableVariant,
                unvariantedLockedZeroPalaces: [...UNVARIANTED_SECONDARY_PALACES],
                blind60x12MultiplicationPrevented: true,
                natalTuHoaStemName: single.deepRelational.natalTuHoaL10.stemName,
                natalTuHoaDisputedSlotCount: single.deepRelational.natalTuHoaL10.disputedSlots.length,
                natalTuHoaDisputedSlotKeys: single.deepRelational.natalTuHoaL10.disputedSlots.map((d) => d.slotKey),
                publication: 'WITHHELD',
                explicitTrungChauPrintVerified: false,
                sbZzQuarantined: true,
                scoring: 'NONE',
                netting: false,
                winner: null,
            },
        });
    }

    const palaces = {};
    for (const pid of PALACE_FUNCTION_ORDER) {
        const ev = evaluateSinglePalace(chart, tuViBranchId, pid, deepContext);
        if (!ev.ok) {
            return failClosed('BLOCKED', ev.errorCode ?? 'PALACE_EVALUATION_FAILED', { failedPalaceId: pid });
        }
        palaces[pid] = ev;
    }
    const thanOverlay = evaluateSinglePalace(chart, tuViBranchId, 'than', deepContext);
    if (!thanOverlay.ok) {
        return failClosed('BLOCKED', thanOverlay.errorCode ?? 'THAN_OVERLAY_EVALUATION_FAILED', { failedPalaceId: 'than' });
    }

    return deepFreeze({
        ...SHARED_TINH_HE_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_DEEP_UNDER_MDC_TINHHE_DERIVED_1',
        reasonCode: null,
        tuViBranchId,
        tuViBranchName: DIA_CHI[tuViBranchId],
        palaces,
        thanOverlay,
        deepSummary: buildDeepSummary(palaces, thanOverlay),
    });
}
