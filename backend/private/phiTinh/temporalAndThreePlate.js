// Private Layer-3 Temporal Overlay & Trung Châu Three-Plate (Thiên/Địa/Nhân Bàn) Research Engine.
// Pure structural geometry, period-pointer comparisons, annual candidate overlays, and D-3/D-5/D-7 fail-closed guards.
// Lives under backend/private/phiTinh/: never wired to public routes, never emits prose, scores, or dated life events.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { types } from 'node:util';

import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { THIEN_CAN, DIA_CHI, CUC_SO_MAP } from '../../src/engine/constants.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import {
  CLASSICAL_MAJOR_PROFILE,
  classicalMajorCapability,
  classicalMajorPeriod,
} from '../../src/time/classicalMajor.js';
import {
  MODERN_MAJOR_PROFILE,
  MODERN_MAJOR_MUTAGEN_PROFILE,
  modernMajorCapability,
  modernMajorPeriod,
  modernMajorStem,
} from '../../src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE, modernMinorCapability } from '../../src/time/modernMinor.js';
import { luuThaiTuePosition } from '../../src/time/temporalStructure.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { createD3Hook } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONVENTION_DECISIONS,
  D7_WAVE2_BOUNDARY_LOCKS,
  d7ConventionAdoption,
} from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { castLocalChart, chartDigestLocal as chartDigest, LOCAL_PROFILE } from './chartDigestLocal.js';
import { prepareTemporalNatal, buildProposedAnnualMa } from '../../src/knowledge/semantics/interpretationV3/temporalContext.js';
import {
  TEMPORAL_CONVENTIONS,
  prepareTemporalEvaluationNatal,
  buildTemporalEvaluation,
  datedEventProblems,
} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
  }
  return value;
}

export const TEMPORAL_THREE_PLATE_SCHEMA = 'b3.private.temporal-and-three-plate/1';
export const TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE = 'TRUNG_CHAU_THREE_PLATE_INERT_RESEARCH';
export const TRUNG_CHAU_MATRIX_SCHEMA = 'b3.classical-source-research.trung-chau-star-systems-matrix/1';
export const TRUNG_CHAU_MATRIX_SHA256 = '76acded343633fa094edac9deed24a14e88c7a8f8508c3811f4ca04f3bdad53f';

const MATRIX_FILE_URL = new URL(
  '../../../docs/engineering/classical-source-research/trung-chau-star-systems-v1/star-systems-and-vcd-matrix.json',
  import.meta.url,
);

export const GOVERNANCE_LOCKS = deepFreeze({
  publication: 'WITHHELD',
  interpretationAllowed: false,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  editorialRelease: 'WITHHELD',
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  expertVerified: false,
  runtimeActivated: false,
  proseAllowed: false,
});

export const PRESENTATION_LOCK = deepFreeze({
  claimKind: 'PERIOD_POSITION_NOT_EVENT',
  datedEvents: 'FORBIDDEN',
  noticeCode: 'POSITIONS_ARE_NOT_LIFE_EVENTS',
  geometryRule: 'GEOMETRY_ONLY_NOT_OCCUPANCY',
  polarityNetting: 'NOT_PERFORMED',
});

export const D5_BORROWING_HOLD = deepFreeze({
  d5RuntimeStatus: 'UNRESOLVED_D5_WITHHELD',
  borrowingStatus: 'HELD_D5',
  geometryGrantsBorrowing: false,
});

export const NON_NATAL_D3_REFUSED_LAYERS = Object.freeze(['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA']);
export const LOC_TON_BY_STEM = Object.freeze([3, 4, 6, 7, 6, 7, 9, 10, 12, 1]);
export const SAT_STAR_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
export const TRANG_SINH_CUC_START = deepFreeze({ 2: 9, 3: 12, 4: 6, 5: 9, 6: 3 });
export const TRANG_SINH_LABELS = Object.freeze([
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
]);

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SPOOF_FLAG_KEYS = new Set([
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'editorialApproved',
  'editorialRelease',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'interpretationAllowed',
  'promotedToCatalog',
  'proseAllowed',
  'publication',
  'released',
  'rights',
  'runtimeActivated',
  'sourceAuthentication',
  'temporalActivation',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
]);

export const FORBIDDEN_EVALUATIVE_KEY_TOKENS = Object.freeze([
  'advice',
  'confidence',
  'fortune',
  'meaning',
  'netpolarity',
  'pct',
  'percent',
  'percentage',
  'percentages',
  'point',
  'points',
  'prob',
  'probability',
  'prose',
  'rank',
  'ranking',
  'ranks',
  'rate',
  'rates',
  'rating',
  'ratings',
  'ratio',
  'ratios',
  'score',
  'scores',
  'strength',
  'weight',
  'weighting',
  'weights',
]);
const FORBIDDEN_EVAL_TOKEN_SET = new Set(FORBIDDEN_EVALUATIVE_KEY_TOKENS);

// Pure 1..12 modular wrap and opposite-palace helper.
export function fix12(x) {
  if (!Number.isSafeInteger(x)) throw new RangeError('fix12 requires a safe integer');
  return ((((x - 1) % 12) + 12) % 12) + 1;
}

export function opposite17(branchId) {
  if (!Number.isSafeInteger(branchId) || branchId < 1 || branchId > 12) {
    throw new RangeError('opposite17 requires branchId in 1..12');
  }
  return fix12(branchId + 6);
}

// Secondary-plate Cục number from (palaceStemIndex 0..9, palaceBranchId 1..12), matching engine Nạp Âm Cục formula.
export function computeCucNumber(canMenh, menhBranchId) {
  if (!Number.isSafeInteger(canMenh) || canMenh < 0 || canMenh > 9) return null;
  if (!Number.isSafeInteger(menhBranchId) || menhBranchId < 1 || menhBranchId > 12) return null;
  let hanhVal = Math.floor(canMenh / 2) + 1 + Math.floor(((menhBranchId - 1) % 6) / 2) + 1;
  if (hanhVal > 5) hanhVal -= 5;
  return { 1: 3, 2: 4, 3: 2, 4: 6, 5: 5 }[hanhVal] ?? null;
}

export function branchPairLabel(branchId) {
  if (!Number.isSafeInteger(branchId) || branchId < 1 || branchId > 12) return null;
  return {
    1: 'Tý/Ngọ',
    7: 'Tý/Ngọ',
    2: 'Sửu/Mùi',
    8: 'Sửu/Mùi',
    3: 'Dần/Thân',
    9: 'Dần/Thân',
    4: 'Mão/Dậu',
    10: 'Mão/Dậu',
    5: 'Thìn/Tuất',
    11: 'Thìn/Tuất',
    6: 'Tỵ/Hợi',
    12: 'Tỵ/Hợi',
  }[branchId];
}

let cachedDefaultSixtySystems = null;

function isValidSixtySystemsList(systems) {
  if (!Array.isArray(systems) || systems.length !== 60) return false;
  const seenIds = new Set();
  for (const item of systems) {
    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item) ||
      typeof item.systemId !== 'string' ||
      item.systemId.length === 0 ||
      seenIds.has(item.systemId) ||
      typeof item.branchPairVn !== 'string' ||
      !Array.isArray(item.hostStarIds) ||
      !item.hostStarIds.every((s) => typeof s === 'string' && s.length > 0)
    ) {
      return false;
    }
    seenIds.add(item.systemId);
  }
  return true;
}

/**
 * Read-only loader for the pinned Trung Châu 60 Star-System topology matrix.
 * Rejects any arguments so no caller can inject an unreviewed file path.
 */
export function loadDefaultSixtyStarSystems(...args) {
  if (args.length > 0) {
    throw new Error('MATRIX_LOADER_ARGUMENTS_FORBIDDEN');
  }
  if (cachedDefaultSixtySystems) return cachedDefaultSixtySystems;
  const rawText = readFileSync(MATRIX_FILE_URL, 'utf8').replaceAll('\r\n', '\n');
  const digest = createHash('sha256').update(rawText, 'utf8').digest('hex');
  if (digest !== TRUNG_CHAU_MATRIX_SHA256) {
    throw new Error('TRUNG_CHAU_MATRIX_SHA256_MISMATCH');
  }
  const parsed = JSON.parse(rawText);
  const systems = parsed?.sixtyStarSystemsDerivation?.sixtyStarSystems;
  if (parsed?.schema !== TRUNG_CHAU_MATRIX_SCHEMA || !isValidSixtySystemsList(systems)) {
    throw new Error('TRUNG_CHAU_MATRIX_SCHEMA_INVALID');
  }
  cachedDefaultSixtySystems = deepFreeze(
    systems.map((s) => ({
      systemIndex: s.systemIndex,
      systemId: s.systemId,
      orbitId: s.orbitId,
      branchPairVn: s.branchPairVn,
      hostKind: s.hostKind,
      hostStarIds: [...s.hostStarIds],
      oppositeStarIds: Array.isArray(s.oppositeStarIds) ? [...s.oppositeStarIds] : [],
      oppositeIsVcd: Boolean(s.oppositeIsVcd),
    })),
  );
  return cachedDefaultSixtySystems;
}

/**
 * Pure 60-Star-System lookup at a physical palace branch (1..12) on a normalized B3 chart.
 * When the target branch is Vô Chính Diệu (0 major stars), records opposite-axis borrowing geometry
 * (借星安宮) without granting D-5 runtime interpretation authority.
 */
