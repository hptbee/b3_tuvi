// Layer-3 Pure Deep Star x Palace Interaction Engine (Phase 4 WS-D).
// Pure ESM module under backend/src/interpretation/:
//   - Zero filesystem I/O, zero private-layer imports, zero domain-contract or semantic-runtime imports.
//   - Never mutates input chart, never mutates palace occupancy (VCD borrowing is structural reference only),
//     never computes numeric scores or nets polarities (`scoring: 'NONE'`, `netting: false`, `winner: null`),
//     never conflates `governs` with `occupies` or `Menh` with `Than`, and keeps all interpretation/publication WITHHELD.

import { types } from 'node:util';
import { DIA_CHI, THIEN_CAN } from '../engine/constants.js';
import { PALACE_FUNCTION_ORDER, getPalaceById } from '../engine/palaceCatalog.js';
import { branchIndexRelations } from '../engine/palaceRelation.js';
import { getStarById, listCatalogStars } from '../engine/starCatalog.js';
import { wrapIndex } from '../engine/starNames.js';
import { evaluateNormalizedFormulas } from '../engine/combinationMatch.js';
import combinations from '../data/combinations.json' with { type: 'json' };
import tuviRing from '../data/tuviRing.json' with { type: 'json' };
import phuRing from '../data/phuRing.json' with { type: 'json' };
import tuHoaMap from '../data/tuHoaMap.json' with { type: 'json' };
import {
    DERIVED_MAJOR_DECISION_KEY,
    DERIVED_MAJOR_UNIT_IDS,
    classifyMajorContextualRuleBasis,
    getDerivedMajorCellDescriptor,
    isDerivedMajorCell,
    isDerivedMajorRecord,
} from './derivedMajorBasis.js';
import {
    SUPPORTING_LEVELC_COHORTS,
    SUPPORTING_LEVELC_UNIT_IDS,
} from '../knowledge/v3Release/supportingLevelCCohorts.js';

export const DEEP_STAR_PALACE_INTERACTIONS_SCHEMA = 'b3.interpretation.deep-star-palace-interactions/1';

export const PRIORITIZED_PALACES = Object.freeze([
    'menh',
    'quan_loc',
    'tai_bach',
    'phuc_duc',
    'phu_the',
    'thien_di',
]);

export const SECONDARY_PALACES = Object.freeze([
    'huynh_de',
    'tu_tuc',
    'tat_ach',
    'no_boc',
    'dien_trach',
    'phu_mau',
]);

export const ALL_CANONICAL_PALACES = Object.freeze([...PRIORITIZED_PALACES, ...SECONDARY_PALACES]);

export const SIX_AUSPICIOUS_STARS = Object.freeze([
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
    'thien_khoi',
    'thien_viet',
]);

export const FOUR_MALEFIC_STARS = Object.freeze([
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
]);

export const SIX_MALEFIC_STARS = Object.freeze([
    ...FOUR_MALEFIC_STARS,
    'dia_khong',
    'dia_kiep',
]);

export const CATALYST_STARS = Object.freeze([
    ...SIX_AUSPICIOUS_STARS,
    'loc_ton',
    'thien_ma',
]);

export const BREAKER_STARS = Object.freeze([...SIX_MALEFIC_STARS]);
export const BREAKER_MARKERS = Object.freeze(['isTuan', 'isTriet']);

export const FORBIDDEN_BRIGHTNESS_5_STARS = Object.freeze([
    'hoa_tinh',
    'linh_tinh',
    'ta_phu',
    'huu_bat',
    'van_xuong',
]);

export const UNVARIANTED_TINH_HE_PALACES = Object.freeze([
    'phu_mau',
    'no_boc',
    'huynh_de',
]);

export const SECONDARY_TINH_HE_BOUNDED_FILTERS = deepFreeze({
    tu_tuc: ['thien_dong', 'thai_am', 'thien_phu', 'that_sat', 'pha_quan', 'tham_lang'],
    dien_trach: ['thien_phu', 'thai_am', 'vu_khuc', 'pha_quan', 'tham_lang'],
    tat_ach: ['liem_trinh', 'that_sat', 'thien_luong', 'thai_duong', 'thai_am', 'cu_mon'],
});

export const L10_TU_HOA_SLOTS = Object.freeze([
    'hoa_loc',
    'hoa_quyen',
    'hoa_khoa',
    'hoa_ky',
]);

export const L10_UNANIMOUS_STEM_MATRIX = deepFreeze({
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

export const GOVERNANCE_INVARIANTS = deepFreeze({
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    borrowedStarsMutateOccupancy: false,
    governsEqualsOccupies: false,
    menhEqualsThan: false,
    definitePredictionsAllowed: false,
    datedEventPredictionsAllowed: false,
});

const TRIAD_ARCHETYPE_GROUPS = deepFreeze([
    { groupId: 'TU_PHU_VU_TUONG', labelVi: 'Tử–Phủ–Vũ–Tướng', members: ['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong', 'liem_trinh'] },
    { groupId: 'SAT_PHA_THAM', labelVi: 'Sát–Phá–Tham', members: ['that_sat', 'pha_quan', 'tham_lang'] },
    { groupId: 'CO_NGUYET_DONG_LUONG', labelVi: 'Cơ–Nguyệt–Đồng–Lương', members: ['thien_co', 'thai_am', 'thien_dong', 'thien_luong'] },
    { groupId: 'CU_NHAT', labelVi: 'Cự–Nhật', members: ['thai_duong', 'cu_mon'] },
]);

const IMPOSSIBLE_COHOST_PAIRS = Object.freeze([
    Object.freeze({ pairKey: 'kinh_duong+da_la', stars: Object.freeze(['kinh_duong', 'da_la']), reason: 'LOC_TON_PLUS_MINUS_1_INVARIANT' }),
    Object.freeze({ pairKey: 'thien_khoi+thien_viet', stars: Object.freeze(['thien_khoi', 'thien_viet']), reason: 'DISJOINT_BRANCH_SETS_INVARIANT' }),
    Object.freeze({ pairKey: 'co_than+qua_tu', stars: Object.freeze(['co_than', 'qua_tu']), reason: 'YEAR_SEASON_OFFSET_INVARIANT' }),
    Object.freeze({ pairKey: 'thai_phu+phong_cao', stars: Object.freeze(['thai_phu', 'phong_cao']), reason: 'KHUC_OFFSET_4_INVARIANT' }),
    Object.freeze({ pairKey: 'van_xuong+dia_khong', stars: Object.freeze(['van_xuong', 'dia_khong']), reason: 'PARITY_DISJOINT_HOUR_OFFSET_INVARIANT' }),
    Object.freeze({ pairKey: 'van_xuong+dia_kiep', stars: Object.freeze(['van_xuong', 'dia_kiep']), reason: 'PARITY_DISJOINT_HOUR_OFFSET_INVARIANT' }),
]);

const ORBIT_BY_TUVI_PAIR = deepFreeze({
    1: { orbitId: 'ORBIT_1_TY_NGO', orbitPairVn: 'Tý/Ngọ' },
    2: { orbitId: 'ORBIT_2_SUU_MUI', orbitPairVn: 'Sửu/Mùi' },
    3: { orbitId: 'ORBIT_3_DAN_THAN', orbitPairVn: 'Dần/Thân' },
    4: { orbitId: 'ORBIT_4_MAO_DAU', orbitPairVn: 'Mão/Dậu' },
    5: { orbitId: 'ORBIT_5_THIN_TUAT', orbitPairVn: 'Thìn/Tuất' },
    6: { orbitId: 'ORBIT_6_TY_HOI', orbitPairVn: 'Tỵ/Hợi' },
});

const SUPPORTING_COHOST_PAIRS_INDEX = Object.freeze([
    Object.freeze(['ta_phu', 'huu_bat']),
    Object.freeze(['van_xuong', 'van_khuc']),
    Object.freeze(['thien_khoi', 'thien_viet']),
    Object.freeze(['loc_ton', 'thien_ma']),
    Object.freeze(['hoa_tinh', 'linh_tinh']),
    Object.freeze(['dia_khong', 'dia_kiep']),
    Object.freeze(['long_tri', 'phuong_cac']),
    Object.freeze(['an_quang', 'thien_quy']),
    Object.freeze(['thien_khoc', 'thien_hu']),
    Object.freeze(['tam_thai', 'bat_toa']),
    Object.freeze(['thien_quan', 'thien_phuc']),
    Object.freeze(['dao_hoa', 'hong_loan']),
    Object.freeze(['thien_hinh', 'thien_dieu']),
    Object.freeze(['kinh_duong', 'hoa_tinh']),
    Object.freeze(['kinh_duong', 'linh_tinh']),
    Object.freeze(['da_la', 'hoa_tinh']),
    Object.freeze(['da_la', 'linh_tinh']),
]);

const VALID_PALACE_SET = new Set(PALACE_FUNCTION_ORDER);
const VALID_FOCUS_SET = new Set([...PALACE_FUNCTION_ORDER, 'than']);
const PRIORITIZED_SET = new Set(PRIORITIZED_PALACES);
const UNVARIANTED_TINH_HE_SET = new Set(UNVARIANTED_TINH_HE_PALACES);
const SIX_AUSPICIOUS_SET = new Set(SIX_AUSPICIOUS_STARS);
const SIX_MALEFIC_SET = new Set(SIX_MALEFIC_STARS);
const CATALYST_SET = new Set(CATALYST_STARS);
const BREAKER_STAR_SET = new Set(BREAKER_STARS);
const FORBIDDEN_BR5_SET = new Set(FORBIDDEN_BRIGHTNESS_5_STARS);
const MATHEMATICALLY_UNREACHABLE_SUPPORTING_CELLS = new Set([
    ...PALACE_FUNCTION_ORDER.filter((p) => p !== 'no_boc').map((p) => `thien_thuong:${p}`),
    ...PALACE_FUNCTION_ORDER.filter((p) => p !== 'tat_ach').map((p) => `thien_su:${p}`),
]);

const HAN_STRIP_RX = /[\u3400-\u9FFF\uF900-\uFAFF]/g;
const SPOOF_OPTION_KEY_RX = /adopted|approved|allow|mutat|bypass|override|grant|releas|verif|spoof|winner|scoring|netting|publication/i;
const ALLOWED_OPTIONS_KEYS = new Set([
    'focusPalaces',
    'explicitCellKeys',
    'v3ReleaseCandidates',
    'starSystem60',
    'formationLifecycles',
    'formations',
    'includeNonPublicFormulas',
]);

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

function compareStrings(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}

function uniqueSorted(items) {
    return [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))].sort(compareStrings);
}

function stripHan(text) {
    if (typeof text !== 'string') return null;
    return text.replace(HAN_STRIP_RX, '').replace(/\s{2,}/g, ' ').trim();
}

function isPlainRecord(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value) || types.isProxy(value)) {
        return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function ownData(obj, key) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) {
        return { found: false, data: false, value: undefined };
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || Object.hasOwn(desc, 'get') || Object.hasOwn(desc, 'set')) {
        return { found: true, data: false, value: undefined };
    }
    return { found: true, data: true, value: desc.value };
}

