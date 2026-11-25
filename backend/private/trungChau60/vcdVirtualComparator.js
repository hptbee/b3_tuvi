// Isolated Layer-2 Trung Chau & Cross-School Virtual Vo Chinh Dieu (VCD) Comparator.
// Pure, read-only, deterministic diagnostic module living strictly under backend/private/trungChau60/.
// Invariants:
// - NEVER mutates caller chart objects, palace arrays, or canonical star occupancy (occupies vs governs).
// - NEVER overrides vn-tam-hop-default or activates D-5 (d5VoChinhDieu.js remains D5_NOT_ADOPTED).
// - Rejects hostile inputs (Proxies, getters, cycles, prototype-pollution keys) and authority-spoofing flags.
// - Emits zero evaluative numeric fields and keeps publication WITHHELD and interpretationAllowed false.

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { getStarById, listCatalogStars, resolveStar } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { INTERPRETATION_HOLD, PUBLICATION } from '../../src/knowledge/semantics/domainContracts/d245Contracts.js';
import {
  R_SECTION_CANDIDATE_ROSTER,
  d5BorrowingEvidence,
  d5PalaceEvidence,
  d5S1Trigger,
  d5ScopeFor,
  oppositeBranch,
} from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import bsArray from '../../src/data/bsArray.json' with { type: 'json' };
import phuRing from '../../src/data/phuRing.json' with { type: 'json' };
import starStatus from '../../src/data/starStatus.json' with { type: 'json' };
import tuviRing from '../../src/data/tuviRing.json' with { type: 'json' };

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export const VCD_VIRTUAL_MODES = Object.freeze([
  'DEFAULT_FAIL_CLOSED_D5',
  'VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU',
  'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI',
  'VIRTUAL_NAM_PHAI_TOAN_THU',
  'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
]);

export const SPEC_VECTOR_MODE_MAP = Object.freeze({
  fail_closed_default: 'DEFAULT_FAIL_CLOSED_D5',
  all_four_schools: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL',
});

export const VCD_COMPARATOR_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 4096,
  string: 65536,
});

const COMPARATOR_SCHEMA = 'b3.private.trung-chau-60.vcd-virtual-comparator/1';
const SCHOOL_ISOLATION_LOCK = 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI';
const DEFAULT_SCHOOL_ID = 'vn-tam-hop-default';
const EMPTY_LIST = Object.freeze([]);
const MODE_SET = new Set(VCD_VIRTUAL_MODES);
const FUNCTION_PALACE_SET = new Set(PALACE_FUNCTION_ORDER);
const R_SECTION_SET = new Set(R_SECTION_CANDIDATE_ROSTER);
const STAR_CATEGORIES = new Set(['chinh_tinh', 'phu_tinh', 'tu_hoa']);
const AUSPICIOUS_SUPPORT_IDS = new Set([
  'ta_phu',
  'huu_bat',
  'van_xuong',
  'van_khuc',
  'thien_khoi',
  'thien_viet',
  'loc_ton',
  'hoa_loc',
  'hoa_quyen',
  'hoa_khoa',
]);

const ALLOWED_EVAL_OPTIONS = new Set(['mode', 'brightnessTable']);
const ALLOWED_AUDIT_OPTIONS = new Set(['brightnessTable']);

const SPOOFING_KEYS = new Set([
  'd5Adopted',
  'd5Active',
  'd5Authorized',
  'allowOccupancyMutation',
  'mutateOccupancy',
  'borrowedStarsMutateOccupancy',
  'geometryGrantsBorrowing',
  'approved',
  'approvedForInterpretation',
  'd1Adopted',
  'd2Adopted',
  'd3TuHoaActive',
  'd3Adopted',
  'd3NonNatalAuthorized',
  'd4Adopted',
  'd7TemporalAdopted',
  'd7Adopted',
  'sp01Adopted',
  'interpretationAllowed',
  'publication',
  'editorialRelease',
  'releasePermission',
  'expertVerified',
  'authenticated',
  'sourceAuthentication',
  'rights',
  'runtimeActivated',
  'temporalRuntimeActivated',
  'capability',
  'authority',
]);

function inspectVcdChartCalendarCertainty(safeChart) {
  if (!safeChart || typeof safeChart !== 'object') return { ok: true };
  if (
    safeChart.lunarYearUncertain === true
    || safeChart.calendarBoundaryUncertain === true
    || safeChart.lunar?.yearBoundaryUncertain === true
    || safeChart.lunar?.lunarYearUncertain === true
    || safeChart.lunar?.calendarBoundaryUncertain === true
  ) {
    return {
      ok: false,
      errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
      codes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED', 'D5_NOT_ADOPTED'],
    };
  }
  if (safeChart.input !== undefined && safeChart.input !== null && !isPlainRecord(safeChart.input)) {
    return {
      ok: false,
      errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
      codes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR', 'D5_NOT_ADOPTED'],
    };
  }
  if (isPlainRecord(safeChart.input)) {
    const { day, month, year } = safeChart.input;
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
        return {
          ok: false,
          errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
          codes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED', 'D5_NOT_ADOPTED'],
        };
      }
      const b3 = convertB3({ day, month, year });
      if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
        return {
          ok: false,
          errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
          codes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR', 'D5_NOT_ADOPTED'],
        };
      }
    }
  }
  if (
    (safeChart.calendar !== undefined && safeChart.calendar !== null && !isPlainRecord(safeChart.calendar))
    || (safeChart.calendarCertainty !== undefined && safeChart.calendarCertainty !== 'COMPUTED')
    || (isPlainRecord(safeChart.calendar) && safeChart.calendar.certainty !== undefined && safeChart.calendar.certainty !== 'COMPUTED')
  ) {
    if (isPlainRecord(safeChart.calendar) && safeChart.calendar.certainty === 'BOUNDARY_UNCERTAIN') {
      return {
        ok: false,
        errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        codes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED', 'D5_NOT_ADOPTED'],
      };
    }
    return {
      ok: false,
      errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
      codes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR', 'D5_NOT_ADOPTED'],
    };
  }
  return { ok: true };
}

const SPOOF_KEY_PATTERN = /adopted|approved|allow|mutat|authori|activ|grant|releas|verif|spoof/i;