export function lookupSixtyStarSystem(rawChart, branchId, rawSixtySystems = undefined) {
  if (!Number.isSafeInteger(branchId) || branchId < 1 || branchId > 12) return null;
  const snap = snapshotData(rawChart, { nodes: 16384, depth: 16, keys: 256, string: 1024 });
  if (!snap.ok) return null;
  const chart = snap.value;
  if (!chart || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) return null;
  if (
    chart.lunarYearUncertain === true ||
    chart.calendarBoundaryUncertain === true ||
    chart.lunar?.yearBoundaryUncertain === true ||
    chart.lunar?.lunarYearUncertain === true ||
    (chart.calendar !== undefined && chart.calendar !== null && !isPlainRecord(chart.calendar)) ||
    (chart.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED') ||
    (isPlainRecord(chart.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
  ) {
    return null;
  }
  if (chart.input !== undefined && chart.input !== null && !isPlainRecord(chart.input)) {
    return null;
  }
  if (isPlainRecord(chart.input)) {
    const { day, month, year } = chart.input;
    const hasDateInput =
      (day !== undefined && day !== null) ||
      (month !== undefined && month !== null) ||
      (year !== undefined && year !== null);
    if (hasDateInput) {
      if (![day, month, year].every(Number.isSafeInteger) || isB3LunarYearUncertain({ day, month, year })) {
        return null;
      }
      const b3 = convertB3({ day, month, year });
      if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
        return null;
      }
    }
  }

  let sixtySystems;
  if (rawSixtySystems === undefined) {
    sixtySystems = loadDefaultSixtyStarSystems();
  } else {
    const sysSnap = snapshotData(rawSixtySystems, { nodes: 8192, depth: 8, keys: 128, string: 512 });
    if (!sysSnap.ok || !isValidSixtySystemsList(sysSnap.value)) return null;
    sixtySystems = sysSnap.value;
  }

  const pal = chart.palaces.find((p) => p?.branchId === branchId);
  const oppBranchId = opposite17(branchId);
  const opp = chart.palaces.find((p) => p?.branchId === oppBranchId);
  if (!pal || !opp || !Array.isArray(pal.stars) || !Array.isArray(opp.stars)) return null;

  const majors = pal.stars
    .filter((s) => s?.category === 'chinh_tinh' && typeof s.starId === 'string')
    .map((s) => s.starId)
    .sort();
  const oppMajors = opp.stars
    .filter((s) => s?.category === 'chinh_tinh' && typeof s.starId === 'string')
    .map((s) => s.starId)
    .sort();

  if (majors.length === 0) {
    const bp = branchPairLabel(oppBranchId);
    const sys = sixtySystems.find(
      (s) => s.branchPairVn === bp && JSON.stringify([...s.hostStarIds].sort()) === JSON.stringify(oppMajors),
    );
    if (!sys) return null;
    return deepFreeze({
      isVcd: true,
      hostStarIds: [],
      borrowedStarIds: oppMajors,
      borrowedFromBranchId: oppBranchId,
      borrowedSystemId: sys.systemId,
    });
  }

  const bp = branchPairLabel(branchId);
  const sys = sixtySystems.find(
    (s) => s.branchPairVn === bp && JSON.stringify([...s.hostStarIds].sort()) === JSON.stringify(majors),
  );
  if (!sys) return null;
  return deepFreeze({
    isVcd: false,
    hostStarIds: majors,
    oppositeStarIds: oppMajors,
    systemId: sys.systemId,
  });
}

function exactKeys(obj, expected) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const keys = Object.keys(obj).sort();
  const target = [...expected].sort();
  return keys.length === target.length && keys.every((k, i) => k === target[i]);
}

function closedFailure(status, reasonCode, extra = {}) {
  return deepFreeze({
    ok: false,
    schemaVersion: TEMPORAL_THREE_PLATE_SCHEMA,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    ...extra,
  });
}

function validateNatalInput(rawInput) {
  const snap = snapshotData(rawInput, { nodes: 32, depth: 3, keys: 10, string: 64 });
  if (!snap.ok || !exactKeys(snap.value, ['day', 'month', 'year', 'hour', 'gender'])) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
  const { day, month, year, hour, gender } = snap.value;
  if (
    ![day, month, year, hour, gender].every(Number.isSafeInteger) ||
    ![1, -1].includes(gender) ||
    hour < 0 ||
    hour > 23
  ) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
  const natalConv = convertB3({ day, month, year });
  if (!natalConv.ok) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
  try {
    const cast = castLocalChart(snap.value);
    const chart = cast?.normalizedChart;
    if (!chart?.ok || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const digest = chartDigest(chart);
    if (isB3LunarYearUncertain({ day, month, year })) {
      return {
        ok: false,
        status: 'UNRESOLVED',
        reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        input: snap.value,
        chartDigest: digest,
        natalCalendarCertainty: natalConv.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
      };
    }
    if (natalConv.calendar?.certainty !== 'COMPUTED') {
      return {
        ok: false,
        status: 'UNRESOLVED',
        reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        input: snap.value,
        chartDigest: digest,
        natalCalendarCertainty: natalConv.calendar?.certainty ?? 'NOT_COMPUTED',
      };
    }
    return { ok: true, input: snap.value, chart, digest };
  } catch {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
}

function validateViewingDate(rawViewDate) {
  if (typeof rawViewDate === 'number') {
    return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
  }
  const snap = snapshotData(rawViewDate, { nodes: 16, depth: 2, keys: 8, string: 64 });
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
  }
  if (
    Object.hasOwn(snap.value, 'year') &&
    !Object.hasOwn(snap.value, 'day') &&
    !Object.hasOwn(snap.value, 'month')
  ) {
    return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
  }
  if (!exactKeys(snap.value, ['day', 'month', 'year'])) {
    return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
  }
  const conv = convertB3(snap.value);
  if (!conv.ok) {
    return {
      ok: false,
      reasonCode: conv.code === 'DATE_OUT_OF_SUPPORTED_RANGE' ? 'VIEW_DATE_OUT_OF_RANGE' : 'INVALID_VIEW_DATE',
    };
  }
  const yearUncertain = isB3LunarYearUncertain(snap.value);
  return {
    ok: true,
    date: snap.value,
    conversion: conv,
    yearUncertain,
    monthUncertain: !yearUncertain && conv.calendar?.certainty !== 'COMPUTED',
  };
}

function classifyRawAuthority(hasKey, rawAuthority) {
  if (!hasKey || rawAuthority === undefined) {
    return { safeAuthority: undefined, authorityClassification: hasKey ? 'UNDEFINED' : 'OMITTED' };
  }
  if (rawAuthority === null) {
    return { safeAuthority: null, authorityClassification: 'NULL' };
  }
  if (types.isProxy(rawAuthority)) {
    return { safeAuthority: null, authorityClassification: 'PROXY_REJECTED' };
  }
  if (typeof rawAuthority !== 'object' || Array.isArray(rawAuthority)) {
    return { safeAuthority: null, authorityClassification: 'NON_OBJECT_REJECTED' };
  }
  return { safeAuthority: rawAuthority, authorityClassification: 'OBJECT_INSPECTED_BY_WEAKMAP_ONLY' };
}

/**
 * Descriptor-safe option reader that preserves WeakMap reference identity on `authority`
 * without invoking any caller Proxy trap, getter, or prototype chain lookup.
 */
function extractSafeOptions(rawOptions, allowedKeys, { allowSpoofInspection = false } = {}) {
  if (rawOptions === undefined) {
    return {
      ok: true,
      options: {},
      safeAuthority: undefined,
      authorityClassification: 'OMITTED',
      spoofFlagsRejected: [],
    };
  }
  if (!isPlainRecord(rawOptions)) {
    return { ok: false, reasonCode: allowSpoofInspection ? 'INVALID_AUTHORITY_OPTIONS' : 'INVALID_OPTIONS' };
  }
  const ownKeys = Reflect.ownKeys(rawOptions);
  const allowedSet = new Set(allowedKeys);
  const plainCloneSource = {};
  const spoofFlags = new Set();
  let hasAuthorityKey = false;
  let rawAuthority = undefined;

  for (const key of ownKeys) {
    if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
      return { ok: false, reasonCode: allowSpoofInspection ? 'INVALID_AUTHORITY_OPTIONS' : 'INVALID_OPTIONS' };
    }
    const desc = Object.getOwnPropertyDescriptor(rawOptions, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      return { ok: false, reasonCode: allowSpoofInspection ? 'INVALID_AUTHORITY_OPTIONS' : 'INVALID_OPTIONS' };
    }
    if (key === 'authority' && allowedSet.has('authority')) {
      hasAuthorityKey = true;
      rawAuthority = desc.value;
      continue;
    }
    if (key === 'activateTemporal') {
      if (typeof desc.value !== 'boolean') {
        return { ok: false, reasonCode: allowSpoofInspection ? 'INVALID_AUTHORITY_OPTIONS' : 'INVALID_OPTIONS' };
      }
      if (desc.value === true) {
        if (!allowSpoofInspection) {
          return { ok: false, reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY' };
        }
        spoofFlags.add(key);
        continue;
      }
      plainCloneSource[key] = false;
      continue;
    }
    if (SPOOF_FLAG_KEYS.has(key)) {
      if (!allowSpoofInspection) {
        return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN' };
      }
      if (types.isProxy(desc.value) || (desc.value !== null && typeof desc.value === 'object')) {
        return { ok: false, reasonCode: 'INVALID_AUTHORITY_OPTIONS' };
      }
      spoofFlags.add(key);
      continue;
    }
    if (!allowedSet.has(key)) {
      if (allowSpoofInspection && typeof desc.value === 'boolean') {
        spoofFlags.add(key);
        continue;
      }
      return { ok: false, reasonCode: allowSpoofInspection ? 'INVALID_AUTHORITY_OPTIONS' : 'INVALID_OPTIONS' };
    }
    plainCloneSource[key] = desc.value;
  }

  const snap = snapshotData(plainCloneSource, { nodes: 12288, depth: 10, keys: 128, string: 512 });
  if (!snap.ok) {
    return { ok: false, reasonCode: allowSpoofInspection ? 'INVALID_AUTHORITY_OPTIONS' : 'INVALID_OPTIONS' };
  }
  const { safeAuthority, authorityClassification } = classifyRawAuthority(hasAuthorityKey, rawAuthority);
  return {
    ok: true,
    options: snap.value,
    safeAuthority,
    authorityClassification,
    spoofFlagsRejected: [...spoofFlags].sort(),
  };
}

/**
 * Computes the 5-row start-age divergence matrix across Cục numbers [2, 3, 4, 5, 6]:
 * - `beforeFirstPeriodAges`: ages 1..(cucNumber - 1) where B3 DV-1 and DV-4 return `before_first_period`
 * - `divergingVsStartAge0`: ages in 1..10 where B3 `startAge = cucNumber` differs from `startAge = 0` (`Math.floor(age / 10)`)
 * - `divergingVsStartAge1`: ages in 1..10 where B3 `startAge = cucNumber` differs from `startAge = 1` (`Math.floor((age - 1) / 10)`)
 */
export function computeStartAgeDivergenceMatrix() {
  const rows = [];
  for (const cucNumber of [2, 3, 4, 5, 6]) {
    const beforeFirstPeriodAges = [];
    const divergingVsStartAge0 = [];
    const divergingVsStartAge1 = [];
    for (let age = 1; age <= 10; age += 1) {
      const classical = classicalMajorPeriod({
        menhBranchId: 1,
        cucNumber,
        birthYearStem: 'Giáp',
        gender: 1,
        nominalAge: age,
        natalLunar: { lunarMonth: 1, lunarDay: 1, isLeapMonth: false },
      });
      const modern = modernMajorPeriod({
        menhBranchId: 1,
        cucNumber,
        birthYearBranch: 'Tí',
        gender: 1,
        nominalAge: age,
      });
      const b3Idx = classical.status === 'SUPPORTED_WITH_CONVENTION' ? classical.periodIndex : -1;
      const modIdx = modern?.reason === null ? modern.decadeIndex : -1;
      if (b3Idx !== modIdx) {
        throw new Error('START_AGE_PARITY_INVARIANT_BROKEN');
      }
      if (age < cucNumber) {
        beforeFirstPeriodAges.push(age);
      }
      if (b3Idx !== Math.floor(age / 10)) {
        divergingVsStartAge0.push(age);
      }
      if (b3Idx !== Math.floor((age - 1) / 10)) {
        divergingVsStartAge1.push(age);
      }
    }
    rows.push({
      cucNumber,
      firstDecadeRange: [cucNumber, cucNumber + 9],
      beforeFirstPeriodAges,
      divergingVsStartAge0,
      divergingVsStartAge1,
    });
  }
  return deepFreeze(rows);
}

const QUARANTINED_OUTPUT_PATTERNS = Object.freeze([
  new RegExp(['Nghê', 'Hải', 'Hạ'].join('\\s+'), 'i'),
  new RegExp(['Ren', 'huai', '123'].join(''), 'i'),
  new RegExp(['lib', 'nihai'].join('\\/'), 'i'),
  new RegExp(['docs', 'tianji-ziwei'].join('\\/'), 'i'),
  new RegExp(['lib', 'classics', 'data'].join('\\/'), 'i'),
  new RegExp(['ni', 'quote'].join('_'), 'i'),
  new RegExp(['ni', 'Haixia'].join(''), 'i'),
  new RegExp(['978988', '8317127'].join('')),
  new RegExp(['MODERN_HEURISTIC', 'DO_NOT_ADOPT'].join('_')),
]);

/**
 * Structural audit helper ensuring a result tree contains zero dated-event claims,
 * zero quarantined source strings (including inside arrays), and zero forbidden evaluative key tokens
 * (excluding `proseAllowed: false`).
 */
export function auditTemporalThreePlateOutput(value) {
  const snap = snapshotData(value, { nodes: 32768, depth: 20, keys: 512, string: 8192 });
  if (!snap.ok) {
    return deepFreeze({ ok: false, problems: [`UNSAFE_OR_MALFORMED_OUTPUT:${snap.reasonCode}`] });
  }
  const safeVal = snap.value;
  const problems = [];
  const dated = datedEventProblems(safeVal);
  for (const p of dated) problems.push(`DATED_EVENT:${p}`);

  const walk = (node, path) => {
    if (typeof node === 'string') {
      if (QUARANTINED_OUTPUT_PATTERNS.some((rx) => rx.test(node))) {
        problems.push(`QUARANTINED_CONTENT:${path}`);
      }
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, `${path}[${idx}]`));
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (k !== 'proseAllowed') {
        const tokens = k
          .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter(Boolean);
        for (const tok of tokens) {
          if (FORBIDDEN_EVAL_TOKEN_SET.has(tok)) {
            problems.push(`FORBIDDEN_KEY:${path}.${k}`);
          }
        }
      } else if (v !== false) {
        problems.push(`PROSE_ALLOWED_NOT_FALSE:${path}.${k}`);
      }
      walk(v, `${path}.${k}`);
    }
  };
  walk(safeVal, '$');
  return deepFreeze({ ok: problems.length === 0, problems });
}