function snapshotPlain(value, opts = {}, state = null) {
    const cfg = {
        nodes: opts.nodes ?? 24576,
        depth: opts.depth ?? 16,
        keys: opts.keys ?? 1024,
        string: opts.string ?? 16384,
        allowUndefined: opts.allowUndefined ?? true,
    };
    const st = state ?? { count: 0, active: new WeakSet() };
    if (value === null) return { ok: true, value: null };
    if (value === undefined) return cfg.allowUndefined ? { ok: true, value: undefined } : { ok: false };
    const t = typeof value;
    if (t === 'boolean') return { ok: true, value };
    if (t === 'number') return Number.isFinite(value) ? { ok: true, value } : { ok: false };
    if (t === 'string') return value.length <= cfg.string ? { ok: true, value } : { ok: false };
    if (t !== 'object' || types.isProxy(value)) return { ok: false };
    if (st.active.has(value) || st.count >= cfg.nodes) return { ok: false };
    if (opts.depthLeft !== undefined && opts.depthLeft < 0) return { ok: false };
    const depthLeft = opts.depthLeft ?? cfg.depth;
    st.count += 1;
    st.active.add(value);
    try {
        if (Array.isArray(value)) {
            if (value.length > cfg.keys) return { ok: false };
            const out = [];
            for (let i = 0; i < value.length; i += 1) {
                const desc = Object.getOwnPropertyDescriptor(value, i);
                if (!desc || Object.hasOwn(desc, 'get') || Object.hasOwn(desc, 'set')) return { ok: false };
                const child = snapshotPlain(desc.value, { ...cfg, depthLeft: depthLeft - 1 }, st);
                if (!child.ok) return { ok: false };
                out.push(child.value);
            }
            return { ok: true, value: out };
        }
        if (!isPlainRecord(value)) return { ok: false };
        const keys = Reflect.ownKeys(value);
        if (keys.length > cfg.keys) return { ok: false };
        const out = {};
        for (const key of keys) {
            if (typeof key !== 'string' || key === '__proto__' || key === 'constructor' || key === 'prototype') {
                return { ok: false };
            }
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (!desc || Object.hasOwn(desc, 'get') || Object.hasOwn(desc, 'set')) return { ok: false };
            const child = snapshotPlain(desc.value, { ...cfg, depthLeft: depthLeft - 1 }, st);
            if (!child.ok) return { ok: false };
            if (child.value !== undefined) out[key] = child.value;
        }
        return { ok: true, value: out };
    } finally {
        st.active.delete(value);
    }
}

// Catalog tables & invariants verified against tuHoaMap.json / tuviRing.json / phuRing.json
const ALL_CATALOG_STARS = listCatalogStars();
const STAR_VN_TO_ID = new Map(ALL_CATALOG_STARS.map((s) => [s.displayName, s.starId]));
const MAJOR_VN_TO_ID = new Map(ALL_CATALOG_STARS.filter((s) => s.category === 'chinh_tinh').map((s) => [s.displayName, s.starId]));

for (let stemIdx = 0; stemIdx < THIEN_CAN.length; stemIdx += 1) {
    const stemName = THIEN_CAN[stemIdx];
    const runtimeNames = tuHoaMap[String(stemIdx)];
    const consensusRow = L10_UNANIMOUS_STEM_MATRIX[stemName];
    if (!Array.isArray(runtimeNames) || runtimeNames.length !== 4 || !Array.isArray(consensusRow)) {
        throw new Error(`DEEP_INTERACTIONS_L10_STEM_ERROR:${stemName}`);
    }
    for (let slotIdx = 0; slotIdx < 4; slotIdx += 1) {
        const slot = L10_TU_HOA_SLOTS[slotIdx];
        const starId = STAR_VN_TO_ID.get(runtimeNames[slotIdx]);
        const disputedSpec = L10_DISPUTED_STEM_SLOTS[`${stemName}:${slot}`];
        if (!starId || starId === 'that_sat') {
            throw new Error(`DEEP_INTERACTIONS_L10_CARRIER_INVALID:${stemName}:${slot}`);
        }
        if (disputedSpec) {
            if (consensusRow[slotIdx] !== null || !disputedSpec.candidateCarrierStarIds.includes(starId)) {
                throw new Error(`DEEP_INTERACTIONS_L10_DISPUTED_MISMATCH:${stemName}:${slot}`);
            }
        } else if (consensusRow[slotIdx] !== starId) {
            throw new Error(`DEEP_INTERACTIONS_L10_UNANIMOUS_MISMATCH:${stemName}:${slot}`);
        }
    }
}

// Precompute exact 12 x 12 = 144 canonical major-star seat tables from tuviRing.json and phuRing.json
const CANONICAL_SEATS_BY_TUVI = Array.from({ length: 13 }, () => null);
for (let tv = 1; tv <= 12; tv += 1) {
    const tp = wrapIndex(18 - tv);
    const seats = Array.from({ length: 13 }, () => []);
    for (let i = 0; i < 12; i += 1) {
        if (tuviRing[i]) {
            const b = wrapIndex(tv - i);
            seats[b].push(MAJOR_VN_TO_ID.get(tuviRing[i]));
        }
        if (phuRing[i]) {
            const b = wrapIndex(tp + i);
            seats[b].push(MAJOR_VN_TO_ID.get(phuRing[i]));
        }
    }
    for (let b = 1; b <= 12; b += 1) seats[b].sort(compareStrings);
    CANONICAL_SEATS_BY_TUVI[tv] = deepFreeze(seats);
}

// Build exact 60-system & 12-VCD-axis structural lookup keyed by `${tv}:${branchId}`
const SYSTEM_CELL_BY_TV_BRANCH = new Map();
{
    let sysNum = 0;
    let vcdNum = 0;
    const seenPairKeys = new Map();
    const seenVcdPairKeys = new Map();
    for (let tv = 1; tv <= 12; tv += 1) {
        const pairBase = tv <= 6 ? tv : tv - 6;
        const orbit = ORBIT_BY_TUVI_PAIR[pairBase];
        const seats = CANONICAL_SEATS_BY_TUVI[tv];
        for (let b = 1; b <= 12; b += 1) {
            const defining = seats[b];
            const opp = wrapIndex(b + 6);
            const oppStars = seats[opp];
            const isVcd = defining.length === 0;
            if (isVcd) {
                const pairSig = `${pairBase}:${[b, opp].sort((x, y) => x - y).join('-')}:${oppStars.join('+')}`;
                let vcdCode = seenVcdPairKeys.get(pairSig);
                if (!vcdCode) {
                    vcdNum += 1;
                    vcdCode = `VCD_${String(vcdNum).padStart(2, '0')}`;
                    seenVcdPairKeys.set(pairSig, vcdCode);
                }
                SYSTEM_CELL_BY_TV_BRANCH.set(`${tv}:${b}`, deepFreeze({
                    cellKind: 'VCD_AXIS',
                    systemCode: vcdCode,
                    orbitId: orbit.orbitId,
                    orbitPairVn: orbit.orbitPairVn,
                    definingMajorStars: [],
                    oppositeMajorStars: [...oppStars],
                    oppositeIsVcd: oppStars.length === 0,
                    hostKind: 'VCD_AXIS',
                    isOrbit6SelfReflected: false,
                    isSys55Vacuum: false,
                }));
            } else {
                const pairSig = `${pairBase}:${defining.join('+')}`;
                let sysCode = seenPairKeys.get(pairSig);
                if (!sysCode) {
                    sysNum += 1;
                    sysCode = `SYS_${String(sysNum).padStart(2, '0')}`;
                    seenPairKeys.set(pairSig, sysCode);
                }
                const isOrbit6SelfReflected = pairBase === 6 && defining.length === 2 && oppStars.length === 0;
                const isSys55Vacuum =
                    pairBase === 6
                    && defining.length === 2
                    && defining[0] === 'cu_mon'
                    && defining[1] === 'thai_duong';
                SYSTEM_CELL_BY_TV_BRANCH.set(`${tv}:${b}`, deepFreeze({
                    cellKind: 'STAR_SYSTEM',
                    systemCode: sysCode,
                    orbitId: orbit.orbitId,
                    orbitPairVn: orbit.orbitPairVn,
                    definingMajorStars: [...defining],
                    oppositeMajorStars: [...oppStars],
                    oppositeIsVcd: oppStars.length === 0,
                    hostKind: defining.length > 1 ? 'DUAL_HOST' : 'SOLO_HOST',
                    isOrbit6SelfReflected,
                    isSys55Vacuum,
                }));
            }
        }
    }
}

// Level-C Supporting-Star cell index from supportingLevelCCohorts.js
const SUPPORTING_LEVELC_CELL_MAP = (() => {
    const map = new Map();
    for (const cohort of SUPPORTING_LEVELC_COHORTS) {
        const identities = cohort?.publicIdentities ?? {};
        for (const unitId of cohort?.unitIds ?? []) {
            const tuple = identities[unitId];
            if (!Array.isArray(tuple) || tuple.length < 2) continue;
            const [starId, palaceId] = tuple;
            const key = `${starId}:${palaceId}`;
            if (!map.has(key)) {
                map.set(key, deepFreeze({
                    unitId,
                    cohortId: cohort.cohortId,
                    starId,
                    palaceId,
                    decisionKey: 'MDC-LEVELC/1#OD-SUP-DERIVED-01',
                }));
            }
        }
    }
    return map;
})();

const SUPPORTING_LEVELC_UNIT_SET = new Set(SUPPORTING_LEVELC_UNIT_IDS);
const DERIVED_MAJOR_UNIT_SET = new Set(DERIVED_MAJOR_UNIT_IDS);

function failClosedResult(status, reasonCode) {
    return deepFreeze({
        schema: DEEP_STAR_PALACE_INTERACTIONS_SCHEMA,
        ok: false,
        status,
        reasonCode,
        ...GOVERNANCE_INVARIANTS,
        palaceCount: 0,
        prioritizedCount: 0,
        secondaryCount: 0,
        palaces: [],
        byPalace: {},
        chartSummary: null,
    });
}