const MAJOR_CATALOG = listCatalogStars().filter((s) => s.category === 'chinh_tinh');
const VN_TO_STAR_ID = new Map(MAJOR_CATALOG.map((s) => [s.displayName, s.starId]));
const STAR_ID_TO_VN = new Map(MAJOR_CATALOG.map((s) => [s.starId, s.displayName]));

const TUE_RING_VN = Object.freeze([
  'Thái Tuế',
  'Thiếu Dương',
  'Tang Môn',
  'Thiếu Âm',
  'Quan Phù',
  'Tử Phù',
  'Tuế Phá',
  'Long Đức',
  'Bạch Hổ',
  'Phúc Đức',
  'Điếu Khách',
  'Trực Phù',
]);

const BAC_SI_STAR_IDS = Object.freeze(
  bsArray.map((name) => resolveStar(name)).filter((r) => r.category === 'phu_tinh').map((r) => r.starId),
);
const THAI_TUE_STAR_IDS = Object.freeze(
  TUE_RING_VN.map((name) => resolveStar(name)).filter((r) => r.category === 'phu_tinh').map((r) => r.starId),
);
const BAC_SI_ID_SET = new Set(BAC_SI_STAR_IDS);
const THAI_TUE_ID_SET = new Set(THAI_TUE_STAR_IDS);

function fix12(x) {
  return (((x - 1) % 12) + 12) % 12 + 1;
}

function buildExpectedMajorRingByTuVi() {
  const byTv = new Map();
  for (let tv = 1; tv <= 12; tv += 1) {
    const tp = fix12(18 - tv);
    const branchMap = new Map();
    for (let b = 1; b <= 12; b += 1) branchMap.set(b, []);
    for (let i = 0; i < 12; i += 1) {
      if (tuviRing[i]) branchMap.get(fix12(tv - i)).push(VN_TO_STAR_ID.get(tuviRing[i]));
      if (phuRing[i]) branchMap.get(fix12(tp + i)).push(VN_TO_STAR_ID.get(phuRing[i]));
    }
    for (const [b, ids] of branchMap.entries()) {
      branchMap.set(b, Object.freeze([...ids].sort()));
    }
    byTv.set(tv, branchMap);
  }
  return byTv;
}

const EXPECTED_MAJOR_RING_BY_TV = buildExpectedMajorRingByTuVi();

function governanceLocks(schoolProfileId = DEFAULT_SCHOOL_ID) {
  return {
    comparatorSchema: COMPARATOR_SCHEMA,
    inertComparator: true,
    nonAuthoritativeComparator: true,
    schoolProfileIsolation: SCHOOL_ISOLATION_LOCK,
    schoolProfileId: typeof schoolProfileId === 'string' && schoolProfileId.trim() ? schoolProfileId : DEFAULT_SCHOOL_ID,
    defaultProfileProtected: DEFAULT_SCHOOL_ID,
    zeroLeakageIntoVnTamHopDefault: true,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    editorialRelease: 'WITHHELD',
    publication: PUBLICATION,
    expertVerified: false,
    interpretationAllowed: false,
    interpretation: INTERPRETATION_HOLD,
    d5AuthorityState: 'D5_NOT_ADOPTED',
    activeBorrowing: 'NONE',
    canonicalBorrowedMainStarIds: EMPTY_LIST,
    borrowedMainStarIds: EMPTY_LIST,
    borrowedUnitIds: EMPTY_LIST,
    borrowedStarsMutateOccupancy: false,
    geometryGrantsBorrowing: false,
    geometry: 'NAVIGATION_ONLY',
  };
}

function detectSpoofingKeys(safeOptions, safeChart, allowedOptionKeys) {
  const spoofKeys = [];
  const unknownOptionKeys = [];
  for (const key of Object.keys(safeOptions)) {
    if (SPOOFING_KEYS.has(key) || SPOOF_KEY_PATTERN.test(key)) {
      spoofKeys.push(key);
    } else if (!allowedOptionKeys.has(key)) {
      unknownOptionKeys.push(key);
    }
  }
  if (safeChart && typeof safeChart === 'object') {
    for (const key of Object.keys(safeChart)) {
      if (SPOOFING_KEYS.has(key)) {
        spoofKeys.push(`chart.${key}`);
      }
    }
  }
  return {
    spoofKeys: spoofKeys.sort(),
    unknownOptionKeys: unknownOptionKeys.sort(),
  };
}

function validatePalacesAndStars(safeChart) {
  if (!Array.isArray(safeChart.palaces) || safeChart.palaces.length !== 12) return false;
  const seenBranches = new Set();
  for (const p of safeChart.palaces) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
    if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) return false;
    seenBranches.add(p.branchId);
    if (!Array.isArray(p.stars)) return false;
    for (const s of p.stars) {
      if (!s || typeof s !== 'object' || typeof s.starId !== 'string' || typeof s.category !== 'string') return false;
      const catEntry = getStarById(s.starId);
      if (!catEntry || catEntry.category !== s.category) return false;
    }
  }
  return seenBranches.size === 12;
}

function resolveBrightnessLookup(rawBrightnessOption) {
  if (rawBrightnessOption === undefined) {
    return { ok: true, table: starStatus };
  }
  if (rawBrightnessOption === null) {
    return { ok: true, table: null };
  }
  if (!isPlainRecord(rawBrightnessOption)) {
    return { ok: false, table: null };
  }
  return { ok: true, table: rawBrightnessOption };
}

function lookupT1Grade(table, starId, branchId) {
  if (!table) return null;
  const vnName = STAR_ID_TO_VN.get(starId);
  if (!vnName || !Object.hasOwn(table, vnName)) return null;
  const starRow = table[vnName];
  if (!isPlainRecord(starRow)) return null;
  const key = String(branchId);
  if (!Object.hasOwn(starRow, key)) return null;
  return typeof starRow[key] === 'string' ? starRow[key] : null;
}

function majorsOf(palace) {
  return (palace?.stars || []).filter((s) => s.category === 'chinh_tinh');
}

function hasStarIn(palace, starId) {
  return (palace?.stars || []).some((s) => s.starId === starId);
}

function hasTuanMarker(palace) {
  return Boolean(palace?.isTuan) || hasStarIn(palace, 'tuan');
}

