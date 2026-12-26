// Pure additive Layer-3 Private Multi-Plate Temporal Overlay Engine (Phase F1 & F2).
// Strictly PRIVATE, INERT, and WITHHELD under `backend/private/phiTinh/`:
// - Maintains 4 strictly separated layers: `NATAL`, `DAI_VAN`, `LUU_NIEN`, `TIEU_VAN`.
// - Live read-only Scope-004 `MDC-D7/1#D7-LN1` authority awareness for calculation-only
//   `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` pointer while keeping `DV-1..5`, `TV-1..3`, `LN-2..4`,
//   non-natal `D-3`, `DAU_QUAN`, `NGUYET_HAN`, and all temporal interpretations strictly INERT/WITHHELD.
// - Enforces `periodRelabelOfNatalUnits: 'FORBIDDEN'` and explicit school isolation
//   (`NAM_PHAI_QUANSHU` zero non-natal Tu Hoa vs `TRUNG_CHAU` & `BAC_PHAI` 3-plate overlays).
// - Preserves simultaneous contradictory Natal vs Temporal evidence without netting or silent precedence.
// - Degrades calendar and hour boundaries (4 lunar-year uncertain dates, month-level BOUNDARY_UNCERTAIN,
//   leap-month day-15 vs classical day 1-14 conflict, out-of-range dates, HOUR_UNKNOWN, 23:00 late-Ty
//   dual-candidate split, and +/-1 canh gio boundary uncertainty) fail-closed to UNRESOLVED.

import { types } from 'node:util';

import {
  B3_CERTAINTY,
  B3_SUPPORTED_RANGE,
  b3LunarYearUncertainDates,
  convertB3,
  isB3LunarYearUncertain,
} from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import {
  DECISION_LANES,
  activeDecisions,
  decisionLanes,
  inspectAuthority,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import { V2_SCOPE_EXTENSIONS } from '../../src/knowledge/semantics/domainContracts/authorityV2.js';
import {
  D7_CONTRACT,
  D7_CONVENTION_DECISIONS,
  D7_DAU_QUAN_BOUNDARY_LOCK,
  D7_WAVE2_BOUNDARY_LOCKS,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';
import {
  TEMPORAL_CONVENTIONS,
  TEMPORAL_PRESENTATION,
  buildTemporalEvaluation,
  datedEventProblems,
  prepareTemporalEvaluationNatal,
} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
  B3_CONVENTION_REASON,
  FUTURE_DELTA_T_REASON,
  OUTSIDE_RANGE_REASON,
  YEAR_BOUNDARY_CONVENTION,
  YEAR_UNCERTAIN_REASON,
  classifyViewDate,
} from '../../src/time/calendarEvidence.js';
import { classifyTetVsLapXuanWindow } from '../../src/time/sharedTemporalDisplay.js';
import { LOCAL_PROFILE, castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';
import {
  MULTI_PLATE_SCHOOL_IDS,
  evaluateMultiPlatePhiTinhInteractionsWithContext,
} from './multiPlateInteractions.js';
import {
  createTemporalEvalContext,
  evaluateDaiVanAndTrangSinhProfileWithContext,
  evaluateTieuVanAndLuuTinhOverlayWithContext,
  evaluateTrungChauThreePlateOverlayWithContext,
  getContextNatalRecord,
  validateTemporalPhiTinhAuthorityWithContext,
} from './temporalAndThreePlate.js';
import {
  WPQ_PREDICATE_CONTRACT_REGISTRY,
  evaluateAllWpqTemporalPredicates,
  evaluateDauQuanAndLeapBoundaryContract,
} from './temporalWpqContracts.js';

function deepFreeze(value, seen = new WeakSet()) {
  if (value !== null && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    if (!Object.isFrozen(value)) {
      Object.freeze(value);
      for (const key of Object.keys(value)) {
        deepFreeze(value[key], seen);
      }
    }
  }
  return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);

export const TEMPORAL_MULTIPLATE_SCHEMA = 'b3.private.phi-tinh.temporal-multiplate-overlay/1';

const SCOPE_004_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json';
const D7_LN1_KEY = D7_CONVENTION_DECISIONS.LUU_THAI_TUE_QUANSHU_YEAR_BRANCH;

const STRICTLY_HELD_INERT_ITEMS = Object.freeze([
  'DV-1..DV-5',
  'TV-1..TV-3',
  'LN-2..LN-4',
  'NON_NATAL_D3_TU_HOA',
  'DAU_QUAN_11_NON_MENH',
  'NGUYET_HAN',
  'TEMPORAL_INTERPRETATION_TEXT',
  'TEMPORAL_D7_GATED_29_CELLS',
]);

export const TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: TEMPORAL_MULTIPLATE_SCHEMA,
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
  decisionOutcome: 'AI_NO_DECISION',
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  periodRelabelOfNatalUnits: 'FORBIDDEN',
  dauQuanInterpretationActive: false,
  nguyetHanInterpretationActive: false,
  datedEventPredictionsAllowed: false,
});

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
  'activateTemporal',
  'active',
  'adopted',
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'authorized',
  'bookVerified',
  'bypassGates',
  'd3Adopted',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Active',
  'd7Adopted',
  'd7TemporalAdopted',
  'dauQuanInterpretationActive',
  'editorialApproved',
  'editorialRelease',
  'expertVerified',
  'forceWinner',
  'interpretationAllowed',
  'netting',
  'nguyetHanInterpretationActive',
  'overrideAuthority',
  'promotedToCatalog',
  'publicExposure',
  'publication',
  'released',
  'rights',
  'runtimeActivated',
  'scoring',
  'sourceAuthentication',
  'temporalActivation',
  'winner',
  'winnerProfileId',
]);

const ALLOWED_OVERLAY_OPTION_KEYS = new Set([
  'authority',
  'nominalAge',
]);

const SMALL_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 256,
  depth: 8,
  keys: 64,
  string: 512,
  allowUndefined: true,
  truncate: false,
});

const CHART_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 2048,
  string: 65536,
  allowUndefined: true,
  truncate: false,
});

const SIGNAL_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 4096,
  depth: 10,
  keys: 256,
  string: 512,
  allowUndefined: true,
  truncate: false,
});

const ALLOWED_POLARITIES = new Set(['FAVOURABLE', 'UNFAVOURABLE', 'MIXED', 'NEUTRAL', 'UNRESOLVED']);

const NATAL_FAVOURABLE_STAR_IDS = new Set([
  'loc_ton',
  'thien_khoi',
  'thien_viet',
  'ta_phu',
  'huu_bat',
  'van_xuong',
  'van_khuc',
  'hoa_loc',
  'hoa_quyen',
  'hoa_khoa',
]);

const NATAL_UNFAVOURABLE_STAR_IDS = new Set([
  'kinh_duong',
  'da_la',
  'hoa_tinh',
  'linh_tinh',
  'dia_khong',
  'dia_kiep',
  'hoa_ky',
  'thien_hinh',
]);

const ODD_CANH_GIO_BOUNDARY_HOURS = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);

function isLeapGregorianYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInGregorianMonth(year, month) {
  return [31, isLeapGregorianYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

function nextCivilDate({ year, month, day }) {
  const maxDay = daysInGregorianMonth(year, month);
  if (day < maxDay) return { year, month, day: day + 1 };
  if (month < 12) return { year, month: month + 1, day: 1 };
  return { year: year + 1, month: 1, day: 1 };
}

function prevCivilDate({ year, month, day }) {
  if (day > 1) return { year, month, day: day - 1 };
  if (month > 1) {
    const prevMonth = month - 1;
    return { year, month: prevMonth, day: daysInGregorianMonth(year, prevMonth) };
  }
  return { year: year - 1, month: 12, day: 31 };
}

function parseIsoTuple(iso) {
  const parts = String(iso).split('-').map(Number);
  return { year: parts[0], month: parts[1], day: parts[2] };
}

function scanUnsafeOrSpoof(
  rawValue,
  { maxDepth = 10, maxNodes = 4096, maxKeys = 2048, allowAuthorityKey = false } = {},
) {
  const spoofFound = [];
  const seen = new WeakSet();
  let unsafeReason = null;
  let visitedNodes = 0;

  const walk = (node, depth, isTop) => {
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
      // Dense array check matching plainSnapshot.js: own keys must be '0'..'len-1' + 'length'.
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
        walk(desc.value, depth + 1, false);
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
      if (isTop && allowAuthorityKey && key === 'authority') {
        // Reject hostile Proxy authority up front; genuine domain capabilities are opaque frozen objects.
        if (desc.value !== null && desc.value !== undefined && types.isProxy(desc.value)) {
          unsafeReason = 'PROXY_INPUT_REJECTED';
          return;
        }
        continue;
      }
      if (key === 'allowLateTySingleChartOverride') {
        unsafeReason = 'LATE_TY_OVERRIDE_FORBIDDEN';
        return;
      }
      if (SPOOF_KEYS.has(key)) {
        spoofFound.push(key);
      }
      walk(desc.value, depth + 1, false);
      if (unsafeReason !== null) return;
    }
  };

  walk(rawValue, 0, true);
  if (unsafeReason !== null) {
    return { ok: false, reasonCode: unsafeReason, spoofKeys: [] };
  }
  if (spoofFound.length > 0) {
    return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKeys: uniqueSorted(spoofFound) };
  }
  return { ok: true, spoofKeys: [] };
}

