// Pure deterministic Layer-2 private evaluator for Trung Châu 60 Star Systems (六十星系) & 12 VCD axes.
// Strictly isolated from backend/src, frontend/src, and vn-tam-hop-default; never mutates occupancy or authorizes prose.
import { types } from 'node:util';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { normalizeChi, wrapIndex } from '../../src/engine/starNames.js';
import { branchIndexRelations, nhiHop } from '../../src/engine/palaceRelation.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { DEFAULT_SCHOOL } from '../../src/engine/schoolProfile.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import tuviRing from '../../src/data/tuviRing.json' with { type: 'json' };
import phuRing from '../../src/data/phuRing.json' with { type: 'json' };
import tuHoaMap from '../../src/data/tuHoaMap.json' with { type: 'json' };
import systemsDoc from '../../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json' with { type: 'json' };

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

export const TRUNG_CHAU_60_SCHEMA = 'b3.private-trung-chau-60/1';

export const TRUNG_CHAU_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: TRUNG_CHAU_60_SCHEMA,
    schoolProfileIsolation: 'ISOLATED_LAYER2_PRIVATE_NEVER_OVERRIDE_NAM_PHAI',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    borrowedStarsMutateOccupancy: false,
});

const TRUNG_CHAU_BRANCH_VN = Object.freeze([
    '', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi',
]);

const BRANCH_ID_BY_VN = new Map(
    TRUNG_CHAU_BRANCH_VN.slice(1).map((name, idx) => [name, idx + 1])
);

const CANONICAL_FUNCTION_SET = new Set(PALACE_FUNCTION_ORDER);
const VALID_STAR_CATEGORIES = new Set(['chinh_tinh', 'phu_tinh', 'tu_hoa', 'marker']);
const HOA_SLOTS = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const CHART_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 32,
    keys: 2048,
    string: 24000,
    allowUndefined: true,
    truncate: false,
});

const MAJOR_CATALOG = listCatalogStars().filter((s) => s.category === 'chinh_tinh');
const MAIN_STAR_IDS = Object.freeze(MAJOR_CATALOG.map((s) => s.starId));
const VN_TO_MAJOR_ID = new Map(MAJOR_CATALOG.map((s) => [s.displayName, s.starId]));
const ALL_CATALOG_VN_TO_ID = new Map(listCatalogStars().map((s) => [s.displayName, s.starId]));

if (
    systemsDoc?.editorialRelease !== 'WITHHELD'
    || systemsDoc?.sourceAuthentication !== 'UNRESOLVED'
    || systemsDoc?.rights !== 'UNRESOLVED'
    || !Array.isArray(systemsDoc?.sixtyStarSystems)
    || systemsDoc.sixtyStarSystems.length !== 60
    || !Array.isArray(systemsDoc?.twelveVcdAxes)
    || systemsDoc.twelveVcdAxes.length !== 12
) {
    throw new Error('TRUNG_CHAU_60_COMMITTED_SPEC_INTEGRITY_ERROR');
}

export const SIXTY_STAR_SYSTEM_IDS = Object.freeze(
    systemsDoc.sixtyStarSystems.map((sys) => sys.systemId)
);

export const TWELVE_VCD_AXIS_IDS = Object.freeze(
    systemsDoc.twelveVcdAxes.map((ax) => ax.vcdSystemId)
);

export const SYS_55_UNIQUE_VACUUM_SYSTEM_ID = 'SYS_55_thai_duong_cu_mon_寅申';

export const ORBIT_6_SELF_REFLECTED_SYSTEM_IDS = Object.freeze([
    'SYS_53_thai_am_thien_dong_子午',
    'SYS_54_tham_lang_vu_khuc_丑未',
    'SYS_55_thai_duong_cu_mon_寅申',
    'SYS_58_thien_co_thien_luong_辰戌',
]);

const ORBIT_6_SELF_REFLECTED_SET = new Set(ORBIT_6_SELF_REFLECTED_SYSTEM_IDS);

export const TRUNG_CHAU_ORBITS = deepFreeze([
    {
        orbitNumber: 1,
        orbitIndex: 1,
        orbitId: 'ORBIT_1_子午',
        orbitBranchPairVn: 'Tý/Ngọ',
        poleATuViBranchId: 1,
        poleBTuViBranchId: 7,
        poleAThienPhuBranchId: 5,
        poleBThienPhuBranchId: 11,
        expectedPopulatedCount: 10,
        expectedSoloCount: 6,
        expectedDualCount: 4,
        expectedVcdCount: 2,
    },
    {
        orbitNumber: 2,
        orbitIndex: 2,
        orbitId: 'ORBIT_2_丑未',
        orbitBranchPairVn: 'Sửu/Mùi',
        poleATuViBranchId: 2,
        poleBTuViBranchId: 8,
        poleAThienPhuBranchId: 4,
        poleBThienPhuBranchId: 10,
        expectedPopulatedCount: 10,
        expectedSoloCount: 6,
        expectedDualCount: 4,
        expectedVcdCount: 2,
    },
    {
        orbitNumber: 3,
        orbitIndex: 3,
        orbitId: 'ORBIT_3_寅申',
        orbitBranchPairVn: 'Dần/Thân',
        poleATuViBranchId: 3,
        poleBTuViBranchId: 9,
        poleAThienPhuBranchId: 3,
        poleBThienPhuBranchId: 9,
        expectedPopulatedCount: 12,
        expectedSoloCount: 10,
        expectedDualCount: 2,
        expectedVcdCount: 0,
    },
    {
        orbitNumber: 4,
        orbitIndex: 4,
        orbitId: 'ORBIT_4_卯酉',
        orbitBranchPairVn: 'Mão/Dậu',
        poleATuViBranchId: 4,
        poleBTuViBranchId: 10,
        poleAThienPhuBranchId: 2,
        poleBThienPhuBranchId: 8,
        expectedPopulatedCount: 10,
        expectedSoloCount: 6,
        expectedDualCount: 4,
        expectedVcdCount: 2,
    },
    {
        orbitNumber: 5,
        orbitIndex: 5,
        orbitId: 'ORBIT_5_辰戌',
        orbitBranchPairVn: 'Thìn/Tuất',
        poleATuViBranchId: 5,
        poleBTuViBranchId: 11,
        poleAThienPhuBranchId: 1,
        poleBThienPhuBranchId: 7,
        expectedPopulatedCount: 10,
        expectedSoloCount: 6,
        expectedDualCount: 4,
        expectedVcdCount: 2,
    },
    {
        orbitNumber: 6,
        orbitIndex: 6,
        orbitId: 'ORBIT_6_巳亥',
        orbitBranchPairVn: 'Tỵ/Hợi',
        poleATuViBranchId: 6,
        poleBTuViBranchId: 12,
        poleAThienPhuBranchId: 12,
        poleBThienPhuBranchId: 6,
        expectedPopulatedCount: 8,
        expectedSoloCount: 2,
        expectedDualCount: 6,
        expectedVcdCount: 4,
    },
]);

// Precompute canonical 14-major placement tables for all 12 Tử Vi branch positions (1..12)
const CANONICAL_SEATS_BY_TUVI = Array.from({ length: 13 }, () => null);
const CANONICAL_MAJOR_BRANCH_BY_TUVI = Array.from({ length: 13 }, () => null);

for (let tv = 1; tv <= 12; tv += 1) {
    const tp = wrapIndex(18 - tv);
    const seats = Array.from({ length: 13 }, () => []);
    const starToBranch = {};
    for (let i = 0; i < 12; i += 1) {
        if (tuviRing[i]) {
            const b = wrapIndex(tv - i);
            const sid = VN_TO_MAJOR_ID.get(tuviRing[i]);
            seats[b].push(sid);
            starToBranch[sid] = b;
        }
        if (phuRing[i]) {
            const b = wrapIndex(tp + i);
            const sid = VN_TO_MAJOR_ID.get(phuRing[i]);
            seats[b].push(sid);
            starToBranch[sid] = b;
        }
    }
    CANONICAL_SEATS_BY_TUVI[tv] = deepFreeze(seats);
    CANONICAL_MAJOR_BRANCH_BY_TUVI[tv] = deepFreeze(starToBranch);
}

function parsePoleGeometry(poleGeometry) {
    const match = /^tuVi=([^|]+)\|seat=([^|]+)\|opp=([^|]+)\|extEmpty=(\d+)$/.exec(String(poleGeometry ?? ''));
    if (!match) return null;
    const tuViBranchId = BRANCH_ID_BY_VN.get(match[1]) ?? 0;
    const seatBranchId = BRANCH_ID_BY_VN.get(match[2]) ?? 0;
    const oppBranchId = BRANCH_ID_BY_VN.get(match[3]) ?? 0;
    const extEmptyCount = Number(match[4]);
    if (
        tuViBranchId < 1 || seatBranchId < 1 || oppBranchId < 1
        || wrapIndex(seatBranchId + 6) !== oppBranchId
        || !Number.isInteger(extEmptyCount) || extEmptyCount < 0 || extEmptyCount > 3
    ) {
        return null;
    }
    return { tuViBranchId, seatBranchId, oppBranchId, extEmptyCount };
}

// Build bijective 144-cell lookup (tuViBranchId:seatBranchId -> canonical system or VCD axis record)
const CELL_LOOKUP = new Map();

for (const sys of systemsDoc.sixtyStarSystems) {
    const hostStarIds = Object.freeze(sys.hostVector.split('+').filter(Boolean));
    const rawOppositeStarIds = Object.freeze(
        sys.oppositeVector === 'VCD' ? [] : sys.oppositeVector.split('+').filter(Boolean)
    );
    const shortSystemCode = `SYS_${String(sys.systemIndex).padStart(2, '0')}`;
    for (const poleKey of ['poleA', 'poleB']) {
        const poleObj = sys[poleKey];
        const parsed = parsePoleGeometry(poleObj?.poleGeometry);
        if (!parsed) throw new Error(`TRUNG_CHAU_60_INVALID_POLE_GEOMETRY:${sys.systemId}:${poleKey}`);
        const cellKey = `${parsed.tuViBranchId}:${parsed.seatBranchId}`;
        if (CELL_LOOKUP.has(cellKey)) throw new Error(`TRUNG_CHAU_60_DUPLICATE_CELL:${cellKey}`);
        CELL_LOOKUP.set(cellKey, deepFreeze({
            classificationKind: 'STAR_SYSTEM',
            systemIndex: sys.systemIndex,
            systemId: sys.systemId,
            shortSystemCode,
            vcdAxisIndex: null,
            vcdAxisId: null,
            vcdSystemId: null,
            canonicalEntryId: sys.systemId,
            orbitId: sys.orbitId,
            branchPairVn: sys.branchPairVn,
            hostKind: sys.hostKind,
            hostStarIds,
            rawOppositeStarIds,
            oppositeIsVcd: Boolean(sys.oppositeIsVcd),
            poleKey,
            tuViBranchId: parsed.tuViBranchId,
            seatBranchId: parsed.seatBranchId,
            oppBranchId: parsed.oppBranchId,
            extEmptyCount: parsed.extEmptyCount,
            poleVectors: {
                poleGeometry: poleObj.poleGeometry,
                tptcPreBorrow: poleObj.tptcPreBorrow,
                tptcPostBorrow: poleObj.tptcPostBorrow,
                flankAndNhiHopRaw: poleObj.flankAndNhiHopRaw,
                hostOrBorrowedGrades: poleObj.hostOrBorrowedGrades,
            },
            tuHoaStemMap: sys.tuHoaStemMap,
            d3DisputedHooks: sys.d3DisputedHooks,
        }));
    }
}