function validateAndIndexChart(rawChart) {
    if (rawChart === null || typeof rawChart !== 'object' || types.isProxy(rawChart)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const snap = snapshotPlain(rawChart, { nodes: 32768, depth: 20, keys: 2048, string: 16384 });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const chart = snap.value;

    // Fail-closed calendar & birth-hour uncertainty locks
    if (
        chart.lunarYearUncertain === true
        || chart.calendarBoundaryUncertain === true
        || chart.lunar?.lunarYearUncertain === true
        || chart.lunar?.yearBoundaryUncertain === true
        || chart.lunar?.calendarBoundaryUncertain === true
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (chart.calendar?.certainty === 'BOUNDARY_UNCERTAIN' || chart.calendarCertainty === 'BOUNDARY_UNCERTAIN') {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_BOUNDARY_UNCERTAIN' };
    }
    if (
        (chart.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED')
        || (isPlainRecord(chart.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (
        chart.hourUnknown === true
        || chart.hourCertainty === 'HOUR_UNKNOWN'
        || chart.hourStatus === 'HOUR_UNKNOWN'
        || chart.input?.hourUnknown === true
        || chart.input?.hourCertainty === 'HOUR_UNKNOWN'
        || chart.input?.hourStatus === 'HOUR_UNKNOWN'
        || (isPlainRecord(chart.input) && Object.hasOwn(chart.input, 'hour') && chart.input.hour == null)
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'HOUR_UNKNOWN' };
    }
    if (
        isPlainRecord(chart.input)
        && Object.hasOwn(chart.input, 'hour')
        && chart.input.hour !== null
        && chart.input.hour !== undefined
        && chart.input.hour !== 'HOUR_UNKNOWN'
        && !Number.isSafeInteger(chart.input.hour)
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    if (chart.input?.hour === 23) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' };
    }
    if (
        chart.hourBoundaryUncertain === true
        || chart.canhGioBoundaryUncertainty === true
        || chart.input?.hourBoundaryUncertain === true
        || chart.input?.canhGioBoundaryUncertainty === true
        || chart.input?.canhGioBoundary === true
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY' };
    }

    if (chart.ok !== true || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }

    const byBranch = new Map();
    const byFunction = new Map();
    let thanPalace = null;
    let thanCount = 0;

    for (const p of chart.palaces) {
        if (
            !isPlainRecord(p)
            || !Number.isInteger(p.branchId)
            || p.branchId < 1
            || p.branchId > 12
            || byBranch.has(p.branchId)
            || typeof p.functionId !== 'string'
            || !VALID_PALACE_SET.has(p.functionId)
            || byFunction.has(p.functionId)
            || !Array.isArray(p.stars)
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
        for (const s of p.stars) {
            if (!isPlainRecord(s)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
            }
            if (s.starId !== null && s.starId !== undefined && typeof s.starId !== 'string') {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
            }
        }
        byBranch.set(p.branchId, p);
        byFunction.set(p.functionId, p);
        if (p.isThan === true) {
            thanCount += 1;
            thanPalace = p;
        }
    }

    if (byBranch.size !== 12 || byFunction.size !== 12 || thanCount !== 1 || !thanPalace) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }

    if (chart.lunar !== undefined) {
        if (
            !isPlainRecord(chart.lunar)
            || (chart.lunar.canIndex !== null && chart.lunar.canIndex !== undefined
                && (!Number.isInteger(chart.lunar.canIndex) || chart.lunar.canIndex < 0 || chart.lunar.canIndex > 9))
            || (chart.lunar.chiIndex !== null && chart.lunar.chiIndex !== undefined
                && (!Number.isInteger(chart.lunar.chiIndex) || chart.lunar.chiIndex < 1 || chart.lunar.chiIndex > 12))
            || (chart.lunar.isLeapMonth !== undefined && typeof chart.lunar.isLeapMonth !== 'boolean')
            || (chart.lunar.lunarDay !== undefined
                && (!Number.isInteger(chart.lunar.lunarDay) || chart.lunar.lunarDay < 1 || chart.lunar.lunarDay > 30))
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
    }
    if (
        (isPlainRecord(chart.lunar) && ((chart.lunar.isLeapMonth === true && chart.lunar.lunarDay === 15) || chart.lunar.leapMonthDay === 15))
        || (isPlainRecord(chart.calendar) && chart.calendar.leapDay15 === true)
        || (isPlainRecord(chart.input) && ((chart.input.isLeapMonth === true && chart.input.lunarDay === 15) || chart.input.leapMonthDay === 15))
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
    }

    return { ok: true, chart, byBranch, byFunction, thanPalace };
}

function validateAndParseOptions(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, safe: {} };
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_OPTIONS' };
    }
    const keys = Reflect.ownKeys(rawOptions);
    const safe = {};
    for (const k of keys) {
        if (typeof k !== 'string') {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_OPTIONS' };
        }
        const desc = ownData(rawOptions, k);
        if (!desc.found || !desc.data) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'HOSTILE_OPTIONS_ACCESSOR' };
        }
        if (!ALLOWED_OPTIONS_KEYS.has(k)) {
            return {
                ok: false,
                status: 'BLOCKED',
                reasonCode: SPOOF_OPTION_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY',
            };
        }
        safe[k] = desc.value;
    }

    let focusPalaces = [...ALL_CANONICAL_PALACES];
    if (safe.focusPalaces !== undefined) {
        if (types.isProxy(safe.focusPalaces) || !Array.isArray(safe.focusPalaces) || safe.focusPalaces.length === 0) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FOCUS_PALACES' };
        }
        const snapFocus = snapshotPlain(safe.focusPalaces, { nodes: 256, depth: 2, keys: 128, string: 64 });
        if (!snapFocus.ok || !Array.isArray(snapFocus.value) || snapFocus.value.length === 0) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FOCUS_PALACES' };
        }
        const seen = new Set();
        const ordered = [];
        for (const fn of snapFocus.value) {
            if (typeof fn !== 'string' || !VALID_FOCUS_SET.has(fn)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FOCUS_PALACES' };
            }
            if (!seen.has(fn)) {
                seen.add(fn);
                ordered.push(fn);
            }
        }
        focusPalaces = ordered;
    }

    const explicitCellKeys = new Set();
    let hasExplicitLookup = false;
    if (safe.explicitCellKeys !== undefined) {
        if (types.isProxy(safe.explicitCellKeys)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_EXPLICIT_CELL_KEYS' };
        }
        if (safe.explicitCellKeys instanceof Set) {
            if (Object.getPrototypeOf(safe.explicitCellKeys) !== Set.prototype) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_EXPLICIT_CELL_KEYS' };
            }
            hasExplicitLookup = true;
            for (const item of Set.prototype.values.call(safe.explicitCellKeys)) {
                if (typeof item === 'string' && item.includes(':')) explicitCellKeys.add(item);
            }
        } else if (Array.isArray(safe.explicitCellKeys)) {
            const snapKeys = snapshotPlain(safe.explicitCellKeys, { nodes: 4096, depth: 2, keys: 4096, string: 256 });
            if (!snapKeys.ok || !Array.isArray(snapKeys.value)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_EXPLICIT_CELL_KEYS' };
            }
            hasExplicitLookup = true;
            for (const item of snapKeys.value) {
                if (typeof item === 'string' && item.includes(':')) explicitCellKeys.add(item);
            }
        } else {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_EXPLICIT_CELL_KEYS' };
        }
    }
    if (safe.v3ReleaseCandidates !== undefined) {
        if (types.isProxy(safe.v3ReleaseCandidates) || !Array.isArray(safe.v3ReleaseCandidates)
            || Object.getPrototypeOf(safe.v3ReleaseCandidates) !== Array.prototype) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_V3_CANDIDATES' };
        }
        const candLen = safe.v3ReleaseCandidates.length;
        const candOwnKeys = Reflect.ownKeys(safe.v3ReleaseCandidates);
        if (candOwnKeys.length !== candLen + 1 || candOwnKeys[candLen] !== 'length') {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_V3_CANDIDATES' };
        }
        hasExplicitLookup = true;
        for (let i = 0; i < candLen; i += 1) {
            if (candOwnKeys[i] !== String(i)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_V3_CANDIDATES' };
            }
            const candDesc = Object.getOwnPropertyDescriptor(safe.v3ReleaseCandidates, candOwnKeys[i]);
            if (!candDesc || !candDesc.enumerable || !Object.hasOwn(candDesc, 'value')) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_V3_CANDIDATES' };
            }
            const cand = candDesc.value;
            if (!isPlainRecord(cand)) continue;
            const pubDesc = ownData(cand, 'publication');
            if (!pubDesc.found || !pubDesc.data || pubDesc.value !== 'released') continue;
            const snapC = snapshotPlain(cand, { nodes: 256, depth: 6, keys: 64, string: 4096 });
            if (!snapC.ok) continue;
            const c = snapC.value;
            const sid = c.publicContent?.starId;
            const pal = c.publicContent?.palace;
            const uid = typeof c.unitId === 'string' ? c.unitId : null;
            const isDerived = Boolean(
                (uid && (DERIVED_MAJOR_UNIT_SET.has(uid) || SUPPORTING_LEVELC_UNIT_SET.has(uid)))
                || isDerivedMajorRecord({ unitId: uid, candidateId: typeof c.candidateId === 'string' ? c.candidateId : null, servedUnder: c.servedUnder ?? null })
                || c.regime === 'derived_rule'
                || c.regime === 'derived_fallback'
                || c.explicitRulePresent === false
                || c.regime === 'formation_peer',
            );
            if (typeof sid === 'string' && typeof pal === 'string' && !isDerived) {
                explicitCellKeys.add(`${sid}:${pal}`);
            }
        }
    }

    let starSystem60Snap = null;
    if (safe.starSystem60 !== undefined && safe.starSystem60 !== null) {
        const snap60 = snapshotPlain(safe.starSystem60, { nodes: 32768, depth: 12, keys: 1024, string: 8192 });
        if (!snap60.ok || !isPlainRecord(snap60.value)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_STAR_SYSTEM_60_INPUT' };
        }
        starSystem60Snap = snap60.value;
    }

    let lifecycleList = null;
    if (safe.formationLifecycles !== undefined && safe.formationLifecycles !== null) {
        const snapLc = snapshotPlain(safe.formationLifecycles, { nodes: 32768, depth: 12, keys: 1024, string: 8192 });
        if (!snapLc.ok) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FORMATION_LIFECYCLES_INPUT' };
        }
        lifecycleList = normalizeExternalLifecycleList(snapLc.value);
    } else if (safe.formations !== undefined && safe.formations !== null) {
        const snapFm = snapshotPlain(safe.formations, { nodes: 32768, depth: 12, keys: 1024, string: 8192 });
        if (!snapFm.ok) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_FORMATIONS_INPUT' };
        }
        lifecycleList = normalizeExternalLifecycleList(snapFm.value);
    }

    return {
        ok: true,
        safe: {
            focusPalaces,
            hasExplicitLookup,
            explicitCellKeys,
            starSystem60: starSystem60Snap,
            formationLifecycles: lifecycleList,
            includeNonPublicFormulas: safe.includeNonPublicFormulas === true,
        },
    };
}

function normalizeExternalLifecycleList(raw) {
    const rawItems = Array.isArray(raw)
        ? raw
        : isPlainRecord(raw)
            ? (Array.isArray(raw.notableSpecs) ? raw.notableSpecs
                : Array.isArray(raw.lifecycles) ? raw.lifecycles
                    : Array.isArray(raw.results) ? raw.results
                        : Array.isArray(raw.formations) ? raw.formations
                            : [])
            : [];
    const out = [];
    for (const item of rawItems) {
        if (!isPlainRecord(item)) continue;
        const formationId = typeof item.formationId === 'string'
            ? item.formationId
            : (typeof item.definitionId === 'string' ? item.definitionId : (typeof item.id === 'string' ? item.id : null));
        if (!formationId) continue;
        const primaryLifecycleState = typeof item.primaryLifecycleState === 'string'
            ? item.primaryLifecycleState
            : (typeof item.lifecycleState === 'string'
                ? item.lifecycleState
                : (typeof item.status === 'string' ? item.status : 'UNKNOWN'));
        const anchors = Array.isArray(item.anchors)
            ? item.anchors.filter((a) => typeof a === 'string')
            : (typeof item.palaceId === 'string' ? [item.palaceId] : []);
        const branchIds = Array.isArray(item.branchIds)
            ? item.branchIds.filter((b) => Number.isInteger(b) && b >= 1 && b <= 12)
            : (Number.isInteger(item.branchId) ? [item.branchId] : []);
        out.push({
            formationId,
            definitionId: typeof item.definitionId === 'string' ? item.definitionId : null,
            primaryLifecycleState,
            secondaryStates: Array.isArray(item.secondaryStates) ? item.secondaryStates.filter((s) => typeof s === 'string') : [],
            anchors: uniqueSorted(anchors),
            branchIds: [...new Set(branchIds)].sort((a, b) => a - b),
            publication: 'WITHHELD',
            interpretationAllowed: false,
            prose: null,
        });
    }
    return out;
}

function hasMarker(palace, markerKey) {
    if (!palace) return false;
    if (markerKey === 'isTuan') {
        return Boolean(palace.isTuan === true || (palace.stars ?? []).some((s) => s?.starId === 'tuan'));
    }
    if (markerKey === 'isTriet') {
        return Boolean(palace.isTriet === true || (palace.stars ?? []).some((s) => s?.starId === 'triet'));
    }
    return false;
}

function starsOfCategory(palace, category) {
    return (palace?.stars ?? [])
        .filter((s) => s && typeof s.starId === 'string' && s.category === category)
        .sort((a, b) => compareStrings(a.starId, b.starId));
}

function starIdsOfCategory(palace, category) {
    return uniqueSorted((palace?.stars ?? []).filter((s) => s && s.category === category).map((s) => s.starId));
}

function allStarIdsInPalace(palace) {
    return uniqueSorted((palace?.stars ?? []).map((s) => s?.starId));
}