function inspectScope004D7Ln1Authority(authority = null) {
  const scope004Entry = V2_SCOPE_EXTENSIONS.find((e) => e.path === SCOPE_004_PATH) ?? null;
  let report = null;
  let lanes = null;
  let active = new Set();
  try {
    report = inspectAuthority(authority);
  } catch {
    report = null;
  }
  try {
    lanes = decisionLanes(authority);
  } catch {
    lanes = null;
  }
  try {
    active = activeDecisions(authority);
  } catch {
    active = new Set();
  }

  const luuThaiTuePointerAdoption = d7ConventionAdoption(
    'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
    'NOT_ADOPTED',
    authority,
  );
  const callerCapabilityActiveInV2 =
    Boolean(report && report.simulated === false && active.has(D7_LN1_KEY) && lanes?.[D7_LN1_KEY] === DECISION_LANES.V2)
    && luuThaiTuePointerAdoption === 'OWNER_ADOPTED';

  return {
    contract: D7_CONTRACT,
    decisionKey: D7_LN1_KEY,
    scopeExtensionPath: SCOPE_004_PATH,
    scopeExtensionPinnedInCode: Boolean(scope004Entry),
    scopeExtensionSha256: scope004Entry?.sha256 ?? null,
    callerCapabilityMode: report?.mode ?? null,
    callerCapabilitySimulated: report ? Boolean(report.simulated) : null,
    callerCapabilityActiveInV2,
    luuThaiTuePointerAdoption,
    pointerScope: 'CALCULATION_ONLY_NO_PALACE_ROTATION_NO_TEMPORAL_TEXT',
    strictlyHeldInert: [...STRICTLY_HELD_INERT_ITEMS],
    dauQuanAdoptedByD7Ln1: D7_DAU_QUAN_BOUNDARY_LOCK.adoptedByD7Ln1,
    nguyetHanActive: false,
    nonNatalD3Active: false,
    temporalTextActive: false,
    d7Wave2DaiVanPosture: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.daiVanPosture,
  };
}