for (const vcd of systemsDoc.twelveVcdAxes) {
    const borrowedOppositeStarIds = Object.freeze(vcd.borrowedOppositeVector.split('+').filter(Boolean));
    for (const poleKey of ['poleA', 'poleB']) {
        const poleObj = vcd[poleKey];
        const parsed = parsePoleGeometry(poleObj?.poleGeometry);
        if (!parsed) throw new Error(`TRUNG_CHAU_60_INVALID_VCD_POLE_GEOMETRY:${vcd.vcdSystemId}:${poleKey}`);
        const cellKey = `${parsed.tuViBranchId}:${parsed.seatBranchId}`;
        if (CELL_LOOKUP.has(cellKey)) throw new Error(`TRUNG_CHAU_60_DUPLICATE_CELL:${cellKey}`);
        CELL_LOOKUP.set(cellKey, deepFreeze({
            classificationKind: 'VCD_AXIS',
            systemIndex: null,
            systemId: null,
            shortSystemCode: null,
            vcdAxisIndex: vcd.vcdAxisIndex,
            vcdAxisId: vcd.vcdSystemId,
            vcdSystemId: vcd.vcdSystemId,
            canonicalEntryId: vcd.vcdSystemId,
            orbitId: vcd.orbitId,
            branchPairVn: vcd.emptyBranchesVn,
            hostKind: 'VO_CHINH_DIEU',
            hostStarIds: [],
            rawOppositeStarIds: borrowedOppositeStarIds,
            oppositeIsVcd: false,
            poleKey,
            tuViBranchId: parsed.tuViBranchId,
            seatBranchId: parsed.seatBranchId,
            oppBranchId: parsed.oppBranchId,
            extEmptyCount: parsed.extEmptyCount,
            twoVcdInTriadCommitted: Boolean(poleObj.twoVcdInTriad),
            oppVsEmptyT1Shift: poleObj.oppVsEmptyT1Shift,
            poleVectors: {
                poleGeometry: poleObj.poleGeometry,
                tptcPreBorrow: poleObj.tptcPreBorrow,
                tptcPostBorrow: poleObj.tptcPostBorrow,
                flankAndNhiHopRaw: poleObj.flankAndNhiHopRaw,
                hostOrBorrowedGrades: poleObj.hostOrBorrowedGrades,
            },
            tuHoaStemMap: null,
            d3DisputedHooks: null,
        }));
    }
}

if (CELL_LOOKUP.size !== 144) {
    throw new Error('TRUNG_CHAU_60_INCOMPLETE_144_CELL_BIJECTION');
}

function sameStarSet(a, b) {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();
    return sortedA.every((id, idx) => id === sortedB[idx]);
}

function vecStr(starIds) {
    return starIds.length === 0 ? 'VCD' : starIds.join('+');
}

function computeTuHoaForTptcSet(tptcStarSet) {
    const parts = [];
    for (let c = 0; c < 10; c += 1) {
        const hits = [];
        const row = tuHoaMap[String(c)] || tuHoaMap[c] || [];
        for (let s = 0; s < 4; s += 1) {
            const sid = ALL_CATALOG_VN_TO_ID.get(row[s]);
            if (sid && MAIN_STAR_IDS.includes(sid) && tptcStarSet.has(sid)) {
                hits.push(`${sid}.${HOA_SLOTS[s]}`);
            }
        }
        if (hits.length > 0) {
            parts.push(`${THIEN_CAN[c]}:${hits.join(',')}`);
        }
    }
    const d3Hooks = [];
    if (
        tptcStarSet.has('thien_dong')
        || tptcStarSet.has('thien_tuong')
        || tptcStarSet.has('thai_am')
        || tptcStarSet.has('thien_co')
    ) {
        d3Hooks.push('Canh:hoa_khoa_ky');
    }
    if (tptcStarSet.has('thai_duong') || tptcStarSet.has('thien_luong')) {
        d3Hooks.push('Tân:hoa_quyen');
    }
    if (tptcStarSet.has('thien_phu')) {
        d3Hooks.push('Nhâm:hoa_khoa_thien_phu_vs_ta_phu');
    }
    return {
        tuHoaStemMap: parts.join('|'),
        d3DisputedHooks: d3Hooks.length > 0 ? d3Hooks.join('|') : 'NONE_MAJOR_DIRECT',
    };
}

/**
 * Safely snapshots and validates a B3 normalized chart without invoking any caller Proxy trap or getter.
 * Fails closed with reasonCode 'INCOMPLETE_MAIN_STAR_INVENTORY' on any incomplete, malformed, or corrupted chart.
 */