function zoneSnapshot(palace, role = null) {
    const majorStarIds = starIdsOfCategory(palace, 'chinh_tinh');
    const supportingStarIds = starIdsOfCategory(palace, 'phu_tinh');
    return {
        ...(role ? { role } : {}),
        branchId: palace.branchId,
        branchName: DIA_CHI[palace.branchId],
        functionId: palace.functionId,
        isMenh: Boolean(palace.isMenh),
        isThan: Boolean(palace.isThan),
        isVcd: majorStarIds.length === 0,
        majorStarIds,
        supportingStarIds,
        markers: {
            isTuan: hasMarker(palace, 'isTuan'),
            isTriet: hasMarker(palace, 'isTriet'),
        },
    };
}

// Dimension 1: Co-located star interplay
export function analyzeCoLocatedStars(palace) {
    const majors = starIdsOfCategory(palace, 'chinh_tinh');
    const supportings = starIdsOfCategory(palace, 'phu_tinh');
    const majorSet = new Set(majors);
    const supportSet = new Set(supportings);

    const majorCoLocationKind = majors.length === 0
        ? 'VO_CHINH_DIEU'
        : majors.length === 1
            ? 'SOLO_MAJOR'
            : majors.length === 2
                ? 'DUAL_MAJOR'
                : 'MULTI_MAJOR';

    const majorMajorPairs = [];
    for (let i = 0; i < majors.length; i += 1) {
        for (let j = i + 1; j < majors.length; j += 1) {
            majorMajorPairs.push({
                pairKey: `${majors[i]}+${majors[j]}`,
                stars: [majors[i], majors[j]],
                bothPreservedSeparately: true,
            });
        }
    }

    const majorSupportingPairs = [];
    for (const m of majors) {
        for (const s of supportings) {
            const roleClass = SIX_AUSPICIOUS_SET.has(s)
                ? 'SIX_AUSPICIOUS'
                : SIX_MALEFIC_SET.has(s)
                    ? 'SIX_MALEFIC'
                    : (s === 'loc_ton' || s === 'thien_ma')
                        ? 'LOC_MA'
                        : 'GENERAL_SUPPORTING';
            majorSupportingPairs.push({
                pairKey: `${m}+${s}`,
                majorStarId: m,
                supportingStarId: s,
                supportingRoleClass: roleClass,
            });
        }
    }

    const supportingSupportingPairs = [];
    for (const [a, b] of SUPPORTING_COHOST_PAIRS_INDEX) {
        if (supportSet.has(a) && supportSet.has(b)) {
            const pairStars = [a, b].sort(compareStrings);
            supportingSupportingPairs.push({
                pairKey: `${pairStars[0]}+${pairStars[1]}`,
                stars: pairStars,
            });
        }
    }
    supportingSupportingPairs.sort((x, y) => compareStrings(x.pairKey, y.pairKey));

    const impossibleCohostViolations = IMPOSSIBLE_COHOST_PAIRS.filter(
        ({ stars }) => (majorSet.has(stars[0]) || supportSet.has(stars[0])) && (majorSet.has(stars[1]) || supportSet.has(stars[1])),
    );

    return {
        branchId: palace.branchId,
        branchName: DIA_CHI[palace.branchId],
        functionId: palace.functionId,
        majorCoLocationKind,
        majorStarIds: majors,
        supportingStarIds: supportings,
        majorMajorPairs,
        majorSupportingPairs,
        supportingSupportingPairs,
        impossibleCohostInvariantHold: impossibleCohostViolations.length === 0,
        impossibleCohostViolations,
        nonConcatenationEnforced: true,
        autoProseGenerated: false,
    };
}

// Dimension 2: Opposite-palace tension & VCD structural mirror
export function analyzeOppositeAndVcdMirror(ctx, palace) {
    const rel = branchIndexRelations(palace.branchId);
    const oppPalace = ctx.byBranch.get(rel.xungChieu);
    const hostMajors = starIdsOfCategory(palace, 'chinh_tinh');
    const oppMajors = starIdsOfCategory(oppPalace, 'chinh_tinh');
    const oppSupportings = starIdsOfCategory(oppPalace, 'phu_tinh');
    const isVcd = hostMajors.length === 0;
    const oppositeIsVcd = oppMajors.length === 0;

    let axisTensionKind;
    if (isVcd && oppositeIsVcd) axisTensionKind = 'BOTH_VCD_AXIS';
    else if (isVcd) axisTensionKind = 'VCD_MIRRORING_OPPOSITE';
    else if (oppositeIsVcd) axisTensionKind = 'HOST_RADIATING_TO_OPPOSITE_VCD';
    else if (hostMajors.length >= 2) axisTensionKind = 'DUAL_MAJOR_VS_OPPOSITE_COUNTERVECTOR';
    else axisTensionKind = 'SOLO_MAJOR_VS_OPPOSITE_TENSION';

    const d5ScopeId = isVcd
        ? (palace.functionId === 'tu_tuc' ? 'D5-S1' : palace.functionId === 'menh' ? 'D5-S2' : 'D5-S3')
        : null;

    return {
        isVcd,
        oppositeIsVcd,
        axisTensionKind,
        occupyingMajorStarIds: hostMajors,
        borrowedStarsMutateOccupancy: false,
        oppositeBranchId: oppPalace.branchId,
        oppositeBranchName: DIA_CHI[oppPalace.branchId],
        oppositeFunctionId: oppPalace.functionId,
        oppositeMajorStarIds: oppMajors,
        oppositeSupportingStarIds: oppSupportings,
        oppositeMarkers: {
            isTuan: hasMarker(oppPalace, 'isTuan'),
            isTriet: hasMarker(oppPalace, 'isTriet'),
        },
        vcdStructuralMirror: {
            isVcdHost: isVcd,
            borrowedForStructuralReferenceOnly: isVcd,
            borrowedStarsMutateOccupancy: false,
            oppositeStemBorrowed: false,
            mirroredOppositeMajorStarIds: isVcd ? oppMajors : [],
            brightnessAtEmptyBranch: isVcd ? 'NOT_EVALUATED' : null,
            d5ScopeId,
            d5ScopeNote: isVcd
                ? (palace.functionId === 'tu_tuc'
                    ? 'D5_S1_TU_TUC_NARROW_STRUCTURAL_REFERENCE_WITH_TUAN_TRIET_GUARD'
                    : 'UNRESOLVED_D5_NO_BORROWING_PROSE')
                : 'NOT_VCD_HOST',
        },
    };
}

function classifyTriads(starIds) {
    const starSet = new Set(starIds);
    const matched = TRIAD_ARCHETYPE_GROUPS.filter((g) => g.members.some((m) => starSet.has(m)));
    return {
        groupIds: matched.map((g) => g.groupId),
        labelsVi: matched.map((g) => g.labelVi),
    };
}

// Dimension 3: Tam Phuong Tu Chinh zone-scoped interplay
export function analyzeTamPhuongTuChinhZones(ctx, palace) {
    const rel = branchIndexRelations(palace.branchId);
    const hostZone = zoneSnapshot(palace, 'host');
    const fwdPalace = ctx.byBranch.get(rel.tamHop[0]);
    const bwdPalace = ctx.byBranch.get(rel.tamHop[1]);
    const oppPalace = ctx.byBranch.get(rel.xungChieu);

    const tamHopWings = [
        zoneSnapshot(fwdPalace, 'tam_hop_forward'),
        zoneSnapshot(bwdPalace, 'tam_hop_backward'),
    ];
    const oppositeZone = zoneSnapshot(oppPalace, 'opposite');
    const trineZones = [hostZone, ...tamHopWings];
    const allTptcZones = [...trineZones, oppositeZone];

    const trineMajorStars = trineZones.flatMap((z) => z.majorStarIds);
    const tptcMajorStars = allTptcZones.flatMap((z) => z.majorStarIds);
    const trineClass = classifyTriads(trineMajorStars);
    const tptcClass = classifyTriads(tptcMajorStars);

    const emptyTrinePalaceCount = trineZones.filter((z) => z.isVcd).length;
    const externalEmptyTptcCount = [tamHopWings[0], tamHopWings[1], oppositeZone].filter((z) => z.isVcd).length;

    let coherenceKind;
    if (trineClass.groupIds.length === 1 && emptyTrinePalaceCount === 0) coherenceKind = 'PURE_TRIAD_ALL_3_POPULATED';
    else if (trineClass.groupIds.length === 1) coherenceKind = 'PURE_TRIAD_WITH_VCD_WING';
    else coherenceKind = 'DUAL_GROUP_INTERACTION';

    const tptcStarsById = new Map();
    for (const z of allTptcZones) {
        for (const sid of [...z.majorStarIds, ...z.supportingStarIds]) {
            tptcStarsById.set(sid, { branchId: z.branchId, functionId: z.functionId, role: z.role });
        }
    }

    const pairStatus = (a, b) => {
        const hitA = tptcStarsById.get(a) ?? null;
        const hitB = tptcStarsById.get(b) ?? null;
        return {
            status: hitA && hitB ? 'PAIR_COMPLETE_TPTC' : (hitA || hitB) ? 'SINGLETON_TPTC' : 'ABSENT',
            [a]: hitA,
            [b]: hitB,
        };
    };

    return {
        hostBranchId: palace.branchId,
        tamHopBranchIds: [...rel.tamHop],
        oppositeBranchId: rel.xungChieu,
        tptcBranchIds: [...rel.tamPhuongTuChinh],
        hostZone,
        tamHopWings,
        oppositeZone,
        allTptcZones,
        triadArchetypes: {
            trineGroupIds: trineClass.groupIds,
            trineLabelsVi: trineClass.labelsVi,
            tptcGroupIds: tptcClass.groupIds,
            tptcLabelsVi: tptcClass.labelsVi,
            coherenceKind,
            emptyTrinePalaceCount,
            externalEmptyTptcCount,
        },
        tptcPairChecks: {
            taPhuHuuBat: pairStatus('ta_phu', 'huu_bat'),
            vanXuongVanKhuc: pairStatus('van_xuong', 'van_khuc'),
            thienKhoiThienViet: pairStatus('thien_khoi', 'thien_viet'),
            locTonThienMa: pairStatus('loc_ton', 'thien_ma'),
            longTriPhuongCac: pairStatus('long_tri', 'phuong_cac'),
            anQuangThienQuy: pairStatus('an_quang', 'thien_quy'),
            thienKhocThienHu: pairStatus('thien_khoc', 'thien_hu'),
        },
    };
}