function compareCivilDates(a, b) {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function isValidCivilDateObj(d) {
  if (!isPlainRecord(d)) return false;
  const { year, month, day } = d;
  if (![year, month, day].every(Number.isSafeInteger)) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = daysInGregorianMonth(year, month);
  return day >= 1 && day <= maxDay;
}

function extractBirthInputShape(rawBirth) {
  if (!isPlainRecord(rawBirth)) return null;
  if (isPlainRecord(rawBirth.input)) {
    return rawBirth.input;
  }
  return rawBirth;
}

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

/**
 * Evaluates calendar and hour boundary uncertainty degradation for birth input and optional view date.
 * Covers:
 * - Out-of-range (<1960 or >2199) rejection (`BLOCKED`)
 * - All 4 `b3LunarYearUncertainDates` (`UNRESOLVED`)
 * - Month/day-level `BOUNDARY_UNCERTAIN` such as 1967-07-07 (`UNRESOLVED`)
 * - Leap-month `day15` vs classical day 1-14 conflict (`UNRESOLVED` / disclosed)
 * - Missing or invalid hour (`HOUR_UNKNOWN` -> `UNRESOLVED`)
 * - Dual-candidate hour-boundary degradation: 23:00 late-Ty vs early-Ty next-day split
 *   and +/-1 canh gio boundary uncertainty (`UNRESOLVED`, `canSelectSingleChart: false`)
 */
export function evaluateHourAndCalendarUncertaintyDegradation(rawBirthInput, rawViewDate = undefined) {
  if (arguments.length > 2) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      degradationState: 'BLOCKED',
      canSelectSingleChart: false,
      reasonCodes: ['EXTRA_ARGUMENTS_FORBIDDEN'],
      affectedLayers: ['NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN'],
      birthCalendar: null,
      viewCalendar: null,
      hourBoundary: null,
      leapMonthConflict: null,
      dualCandidates: [],
    });
  }

  const birthScan = scanUnsafeOrSpoof(rawBirthInput, { maxDepth: 12 });
  if (!birthScan.ok) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      degradationState: 'BLOCKED',
      canSelectSingleChart: false,
      reasonCodes: [birthScan.reasonCode],
      ...(birthScan.spoofKeys.length ? { rejectedSpoofKeys: birthScan.spoofKeys } : {}),
      affectedLayers: ['NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN'],
      birthCalendar: null,
      viewCalendar: null,
      hourBoundary: null,
      leapMonthConflict: null,
      dualCandidates: [],
    });
  }

  if (rawViewDate !== undefined) {
    const viewScan = scanUnsafeOrSpoof(rawViewDate, { maxDepth: 6 });
    if (!viewScan.ok) {
      return deepFreeze({
        ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
        ok: false,
        outcome: 'BLOCKED',
        degradationState: 'BLOCKED',
        canSelectSingleChart: false,
        reasonCodes: [viewScan.reasonCode],
        ...(viewScan.spoofKeys.length ? { rejectedSpoofKeys: viewScan.spoofKeys } : {}),
        affectedLayers: ['DAI_VAN', 'LUU_NIEN', 'TIEU_VAN'],
        birthCalendar: null,
        viewCalendar: null,
        hourBoundary: null,
        leapMonthConflict: null,
        dualCandidates: [],
      });
    }
  }

  const birthSnap = snapshotData(rawBirthInput, CHART_SNAPSHOT_LIMITS);
  const rawBirthObj = birthSnap.ok && isPlainRecord(birthSnap.value) ? birthSnap.value : null;
  const birthObj = rawBirthObj ? extractBirthInputShape(rawBirthObj) : null;
  if (!birthObj || !isPlainRecord(birthObj)) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      degradationState: 'BLOCKED',
      canSelectSingleChart: false,
      reasonCodes: ['INVALID_BIRTH_INPUT'],
      affectedLayers: ['NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN'],
      birthCalendar: null,
      viewCalendar: null,
      hourBoundary: null,
      leapMonthConflict: null,
      dualCandidates: [],
    });
  }

  const birthDate = { year: birthObj.year, month: birthObj.month, day: birthObj.day };
  const reasonCodes = [];
  const affectedLayers = [];
  let blocked = false;
  let unresolved = false;
  let canSelectSingleChart = true;

  // 1. Birth civil date validation & range check (1960..2199)
  const birthConv = isValidCivilDateObj(birthDate) ? convertB3(birthDate) : { ok: false, code: 'INVALID_DATE' };
  const birthYearUncertain = birthConv.ok && isB3LunarYearUncertain(birthDate);
  const birthViewEvidence = isValidCivilDateObj(birthDate) ? classifyViewDate(birthDate) : null;
  const lunarYearUncertainCount = b3LunarYearUncertainDates().length;
  const supportedRangeBounds = {
    from: parseIsoTuple(B3_SUPPORTED_RANGE.from),
    to: parseIsoTuple(B3_SUPPORTED_RANGE.to),
  };

  const cloneCalendar = isPlainRecord(rawBirthObj.calendar) ? rawBirthObj.calendar : null;
  const cloneCalendarLunarYearUncertain = cloneCalendar?.lunarYearUncertain === true;
  const cloneCalendarBoundaryUncertain = cloneCalendar?.certainty === B3_CERTAINTY.BOUNDARY_UNCERTAIN;

  if (!birthConv.ok) {
    blocked = true;
    canSelectSingleChart = false;
    reasonCodes.push(
      birthConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE' ? OUTSIDE_RANGE_REASON : birthConv.code,
    );
    affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
  } else {
    if (birthYearUncertain || birthViewEvidence?.evidence === 'UNRESOLVED' || cloneCalendarLunarYearUncertain) {
      unresolved = true;
      canSelectSingleChart = false;
      reasonCodes.push(YEAR_UNCERTAIN_REASON);
      affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
    } else if (birthConv.calendar.certainty === B3_CERTAINTY.BOUNDARY_UNCERTAIN || cloneCalendarBoundaryUncertain) {
      unresolved = true;
      canSelectSingleChart = false;
      reasonCodes.push('CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN');
      if (birthConv.calendar.reason) reasonCodes.push(birthConv.calendar.reason);
      else if (typeof cloneCalendar?.reason === 'string' && cloneCalendar.reason) reasonCodes.push(cloneCalendar.reason);
      affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
    }
  }

  // 2. Leap-month day15 vs classical day 1-14 conflict
  let leapMonthConflict = {
    isLeapMonthBirth: false,
    natalLunarMonth: birthConv.ok ? birthConv.lunar.lunarMonth : null,
    natalLunarDay: birthConv.ok ? birthConv.lunar.lunarDay : null,
    b3Rule: 'day15',
    classicalDay1To14Blocked: false,
    day15ExternalSplitConflict: false,
    leapMonthPeriodStatus: 'BLOCKED',
    reasonCodes: [],
  };

  if (birthConv.ok && birthConv.lunar.isLeapMonth === true) {
    const leapReasons = ['NATAL_LEAP_MONTH_DETECTED', 'LEAP_MONTH_FORTUNE_BLOCKED'];
    const d = birthConv.lunar.lunarDay;
    const isDay1To14 = d >= 1 && d <= 14;
    const isDay15 = d === 15;
    if (isDay1To14) {
      leapReasons.push('CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED');
      reasonCodes.push('CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED');
      affectedLayers.push('DAI_VAN');
      unresolved = true;
    } else if (isDay15) {
      leapReasons.push('LEAP_MONTH_DAY15_SPLIT_CONFLICT');
      reasonCodes.push('LEAP_MONTH_DAY15_SPLIT_CONFLICT');
      affectedLayers.push('NATAL', 'DAI_VAN');
      unresolved = true;
      canSelectSingleChart = false;
    } else {
      leapReasons.push('LEAP_MONTH_DAY16_PLUS_ROLLOVER_CONVENTION');
    }
    leapMonthConflict = {
      isLeapMonthBirth: true,
      natalLunarMonth: birthConv.lunar.lunarMonth,
      natalLunarDay: d,
      b3Rule: 'day15',
      classicalDay1To14Blocked: isDay1To14,
      day15ExternalSplitConflict: isDay15,
      leapMonthPeriodStatus: 'BLOCKED',
      reasonCodes: uniqueSorted(leapReasons),
    };
  }

  // 3. Hour validation: strict metadata types, HOUR_UNKNOWN, 23:00 late-Ty dual-candidate, +/-1 canh gio boundary
  const optionalMetaValid =
    hasValidOptionalBirthMeta(rawBirthObj)
    && (birthObj === rawBirthObj || hasValidOptionalBirthMeta(birthObj));
  const rawHour = birthObj.hour;
  const rawMinute = birthObj.minute !== undefined ? birthObj.minute : rawBirthObj.minute;
  const hasHourUnknownFlag = rawBirthObj.hourUnknown === true || birthObj.hourUnknown === true;
  const hasCanhGioBoundaryFlag = rawBirthObj.canhGioBoundary === true || birthObj.canhGioBoundary === true;
  const explicitBoundaryFlag =
    rawBirthObj.hourBoundaryUncertain === true
    || rawBirthObj.canhGioBoundaryUncertainty === true
    || birthObj.hourBoundaryUncertain === true
    || birthObj.canhGioBoundaryUncertainty === true;
  const hourMalformed =
    rawHour !== undefined
    && rawHour !== null
    && rawHour !== 'UNKNOWN'
    && (!Number.isSafeInteger(rawHour) || rawHour < 0 || rawHour > 23);
  const hourMissingOrUnknown =
    hasHourUnknownFlag
    || rawHour === undefined
    || rawHour === null
    || rawHour === 'UNKNOWN';

  let hourBoundary;
  const dualCandidates = [];

  if (!optionalMetaValid || hourMalformed) {
    blocked = true;
    canSelectSingleChart = false;
    reasonCodes.push('INVALID_BIRTH_INPUT');
    affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
    hourBoundary = {
      hourStatus: 'BLOCKED',
      inputHour: Number.isSafeInteger(rawHour) ? rawHour : null,
      hourBranchId: null,
      hourBranchName: null,
      dualCandidateRequired: false,
      reasonCodes: ['INVALID_BIRTH_INPUT'],
    };
  } else if (hourMissingOrUnknown) {
    unresolved = true;
    canSelectSingleChart = false;
    reasonCodes.push('HOUR_UNKNOWN');
    affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
    hourBoundary = {
      hourStatus: 'HOUR_UNKNOWN',
      inputHour: Number.isSafeInteger(rawHour) ? rawHour : null,
      hourBranchId: null,
      hourBranchName: null,
      dualCandidateRequired: false,
      reasonCodes: ['HOUR_UNKNOWN'],
    };
  } else {
    const branchId = hourBranchIndex(rawHour);
    const branchName = DIA_CHI[branchId];
    const isLateTy = rawHour === 23;
    const isInvalidCanhGioEvenHour = !isLateTy && hasCanhGioBoundaryFlag && !ODD_CANH_GIO_BOUNDARY_HOURS.has(rawHour);
    const isExactCanhGioEdge =
      !isLateTy
      && !isInvalidCanhGioEvenHour
      && (hasCanhGioBoundaryFlag
        || explicitBoundaryFlag
        || (ODD_CANH_GIO_BOUNDARY_HOURS.has(rawHour) && rawMinute === 0));

    if (isLateTy) {
      unresolved = true;
      canSelectSingleChart = false;
      reasonCodes.push('HOUR_LATE_TY_23_DAY_BOUNDARY_SPLIT');
      affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      const nextDay = isValidCivilDateObj(birthDate) ? nextCivilDate(birthDate) : null;
      dualCandidates.push(
        {
          candidateId: 'LATE_TY_KEEP_SOLAR_DATE',
          convention: 'tyHour:keepSolarDate',
          civilDate: isValidCivilDateObj(birthDate) ? { ...birthDate } : null,
          hour: 23,
          hourBranchId: 1,
          hourBranchName: DIA_CHI[1],
        },
        {
          candidateId: 'EARLY_TY_NEXT_SOLAR_DATE',
          convention: 'tyHour:advanceSolarDateAt23',
          civilDate: nextDay,
          hour: 0,
          hourBranchId: 1,
          hourBranchName: DIA_CHI[1],
        },
      );
      hourBoundary = {
        hourStatus: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY',
        inputHour: rawHour,
        hourBranchId: branchId,
        hourBranchName: branchName,
        dualCandidateRequired: true,
        reasonCodes: ['HOUR_LATE_TY_23_DAY_BOUNDARY_SPLIT'],
      };
    } else if (isInvalidCanhGioEvenHour) {
      blocked = true;
      canSelectSingleChart = false;
      reasonCodes.push('INVALID_CANH_GIO_BOUNDARY_HOUR');
      affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      hourBoundary = {
        hourStatus: 'BLOCKED',
        inputHour: rawHour,
        hourBranchId: branchId,
        hourBranchName: branchName,
        dualCandidateRequired: false,
        reasonCodes: ['INVALID_CANH_GIO_BOUNDARY_HOUR'],
      };
    } else if (isExactCanhGioEdge) {
      unresolved = true;
      canSelectSingleChart = false;
      const canhGioReason = hasCanhGioBoundaryFlag
        ? 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'
        : 'HOUR_CANH_GIO_BOUNDARY_UNCERTAIN';
      reasonCodes.push(canhGioReason);
      affectedLayers.push('NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      // At 01:00 (Suu start), the lower candidate on the same civilDate is early-Ty (hour 0), not late-Ty (hour 23).
      // At 00:00 (early-Ty with explicit boundary uncertainty), the lower canh gio (22:00 Hoi) belongs to prevCivilDate(birthDate).
      const prevHour = rawHour === 1 ? 0 : (rawHour + 22) % 24;
      const prevBranchId = hourBranchIndex(prevHour);
      const lowerCivilDate = isValidCivilDateObj(birthDate)
        ? (rawHour === 0 ? prevCivilDate(birthDate) : { ...birthDate })
        : null;
      dualCandidates.push(
        {
          candidateId: 'CANH_GIO_LOWER_CANDIDATE',
          convention: 'canhGio:minusOneBranch',
          civilDate: lowerCivilDate,
          hour: prevHour,
          hourBranchId: prevBranchId,
          hourBranchName: DIA_CHI[prevBranchId],
        },
        {
          candidateId: 'CANH_GIO_NOMINAL_CANDIDATE',
          convention: 'canhGio:nominalBranch',
          civilDate: isValidCivilDateObj(birthDate) ? { ...birthDate } : null,
          hour: rawHour,
          hourBranchId: branchId,
          hourBranchName: branchName,
        },
      );
      hourBoundary = {
        hourStatus: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY',
        inputHour: rawHour,
        hourBranchId: branchId,
        hourBranchName: branchName,
        dualCandidateRequired: true,
        reasonCodes: [canhGioReason],
      };
    } else {
      hourBoundary = {
        hourStatus: 'COMPUTED',
        inputHour: rawHour,
        hourBranchId: branchId,
        hourBranchName: branchName,
        dualCandidateRequired: false,
        reasonCodes: [],
      };
    }
  }

  // 4. Optional viewDate validation & uncertainty check
  let viewCalendar = null;
  if (rawViewDate !== undefined) {
    const viewSnap = snapshotData(rawViewDate, SMALL_SNAPSHOT_LIMITS);
    const viewObj = viewSnap.ok && isPlainRecord(viewSnap.value) ? viewSnap.value : null;
    if (!viewObj || !isValidCivilDateObj(viewObj)) {
      blocked = true;
      reasonCodes.push('INVALID_VIEW_DATE');
      affectedLayers.push('DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      viewCalendar = {
        valid: false,
        evidence: 'BLOCKED',
        certainty: null,
        reason: 'INVALID_VIEW_DATE',
        conventionReasons: [],
        tetVsLapXuanDivergenceWindow: false,
      };
    } else {
      const viewDate = { year: viewObj.year, month: viewObj.month, day: viewObj.day };
      const viewConv = convertB3(viewDate);
      const viewEv = classifyViewDate(viewDate);
      const viewYearUncertain = viewConv.ok && isB3LunarYearUncertain(viewDate);

      if (!viewConv.ok || viewEv.evidence === 'BLOCKED') {
        blocked = true;
        reasonCodes.push(
          viewEv.reason ?? (viewConv.code === 'DATE_OUT_OF_SUPPORTED_RANGE' ? OUTSIDE_RANGE_REASON : viewConv.code),
        );
        affectedLayers.push('DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      } else if (birthConv.ok && compareCivilDates(viewDate, birthDate) < 0) {
        blocked = true;
        reasonCodes.push('VIEW_DATE_BEFORE_BIRTH');
        affectedLayers.push('DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      } else if (viewYearUncertain || viewEv.evidence === 'UNRESOLVED') {
        unresolved = true;
        reasonCodes.push(YEAR_UNCERTAIN_REASON);
        affectedLayers.push('DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      } else if (viewConv.calendar.certainty === B3_CERTAINTY.BOUNDARY_UNCERTAIN) {
        unresolved = true;
        reasonCodes.push('CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN');
        if (viewConv.calendar.reason) reasonCodes.push(viewConv.calendar.reason);
        affectedLayers.push('DAI_VAN', 'LUU_NIEN', 'TIEU_VAN');
      }

      // Conservative E-4b Tet vs Lap Xuan divergence classifier matching sharedTemporalDisplay.js:308-345.
      // Never hardcodes Feb 4: Feb 3..5 is always APPROXIMATE_SOLAR_TERM_WINDOW.
      const viewE4b = viewConv.ok
        ? classifyTetVsLapXuanWindow(viewDate, viewConv.lunar.lunarYear)
        : null;
      const tetVsLapXuanDivergenceWindow = viewE4b ? viewE4b.divergesOrUncertain : false;
      const tetVsLapXuanDivergenceSide = viewE4b && viewE4b.divergesOrUncertain ? viewE4b.windowStatus : null;

      viewCalendar = {
        valid: viewConv.ok && !(birthConv.ok && compareCivilDates(viewDate, birthDate) < 0),
        civilDate: viewDate,
        evidence: viewEv.evidence,
        certainty: viewConv.ok ? viewConv.calendar.certainty : null,
        lunarYearUncertain: viewYearUncertain,
        lunarYear: viewConv.ok ? viewConv.lunar.lunarYear : null,
        lunarMonth: viewConv.ok ? viewConv.lunar.lunarMonth : null,
        lunarDay: viewConv.ok ? viewConv.lunar.lunarDay : null,
        yearStem: viewConv.ok ? viewConv.lunar.canName : null,
        yearBranch: viewConv.ok ? viewConv.lunar.chiName : null,
        reason: viewEv.reason ?? (viewConv.ok ? viewConv.calendar.reason : viewConv.code),
        conventionReasons: [...viewEv.conventionReasons],
        futureDeltaTExtrapolated: viewEv.conventionReasons.includes(FUTURE_DELTA_T_REASON),
        tetVsLapXuanDivergenceWindow,
        tetVsLapXuanDivergenceSide,
        tetVsLapXuanWindowStatus: viewE4b ? viewE4b.windowStatus : null,
        tetVsLapXuanSolarTermBound: viewE4b ? viewE4b.solarTermBound : null,
        e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
      };
    }
  }

  const birthE4b = birthConv.ok
    ? classifyTetVsLapXuanWindow(birthDate, birthConv.lunar.lunarYear)
    : null;

  const degradationState = blocked ? 'BLOCKED' : unresolved ? 'UNRESOLVED' : 'CLEAR';
  const outcome = blocked ? 'BLOCKED' : unresolved ? 'UNRESOLVED' : 'EVALUATED_INERT_WITHHELD';

  const result = {
    ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    ok: !blocked,
    outcome,
    degradationState,
    canSelectSingleChart: !blocked && canSelectSingleChart,
    reasonCodes: uniqueSorted(reasonCodes),
    affectedLayers: uniqueSorted(affectedLayers),
    supportedRangeBounds,
    lunarYearUncertainRegistryCount: lunarYearUncertainCount,
    calendarConventionsDisclosed: [B3_CONVENTION_REASON, YEAR_BOUNDARY_CONVENTION],
    birthCalendar: {
      valid: birthConv.ok,
      civilDate: isValidCivilDateObj(birthDate) ? birthDate : null,
      evidence: birthViewEvidence?.evidence ?? 'BLOCKED',
      certainty: birthConv.ok
        ? (cloneCalendarBoundaryUncertain || cloneCalendarLunarYearUncertain
          ? B3_CERTAINTY.BOUNDARY_UNCERTAIN
          : birthConv.calendar.certainty)
        : null,
      lunarYearUncertain: birthYearUncertain || cloneCalendarLunarYearUncertain,
      reason: birthConv.ok
        ? (birthConv.calendar.reason ?? (typeof cloneCalendar?.reason === 'string' ? cloneCalendar.reason : null))
        : birthConv.code,
      tetVsLapXuanDivergenceWindow: birthE4b ? birthE4b.divergesOrUncertain : false,
      tetVsLapXuanDivergenceSide: birthE4b && birthE4b.divergesOrUncertain ? birthE4b.windowStatus : null,
      tetVsLapXuanWindowStatus: birthE4b ? birthE4b.windowStatus : null,
      tetVsLapXuanSolarTermBound: birthE4b ? birthE4b.solarTermBound : null,
      e4bGateStatus: 'OPEN_TET_CONVENTION_ONLY',
    },
    viewCalendar,
    hourBoundary,
    leapMonthConflict,
    dualCandidates,
  };

  if (datedEventProblems(result).length > 0) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      degradationState: 'BLOCKED',
      canSelectSingleChart: false,
      reasonCodes: ['DATED_EVENT_CLAIM_REFUSED'],
      affectedLayers: ['NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN'],
      birthCalendar: null,
      viewCalendar: null,
      hourBoundary: null,
      leapMonthConflict: null,
      dualCandidates: [],
    });
  }

  return deepFreeze(result);
}