const TEMPORAL_EVAL_CONTEXTS = new WeakMap();

let cachedStaticD3LayerChecks = null;
function getStaticD3LayerChecks() {
  if (cachedStaticD3LayerChecks) return cachedStaticD3LayerChecks;
  const carrierProbeLeaf = { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' };
  const markerProbeLeaf = { op: 'star_present', target: 'menh', starId: 'hoa_ky' };
  const probeEnv = { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) };
  cachedStaticD3LayerChecks = deepFreeze(
    NON_NATAL_D3_REFUSED_LAYERS.map((layer) => {
      const allProfilesRefused = TU_HOA_PROFILE_IDS.every((profileId) => {
        const hook = createD3Hook(profileId, { layer });
        const rCarrier = hook(carrierProbeLeaf, 'condition', '$', probeEnv);
        const rMarker = hook(markerProbeLeaf, 'condition', '$', probeEnv);
        return (
          rCarrier?.status === 'UNRESOLVED' &&
          rCarrier.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE') &&
          rMarker?.status === 'UNRESOLVED' &&
          rMarker.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE')
        );
      });
      return {
        layer,
        allProfilesRefused,
        reasonCode: allProfilesRefused ? 'TU_HOA_DECADAL_OUT_OF_SCOPE' : 'UNEXPECTED_NON_NATAL_D3_STATE',
      };
    }),
  );
  return cachedStaticD3LayerChecks;
}

/**
 * Creates a strictly call-scoped, unforgeable (WeakMap-backed) context handle for sharing
 * already-validated natal cast, viewDate conversion, and default `buildTemporalEvaluation`
 * across temporal sub-evaluators within a single pipeline call. Never cached across calls.
 */
function formatNatalKey({ day, month, year, hour, gender }) {
  return `${year}-${month}-${day}-${hour}-${gender}`;
}

function formatViewKey({ day, month, year }) {
  return `${year}-${month}-${day}`;
}

function canSeedChart(input, chart, digest) {
  if (!isPlainRecord(chart) || types.isProxy(chart)) return null;
  if (typeof digest !== 'string' || !/^[a-f0-9]{64}$/.test(digest)) return null;
  if (isB3LunarYearUncertain({ day: input.day, month: input.month, year: input.year })) return null;
  const chartSnap = snapshotData(chart, { nodes: 32768, depth: 24, keys: 1024, string: 16384 });
  if (!chartSnap.ok || !isPlainRecord(chartSnap.value)) return null;
  const safeChart = chartSnap.value;
  if (safeChart.ok !== true || !Array.isArray(safeChart.palaces) || safeChart.palaces.length !== 12) {
    return null;
  }
  if (safeChart.lunarYearUncertain === true || safeChart.calendarBoundaryUncertain === true) return null;
  if (safeChart.calendar?.certainty !== 'COMPUTED') return null;
  if (safeChart.input !== undefined) {
    if (
      !isPlainRecord(safeChart.input) ||
      safeChart.input.day !== input.day ||
      safeChart.input.month !== input.month ||
      safeChart.input.year !== input.year ||
      safeChart.input.hour !== input.hour ||
      safeChart.input.gender !== input.gender
    ) {
      return null;
    }
  }
  if (chartDigest(safeChart) !== digest) return null;
  let canonical;
  try {
    canonical = castLocalChart(input)?.normalizedChart;
  } catch {
    return null;
  }
  if (!canonical?.ok || chartDigest(canonical) !== digest) return null;
  return deepFreeze(safeChart);
}

function readContextSeedInit(rawInit) {
  if (rawInit === undefined) {
    return { ok: true, fields: {} };
  }
  if (!isPlainRecord(rawInit) || types.isProxy(rawInit)) {
    return { ok: false, fields: {} };
  }
  const allowedKeys = new Set(['input', 'chart', 'digest', 'viewDate', 'safeAuthority']);
  const keys = Reflect.ownKeys(rawInit);
  if (keys.length > 16) {
    return { ok: false, fields: {} };
  }
  const fields = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || !allowedKeys.has(k)) {
      return { ok: false, fields: {} };
    }
    const desc = Object.getOwnPropertyDescriptor(rawInit, k);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      return { ok: false, fields: {} };
    }
    fields[k] = desc.value;
  }
  return { ok: true, fields };
}

export function createTemporalEvalContext(rawInit = undefined) {
  const handle = Object.freeze({ kind: 'b3-private-temporal-eval-context/1' });
  const parsedInit = readContextSeedInit(rawInit);
  const { input, chart, digest, viewDate, safeAuthority } = parsedInit.fields;
  const snapInput = parsedInit.ok && input !== undefined ? natalInputKey(input) : null;
  const seededChart = snapInput ? canSeedChart(snapInput.value, chart, digest) : null;
  const seededNatal = snapInput && seededChart ? snapInput : null;
  const seededView = parsedInit.ok && viewDate !== undefined ? viewDateInputKey(viewDate) : null;
  const state = {
    natalRes: seededNatal ? { ok: true, input: seededNatal.value, chart: seededChart, digest } : null,
    natalKey: seededNatal ? seededNatal.key : null,
    viewDateKey: seededView ? seededView.key : null,
    viewRes: null,
    evalNatal: null,
    evalNatalDigest: null,
    tempNatal: null,
    tempNatalDigest: null,
    safeAuthority: parsedInit.ok ? safeAuthority : undefined,
    defaultEv: null,
    defaultEvHandle: null,
    defaultEvViewKey: null,
    defaultEvChecked: false,
    ln1Dated: null,
    ln1DatedChart: null,
    ln1DatedViewKey: null,
  };
  TEMPORAL_EVAL_CONTEXTS.set(handle, state);
  return handle;
}