// Dimension 4: Flanking (giap) & adjacent-ring / nhi_hop neighbors
export function analyzeFlankingAndNeighborPalaces(ctx, palace) {
    const rel = branchIndexRelations(palace.branchId);
    const bwdFlank = ctx.byBranch.get(rel.giap[0]);
    const fwdFlank = ctx.byBranch.get(rel.giap[1]);
    const nhiHopPalace = ctx.byBranch.get(rel.nhiHop);

    const bwdStars = new Set(allStarIdsInPalace(bwdFlank));
    const fwdStars = new Set(allStarIdsInPalace(fwdFlank));

    const checkFlankSplit = (a, b) => (
        (bwdStars.has(a) && fwdStars.has(b)) || (bwdStars.has(b) && fwdStars.has(a))
    );

    const giapTuanTriet = {
        backwardHasTuan: hasMarker(bwdFlank, 'isTuan'),
        backwardHasTriet: hasMarker(bwdFlank, 'isTriet'),
        forwardHasTuan: hasMarker(fwdFlank, 'isTuan'),
        forwardHasTriet: hasMarker(fwdFlank, 'isTriet'),
        flankedByMarkers: (hasMarker(bwdFlank, 'isTuan') || hasMarker(bwdFlank, 'isTriet'))
            && (hasMarker(fwdFlank, 'isTuan') || hasMarker(fwdFlank, 'isTriet')),
    };

    const canonicalAxisLinks = [];
    const fn = palace.functionId;
    if (fn === 'menh' || palace.isThan) {
        const menh = ctx.byFunction.get('menh');
        const offset = ((ctx.thanPalace.branchId - menh.branchId) % 12 + 12) % 12;
        canonicalAxisLinks.push({
            axisId: 'menh_than',
            contractAxisId: 'SYNTH-AX-01',
            partnerFunctionId: fn === 'menh' ? ctx.thanPalace.functionId : 'menh',
            relationKind: offset === 0 ? 'CO_LOCATED' : offset === 6 ? 'OPPOSITE_1_7' : (offset === 4 || offset === 8) ? 'TAM_HOP_TRINE' : 'EVEN_OFFSET_NON_TPTC',
            offsetMod12: offset,
        });
    }
    if (fn === 'tai_bach' || fn === 'quan_loc') {
        canonicalAxisLinks.push({
            axisId: 'tai_quan',
            contractAxisId: 'SYNTH-AX-02',
            partnerFunctionId: fn === 'tai_bach' ? 'quan_loc' : 'tai_bach',
            relationKind: 'TAM_HOP_TRINE',
            offsetMod12: fn === 'tai_bach' ? 8 : 4,
        });
    }
    if (fn === 'phuc_duc' || fn === 'dien_trach') {
        canonicalAxisLinks.push({
            axisId: 'phuc_dien',
            contractAxisId: 'SYNTH-AX-03',
            partnerFunctionId: fn === 'phuc_duc' ? 'dien_trach' : 'phuc_duc',
            relationKind: 'ADJACENT_RING_OFFSET_1',
            offsetMod12: fn === 'phuc_duc' ? 1 : 11,
        });
    }
    if (fn === 'phu_the' || fn === 'tu_tuc') {
        canonicalAxisLinks.push({
            axisId: 'phu_tu',
            contractAxisId: 'SYNTH-AX-04',
            partnerFunctionId: fn === 'phu_the' ? 'tu_tuc' : 'phu_the',
            relationKind: 'ADJACENT_RING_OFFSET_1',
            offsetMod12: fn === 'phu_the' ? 11 : 1,
        });
    }
    if (fn === 'thien_di' || fn === 'no_boc') {
        canonicalAxisLinks.push({
            axisId: 'di_no',
            contractAxisId: 'SYNTH-AX-05',
            partnerFunctionId: fn === 'thien_di' ? 'no_boc' : 'thien_di',
            relationKind: 'ADJACENT_RING_OFFSET_1',
            offsetMod12: fn === 'thien_di' ? 11 : 1,
        });
    }
    if (fn === 'phu_mau' || fn === 'huynh_de') {
        canonicalAxisLinks.push({
            axisId: 'phu_huynh',
            contractAxisId: 'SYNTH-AX-06',
            partnerFunctionId: fn === 'phu_mau' ? 'huynh_de' : 'phu_mau',
            relationKind: 'FLANKING_MENH_PM1',
            offsetMod12: fn === 'phu_mau' ? 10 : 2,
        });
    }
    if (fn === 'tat_ach') {
        canonicalAxisLinks.push({
            axisId: 'tat_ach',
            contractAxisId: 'SYNTH-AX-07',
            partnerFunctionId: 'phu_mau',
            relationKind: 'STANDALONE_WITH_OPPOSITE_PHU_MAU',
            offsetMod12: 6,
        });
    }

    return {
        giapBranchIds: [...rel.giap],
        giapFlanks: {
            backward: zoneSnapshot(bwdFlank, 'flanking_backward'),
            forward: zoneSnapshot(fwdFlank, 'flanking_forward'),
        },
        flankingPatterns: {
            giapTaHuu: checkFlankSplit('ta_phu', 'huu_bat'),
            giapXuongKhuc: checkFlankSplit('van_xuong', 'van_khuc'),
            giapKhoiViet: checkFlankSplit('thien_khoi', 'thien_viet'),
            giapKinhDa: checkFlankSplit('kinh_duong', 'da_la'),
            giapKhongKiep: checkFlankSplit('dia_khong', 'dia_kiep'),
            giapHoaLinh: checkFlankSplit('hoa_tinh', 'linh_tinh'),
            giapNhatNguyet: checkFlankSplit('thai_duong', 'thai_am'),
            giapTuanTriet,
        },
        nhiHopPartner: {
            ...zoneSnapshot(nhiHopPalace, 'nhi_hop'),
            nhiHopScopeNote: 'GEOMETRIC_NHI_HOP_STRUCTURAL_REFERENCE_ONLY_UNSUPPORTED_IN_LEGACY_COMBINATIONS',
        },
        canonicalAxisLinks,
    };
}

// Dimension 5: 4-zone catalysts vs breakers coexistence (never netted)
export function analyzeCatalystsAndBreakers(ctx, palace) {
    const rel = branchIndexRelations(palace.branchId);
    const zoneBranchMap = {
        host: [palace.branchId],
        opposite: [rel.xungChieu],
        tam_hop: [...rel.tamHop],
        flanking: [...rel.giap],
    };

    const zones = {};
    const catalystHits = [];
    const breakerHits = [];

    for (const [zoneName, branches] of Object.entries(zoneBranchMap)) {
        const zCats = [];
        const zBrkStars = [];
        const zBrkMarkers = [];
        for (const b of branches) {
            const p = ctx.byBranch.get(b);
            for (const s of p.stars ?? []) {
                if (typeof s?.starId !== 'string') continue;
                if (CATALYST_SET.has(s.starId)) {
                    zCats.push(s.starId);
                    catalystHits.push({ starId: s.starId, zone: zoneName, branchId: b, functionId: p.functionId });
                }
                if (BREAKER_STAR_SET.has(s.starId)) {
                    zBrkStars.push(s.starId);
                    breakerHits.push({ id: s.starId, kind: 'star', zone: zoneName, branchId: b, functionId: p.functionId });
                }
            }
            for (const mk of BREAKER_MARKERS) {
                if (hasMarker(p, mk)) {
                    zBrkMarkers.push(mk);
                    breakerHits.push({ id: mk, kind: 'marker', zone: zoneName, branchId: b, functionId: p.functionId });
                }
            }
        }
        zones[zoneName] = {
            branches: [...branches],
            catalysts: uniqueSorted(zCats),
            breakerStars: uniqueSorted(zBrkStars),
            breakerMarkers: uniqueSorted(zBrkMarkers),
            allBreakers: uniqueSorted([...zBrkStars, ...zBrkMarkers]),
        };
    }

    catalystHits.sort((a, b) => compareStrings(`${a.zone}:${a.starId}:${a.branchId}`, `${b.zone}:${b.starId}:${b.branchId}`));
    breakerHits.sort((a, b) => compareStrings(`${a.zone}:${a.id}:${a.branchId}`, `${b.zone}:${b.id}:${b.branchId}`));

    const allCatalystsTptc = uniqueSorted([...zones.host.catalysts, ...zones.opposite.catalysts, ...zones.tam_hop.catalysts]);
    const allCatalysts = uniqueSorted([...allCatalystsTptc, ...zones.flanking.catalysts]);
    const allBreakerStars = uniqueSorted([
        ...zones.host.breakerStars,
        ...zones.opposite.breakerStars,
        ...zones.tam_hop.breakerStars,
        ...zones.flanking.breakerStars,
    ]);
    const allBreakerMarkers = uniqueSorted([
        ...zones.host.breakerMarkers,
        ...zones.opposite.breakerMarkers,
        ...zones.tam_hop.breakerMarkers,
        ...zones.flanking.breakerMarkers,
    ]);
    const allBreakersTptc = uniqueSorted([
        ...zones.host.allBreakers,
        ...zones.opposite.allBreakers,
        ...zones.tam_hop.allBreakers,
    ]);
    const allBreakers = uniqueSorted([...allBreakerStars, ...allBreakerMarkers]);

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

    const oppPalace = ctx.byBranch.get(rel.xungChieu);
    const thamOnAxis = starIdsOfCategory(palace, 'chinh_tinh').includes('tham_lang')
        || starIdsOfCategory(oppPalace, 'chinh_tinh').includes('tham_lang');
    const tptcBrkSet = new Set(allBreakersTptc);
    const hoaLinhPresent = ['hoa_tinh', 'linh_tinh'].filter((id) => tptcBrkSet.has(id));
    const exclusionBreakers = ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'isTuan', 'isTriet'].filter((id) => tptcBrkSet.has(id));

    const hasCatalysts = allCatalysts.length > 0;
    const hasBreakers = allBreakers.length > 0;
    const simultaneousPresence = hasCatalysts && hasBreakers;
    const coexistenceState = simultaneousPresence
        ? 'BOTH_CATALYSTS_AND_BREAKERS_PRESENT'
        : hasCatalysts
            ? 'CATALYSTS_ONLY'
            : hasBreakers
                ? 'BREAKERS_ONLY'
                : 'NEITHER';

    return {
        zones,
        zoneHits: {
            catalysts: catalystHits,
            breakers: breakerHits,
        },
        allCatalystsTptc,
        allBreakersTptc,
        allCatalysts,
        allBreakerStars,
        allBreakerMarkers,
        allBreakers,
        catalystCount: allCatalysts.length,
        breakerCount: allBreakers.length,
        hasCatalysts,
        hasBreakers,
        simultaneousPresence,
        coexistenceState,
        bothSidesPreserved: true,
        netting: false,
        scoring: 'NONE',
        winner: null,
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
    };
}

// Dimension 6: Brightness grades & Tuan/Triet marker interactions
export function analyzeBrightnessAndMarkers(ctx, palace) {
    const rel = branchIndexRelations(palace.branchId);
    const majors = starsOfCategory(palace, 'chinh_tinh');
    const supportings = starsOfCategory(palace, 'phu_tinh');

    const majorStarBrightness = majors.map((s) => ({
        starId: s.starId,
        brightness: s.brightness ?? null,
        brightnessLabel: s.brightnessLabel ?? null,
        brightnessStatus: s.brightnessStatus ?? (s.brightness ? 'known' : 'none'),
        inFavourableGrade: ['M', 'V', 'Đ'].includes(s.brightness),
        isHam: s.brightness === 'H',
        authorityScopeNote: palace.functionId === 'menh'
            ? 'MDC_P2BR_EXCLUDES_MENH_D1_REQUIRED'
            : s.starId === 'thai_duong'
                ? 'THAI_DUONG_REQUIRES_DAY_NIGHT_SCOPE_P2_BR_DN'
                : 'PALACE_P2BR_SCOPED',
    }));

    const supportingStarBrightness = supportings
        .filter((s) => s.brightness || FORBIDDEN_BR5_SET.has(s.starId))
        .map((s) => ({
            starId: s.starId,
            brightness: s.brightness ?? null,
            brightnessLabel: s.brightnessLabel ?? null,
            brightnessStatus: s.brightnessStatus ?? (s.brightness ? 'known' : 'none'),
            inForbiddenBrightness5: FORBIDDEN_BR5_SET.has(s.starId),
            brightnessAuthority: FORBIDDEN_BR5_SET.has(s.starId)
                ? 'UNRESOLVED_NON_J2_TABLE_OD_SUPBR_EXT_01'
                : ['van_khuc', 'kinh_duong', 'da_la'].includes(s.starId)
                    ? 'J2_SUPPORTED_CONTRACT_TABLE'
                    : 'DISPLAY_METADATA_ONLY_NOT_INTERPRETIVE',
        }));

    const tptcMajorGrades = { M: 0, V: 0, Đ: 0, B: 0, H: 0, ungraded: 0 };
    for (const b of rel.tamPhuongTuChinh) {
        const zp = ctx.byBranch.get(b);
        for (const s of starsOfCategory(zp, 'chinh_tinh')) {
            if (s.brightness && Object.hasOwn(tptcMajorGrades, s.brightness)) tptcMajorGrades[s.brightness] += 1;
            else tptcMajorGrades.ungraded += 1;
        }
    }

    const hostTuan = hasMarker(palace, 'isTuan');
    const hostTriet = hasMarker(palace, 'isTriet');
    const interactionKind = hostTuan && hostTriet
        ? 'BOTH_TUAN_AND_TRIET'
        : hostTuan
            ? 'TUAN_ONLY'
            : hostTriet
                ? 'TRIET_ONLY'
                : 'NONE';

    const oppPalace = ctx.byBranch.get(rel.xungChieu);
    const oppTuan = hasMarker(oppPalace, 'isTuan');
    const oppTriet = hasMarker(oppPalace, 'isTriet');
    const bwdFlank = ctx.byBranch.get(rel.giap[0]);
    const fwdFlank = ctx.byBranch.get(rel.giap[1]);

    return {
        majorStarBrightness,
        supportingStarBrightness,
        tptcMajorGradeCounts: tptcMajorGrades,
        markers: {
            host: {
                isTuan: hostTuan,
                isTriet: hostTriet,
                hasAnyMarker: hostTuan || hostTriet,
                interactionKind,
            },
            opposite: {
                isTuan: oppTuan,
                isTriet: oppTriet,
            },
            flanking: {
                backwardTuan: hasMarker(bwdFlank, 'isTuan'),
                backwardTriet: hasMarker(bwdFlank, 'isTriet'),
                forwardTuan: hasMarker(fwdFlank, 'isTuan'),
                forwardTriet: hasMarker(fwdFlank, 'isTriet'),
            },
        },
        vcdMarkerGuard: majors.length === 0 && (hostTuan || hostTriet || oppTuan || oppTriet)
            ? 'D5_MARKER_READING_OPEN_UNRESOLVED_SP01'
            : 'NOT_TRIGGERED',
        brightnessAuthorityBoundary: {
            menhExcludedFromP2Br: true,
            nonJ2SupportingUnresolved: true,
            displayLabelsOnly: false,
        },
    };
}