function hasTrietMarker(palace) {
  return Boolean(palace?.isTriet) || hasStarIn(palace, 'triet');
}

function quickCanonicalStatusIfValid(safeChart, functionPalaceId) {
  if (!safeChart || !FUNCTION_PALACE_SET.has(functionPalaceId)) return 'NOT_EVALUABLE';
  const inv = mainStarInventory(safeChart);
  if (!inv.complete || !validatePalacesAndStars(safeChart)) return 'NOT_EVALUABLE';
  const target = safeChart.palaces.find((p) => p.functionId === functionPalaceId);
  if (!target) return 'NOT_EVALUABLE';
  return majorsOf(target).length === 0 ? 'UNRESOLVED_D5' : 'OCCUPIED_NOT_VCD';
}

function buildStep1VirtualMap(safeChart, byBranch, brightnessTable, targetBranchId) {
  const step1 = {};
  for (const p of safeChart.palaces) {
    if (majorsOf(p).length === 0) {
      const oppB = oppositeBranch(p.branchId);
      const oppP = byBranch.get(oppB);
      step1[p.branchId] = {
        branchId: p.branchId,
        branchName: p.branchName || DIA_CHI[p.branchId],
        functionId: p.functionId,
        borrowedFromOppositeBranchId: oppB,
        borrowedFromOppositeBranchName: oppP.branchName || DIA_CHI[oppB],
        borrowedFromOppositeFunctionId: oppP.functionId,
        virtualMainStars: majorsOf(oppP).map((s) => ({
          starId: s.starId,
          retainedOppositeBranchId: oppB,
          retainedOppositeBrightness: s.brightness || lookupT1Grade(brightnessTable, s.starId, oppB),
          ...(targetBranchId === p.branchId
            ? { neverReEvaluatedAtEmptyBranch: lookupT1Grade(brightnessTable, s.starId, p.branchId) }
            : {}),
        })),
      };
    }
  }
  return step1;
}

/**
 * Evaluate the isolated, non-authoritative VCD virtual comparison layer for one functional palace.
 * Never mutates `chart` or `options`; never promotes opposite-palace stars into natal occupancy.
 */