function prepareSafeChart(rawChart) {
    const fail = (secondaryCode, inventory = null, primaryReason = 'INCOMPLETE_MAIN_STAR_INVENTORY', status = 'NOT_EVALUABLE') => ({
        ok: false,
        status,
        reasonCode: primaryReason,
        errorCodes: secondaryCode && secondaryCode !== primaryReason
            ? [primaryReason, secondaryCode]
            : [primaryReason],
        holds: [primaryReason, 'D5_NOT_ADOPTED'],
        inventory: inventory || {
            complete: false,
            missing: [...MAIN_STAR_IDS],
            duplicated: [],
            inconsistent: [],
        },
    });

    if (rawChart === null || typeof rawChart !== 'object' || types.isProxy(rawChart)) {
        return fail('UNREADABLE_OR_UNSAFE_CHART');
    }
    const snap = snapshotData(rawChart, CHART_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return fail('UNREADABLE_OR_UNSAFE_CHART');
    }
    const chart = snap.value;
    if (chart.ok === false) {
        return fail('CHART_MARKED_NOT_OK');
    }
    if (chart.schoolId !== undefined && chart.schoolId !== null && chart.schoolId !== DEFAULT_SCHOOL.id) {
        return fail('UNAUTHORIZED_SCHOOL_PROFILE', mainStarInventory(chart), 'UNAUTHORIZED_SCHOOL_PROFILE', 'BLOCKED');
    }

    if (
        chart.lunarYearUncertain === true
        || chart.calendarBoundaryUncertain === true
        || chart.lunar?.yearBoundaryUncertain === true
        || chart.lunar?.lunarYearUncertain === true
        || chart.lunar?.calendarBoundaryUncertain === true
    ) {
        return fail('CALENDAR_CERTAINTY_NOT_COMPUTED', mainStarInventory(chart), 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'UNRESOLVED');
    }
    if (chart.input !== undefined && chart.input !== null && !isPlainRecord(chart.input)) {
        return fail('NOT_EVALUABLE_CALENDAR', mainStarInventory(chart), 'CALENDAR_CERTAINTY_NOT_COMPUTED', 'UNRESOLVED');
    }
    if (isPlainRecord(chart.input)) {
        const { day, month, year } = chart.input;
        const hasDateInput =
            (day !== undefined && day !== null)
            || (month !== undefined && month !== null)
            || (year !== undefined && year !== null);
        if (hasDateInput) {
            if (
                Number.isSafeInteger(day)
                && Number.isSafeInteger(month)
                && Number.isSafeInteger(year)
                && isB3LunarYearUncertain({ day, month, year })
            ) {
                return fail('CALENDAR_CERTAINTY_NOT_COMPUTED', mainStarInventory(chart), 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'UNRESOLVED');
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return fail('NOT_EVALUABLE_CALENDAR', mainStarInventory(chart), 'CALENDAR_CERTAINTY_NOT_COMPUTED', 'UNRESOLVED');
            }
        }
    }
    if (
        (chart.calendar !== undefined && chart.calendar !== null && !isPlainRecord(chart.calendar))
        || (chart.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED')
        || (isPlainRecord(chart.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
        if (isPlainRecord(chart.calendar) && chart.calendar.certainty === 'BOUNDARY_UNCERTAIN') {
            return fail('CALENDAR_CERTAINTY_NOT_COMPUTED', mainStarInventory(chart), 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'UNRESOLVED');
        }
        return fail('NOT_EVALUABLE_CALENDAR', mainStarInventory(chart), 'CALENDAR_CERTAINTY_NOT_COMPUTED', 'UNRESOLVED');
    }

    const inv = mainStarInventory(chart);
    if (!inv.complete || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return fail('MAIN_STAR_INVENTORY_INCOMPLETE', inv);
    }

    const byBranch = new Map();
    const byFunction = new Map();
    const actualMajorBranch = new Map();
    const allStarPlacements = new Map();

    for (let i = 0; i < 12; i += 1) {
        const palace = chart.palaces[i];
        if (!isPlainRecord(palace)) {
            return fail('INVALID_PALACE_RECORD', inv);
        }
        const branchId = palace.branchId;
        if (!Number.isInteger(branchId) || branchId < 1 || branchId > 12 || byBranch.has(branchId)) {
            return fail('INVALID_OR_DUPLICATE_BRANCH_ID', inv);
        }
        if (palace.id !== undefined && palace.id !== null && String(palace.id) !== String(branchId)) {
            return fail('PALACE_ID_BRANCH_MISMATCH', inv);
        }
        if (
            palace.branchName !== undefined
            && palace.branchName !== null
            && (typeof palace.branchName !== 'string' || normalizeChi(palace.branchName) !== normalizeChi(DIA_CHI[branchId]))
        ) {
            return fail('PALACE_BRANCH_NAME_MISMATCH', inv);
        }
        const functionId = palace.functionId;
        if (typeof functionId !== 'string' || !CANONICAL_FUNCTION_SET.has(functionId) || byFunction.has(functionId)) {
            return fail('INVALID_OR_DUPLICATE_FUNCTION_ID', inv);
        }
        if (!Array.isArray(palace.stars)) {
            return fail('MISSING_PALACE_STARS_ARRAY', inv);
        }

        for (const star of palace.stars) {
            if (!isPlainRecord(star) || typeof star.starId !== 'string' || star.starId.length === 0) {
                return fail('INVALID_STAR_INSTANCE', inv);
            }
            if (!VALID_STAR_CATEGORIES.has(star.category)) {
                return fail('INVALID_STAR_CATEGORY', inv);
            }
            const catalogEntry = getStarById(star.starId);
            if (catalogEntry && catalogEntry.category !== star.category) {
                return fail('CATALOG_CATEGORY_MISMATCH', inv);
            }
            if (star.palaceId !== undefined && star.palaceId !== null && String(star.palaceId) !== String(branchId)) {
                return fail('STAR_PALACE_ID_MISMATCH', inv);
            }
            if (star.category === 'chinh_tinh') {
                actualMajorBranch.set(star.starId, branchId);
            }
            if (!allStarPlacements.has(star.starId)) {
                allStarPlacements.set(star.starId, []);
            }
            allStarPlacements.get(star.starId).push(branchId);
        }

        byBranch.set(branchId, palace);
        byFunction.set(functionId, palace);
    }

    if (
        chart.menhPalaceId !== undefined
        && chart.menhPalaceId !== null
        && String(chart.menhPalaceId) !== String(byFunction.get('menh')?.branchId)
    ) {
        return fail('MENH_PALACE_ID_MISMATCH', inv);
    }

    if (chart.byStarId !== undefined && chart.byStarId !== null) {
        if (!isPlainRecord(chart.byStarId)) {
            return fail('INVALID_BY_STAR_ID_INDEX', inv);
        }
        for (const majorId of MAIN_STAR_IDS) {
            const entries = chart.byStarId[majorId];
            if (!Array.isArray(entries) || entries.length !== 1 || Number(entries[0]?.palaceId) !== actualMajorBranch.get(majorId)) {
                return fail('BY_STAR_ID_MISMATCH', inv);
            }
        }
        for (const [sid, entries] of Object.entries(chart.byStarId)) {
            const actualBranches = allStarPlacements.get(sid) || [];
            if (
                !Array.isArray(entries)
                || entries.length !== actualBranches.length
                || entries.some((entry, idx) => !isPlainRecord(entry) || Number(entry.palaceId) !== actualBranches[idx])
            ) {
                return fail('BY_STAR_ID_MISMATCH', inv);
            }
        }
    }

    const tuViBranchId = actualMajorBranch.get('tu_vi');
    if (!Number.isInteger(tuViBranchId) || tuViBranchId < 1 || tuViBranchId > 12) {
        return fail('MISSING_TU_VI_BRANCH', inv);
    }

    const expectedMajorBranches = CANONICAL_MAJOR_BRANCH_BY_TUVI[tuViBranchId];
    for (const majorId of MAIN_STAR_IDS) {
        if (actualMajorBranch.get(majorId) !== expectedMajorBranches[majorId]) {
            return fail('CORRUPTED_MAJOR_RING_TOPOLOGY', inv);
        }
    }

    const thienPhuBranchId = actualMajorBranch.get('thien_phu');
    const thaiDuongBranchId = actualMajorBranch.get('thai_duong');
    const thaiAmBranchId = actualMajorBranch.get('thai_am');
    if (
        thienPhuBranchId !== wrapIndex(18 - tuViBranchId)
        || (thaiDuongBranchId + thaiAmBranchId) % 12 !== 4
    ) {
        return fail('CORRUPTED_MAJOR_RING_TOPOLOGY', inv);
    }

    const orbitNumber = ((tuViBranchId - 1) % 6) + 1;
    const orbitMeta = TRUNG_CHAU_ORBITS[orbitNumber - 1];
    const schoolProfileId = DEFAULT_SCHOOL.id;

    return {
        ok: true,
        chart,
        schoolProfileId,
        byBranch,
        byFunction,
        actualMajorBranch,
        tuViBranchId,
        thienPhuBranchId,
        thaiDuongBranchId,
        thaiAmBranchId,
        orbitNumber,
        orbitMeta,
        inventory: {
            complete: true,
            missing: [],
            duplicated: [],
            inconsistent: [],
        },
    };
}

function resolveTargetPalace(safeChart, branchOrFunctionId) {
    if (
        branchOrFunctionId === null
        || branchOrFunctionId === undefined
        || typeof branchOrFunctionId === 'object'
        || typeof branchOrFunctionId === 'function'
        || typeof branchOrFunctionId === 'boolean'
        || typeof branchOrFunctionId === 'symbol'
        || types.isProxy(branchOrFunctionId)
    ) {
        return null;
    }
    if (typeof branchOrFunctionId === 'number') {
        if (!Number.isInteger(branchOrFunctionId) || branchOrFunctionId < 1 || branchOrFunctionId > 12) {
            return null;
        }
        return safeChart.byBranch.get(branchOrFunctionId) || null;
    }
    if (typeof branchOrFunctionId === 'string') {
        if (!CANONICAL_FUNCTION_SET.has(branchOrFunctionId)) {
            return null;
        }
        return safeChart.byFunction.get(branchOrFunctionId) || null;
    }
    return null;
}

function summarizeStarInstance(star) {
    return {
        starId: star.starId,
        canonicalName: typeof star.canonicalName === 'string' ? star.canonicalName : (getStarById(star.starId)?.displayName ?? star.starId),
        category: star.category,
        brightness: typeof star.brightness === 'string' ? star.brightness : null,
        association: isPlainRecord(star.association)
            ? {
                type: typeof star.association.type === 'string' ? star.association.type : null,
                sourceStarId: typeof star.association.sourceStarId === 'string' ? star.association.sourceStarId : null,
                status: typeof star.association.status === 'string' ? star.association.status : null,
            }
            : null,
    };
}

function extractPalaceCategories(palace) {
    const majors = [];
    const supporting = [];
    const tuHoa = [];
    const explicitMarkers = [];

    for (const star of palace.stars) {
        const summary = summarizeStarInstance(star);
        if (star.category === 'chinh_tinh') majors.push(summary);
        else if (star.category === 'phu_tinh') supporting.push(summary);
        else if (star.category === 'tu_hoa') tuHoa.push(summary);
        else if (star.category === 'marker') explicitMarkers.push(summary);
    }

    const markerDetails = [...explicitMarkers];
    const seenMarkerIds = new Set(explicitMarkers.map((m) => m.starId));
    if (Boolean(palace.isTuan) && !seenMarkerIds.has('tuan')) {
        markerDetails.push({
            starId: 'tuan',
            canonicalName: 'Tuần',
            category: 'marker',
            brightness: null,
            association: null,
        });
        seenMarkerIds.add('tuan');
    }
    if (Boolean(palace.isTriet) && !seenMarkerIds.has('triet')) {
        markerDetails.push({
            starId: 'triet',
            canonicalName: 'Triệt',
            category: 'marker',
            brightness: null,
            association: null,
        });
        seenMarkerIds.add('triet');
    }

    const majorStarIds = majors.map((s) => s.starId);
    const supportingStarIds = supporting.map((s) => s.starId);
    const tuHoaStarIds = tuHoa.map((s) => s.starId);
    const markerIds = markerDetails.map((s) => s.starId);

    return {
        majorStarIds,
        supportingStarIds,
        tuHoaStarIds,
        markerIds,
        isVoChinhDieu: majorStarIds.length === 0,
        isTuan: seenMarkerIds.has('tuan'),
        isTriet: seenMarkerIds.has('triet'),
        starIdsByCategory: {
            chinh_tinh: majorStarIds,
            phu_tinh: supportingStarIds,
            tu_hoa: tuHoaStarIds,
            marker: markerIds,
        },
        starsByCategory: {
            chinh_tinh: majors,
            phu_tinh: supporting,
            tu_hoa: tuHoa,
            marker: markerDetails,
        },
    };
}

function buildBanCungNode(palace) {
    const cats = extractPalaceCategories(palace);
    return {
        branchId: palace.branchId,
        branchVn: TRUNG_CHAU_BRANCH_VN[palace.branchId],
        engineBranchName: typeof palace.branchName === 'string' ? palace.branchName : DIA_CHI[palace.branchId],
        functionId: palace.functionId,
        isMenh: palace.functionId === 'menh',
        isThan: Boolean(palace.isThan),
        occupancyRole: 'ACTUAL_OCCUPANCY',
        isVoChinhDieu: cats.isVoChinhDieu,
        isTuan: cats.isTuan,
        isTriet: cats.isTriet,
        occupyingMajorStarIds: cats.majorStarIds,
        occupyingSupportingStarIds: cats.supportingStarIds,
        occupyingTuHoaStarIds: cats.tuHoaStarIds,
        markerIds: cats.markerIds,
        starIdsByCategory: cats.starIdsByCategory,
        starsByCategory: cats.starsByCategory,
    };
}

function buildExternalPalaceNode(palace, relationKind, relativeOffset) {
    const cats = extractPalaceCategories(palace);
    return {
        branchId: palace.branchId,
        branchVn: TRUNG_CHAU_BRANCH_VN[palace.branchId],
        engineBranchName: typeof palace.branchName === 'string' ? palace.branchName : DIA_CHI[palace.branchId],
        functionId: palace.functionId,
        relationKind,
        relativeOffset,
        aspectRole: 'GEOMETRY_ONLY_NOT_OCCUPANCY',
        isVoChinhDieu: cats.isVoChinhDieu,
        isTuan: cats.isTuan,
        isTriet: cats.isTriet,
        majorStarIds: cats.majorStarIds,
        supportingStarIds: cats.supportingStarIds,
        tuHoaStarIds: cats.tuHoaStarIds,
        markerIds: cats.markerIds,
        starIdsByCategory: cats.starIdsByCategory,
        starsByCategory: cats.starsByCategory,
    };
}

function buildOrbitObject(safeChart) {
    const {
        orbitNumber,
        orbitMeta,
        tuViBranchId,
        thienPhuBranchId,
        thaiDuongBranchId,
        thaiAmBranchId,
        schoolProfileId,
        actualMajorBranch,
        inventory,
    } = safeChart;
    const sunMoonSumMod12 = (thaiDuongBranchId + thaiAmBranchId) % 12;
    const majorStarBranchById = {};
    for (const sid of MAIN_STAR_IDS) {
        majorStarBranchById[sid] = actualMajorBranch.get(sid);
    }
    return {
        ok: true,
        status: 'EVALUATED',
        ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        schoolProfileId,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        orbitNumber,
        orbitIndex: orbitNumber,
        orbitId: orbitMeta.orbitId,
        orbitBranchPairVn: orbitMeta.orbitBranchPairVn,
        orbitPoleKey: tuViBranchId <= 6 ? 'poleA' : 'poleB',
        tuViBranchId,
        tuViBranchVn: TRUNG_CHAU_BRANCH_VN[tuViBranchId],
        thienPhuBranchId,
        thienPhuBranchVn: TRUNG_CHAU_BRANCH_VN[thienPhuBranchId],
        tuPhuMirrorSatisfied: thienPhuBranchId === wrapIndex(18 - tuViBranchId),
        thaiDuongBranchId,
        thaiDuongBranchVn: TRUNG_CHAU_BRANCH_VN[thaiDuongBranchId],
        thaiAmBranchId,
        thaiAmBranchVn: TRUNG_CHAU_BRANCH_VN[thaiAmBranchId],
        sunMoonSumMod12,
        sunMoonInvariantSatisfied: sunMoonSumMod12 === 4,
        expectedPopulatedCount: orbitMeta.expectedPopulatedCount,
        expectedSoloCount: orbitMeta.expectedSoloCount,
        expectedDualCount: orbitMeta.expectedDualCount,
        expectedVcdCount: orbitMeta.expectedVcdCount,
        majorStarBranchById,
        inventory,
    };
}

/**
 * 1. Validates complete 14-major star inventory and identifies exact Tử-Phủ Orbit (1..6) and (Sun + Moon) ≡ 4 (mod 12) invariant.
 */
export function identifyChartOrbit(chart) {
    const safeChart = prepareSafeChart(chart);
    if (!safeChart.ok) {
        return deepFreeze({
            ok: false,
            status: safeChart.status,
            reason: safeChart.reasonCode,
            reasonCode: safeChart.reasonCode,
            errorCodes: safeChart.errorCodes,
            holds: safeChart.holds,
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
            orbitNumber: null,
            orbitIndex: null,
            orbitId: null,
            orbitBranchPairVn: null,
            orbitPoleKey: null,
            tuViBranchId: null,
            thienPhuBranchId: null,
            thaiDuongBranchId: null,
            thaiAmBranchId: null,
            sunMoonSumMod12: null,
            sunMoonInvariantSatisfied: false,
            inventory: safeChart.inventory,
        });
    }
    return deepFreeze(buildOrbitObject(safeChart));
}

/**
 * 2. Evaluates palace geometry (bản cung, xung chiếu, tam hợp, tam phương tứ chính, giáp ±1, nhị hợp),
 * tagging ACTUAL_OCCUPANCY on bản cung and GEOMETRY_ONLY_NOT_OCCUPANCY on all external palaces.
 */
export function evaluatePalaceGeometry(chart, branchOrFunctionId) {
    const safeChart = prepareSafeChart(chart);
    if (!safeChart.ok) {
        return deepFreeze({
            ok: false,
            status: safeChart.status,
            reason: safeChart.reasonCode,
            reasonCode: safeChart.reasonCode,
            errorCodes: safeChart.errorCodes,
            holds: safeChart.holds,
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
            banCung: null,
            xungChieu: null,
            tamHop: null,
            tamPhuongTuChinh: null,
            giap: null,
            nhiHop: null,
        });
    }

    const targetPalace = resolveTargetPalace(safeChart, branchOrFunctionId);
    if (!targetPalace) {
        return deepFreeze({
            ok: false,
            status: 'NOT_EVALUABLE',
            reason: 'INVALID_PALACE_SELECTOR',
            reasonCode: 'INVALID_PALACE_SELECTOR',
            errorCodes: ['INVALID_PALACE_SELECTOR'],
            holds: ['INVALID_PALACE_SELECTOR', 'D5_NOT_ADOPTED'],
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
            banCung: null,
            xungChieu: null,
            tamHop: null,
            tamPhuongTuChinh: null,
            giap: null,
            nhiHop: null,
        });
    }

    const branchId = targetPalace.branchId;
    const rel = branchIndexRelations(branchId);
    const oppBranchId = rel.xungChieu;
    const p4BranchId = rel.tamHop[0];
    const m4BranchId = rel.tamHop[1];
    const m1BranchId = rel.giap[0];
    const p1BranchId = rel.giap[1];
    const nhiHopBranchId = nhiHop(branchId);
    const nhiHopFormulaBranchId = wrapIndex(15 - branchId);

    const banCung = buildBanCungNode(targetPalace);
    const xungChieu = buildExternalPalaceNode(safeChart.byBranch.get(oppBranchId), 'xung_chieu', '+6');
    const forwardWingP4 = buildExternalPalaceNode(safeChart.byBranch.get(p4BranchId), 'tam_hop_forward_p4', '+4');
    const backwardWingM4 = buildExternalPalaceNode(safeChart.byBranch.get(m4BranchId), 'tam_hop_backward_m4', '-4');
    const backwardFlankM1 = buildExternalPalaceNode(safeChart.byBranch.get(m1BranchId), 'giap_backward_m1', '-1');
    const forwardFlankP1 = buildExternalPalaceNode(safeChart.byBranch.get(p1BranchId), 'giap_forward_p1', '+1');
    const nhiHopNode = {
        ...buildExternalPalaceNode(safeChart.byBranch.get(nhiHopBranchId), 'nhi_hop', 'six_harmony'),
        sixHarmonyFormulaSatisfied: nhiHopBranchId === nhiHopFormulaBranchId,
        formulaOneBased: 'wrapIndex(15 - branchId)',
    };

    const externalEmptyMajorCount =
        (xungChieu.isVoChinhDieu ? 1 : 0)
        + (forwardWingP4.isVoChinhDieu ? 1 : 0)
        + (backwardWingM4.isVoChinhDieu ? 1 : 0);

    const aggregatedMajorStarIdsPreBorrow = [
        ...new Set([
            ...banCung.occupyingMajorStarIds,
            ...xungChieu.majorStarIds,
            ...forwardWingP4.majorStarIds,
            ...backwardWingM4.majorStarIds,
        ]),
    ];

    return deepFreeze({
        ok: true,
        status: 'EVALUATED',
        ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        schoolProfileId: safeChart.schoolProfileId,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        branchId,
        branchVn: TRUNG_CHAU_BRANCH_VN[branchId],
        functionId: targetPalace.functionId,
        banCung,
        xungChieu,
        tamHop: {
            aspectRole: 'GEOMETRY_ONLY_NOT_OCCUPANCY',
            branchIds: [p4BranchId, m4BranchId],
            forwardWingP4,
            backwardWingM4,
            wings: [forwardWingP4, backwardWingM4],
        },
        tamPhuongTuChinh: {
            branchIds: [...rel.tamPhuongTuChinh],
            banCung,
            externalPalaces: [xungChieu, forwardWingP4, backwardWingM4],
            palaces: [banCung, forwardWingP4, backwardWingM4, xungChieu],
            externalEmptyMajorCount,
            aggregatedMajorStarIdsPreBorrow,
        },
        giap: {
            aspectRole: 'GEOMETRY_ONLY_NOT_OCCUPANCY',
            branchIds: [m1BranchId, p1BranchId],
            backwardFlankM1,
            forwardFlankP1,
            flanks: [backwardFlankM1, forwardFlankP1],
            flankingMajorStarIds: [...backwardFlankM1.majorStarIds, ...forwardFlankP1.majorStarIds],
            flankingSupportingStarIds: [...backwardFlankM1.supportingStarIds, ...forwardFlankP1.supportingStarIds],
            flankingTuHoaStarIds: [...backwardFlankM1.tuHoaStarIds, ...forwardFlankP1.tuHoaStarIds],
        },
        nhiHop: nhiHopNode,
    });
}

function evaluateSinglePalaceSystemInternal(safeChart, targetPalace) {
    const branchId = targetPalace.branchId;
    const tuViBranchId = safeChart.tuViBranchId;
    const cellKey = `${tuViBranchId}:${branchId}`;
    const cellSpec = CELL_LOOKUP.get(cellKey);

    const rel = branchIndexRelations(branchId);
    const oppBranchId = rel.xungChieu;
    const p4BranchId = rel.tamHop[0];
    const m4BranchId = rel.tamHop[1];
    const m1BranchId = rel.giap[0];
    const p1BranchId = rel.giap[1];
    const nhiHopBranchId = nhiHop(branchId);

    const majorsOfBranch = (b) => safeChart.byBranch
        .get(b)
        .stars
        .filter((s) => s.category === 'chinh_tinh');

    const selfMajorStars = majorsOfBranch(branchId);
    const occupyingMajorStarIds = selfMajorStars.map((s) => s.starId);
    const isVoChinhDieu = occupyingMajorStarIds.length === 0;

    const oppMajorStars = majorsOfBranch(oppBranchId);
    const rawOppositeMajorStarIds = oppMajorStars.map((s) => s.starId);
    const p4MajorStarIds = majorsOfBranch(p4BranchId).map((s) => s.starId);
    const m4MajorStarIds = majorsOfBranch(m4BranchId).map((s) => s.starId);
    const m1MajorStarIds = majorsOfBranch(m1BranchId).map((s) => s.starId);
    const p1MajorStarIds = majorsOfBranch(p1BranchId).map((s) => s.starId);
    const nhiHopMajorStarIds = majorsOfBranch(nhiHopBranchId).map((s) => s.starId);

    if (!cellSpec || !sameStarSet(occupyingMajorStarIds, cellSpec.hostStarIds)) {
        return {
            ok: false,
            status: 'NOT_EVALUABLE',
            reason: 'INCOMPLETE_MAIN_STAR_INVENTORY',
            reasonCode: 'INCOMPLETE_MAIN_STAR_INVENTORY',
            errorCodes: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'CORRUPTED_MAJOR_RING_TOPOLOGY'],
            holds: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'],
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        };
    }

    const extEmptyCount =
        (rawOppositeMajorStarIds.length === 0 ? 1 : 0)
        + (p4MajorStarIds.length === 0 ? 1 : 0)
        + (m4MajorStarIds.length === 0 ? 1 : 0);

    const oppositeIsVcd = rawOppositeMajorStarIds.length === 0;
    const isSelfReflectedOpposite = !isVoChinhDieu && oppositeIsVcd;
    const isOrbit6SelfReflectedOpposite = isSelfReflectedOpposite && ORBIT_6_SELF_REFLECTED_SET.has(cellSpec.systemId);
    const isSys55UniquePreBorrowVacuum =
        cellSpec.systemId === SYS_55_UNIQUE_VACUUM_SYSTEM_ID
        && extEmptyCount === 3;
    const twoVcdInTriadPreBorrow =
        ((isVoChinhDieu ? 1 : 0) + (p4MajorStarIds.length === 0 ? 1 : 0) + (m4MajorStarIds.length === 0 ? 1 : 0)) >= 2;

    const buildWingVirtualPreview = (wingBranchId) => {
        const wingPalace = safeChart.byBranch.get(wingBranchId);
        const wingNativeIds = majorsOfBranch(wingBranchId).map((s) => s.starId);
        if (wingNativeIds.length > 0) {
            return {
                branchId: wingBranchId,
                branchVn: TRUNG_CHAU_BRANCH_VN[wingBranchId],
                functionId: wingPalace.functionId,
                source: 'NATIVE_OCCUPANCY',
                actualOccupyingMajorStarIds: wingNativeIds,
                virtualBorrowedMajorStarIds: [],
                borrowedFromBranchId: null,
                borrowedFromBranchVn: null,
            };
        }
        const donorBranchId = wrapIndex(wingBranchId + 6);
        const donorMajorIds = majorsOfBranch(donorBranchId).map((s) => s.starId);
        return {
            branchId: wingBranchId,
            branchVn: TRUNG_CHAU_BRANCH_VN[wingBranchId],
            functionId: wingPalace.functionId,
            source: 'VIRTUAL_BORROW_FROM_OPPOSITE',
            actualOccupyingMajorStarIds: [],
            virtualBorrowedMajorStarIds: donorMajorIds,
            borrowedFromBranchId: donorBranchId,
            borrowedFromBranchVn: TRUNG_CHAU_BRANCH_VN[donorBranchId],
        };
    };

    const p4Virtual = buildWingVirtualPreview(p4BranchId);
    const m4Virtual = buildWingVirtualPreview(m4BranchId);

    const selfEffectivePreviewIds = isVoChinhDieu ? rawOppositeMajorStarIds : occupyingMajorStarIds;
    const p4EffectivePreviewIds = p4Virtual.actualOccupyingMajorStarIds.length > 0
        ? p4Virtual.actualOccupyingMajorStarIds
        : p4Virtual.virtualBorrowedMajorStarIds;
    const m4EffectivePreviewIds = m4Virtual.actualOccupyingMajorStarIds.length > 0
        ? m4Virtual.actualOccupyingMajorStarIds
        : m4Virtual.virtualBorrowedMajorStarIds;

    const postBorrowTriadDistinctMajorStarIds = [
        ...new Set([
            ...selfEffectivePreviewIds,
            ...p4EffectivePreviewIds,
            ...m4EffectivePreviewIds,
        ]),
    ];

    const tptcSetPostBorrow = new Set([
        ...postBorrowTriadDistinctMajorStarIds,
        ...rawOppositeMajorStarIds,
    ]);
    const computedTuHoa = computeTuHoaForTptcSet(tptcSetPostBorrow);

    const canonicalSeats = CANONICAL_SEATS_BY_TUVI[tuViBranchId];
    const recomputedPreBorrow = `host=${vecStr(canonicalSeats[branchId])}|opp=${vecStr(canonicalSeats[oppBranchId])}|p4=${vecStr(canonicalSeats[p4BranchId])}|m4=${vecStr(canonicalSeats[m4BranchId])}`;
    const postSeatsCanonical = (b) => {
        const s = canonicalSeats[b];
        return s.length > 0 ? s : canonicalSeats[wrapIndex(b + 6)];
    };
    const recomputedPostBorrow = `host=${vecStr(postSeatsCanonical(branchId))}|opp=${vecStr(canonicalSeats[oppBranchId])}|p4=${vecStr(postSeatsCanonical(p4BranchId))}|m4=${vecStr(postSeatsCanonical(m4BranchId))}`;
    const recomputedFlankNhiHop = `m1=${vecStr(canonicalSeats[m1BranchId])}|p1=${vecStr(canonicalSeats[p1BranchId])}|nhiHop=${TRUNG_CHAU_BRANCH_VN[nhiHopBranchId]}:${vecStr(canonicalSeats[nhiHopBranchId])}`;
    const externalSetsMatchCanonical =
        sameStarSet(m1MajorStarIds, canonicalSeats[m1BranchId])
        && sameStarSet(p1MajorStarIds, canonicalSeats[p1BranchId])
        && sameStarSet(nhiHopMajorStarIds, canonicalSeats[nhiHopBranchId]);

    const virtualBorrowPreview = {
        previewOnly: true,
        mutatesActualOccupancy: false,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        schoolRuleOrigin: 'TRUNG_CHAU_STEP1_JIE_XING_AN_GONG_PREVIEW_ONLY',
        extEmptyCountPreBorrow: extEmptyCount,
        isSys55ThreeOfThreeVacuum: isSys55UniquePreBorrowVacuum,
        isSelfReflectedOpposite,
        isOrbit6SelfReflectedSystem: isOrbit6SelfReflectedOpposite,
        twoVcdInTriadPreBorrow,
        selfSeat: isVoChinhDieu
            ? {
                branchId,
                branchVn: TRUNG_CHAU_BRANCH_VN[branchId],
                functionId: targetPalace.functionId,
                source: 'VIRTUAL_BORROW_FROM_OPPOSITE',
                actualOccupyingMajorStarIds: [],
                virtualBorrowedMajorStarIds: rawOppositeMajorStarIds,
                borrowedFromBranchId: oppBranchId,
                borrowedFromBranchVn: TRUNG_CHAU_BRANCH_VN[oppBranchId],
                retainedSourceBrightnessByStar: oppMajorStars.map((s) => ({
                    starId: s.starId,
                    retainedSourceBranchId: oppBranchId,
                    retainedBrightness: typeof s.brightness === 'string' ? s.brightness : null,
                    reEvaluatedAtEmptyBranch: false,
                })),
            }
            : {
                branchId,
                branchVn: TRUNG_CHAU_BRANCH_VN[branchId],
                functionId: targetPalace.functionId,
                source: 'NATIVE_OCCUPANCY',
                actualOccupyingMajorStarIds: occupyingMajorStarIds,
                virtualBorrowedMajorStarIds: [],
                borrowedFromBranchId: null,
                borrowedFromBranchVn: null,
                retainedSourceBrightnessByStar: [],
            },
        oppositeSeat: oppositeIsVcd
            ? {
                branchId: oppBranchId,
                branchVn: TRUNG_CHAU_BRANCH_VN[oppBranchId],
                functionId: safeChart.byBranch.get(oppBranchId).functionId,
                source: isOrbit6SelfReflectedOpposite
                    ? 'ORBIT6_SELF_REFLECTED_OPPOSITE_BORROW'
                    : 'SELF_REFLECTED_OPPOSITE_BORROW',
                isSelfReflectedOpposite: true,
                isOrbit6SelfReflected: isOrbit6SelfReflectedOpposite,
                actualOccupyingMajorStarIds: [],
                virtualBorrowedMajorStarIds: occupyingMajorStarIds,
                borrowedFromBranchId: branchId,
                borrowedFromBranchVn: TRUNG_CHAU_BRANCH_VN[branchId],
                retainedSourceBrightnessByStar: selfMajorStars.map((s) => ({
                    starId: s.starId,
                    retainedSourceBranchId: branchId,
                    retainedBrightness: typeof s.brightness === 'string' ? s.brightness : null,
                    reEvaluatedAtEmptyBranch: false,
                })),
            }
            : {
                branchId: oppBranchId,
                branchVn: TRUNG_CHAU_BRANCH_VN[oppBranchId],
                functionId: safeChart.byBranch.get(oppBranchId).functionId,
                source: 'NATIVE_OCCUPANCY',
                isSelfReflectedOpposite: false,
                isOrbit6SelfReflected: false,
                actualOccupyingMajorStarIds: rawOppositeMajorStarIds,
                virtualBorrowedMajorStarIds: [],
                borrowedFromBranchId: null,
                borrowedFromBranchVn: null,
                retainedSourceBrightnessByStar: [],
            },
        trineForwardP4Seat: p4Virtual,
        trineBackwardM4Seat: m4Virtual,
        postBorrowTriadDistinctMajorStarIds,
    };

    return {
        ok: true,
        status: 'EVALUATED',
        ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        schoolProfileId: safeChart.schoolProfileId,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        branchId,
        branchVn: TRUNG_CHAU_BRANCH_VN[branchId],
        engineBranchName: typeof targetPalace.branchName === 'string' ? targetPalace.branchName : DIA_CHI[branchId],
        functionId: targetPalace.functionId,
        occupancyRole: 'ACTUAL_OCCUPANCY',
        occupyingMajorStarIds,
        isVoChinhDieu,
        classificationKind: cellSpec.classificationKind,
        orbitNumber: safeChart.orbitNumber,
        orbitIndex: safeChart.orbitNumber,
        orbitId: cellSpec.orbitId,
        branchPairVn: cellSpec.branchPairVn,
        poleKey: cellSpec.poleKey,
        poleBranchId: branchId,
        poleBranchVn: TRUNG_CHAU_BRANCH_VN[branchId],
        oppositeBranchId: oppBranchId,
        oppositeBranchVn: TRUNG_CHAU_BRANCH_VN[oppBranchId],
        systemIndex: cellSpec.systemIndex,
        systemId: cellSpec.systemId,
        shortSystemCode: cellSpec.shortSystemCode,
        vcdAxisIndex: cellSpec.vcdAxisIndex,
        vcdAxisId: cellSpec.vcdAxisId,
        vcdSystemId: cellSpec.vcdSystemId,
        canonicalEntryId: cellSpec.canonicalEntryId,
        hostKind: cellSpec.hostKind,
        hostStarIds: cellSpec.hostStarIds,
        rawOppositeMajorStarIds,
        oppositeIsVcd,
        extEmptyCount,
        isSys55UniquePreBorrowVacuum,
        isSelfReflectedOpposite,
        isOrbit6SelfReflectedOpposite,
        twoVcdInTriadPreBorrow,
        poleVectors: {
            ...cellSpec.poleVectors,
            verifiedLiveMatch:
                externalSetsMatchCanonical
                && cellSpec.poleVectors.tptcPreBorrow === recomputedPreBorrow
                && cellSpec.poleVectors.tptcPostBorrow === recomputedPostBorrow
                && cellSpec.poleVectors.flankAndNhiHopRaw === recomputedFlankNhiHop,
        },
        tuHoaHooks: {
            tuHoaStemMap: cellSpec.tuHoaStemMap ?? computedTuHoa.tuHoaStemMap,
            d3DisputedHooks: cellSpec.d3DisputedHooks ?? computedTuHoa.d3DisputedHooks,
            d3AuthorityState: 'D3_DISPUTED_STEMS_UNRESOLVED',
        },
        virtualBorrowPreview,
    };
}

/**
 * 3. Maps an occupied palace to its canonical Trung Châu star system (SYS_01..SYS_60 + pole branch),
 * or maps an empty-major palace (Vô Chính Diệu) to its exact documented VCD structural axis (1 of 12 VCD axes),
 * keeping virtual borrow preview strictly separated from occupyingMajorStarIds.
 */
export function identifyPalaceStarSystem(chart, branchOrFunctionId) {
    const safeChart = prepareSafeChart(chart);
    if (!safeChart.ok) {
        return deepFreeze({
            ok: false,
            status: safeChart.status,
            reason: safeChart.reasonCode,
            reasonCode: safeChart.reasonCode,
            errorCodes: safeChart.errorCodes,
            holds: safeChart.holds,
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
            occupyingMajorStarIds: [],
            systemId: null,
            vcdAxisId: null,
            vcdSystemId: null,
            virtualBorrowPreview: null,
        });
    }

    const targetPalace = resolveTargetPalace(safeChart, branchOrFunctionId);
    if (!targetPalace) {
        return deepFreeze({
            ok: false,
            status: 'NOT_EVALUABLE',
            reason: 'INVALID_PALACE_SELECTOR',
            reasonCode: 'INVALID_PALACE_SELECTOR',
            errorCodes: ['INVALID_PALACE_SELECTOR'],
            holds: ['INVALID_PALACE_SELECTOR', 'D5_NOT_ADOPTED'],
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
            occupyingMajorStarIds: [],
            systemId: null,
            vcdAxisId: null,
            vcdSystemId: null,
            virtualBorrowPreview: null,
        });
    }

    return deepFreeze(evaluateSinglePalaceSystemInternal(safeChart, targetPalace));
}

/**
 * 4. Evaluates all 12 palaces of a B3 chart and verifies exact orbit partition:
 *   - Orbit 3 (Dần/Thân): 12 systems + 0 VCD
 *   - Orbits 1, 2, 4, 5 (Tý/Ngọ, Sửu/Mùi, Mão/Dậu, Thìn/Tuất): 10 systems + 2 VCD
 *   - Orbit 6 (Tỵ/Hợi): 8 systems + 4 VCD
 */
export function evaluateAll12PalaceStarSystems(chart) {
    const safeChart = prepareSafeChart(chart);
    if (!safeChart.ok) {
        return deepFreeze({
            ok: false,
            status: safeChart.status,
            reason: safeChart.reasonCode,
            reasonCode: safeChart.reasonCode,
            errorCodes: safeChart.errorCodes,
            holds: safeChart.holds,
            ...TRUNG_CHAU_GOVERNANCE_LOCKS,
            orbit: null,
            palaces: [],
            byBranchId: {},
            byFunctionId: {},
            partition: null,
        });
    }

    const orbit = buildOrbitObject(safeChart);
    const palaces = [];
    const byBranchId = {};
    const byFunctionId = {};

    let populatedSystemCount = 0;
    let soloHostCount = 0;
    let dualHostCount = 0;
    let vcdAxisCount = 0;
    const matchedSystemIds = [];
    const matchedVcdAxisIds = [];
    const vcdBranchIds = [];
    const orbit6SelfReflectedBranchIds = [];
    let sys55VacuumBranchId = null;

    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const palace = safeChart.byBranch.get(branchId);
        const entry = evaluateSinglePalaceSystemInternal(safeChart, palace);
        if (!entry.ok) {
            return deepFreeze({
                ok: false,
                status: 'NOT_EVALUABLE',
                reason: entry.reasonCode,
                reasonCode: entry.reasonCode,
                errorCodes: entry.errorCodes,
                holds: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'],
                ...TRUNG_CHAU_GOVERNANCE_LOCKS,
                orbit: null,
                palaces: [],
                byBranchId: {},
                byFunctionId: {},
                partition: null,
            });
        }
        palaces.push(entry);
        byBranchId[branchId] = entry;
        byFunctionId[palace.functionId] = entry;

        if (entry.isVoChinhDieu) {
            vcdAxisCount += 1;
            matchedVcdAxisIds.push(entry.vcdAxisId);
            vcdBranchIds.push(branchId);
        } else {
            populatedSystemCount += 1;
            matchedSystemIds.push(entry.systemId);
            if (entry.hostKind === 'SOLO_HOST') soloHostCount += 1;
            else if (entry.hostKind === 'DUAL_HOST') dualHostCount += 1;
            if (entry.isSys55UniquePreBorrowVacuum) sys55VacuumBranchId = branchId;
            if (entry.isOrbit6SelfReflectedOpposite) orbit6SelfReflectedBranchIds.push(branchId);
        }
    }

    const { orbitMeta } = safeChart;
    const partitionVerified =
        populatedSystemCount + vcdAxisCount === 12
        && populatedSystemCount === orbitMeta.expectedPopulatedCount
        && soloHostCount === orbitMeta.expectedSoloCount
        && dualHostCount === orbitMeta.expectedDualCount
        && vcdAxisCount === orbitMeta.expectedVcdCount
        && palaces.every((p) => p.poleVectors.verifiedLiveMatch === true);

    return deepFreeze({
        ok: partitionVerified,
        status: partitionVerified ? 'EVALUATED' : 'NOT_EVALUABLE',
        ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        schoolProfileId: safeChart.schoolProfileId,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        orbit,
        palaces,
        byBranchId,
        byFunctionId,
        partition: {
            partitionVerified,
            totalPalacesCount: 12,
            populatedSystemCount,
            soloHostCount,
            dualHostCount,
            vcdAxisCount,
            expectedPopulatedCount: orbitMeta.expectedPopulatedCount,
            expectedSoloCount: orbitMeta.expectedSoloCount,
            expectedDualCount: orbitMeta.expectedDualCount,
            expectedVcdCount: orbitMeta.expectedVcdCount,
            matchedSystemIds,
            matchedVcdAxisIds,
            vcdBranchIds,
            sys55VacuumBranchId,
            orbit6SelfReflectedBranchIds,
        },
    });
}

const VERIFY_60_ALLOWED_OPTION_KEYS = new Set(['includeStateMatrix']);

const CLASSICAL_SCHOOL_VARIANT_CONVENTIONS = deepFreeze([
    {
        conventionId: 'VCD_BORROWING_AND_WEIGHTS',
        titleVn: 'Vô Chính Diệu (借星安宮 / Trọng số mượn chính tinh đối cung)',
        sourceEvidenceStatus: 'SCHOOL_VARIANT_DISPUTED',
        blockingContracts: ['D-5', 'D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Borrows opposite-palace major stars for Vô Chính Diệu interpretation with conditional weighting (traditionally ~70% opposite / ~30% triad or degraded strength compared to native residency).',
                sourceRefs: ['LUC_BAN_TRIEU_DOCTRINE', 'AXIS_10'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Step-1 Jie Xing An Gong (借星安宮) retains donor-branch brightness grade without re-evaluating at the empty branch; Step-2 cascades across Tam Phương Tứ Chính when external wings are also VCD.',
                sourceRefs: ['VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_10'],
            },
        },
    },
    {
        conventionId: 'CO_NGUYET_DONG_LUONG',
        titleVn: 'Cơ Nguyệt Đồng Lương (机月同梁作吏人)',
        sourceEvidenceStatus: 'SOURCE_EVIDENCED',
        blockingContracts: ['D-5', 'D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Requires Thiên Cơ, Thái Âm, Thiên Đồng, Thiên Lương to converge in Mệnh Tam Phương Tứ Chính (native or D-5 VCD borrowed) with auspicious catalysts.',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Distinguishes populated Dần/Thân triad assemblies from VCD borrowed assemblies and enforces complete Lục Cát pair (song kiến) vs singleton (đơn kiến) differentiation.',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_08', 'AXIS_11'],
            },
        },
    },
    {
        conventionId: 'THAT_SAT_TRIEU_DAU_NGUONG_DAU',
        titleVn: 'Thất Sát Triều Đẩu / Ngưỡng Đẩu (七殺朝斗 / 仰斗)',
        sourceEvidenceStatus: 'SOURCE_EVIDENCED',
        blockingContracts: ['D-1', 'DR-T20'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Thất Sát solo at Tý/Ngọ/Dần/Thân facing Tử Vi / Thiên Phủ; classical W1 witness requires absence of Lục Sát, while secondary Không/Kiếp Biến Cách remains gated.',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Evaluates SYS-05 (Tý/Ngọ) and SYS-27 (Dần/Thân) dual-pole axes with explicit Tử/Tướng + Lộc Tồn containment (RST_01) when Sát intrudes.',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'RST_01_TU_TUONG_LOC_TON_CONTAINMENT'],
            },
        },
    },
    {
        conventionId: 'MINH_CHAU_XUAT_HAI',
        titleVn: 'Minh Châu Xuất Hải (明珠出海 — Mệnh VCD tại Mùi, Nhật Mão Nguyệt Hợi chiếu)',
        sourceEvidenceStatus: 'SCHOOL_VARIANT_DISPUTED',
        blockingContracts: ['D-5', 'D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Mệnh Vô Chính Diệu at Mùi (with Đồng Cự opposite at Sửu), flanked in Tam Hợp by Thái Dương at Mão (Quan Lộc) and Thái Âm at Hợi (Tài Bạch) in bright positions.',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Evaluates VCD_04_未 under Step-1 Đồng Cự borrow plus Step-2 Dương Lương (Mão) and Thái Âm (Hợi) triad convergence, gated on D-5 VCD borrowing and D-1 luminary brightness.',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_07', 'AXIS_10'],
            },
        },
    },
    {
        conventionId: 'NHAT_CHIEU_LOI_MON',
        titleVn: 'Nhật Chiếu Lôi Môn (日照雷門 — Thái Dương Thiên Lương tại Mão)',
        sourceEvidenceStatus: 'SOURCE_EVIDENCED',
        blockingContracts: ['D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Thái Dương + Thiên Lương co-hosted at Mão (Chấn / Lôi Môn), enhanced by Văn Xương and Lộc Tồn / Hóa Lộc (Dương Lương Xương Lộc).',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE', 'AXIS_05'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Evaluates SYS-06 poleA (Mão) vs poleB (Dậu) luminary brightness contrast and requires Xương/Lộc catalyst to resolve Thiên Lương principle-isolation.',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_05', 'AXIS_07'],
            },
        },
    },
    {
        conventionId: 'NGUYET_LANG_THIEN_MON',
        titleVn: 'Nguyệt Lãng Thiên Môn (月朗天門 — Thái Âm tại Hợi)',
        sourceEvidenceStatus: 'SOURCE_EVIDENCED',
        blockingContracts: ['D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Thái Âm solo at Hợi (Càn / Thiên Môn, SYS-22 poleB), particularly for night births with Lộc/Khoa/Quyền and Lục Cát.',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE', 'AXIS_07'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Contrasts SYS-22 poleB (Thái Âm at Hợi, Nguyệt Lãng Thiên Môn) against poleA (Thái Âm at Tỵ, Phản Bối requiring TRANS_05 recovery gated on D-1).',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_07', 'TRANS_05'],
            },
        },
    },
    {
        conventionId: 'TU_PHU_TRIEU_VIEN',
        titleVn: 'Tử Phủ Triều Viên (紫府朝垣)',
        sourceEvidenceStatus: 'SOURCE_EVIDENCED',
        blockingContracts: ['D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Tử Vi and Thiên Phủ co-hosted at Dần/Thân (SYS-25) or mutually aspecting in Mệnh Tam Phương Tứ Chính with Lộc Tồn and Lục Cát.',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Evaluates Tử Phủ under AXIS_03 (vault fullness: Lộc Tồn / Hóa Lộc required to avoid Không Khố / Lộ Khố) and AXIS_11 (complete Lục Cát pair song kiến).',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_03', 'AXIS_11'],
            },
        },
    },
    {
        conventionId: 'PHU_TUONG_TRIEU_VIEN',
        titleVn: 'Phủ Tướng Triều Viên (府相朝垣)',
        sourceEvidenceStatus: 'SOURCE_EVIDENCED',
        blockingContracts: ['D-5', 'D-1'],
        winner: null,
        variants: {
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                ruleSummary: 'Thiên Phủ and Thiên Tướng always sit in mutual Tam Hợp (offset ±4 branches), forming Phủ Tướng Triều Viên when occupying or aspecting Mệnh.',
                sourceRefs: ['J1', 'J2', 'W1_QUANSHU', 'LUC_BAN_TRIEU_DOCTRINE'],
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                ruleSummary: 'Couples Thiên Phủ vault status (AXIS_03: Lộc Tồn / Hóa Lộc vs Không Khố) with Thiên Tướng flanking status (AXIS_02: Tài Ấm Giáp Ấn vs Hình Kỵ Giáp Ấn) across the triad.',
                sourceRefs: ['J1', 'J2', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'AXIS_02', 'AXIS_03'],
            },
        },
    },
]);