export function getContextNatalRecord(rawInput, ctxHandle) {
  const ctxState = getCtxState(ctxHandle);
  if (!ctxState || rawInput === undefined || rawInput === null) return null;
  const parsed = natalInputKey(rawInput);
  if (!parsed) return null;
  if (ctxState.natalRes?.ok && parsed.key === ctxState.natalKey) {
    return {
      ok: true,
      input: ctxState.natalRes.input,
      chart: ctxState.natalRes.chart,
      digest: ctxState.natalRes.digest,
    };
  }
  const resolved = resolveCtxNatal(rawInput, ctxState);
  if (!resolved.ok) return null;
  return {
    ok: true,
    input: resolved.input,
    chart: resolved.chart,
    digest: resolved.digest,
  };
}

function getCtxState(ctxHandle) {
  return ctxHandle && typeof ctxHandle === 'object' ? TEMPORAL_EVAL_CONTEXTS.get(ctxHandle) ?? null : null;
}

function clearCtxViewDependents(ctxState) {
  ctxState.defaultEv = null;
  ctxState.defaultEvHandle = null;
  ctxState.defaultEvViewKey = null;
  ctxState.defaultEvChecked = false;
  ctxState.ln1Dated = null;
  ctxState.ln1DatedChart = null;
  ctxState.ln1DatedViewKey = null;
}

function clearCtxNatalDependents(ctxState) {
  ctxState.evalNatal = null;
  ctxState.evalNatalDigest = null;
  ctxState.tempNatal = null;
  ctxState.tempNatalDigest = null;
  clearCtxViewDependents(ctxState);
}

function natalInputKey(rawInput) {
  const snap = snapshotData(rawInput, { nodes: 32, depth: 3, keys: 10, string: 64 });
  if (!snap.ok || !exactKeys(snap.value, ['day', 'month', 'year', 'hour', 'gender'])) return null;
  const { day, month, year, hour, gender } = snap.value;
  if (![day, month, year, hour, gender].every(Number.isSafeInteger)) return null;
  return { key: formatNatalKey(snap.value), value: snap.value };
}

function viewDateInputKey(rawViewDate) {
  const snap = snapshotData(rawViewDate, { nodes: 16, depth: 2, keys: 8, string: 64 });
  if (!snap.ok || !isPlainRecord(snap.value) || !exactKeys(snap.value, ['day', 'month', 'year'])) return null;
  const { day, month, year } = snap.value;
  if (![day, month, year].every(Number.isSafeInteger)) return null;
  return { key: formatViewKey(snap.value), value: snap.value };
}

function resolveCtxNatal(rawInput, ctxState) {
  const parsed = ctxState ? natalInputKey(rawInput) : null;
  if (ctxState?.natalRes?.ok && parsed && parsed.key === ctxState.natalKey) {
    return ctxState.natalRes;
  }
  const res = validateNatalInput(rawInput);
  if (ctxState && res.ok) {
    const nextKey = formatNatalKey(res.input);
    if (nextKey !== ctxState.natalKey) {
      clearCtxNatalDependents(ctxState);
    }
    ctxState.natalKey = nextKey;
    ctxState.natalRes = res;
  }
  return res;
}

function resolveCtxView(rawViewDate, ctxState) {
  const parsed = ctxState ? viewDateInputKey(rawViewDate) : null;
  if (ctxState?.viewRes?.ok && parsed && parsed.key === ctxState.viewDateKey) {
    return ctxState.viewRes;
  }
  const res = validateViewingDate(rawViewDate);
  if (ctxState && res.ok) {
    const nextKey = formatViewKey(res.date);
    if (nextKey !== ctxState.viewDateKey) {
      clearCtxViewDependents(ctxState);
    }
    ctxState.viewDateKey = nextKey;
    ctxState.viewRes = res;
  }
  return res;
}

function resolveCtxEvalNatal(committed, ctxState) {
  if (ctxState?.evalNatal && ctxState.evalNatalDigest === committed.chartDigest) {
    return ctxState.evalNatal;
  }
  const res = prepareTemporalEvaluationNatal(committed);
  if (ctxState && res.valid) {
    ctxState.evalNatal = res;
    ctxState.evalNatalDigest = committed.chartDigest;
  }
  return res;
}

function resolveCtxTempNatal(committed, ctxState) {
  if (ctxState?.tempNatal && ctxState.tempNatalDigest === committed.chartDigest) {
    return ctxState.tempNatal;
  }
  const res = prepareTemporalNatal(committed);
  if (ctxState && res.valid) {
    ctxState.tempNatal = res;
    ctxState.tempNatalDigest = committed.chartDigest;
  }
  return res;
}

function resolveCtxDefaultEv(evalNatalHandle, viewDate, safeAuthority, ctxState) {
  const viewKey = formatViewKey(viewDate);
  const sameAuth = ctxState && ctxState.safeAuthority === safeAuthority;
  const sameView =
    ctxState &&
    ctxState.defaultEvHandle === evalNatalHandle &&
    viewKey === ctxState.defaultEvViewKey &&
    viewKey === ctxState.viewDateKey;
  if (sameAuth && sameView && ctxState.defaultEv) {
    return { ev: ctxState.defaultEv, datedProblemsOk: ctxState.defaultEvChecked };
  }
  const evReq = {
    schemaVersion: 'b3.temporal-evaluation-request/1',
    view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
  };
  const evOpts = safeAuthority !== undefined ? { authority: safeAuthority } : {};
  const ev = buildTemporalEvaluation(evalNatalHandle, evReq, evOpts);
  const datedProblemsOk = datedEventProblems(ev).length === 0;
  if (sameAuth && ctxState && viewKey === ctxState.viewDateKey) {
    ctxState.defaultEv = ev;
    ctxState.defaultEvHandle = evalNatalHandle;
    ctxState.defaultEvViewKey = viewKey;
    ctxState.defaultEvChecked = datedProblemsOk;
  }
  return { ev, datedProblemsOk };
}

function resolveCtxLn1Dated(chart, viewDate, ctxState) {
  const viewKey = formatViewKey(viewDate);
  const sameView =
    ctxState &&
    ctxState.ln1DatedChart === chart &&
    viewKey === ctxState.ln1DatedViewKey &&
    viewKey === ctxState.viewDateKey;
  if (sameView && ctxState.ln1Dated) return ctxState.ln1Dated;
  const res = luuThaiTuePosition(chart, {
    view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year' },
  });
  if (ctxState && viewKey === ctxState.viewDateKey) {
    ctxState.ln1Dated = res;
    ctxState.ln1DatedChart = chart;
    ctxState.ln1DatedViewKey = viewKey;
  }
  return res;
}

/**
 * Returns the already-computed default `buildTemporalEvaluation` result from a call-scoped context
 * (or computes and caches it inside that single call-scoped context).
 */
export function getContextTemporalEvaluation(ctxHandle, viewDate, safeAuthority = undefined) {
  const ctxState = getCtxState(ctxHandle);
  if (!ctxState || !ctxState.natalRes) return null;
  const viewRes = resolveCtxView(viewDate, ctxState);
  if (!viewRes.ok) return null;
  const committed = {
    input: ctxState.natalRes.input,
    chartDigest: ctxState.natalRes.digest,
    profile: LOCAL_PROFILE,
  };
  const evalNatal = resolveCtxEvalNatal(committed, ctxState);
  if (!evalNatal.valid) return null;
  return resolveCtxDefaultEv(evalNatal.handle, viewRes.date, safeAuthority, ctxState);
}

/**
 * 1. `evaluateDaiVanAndTrangSinhProfile`:
 * Compares DV-1 (`classicalMajorCapability`: adjacent palace `k+1`, no decade stem, leap-month days 1..14 `BLOCKED`)
 * vs DV-4 (`modernMajorCapability`: Mệnh `k`, Ngũ Hổ Độn decade stem + 4 mutagens, leap-month day 15 split),
 * start-age divergence (`startAge = cucNumber`), and Tràng Sinh direction (`tuviRules` vs `v1_f0078 L c6` Male-CW/Female-CCW).
 */
export function evaluateDaiVanAndTrangSinhProfile(rawInput, rawOptions = undefined) {
  return evaluateDaiVanAndTrangSinhProfileWithContext(rawInput, rawOptions, undefined);
}