function normalizeSignalEntry(entry, defaultLayer, idx) {
  if (!isPlainRecord(entry)) return null;
  const polarity = typeof entry.polarity === 'string' && ALLOWED_POLARITIES.has(entry.polarity)
    ? entry.polarity
    : 'UNRESOLVED';
  const branchId = Number.isSafeInteger(entry.branchId) && entry.branchId >= 1 && entry.branchId <= 12
    ? entry.branchId
    : null;
  return {
    signalId: typeof entry.signalId === 'string' && entry.signalId.length > 0
      ? entry.signalId
      : `${defaultLayer}_${idx}`,
    layer: typeof entry.layer === 'string' && entry.layer.length > 0 ? entry.layer : defaultLayer,
    palaceFunctionId: typeof entry.palaceFunctionId === 'string' ? entry.palaceFunctionId : null,
    branchId,
    starId: typeof entry.starId === 'string' ? entry.starId : null,
    polarity,
    category: typeof entry.category === 'string' ? entry.category : 'STRUCTURAL_SIGNAL',
    schoolId: typeof entry.schoolId === 'string' ? entry.schoolId : 'UNSPECIFIED',
    sourceRef: typeof entry.sourceRef === 'string' ? entry.sourceRef : null,
    summaryCode: typeof entry.summaryCode === 'string' ? entry.summaryCode : null,
  };
}

function areSignalsOpposite(pA, pB) {
  return (pA === 'FAVOURABLE' && pB === 'UNFAVOURABLE')
    || (pA === 'UNFAVOURABLE' && pB === 'FAVOURABLE');
}

function areSignalsInTension(pA, pB) {
  return areSignalsOpposite(pA, pB)
    || (pA === 'MIXED' && (pB === 'FAVOURABLE' || pB === 'UNFAVOURABLE'))
    || (pB === 'MIXED' && (pA === 'FAVOURABLE' || pA === 'UNFAVOURABLE'));
}

function sharedTargetAxes(sigA, sigB) {
  const axes = [];
  if (sigA.palaceFunctionId && sigB.palaceFunctionId && sigA.palaceFunctionId === sigB.palaceFunctionId) {
    axes.push(`palace:${sigA.palaceFunctionId}`);
  }
  if (sigA.branchId !== null && sigB.branchId !== null && sigA.branchId === sigB.branchId) {
    axes.push(`branch:${sigA.branchId}`);
  }
  if (sigA.starId && sigB.starId && sigA.starId === sigB.starId) {
    axes.push(`star:${sigA.starId}`);
  }
  return axes;
}