// Dimension 7: Natal L-10 Tu Hoa intersections & phu tinh modifiers
export function analyzeNatalTuHoaAndPhuTinh(ctx, palace) {
    const rel = branchIndexRelations(palace.branchId);
    const tamHopSet = new Set(rel.tamHop);
    const flankingSet = new Set(rel.giap);
    const zoneOfBranch = (b) => {
        if (b === palace.branchId) return 'host';
        if (b === rel.xungChieu) return 'opposite';
        if (tamHopSet.has(b)) return 'tam_hop';
        if (flankingSet.has(b)) return 'flanking';
        return 'external';
    };

    const starLocation = new Map();
    for (const p of ctx.chart.palaces) {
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

    const stemIndex = Number.isInteger(ctx.chart.lunar?.canIndex) ? ctx.chart.lunar.canIndex : null;
    const stemName = stemIndex !== null ? THIEN_CAN[stemIndex] : null;

    let l10Slots = [];
    const disputedSlots = [];
    const hostIntersections = [];
    const oppositeIntersections = [];
    const tamHopIntersections = [];
    const flankingIntersections = [];
    let hoaLocLoc = null;

    if (stemName === null) {
        l10Slots = L10_TU_HOA_SLOTS.map((hoaSlot) => ({
            hoaSlot,
            status: 'UNRESOLVED_MISSING_NATAL_STEM',
            unanimous: false,
            disputed: false,
            carrierStarId: null,
            candidateCarrierStarIds: [],
            placement: null,
            hitZone: null,
            winner: null,
        }));
    } else {
        const row = L10_UNANIMOUS_STEM_MATRIX[stemName];
        for (let idx = 0; idx < L10_TU_HOA_SLOTS.length; idx += 1) {
            const hoaSlot = L10_TU_HOA_SLOTS[idx];
            const disputedSpec = L10_DISPUTED_STEM_SLOTS[`${stemName}:${hoaSlot}`];
            if (disputedSpec) {
                const candidateZones = uniqueSorted(
                    disputedSpec.candidateCarrierStarIds
                        .map((sid) => starLocation.get(sid)?.zone)
                        .filter((z) => z && z !== 'external'),
                );
                l10Slots.push({
                    hoaSlot,
                    status: 'UNRESOLVED_DISPUTED_STEM',
                    unanimous: false,
                    disputed: true,
                    carrierStarId: null,
                    candidateCarrierStarIds: [...disputedSpec.candidateCarrierStarIds],
                    disputeScope: disputedSpec.disputeScope,
                    potentialHitZones: candidateZones,
                    placement: null,
                    hitZone: null,
                    winner: null,
                });
                disputedSlots.push({
                    slotKey: `${stemName}:${hoaSlot}`,
                    hoaSlot,
                    disputeScope: disputedSpec.disputeScope,
                    candidateCarrierStarIds: [...disputedSpec.candidateCarrierStarIds],
                    potentialHitZones: candidateZones,
                    winner: null,
                });
            } else {
                const carrierStarId = row[idx];
                const loc = starLocation.get(carrierStarId) ?? null;
                const hitZone = loc ? loc.zone : null;
                if (hoaSlot === 'hoa_loc') hoaLocLoc = loc;
                l10Slots.push({
                    hoaSlot,
                    status: 'UNANIMOUS_RESOLVED',
                    unanimous: true,
                    disputed: false,
                    carrierStarId,
                    placement: loc ? { branchId: loc.branchId, branchName: loc.branchName, functionId: loc.functionId } : null,
                    hitZone,
                    winner: null,
                });
                if (loc && hitZone !== 'external') {
                    const hit = {
                        hoaSlot,
                        carrierStarId,
                        starCategory: loc.starCategory,
                        branchId: loc.branchId,
                        branchName: loc.branchName,
                        functionId: loc.functionId,
                    };
                    if (hitZone === 'host') hostIntersections.push(hit);
                    else if (hitZone === 'opposite') oppositeIntersections.push(hit);
                    else if (hitZone === 'tam_hop') tamHopIntersections.push(hit);
                    else if (hitZone === 'flanking') flankingIntersections.push(hit);
                }
            }
        }
    }

    // Natal Static Song Loc relative to host palace & chart
    const locTonLoc = starLocation.get('loc_ton') ?? null;
    let songLoc = {
        natalOnly: true,
        status: 'UNRESOLVED_MISSING_DATA',
        geometricRelation: 'NONE',
        touchesEvaluatedPalaceTptc: false,
        hoaLocPlacement: hoaLocLoc ? { branchId: hoaLocLoc.branchId, functionId: hoaLocLoc.functionId, zone: hoaLocLoc.zone } : null,
        locTonPlacement: locTonLoc ? { branchId: locTonLoc.branchId, functionId: locTonLoc.functionId, zone: locTonLoc.zone } : null,
        netting: false,
        winner: null,
    };
    if (stemName !== null && hoaLocLoc && locTonLoc) {
        const diff = ((locTonLoc.branchId - hoaLocLoc.branchId) % 12 + 12) % 12;
        const locRel = branchIndexRelations(hoaLocLoc.branchId);
        let geometricRelation = 'OTHER_NON_TPTC';
        if (diff === 0) geometricRelation = 'SONG_LOC_TRUNG_PHUNG';
        else if (locRel.nhiHop === locTonLoc.branchId) geometricRelation = 'MINH_LOC_AM_LOC';
        else if (diff === 6) geometricRelation = 'LOC_PHUNG_XUNG_PHA';
        else if (diff === 4 || diff === 8) geometricRelation = 'TAM_HOP_SONG_LOC';
        const touchesEvaluatedPalaceTptc = ['host', 'opposite', 'tam_hop'].includes(hoaLocLoc.zone)
            && ['host', 'opposite', 'tam_hop'].includes(locTonLoc.zone);
        songLoc = {
            natalOnly: true,
            status: 'EVALUATED_NATAL_CONSENSUS',
            geometricRelation,
            touchesEvaluatedPalaceTptc,
            hoaLocPlacement: { branchId: hoaLocLoc.branchId, functionId: hoaLocLoc.functionId, zone: hoaLocLoc.zone },
            locTonPlacement: { branchId: locTonLoc.branchId, functionId: locTonLoc.functionId, zone: locTonLoc.zone },
            netting: false,
            winner: null,
        };
    }

    // Phu tinh modifiers in host / TPTC / flanking
    const hostStarsSet = new Set(allStarIdsInPalace(palace));
    const zoneStarsMap = (ids) => ids.filter((id) => {
        const loc = starLocation.get(id);
        return loc && loc.zone !== 'external';
    }).map((id) => {
        const loc = starLocation.get(id);
        return { starId: id, zone: loc.zone, branchId: loc.branchId, functionId: loc.functionId };
    });

    const thienMaLoc = starLocation.get('thien_ma') ?? null;
    const thienMaPalace = thienMaLoc ? ctx.byBranch.get(thienMaLoc.branchId) : null;

    const phuTinhModifiers = {
        locMa: {
            locTon: locTonLoc ? { zone: locTonLoc.zone, branchId: locTonLoc.branchId, functionId: locTonLoc.functionId } : null,
            thienMa: thienMaLoc ? { zone: thienMaLoc.zone, branchId: thienMaLoc.branchId, functionId: thienMaLoc.functionId } : null,
            coLocatedLocMa: Boolean(locTonLoc && thienMaLoc && locTonLoc.branchId === thienMaLoc.branchId),
            tptcLocMa: Boolean(
                locTonLoc && thienMaLoc
                && ['host', 'opposite', 'tam_hop'].includes(locTonLoc.zone)
                && ['host', 'opposite', 'tam_hop'].includes(thienMaLoc.zone),
            ),
            thienMaTrietPresent: Boolean(thienMaPalace && hasMarker(thienMaPalace, 'isTriet')),
        },
        daoHongHy: zoneStarsMap(['dao_hoa', 'hong_loan', 'thien_hy']),
        hinhDieu: zoneStarsMap(['thien_hinh', 'thien_dieu']),
        coQua: zoneStarsMap(['co_than', 'qua_tu']),
        khocHu: zoneStarsMap(['thien_khoc', 'thien_hu']),
        longPhuong: zoneStarsMap(['long_tri', 'phuong_cac']),
        quangQuy: zoneStarsMap(['an_quang', 'thien_quy']),
        thaiToa: zoneStarsMap(['tam_thai', 'bat_toa']),
        daiCao: zoneStarsMap(['thai_phu', 'phong_cao']),
        quanPhuc: zoneStarsMap(['thien_quan', 'thien_phuc']),
        thuongSuFixedSeat: {
            thienThuongInHost: hostStarsSet.has('thien_thuong'),
            thienSuInHost: hostStarsSet.has('thien_su'),
            nonSeatCellsUnreachable: true,
        },
        giaiThanTaiDienModifier: (palace.functionId === 'tai_bach' || palace.functionId === 'dien_trach') && hostStarsSet.has('giai_than'),
        satTinhHostIds: SIX_MALEFIC_STARS.filter((id) => hostStarsSet.has(id)),
    };

    return {
        timing: 'NATAL',
        nonNatalTuHoaStatus: 'WITHHELD',
        natalStemIndex: stemIndex,
        natalStemName: stemName,
        tuHoaStatus: stemName === null
            ? 'UNRESOLVED_MISSING_NATAL_STEM'
            : disputedSlots.length > 0
                ? 'PARTIAL_WITH_DISPUTED_STEM_SLOTS'
                : 'UNANIMOUS_ALL_4_SLOTS',
        l10Slots,
        disputedSlots,
        hasDisputedStemSlot: disputedSlots.length > 0,
        hostIntersections,
        oppositeIntersections,
        tamHopIntersections,
        flankingIntersections,
        songLoc,
        phuTinhModifiers,
        winner: null,
        netting: false,
        scoring: 'NONE',
    };
}

// Dimension 8: Epistemic rule-basis classification (aligned with derivedMajorBasis.js + supportingLevelCCohorts.js)
export function classifyEpistemicRuleBasis(ctx, palace, options = {}) {
    const hasExplicitLookup = Boolean(options.hasExplicitLookup);
    const explicitCellKeys = options.explicitCellKeys instanceof Set ? options.explicitCellKeys : new Set();

    const majors = starIdsOfCategory(palace, 'chinh_tinh');
    const supportings = starIdsOfCategory(palace, 'phu_tinh');

    const majorStarClassifications = majors.map((starId) => {
        const cellKey = `${starId}:${palace.functionId}`;
        const hasExplicit = hasExplicitLookup ? explicitCellKeys.has(cellKey) : null;
        const derivedDesc = getDerivedMajorCellDescriptor(starId, palace.functionId);
        const derivedCell = isDerivedMajorCell(starId, palace.functionId);

        let ruleBasis;
        let classificationSource;
        if (hasExplicitLookup) {
            if (hasExplicit) {
                ruleBasis = classifyMajorContextualRuleBasis({
                    starId,
                    palaceId: palace.functionId,
                    hasExplicitAuthorized: true,
                    explicitBasisLabel: 'explicit_rule',
                });
                classificationSource = derivedCell ? 'EXPLICIT_PRECEDENCE_OVERRIDE' : 'EXPLICIT_RELEASED_CELL';
            } else if (derivedCell) {
                ruleBasis = classifyMajorContextualRuleBasis({
                    unitId: derivedDesc.unitId,
                    starId,
                    palaceId: palace.functionId,
                    hasExplicitAuthorized: false,
                });
                classificationSource = 'MDC_LEVELC_MAJOR_DERIVED';
            } else {
                ruleBasis = 'structural_only';
                classificationSource = 'NO_RELEASED_EXPLICIT_OR_DERIVED_CELL';
            }
        } else if (derivedCell) {
            ruleBasis = classifyMajorContextualRuleBasis({
                unitId: derivedDesc.unitId,
                starId,
                palaceId: palace.functionId,
                hasExplicitAuthorized: false,
            });
            classificationSource = 'MDC_LEVELC_MAJOR_DERIVED_CATALOG_REF';
        } else {
            ruleBasis = 'classical_rule';
            classificationSource = 'CATALOG_EXPLICIT_MAJOR_CELL_UNCHECKED_RUNTIME';
        }

        return {
            starId,
            palaceId: palace.functionId,
            ruleBasis,
            isDerivedMajorCell: derivedCell,
            derivedUnitId: derivedDesc?.unitId ?? null,
            derivedDecisionKey: derivedCell ? DERIVED_MAJOR_DECISION_KEY : null,
            explicitRulePresent: hasExplicit === true,
            classificationSource,
        };
    });

    const supportingStarClassifications = supportings.map((starId) => {
        const cellKey = `${starId}:${palace.functionId}`;
        const unreachable = MATHEMATICALLY_UNREACHABLE_SUPPORTING_CELLS.has(cellKey);
        const levelCRef = SUPPORTING_LEVELC_CELL_MAP.get(cellKey) ?? null;
        const hasExplicit = hasExplicitLookup ? explicitCellKeys.has(cellKey) : null;

        let ruleBasis;
        let classificationSource;
        if (unreachable) {
            ruleBasis = 'structural_only';
            classificationSource = 'MATHEMATICALLY_UNREACHABLE_CELL';
        } else if (hasExplicitLookup) {
            if (hasExplicit) {
                ruleBasis = 'explicit_rule';
                classificationSource = levelCRef ? 'EXPLICIT_PRECEDENCE_OVERRIDE' : 'EXPLICIT_RELEASED_CELL';
            } else if (levelCRef) {
                ruleBasis = 'derived_rule';
                classificationSource = 'MDC_LEVELC_SUPPORTING_DERIVED';
            } else {
                ruleBasis = 'structural_only';
                classificationSource = 'NO_RELEASED_EXPLICIT_OR_DERIVED_CELL';
            }
        } else if (levelCRef) {
            ruleBasis = 'derived_rule';
            classificationSource = 'MDC_LEVELC_SUPPORTING_DERIVED_CATALOG_REF';
        } else {
            ruleBasis = 'explicit_rule';
            classificationSource = 'CATALOG_EXPLICIT_SUPPORTING_CELL_UNCHECKED_RUNTIME';
        }

        return {
            starId,
            palaceId: palace.functionId,
            ruleBasis,
            inSupportingLevelCCohorts: Boolean(levelCRef),
            derivedUnitId: levelCRef?.unitId ?? null,
            derivedCohortId: levelCRef?.cohortId ?? null,
            derivedDecisionKey: levelCRef?.decisionKey ?? null,
            explicitRulePresent: hasExplicit === true,
            mathematicallyUnreachable: unreachable,
            classificationSource,
        };
    });

    const allClassifications = [...majorStarClassifications, ...supportingStarClassifications];
    const summaryCounts = {
        explicit_rule: allClassifications.filter((c) => c.ruleBasis === 'explicit_rule').length,
        derived_rule: allClassifications.filter((c) => c.ruleBasis === 'derived_rule').length,
        classical_rule: allClassifications.filter((c) => c.ruleBasis === 'classical_rule').length,
        structural_only: allClassifications.filter((c) => c.ruleBasis === 'structural_only').length,
    };

    const menhPalace = ctx.byFunction.get('menh');
    const offsetMod12 = ((ctx.thanPalace.branchId - menhPalace.branchId) % 12 + 12) % 12;

    return {
        runtimeLookupVerified: hasExplicitLookup,
        explicitPrecedenceOverDerived: true,
        collapsesDerivedToClassicalRule: false,
        majorStarClassifications,
        supportingStarClassifications,
        summaryCounts,
        menhVsThanDistinction: {
            isMenhPalace: palace.functionId === 'menh',
            isThanPalace: Boolean(palace.isThan),
            menhBranchId: menhPalace.branchId,
            thanBranchId: ctx.thanPalace.branchId,
            thanFunctionId: ctx.thanPalace.functionId,
            menhThanCoLocated: menhPalace.branchId === ctx.thanPalace.branchId,
            menhThanOffsetMod12: offsetMod12,
            thanIsOverlayNot13thPalace: true,
        },
        governsVsOccupiesGuard: 'GOVERNS_NEVER_MUTATES_OCCUPANCY',
    };
}

function findTuViBranch(ctx) {
    for (const p of ctx.chart.palaces) {
        if ((p.stars ?? []).some((s) => s?.starId === 'tu_vi' && s?.category === 'chinh_tinh')) {
            return p.branchId;
        }
    }
    return null;
}

function projectFormulaHitStructural(hit, functionByBranch) {
    const anchorBranchId = Number(hit?.evidence?.palaceId);
    const anchorPalace = Number.isInteger(anchorBranchId) ? functionByBranch.get(anchorBranchId) : null;
    const starPlacements = (Array.isArray(hit?.placements) ? hit.placements : []).map((row) => ({
        starId: row?.starId ?? null,
        branchIds: Array.isArray(row?.palaces) ? [...row.palaces] : [],
        functionIds: Array.isArray(row?.palaces)
            ? row.palaces.map((b) => functionByBranch.get(Number(b))?.functionId ?? null).filter(Boolean)
            : [],
    }));
    const touchedBranchIds = new Set(Number.isInteger(anchorBranchId) ? [anchorBranchId] : []);
    for (const sp of starPlacements) {
        for (const b of sp.branchIds) touchedBranchIds.add(Number(b));
    }
    return {
        catalogId: hit?.catalogId ?? null,
        name: stripHan(hit?.name ?? '') || null,
        type: hit?.type ?? null,
        ruleId: hit?.evidence?.ruleId ?? null,
        anchorBranchId: Number.isInteger(anchorBranchId) ? anchorBranchId : null,
        anchorFunctionId: anchorPalace?.functionId ?? null,
        touchedBranchIds: [...touchedBranchIds].filter((b) => Number.isInteger(b) && b >= 1 && b <= 12).sort((a, b) => a - b),
        sourceProfile: hit?.sourceProfile ?? null,
        identityStatus: hit?.identityStatus ?? null,
        engineeringState: hit?.engineeringState ?? null,
        gradeStatus: hit?.gradeStatus ?? 'not_certified',
        verificationStatus: hit?.verification_status ?? 'provisional',
        starPlacements,
        interpretationReleased: false,
        prose: null,
        publication: 'WITHHELD',
    };
}

function extractExternalTinhHePalace(starSystem60, palaceId, isThanOverlay) {
    if (!starSystem60 || typeof starSystem60 !== 'object') return null;
    const key = isThanOverlay ? 'than' : palaceId;
    const node = starSystem60.byPalace?.[key]
        ?? starSystem60.palaces?.[key]
        ?? (starSystem60.palaceEvaluation?.palaceId === key ? starSystem60.palaceEvaluation : null);
    if (!node || typeof node !== 'object') return null;
    return {
        ok: node.ok === true,
        systemId: typeof node.systemId === 'string' ? stripHan(node.systemId) : null,
        shortCode: typeof node.shortCode === 'string' ? node.shortCode : null,
        vcdSystemId: typeof node.vcdSystemId === 'string' ? stripHan(node.vcdSystemId) : null,
        regimeDAStatus: typeof node.regimeDA?.status === 'string' ? node.regimeDA.status : null,
        regimeDBStatus: typeof node.regimeDB?.status === 'string' ? node.regimeDB.status : null,
        applicableVariant: typeof node.regimeDB?.applicableVariant === 'boolean' ? node.regimeDB.applicableVariant : null,
        explicitTrungChauPrintVerified: false,
        sbZzQuarantined: true,
    };
}

// Dimension 9: Links between 60 Tinh He star-system semantics & evaluated formations
export function linkStarSystem60AndFormations(ctx, palace, allStructuralFormulas = [], options = {}, isThanOverlay = false) {
    const rel = branchIndexRelations(palace.branchId);
    const tptcSet = new Set(rel.tamPhuongTuChinh);
    const tvBranchId = findTuViBranch(ctx);
    const sysEntry = tvBranchId ? SYSTEM_CELL_BY_TV_BRANCH.get(`${tvBranchId}:${palace.branchId}`) ?? null : null;
    const targetPalaceId = isThanOverlay ? 'than' : palace.functionId;

    const isPrioritized = PRIORITIZED_SET.has(palace.functionId) || isThanOverlay;
    const isUnvariantedZero = !isThanOverlay && UNVARIANTED_TINH_HE_SET.has(palace.functionId);
    const boundedFilter = !isThanOverlay ? (SECONDARY_TINH_HE_BOUNDED_FILTERS[palace.functionId] ?? null) : null;
    const hostMajors = starIdsOfCategory(palace, 'chinh_tinh');

    let tinhHe60Tier;
    let applicableVariant = false;
    if (hostMajors.length === 0) {
        tinhHe60Tier = 'VCD_HELD_UNDER_D5';
    } else if (isUnvariantedZero) {
        tinhHe60Tier = 'UNVARIANTED_LOCKED_ZERO';
    } else if (isPrioritized) {
        tinhHe60Tier = isThanOverlay ? 'PRIORITIZED_THAN_OVERLAY' : 'PRIORITIZED_PALACE';
        applicableVariant = true;
    } else {
        tinhHe60Tier = 'SECONDARY_CONTRACT_BOUNDED';
        applicableVariant = Boolean(boundedFilter && hostMajors.some((m) => boundedFilter.includes(m)));
    }

    const externalTinhHe = extractExternalTinhHePalace(options.starSystem60, palace.functionId, isThanOverlay);

    const starSystem60 = {
        tuViBranchId: tvBranchId,
        palaceFunctionId: palace.functionId,
        requestedPalaceId: targetPalaceId,
        tinhHe60Tier,
        applicableVariant,
        unvariantedZeroLocked: isUnvariantedZero,
        blind60x12MultiplicationPrevented: true,
        secondaryContractFilterStars: boundedFilter ? [...boundedFilter] : null,
        cellKind: sysEntry?.cellKind ?? (hostMajors.length === 0 ? 'VCD_AXIS' : 'STAR_SYSTEM'),
        systemCode: sysEntry?.systemCode ?? null,
        orbitId: sysEntry?.orbitId ?? null,
        orbitPairVn: sysEntry?.orbitPairVn ?? null,
        hostKind: sysEntry?.hostKind ?? (hostMajors.length === 0 ? 'VCD_AXIS' : hostMajors.length > 1 ? 'DUAL_HOST' : 'SOLO_HOST'),
        definingMajorStars: sysEntry ? [...sysEntry.definingMajorStars] : hostMajors,
        oppositeMajorStars: sysEntry ? [...sysEntry.oppositeMajorStars] : starIdsOfCategory(ctx.byBranch.get(rel.xungChieu), 'chinh_tinh'),
        oppositeIsVcd: sysEntry ? sysEntry.oppositeIsVcd : starIdsOfCategory(ctx.byBranch.get(rel.xungChieu), 'chinh_tinh').length === 0,
        isOrbit6SelfReflected: Boolean(sysEntry?.isOrbit6SelfReflected),
        isSys55Vacuum: Boolean(sysEntry?.isSys55Vacuum),
        explicitTrungChauPrintVerified: false,
        sbZzQuarantined: true,
        borrowedStarsMutateOccupancy: false,
        externalTinhHeLinked: Boolean(externalTinhHe),
        externalTinhHe,
    };

    const anchorFormulaHits = [];
    const tptcTouchingFormulaHits = [];
    for (const f of allStructuralFormulas) {
        if (f.anchorBranchId === palace.branchId) {
            anchorFormulaHits.push(f);
        } else if (f.touchedBranchIds.some((b) => tptcSet.has(b))) {
            tptcTouchingFormulaHits.push(f);
        }
    }

    const externalLifecycles = Array.isArray(options.formationLifecycles)
        ? options.formationLifecycles.filter((lc) => (
            lc.anchors.includes(palace.functionId)
            || (isThanOverlay && lc.anchors.includes('than'))
            || lc.branchIds.includes(palace.branchId)
            || lc.branchIds.some((b) => tptcSet.has(b))
        )).map((lc) => ({
            ...lc,
            linkScope: lc.anchors.includes(palace.functionId) || lc.branchIds.includes(palace.branchId)
                ? 'HOST_ANCHOR'
                : 'TPTC_CONTEXT',
            linkedSystemCode: starSystem60.systemCode,
            linkedOrbitId: starSystem60.orbitId,
        }))
        : [];

    const evaluatedFormations = {
        evaluationMode: Array.isArray(options.formationLifecycles)
            ? 'RUNTIME_COMBINATIONS_PLUS_EXTERNAL_LIFECYCLES'
            : 'RUNTIME_COMBINATIONS_STRUCTURAL_ONLY',
        anchorHitCount: anchorFormulaHits.length,
        tptcTouchingHitCount: tptcTouchingFormulaHits.length,
        anchorFormulaHits,
        tptcTouchingFormulaHits,
        externalLifecycleCount: externalLifecycles.length,
        externalLifecycles,
        starSystem60Link: {
            systemCode: starSystem60.systemCode,
            orbitId: starSystem60.orbitId,
            tinhHe60Tier,
            unvariantedZeroLocked: isUnvariantedZero,
            linkedFormationIds: uniqueSorted([
                ...anchorFormulaHits.map((h) => h.catalogId).filter(Boolean),
                ...tptcTouchingFormulaHits.map((h) => h.catalogId).filter(Boolean),
                ...externalLifecycles.map((lc) => lc.formationId).filter(Boolean),
            ]),
        },
        interpretationReleased: false,
        prose: null,
        publication: 'WITHHELD',
    };

    return { starSystem60, evaluatedFormations };
}

function evaluatePalaceCore(ctx, requestedId, allStructuralFormulas, options) {
    const isThanOverlay = requestedId === 'than';
    const palace = isThanOverlay ? ctx.thanPalace : ctx.byFunction.get(requestedId);
    const { starSystem60, evaluatedFormations } = linkStarSystem60AndFormations(
        ctx,
        palace,
        allStructuralFormulas,
        options,
        isThanOverlay,
    );

    const dimensions = {
        coLocation: analyzeCoLocatedStars(palace),
        oppositeAndVcdMirror: analyzeOppositeAndVcdMirror(ctx, palace),
        tamPhuongTuChinh: analyzeTamPhuongTuChinhZones(ctx, palace),
        flankingAndNeighbors: analyzeFlankingAndNeighborPalaces(ctx, palace),
        catalystsAndBreakers: analyzeCatalystsAndBreakers(ctx, palace),
        brightnessAndMarkers: analyzeBrightnessAndMarkers(ctx, palace),
        natalTuHoaAndPhuTinh: analyzeNatalTuHoaAndPhuTinh(ctx, palace),
        epistemicRuleBasis: classifyEpistemicRuleBasis(ctx, palace, options),
        starSystem60AndFormations: {
            starSystem60,
            evaluatedFormations,
        },
    };

    const meta = getPalaceById(palace.functionId);
    return {
        requestedPalaceId: requestedId,
        palaceId: palace.functionId,
        functionId: palace.functionId,
        palaceLabelVi: meta?.canonicalName ?? palace.functionId,
        palaceTier: PRIORITIZED_SET.has(palace.functionId) ? 'PRIORITIZED' : 'SECONDARY',
        isThanOverlay,
        isMenh: Boolean(palace.isMenh),
        isThan: Boolean(palace.isThan),
        branchId: palace.branchId,
        branchName: DIA_CHI[palace.branchId],
        ...GOVERNANCE_INVARIANTS,
        dimensions,
    };
}

/**
 * Evaluates a single palace across all 9 deep star x palace interaction dimensions.
 */
export function evaluatePalaceDeepInteractions(chart, palaceId, options = {}) {
    if (typeof palaceId !== 'string' || !VALID_FOCUS_SET.has(palaceId)) {
        return failClosedResult('BLOCKED', 'INVALID_PALACE_ID');
    }
    const optRes = validateAndParseOptions(options);
    if (!optRes.ok) {
        return failClosedResult(optRes.status, optRes.reasonCode);
    }
    const res = evaluateDeepStarPalaceInteractionsCore(chart, { ...optRes.safe, focusPalaces: [palaceId] });
    if (!res.ok) return res;
    return res.palaces[0] ?? failClosedResult('BLOCKED', 'PALACE_NOT_FOUND');
}

/**
 * Evaluates all 9 deep star x palace interaction dimensions across a server-normalized chart
 * (default: all 12 canonical palaces ordered as 6 PRIORITIZED_PALACES followed by 6 SECONDARY_PALACES).
 */
export function evaluateDeepStarPalaceInteractions(chart, options = {}) {
    const optRes = validateAndParseOptions(options);
    if (!optRes.ok) {
        return failClosedResult(optRes.status, optRes.reasonCode);
    }
    return evaluateDeepStarPalaceInteractionsCore(chart, optRes.safe);
}

function evaluateDeepStarPalaceInteractionsCore(chart, safeOpts) {
    const chartRes = validateAndIndexChart(chart);
    if (!chartRes.ok) {
        return failClosedResult(chartRes.status, chartRes.reasonCode);
    }
    const rawFormulas = evaluateNormalizedFormulas(chartRes.chart, combinations, {
        includeNonPublic: safeOpts.includeNonPublicFormulas,
    });
    const allStructuralFormulas = rawFormulas.map((hit) => projectFormulaHitStructural(hit, chartRes.byBranch));

    const palaces = safeOpts.focusPalaces.map((reqId) => (
        evaluatePalaceCore(chartRes, reqId, allStructuralFormulas, safeOpts)
    ));
    const byPalace = Object.fromEntries(palaces.map((p) => [p.requestedPalaceId, p]));

    const menhPalace = chartRes.byFunction.get('menh');
    const menhThanOffsetMod12 = ((chartRes.thanPalace.branchId - menhPalace.branchId) % 12 + 12) % 12;

    const vcdPalaceIds = palaces.filter((p) => p.dimensions.oppositeAndVcdMirror.isVcd).map((p) => p.requestedPalaceId);
    const coexistingCatalystBreakerPalaces = palaces
        .filter((p) => p.dimensions.catalystsAndBreakers.simultaneousPresence)
        .map((p) => p.requestedPalaceId);

    const derivedMajorCellsPresent = [];
    const derivedSupportingCellsPresent = [];
    const explicitRuleCellsCount = palaces.reduce(
        (sum, p) => sum + p.dimensions.epistemicRuleBasis.summaryCounts.explicit_rule,
        0,
    );
    for (const p of palaces) {
        for (const mc of p.dimensions.epistemicRuleBasis.majorStarClassifications) {
            if (mc.ruleBasis === 'derived_rule') {
                derivedMajorCellsPresent.push(`${mc.starId}:${mc.palaceId}`);
            }
        }
        for (const sc of p.dimensions.epistemicRuleBasis.supportingStarClassifications) {
            if (sc.ruleBasis === 'derived_rule') {
                derivedSupportingCellsPresent.push(`${sc.starId}:${sc.palaceId}`);
            }
        }
    }

    const firstTuHoa = palaces[0]?.dimensions?.natalTuHoaAndPhuTinh ?? null;
    const chartSummary = {
        prioritizedPalacesAnalyzed: palaces.filter((p) => p.palaceTier === 'PRIORITIZED' && !p.isThanOverlay).map((p) => p.palaceId),
        secondaryPalacesAnalyzed: palaces.filter((p) => p.palaceTier === 'SECONDARY' && !p.isThanOverlay).map((p) => p.palaceId),
        vcdPalaceIds,
        menhPalaceId: menhPalace.branchId,
        thanPalaceId: chartRes.thanPalace.branchId,
        thanFunctionId: chartRes.thanPalace.functionId,
        menhThanCoLocated: menhPalace.branchId === chartRes.thanPalace.branchId,
        menhThanOffsetMod12,
        coexistingCatalystBreakerPalaces,
        natalTuHoaStemName: firstTuHoa?.natalStemName ?? null,
        natalTuHoaStatus: firstTuHoa?.tuHoaStatus ?? null,
        natalTuHoaDisputedSlotCount: firstTuHoa?.disputedSlots?.length ?? 0,
        songLocGeometricRelation: firstTuHoa?.songLoc?.geometricRelation ?? 'NONE',
        derivedMajorCellsPresent: uniqueSorted(derivedMajorCellsPresent),
        derivedSupportingCellsCount: new Set(derivedSupportingCellsPresent).size,
        explicitRuleCellsCount,
        totalStructuralFormulaHits: allStructuralFormulas.length,
        totalExternalLifecycleCount: Array.isArray(safeOpts.formationLifecycles) ? safeOpts.formationLifecycles.length : 0,
        unvariantedLockedZeroPalaces: [...UNVARIANTED_TINH_HE_PALACES],
    };

    return deepFreeze({
        schema: DEEP_STAR_PALACE_INTERACTIONS_SCHEMA,
        ok: true,
        status: 'EVALUATED_STRUCTURAL_WITHHELD',
        reasonCode: null,
        ...GOVERNANCE_INVARIANTS,
        palaceCount: palaces.length,
        prioritizedCount: palaces.filter((p) => p.palaceTier === 'PRIORITIZED').length,
        secondaryCount: palaces.filter((p) => p.palaceTier === 'SECONDARY').length,
        palaces,
        byPalace,
        chartSummary,
    });
}