export function evaluateDaiVanAndTrangSinhProfileWithContext(rawInput, rawOptions = undefined, ctxHandle = undefined) {
  const optsRes = extractSafeOptions(rawOptions, ['nominalAge', 'activateTemporal']);
  if (!optsRes.ok) {
    return closedFailure('BLOCKED', optsRes.reasonCode);
  }
  const { nominalAge } = optsRes.options;
  if (nominalAge !== undefined && (!Number.isSafeInteger(nominalAge) || nominalAge < 1 || nominalAge > 120)) {
    return closedFailure('BLOCKED', 'INVALID_NOMINAL_AGE');
  }

  const ctxState = getCtxState(ctxHandle);
  const natalRes = resolveCtxNatal(rawInput, ctxState);
  if (!natalRes.ok) {
    return closedFailure(natalRes.status ?? 'BLOCKED', natalRes.reasonCode, {
      ...(natalRes.chartDigest
        ? {
            chartDigest: natalRes.chartDigest,
            natalCalendarCertainty: natalRes.natalCalendarCertainty ?? 'BOUNDARY_UNCERTAIN',
          }
        : {}),
    });
  }
  const { input, chart, digest } = natalRes;
  const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  if (!menhPalace || !Number.isSafeInteger(menhPalace.branchId)) {
    return closedFailure('BLOCKED', 'INVALID_CHART_LAYOUT');
  }

  const menhBranchId = menhPalace.branchId;
  const menhBranchName = DIA_CHI[menhBranchId];
  const cucNumber = chart.cuc.number;
  const cucName = chart.cuc.name;
  const isYangStem = [0, 2, 4, 6, 8].includes(chart.lunar.canIndex);
  const polarityCategory = `${isYangStem ? 'YANG' : 'YIN'}_${input.gender === 1 ? 'MALE' : 'FEMALE'}`;
  const direction = (isYangStem && input.gender === 1) || (!isYangStem && input.gender === -1) ? 1 : -1;

  const evaluateAtAge = (age) => {
    const dv1Cap = classicalMajorCapability(chart, {
      majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: age },
      gender: input.gender,
    });
    const dv4Plain = modernMajorCapability(chart, {
      majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: age },
      gender: input.gender,
    });
    const dv4Mut = modernMajorCapability(chart, {
      majorPeriod: { profile: MODERN_MAJOR_MUTAGEN_PROFILE, nominalAge: age },
      gender: input.gender,
    });
    const dv1Placed = dv1Cap.status === 'SUPPORTED_WITH_CONVENTION' && typeof dv1Cap.branch === 'string';
    const dv1BranchId = dv1Placed ? DIA_CHI.indexOf(dv1Cap.branch) : null;
    const dv4Placed = dv4Plain.status === 'branch_placed' && typeof dv4Plain.branch === 'string';
    const dv4BranchId = dv4Placed ? DIA_CHI.indexOf(dv4Plain.branch) : null;
    const dv4DecadeStem =
      dv4Placed && dv4BranchId >= 1
        ? modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: dv4BranchId })
        : null;
    return {
      nominalAge: age,
      dv1Status: dv1Cap.status,
      dv1Reason: dv1Cap.reason ?? null,
      dv1SchoolMixing: dv1Cap.schoolMixing ?? 'none_no_modern_fallback',
      dv1BranchId,
      dv1BranchName: dv1Placed ? dv1Cap.branch : null,
      dv1NatalFunctionId: dv1Placed ? dv1Cap.functionId : null,
      dv1DecadeStem: null,
      dv4Status: dv4Plain.status,
      dv4Reason: dv4Plain.reason ?? null,
      dv4BranchId,
      dv4BranchName: dv4Placed ? dv4Plain.branch : null,
      dv4NatalFunctionId: dv4Placed ? dv4Plain.functionId : null,
      dv4DecadeStem,
      dv4Mutagens: Array.isArray(dv4Mut.mutagens) ? dv4Mut.mutagens.map((m) => ({ ...m })) : [],
    };
  };

  const periods = [];
  for (let k = 0; k < 12; k += 1) {
    const startAge = cucNumber + k * 10;
    const endAge = startAge + 9;
    const cmp = evaluateAtAge(startAge);
    periods.push({
      periodIndex: k,
      startAge,
      endAge,
      ...cmp,
    });
  }

  const p0 = periods[0];
  const p4 = periods[4];
  const k0Comparison = {
    startAge: p0.startAge,
    endAge: p0.endAge,
    dv1Status: p0.dv1Status,
    dv1BranchId: p0.dv1BranchId,
    dv1BranchName: p0.dv1BranchName,
    dv1NatalFunctionId: p0.dv1NatalFunctionId,
    dv1DecadeStem: null,
    dv4Status: p0.dv4Status,
    dv4BranchId: p0.dv4BranchId,
    dv4BranchName: p0.dv4BranchName,
    dv4NatalFunctionId: p0.dv4NatalFunctionId,
    dv4DecadeStem: p0.dv4DecadeStem,
  };
  const k4Comparison = {
    startAge: p4.startAge,
    endAge: p4.endAge,
    dv1Status: p4.dv1Status,
    dv1BranchName: p4.dv1BranchName,
    dv4BranchName: p4.dv4BranchName,
    dv4DecadeStem: p4.dv4DecadeStem,
  };

  // Tràng Sinh 12-palace comparison: engine (Yang-Male & Yin-Female CW) vs v1_f0078 L c6 (Male CW, Female CCW).
  const engineCw = direction === 1;
  const col6Cw = input.gender === 1;
  const startB = TRANG_SINH_CUC_START[cucNumber];
  const engineMap = {};
  const col6Map = {};
  for (let i = 0; i < 12; i += 1) {
    engineMap[fix12(engineCw ? startB + i : startB - i)] = TRANG_SINH_LABELS[i];
    col6Map[fix12(col6Cw ? startB + i : startB - i)] = TRANG_SINH_LABELS[i];
  }
  const coincidingBranchIds = [];
  for (let b = 1; b <= 12; b += 1) {
    if (engineMap[b] === col6Map[b]) coincidingBranchIds.push(b);
  }
  const trangSinhMatchCountOutOf12 = coincidingBranchIds.length;
  const trangSinhContradictsCol6 = trangSinhMatchCountOutOf12 < 12;

  const startAgeDivergenceMatrix = computeStartAgeDivergenceMatrix();
  const startAgeDivergence = startAgeDivergenceMatrix.find((r) => r.cucNumber === cucNumber) ?? null;

  return deepFreeze({
    ok: true,
    schemaVersion: TEMPORAL_THREE_PLATE_SCHEMA,
    status: 'EVALUATED_INERT_WITHHELD',
    ...GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    polarityCategory,
    direction,
    input,
    chartDigest: digest,
    lunar: {
      lunarDay: chart.lunar.lunarDay,
      lunarMonth: chart.lunar.lunarMonth,
      lunarYear: chart.lunar.lunarYear,
      canName: chart.lunar.canName,
      chiName: chart.lunar.chiName,
      isLeapMonth: Boolean(chart.lunar.isLeapMonth),
    },
    menhBranchId,
    menhBranchName,
    cucNumber,
    cucName,
    k0Comparison,
    k4Comparison,
    periods,
    requestedAgeComparison: nominalAge !== undefined ? evaluateAtAge(nominalAge) : null,
    startAgeDivergence,
    startAgeDivergenceMatrix,
    trangSinhMatchCountOutOf12,
    trangSinhContradictsCol6,
    trangSinhDetail: {
      cucStartBranchId: startB,
      cucStartBranchName: DIA_CHI[startB],
      engineClockwise: engineCw,
      col6Clockwise: col6Cw,
      coincidingBranchIds,
      engineByBranchId: engineMap,
      col6ByBranchId: col6Map,
    },
  });
}

/**
 * 2. `evaluateTieuVanAndLuuTinhOverlay`:
 * Evaluates LN-1..LN-4 candidate matrix, TV-3 (`modernMinorCapability`), P7-T01 emphasis flag,
 * Đẩu Quân 3-anchor divergence (`quanshuAnnualThaiTue` vs `t1NatalThaiTue` vs `t1TieuHanAnchor`),
 * 9 T1 Lưu Tinh + Thiên Đức / Nguyệt Đức + `luuXuongKhuc: null`, Tết boundary, and lunar-year-uncertain guard.
 */
export function evaluateTieuVanAndLuuTinhOverlay(rawInput, rawViewDate, rawOptions = undefined) {
  return evaluateTieuVanAndLuuTinhOverlayWithContext(rawInput, rawViewDate, rawOptions, undefined);
}