function classifySystemSourceEvidence(sys) {
    const hostSet = new Set(sys.hostVector.split('+').filter(Boolean));
    const oppSet = new Set(sys.oppositeVector === 'VCD' ? [] : sys.oppositeVector.split('+').filter(Boolean));
    const hasD3Dispute = typeof sys.d3DisputedHooks === 'string' && sys.d3DisputedHooks !== 'NONE_MAJOR_DIRECT';
    const poleGrades = [
        ...String(sys.poleA?.hostOrBorrowedGrades ?? '').split('|'),
        ...String(sys.poleB?.hostOrBorrowedGrades ?? '').split('|'),
    ].filter(Boolean);
    const hasBrightnessConflict = poleGrades.some((chunk) => {
        const m = /^([a-z0-9_]+)\[T1=([^,]+),WQC=([^,]+),ZZ=([^\]]+)\]$/.exec(chunk);
        if (!m) return false;
        const hamT1 = m[2] === 'H';
        const hamWqc = m[3] === '陷' || m[3] === '不';
        const hamZz = m[4] === '陷';
        return !(hamT1 === hamWqc && hamWqc === hamZz);
    });
    const hasExternalVcdCascade =
        sys.poleA?.tptcPreBorrow !== sys.poleA?.tptcPostBorrow
        || sys.poleB?.tptcPreBorrow !== sys.poleB?.tptcPostBorrow;

    const classicalFormations = [];
    if (sys.systemId === 'SYS_05_that_sat_子午' || sys.systemId === 'SYS_27_that_sat_寅申') {
        classicalFormations.push('THAT_SAT_TRIEU_DAU_NGUONG_DAU');
    }
    if (sys.systemId === 'SYS_06_thai_duong_thien_luong_卯酉') {
        classicalFormations.push('NHAT_CHIEU_LOI_MON');
    }
    if (sys.systemId === 'SYS_09_thai_am_巳亥') {
        classicalFormations.push('NGUYET_LANG_THIEN_MON');
    }
    if (sys.systemId === 'SYS_25_tu_vi_thien_phu_寅申' || hostSet.has('tu_vi') || hostSet.has('thien_phu')) {
        classicalFormations.push('TU_PHU_TRIEU_VIEN');
    }
    if (hostSet.has('thien_phu') || hostSet.has('thien_tuong')) {
        classicalFormations.push('PHU_TUONG_TRIEU_VIEN');
    }
    if (
        hostSet.has('thien_co')
        || hostSet.has('thai_am')
        || hostSet.has('thien_dong')
        || hostSet.has('thien_luong')
    ) {
        classicalFormations.push('CO_NGUYET_DONG_LUONG');
    }

    const sourceRefs = ['J1_TOAN_THU', 'J2_TOAN_TAP', 'VUONG_DINH_CHI_TRUNG_CHAU_60', 'LUC_BAN_TRIEU_DOCTRINE'];
    let sourceEvidenceStatus = 'SOURCE_EVIDENCED';
    if (hasBrightnessConflict || hasD3Dispute || sys.oppositeIsVcd || hasExternalVcdCascade) {
        sourceEvidenceStatus = 'SCHOOL_VARIANT_DISPUTED';
    }

    return {
        sourceEvidenceStatus,
        structuralGeometryVerified: true,
        sourceRefs,
        classicalFormations,
        disputedAspects: {
            hasBrightnessConflict,
            hasD3Dispute,
            oppositeIsVcd: Boolean(sys.oppositeIsVcd),
            hasExternalVcdCascade,
        },
        functionalPalaceAssociations: {
            supportedPalaces: [...PALACE_FUNCTION_ORDER],
            menhPrimaryArchetype: true,
            taiBachVaultSensitive: hostSet.has('thien_phu') || hostSet.has('vu_khuc') || hostSet.has('thai_am'),
            quanLocStatusSensitive: hostSet.has('tu_vi') || hostSet.has('thai_duong') || hostSet.has('thien_tuong') || hostSet.has('liem_trinh'),
            tatAchReliefSensitive: hostSet.has('thien_phu') || hostSet.has('thien_luong') || hostSet.has('thien_dong'),
            oppositeMajorStarIds: [...oppSet],
        },
        schoolVariants: {
            winner: null,
            luc_ban_trieu: {
                schoolId: 'luc_ban_trieu',
                hostClassification: sys.hostKind,
                vcdOppositeHandling: sys.oppositeIsVcd ? 'CONDITIONAL_OPPOSITE_REFLECTION' : 'NATIVE_OPPOSITE_ASPECT',
            },
            vuong_dinh_chi: {
                schoolId: 'vuong_dinh_chi',
                hostClassification: sys.hostKind,
                vcdOppositeHandling: sys.oppositeIsVcd
                    ? (ORBIT_6_SELF_REFLECTED_SET.has(sys.systemId) ? 'ORBIT6_SELF_REFLECTED_BORROW' : 'STEP1_SELF_REFLECTED_BORROW')
                    : 'NATIVE_OPPOSITE_ASPECT',
            },
        },
    };
}