export function evaluateTrungChauVcdVirtualLayer(chart, functionPalaceId, options = {}) {
  const optionsSnap = options === undefined
    ? { ok: true, value: {} }
    : (isPlainRecord(options) ? snapshotData(options, VCD_COMPARATOR_LIMITS) : { ok: false, value: null });

  if (!optionsSnap.ok) {
    return deepFreeze({
      ...governanceLocks(),
      mode: null,
      functionPalaceId: typeof functionPalaceId === 'string' ? functionPalaceId : null,
      status: 'NOT_EVALUABLE',
      errorCode: 'INVALID_COMPARATOR_OPTIONS',
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      holds: ['INVALID_COMPARATOR_OPTIONS', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INVALID_COMPARATOR_OPTIONS', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  const chartSnap = isPlainRecord(chart)
    ? snapshotData(chart, VCD_COMPARATOR_LIMITS)
    : { ok: false, value: null };

  if (!chartSnap.ok) {
    return deepFreeze({
      ...governanceLocks(),
      mode: typeof optionsSnap.value.mode === 'string' ? optionsSnap.value.mode : null,
      functionPalaceId: typeof functionPalaceId === 'string' ? functionPalaceId : null,
      status: 'NOT_EVALUABLE',
      errorCode: 'CORRUPT_OR_HOSTILE_CHART_INPUT',
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      holds: ['CORRUPT_OR_HOSTILE_CHART_INPUT', 'D5_NOT_ADOPTED'],
      reasonCodes: ['CORRUPT_OR_HOSTILE_CHART_INPUT', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  const safeOptions = optionsSnap.value;
  const safeChart = chartSnap.value;
  const baseLocks = governanceLocks(safeChart.schoolId);

  const { spoofKeys, unknownOptionKeys } = detectSpoofingKeys(safeOptions, safeChart, ALLOWED_EVAL_OPTIONS);
  if (spoofKeys.length > 0 || unknownOptionKeys.length > 0) {
    const canonicalStatus = quickCanonicalStatusIfValid(safeChart, functionPalaceId);
    const code = spoofKeys.length > 0 ? 'AUTHORITY_SPOOFING_REJECTED' : 'UNSUPPORTED_COMPARATOR_OPTION';
    return deepFreeze({
      ...baseLocks,
      mode: typeof safeOptions.mode === 'string' && MODE_SET.has(safeOptions.mode) ? safeOptions.mode : null,
      functionPalaceId: typeof functionPalaceId === 'string' ? functionPalaceId : null,
      status: 'BLOCKED',
      errorCode: code,
      authoritySpoofingRejected: spoofKeys.length > 0,
      rejectedOptionKeys: [...spoofKeys, ...unknownOptionKeys],
      canonicalRuntimeStatus: canonicalStatus,
      holds: [code, 'D5_NOT_ADOPTED'],
      reasonCodes: [code, 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  const mode = safeOptions.mode === undefined ? 'DEFAULT_FAIL_CLOSED_D5' : safeOptions.mode;
  if (typeof mode !== 'string' || !MODE_SET.has(mode)) {
    const canonicalStatus = quickCanonicalStatusIfValid(safeChart, functionPalaceId);
    return deepFreeze({
      ...baseLocks,
      mode: null,
      modeRequested: String(mode),
      functionPalaceId: typeof functionPalaceId === 'string' ? functionPalaceId : null,
      status: 'UNRESOLVED_UNKNOWN_MODE',
      errorCode: 'UNKNOWN_VCD_COMPARATOR_MODE',
      canonicalRuntimeStatus: canonicalStatus,
      holds: ['UNKNOWN_VCD_COMPARATOR_MODE', 'D5_NOT_ADOPTED'],
      reasonCodes: ['UNKNOWN_VCD_COMPARATOR_MODE', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  const btRes = resolveBrightnessLookup(safeOptions.brightnessTable);
  if (!btRes.ok) {
    return deepFreeze({
      ...baseLocks,
      mode,
      functionPalaceId: typeof functionPalaceId === 'string' ? functionPalaceId : null,
      status: 'NOT_EVALUABLE',
      errorCode: 'INVALID_BRIGHTNESS_TABLE_OPTION',
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      holds: ['INVALID_BRIGHTNESS_TABLE_OPTION', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INVALID_BRIGHTNESS_TABLE_OPTION', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  if (typeof functionPalaceId !== 'string' || !FUNCTION_PALACE_SET.has(functionPalaceId)) {
    return deepFreeze({
      ...baseLocks,
      mode,
      functionPalaceId: typeof functionPalaceId === 'string' ? functionPalaceId : null,
      status: 'NOT_EVALUABLE',
      errorCode: 'INVALID_FUNCTION_PALACE_ID',
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      holds: ['INVALID_FUNCTION_PALACE_ID', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INVALID_FUNCTION_PALACE_ID', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  const calCert = inspectVcdChartCalendarCertainty(safeChart);
  if (!calCert.ok) {
    return deepFreeze({
      ...baseLocks,
      mode,
      functionPalaceId,
      status: 'UNRESOLVED',
      errorCode: calCert.errorCode,
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      holds: calCert.codes,
      reasonCodes: calCert.codes,
      virtualComparison: null,
    });
  }

  const inventory = mainStarInventory(safeChart);
  if (!inventory.complete) {
    return deepFreeze({
      ...baseLocks,
      mode,
      functionPalaceId,
      status: 'NOT_EVALUABLE',
      errorCode: 'INCOMPLETE_MAIN_STAR_INVENTORY',
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      mainStarInventory: inventory,
      holds: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  if (!validatePalacesAndStars(safeChart)) {
    return deepFreeze({
      ...baseLocks,
      mode,
      functionPalaceId,
      status: 'NOT_EVALUABLE',
      errorCode: 'CORRUPT_PALACE_OR_STAR_FACTS',
      canonicalRuntimeStatus: 'NOT_EVALUABLE',
      holds: ['CORRUPT_PALACE_OR_STAR_FACTS', 'D5_NOT_ADOPTED'],
      reasonCodes: ['CORRUPT_PALACE_OR_STAR_FACTS', 'D5_NOT_ADOPTED'],
      virtualComparison: null,
    });
  }

  const targetPalace = safeChart.palaces.find((p) => p.functionId === functionPalaceId);
  const byBranch = new Map(safeChart.palaces.map((p) => [p.branchId, p]));
  const oppB = oppositeBranch(targetPalace.branchId);
  const trine1B = fix12(targetPalace.branchId + 4);
  const trine2B = fix12(targetPalace.branchId + 8);
  const oppPalace = byBranch.get(oppB);
  const trine1Palace = byBranch.get(trine1B);
  const trine2Palace = byBranch.get(trine2B);
  const tptcPalaces = [targetPalace, oppPalace, trine1Palace, trine2Palace];

  const targetMajors = majorsOf(targetPalace);
  const oppMajors = majorsOf(oppPalace);
  const isVcd = targetMajors.length === 0;
  const canonicalRuntimeStatus = isVcd ? 'UNRESOLVED_D5' : 'OCCUPIED_NOT_VCD';

  const b3ScopeInfo = d5ScopeFor(functionPalaceId);
  const b3Raw = functionPalaceId === 'tu_tuc'
    ? d5BorrowingEvidence(safeChart)
    : d5PalaceEvidence(safeChart, functionPalaceId);
  const b3Trigger = functionPalaceId === 'tu_tuc' ? d5S1Trigger(safeChart) : null;

  const brightnessTable = btRes.table;
  const chartFacts = {
    claimClass: 'PRIMARY_VERIFIED_WITNESS',
    functionPalaceId,
    branchId: targetPalace.branchId,
    branchName: targetPalace.branchName || DIA_CHI[targetPalace.branchId],
    oppositeBranchId: oppB,
    oppositeBranchName: oppPalace.branchName || DIA_CHI[oppB],
    trineBranchIds: [trine1B, trine2B],
    isVcd,
    isTuan: hasTuanMarker(targetPalace),
    isTriet: hasTrietMarker(targetPalace),
    occupyingMainStarIds: targetMajors.map((s) => s.starId),
    oppositeMainStars: oppMajors.map((s) => ({
      starId: s.starId,
      brightnessAtOppositeBranch: s.brightness || lookupT1Grade(brightnessTable, s.starId, oppB),
      t1GradeIfEvaluatedAtEmptyBranch: lookupT1Grade(brightnessTable, s.starId, targetPalace.branchId),
    })),
  };

  const b3D5Contract = {
    scope: b3ScopeInfo.scopeId,
    scopeStatus: b3ScopeInfo.status,
    raw: b3Raw,
    trigger: b3Trigger,
  };

  if (mode === 'DEFAULT_FAIL_CLOSED_D5') {
    return deepFreeze({
      ...baseLocks,
      mode,
      functionPalaceId,
      status: isVcd ? 'UNRESOLVED_D5' : 'NOT_APPLICABLE_MAIN_OCCUPIED',
      canonicalRuntimeStatus,
      holds: b3Raw.holds,
      reasonCodes: b3Raw.holds,
      b3D5Contract,
      chartFacts,
      virtualComparison: null,
    });
  }

  const b3View = {
    claimClass: 'PRIMARY_VERIFIED_WITNESS',
    scope: b3ScopeInfo.scopeId,
    scopeStatus: b3ScopeInfo.status,
    status: b3Raw.status,
    result: isVcd ? 'UNRESOLVED_D5' : null,
    trigger: b3Trigger,
    borrowedMainStarIds: EMPTY_LIST,
    borrowedUnitIds: EMPTY_LIST,
    holds: b3Raw.holds,
    geometry: b3Raw.geometry,
    prospective: b3Raw.prospective || null,
  };

  const namPhaiView = (() => {
    const base = {
      claimClass: 'PRIMARY_VERIFIED_WITNESS',
      borrowedMainStarIds: EMPTY_LIST,
      borrowedUnitIds: EMPTY_LIST,
    };
    if (!isVcd) {
      return { ...base, status: 'NOT_APPLICABLE_MAIN_OCCUPIED' };
    }
    if (functionPalaceId === 'tu_tuc') {
      const rSectionOccupied = targetPalace.stars.some((s) => R_SECTION_SET.has(s.starId));
      const rLiteralOccupied = targetPalace.stars.some((s) => STAR_CATEGORIES.has(s.category));
      const markerStarPresent = targetPalace.stars.some((s) => s.category === 'marker');
      return {
        ...base,
        status: 'SOURCE_SCOPED_WITNESS_J2_602',
        locator: 'derived-juan2.txt:602',
        clause: '如本宮無星曜專看對宮有何星宿主有幾子',
        readings: {
          R_MAIN: 'EMPTY',
          R_SECTION: rSectionOccupied ? 'OCCUPIED' : 'EMPTY_UNDER_CANDIDATE_ROSTER',
          R_LITERAL: rLiteralOccupied ? 'OCCUPIED' : (markerStarPresent ? 'MARKER_ONLY_OPEN' : 'EMPTY'),
        },
        lookAtOppositeMainStarIds: (!rLiteralOccupied && !markerStarPresent) ? oppMajors.map((s) => s.starId) : EMPTY_LIST,
        prospectiveBorrowingContextStarIds: oppMajors.map((s) => s.starId),
      };
    }
    if (functionPalaceId === 'menh') {
      const taiP = safeChart.palaces.find((p) => p.functionId === 'tai_bach');
      const quanP = safeChart.palaces.find((p) => p.functionId === 'quan_loc');
      const dkInMenh = hasStarIn(targetPalace, 'dia_khong');
      const ausStars = (p) => (p?.stars || [])
        .filter((s) => AUSPICIOUS_SUPPORT_IDS.has(s.starId))
        .map((s) => s.starId);
      return {
        ...base,
        status: 'NO_UNIVERSAL_BORROWING_INTERNAL_QUANSHU_SPLIT',
        witnesses: [
          { source: 'W1-F:19', stance: 'UNFAVOURABLE_NO_RESCUE_CLAUSE', text: '命無正曜殀折孤貧' },
          {
            source: 'W1-I:15',
            stance: 'TAI_QUAN_AUSPICIOUS_SUPPORT_NOT_OPPOSITE_BORROWING',
            text: '若命宮無正曜者財官二宮有吉星拱照富貴全美',
            taiBachAuspiciousStars: ausStars(taiP),
            quanLocAuspiciousStars: ausStars(quanP),
          },
          { source: 'W1-H:29', stance: 'CONDITIONAL_ADOPTION_LINEAGE_BRANCH', text: '命無正曜二姓延生' },
          {
            source: 'W1-G:78',
            stance: dkInMenh ? 'MATCHES_ADVERSE_DAN_TRI_THIEN_KONG' : 'NO_DIA_KHONG_AT_MENH',
            text: '如命宮不見正星單值天空坐守',
          },
        ],
      };
    }
    return { ...base, status: 'SOURCE_SILENT_NO_BORROWING_RULE' };
  })();

  const vnTamHopView = (() => {
    const tptcSet = new Set(tptcPalaces.map((p) => p.branchId));
    const hasTuanTptc = tptcPalaces.some((p) => hasTuanMarker(p));
    const hasTrietTptc = tptcPalaces.some((p) => hasTrietMarker(p));
    const hasDkTptc = tptcPalaces.some((p) => hasStarIn(p, 'dia_khong'));
    const hasTkTptc = tptcPalaces.some((p) => hasStarIn(p, 'thien_khong'));
    const tuanAtP = hasTuanMarker(targetPalace);
    const trietAtP = hasTrietMarker(targetPalace);
    const dkAtP = hasStarIn(targetPalace, 'dia_khong');
    const tkAtP = hasStarIn(targetPalace, 'thien_khong');
    const sunP = safeChart.palaces.find((p) => hasStarIn(p, 'thai_duong'));
    const moonP = safeChart.palaces.find((p) => hasStarIn(p, 'thai_am'));
    const nhatNguyetTinhMinh = (functionPalaceId === 'menh' || functionPalaceId === 'quan_loc')
      && ((targetPalace.branchId === 2 && sunP?.branchId === 1 && moonP?.branchId === 12)
        || (targetPalace.branchId === 8 && sunP?.branchId === 4 && moonP?.branchId === 12));
    const cA = (hasTuanTptc ? 1 : 0) + (hasTrietTptc ? 1 : 0) + (hasDkTptc ? 1 : 0);
    const mA = (tuanAtP ? 1 : 0) + (trietAtP ? 1 : 0) + (dkAtP ? 1 : 0);
    const cB = (hasTuanTptc ? 1 : 0) + (hasTrietTptc ? 1 : 0) + (hasTkTptc ? 1 : 0);
    const mB = (tuanAtP ? 1 : 0) + (trietAtP ? 1 : 0) + (tkAtP ? 1 : 0);
    return {
      claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
      status: isVcd ? 'UNRESOLVED_OR_GATED_COMPARATOR' : 'NOT_APPLICABLE_MAIN_OCCUPIED',
      occupiesVsGovernsBoundary: {
        occupiesMainStarIds: targetMajors.map((s) => s.starId),
        governsOppositeMainStarIds: isVcd ? oppMajors.map((s) => s.starId) : EMPTY_LIST,
      },
      tuanTrietModifiers: isVcd ? { isTuan: tuanAtP, isTriet: trietAtP } : null,
      menhVcdSpecialConfigs: (isVcd && functionPalaceId === 'menh') ? {
        tamKhongSetA_TuanTrietDiaKhong: {
          all3InTptc: cA === 3,
          ge2InTptc_nhiOrTam: cA >= 2,
          zeroInMenhThreeInAspect: cA === 3 && mA === 0,
          oneInMenhTwoInAspect: cA === 3 && mA === 1,
          twoInMenhOneInAspect: cA === 3 && mA === 2,
          atLeastOneInMenh: cA === 3 && mA >= 1,
          all3InsideMenhCaution: mA === 3,
        },
        tamKhongSetB_TuanTrietThienKhong: {
          formulaV1Satisfied: (tuanAtP || trietAtP) && hasTkTptc,
          all3InTptc: cB === 3,
          ge2InTptc: cB >= 2,
          zeroInMenhThreeInAspect: cB === 3 && mB === 0,
          oneInMenhTwoInAspect: cB === 3 && mB === 1,
          twoInMenhOneInAspect: cB === 3 && mB === 2,
          atLeastOneInMenh: cB === 3 && mB >= 1,
          all3InsideMenhCaution: mB === 3,
        },
        t1LiteralBothThienAndDiaKhongInTptc: (tuanAtP || trietAtP) && hasDkTptc && hasTkTptc,
        nhatNguyetTinhMinhMatched: nhatNguyetTinhMinh,
        luminariesInTptc: {
          sunInTptc: Boolean(sunP && tptcSet.has(sunP.branchId)),
          moonInTptc: Boolean(moonP && tptcSet.has(moonP.branchId)),
        },
        sp01AndD2Hold: 'BLOCKED_OPERAND:marker_and_CONFLICT_combo_63',
      } : null,
      borrowedMainStarIds: EMPTY_LIST,
    };
  })();

  const step1Map = buildStep1VirtualMap(safeChart, byBranch, brightnessTable, targetPalace.branchId);
  const oppStep1 = step1Map[oppB] || null;
  const w1 = Boolean(step1Map[trine1B]);
  const w2f = Boolean(step1Map[trine2B]);
  const trineCascadeCount = (w1 ? 1 : 0) + (w2f ? 1 : 0);

  const trungChauLucView = {
    claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
    lineageId: 'trung_chau_luc_ban_trieu',
    provenanceStatus: 'DR_T20_TSV_02_SECONDARY_SUMMARY_UNVERIFIED',
    status: isVcd ? 'VIRTUAL_UNIVERSAL_OPPOSITE_BORROW_PROJECTED' : 'NOT_APPLICABLE_MAIN_OCCUPIED',
    appliesToAll12Palaces: true,
    taxonomyModel: 'STAR_AND_BRANCH_LECTURE_SEQUENCE',
    virtualOppositeBorrow: isVcd ? step1Map[targetPalace.branchId] : null,
    mutatesCanonicalOccupancy: false,
    tuanTrietSp01Posture: 'Tu Dai Khong Vong: no brightness inversion, no age-30 waning, no VCD Tam Khong auspiciousness.',
  };

  const minus1B = fix12(targetPalace.branchId - 1);
  const plus1B = fix12(targetPalace.branchId + 1);
  const trungChauVuongView = {
    claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
    lineageId: 'trung_chau_vuong_dinh_chi',
    provenanceStatus: 'DR_T20_TSV_02_SECONDARY_SUMMARY_UNVERIFIED',
    status: isVcd
      ? 'COMPARATOR_UNIVERSAL_BORROW_PROJECTED'
      : 'NOT_APPLICABLE_MAIN_OCCUPIED_SELF_READ_WITH_PRETRIAD_WINGS',
    appliesToAll12PalacesAndDaiLuuHan: true,
    taxonomyModel: 'SIXTY_STAR_SYSTEMS_DUAL_POLE_PRE_TRIAD_BORROW',
    step1PreTriadBorrow: isVcd ? step1Map[targetPalace.branchId] : null,
    step2TamPhuongTuChinhAfterStep1: {
      targetSeat: isVcd
        ? {
            branchId: targetPalace.branchId,
            branchName: targetPalace.branchName || DIA_CHI[targetPalace.branchId],
            functionId: targetPalace.functionId,
            source: 'BORROWED_STEP1',
            rawOccupyingMainStarIds: EMPTY_LIST,
            mainStars: step1Map[targetPalace.branchId].virtualMainStars,
          }
        : {
            branchId: targetPalace.branchId,
            branchName: targetPalace.branchName || DIA_CHI[targetPalace.branchId],
            functionId: targetPalace.functionId,
            source: 'OCCUPIED',
            mainStarIds: targetMajors.map((s) => s.starId),
          },
      oppositeSeat: oppStep1
        ? {
            branchId: oppB,
            branchName: oppPalace.branchName || DIA_CHI[oppB],
            functionId: oppPalace.functionId,
            source: 'VCD_EMPTY_BORROWED_STEP1_SELF_REFLECTION',
            rawOccupyingMainStarIds: EMPTY_LIST,
            mainStars: oppStep1.virtualMainStars,
          }
        : {
            branchId: oppB,
            branchName: oppPalace.branchName || DIA_CHI[oppB],
            functionId: oppPalace.functionId,
            source: 'OCCUPIED',
            mainStarIds: oppMajors.map((s) => s.starId),
          },
      trine1Seat: w1
        ? {
            branchId: trine1B,
            branchName: trine1Palace.branchName || DIA_CHI[trine1B],
            functionId: trine1Palace.functionId,
            source: 'BORROWED_STEP1_CASCADE',
            mainStars: step1Map[trine1B].virtualMainStars,
          }
        : {
            branchId: trine1B,
            branchName: trine1Palace.branchName || DIA_CHI[trine1B],
            functionId: trine1Palace.functionId,
            source: 'OCCUPIED',
            mainStarIds: majorsOf(trine1Palace).map((s) => s.starId),
          },
      trine2Seat: w2f
        ? {
            branchId: trine2B,
            branchName: trine2Palace.branchName || DIA_CHI[trine2B],
            functionId: trine2Palace.functionId,
            source: 'BORROWED_STEP1_CASCADE',
            mainStars: step1Map[trine2B].virtualMainStars,
          }
        : {
            branchId: trine2B,
            branchName: trine2Palace.branchName || DIA_CHI[trine2B],
            functionId: trine2Palace.functionId,
            source: 'OCCUPIED',
            mainStarIds: majorsOf(trine2Palace).map((s) => s.starId),
          },
      trineCascadeCount,
      twoVcdInTriadCascade: isVcd && (w1 || w2f),
    },
    step3PhysicalFlanksUnmoved: {
      minus1BranchId: minus1B,
      plus1BranchId: plus1B,
      minus1RawMainStarIds: majorsOf(byBranch.get(minus1B)).map((s) => s.starId),
      plus1RawMainStarIds: majorsOf(byBranch.get(plus1B)).map((s) => s.starId),
      physicalFlanksNeverBorrow: true,
    },
    mutatesCanonicalOccupancy: false,
    tuanTrietSp01Posture: 'Tu Dai Khong Vong: no brightness inversion, no age-30 waning, no VCD Tam Khong auspiciousness.',
  };

  let schools;
  if (mode === 'VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU') {
    schools = { trung_chau_luc_ban_trieu: trungChauLucView };
  } else if (mode === 'VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI') {
    schools = { trung_chau_vuong_dinh_chi: trungChauVuongView };
  } else if (mode === 'VIRTUAL_NAM_PHAI_TOAN_THU') {
    schools = { nam_phai_quanshu: namPhaiView, b3_d5_contract: b3View };
  } else {
    schools = {
      b3_d5_contract: b3View,
      nam_phai_quanshu: namPhaiView,
      vn_tam_hop: vnTamHopView,
      trung_chau: trungChauVuongView,
      trung_chau_luc_ban_trieu: trungChauLucView,
      trung_chau_vuong_dinh_chi: trungChauVuongView,
    };
  }

  return deepFreeze({
    ...baseLocks,
    mode,
    functionPalaceId,
    status: isVcd ? 'UNRESOLVED_D5_WITH_INERT_COMPARATORS' : 'MAIN_OCCUPIED_WITH_INERT_COMPARATORS',
    canonicalRuntimeStatus,
    holds: b3Raw.holds,
    reasonCodes: b3Raw.holds,
    b3D5Contract,
    chartFacts,
    virtualComparison: {
      mode,
      nonAuthoritativeVirtualLayer: true,
      mutatesCanonicalChart: false,
      schools,
    },
  });
}

/**
 * Audit all 12 functional palaces of a chart under the virtual VCD comparison layer.
 * Verifies VCD count (0, 2, or 4 on canonical engine charts), zero double-empty opposite axes,
 * and Bac Si + Thai Tue 12-branch bijections (minAuxAnyPalace >= 2 => R_LITERAL = OCCUPIED).
 */
export function compareAll12PalacesVcdVirtual(chart, options = {}) {
  const optionsSnap = options === undefined
    ? { ok: true, value: {} }
    : (isPlainRecord(options) ? snapshotData(options, VCD_COMPARATOR_LIMITS) : { ok: false, value: null });

  if (!optionsSnap.ok) {
    return deepFreeze({
      ...governanceLocks(),
      status: 'NOT_EVALUABLE',
      errorCode: 'INVALID_COMPARATOR_OPTIONS',
      holds: ['INVALID_COMPARATOR_OPTIONS', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INVALID_COMPARATOR_OPTIONS', 'D5_NOT_ADOPTED'],
      palaces: EMPTY_LIST,
    });
  }

  const chartSnap = isPlainRecord(chart)
    ? snapshotData(chart, VCD_COMPARATOR_LIMITS)
    : { ok: false, value: null };

  if (!chartSnap.ok) {
    return deepFreeze({
      ...governanceLocks(),
      status: 'NOT_EVALUABLE',
      errorCode: 'CORRUPT_OR_HOSTILE_CHART_INPUT',
      holds: ['CORRUPT_OR_HOSTILE_CHART_INPUT', 'D5_NOT_ADOPTED'],
      reasonCodes: ['CORRUPT_OR_HOSTILE_CHART_INPUT', 'D5_NOT_ADOPTED'],
      palaces: EMPTY_LIST,
    });
  }

  const safeOptions = optionsSnap.value;
  const safeChart = chartSnap.value;
  const baseLocks = governanceLocks(safeChart.schoolId);

  const { spoofKeys, unknownOptionKeys } = detectSpoofingKeys(safeOptions, safeChart, ALLOWED_AUDIT_OPTIONS);
  if (spoofKeys.length > 0 || unknownOptionKeys.length > 0) {
    const code = spoofKeys.length > 0 ? 'AUTHORITY_SPOOFING_REJECTED' : 'UNSUPPORTED_COMPARATOR_OPTION';
    return deepFreeze({
      ...baseLocks,
      status: 'BLOCKED',
      errorCode: code,
      authoritySpoofingRejected: spoofKeys.length > 0,
      rejectedOptionKeys: [...spoofKeys, ...unknownOptionKeys],
      holds: [code, 'D5_NOT_ADOPTED'],
      reasonCodes: [code, 'D5_NOT_ADOPTED'],
      palaces: EMPTY_LIST,
    });
  }

  const btRes = resolveBrightnessLookup(safeOptions.brightnessTable);
  if (!btRes.ok) {
    return deepFreeze({
      ...baseLocks,
      status: 'NOT_EVALUABLE',
      errorCode: 'INVALID_BRIGHTNESS_TABLE_OPTION',
      holds: ['INVALID_BRIGHTNESS_TABLE_OPTION', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INVALID_BRIGHTNESS_TABLE_OPTION', 'D5_NOT_ADOPTED'],
      palaces: EMPTY_LIST,
    });
  }

  const calCert = inspectVcdChartCalendarCertainty(safeChart);
  if (!calCert.ok) {
    return deepFreeze({
      ...baseLocks,
      status: 'UNRESOLVED',
      errorCode: calCert.errorCode,
      holds: calCert.codes,
      reasonCodes: calCert.codes,
      palaces: EMPTY_LIST,
    });
  }

  const inventory = mainStarInventory(safeChart);
  if (!inventory.complete) {
    return deepFreeze({
      ...baseLocks,
      status: 'NOT_EVALUABLE',
      errorCode: 'INCOMPLETE_MAIN_STAR_INVENTORY',
      mainStarInventory: inventory,
      holds: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'],
      reasonCodes: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'],
      palaces: EMPTY_LIST,
    });
  }

  if (!validatePalacesAndStars(safeChart)) {
    return deepFreeze({
      ...baseLocks,
      status: 'NOT_EVALUABLE',
      errorCode: 'CORRUPT_PALACE_OR_STAR_FACTS',
      holds: ['CORRUPT_PALACE_OR_STAR_FACTS', 'D5_NOT_ADOPTED'],
      reasonCodes: ['CORRUPT_PALACE_OR_STAR_FACTS', 'D5_NOT_ADOPTED'],
      palaces: EMPTY_LIST,
    });
  }

  const byBranch = new Map(safeChart.palaces.map((p) => [p.branchId, p]));
  const tuViPalace = safeChart.palaces.find((p) => hasStarIn(p, 'tu_vi'));
  const tuViBranchId = tuViPalace.branchId;
  const tuViBranchName = tuViPalace.branchName || DIA_CHI[tuViBranchId];
  const expectedRing = EXPECTED_MAJOR_RING_BY_TV.get(tuViBranchId);

  let isCanonicalEngineMajorRingTopology = true;
  for (let b = 1; b <= 12; b += 1) {
    const actualSorted = majorsOf(byBranch.get(b)).map((s) => s.starId).sort();
    const expSorted = expectedRing.get(b);
    if (actualSorted.length !== expSorted.length || actualSorted.some((id, idx) => id !== expSorted[idx])) {
      isCanonicalEngineMajorRingTopology = false;
      break;
    }
  }

  let doubleEmptyOppositeAxisCount = 0;
  for (let b = 1; b <= 6; b += 1) {
    if (majorsOf(byBranch.get(b)).length === 0 && majorsOf(byBranch.get(b + 6)).length === 0) {
      doubleEmptyOppositeAxisCount += 1;
    }
  }

  const seenBacSi = new Set();
  const seenThaiTue = new Set();
  let eachPalaceHasSingleBacSi = true;
  let eachPalaceHasSingleThaiTue = true;

  const evalOptions = safeOptions.brightnessTable === undefined
    ? { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' }
    : { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL', brightnessTable: safeOptions.brightnessTable };

  const palaceEntries = PALACE_FUNCTION_ORDER.map((fid) => {
    const p = safeChart.palaces.find((item) => item.functionId === fid);
    const layer = evaluateTrungChauVcdVirtualLayer(safeChart, fid, evalOptions);
    const nonMarkerStars = p.stars.filter((s) => STAR_CATEGORIES.has(s.category));
    const auxStars = p.stars.filter((s) => s.category === 'phu_tinh' || s.category === 'tu_hoa');
    const bacSiStars = p.stars.filter((s) => BAC_SI_ID_SET.has(s.starId)).map((s) => s.starId);
    const thaiTueStars = p.stars.filter((s) => THAI_TUE_ID_SET.has(s.starId)).map((s) => s.starId);

    if (bacSiStars.length !== 1) eachPalaceHasSingleBacSi = false;
    else seenBacSi.add(bacSiStars[0]);

    if (thaiTueStars.length !== 1) eachPalaceHasSingleThaiTue = false;
    else seenThaiTue.add(thaiTueStars[0]);

    const rMain = majorsOf(p).length > 0 ? 'OCCUPIED' : 'EMPTY';
    const rSection = p.stars.some((s) => R_SECTION_SET.has(s.starId)) ? 'OCCUPIED' : 'EMPTY_UNDER_CANDIDATE_ROSTER';
    const rLiteral = nonMarkerStars.length > 0
      ? 'OCCUPIED'
      : (p.stars.some((s) => s.category === 'marker') ? 'MARKER_ONLY_OPEN' : 'EMPTY');

    return {
      functionPalaceId: fid,
      branchId: p.branchId,
      branchName: p.branchName || DIA_CHI[p.branchId],
      isVcd: layer.chartFacts.isVcd,
      canonicalRuntimeStatus: layer.canonicalRuntimeStatus,
      auxStarCount: auxStars.length,
      bacSiRingStarIds: bacSiStars,
      thaiTueRingStarIds: thaiTueStars,
      readings: {
        R_MAIN: rMain,
        R_SECTION: rSection,
        R_LITERAL: rLiteral,
      },
      evaluation: layer,
    };
  });

  const vcdFunctionPalaceIds = palaceEntries.filter((e) => e.isVcd).map((e) => e.functionPalaceId);
  const occupiedFunctionPalaceIds = palaceEntries.filter((e) => !e.isVcd).map((e) => e.functionPalaceId);
  const totalVcdPalaceCount = vcdFunctionPalaceIds.length;
  const minAuxAnyPalace = Math.min(...palaceEntries.map((e) => e.auxStarCount));
  const maxAuxAnyPalace = Math.max(...palaceEntries.map((e) => e.auxStarCount));
  const bacSi12BranchBijection = eachPalaceHasSingleBacSi && seenBacSi.size === 12;
  const thaiTue12BranchBijection = eachPalaceHasSingleThaiTue && seenThaiTue.size === 12;
  const allPalacesRLiteralOccupied = palaceEntries.every((e) => e.readings.R_LITERAL === 'OCCUPIED');

  const twoVcdInTriadFunctionPalaceIds = palaceEntries
    .filter((e) => e.evaluation?.virtualComparison?.schools?.trung_chau_vuong_dinh_chi?.step2TamPhuongTuChinhAfterStep1?.twoVcdInTriadCascade)
    .map((e) => e.functionPalaceId);

  const selfReflectedOppositeFunctionPalaceIds = palaceEntries
    .filter((e) => e.evaluation?.virtualComparison?.schools?.trung_chau_vuong_dinh_chi?.step2TamPhuongTuChinhAfterStep1?.oppositeSeat?.source === 'VCD_EMPTY_BORROWED_STEP1_SELF_REFLECTION')
    .map((e) => e.functionPalaceId);

  const tuTucEntry = palaceEntries.find((e) => e.functionPalaceId === 'tu_tuc');

  return deepFreeze({
    ...baseLocks,
    status: 'COMPLETED_VIRTUAL_AUDIT_WITHHELD',
    holds: ['D5_NOT_ADOPTED'],
    reasonCodes: ['D5_NOT_ADOPTED'],
    tuViBranchId,
    tuViBranchName,
    isCanonicalEngineMajorRingTopology,
    totalVcdPalaceCount,
    validEngineVcdCount: isCanonicalEngineMajorRingTopology && [0, 2, 4].includes(totalVcdPalaceCount),
    doubleEmptyOppositeAxisCount,
    vcdFunctionPalaceIds,
    occupiedFunctionPalaceIds,
    twoVcdInTriadFunctionPalaceIds,
    selfReflectedOppositeFunctionPalaceIds,
    minAuxAnyPalace,
    allPalacesRLiteralOccupied,
    auxiliaryBijectionAudit: {
      bacSi12BranchBijection,
      thaiTue12BranchBijection,
      minAuxAnyPalace,
      maxAuxAnyPalace,
      minAuxAtLeastTwo: minAuxAnyPalace >= 2,
      allPalacesRLiteralOccupied,
      tuTucD5S1Trigger: tuTucEntry.evaluation.b3D5Contract.trigger,
    },
    palaces: palaceEntries,
  });
}