export function evaluateTieuVanAndLuuTinhOverlayWithContext(rawInput, rawViewDate, rawOptions = undefined, ctxHandle = undefined) {
  const optsRes = extractSafeOptions(rawOptions, ['authority', 'activateTemporal']);
  if (!optsRes.ok) {
    return closedFailure('BLOCKED', optsRes.reasonCode);
  }
  const ctxState = getCtxState(ctxHandle);
  const natalRes = resolveCtxNatal(rawInput, ctxState);
  if (!natalRes.ok) {
    return closedFailure(natalRes.status ?? 'BLOCKED', natalRes.reasonCode, {
      ...(natalRes.chartDigest
        ? {
            chartDigest: natalRes.chartDigest,
            natalCalendarCertainty: natalRes.natalCalendarCertainty ?? 'BOUNDARY_UNCERTAIN',
          }
        : {}),
    });
  }
  const viewRes = resolveCtxView(rawViewDate, ctxState);
  if (!viewRes.ok) {
    return closedFailure('BLOCKED', viewRes.reasonCode);
  }

  const { input, chart, digest } = natalRes;
  const { date: viewDate, conversion } = viewRes;
  if (conversion.lunar.lunarYear < chart.lunar.lunarYear) {
    return closedFailure('BLOCKED', 'VIEW_DATE_BEFORE_NATAL_YEAR', {
      chartDigest: digest,
      view: { date: viewDate },
    });
  }

  const committed = { input, chartDigest: digest, profile: LOCAL_PROFILE };
  const evalNatal = resolveCtxEvalNatal(committed, ctxState);
  const tempNatal = resolveCtxTempNatal(committed, ctxState);
  if (!evalNatal.valid || !tempNatal.valid) {
    return closedFailure('BLOCKED', 'NATAL_PREPARATION_FAILED');
  }

  const { ev, datedProblemsOk } = resolveCtxDefaultEv(evalNatal.handle, viewDate, optsRes.safeAuthority, ctxState);
  if (!datedProblemsOk) {
    return closedFailure('BLOCKED', 'DATED_EVENT_CLAIM_REFUSED');
  }

  const ln1Dated = resolveCtxLn1Dated(chart, viewDate, ctxState);
  const lttLayer = ev.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
  const lttConv = ev.conventions.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');

  // Lunar-year boundary uncertainty (e.g. 2117-02-01): fail closed as UNRESOLVED without emitting settled branch facts.
  if (viewRes.yearUncertain || ln1Dated.status === 'UNRESOLVED') {
    return deepFreeze({
      ok: true,
      schemaVersion: TEMPORAL_THREE_PLATE_SCHEMA,
      status: 'UNRESOLVED',
      reasonCode: ln1Dated.reason ?? 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN',
      ...GOVERNANCE_LOCKS,
      presentation: PRESENTATION_LOCK,
      chartDigest: digest,
      view: { date: viewDate, calendarYearCertainty: 'BOUNDARY_UNCERTAIN' },
      b3EvaluationId: ev.evaluationId,
      luuThaiTueLayerResolution: lttLayer?.resolution ?? 'NOT_EVALUABLE',
      luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
      ln1Status: 'UNRESOLVED',
      viewingLunarYear: null,
      viewingCanName: null,
      viewingChiName: null,
      nominalAge: null,
      ln1BranchId: null,
      ln1BranchName: null,
      ln1NatalFunctionId: null,
      p7T01EmphasisFires: null,
      tv3BranchId: null,
      tv3BranchName: null,
      tv3NatalFunctionId: null,
      dauQuanBranchIds: null,
      t1AnnualLuuBranchIds: null,
      luuNienCandidateMatrix: {
        LN_1: { status: 'UNRESOLVED', reasonCode: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN', branchId: null },
        LN_2: { status: 'BLOCKED', reasonCode: 'LUU_NIEN_MENH_ROTATION_NOT_APPLIED', branchId: null },
        LN_3: { status: 'UNRESOLVED', reasonCode: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN', branchId: null },
        LN_4: { status: 'UNRESOLVED', reasonCode: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN', branchIds: null },
      },
      luuXuongKhucStatus: 'UNRESOLVED_EXCLUDED_NO_T1_FORMULA',
    });
  }

  if (viewRes.monthUncertain) {
    return closedFailure('UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED', {
      chartDigest: digest,
      view: { date: viewDate, calendarCertainty: conversion.calendar.certainty },
      b3EvaluationId: ev.evaluationId,
      luuThaiTueLayerResolution: lttLayer?.resolution ?? 'UNRESOLVED',
      luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
    });
  }

  if (ln1Dated.status !== 'SUPPORTED') {
    return closedFailure('BLOCKED', ln1Dated.reason ?? 'LUU_THAI_TUE_NOT_SUPPORTED', {
      chartDigest: digest,
      b3EvaluationId: ev.evaluationId,
    });
  }

  const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh').branchId;
  const birthHourBranchId = hourBranchIndex(input.hour);
  const viewChi = DIA_CHI.indexOf(ev.view.yearBranch);
  const viewCan = THIEN_CAN.indexOf(ev.view.yearStem);
  const tv3 = modernMinorCapability(chart, {
    minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: ev.view.nominalAge },
    gender: input.gender,
  });
  const tv3Placed = tv3.status === 'branch_placed' && typeof tv3.branch === 'string';
  const tv3BranchId = tv3Placed ? DIA_CHI.indexOf(tv3.branch) : null;

  const anSaoMonth =
    chart.lunar.isLeapMonth && chart.lunar.lunarDay >= 15
      ? (chart.lunar.lunarMonth % 12) + 1
      : chart.lunar.lunarMonth;
  const dqQuanshu = fix12(viewChi - (anSaoMonth - 1) + (birthHourBranchId - 1));
  const dqT1Natal = fix12(chart.lunar.chiIndex - (anSaoMonth - 1) + (birthHourBranchId - 1));
  const dqT1TieuHan =
    tv3BranchId !== null ? fix12(tv3BranchId - (anSaoMonth - 1) + (birthHourBranchId - 1)) : null;
  const dqAllAgree = dqT1TieuHan !== null && dqQuanshu === dqT1Natal && dqT1Natal === dqT1TieuHan;

  const maProposal = buildProposedAnnualMa(tempNatal.handle, {
    schemaVersion: 'b3.temporal-context-request/1',
    periodKind: 'annual_star',
    sourceProfileId: 'tan-bien-annual-ma-working-edition-v1',
    calculationProfileId: 'P7-C-T1-ANNUAL',
    view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year' },
  });
  const luuLoc = LOC_TON_BY_STEM[viewCan];
  const thienDucStar = ev.annualStars.find((s) => s.annualStarId === 'thien_duc');
  const nguyetDucStar = ev.annualStars.find((s) => s.annualStarId === 'nguyet_duc');

  const dauQuanBranchIds = {
    quanshuAnnualThaiTue: dqQuanshu,
    t1NatalThaiTue: dqT1Natal,
    t1TieuHanAnchor: dqT1TieuHan,
    allThreeAgree: dqAllAgree,
  };

  const t1AnnualLuuBranchIds = {
    luuThaiTue: viewChi,
    luuTangMon: fix12(viewChi + 2),
    luuBachHo: fix12(viewChi + 8),
    luuThienKhoc: fix12(7 - (viewChi - 1)),
    luuThienHu: fix12(7 + (viewChi - 1)),
    luuLocTon: luuLoc,
    luuKinhDuong: fix12(luuLoc + 1),
    luuDaLa: fix12(luuLoc - 1),
    luuThienMa: Number.isInteger(maProposal?.instance?.physicalBranch)
      ? maProposal.instance.physicalBranch + 1
      : null,
    thienDuc: Number.isInteger(thienDucStar?.branchIndex) ? thienDucStar.branchIndex + 1 : null,
    nguyetDuc: Number.isInteger(nguyetDucStar?.branchIndex) ? nguyetDucStar.branchIndex + 1 : null,
    luuXuongKhuc: null,
  };

  return deepFreeze({
    ok: true,
    schemaVersion: TEMPORAL_THREE_PLATE_SCHEMA,
    status: 'EVALUATED_INERT_WITHHELD',
    reasonCode: null,
    ...GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    chartDigest: digest,
    view: { date: viewDate, calendarYearCertainty: conversion.calendar.certainty },
    b3EvaluationId: ev.evaluationId,
    luuThaiTueLayerResolution: lttLayer?.resolution ?? 'UNRESOLVED',
    luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
    ln1Status: ln1Dated.status,
    viewingLunarYear: ev.view.viewingLunarYear,
    viewingCanName: ev.view.yearStem,
    viewingChiName: ev.view.yearBranch,
    nominalAge: ev.view.nominalAge,
    ln1BranchId: viewChi,
    ln1BranchName: ln1Dated.branch,
    ln1NatalFunctionId: ln1Dated.functionId,
    p7T01EmphasisFires: viewChi === menhBranchId,
    tv3BranchId,
    tv3BranchName: tv3Placed ? tv3.branch : null,
    tv3NatalFunctionId: tv3Placed ? tv3.functionId : null,
    dauQuanBranchIds,
    t1AnnualLuuBranchIds,
    luuNienCandidateMatrix: {
      LN_1: {
        conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
        status: lttLayer?.resolution ?? 'UNRESOLVED',
        adoption: lttConv?.adoption ?? 'NOT_ADOPTED',
        branchId: viewChi,
        natalFunctionId: ln1Dated.functionId,
      },
      LN_2: {
        conventionId: 'LUU_NIEN_GENERIC_PALACE',
        status: 'BLOCKED',
        reasonCode: 'LUU_NIEN_MENH_ROTATION_NOT_APPLIED',
        branchId: null,
      },
      LN_3: {
        conventionId: 'TIEU_VAN_MODERN_IZTRO',
        status: 'UNRESOLVED',
        adoption: 'NOT_ADOPTED',
        branchId: tv3BranchId,
        natalFunctionId: tv3Placed ? tv3.functionId : null,
      },
      LN_4: {
        conventionId: 'DAU_QUAN_CANDIDATE_ANCHORS',
        status: 'UNRESOLVED_ANCHOR_DISAGREEMENT',
        branchIds: dauQuanBranchIds,
      },
    },
    luuXuongKhucStatus: 'UNRESOLVED_EXCLUDED_NO_T1_FORMULA',
  });
}

/**
 * 3. `evaluateTrungChauThreePlateOverlay`:
 * Evaluates the inert Trung Châu Three-Plate (`THIEN_BAN`, `DIA_BAN`, `NHAN_BAN`) structural overlay,
 * secondary plate Cục numbers, 60-Star-System classification & VCD borrowing geometry,
 * and structural detectors (`diepLocCount`, `xungLocCount`, `diepKyCount`, `xungKyCount`, `songKyGiap`,
 * `giapKyMinusSources`, `giapKyPlusSources`, `latentSatTriggered`, `latentSatCountInTriad`,
 * `hinhKyGiapAnState`, `taiAmGiapAnState`, `daiMenhIsVcd`, `reborrowedWingBranches`).
 */
export function evaluateTrungChauThreePlateOverlay(rawInput, rawViewDate, rawOptions = undefined) {
  return evaluateTrungChauThreePlateOverlayWithContext(rawInput, rawViewDate, rawOptions, undefined);
}

export function evaluateTrungChauThreePlateOverlayWithContext(rawInput, rawViewDate, rawOptions = undefined, ctxHandle = undefined) {
  const optsRes = extractSafeOptions(rawOptions, [
    'focusBranchId',
    'schoolMode',
    'sixtyStarSystems',
    'authority',
    'activateTemporal',
  ]);
  if (!optsRes.ok) {
    return closedFailure('BLOCKED', optsRes.reasonCode);
  }

  const { focusBranchId, schoolMode, sixtyStarSystems: rawSystems } = optsRes.options;
  if (schoolMode !== undefined && schoolMode !== TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE) {
    return closedFailure('BLOCKED', 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN', {
      requestedSchoolMode: typeof schoolMode === 'string' ? schoolMode : null,
    });
  }
  if (
    focusBranchId !== undefined &&
    (!Number.isSafeInteger(focusBranchId) || focusBranchId < 1 || focusBranchId > 12)
  ) {
    return closedFailure('BLOCKED', 'INVALID_FOCUS_BRANCH_ID');
  }

  let sixtySystems;
  if (rawSystems === undefined) {
    try {
      sixtySystems = loadDefaultSixtyStarSystems();
    } catch {
      return closedFailure('BLOCKED', 'TRUNG_CHAU_MATRIX_UNAVAILABLE');
    }
  } else {
    if (!isValidSixtySystemsList(rawSystems)) {
      return closedFailure('BLOCKED', 'INVALID_SIXTY_STAR_SYSTEMS');
    }
    sixtySystems = rawSystems;
  }

  const ctxState = getCtxState(ctxHandle);
  const natalRes = resolveCtxNatal(rawInput, ctxState);
  if (!natalRes.ok) {
    return closedFailure(natalRes.status ?? 'BLOCKED', natalRes.reasonCode, {
      ...(natalRes.chartDigest
        ? {
            chartDigest: natalRes.chartDigest,
            natalCalendarCertainty: natalRes.natalCalendarCertainty ?? 'BOUNDARY_UNCERTAIN',
            d5BorrowingHold: D5_BORROWING_HOLD,
            inertThreePlateOverlay: null,
          }
        : {}),
    });
  }
  const viewRes = resolveCtxView(rawViewDate, ctxState);
  if (!viewRes.ok) {
    return closedFailure('BLOCKED', viewRes.reasonCode);
  }

  const { input, chart, digest } = natalRes;
  const { date: viewDate, conversion } = viewRes;
  if (conversion.lunar.lunarYear < chart.lunar.lunarYear) {
    return closedFailure('BLOCKED', 'VIEW_DATE_BEFORE_NATAL_YEAR', {
      chartDigest: digest,
      view: { date: viewDate },
    });
  }

  const committed = { input, chartDigest: digest, profile: LOCAL_PROFILE };
  const evalNatal = resolveCtxEvalNatal(committed, ctxState);
  if (!evalNatal.valid) {
    return closedFailure('BLOCKED', 'NATAL_PREPARATION_FAILED');
  }

  const { ev, datedProblemsOk } = resolveCtxDefaultEv(evalNatal.handle, viewDate, optsRes.safeAuthority, ctxState);
  if (!datedProblemsOk) {
    return closedFailure('BLOCKED', 'DATED_EVENT_CLAIM_REFUSED');
  }

  const b3TemporalEvaluation = {
    evaluationId: ev.evaluationId,
    publicRelease: ev.publicRelease,
    resolvedLayersCount: ev.layers.filter((l) => l.resolution === 'RESOLVED').length,
    signalKinds: ev.signals.map((s) => s.kind),
    tableVarianceDisagreements: ev.transformations.map((t) => ({
      transformationId: t.transformationId,
      stem: t.tableVariance?.stem ?? null,
      disagreedSlots: (t.tableVariance?.disagreements ?? []).map((d) => d.slot),
    })),
  };
  const lttLayer = ev.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
  const lttConv = ev.conventions.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');

  const ln1Dated = resolveCtxLn1Dated(chart, viewDate, ctxState);
  if (viewRes.yearUncertain || ln1Dated.status === 'UNRESOLVED') {
    return closedFailure('UNRESOLVED', ln1Dated.reason ?? 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN', {
      chartDigest: digest,
      view: { date: viewDate, calendarYearCertainty: 'BOUNDARY_UNCERTAIN' },
      b3TemporalEvaluation,
      luuThaiTueLayerResolution: lttLayer?.resolution ?? 'NOT_EVALUABLE',
      luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
      luuThaiTuePositionStatus: ln1Dated.status,
      d5BorrowingHold: D5_BORROWING_HOLD,
      inertThreePlateOverlay: null,
    });
  }

  if (viewRes.monthUncertain) {
    return closedFailure('UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED', {
      chartDigest: digest,
      view: { date: viewDate, calendarCertainty: conversion.calendar.certainty },
      b3TemporalEvaluation,
      luuThaiTueLayerResolution: lttLayer?.resolution ?? 'UNRESOLVED',
      luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
      d5BorrowingHold: D5_BORROWING_HOLD,
      inertThreePlateOverlay: null,
    });
  }

  const daiMod = ev.layers
    .find((l) => l.layerId === 'DAI_VAN')
    ?.candidates.find((c) => c.sourceProfileId === 'P7-C-IZTRO');
  if (!daiMod?.physicalBranch || typeof ev.view?.yearStem !== 'string') {
    return closedFailure('NOT_EVALUABLE', 'DAI_HAN_OR_VIEW_STEM_NOT_PLACED', {
      chartDigest: digest,
      view: { date: viewDate, calendarYearCertainty: conversion.calendar.certainty },
      b3TemporalEvaluation,
      luuThaiTueLayerResolution: lttLayer?.resolution ?? 'NOT_EVALUABLE',
      luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
      d5BorrowingHold: D5_BORROWING_HOLD,
      inertThreePlateOverlay: null,
    });
  }

  const daiBranchId = daiMod.physicalBranch.index + 1;
  const effectiveFocusBranchId = focusBranchId ?? daiBranchId;
  const daiStem = modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: daiBranchId });
  const luuStem = ev.view.yearStem;

  const makePlate = (plateId, branchId) => {
    const stemName = modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: branchId });
    const stemIdx = THIEN_CAN.indexOf(stemName);
    const cucNum = computeCucNumber(stemIdx, branchId);
    const sys = lookupSixtyStarSystem(chart, branchId, sixtySystems);
    if (!sys || cucNum === null) return null;
    return {
      plateId,
      branchId,
      branchName: DIA_CHI[branchId],
      palaceStemIndex: stemIdx,
      palaceStemName: stemName,
      plateCucNumber: cucNum,
      plateCucName: CUC_SO_MAP[cucNum],
      sixtySystem: sys,
    };
  };

  const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  const thanPalace = chart.palaces.find((p) => p.isThan === true);
  const phucPalace = chart.palaces.find((p) => p.functionId === 'phuc_duc');
  if (!menhPalace || !thanPalace || !phucPalace) {
    return closedFailure('BLOCKED', 'INVALID_CHART_LAYOUT');
  }

  const thienBan = makePlate('THIEN_BAN', menhPalace.branchId);
  const diaBan = makePlate('DIA_BAN', thanPalace.branchId);
  const nhanBan = makePlate('NHAN_BAN', phucPalace.branchId);
  const daiSixtySystem = lookupSixtyStarSystem(chart, daiBranchId, sixtySystems);
  if (!thienBan || !diaBan || !nhanBan || !daiSixtySystem) {
    return closedFailure('BLOCKED', 'SIXTY_SYSTEM_RESOLUTION_FAILED');
  }

  const starPalace = new Map();
  for (const p of chart.palaces) {
    for (const s of p.stars) {
      if (typeof s?.starId === 'string') starPalace.set(s.starId, p);
    }
  }
  const requiredStarIds = ['loc_ton', 'kinh_duong', 'thien_hinh', 'thien_tuong', 'cu_mon', 'thien_luong'];
  if (requiredStarIds.some((sid) => !starPalace.has(sid))) {
    return closedFailure('BLOCKED', 'REQUIRED_STAR_ABSENT_IN_CHART');
  }

  const natalLocTonBranch = starPalace.get('loc_ton').branchId;
  const luuStemIndex = THIEN_CAN.indexOf(luuStem);
  const daiStemIndex = THIEN_CAN.indexOf(daiStem);
  if (luuStemIndex < 0 || daiStemIndex < 0) {
    return closedFailure('BLOCKED', 'INVALID_STEM_RESOLUTION');
  }
  const annualLocTonBranch = LOC_TON_BY_STEM[luuStemIndex];
  const annualKinhBranch = fix12(annualLocTonBranch + 1);

  const hoaRecords = [];
  for (const [layerName, sIdx] of [
    ['NGUYEN_CUC', chart.lunar.canIndex],
    ['DAI_HAN', daiStemIndex],
    ['LUU_NIEN', luuStemIndex],
  ]) {
    for (const slot of TU_HOA_SLOTS) {
      const sid = tuHoaCarrier('RUNTIME_ENGINE', sIdx, slot);
      const carrierPalace = starPalace.get(sid);
      if (!carrierPalace) {
        return closedFailure('BLOCKED', 'CARRIER_STAR_ABSENT_IN_CHART');
      }
      hoaRecords.push({
        layer: layerName,
        mutagenId: slot,
        sourceStarId: sid,
        branchId: carrierPalace.branchId,
      });
    }
  }

  const locCountAt = (b) => {
    let c = hoaRecords.filter((r) => r.mutagenId === 'hoa_loc' && r.branchId === b).length;
    if (natalLocTonBranch === b) c += 1;
    if (annualLocTonBranch === b) c += 1;
    return c;
  };
  const kyAt = (b) =>
    hoaRecords.filter((r) => r.mutagenId === 'hoa_ky' && r.branchId === b).map((r) => `${r.layer}:${r.sourceStarId}`);

  const oppFocus = opposite17(effectiveFocusBranchId);
  const diepLocCount = locCountAt(effectiveFocusBranchId);
  const xungLocCount = locCountAt(oppFocus);
  const diepKyCount = kyAt(effectiveFocusBranchId).length;
  const xungKyCount = kyAt(oppFocus).length;
  const giapKyMinusSources = kyAt(fix12(effectiveFocusBranchId - 1));
  const giapKyPlusSources = kyAt(fix12(effectiveFocusBranchId + 1));
  const songKyGiap = giapKyMinusSources.length > 0 && giapKyPlusSources.length > 0;

  const rel = branchIndexRelations(effectiveFocusBranchId);
  const triad = [effectiveFocusBranchId, ...rel.tamHop].sort((a, b) => a - b);
  let latentSatCountInTriad = 0;
  for (const b of triad) {
    const p = chart.palaces.find((x) => x.branchId === b);
    for (const sid of SAT_STAR_IDS) {
      if (p.stars.some((s) => s.starId === sid)) latentSatCountInTriad += 1;
    }
  }
  const latentSatTriggered = diepKyCount + xungKyCount >= 2 && latentSatCountInTriad > 0;

  // Hình Kỵ Giáp Ấn & Tài Ấm Giáp Ấn around Thiên Tướng flanked by Cự Môn and Thiên Lương.
  const tuongBranch = starPalace.get('thien_tuong').branchId;
  const minus1 = fix12(tuongBranch - 1);
  const plus1 = fix12(tuongBranch + 1);
  const cuAtMinus = starPalace.get('cu_mon').branchId === minus1 && starPalace.get('thien_luong').branchId === plus1;
  const cuAtPlus = starPalace.get('cu_mon').branchId === plus1 && starPalace.get('thien_luong').branchId === minus1;
  const hasCuLuongFlank = cuAtMinus || cuAtPlus;
  const natalKinh = starPalace.get('kinh_duong').branchId;
  const natalHinh = starPalace.get('thien_hinh').branchId;
  const hinhAt = (b) => natalKinh === b || annualKinhBranch === b || natalHinh === b;
  const hinhAtMinus1 = hinhAt(minus1);
  const hinhAtPlus1 = hinhAt(plus1);
  const kyAtMinus1 = kyAt(minus1);
  const kyAtPlus1 = kyAt(plus1);

  let hinhKyGiapAnState = 'ABSENT';
  if (hasCuLuongFlank) {
    const triggered =
      (kyAtMinus1.length > 0 && hinhAtPlus1) ||
      (kyAtPlus1.length > 0 && hinhAtMinus1) ||
      (kyAtMinus1.length > 0 && kyAtPlus1.length > 0 && (hinhAtMinus1 || hinhAtPlus1));
    if (triggered) hinhKyGiapAnState = 'TRIGGERED';
    else if (kyAtMinus1.length > 0 || kyAtPlus1.length > 0) hinhKyGiapAnState = 'DORMANT';
  }

  let taiAmGiapAnState = 'ABSENT';
  if (hasCuLuongFlank) {
    const cuBranch = cuAtMinus ? minus1 : plus1;
    const locAtCu = hoaRecords
      .filter((r) => r.mutagenId === 'hoa_loc' && r.branchId === cuBranch)
      .map((r) => `${r.layer}:${r.sourceStarId}`);
    const locTonAtCu = natalLocTonBranch === cuBranch || annualLocTonBranch === cuBranch;
    const kinhInsideTuong = natalKinh === tuongBranch || annualKinhBranch === tuongBranch;
    if (locAtCu.length > 0 && kinhInsideTuong) taiAmGiapAnState = 'TRIGGERED_WITH_KINH_INSIDE_SEAL';
    else if (locAtCu.length > 0) taiAmGiapAnState = 'TRIGGERED_CLEAN_HOA_LOC';
    else if (locTonAtCu && kinhInsideTuong) taiAmGiapAnState = 'LOC_TON_AT_CU_MON_PULLS_KINH_INSIDE_TUONG';
  }

  const daiMenhPalace = chart.palaces.find((p) => p.branchId === daiBranchId);
  const daiMenhIsVcd = !daiMenhPalace.stars.some((s) => s.category === 'chinh_tinh');
  const daiTriad = [daiBranchId, ...branchIndexRelations(daiBranchId).tamHop].sort((a, b) => a - b);
  const reborrowedWingBranches = [];
  for (const b of daiTriad) {
    const p = chart.palaces.find((x) => x.branchId === b);
    if (!p.stars.some((s) => s.category === 'chinh_tinh')) reborrowedWingBranches.push(b);
  }

  const inertThreePlateOverlay = {
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    editorialRelease: 'WITHHELD',
    temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
    expertVerified: false,
    runtimeActivated: false,
    proseAllowed: false,
    schoolMode: TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
    focusBranchId: effectiveFocusBranchId,
    focusBranchName: DIA_CHI[effectiveFocusBranchId],
    geometryRule: 'GEOMETRY_ONLY_NOT_OCCUPANCY',
    threePlates: {
      THIEN_BAN: thienBan,
      DIA_BAN: diaBan,
      NHAN_BAN: nhanBan,
    },
    daiHanContext: {
      nominalAge: daiMod.nominalAge,
      branchId: daiBranchId,
      branchName: DIA_CHI[daiBranchId],
      decadeStem: daiStem,
      sixtySystem: daiSixtySystem,
    },
    structuralFlags: {
      diepLocCount,
      xungLocCount,
      diepKyCount,
      xungKyCount,
      songKyGiap,
      giapKyMinusSources,
      giapKyPlusSources,
      latentSatTriggered,
      latentSatCountInTriad,
      hinhKyGiapAnState,
      taiAmGiapAnState,
      daiMenhIsVcd,
      reborrowedWingBranches,
    },
  };

  return deepFreeze({
    ok: true,
    schemaVersion: TEMPORAL_THREE_PLATE_SCHEMA,
    status: 'EVALUATED_INERT_WITHHELD',
    reasonCode: null,
    ...GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    d5BorrowingHold: D5_BORROWING_HOLD,
    chartDigest: digest,
    view: { date: viewDate, calendarYearCertainty: conversion.calendar.certainty },
    b3TemporalEvaluation,
    luuThaiTueLayerResolution: lttLayer?.resolution ?? 'UNRESOLVED',
    luuThaiTueConventionAdoption: lttConv?.adoption ?? 'NOT_ADOPTED',
    inertThreePlateOverlay,
  });
}