/**
 * 5. Deterministically verifies all 60 Star-System Identities (SYS-01..SYS-60),
 * 6 Tử Vi orbit groups × 10 archetypes = 60 systems, 12 × 12 = 144 (tuViBranchIndex, targetBranchIndex) states,
 * 0-based reflection formula (4 - tuViBranch + 12) % 12 (1-based wrapIndex(18 - tuViBranchId)),
 * opposite palace (targetBranch + 6) % 12 across all 144 states (including 24 VCD cells),
 * Tam Hợp 3-palace closed triad cycle ((targetBranch + 4) % 12, (targetBranch + 8) % 12),
 * and functional-palace associations & classical source evidence audit with side-by-side school variants (winner: null).
 */
export function verifyAll60StarSystemsCatalogAndOrbits(rawOptions = {}) {
    const failVerification = (reasonCode) => deepFreeze({
        ok: false,
        status: 'NOT_EVALUABLE',
        reasonCode,
        errorCodes: [reasonCode],
        ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        publicExposure: false,
        schoolProfileId: DEFAULT_SCHOOL.id,
        winner: null,
    });

    if (arguments.length > 1) {
        return failVerification('CALLER_AUTHORITY_BYPASS_REJECTED');
    }
    if (rawOptions !== undefined) {
        if (rawOptions === null || typeof rawOptions !== 'object' || types.isProxy(rawOptions) || Array.isArray(rawOptions)) {
            return failVerification('INVALID_OPTIONS_INPUT');
        }
        const snapOpts = snapshotData(rawOptions, CHART_SNAPSHOT_LIMITS);
        if (!snapOpts.ok || !isPlainRecord(snapOpts.value)) {
            return failVerification('INVALID_OPTIONS_INPUT');
        }
        const optKeys = Object.keys(snapOpts.value);
        if (optKeys.some((k) => !VERIFY_60_ALLOWED_OPTION_KEYS.has(k))) {
            return failVerification('CALLER_AUTHORITY_BYPASS_REJECTED');
        }
        if (
            snapOpts.value.includeStateMatrix !== undefined
            && typeof snapOpts.value.includeStateMatrix !== 'boolean'
        ) {
            return failVerification('INVALID_OPTIONS_INPUT');
        }
    }

    const includeStateMatrix = Boolean(rawOptions?.includeStateMatrix ?? true);

    // 1. Verify all 60 star systems (SYS-01..SYS-60) & 6 orbit groups
    const systemSummaries = [];
    const seenSystemIds = new Set();
    const seenShortCodes = new Set();
    const seenHyphenCodes = new Set();
    const systemsByOrbitId = new Map(TRUNG_CHAU_ORBITS.map((o) => [o.orbitId, []]));
    const vcdAxesByOrbitId = new Map(TRUNG_CHAU_ORBITS.map((o) => [o.orbitId, []]));

    const sourceStatusCounts = {
        SOURCE_EVIDENCED: 0,
        SCHOOL_VARIANT_DISPUTED: 0,
        STRUCTURAL_GEOMETRY_ONLY: 0,
    };

    for (let idx = 0; idx < systemsDoc.sixtyStarSystems.length; idx += 1) {
        const sys = systemsDoc.sixtyStarSystems[idx];
        const expectedIndex = idx + 1;
        const shortSystemCode = `SYS_${String(expectedIndex).padStart(2, '0')}`;
        const hyphenSystemCode = `SYS-${String(expectedIndex).padStart(2, '0')}`;
        seenSystemIds.add(sys.systemId);
        seenShortCodes.add(shortSystemCode);
        seenHyphenCodes.add(hyphenSystemCode);

        if (systemsByOrbitId.has(sys.orbitId)) {
            systemsByOrbitId.get(sys.orbitId).push(sys.systemId);
        }

        const audit = classifySystemSourceEvidence(sys);
        sourceStatusCounts[audit.sourceEvidenceStatus] += 1;

        const poleAParsed = parsePoleGeometry(sys.poleA?.poleGeometry);
        const poleBParsed = parsePoleGeometry(sys.poleB?.poleGeometry);

        systemSummaries.push({
            systemIndex: sys.systemIndex,
            systemId: sys.systemId,
            shortSystemCode,
            hyphenSystemCode,
            orbitId: sys.orbitId,
            branchPairVn: sys.branchPairVn,
            hostKind: sys.hostKind,
            hostMajorStars: sys.hostVector.split('+').filter(Boolean),
            oppositeMajorStars: sys.oppositeVector === 'VCD' ? [] : sys.oppositeVector.split('+').filter(Boolean),
            oppositeIsVcd: Boolean(sys.oppositeIsVcd),
            poleA: {
                tuViBranchIndex: poleAParsed.tuViBranchId - 1,
                targetBranchIndex: poleAParsed.seatBranchId - 1,
                tuViBranchId: poleAParsed.tuViBranchId,
                targetBranchId: poleAParsed.seatBranchId,
                oppositeBranchId: poleAParsed.oppBranchId,
            },
            poleB: {
                tuViBranchIndex: poleBParsed.tuViBranchId - 1,
                targetBranchIndex: poleBParsed.seatBranchId - 1,
                tuViBranchId: poleBParsed.tuViBranchId,
                targetBranchId: poleBParsed.seatBranchId,
                oppositeBranchId: poleBParsed.oppBranchId,
            },
            ...audit,
        });
    }

    const vcdAxisSummaries = [];
    for (const vcd of systemsDoc.twelveVcdAxes) {
        if (vcdAxesByOrbitId.has(vcd.orbitId)) {
            vcdAxesByOrbitId.get(vcd.orbitId).push(vcd.vcdSystemId);
        }
        const poleAParsed = parsePoleGeometry(vcd.poleA?.poleGeometry);
        const poleBParsed = parsePoleGeometry(vcd.poleB?.poleGeometry);
        const oppositeMajorStars = vcd.borrowedOppositeVector.split('+').filter(Boolean);
        vcdAxisSummaries.push({
            vcdAxisIndex: vcd.vcdAxisIndex,
            vcdSystemId: vcd.vcdSystemId,
            orbitId: vcd.orbitId,
            emptyBranchesVn: vcd.emptyBranchesVn,
            hostMajorStars: [],
            oppositeMajorStars,
            sourceEvidenceStatus: 'SCHOOL_VARIANT_DISPUTED',
            blockingContracts: ['D-5', 'D-1'],
            winner: null,
            poleA: {
                tuViBranchIndex: poleAParsed.tuViBranchId - 1,
                targetBranchIndex: poleAParsed.seatBranchId - 1,
                tuViBranchId: poleAParsed.tuViBranchId,
                targetBranchId: poleAParsed.seatBranchId,
                oppositeBranchId: poleAParsed.oppBranchId,
            },
            poleB: {
                tuViBranchIndex: poleBParsed.tuViBranchId - 1,
                targetBranchIndex: poleBParsed.seatBranchId - 1,
                tuViBranchId: poleBParsed.tuViBranchId,
                targetBranchId: poleBParsed.seatBranchId,
                oppositeBranchId: poleBParsed.oppBranchId,
            },
        });
    }

    // 2. Verify all 12 × 12 = 144 (tuViBranchIndex, targetBranchIndex) states in 0..11 × 0..11
    const stateMatrix = [];
    let verifiedStateCount = 0;
    let populatedCellCount = 0;
    let vcdCellCount = 0;
    let mathConsistentCount = 0;
    let oppositeConsistentCount = 0;
    let triadCycleConsistentCount = 0;

    // 0-based ring offsets from tuviRing.json and phuRing.json
    const computeFormulaMajorsZeroBased = (tuViBranchIdx, targetBranchIdx) => {
        const thienPhuBranchIdx = (4 - tuViBranchIdx + 12) % 12;
        const stars = [];
        for (let i = 0; i < 12; i += 1) {
            if (tuviRing[i]) {
                const bIdx = (tuViBranchIdx - i + 12) % 12;
                if (bIdx === targetBranchIdx) {
                    stars.push(VN_TO_MAJOR_ID.get(tuviRing[i]));
                }
            }
            if (phuRing[i]) {
                const bIdx = (thienPhuBranchIdx + i) % 12;
                if (bIdx === targetBranchIdx) {
                    stars.push(VN_TO_MAJOR_ID.get(phuRing[i]));
                }
            }
        }
        return stars;
    };

    for (let tuViBranchIndex = 0; tuViBranchIndex < 12; tuViBranchIndex += 1) {
        const tuViBranchId = tuViBranchIndex + 1;
        const thienPhuBranchIndex = (4 - tuViBranchIndex + 12) % 12;
        const thienPhuBranchId = wrapIndex(18 - tuViBranchId);
        const reflectionFormulaMatchesOneBased = thienPhuBranchIndex + 1 === thienPhuBranchId;

        for (let targetBranchIndex = 0; targetBranchIndex < 12; targetBranchIndex += 1) {
            const targetBranchId = targetBranchIndex + 1;
            const cellKey = `${tuViBranchId}:${targetBranchId}`;
            const cellSpec = CELL_LOOKUP.get(cellKey);

            const oppBranchIndex = (targetBranchIndex + 6) % 12;
            const oppBranchId = oppBranchIndex + 1;
            const oppCellSpec = CELL_LOOKUP.get(`${tuViBranchId}:${oppBranchId}`);

            const triadP4Index = (targetBranchIndex + 4) % 12;
            const triadP8Index = (targetBranchIndex + 8) % 12;
            const triadClosedCycle =
                (triadP4Index + 4) % 12 === triadP8Index
                && (triadP8Index + 4) % 12 === targetBranchIndex
                && new Set([targetBranchIndex, triadP4Index, triadP8Index]).size === 3;

            const formulaHostMajors = computeFormulaMajorsZeroBased(tuViBranchIndex, targetBranchIndex);
            const formulaOppMajors = computeFormulaMajorsZeroBased(tuViBranchIndex, oppBranchIndex);
            const canonicalHostMajors = CANONICAL_SEATS_BY_TUVI[tuViBranchId][targetBranchId];

            const hostMatchesCatalog = Boolean(
                cellSpec
                && reflectionFormulaMatchesOneBased
                && sameStarSet(formulaHostMajors, cellSpec.hostStarIds)
                && sameStarSet(canonicalHostMajors, cellSpec.hostStarIds),
            );

            const oppMatchesCatalog = Boolean(
                cellSpec
                && oppCellSpec
                && cellSpec.oppBranchId === oppBranchId
                && sameStarSet(formulaOppMajors, cellSpec.rawOppositeStarIds)
                && sameStarSet(oppCellSpec.hostStarIds, cellSpec.rawOppositeStarIds),
            );

            if (cellSpec) {
                verifiedStateCount += 1;
                if (cellSpec.classificationKind === 'VCD_AXIS') {
                    vcdCellCount += 1;
                } else {
                    populatedCellCount += 1;
                }
            }
            if (hostMatchesCatalog) mathConsistentCount += 1;
            if (oppMatchesCatalog) oppositeConsistentCount += 1;
            if (triadClosedCycle) triadCycleConsistentCount += 1;

            if (includeStateMatrix) {
                stateMatrix.push({
                    tuViBranchIndex,
                    targetBranchIndex,
                    tuViBranchId,
                    targetBranchId,
                    thienPhuBranchIndex,
                    thienPhuBranchId,
                    oppositeBranchIndex: oppBranchIndex,
                    oppositeBranchId: oppBranchId,
                    triadBranchIndices: [targetBranchIndex, triadP4Index, triadP8Index],
                    triadBranchIds: [targetBranchId, triadP4Index + 1, triadP8Index + 1],
                    classificationKind: cellSpec?.classificationKind ?? null,
                    systemId: cellSpec?.systemId ?? null,
                    shortSystemCode: cellSpec?.shortSystemCode ?? null,
                    vcdSystemId: cellSpec?.vcdSystemId ?? null,
                    orbitId: cellSpec?.orbitId ?? null,
                    poleKey: cellSpec?.poleKey ?? null,
                    isVoChinhDieu: cellSpec ? cellSpec.hostStarIds.length === 0 : null,
                    hostMajorStars: cellSpec ? [...cellSpec.hostStarIds] : [],
                    oppositeMajorStars: cellSpec ? [...cellSpec.rawOppositeStarIds] : [],
                    hostMatchesCatalog,
                    oppMatchesCatalog,
                    triadClosedCycle,
                });
            }
        }
    }

    // 3. Orbit group summaries (6 orbits: 10*4 + 12*1 + 8*1 = 60 systems; average 10 systems/orbit)
    const orbitSummaries = TRUNG_CHAU_ORBITS.map((orbitMeta) => {
        const sysIds = systemsByOrbitId.get(orbitMeta.orbitId) ?? [];
        const vcdIds = vcdAxesByOrbitId.get(orbitMeta.orbitId) ?? [];
        const poleATuViIdx = orbitMeta.poleATuViBranchId - 1;
        const poleBTuViIdx = orbitMeta.poleBTuViBranchId - 1;
        const poleAThienPhuIdx = (4 - poleATuViIdx + 12) % 12;
        const poleBThienPhuIdx = (4 - poleBTuViIdx + 12) % 12;
        const reflectionVerified =
            poleAThienPhuIdx + 1 === orbitMeta.poleAThienPhuBranchId
            && poleBThienPhuIdx + 1 === orbitMeta.poleBThienPhuBranchId;
        const countsVerified =
            sysIds.length === orbitMeta.expectedPopulatedCount
            && vcdIds.length * 2 === orbitMeta.expectedVcdCount * 2
            && sysIds.length + vcdIds.length === 12;
        return {
            orbitNumber: orbitMeta.orbitNumber,
            orbitId: orbitMeta.orbitId,
            orbitBranchPairVn: orbitMeta.orbitBranchPairVn,
            poleATuViBranchIndex: poleATuViIdx,
            poleBTuViBranchIndex: poleBTuViIdx,
            poleAThienPhuBranchIndex: poleAThienPhuIdx,
            poleBThienPhuBranchIndex: poleBThienPhuIdx,
            populatedSystemCount: sysIds.length,
            vcdAxisCount: vcdIds.length,
            total12BranchArchetypes: sysIds.length + vcdIds.length,
            populatedCellCountIn24States: sysIds.length * 2,
            vcdCellCountIn24States: vcdIds.length * 2,
            systemIds: sysIds,
            vcdAxisIds: vcdIds,
            reflectionVerified,
            countsVerified,
        };
    });

    const allChecksPass =
        seenSystemIds.size === 60
        && seenShortCodes.size === 60
        && seenHyphenCodes.size === 60
        && verifiedStateCount === 144
        && populatedCellCount === 120
        && vcdCellCount === 24
        && mathConsistentCount === 144
        && oppositeConsistentCount === 144
        && triadCycleConsistentCount === 144
        && orbitSummaries.length === 6
        && orbitSummaries.every((o) => o.reflectionVerified && o.countsVerified);

    return deepFreeze({
        ok: allChecksPass,
        status: allChecksPass ? 'VERIFIED' : 'FAILED',
        schema: 'b3.private.trung-chau-60-catalog-verification/1',
        ...TRUNG_CHAU_GOVERNANCE_LOCKS,
        publicExposure: false,
        schoolProfileId: DEFAULT_SCHOOL.id,
        d5AuthorityState: 'D5_NOT_ADOPTED',
        winner: null,
        catalogVerification: {
            exactSystemCount: seenSystemIds.size,
            expectedSystemCount: 60,
            uniqueSystemIdsVerified: seenSystemIds.size === 60,
            firstSystemCode: 'SYS-01',
            lastSystemCode: 'SYS-60',
            orbitGroupCount: orbitSummaries.length,
            averageSystemsPerOrbit: 10,
            totalArchetypesAcross6Orbits: seenSystemIds.size,
            vcdAxisCount: vcdAxisSummaries.length,
            totalStates12x12: verifiedStateCount,
            populatedStatesCount: populatedCellCount,
            vcdStatesCount: vcdCellCount,
            bijective144CoverageVerified:
                verifiedStateCount === 144 && populatedCellCount === 120 && vcdCellCount === 24,
        },
        mathematicalConsistency: {
            reflectionFormulaZeroBased: '(4 - tuViBranch + 12) % 12',
            reflectionFormulaOneBased: 'wrapIndex(18 - tuViBranchId)',
            oppositeFormulaZeroBased: '(targetBranch + 6) % 12',
            triadFormulasZeroBased: ['(targetBranch + 4) % 12', '(targetBranch + 8) % 12'],
            danThanReflectionAxesZeroBased: [2, 8],
            danThanReflectionAxesOneBased: [3, 9],
            all144HostMajorStarsMatchFormula: mathConsistentCount === 144,
            all144OppositeMajorStarsMatchFormula: oppositeConsistentCount === 144,
            all24VcdCellsMatchOppositeDonor: vcdCellCount === 24 && oppositeConsistentCount === 144,
            all144TriadCyclesClosed: triadCycleConsistentCount === 144,
            mathConsistentCount,
            oppositeConsistentCount,
            triadCycleConsistentCount,
        },
        sourceEvidenceAudit: {
            winner: null,
            sourceStatusCounts,
            schoolVariantConventions: CLASSICAL_SCHOOL_VARIANT_CONVENTIONS,
            systems: systemSummaries,
            vcdAxes: vcdAxisSummaries,
        },
        orbits: orbitSummaries,
        stateMatrix: includeStateMatrix ? stateMatrix : [],
    });
}