/**
 * Preserves simultaneous contradictory Natal vs Đại Vận / Lưu Niên / Tiểu Vận evidence without
 * polarity netting, numeric aggregation, or arbitrary precedence (preserving the WS1 vs T1 split).
 */
export function evaluateNatalVsTemporalContradictions(rawNatalSignals, rawPeriodSignals) {
  if (arguments.length > 2) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      reasonCode: 'EXTRA_ARGUMENTS_FORBIDDEN',
      natalSignalsCount: 0,
      periodSignalsCount: 0,
      contradictions: [],
      crossPeriodContradictions: [],
      bothSidesPreserved: true,
      precedenceSplit: null,
    });
  }

  const natalScan = scanUnsafeOrSpoof(rawNatalSignals, { maxDepth: 8 });
  const periodScan = scanUnsafeOrSpoof(rawPeriodSignals, { maxDepth: 8 });
  if (!natalScan.ok || !periodScan.ok) {
    const failed = !natalScan.ok ? natalScan : periodScan;
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      reasonCode: failed.reasonCode,
      ...(failed.spoofKeys.length ? { rejectedSpoofKeys: failed.spoofKeys } : {}),
      natalSignalsCount: 0,
      periodSignalsCount: 0,
      contradictions: [],
      crossPeriodContradictions: [],
      bothSidesPreserved: true,
      precedenceSplit: null,
    });
  }

  const natalSnap = snapshotData(rawNatalSignals, SIGNAL_SNAPSHOT_LIMITS);
  const periodSnap = snapshotData(rawPeriodSignals, SIGNAL_SNAPSHOT_LIMITS);
  if (!natalSnap.ok || !Array.isArray(natalSnap.value) || !periodSnap.ok || !Array.isArray(periodSnap.value)) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      reasonCode: 'INVALID_SIGNALS_ARRAY',
      natalSignalsCount: 0,
      periodSignalsCount: 0,
      contradictions: [],
      crossPeriodContradictions: [],
      bothSidesPreserved: true,
      precedenceSplit: null,
    });
  }

  const natalList = [];
  for (let i = 0; i < natalSnap.value.length; i += 1) {
    const norm = normalizeSignalEntry(natalSnap.value[i], 'NATAL', i);
    if (!norm) {
      return deepFreeze({
        ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
        ok: false,
        outcome: 'BLOCKED',
        reasonCode: 'INVALID_NATAL_SIGNAL_ENTRY',
        natalSignalsCount: 0,
        periodSignalsCount: 0,
        contradictions: [],
        crossPeriodContradictions: [],
        bothSidesPreserved: true,
        precedenceSplit: null,
      });
    }
    natalList.push(norm);
  }

  const periodList = [];
  for (let i = 0; i < periodSnap.value.length; i += 1) {
    const norm = normalizeSignalEntry(periodSnap.value[i], 'PERIOD', i);
    if (!norm) {
      return deepFreeze({
        ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
        ok: false,
        outcome: 'BLOCKED',
        reasonCode: 'INVALID_PERIOD_SIGNAL_ENTRY',
        natalSignalsCount: 0,
        periodSignalsCount: 0,
        contradictions: [],
        crossPeriodContradictions: [],
        bothSidesPreserved: true,
        precedenceSplit: null,
      });
    }
    periodList.push(norm);
  }

  const contradictions = [];
  for (const nSig of natalList) {
    for (const pSig of periodList) {
      const axes = sharedTargetAxes(nSig, pSig);
      if (axes.length === 0) continue;
      if (!areSignalsInTension(nSig.polarity, pSig.polarity)) continue;
      const directOpposition = areSignalsOpposite(nSig.polarity, pSig.polarity);
      contradictions.push({
        contradictionId: `${nSig.signalId}__VS__${pSig.signalId}`,
        kind: directOpposition ? 'NATAL_VS_TEMPORAL_POLARITY_CONTRADICTION' : 'NATAL_VS_TEMPORAL_MIXED_TENSION',
        sharedAxes: axes,
        natalEvidence: nSig,
        periodEvidence: pSig,
        disposition: 'BOTH_PRESERVED_NO_NETTING',
        precedenceConflict: {
          status: 'UNRESOLVED_SCHOOL_PRECEDENCE_SPLIT',
          ws1Posture: 'NATAL_PRIMARY_PERIOD_MODULATES',
          t1Posture: 'PERIOD_TRANSIT_EMPHASIS_CO_EQUAL',
          winnerPrecedence: null,
        },
        netting: false,
        winner: null,
      });
    }
  }

  // Also preserve simultaneous DAI_VAN vs LUU_NIEN contradictions on shared targets.
  const crossPeriodContradictions = [];
  for (let i = 0; i < periodList.length; i += 1) {
    for (let j = i + 1; j < periodList.length; j += 1) {
      const a = periodList[i];
      const b = periodList[j];
      if (a.layer === b.layer) continue;
      const axes = sharedTargetAxes(a, b);
      if (axes.length === 0) continue;
      if (!areSignalsOpposite(a.polarity, b.polarity)) continue;
      crossPeriodContradictions.push({
        contradictionId: `${a.signalId}__VS__${b.signalId}`,
        kind: 'CROSS_PERIOD_POLARITY_CONTRADICTION',
        layers: uniqueSorted([a.layer, b.layer]),
        sharedAxes: axes,
        firstEvidence: a,
        secondEvidence: b,
        disposition: 'BOTH_PRESERVED_NO_NETTING',
        netting: false,
        winner: null,
      });
    }
  }

  const result = {
    ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    ok: true,
    outcome: 'EVALUATED_INERT_WITHHELD',
    reasonCode: null,
    natalSignalsCount: natalList.length,
    periodSignalsCount: periodList.length,
    contradictionCount: contradictions.length,
    crossPeriodContradictionCount: crossPeriodContradictions.length,
    hasContradictions: contradictions.length > 0 || crossPeriodContradictions.length > 0,
    bothSidesPreserved: true,
    precedenceSplit: {
      status: 'UNRESOLVED_SCHOOL_PRECEDENCE_SPLIT',
      ws1Reference: 'WS1_NATAL_PRIMARY_MODULATED_BY_PERIOD',
      t1Reference: 'T1_PERIOD_TRANSIT_EMPHASIS_CO_EQUAL',
      winnerPrecedence: null,
    },
    contradictions,
    crossPeriodContradictions,
  };

  if (datedEventProblems(result).length > 0) {
    return deepFreeze({
      ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
      ok: false,
      outcome: 'BLOCKED',
      reasonCode: 'DATED_EVENT_CLAIM_REFUSED',
      natalSignalsCount: 0,
      periodSignalsCount: 0,
      contradictions: [],
      crossPeriodContradictions: [],
      bothSidesPreserved: true,
      precedenceSplit: null,
    });
  }

  return deepFreeze(result);
}