/**
 * 4. `validateTemporalPhiTinhAuthority`:
 * Queries real `d7ConventionAdoption` across all 20 `TEMPORAL_CONVENTIONS`, verifies `createD3Hook`
 * refuses non-natal layers (`DECADE`, `DAI_HAN`, `LUU_NIEN`, `PHI_HOA`) with `TU_HOA_DECADAL_OUT_OF_SCOPE`,
 * and ignores/flags any caller-supplied boolean authority-spoofing attempts.
 */
export function validateTemporalPhiTinhAuthority(rawOptions = undefined) {
  return validateTemporalPhiTinhAuthorityWithContext(rawOptions, undefined);
}

export function validateTemporalPhiTinhAuthorityWithContext(rawOptions = undefined, ctxHandle = undefined) {
  const optsRes = extractSafeOptions(rawOptions, ['authority', 'input', 'viewDate'], {
    allowSpoofInspection: true,
  });
  if (!optsRes.ok) {
    return closedFailure('BLOCKED', optsRes.reasonCode, {
      d7Adopted: false,
      d3NonNatalAuthorized: false,
    });
  }

  const { safeAuthority, authorityClassification, spoofFlagsRejected } = optsRes;
  const { input: rawInput, viewDate: rawViewDate } = optsRes.options;

  if ((rawInput !== undefined) !== (rawViewDate !== undefined)) {
    return closedFailure('BLOCKED', 'INCOMPLETE_TEMPORAL_PROBE_INPUTS', {
      d7Adopted: false,
      d3NonNatalAuthorized: false,
    });
  }

  const conventions = TEMPORAL_CONVENTIONS.map((c) => {
    const effectiveAdoption = d7ConventionAdoption(c.id, c.adoption, safeAuthority);
    return {
      id: c.id,
      staticAdoption: c.adoption,
      effectiveAdoption,
      liftableUnderD7: Object.hasOwn(D7_CONVENTION_DECISIONS, c.id),
    };
  });

  const liftableIds = Object.keys(D7_CONVENTION_DECISIONS);
  const luuThaiTueEffectiveAdoption = d7ConventionAdoption(
    'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
    'NOT_ADOPTED',
    safeAuthority,
  );
  const d7Adopted = luuThaiTueEffectiveAdoption === 'OWNER_ADOPTED';

  // Verify non-natal D-3 refusal across every registered Tứ Hóa profile and every non-natal layer.
  const d3LayerChecks = getStaticD3LayerChecks();
  const allNonNatalD3Refused = d3LayerChecks.every((x) => x.allProfilesRefused);

  let liveTemporalEvaluation = null;
  if (rawInput !== undefined && rawViewDate !== undefined) {
    const ctxState = getCtxState(ctxHandle);
    const natalRes = resolveCtxNatal(rawInput, ctxState);
    const viewRes = resolveCtxView(rawViewDate, ctxState);
    if (!natalRes.ok) {
      return closedFailure(natalRes.status ?? 'BLOCKED', natalRes.reasonCode, {
        d7Adopted: false,
        d3NonNatalAuthorized: false,
      });
    }
    if (!viewRes.ok) {
      return closedFailure('BLOCKED', viewRes.reasonCode, {
        d7Adopted: false,
        d3NonNatalAuthorized: false,
      });
    }
    if (viewRes.yearUncertain) {
      return closedFailure('UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', {
        d7Adopted: false,
        d3NonNatalAuthorized: false,
      });
    }
    if (viewRes.monthUncertain) {
      return closedFailure('UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED', {
        d7Adopted: false,
        d3NonNatalAuthorized: false,
      });
    }
    const committed = { input: natalRes.input, chartDigest: natalRes.digest, profile: LOCAL_PROFILE };
    const evalNatal = resolveCtxEvalNatal(committed, ctxState);
    if (!evalNatal.valid) {
      return closedFailure('BLOCKED', 'NATAL_PREPARATION_FAILED', {
        d7Adopted: false,
        d3NonNatalAuthorized: false,
      });
    }
    const { ev } = resolveCtxDefaultEv(evalNatal.handle, viewRes.date, safeAuthority, ctxState);
    const lttLayer = ev.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
    liveTemporalEvaluation = {
      evaluationId: ev.evaluationId,
      publicRelease: ev.publicRelease,
      luuThaiTueLayerResolution: lttLayer?.resolution ?? 'NOT_EVALUABLE',
      resolvedLayersCount: ev.layers.filter((l) => l.resolution === 'RESOLVED').length,
    };
  }

  return deepFreeze({
    ok: true,
    schemaVersion: TEMPORAL_THREE_PLATE_SCHEMA,
    status: 'AUTHORITY_INSPECTED_FAIL_CLOSED',
    reasonCode: null,
    ...GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    authorityClassification,
    spoofingAttemptDetected: spoofFlagsRejected.length > 0,
    spoofFlagsRejected,
    conventionsCheckedCount: conventions.length,
    onlyLiftableD7Convention: liftableIds.length === 1 ? liftableIds[0] : null,
    luuThaiTueEffectiveAdoption,
    d7Adopted,
    conventions,
    nonNatalD3HookRefusedLayers: [...NON_NATAL_D3_REFUSED_LAYERS],
    d3NonNatalAuthorized: !allNonNatalD3Refused,
    d3NonNatalReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
    d3LayerChecks,
    d7Wave2BoundaryLocks: {
      contract: D7_WAVE2_BOUNDARY_LOCKS.contract,
      decisionKey: D7_WAVE2_BOUNDARY_LOCKS.decisionKey,
      status: D7_WAVE2_BOUNDARY_LOCKS.status,
      p7T01Scope: D7_WAVE2_BOUNDARY_LOCKS.p7T01Scope,
      w1Juan6Audit: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit,
      d3TemporalGate: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate,
      outOfP0Scope: D7_WAVE2_BOUNDARY_LOCKS.outOfP0Scope,
    },
    liveTemporalEvaluation,
  });
}
