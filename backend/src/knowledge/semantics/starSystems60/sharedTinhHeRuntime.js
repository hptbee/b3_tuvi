// Phase D Shared Runtime: Two-Regime 60 Tinh Hệ Evaluator (`MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01`).
// Strictly self-contained under backend/src/knowledge/semantics/ (zero imports from backend/private/).
// Enforces fail-closed authority gating, Regime D-A (Nam Phái Toàn Thư W1/J2 verified non-falsified spans),
// Regime D-B (clean-room controlled derived relational system, explicitTrungChauPrintVerified: false),
// SB_ZZ quarantine, 0/60 unvarianted lock on phu_mau/no_boc/huynh_de, and zero scoring/netting/winner selection.

import { convertB3, isB3LunarYearUncertain } from '../../../calendar/b3Calendar.js';
import { DIA_CHI } from '../../../engine/constants.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { branchIndexRelations } from '../../../engine/palaceRelation.js';
import { listCatalogStars } from '../../../engine/starCatalog.js';
import { wrapIndex } from '../../../engine/starNames.js';
import { calculateTuVi } from '../../../engine/tuviRules.mjs';
import tuviRing from '../../../data/tuviRing.json' with { type: 'json' };
import phuRing from '../../../data/phuRing.json' with { type: 'json' };
import v3ReleaseArtifact from '../../v3Release/v3-release.v1.json' with { type: 'json' };
import supportingStarReleaseArtifact from '../../stars/supporting-star-release.v1.json' with { type: 'json' };
import { isPlainRecord, snapshotData } from '../plainSnapshot.js';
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

export const SHARED_TINH_HE_SCHEMA = 'b3.shared.trung-chau-60-runtime/1';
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

const MAJOR_CATALOG = listCatalogStars().filter((s) => s.category === 'chinh_tinh');
const VN_TO_MAJOR_ID = new Map(MAJOR_CATALOG.map((s) => [s.displayName, s.starId]));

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

function hasValidTinhHeAuthority(authority) {
    if (authority === null || typeof authority !== 'object') return false;
    const report = inspectAuthority(authority);
    if (!report || report.adopted !== true || report.simulated !== false) return false;
    if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
    return activeDecisions(authority).has(REQUIRED_TINH_HE_DECISION_KEY);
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

function resolveChart(rawChartOrBirth) {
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
        || val.calendar?.certainty === 'BOUNDARY_UNCERTAIN'
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }

    const isBirthInput =
        Object.hasOwn(val, 'day')
        && Object.hasOwn(val, 'month')
        && Object.hasOwn(val, 'year')
        && Object.hasOwn(val, 'hour')
        && Object.hasOwn(val, 'gender')
        && !Object.hasOwn(val, 'palaces');

    if (isBirthInput) {
        const { day, month, year, hour, gender } = val;
        if (
            ![day, month, year, hour, gender].every(Number.isSafeInteger)
            || ![1, -1].includes(gender)
            || hour < 0
            || hour > 23
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        if (isB3LunarYearUncertain({ day, month, year })) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        const b3 = convertB3({ day, month, year });
        if (!b3.ok) return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        if (b3.calendar?.certainty !== 'COMPUTED') {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        const ld = b3.lunar;
        const tv = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
        const normalized = normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name: '', day, month, year, hour, gender } });
        if (!normalized.ok) return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED' };
        return { ok: true, chart: normalized };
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
            || val.lunar.chiIndex < 0
            || val.lunar.chiIndex > 11
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
    }
    if (isPlainRecord(val.input)) {
        const { day, month, year } = val.input;
        if (Number.isSafeInteger(day) && Number.isSafeInteger(month) && Number.isSafeInteger(year)) {
            if (isB3LunarYearUncertain({ day, month, year })) {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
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

function evaluateSinglePalace(chart, tuViBranchId, requestedPalaceId) {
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

    // Regime D-B: clean-room controlled derived relational system (0 Vương/Lục prose laundering, SB_ZZ quarantined)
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
    };
}

/**
 * Inspects the full 60-system shared catalog and palace-applicability matrix under live MDC-TINHHE-DERIVED/1 authority.
 * Fails closed (`UNRESOLVED_AUTHORITY`) when authority is missing, null, forged, or simulated.
 */
export function inspectSharedTinhHeCatalog(options = {}) {
    if (!isPlainRecord(options)) {
        return failClosed('BLOCKED', 'INVALID_OPTIONS');
    }
    for (const k of Object.keys(options)) {
        if (k !== 'authority') {
            return failClosed('BLOCKED', SPOOF_OPTION_PATTERN.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY');
        }
    }
    if (!hasValidTinhHeAuthority(options.authority)) {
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
 * Evaluates both Regime D-A and Regime D-B on a cast chart (or solar birth input) under live MDC-TINHHE-DERIVED/1 authority.
 * Fails closed (`UNRESOLVED_AUTHORITY`) without a valid minted authority carrying MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01.
 */
export function evaluateSharedTinhHe60(rawChartOrBirth, options = {}) {
    if (!isPlainRecord(options)) {
        return failClosed('BLOCKED', 'INVALID_OPTIONS');
    }
    for (const k of Object.keys(options)) {
        if (!ALLOWED_EVAL_OPTIONS.has(k)) {
            return failClosed('BLOCKED', SPOOF_OPTION_PATTERN.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY');
        }
    }
    if (!hasValidTinhHeAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }
    if (options.palaceId !== undefined && (typeof options.palaceId !== 'string' || !VALID_PALACE_IDS.has(options.palaceId))) {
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

    if (options.palaceId) {
        const single = evaluateSinglePalace(chart, tuViBranchId, options.palaceId);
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