function buildNatalAndPeriodStructuralSignals(chart, daiVanLayer, luuNienLayer, tieuVanLayer) {
  const natalSignals = [];
  const periodSignals = [];
  const palaceByBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));

  const activeTargetBranches = new Set();
  for (const b of [
    daiVanLayer?.dv1Candidate?.branchId,
    daiVanLayer?.dv4Candidate?.branchId,
    luuNienLayer?.luuThaiTuePointer?.branchId,
    tieuVanLayer?.tv3Candidate?.branchId,
  ]) {
    if (Number.isSafeInteger(b) && b >= 1 && b <= 12) activeTargetBranches.add(b);
  }

  for (const branchId of [...activeTargetBranches].sort((a, b) => a - b)) {
    const palace = palaceByBranch.get(branchId);
    if (!palace) continue;
    for (const s of palace.stars) {
      if (!s || typeof s.starId !== 'string') continue;
      if (NATAL_FAVOURABLE_STAR_IDS.has(s.starId)) {
        natalSignals.push({
          signalId: `NATAL:${palace.functionId}:${s.starId}`,
          layer: 'NATAL',
          palaceFunctionId: palace.functionId,
          branchId,
          starId: s.starId,
          polarity: 'FAVOURABLE',
          category: 'NATAL_STAR_OCCUPANCY',
          schoolId: 'NAM_PHAI_QUANSHU',
          summaryCode: 'NATAL_BENEFIC_OR_LOC_OCCUPANCY',
        });
      } else if (NATAL_UNFAVOURABLE_STAR_IDS.has(s.starId)) {
        natalSignals.push({
          signalId: `NATAL:${palace.functionId}:${s.starId}`,
          layer: 'NATAL',
          palaceFunctionId: palace.functionId,
          branchId,
          starId: s.starId,
          polarity: 'UNFAVOURABLE',
          category: 'NATAL_STAR_OCCUPANCY',
          schoolId: 'NAM_PHAI_QUANSHU',
          summaryCode: 'NATAL_MALEFIC_OR_KY_OCCUPANCY',
        });
      }
    }
  }

  // Period signals from DV-4 decade mutagens (explicitly UNADOPTED candidate)
  const dv4Mutagens = daiVanLayer?.dv4Candidate?.mutagens ?? [];
  for (const m of dv4Mutagens) {
    const palace = chart.palaces.find((p) => p.id === m.palaceId) ?? null;
    if (!palace) continue;
    const isKy = m.mutagenId === 'hoa_ky';
    periodSignals.push({
      signalId: `DAI_VAN_TU_HOA:${palace.functionId}:${m.mutagenId}`,
      layer: 'DAI_VAN',
      palaceFunctionId: palace.functionId,
      branchId: palace.branchId,
      starId: m.sourceStarId ?? null,
      polarity: isKy ? 'UNFAVOURABLE' : 'FAVOURABLE',
      category: 'UNADOPTED_DECADE_MUTAGEN_CANDIDATE',
      schoolId: 'MODERN_IZTRO_CANDIDATE',
      summaryCode: isKy ? 'DAI_VAN_HOA_KY_ARRIVAL' : 'DAI_VAN_BENEFIC_HOA_ARRIVAL',
    });
  }

  // Period signals from T1 annual stars (explicitly UNADOPTED/BLOCKED candidates)
  const t1Annual = luuNienLayer?.annualStarCandidates ?? {};
  const annualPolarityMap = [
    ['luuLocTon', 'FAVOURABLE', 'LUU_LOC_TON_ARRIVAL'],
    ['luuKinhDuong', 'UNFAVOURABLE', 'LUU_KINH_DUONG_ARRIVAL'],
    ['luuDaLa', 'UNFAVOURABLE', 'LUU_DA_LA_ARRIVAL'],
    ['luuTangMon', 'UNFAVOURABLE', 'LUU_TANG_MON_ARRIVAL'],
    ['luuBachHo', 'UNFAVOURABLE', 'LUU_BACH_HO_ARRIVAL'],
  ];
  for (const [starKey, polarity, summaryCode] of annualPolarityMap) {
    const bId = t1Annual[starKey];
    if (!Number.isSafeInteger(bId) || bId < 1 || bId > 12) continue;
    const palace = palaceByBranch.get(bId);
    if (!palace) continue;
    periodSignals.push({
      signalId: `LUU_NIEN:${palace.functionId}:${starKey}`,
      layer: 'LUU_NIEN',
      palaceFunctionId: palace.functionId,
      branchId: bId,
      starId: starKey,
      polarity,
      category: 'UNADOPTED_ANNUAL_STAR_CANDIDATE',
      schoolId: 'T1_ANNUAL_CANDIDATE',
      summaryCode,
    });
  }

  return { natalSignals, periodSignals };
}

function buildClosedOverlay(outcome, reasonCode, extra = {}) {
  return deepFreeze({
    ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    ok: outcome !== 'BLOCKED',
    outcome,
    reasonCode,
    errorCode: outcome === 'BLOCKED' ? reasonCode : null,
    presentation: TEMPORAL_PRESENTATION,
    scope004D7Ln1Authority: extra.scope004D7Ln1Authority ?? inspectScope004D7Ln1Authority(null),
    uncertaintyDegradation: extra.uncertaintyDegradation ?? null,
    layers: null,
    schoolIsolation: null,
    contradictions: null,
    wpqContractSummary: null,
    ...extra,
  });
}

function validateOverlayOptions(rawOptions) {
  if (rawOptions === undefined) {
    return { ok: true, authority: null, nominalAge: undefined };
  }
  const scan = scanUnsafeOrSpoof(rawOptions, { maxDepth: 6, allowAuthorityKey: true });
  if (!scan.ok) {
    return { ok: false, reasonCode: scan.reasonCode, spoofKeys: scan.spoofKeys };
  }
  if (!isPlainRecord(rawOptions)) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  const keys = Object.keys(rawOptions);
  for (const k of keys) {
    if (!ALLOWED_OVERLAY_OPTION_KEYS.has(k)) {
      return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY_REJECTED' };
    }
  }
  const authority = Object.hasOwn(rawOptions, 'authority') ? rawOptions.authority : null;
  if (authority !== null && authority !== undefined && types.isProxy(authority)) {
    return { ok: false, reasonCode: 'PROXY_INPUT_REJECTED' };
  }
  const nominalAge = Object.hasOwn(rawOptions, 'nominalAge') ? rawOptions.nominalAge : undefined;
  if (nominalAge !== undefined && (!Number.isSafeInteger(nominalAge) || nominalAge < 1 || nominalAge > 125)) {
    return { ok: false, reasonCode: 'INVALID_NOMINAL_AGE' };
  }
  return { ok: true, authority, nominalAge };
}

/**
 * Multi-Plate Temporal Overlay Evaluator (Phase F1 & F2).
 * Maintains 4 strictly separated layers (`NATAL`, `DAI_VAN`, `LUU_NIEN`, `TIEU_VAN`),
 * live Scope-004 `MDC-D7/1#D7-LN1` awareness, explicit school isolation, Natal vs Temporal
 * contradiction preservation without netting, and calendar/hour uncertainty degradation.
 */
export function evaluateMultiPlateTemporalOverlay(rawChartOrBirth, rawViewDate, rawOptions = undefined) {
  if (arguments.length > 3) {
    return buildClosedOverlay('BLOCKED', 'EXTRA_ARGUMENTS_FORBIDDEN');
  }

  const optRes = validateOverlayOptions(rawOptions);
  if (!optRes.ok) {
    return buildClosedOverlay('BLOCKED', optRes.reasonCode, {
      ...(optRes.spoofKeys?.length ? { rejectedSpoofKeys: optRes.spoofKeys } : {}),
    });
  }

  const scope004Auth = inspectScope004D7Ln1Authority(optRes.authority);

  const chartScan = scanUnsafeOrSpoof(rawChartOrBirth, { maxDepth: 12 });
  if (!chartScan.ok) {
    return buildClosedOverlay('BLOCKED', chartScan.reasonCode, {
      scope004D7Ln1Authority: scope004Auth,
      ...(chartScan.spoofKeys.length ? { rejectedSpoofKeys: chartScan.spoofKeys } : {}),
    });
  }
  const viewScan = scanUnsafeOrSpoof(rawViewDate, { maxDepth: 6 });
  if (!viewScan.ok) {
    return buildClosedOverlay('BLOCKED', viewScan.reasonCode, {
      scope004D7Ln1Authority: scope004Auth,
      ...(viewScan.spoofKeys.length ? { rejectedSpoofKeys: viewScan.spoofKeys } : {}),
    });
  }
  if (rawViewDate === undefined || rawViewDate === null || !isPlainRecord(rawViewDate)) {
    return buildClosedOverlay('BLOCKED', 'INVALID_VIEW_DATE', {
      scope004D7Ln1Authority: scope004Auth,
    });
  }

  // Step 1: Run calendar & hour uncertainty degradation gate first.
  const uncertainty = evaluateHourAndCalendarUncertaintyDegradation(rawChartOrBirth, rawViewDate);
  if (uncertainty.degradationState === 'BLOCKED') {
    return buildClosedOverlay('BLOCKED', uncertainty.reasonCodes[0] ?? 'UNCERTAINTY_GATE_BLOCKED', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }

  // Hard fail-closed on lunar-year uncertainty, month-level BOUNDARY_UNCERTAIN, HOUR_UNKNOWN,
  // or dual-candidate hour boundaries (23:00 late-Ty / +/-1 canh gio) so downstream layers never silently pick one chart.
  const hardUncertaintyReasons = uncertainty.reasonCodes.filter(
    (code) =>
      code === YEAR_UNCERTAIN_REASON
      || code === 'CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN'
      || code === 'LEAP_MONTH_DAY15_SPLIT_CONFLICT'
      || code === 'HOUR_UNKNOWN'
      || code === 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'
      || code === 'HOUR_CANH_GIO_BOUNDARY_UNCERTAIN'
      || code === 'HOUR_LATE_TY_23_DAY_BOUNDARY_SPLIT',
  );
  if (hardUncertaintyReasons.length > 0) {
    return buildClosedOverlay('UNRESOLVED', hardUncertaintyReasons[0], {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
      singleChartSelectionForbidden: !uncertainty.canSelectSingleChart,
    });
  }

  const birthSnap = snapshotData(rawChartOrBirth, CHART_SNAPSHOT_LIMITS);
  const birthObj = birthSnap.ok ? extractBirthInputShape(birthSnap.value) : null;
  if (
    !birthObj
    || ![birthObj.year, birthObj.month, birthObj.day, birthObj.hour, birthObj.gender].every(Number.isSafeInteger)
    || (birthObj.gender !== 1 && birthObj.gender !== -1)
  ) {
    return buildClosedOverlay('BLOCKED', 'INVALID_BIRTH_INPUT', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }

  const birthInput = {
    year: birthObj.year,
    month: birthObj.month,
    day: birthObj.day,
    hour: birthObj.hour,
    gender: birthObj.gender,
  };
  if (!uncertainty.viewCalendar || !uncertainty.viewCalendar.valid || !uncertainty.viewCalendar.civilDate) {
    return buildClosedOverlay('BLOCKED', 'INVALID_VIEW_DATE', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }
  const viewDate = uncertainty.viewCalendar.civilDate;

  let cast;
  try {
    cast = castLocalChart(birthInput);
  } catch {
    return buildClosedOverlay('BLOCKED', 'NATAL_CHART_CAST_FAILED', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }
  const chart = cast?.normalizedChart;
  if (!chart?.ok || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
    return buildClosedOverlay('BLOCKED', 'INVALID_NATAL_CHART', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }
  const digest = chartDigest(chart);

  // Step 2: Single call-scoped TemporalEvalContext across temporalAndThreePlate / multiPlate / WPQ.
  const evalCtx = createTemporalEvalContext({
    input: birthInput,
    chart,
    digest,
    viewDate,
    safeAuthority: optRes.authority,
  });
  const ctxRecord = getContextNatalRecord(birthInput, evalCtx);
  if (!ctxRecord?.ok) {
    return buildClosedOverlay('BLOCKED', 'TEMPORAL_CONTEXT_INIT_FAILED', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }

  // Step 3: Core B3 temporal evaluation with live caller authority (if provided).
  const evalNatal = prepareTemporalEvaluationNatal({
    input: birthInput,
    chartDigest: digest,
    profile: LOCAL_PROFILE,
  });
  if (!evalNatal.valid) {
    return buildClosedOverlay('BLOCKED', evalNatal.reasonCodes[0] ?? 'NATAL_EVAL_PREPARATION_FAILED', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }

  const nominalAgeOverride = optRes.nominalAge;
  const evalReq = {
    schemaVersion: 'b3.temporal-evaluation-request/1',
    view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
    ...(nominalAgeOverride !== undefined ? { nominalAge: nominalAgeOverride } : {}),
  };
  const b3Eval = buildTemporalEvaluation(evalNatal.handle, evalReq, { authority: optRes.authority });
  if (datedEventProblems(b3Eval).length > 0) {
    return buildClosedOverlay('BLOCKED', 'DATED_EVENT_CLAIM_REFUSED', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }

  const tieuVanRes = evaluateTieuVanAndLuuTinhOverlayWithContext(
    birthInput,
    viewDate,
    optRes.authority ? { authority: optRes.authority } : undefined,
    evalCtx,
  );
  if (!tieuVanRes.ok || tieuVanRes.status !== 'EVALUATED_INERT_WITHHELD') {
    return buildClosedOverlay(
      tieuVanRes.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED',
      tieuVanRes.reasonCode ?? 'TIEU_VAN_OVERLAY_UNAVAILABLE',
      {
        scope004D7Ln1Authority: scope004Auth,
        uncertaintyDegradation: uncertainty,
      },
    );
  }

  const effectiveNominalAge = nominalAgeOverride ?? tieuVanRes.nominalAge;
  const isNominalAgeInDaiVanSpan =
    Number.isSafeInteger(effectiveNominalAge)
    && effectiveNominalAge >= chart.cuc.number
    && effectiveNominalAge <= chart.cuc.number + 119;

  const daiVanRes = evaluateDaiVanAndTrangSinhProfileWithContext(
    birthInput,
    Number.isSafeInteger(effectiveNominalAge) && effectiveNominalAge >= 1 && effectiveNominalAge <= 120
      ? { nominalAge: effectiveNominalAge }
      : undefined,
    evalCtx,
  );

  // Explicit pre-Cuc / post-12th-decade bounds (always preserved accurately without silent clamping)
  let daiVanBoundsStatus = 'IN_RANGE';
  if (effectiveNominalAge < chart.cuc.number) {
    daiVanBoundsStatus = 'BEFORE_FIRST_PERIOD_PRE_CUC';
  } else if (effectiveNominalAge > chart.cuc.number + 119) {
    daiVanBoundsStatus = 'AFTER_LAST_PERIOD_POST_12TH_DECADE';
  }

  // Support valid 12th-decade ages 121..cucNumber+119 via periods[11] so IN_RANGE never yields NOT_PLACED.
  let reqCmp = null;
  if (daiVanRes.ok) {
    if (daiVanRes.requestedAgeComparison) {
      reqCmp = daiVanRes.requestedAgeComparison;
    } else if (daiVanBoundsStatus === 'IN_RANGE' && Array.isArray(daiVanRes.periods)) {
      reqCmp =
        daiVanRes.periods.find(
          (p) => effectiveNominalAge >= p.startAge && effectiveNominalAge <= p.endAge,
        ) ?? null;
    }
  }
  const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  const thanPalace = chart.palaces.find((p) => p.isThan === true);
  const b3LttLayer = b3Eval.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
  const b3DaiVanLayer = b3Eval.layers.find((l) => l.layerId === 'DAI_VAN');
  const b3TieuVanLayer = b3Eval.layers.find((l) => l.layerId === 'TIEU_VAN');
  const b3LuuNienLayer = b3Eval.layers.find((l) => l.layerId === 'LUU_NIEN');

  const anSaoMonth =
    chart.lunar.isLeapMonth && chart.lunar.lunarDay >= 15
      ? (chart.lunar.lunarMonth % 12) + 1
      : chart.lunar.lunarMonth;
  const dauQuanBoundary = computeNatalVsAnnualDauQuanBoundary({
    birthYearBranch: chart.lunar.chiIndex,
    viewingYearBranch: DIA_CHI.indexOf(tieuVanRes.viewingChiName),
    anSaoMonth,
    birthHour: hourBranchIndex(birthInput.hour),
  });

  // Step 4: Construct the 4 strictly separated layers.
  const natalLayer = {
    layerId: 'NATAL',
    mutableByPeriod: false,
    periodRelabelOfNatalUnits: 'FORBIDDEN',
    chartDigest: digest,
    birthStemIndex: chart.lunar.canIndex,
    birthStemName: THIEN_CAN[chart.lunar.canIndex],
    birthBranchId: chart.lunar.chiIndex,
    birthBranchName: DIA_CHI[chart.lunar.chiIndex],
    menhBranchId: menhPalace.branchId,
    menhBranchName: DIA_CHI[menhPalace.branchId],
    thanBranchId: thanPalace.branchId,
    thanBranchName: DIA_CHI[thanPalace.branchId],
    cucNumber: chart.cuc.number,
    cucName: chart.cuc.name,
    isLeapMonthBirth: Boolean(chart.lunar.isLeapMonth),
    palaceCount: chart.palaces.length,
  };

  const daiVanLayer = {
    layerId: 'DAI_VAN',
    resolution: 'UNRESOLVED',
    adoption: 'NOT_ADOPTED',
    daiVanPosture: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.daiVanPosture,
    nominalAge: effectiveNominalAge,
    cucStartAge: chart.cuc.number,
    maxTwelfthDecadeAge: chart.cuc.number + 119,
    boundsStatus: daiVanBoundsStatus,
    b3LayerResolution: b3DaiVanLayer?.resolution ?? 'UNRESOLVED',
    dv1Candidate: {
      profileId: 'quanshu-classical-major-v1',
      status: reqCmp?.dv1Status ?? (daiVanBoundsStatus !== 'IN_RANGE' ? daiVanBoundsStatus : 'NOT_PLACED'),
      reason: reqCmp?.dv1Reason ?? (daiVanBoundsStatus !== 'IN_RANGE' ? daiVanBoundsStatus : null),
      branchId: reqCmp?.dv1BranchId ?? null,
      branchName: reqCmp?.dv1BranchName ?? null,
      natalFunctionId: reqCmp?.dv1NatalFunctionId ?? null,
      decadeStem: null,
      schoolMixing: 'none_no_modern_fallback',
    },
    dv4Candidate: {
      profileId: 'iztro-pinned-menh-cuc-decadal',
      status: reqCmp?.dv4Status ?? (daiVanBoundsStatus !== 'IN_RANGE' ? daiVanBoundsStatus : 'NOT_PLACED'),
      reason: reqCmp?.dv4Reason ?? (daiVanBoundsStatus !== 'IN_RANGE' ? daiVanBoundsStatus : null),
      branchId: reqCmp?.dv4BranchId ?? null,
      branchName: reqCmp?.dv4BranchName ?? null,
      natalFunctionId: reqCmp?.dv4NatalFunctionId ?? null,
      decadeStem: reqCmp?.dv4DecadeStem ?? null,
      mutagens: reqCmp?.dv4Mutagens ?? [],
      tuHoaAdoption: 'NOT_ADOPTED',
    },
    dv1VsDv4AgreeOnBranch:
      Boolean(reqCmp?.dv1BranchId && reqCmp?.dv4BranchId) && reqCmp.dv1BranchId === reqCmp.dv4BranchId,
    expertVerified: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.expertVerified,
    pendingHumanChecks: [...D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.pendingHumanChecks],
  };

  const luuNienLayer = {
    layerId: 'LUU_NIEN',
    genericLuuNienPalace: {
      resolution: b3LuuNienLayer?.resolution ?? 'UNRESOLVED',
      status: 'BLOCKED',
      reasonCodes: ['LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN', 'LUU_NIEN_MENH_ROTATION_NOT_APPLIED'],
    },
    luuThaiTuePointer: {
      conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
      profileId: 'quanshu-ming-qing-year-branch-palace-v1',
      calculationAdoption: scope004Auth.luuThaiTuePointerAdoption,
      b3LayerResolution: b3LttLayer?.resolution ?? 'UNRESOLVED',
      viewingLunarYear: tieuVanRes.viewingLunarYear,
      viewingStemName: tieuVanRes.viewingCanName,
      viewingBranchId: tieuVanRes.ln1BranchId,
      viewingBranchName: tieuVanRes.ln1BranchName,
      branchId: tieuVanRes.ln1BranchId,
      natalFunctionId: tieuVanRes.ln1NatalFunctionId,
      flowYearMenhRotation: 'not_applied',
      p7T01EmphasisFires: tieuVanRes.p7T01EmphasisFires,
      p7T01ContractStatus: D7_WAVE2_BOUNDARY_LOCKS.p7T01Scope.status,
      interpretationAllowed: false,
    },
    ln2Conflation: { status: 'BLOCKED', reasonCode: 'LUU_NIEN_MENH_ROTATION_NOT_APPLIED' },
    ln3Ln4FunctionalRotation: { status: 'BLOCKED', reasonCode: 'LN3_LN4_ROTATION_NOT_ADOPTED' },
    annualTuHoa: { status: 'BLOCKED', reasonCode: 'TU_HOA_KEYED_TO_BIRTH_YEAR_STEM' },
    annualStarCandidates: tieuVanRes.t1AnnualLuuBranchIds,
    luuXuongKhucStatus: tieuVanRes.luuXuongKhucStatus,
    dauQuanBoundary: {
      ...dauQuanBoundary,
      boundaryLockId: D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId,
      adoptedByD7Ln1: false,
      threeProfileBranches: tieuVanRes.dauQuanBranchIds,
    },
    nguyetHan: { status: 'BLOCKED', active: false, reasonCodes: ['E-A9-04', 'U-06'] },
  };

  const tieuVanLayer = {
    layerId: 'TIEU_VAN',
    resolution: 'UNRESOLVED',
    adoption: 'NOT_ADOPTED',
    b3LayerResolution: b3TieuVanLayer?.resolution ?? 'UNRESOLVED',
    tv3Candidate: {
      profileId: 'iztro-pinned-age1-sex-triad',
      branchId: tieuVanRes.tv3BranchId,
      branchName: tieuVanRes.tv3BranchName,
      natalFunctionId: tieuVanRes.tv3NatalFunctionId,
      adoption: 'NOT_ADOPTED',
    },
    classicalTieuVan: { status: 'BLOCKED', reasonCode: 'TIEU_VAN_CLASSICAL_BLOCKED' },
    khamThienPosture: 'EXCLUDED_BY_SCHOOL_DOCTRINE',
  };

  // Step 5: Explicit school isolation (NAM_PHAI_QUANSHU vs TRUNG_CHAU vs BAC_PHAI).
  const trungChauRes =
    isNominalAgeInDaiVanSpan && nominalAgeOverride === undefined
      ? evaluateTrungChauThreePlateOverlayWithContext(birthInput, viewDate, undefined, evalCtx)
      : null;
  const multiPlateRes =
    isNominalAgeInDaiVanSpan && nominalAgeOverride === undefined
      ? evaluateMultiPlatePhiTinhInteractionsWithContext(
          chart,
          { viewDate, nominalAge: effectiveNominalAge },
          {},
          evalCtx,
        )
      : null;
  const wpqDauQuanRes = evaluateDauQuanAndLeapBoundaryContract(birthInput, viewDate, {}, evalCtx);
  const wpqAllRes =
    isNominalAgeInDaiVanSpan && nominalAgeOverride === undefined
      ? evaluateAllWpqTemporalPredicates(birthInput, viewDate, {}, evalCtx)
      : null;
  const authorityGuardRes = validateTemporalPhiTinhAuthorityWithContext(
    { input: birthInput, viewDate },
    evalCtx,
  );

  const schoolIsolation = {
    periodRelabelOfNatalUnits: 'FORBIDDEN',
    winner: null,
    winnerProfileId: null,
    NAM_PHAI_QUANSHU: {
      schoolId: 'NAM_PHAI_QUANSHU',
      nonNatalTuHoaCount: 0,
      nonNatalTuHoaPolicy: 'ZERO_NON_NATAL_TU_HOA',
      daiVanDecadeStem: null,
      luuThaiTueRotation: 'NONE_FIXED_PHYSICAL_BRANCH',
      d3NonNatalReasonCode: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.nonNatalReasonCode,
    },
    TRUNG_CHAU: {
      schoolId: 'TRUNG_CHAU',
      overlayEvaluated: Boolean(trungChauRes?.ok && trungChauRes.status === 'EVALUATED_INERT_WITHHELD'),
      overlayStatus: trungChauRes?.status ?? (isNominalAgeInDaiVanSpan ? 'SKIPPED_EXPLICIT_AGE_OVERRIDE' : daiVanBoundsStatus),
      adoption: 'NOT_ADOPTED_INERT',
      d5BorrowingHeld: true,
      threePlateAnchors: trungChauRes?.inertThreePlateOverlay
        ? {
            thienBanBranchId: trungChauRes.inertThreePlateOverlay.thienBan?.branchId ?? null,
            diaBanBranchId: trungChauRes.inertThreePlateOverlay.diaBan?.branchId ?? null,
            nhanBanBranchId: trungChauRes.inertThreePlateOverlay.nhanBan?.branchId ?? null,
          }
        : null,
    },
    BAC_PHAI: {
      schoolId: 'BAC_PHAI',
      multiPlateEvaluated: Boolean(multiPlateRes?.ok && multiPlateRes.status === 'EVALUATED_INERT_WITHHELD'),
      multiPlateStatus: multiPlateRes?.status ?? (isNominalAgeInDaiVanSpan ? 'SKIPPED_EXPLICIT_AGE_OVERRIDE' : daiVanBoundsStatus),
      adoption: 'NOT_ADOPTED_INERT',
      schoolsCompared: [...MULTI_PLATE_SCHOOL_IDS],
      songKyOverlapCount: multiPlateRes?.ok ? multiPlateRes.songKyOverlaps.length : 0,
      songLocOverlapCount: multiPlateRes?.ok ? multiPlateRes.songLocOverlaps.length : 0,
      tuHoaTriggerChainCount: multiPlateRes?.ok ? multiPlateRes.tuHoaTriggerChains.length : 0,
      d3NonNatalRefused: true,
    },
  };

  // Step 6: Natal vs Temporal contradiction analysis (zero netting).
  const { natalSignals, periodSignals } = buildNatalAndPeriodStructuralSignals(
    chart,
    daiVanLayer,
    luuNienLayer,
    tieuVanLayer,
  );
  const contradictions = evaluateNatalVsTemporalContradictions(natalSignals, periodSignals);

  const payload = {
    ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    ok: true,
    outcome: uncertainty.degradationState === 'UNRESOLVED' ? 'UNRESOLVED' : 'EVALUATED_INERT_WITHHELD',
    reasonCode: uncertainty.degradationState === 'UNRESOLVED' ? uncertainty.reasonCodes[0] ?? null : null,
    view: {
      civilDate: viewDate,
      viewingLunarYear: tieuVanRes.viewingLunarYear,
      yearStem: tieuVanRes.viewingCanName,
      yearBranch: tieuVanRes.viewingChiName,
      nominalAge: effectiveNominalAge,
    },
    conventions: TEMPORAL_CONVENTIONS.map((c) => ({
      id: c.id,
      adoption: d7ConventionAdoption(c.id, c.adoption, optRes.authority),
    })),
    presentation: TEMPORAL_PRESENTATION,
    b3EvaluationId: b3Eval.evaluationId,
    scope004D7Ln1Authority: scope004Auth,
    uncertaintyDegradation: uncertainty,
    layers: {
      NATAL: natalLayer,
      DAI_VAN: daiVanLayer,
      LUU_NIEN: luuNienLayer,
      TIEU_VAN: tieuVanLayer,
    },
    schoolIsolation,
    contradictions,
    wpqContractSummary: {
      registeredContractCount: WPQ_PREDICATE_CONTRACT_REGISTRY.length,
      dauQuanBoundaryEvaluated: Boolean(wpqDauQuanRes?.ok),
      allWpqEvaluated: Boolean(wpqAllRes?.ok),
      authorityGuardOk: Boolean(authorityGuardRes?.ok),
    },
  };

  if (datedEventProblems(payload).length > 0) {
    return buildClosedOverlay('BLOCKED', 'DATED_EVENT_CLAIM_REFUSED', {
      scope004D7Ln1Authority: scope004Auth,
      uncertaintyDegradation: uncertainty,
    });
  }

  return deepFreeze(payload);
}
