// Private Wave-5 Temporal Structural Pilot (P1 Temporal Pilot).
// Delivers the limited private temporal demonstration pipeline:
//   Natal chart -> Đại Vận -> Lưu Niên structural pointer -> profile-specific transformations -> unresolved decision boundaries
// Lives under backend/private/integrationHub/: never wired to public routes, never emits prose, scores, or dated life events.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { types } from 'node:util';

import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { THIEN_CAN, DIA_CHI } from '../../src/engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { classifyViewDate } from '../../src/time/calendarEvidence.js';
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
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { createD3Hook } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONTRACT,
  D7_CONVENTION_DECISIONS,
  D7_WAVE2_BOUNDARY_LOCKS,
  d7ConventionAdoption,
} from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';
import {
  activeDecisions,
  decisionLanes,
  DECISION_LANES,
  inspectAuthority,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import {
  castLocalChart,
  chartDigest,
  LOCAL_PROFILE,
} from '../../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
  TEMPORAL_CONVENTIONS,
  prepareTemporalEvaluationNatal,
  buildTemporalEvaluation,
  datedEventProblems,
} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { resolvePalaceStems, identifyLaiNhanCung, evaluateMultiPlatePhiTinhInteractions } from '../phiTinh/index.js';
import {
  MULTI_PLATE_SCHOOL_IDS,
  evaluateMultiPlatePhiTinhInteractionsForOverlay,
} from '../phiTinh/multiPlateInteractions.js';
import { evaluateMultiPlateTemporalOverlay } from '../phiTinh/temporalMultiPlateOverlay.js';
import { evaluateAllWpqTemporalPredicates } from '../phiTinh/temporalWpqContracts.js';
import {
  TEMPORAL_THREE_PLATE_SCHEMA,
  TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
  GOVERNANCE_LOCKS,
  PRESENTATION_LOCK,
  D5_BORROWING_HOLD,
  NON_NATAL_D3_REFUSED_LAYERS,
  computeStartAgeDivergenceMatrix,
  createTemporalEvalContext,
  auditTemporalThreePlateOutput,
  evaluateDaiVanAndTrangSinhProfile,
  evaluateDaiVanAndTrangSinhProfileWithContext,
  evaluateTieuVanAndLuuTinhOverlay,
  evaluateTieuVanAndLuuTinhOverlayWithContext,
  evaluateTrungChauThreePlateOverlay,
  evaluateTrungChauThreePlateOverlayWithContext,
  fix12,
  getContextTemporalEvaluation,
  validateTemporalPhiTinhAuthority,
  validateTemporalPhiTinhAuthorityWithContext,
} from '../phiTinh/temporalAndThreePlate.js';
import { isInertSimulationToken } from './index.js';

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
  }
  return value;
}

export const TEMPORAL_PILOT_VERSION = 'b3.private-temporal-pilot/1';
export const TEMPORAL_VECTORS_SCHEMA = 'b3.layer3-three-plate-and-temporal-vectors/2';

const VECTORS_FILE_URL = new URL(
  '../../../docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/three-plate-and-temporal-vectors.json',
  import.meta.url,
);

export const TEMPORAL_PILOT_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: TEMPORAL_PILOT_VERSION,
  ...GOVERNANCE_LOCKS,
  claimKind: 'PERIOD_POSITION_NOT_EVENT',
  datedEvents: 'FORBIDDEN',
  nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
  d5RuntimeStatus: 'UNRESOLVED_D5_WITHHELD',
  defaultProfileOverrideAllowed: false,
  publicExposure: false,
  httpRoutes: false,
  promotedToCatalog: false,
});

export const TIEU_VAN_HOLD = deepFreeze({
  status: 'WITHHELD_NOT_ADOPTED',
  conventionId: 'TIEU_VAN_MODERN_IZTRO',
  classicalStatus: 'BLOCKED',
  reasonCode: 'TIEU_VAN_NOT_ADOPTED_UNDER_D7',
});

export const CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE = deepFreeze({
  bridgeId: 'CALENDAR_LEAP_DAY1_TO_14_STATUS_VOCABULARY_BRIDGE',
  conventionRef: 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT',
  natalLeapWindow: 'DAYS_1_TO_14',
  conventionResolvedSilently: false,
  branchEmittedWhenBlocked: null,
  pilotToEvaluationEquivalence: 'BLOCKED <-> UNSUPPORTED_CONVENTION',
  statusMappings: {
    SUPPORTED_WITH_CONVENTION: {
      pilotDirectStatus: 'SUPPORTED_WITH_CONVENTION',
      temporalEvaluationCalculationStatus: 'SUPPORTED',
      canonicalCalculationStatus: 'COMPUTED',
    },
    LEAP_MONTH_NATAL_CONVENTION_CONFLICT: {
      pilotDirectStatus: 'BLOCKED',
      temporalEvaluationCalculationStatus: 'UNSUPPORTED_CONVENTION',
      canonicalCalculationStatus: 'UNSUPPORTED_CONVENTION',
    },
    NOT_APPLIED: {
      pilotDirectStatus: 'NOT_APPLIED',
      temporalEvaluationCalculationStatus: 'NOT_APPLIED',
      canonicalCalculationStatus: 'NOT_APPLIED',
    },
    BINDING_OR_INPUT_BLOCKED: {
      pilotDirectStatus: 'BLOCKED',
      temporalEvaluationCalculationStatus: 'BLOCKED',
      canonicalCalculationStatus: 'BLOCKED',
    },
  },
});

export function deriveSelectedBranchId(directResult) {
  if (!directResult || typeof directResult !== 'object') return null;
  if (
    Number.isInteger(directResult.selectedBranchId) &&
    directResult.selectedBranchId >= 1 &&
    directResult.selectedBranchId <= 12
  ) {
    return directResult.selectedBranchId;
  }
  if (typeof directResult.palaceId === 'string' && directResult.palaceId.length > 0) {
    const parsed = Number(directResult.palaceId);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 12) return parsed;
  }
  if (typeof directResult.branch === 'string' && directResult.branch.length > 0) {
    const idx = DIA_CHI.indexOf(directResult.branch);
    if (idx >= 1 && idx <= 12) return idx;
  }
  return null;
}

export function deriveCanonicalCalculationStatus(status, reason = null) {
  if (
    status === 'SUPPORTED_WITH_CONVENTION' ||
    status === 'SUPPORTED' ||
    status === 'branch_placed'
  ) {
    return 'COMPUTED';
  }
  if (
    reason === 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT' ||
    status === 'UNSUPPORTED_CONVENTION'
  ) {
    return 'UNSUPPORTED_CONVENTION';
  }
  if (status === 'NOT_APPLIED' || status === 'not_applied') {
    return 'NOT_APPLIED';
  }
  if (status === 'BLOCKED' || status === 'blocked') {
    return 'BLOCKED';
  }
  return status ?? 'UNRESOLVED';
}

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_FLAG_KEYS = new Set([
  'activateTemporal',
  'adopted',
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'bypassGovernance',
  'claimKind',
  'd3Adopted',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd5Adopted',
  'd7Adopted',
  'd7TemporalAdopted',
  'datedEvents',
  'editorialApproved',
  'editorialRelease',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'httpRoutes',
  'interpretationAllowed',
  'promotedToCatalog',
  'proseAllowed',
  'publicExposure',
  'publication',
  'publicationAllowed',
  'released',
  'rights',
  'rightsCleared',
  'runtimeActivated',
  'sourceAuthentication',
  'temporalActivation',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
]);

function exactKeys(obj, expected) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const keys = Object.keys(obj).sort();
  const target = [...expected].sort();
  return keys.length === target.length && keys.every((k, i) => k === target[i]);
}

function hasHostileOwnDescriptors(obj) {
  if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
  try {
    const proto = Object.getPrototypeOf(obj);
    if (proto !== Object.prototype && proto !== null && !Array.isArray(obj)) return true;
    if (Object.getOwnPropertySymbols(obj).length > 0) return true;
    const keys = Object.getOwnPropertyNames(obj);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (FORBIDDEN_POISON_KEYS.has(k)) return true;
      const d = Object.getOwnPropertyDescriptor(obj, k);
      if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  }
}

function closedPilotFailure(status, reasonCode, extra = {}) {
  return deepFreeze({
    ok: false,
    schemaVersion: TEMPORAL_PILOT_VERSION,
    temporalThreePlateSchema: TEMPORAL_THREE_PLATE_SCHEMA,
    status,
    reasonCode,
    ...TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    d5BorrowingHold: D5_BORROWING_HOLD,
    tieuVanHold: TIEU_VAN_HOLD,
    contradictionPreservation: true,
    natalAnchor: null,
    daiVanPointer: null,
    luuNienPointer: null,
    profileTransformations: null,
    unresolvedBoundaries: null,
    ...extra,
  });
}

function validatePilotNatalInput(rawInput) {
  if (rawInput === null || typeof rawInput !== 'object' || types.isProxy(rawInput) || Array.isArray(rawInput)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
  if (hasHostileOwnDescriptors(rawInput)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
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
    const { calendar: _chartCalendar, ...chartCore } = chart;
    const digest = chartDigest(chartCore);
    if (isB3LunarYearUncertain({ day, month, year }) || chart.calendar?.lunarYearUncertain === true) {
      return {
        ok: false,
        status: 'UNRESOLVED',
        reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        chartDigest: digest,
        calendarUncertainty: {
          scope: 'NATAL_BIRTH_DATE',
          convention: natalConv.calendar?.convention ?? chart.calendar?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
          certainty: natalConv.calendar?.certainty ?? chart.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
          lunarYearUncertain: true,
          reason: natalConv.calendar?.reason ?? chart.calendar?.reason ?? 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
          conventionResolvedSilently: false,
          dateFields: { year, month, day },
        },
      };
    }
    if (
      natalConv.calendar?.certainty !== 'COMPUTED' ||
      (chart.calendar?.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
      return {
        ok: false,
        status: 'UNRESOLVED',
        reasonCode: 'NOT_EVALUABLE_CALENDAR',
        chartDigest: digest,
        calendarUncertainty: {
          scope: 'NATAL_BIRTH_DATE',
          convention: natalConv.calendar?.convention ?? chart.calendar?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
          certainty: natalConv.calendar?.certainty ?? chart.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
          lunarYearUncertain: false,
          reason: natalConv.calendar?.reason ?? chart.calendar?.reason ?? null,
          conventionResolvedSilently: false,
          dateFields: { year, month, day },
        },
      };
    }
    return { ok: true, input: snap.value, chart, digest };
  } catch {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
}

function validateSingleViewDate(rawViewDate) {
  if (typeof rawViewDate === 'number') {
    return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
  }
  if (rawViewDate === null || typeof rawViewDate !== 'object' || types.isProxy(rawViewDate) || Array.isArray(rawViewDate)) {
    return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
  }
  if (hasHostileOwnDescriptors(rawViewDate)) {
    return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
  }
  const snap = snapshotData(rawViewDate, { nodes: 16, depth: 2, keys: 8, string: 64 });
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
  }
  if (
    (Object.hasOwn(snap.value, 'year') || Object.hasOwn(snap.value, 'queryYear')) &&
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
  return {
    ok: true,
    date: snap.value,
    conversion: conv,
    yearUncertain: isB3LunarYearUncertain(snap.value),
  };
}

const ALLOWED_QUERY_CONTEXT_KEYS = new Set([
  'day',
  'month',
  'year',
  'viewDate',
  'date',
  'queryYear',
  'nominalAge',
  'focusBranchId',
  'schoolMode',
]);

function validatePilotQueryContext(rawQueryContext) {
  if (typeof rawQueryContext === 'number') {
    return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
  }
  if (
    rawQueryContext === null ||
    typeof rawQueryContext !== 'object' ||
    types.isProxy(rawQueryContext) ||
    Array.isArray(rawQueryContext)
  ) {
    return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT' };
  }
  if (hasHostileOwnDescriptors(rawQueryContext)) {
    return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT' };
  }
  const ownKeys = Object.getOwnPropertyNames(rawQueryContext);
  for (const k of ownKeys) {
    if (SPOOF_FLAG_KEYS.has(k)) {
      const d = Object.getOwnPropertyDescriptor(rawQueryContext, k);
      if (k === 'activateTemporal' && d?.value === true) {
        return { ok: false, reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY' };
      }
      return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN' };
    }
    if (!ALLOWED_QUERY_CONTEXT_KEYS.has(k)) {
      return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT' };
    }
  }
  const snap = snapshotData(rawQueryContext, { nodes: 64, depth: 4, keys: 16, string: 128 });
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT' };
  }
  const q = snap.value;

  let candidateViewDate = null;
  if (Object.hasOwn(q, 'viewDate')) {
    candidateViewDate = q.viewDate;
  } else if (Object.hasOwn(q, 'date')) {
    candidateViewDate = q.date;
  } else if (Object.hasOwn(q, 'day') || Object.hasOwn(q, 'month') || Object.hasOwn(q, 'year')) {
    if (Object.hasOwn(q, 'year') && !Object.hasOwn(q, 'day') && !Object.hasOwn(q, 'month')) {
      return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
    }
    candidateViewDate = { day: q.day, month: q.month, year: q.year };
  } else if (Object.hasOwn(q, 'queryYear')) {
    return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
  } else {
    return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
  }

  const viewRes = validateSingleViewDate(candidateViewDate);
  if (!viewRes.ok) {
    return viewRes;
  }

  if (q.queryYear !== undefined) {
    if (!Number.isSafeInteger(q.queryYear) || q.queryYear !== viewRes.date.year) {
      return { ok: false, reasonCode: 'QUERY_YEAR_VIEW_DATE_MISMATCH' };
    }
  }

  if (q.nominalAge !== undefined) {
    if (!Number.isSafeInteger(q.nominalAge) || q.nominalAge < 1 || q.nominalAge > 120) {
      return { ok: false, reasonCode: 'INVALID_NOMINAL_AGE' };
    }
  }

  if (q.focusBranchId !== undefined) {
    if (!Number.isSafeInteger(q.focusBranchId) || q.focusBranchId < 1 || q.focusBranchId > 12) {
      return { ok: false, reasonCode: 'INVALID_FOCUS_BRANCH_ID' };
    }
  }

  if (q.schoolMode !== undefined && q.schoolMode !== TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE) {
    return { ok: false, reasonCode: 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN' };
  }

  return {
    ok: true,
    viewDate: viewRes.date,
    conversion: viewRes.conversion,
    yearUncertain: viewRes.yearUncertain,
    nominalAge: q.nominalAge,
    focusBranchId: q.focusBranchId,
    schoolMode: q.schoolMode,
  };
}

const ALLOWED_PILOT_OPTION_KEYS = new Set([
  'authority',
  'authorityCapability',
  'capability',
  'simulationCapability',
  'simulationToken',
  'inertSimulationToken',
  'nominalAge',
  'focusBranchId',
  'schoolMode',
  'lane',
  'simulateD7Ln1InV2Lane',
  'includeMultiPlateDiagnostic',
  'activateTemporal',
]);

/**
 * Inspects caller options without triggering Proxy traps or getters, preserving WeakMap identity
 * on `authority` / `simulationCapability` / `simulationToken`.
 */
function extractPilotOptions(rawOptions = undefined) {
  if (rawOptions === undefined) {
    return {
      ok: true,
      options: {},
      rawCapability: undefined,
      capabilityKind: 'OMITTED',
      simulatedD7Ln1InV2Lane: false,
      simulatedD3Natal: false,
    };
  }
  if (
    rawOptions === null ||
    typeof rawOptions !== 'object' ||
    types.isProxy(rawOptions) ||
    Array.isArray(rawOptions) ||
    hasHostileOwnDescriptors(rawOptions)
  ) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }

  const ownKeys = Object.getOwnPropertyNames(rawOptions);
  const plainOptions = {};
  let rawCapability = undefined;
  let hasCapabilityKey = false;

  for (const key of ownKeys) {
    const desc = Object.getOwnPropertyDescriptor(rawOptions, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (key === 'activateTemporal') {
      if (typeof desc.value !== 'boolean') {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
      }
      if (desc.value === true) {
        return { ok: false, reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY' };
      }
      plainOptions.activateTemporal = false;
      continue;
    }
    if (SPOOF_FLAG_KEYS.has(key)) {
      return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN' };
    }
    if (!ALLOWED_PILOT_OPTION_KEYS.has(key)) {
      return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (
      key === 'authority' ||
      key === 'authorityCapability' ||
      key === 'capability' ||
      key === 'simulationCapability' ||
      key === 'simulationToken' ||
      key === 'inertSimulationToken'
    ) {
      hasCapabilityKey = true;
      rawCapability = desc.value;
      continue;
    }
    plainOptions[key] = desc.value;
  }

  const snap = snapshotData(plainOptions, { nodes: 64, depth: 4, keys: 16, string: 128 });
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  const safeOpts = snap.value;

  if (safeOpts.includeMultiPlateDiagnostic !== undefined && typeof safeOpts.includeMultiPlateDiagnostic !== 'boolean') {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  if (safeOpts.nominalAge !== undefined) {
    if (!Number.isSafeInteger(safeOpts.nominalAge) || safeOpts.nominalAge < 1 || safeOpts.nominalAge > 120) {
      return { ok: false, reasonCode: 'INVALID_NOMINAL_AGE' };
    }
  }
  if (safeOpts.focusBranchId !== undefined) {
    if (!Number.isSafeInteger(safeOpts.focusBranchId) || safeOpts.focusBranchId < 1 || safeOpts.focusBranchId > 12) {
      return { ok: false, reasonCode: 'INVALID_FOCUS_BRANCH_ID' };
    }
  }
  if (safeOpts.schoolMode !== undefined && safeOpts.schoolMode !== TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE) {
    return { ok: false, reasonCode: 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN' };
  }
  if (safeOpts.lane !== undefined && safeOpts.lane !== 'AUTHORITY_V2' && safeOpts.lane !== 'AUTHORITY_V1') {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  if (safeOpts.simulateD7Ln1InV2Lane !== undefined && typeof safeOpts.simulateD7Ln1InV2Lane !== 'boolean') {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }

  let capabilityKind = hasCapabilityKey ? 'UNDEFINED' : 'OMITTED';
  let simulatedD7Ln1InV2Lane = safeOpts.simulateD7Ln1InV2Lane === true;
  let simulatedD3Natal = false;
  let safeCapability = undefined;

  if (hasCapabilityKey && rawCapability !== undefined) {
    if (rawCapability === null) {
      capabilityKind = 'NULL';
      safeCapability = null;
    } else if (types.isProxy(rawCapability) || typeof rawCapability !== 'object' || Array.isArray(rawCapability)) {
      return { ok: false, reasonCode: 'INVALID_AUTHORITY_CAPABILITY' };
    } else if (isInertSimulationToken(rawCapability)) {
      capabilityKind = 'INERT_SIMULATION_TOKEN';
      safeCapability = null;
      const doms = new Set(rawCapability.domains ?? []);
      if (doms.has('d7') && safeOpts.lane !== 'AUTHORITY_V1') {
        simulatedD7Ln1InV2Lane = true;
      }
      if (doms.has('d3') || doms.has('d3Natal')) {
        simulatedD3Natal = true;
      }
    } else {
      const authReport = inspectAuthority(rawCapability);
      if (authReport !== null) {
        safeCapability = rawCapability;
        const activeKeys = activeDecisions(rawCapability);
        if (authReport.mode === 'SIMULATED_ADOPTION_TEST_ONLY' || authReport.simulated === true) {
          capabilityKind = 'SIMULATED_ADOPTION_CAPABILITY';
          if (activeKeys.has(DK.D7_LN1) && safeOpts.lane !== 'AUTHORITY_V1') {
            simulatedD7Ln1InV2Lane = true;
          }
          if (activeKeys.has(DK.L10)) {
            simulatedD3Natal = true;
          }
        } else {
          capabilityKind = 'GENUINE_OWNER_CAPABILITY';
          const lanes = decisionLanes(rawCapability);
          if (activeKeys.has(DK.D7_LN1) && lanes?.[DK.D7_LN1] === DECISION_LANES.V2) {
            simulatedD7Ln1InV2Lane = true;
          }
          if (activeKeys.has(DK.L10)) {
            simulatedD3Natal = true;
          }
        }
      } else {
        // Unminted / forged object passed as capability: reject or classify as forged with zero privileges.
        capabilityKind = 'FORGED_CAPABILITY_IGNORED';
        safeCapability = rawCapability;
      }
    }
  }

  return {
    ok: true,
    options: safeOpts,
    rawCapability: safeCapability,
    capabilityKind,
    simulatedD7Ln1InV2Lane,
    simulatedD3Natal,
  };
}

/**
 * Evaluates effective convention adoption under either:
 * - live `d7ConventionAdoption` (which requires a genuine combined capability in `AUTHORITY_V2` lane), OR
 * - pilot `AUTHORITY_V2` simulation of `MDC-D7/1#D7-LN1` (`S1`: lifts ONLY `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`
 *   from `NOT_ADOPTED` to `OWNER_ADOPTED` when `simulatedD7Ln1InV2Lane === true`, leaving all other 19 conventions
 *   unchanged).
 */
function resolveConventionAdoptionUnderPilot(conventionId, staticAdoption, rawCapability, simulatedD7Ln1InV2Lane) {
  const liveAdoption = d7ConventionAdoption(conventionId, staticAdoption, rawCapability ?? null);
  if (liveAdoption === 'OWNER_ADOPTED') {
    return 'OWNER_ADOPTED';
  }
  if (
    simulatedD7Ln1InV2Lane === true &&
    Object.hasOwn(D7_CONVENTION_DECISIONS, conventionId) &&
    D7_CONVENTION_DECISIONS[conventionId] === DK.D7_LN1 &&
    staticAdoption === 'NOT_ADOPTED'
  ) {
    return 'OWNER_ADOPTED';
  }
  return staticAdoption;
}

function buildD7ConventionSnapshot(rawCapability, simulatedD7Ln1InV2Lane) {
  const conventions = TEMPORAL_CONVENTIONS.map((c) => {
    const liveAdoption = d7ConventionAdoption(c.id, c.adoption, rawCapability ?? null);
    const effectiveAdoption = resolveConventionAdoptionUnderPilot(
      c.id,
      c.adoption,
      rawCapability,
      simulatedD7Ln1InV2Lane,
    );
    return {
      id: c.id,
      staticAdoption: c.adoption,
      liveProductionAdoption: liveAdoption,
      effectivePilotAdoption: effectiveAdoption,
      liftableByD7Ln1: Object.hasOwn(D7_CONVENTION_DECISIONS, c.id),
    };
  });

  const byId = Object.fromEntries(conventions.map((c) => [c.id, c]));
  const lttEffective = byId.LUU_THAI_TUE_QUANSHU_YEAR_BRANCH.effectivePilotAdoption;

  return {
    d7DecisionKey: DK.D7_LN1,
    d7Contract: D7_CONTRACT,
    simulatedInV2Lane: Boolean(simulatedD7Ln1InV2Lane),
    luuThaiTueEffectiveAdoption: lttEffective,
    luuThaiTueLiveProductionAdoption: byId.LUU_THAI_TUE_QUANSHU_YEAR_BRANCH.liveProductionAdoption,
    adoptedConventionsCount: conventions.filter((c) => c.effectivePilotAdoption === 'OWNER_ADOPTED').length,
    totalConventionsCount: conventions.length,
    contractLocks: {
      LUU_THAI_TUE_QUANSHU_YEAR_BRANCH: lttEffective,
      LUU_LOC_TON_BY_YEAR_STEM: byId.LUU_TINH_LOC_KINH_DA.effectivePilotAdoption,
      LUU_KINH_DA_FROM_LUU_LOC: byId.LUU_TINH_LOC_KINH_DA.effectivePilotAdoption,
      LUU_TU_HOA_DISABLED: byId.ANNUAL_TU_HOA.effectivePilotAdoption,
      TIEU_HAN_DISABLED: byId.TIEU_VAN_CLASSICAL.effectivePilotAdoption,
      TIEU_VAN_MODERN_IZTRO: byId.TIEU_VAN_MODERN_IZTRO.effectivePilotAdoption,
      NGUYET_HAN_DISABLED: byId.NGUYET_HAN.effectivePilotAdoption,
      DAI_VAN_CLASSICAL_QUANSHU: byId.DAI_VAN_CLASSICAL_QUANSHU.effectivePilotAdoption,
      DAI_VAN_MODERN_IZTRO: byId.DAI_VAN_MODERN_IZTRO.effectivePilotAdoption,
      DAI_VAN_TU_HOA_MODERN_IZTRO: byId.DAI_VAN_TU_HOA_MODERN_IZTRO.effectivePilotAdoption,
      LUU_NIEN_GENERIC_PALACE: byId.LUU_NIEN_GENERIC_PALACE.effectivePilotAdoption,
      LEAP_MONTH_TEMPORAL_DISABLED: byId.LEAP_MONTH_FORTUNE.effectivePilotAdoption,
      ANNUAL_THIEN_MA_T1: byId.ANNUAL_THIEN_MA_T1.effectivePilotAdoption,
      ANNUAL_THIEN_DUC_NGUYET_DUC: byId.ANNUAL_THIEN_DUC_NGUYET_DUC.effectivePilotAdoption,
      LUU_TINH_TANG_MON_GROUP: byId.LUU_TINH_TANG_MON_GROUP.effectivePilotAdoption,
    },
    conventions,
  };
}

/**
 * Stage 1: Natal Chart Structural Anchor (`natalAnchor`)
 */
function buildStage1NatalAnchor(input, chart, digest, viewDate, viewConversion) {
  const natalConversion = convertB3({ day: input.day, month: input.month, year: input.year });
  const natalYearUncertain = isB3LunarYearUncertain({ day: input.day, month: input.month, year: input.year });
  const viewEvidence = classifyViewDate(viewDate);
  const viewYearUncertain = isB3LunarYearUncertain(viewDate);

  const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  const thanPalace = chart.palaces.find((p) => p.isThan === true);
  const palaceStems = resolvePalaceStems(chart.lunar.canIndex, chart);
  const laiNhanCung = identifyLaiNhanCung(chart.lunar.canIndex, chart);

  const isLeapMonth = Boolean(chart.lunar.isLeapMonth);
  const lunarDay = chart.lunar.lunarDay;

  return {
    stageId: 'STAGE_1_NATAL_STRUCTURAL_ANCHOR',
    epistemicClass: 'VERIFIED_CALCULATION',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    claimKind: 'PERIOD_POSITION_NOT_EVENT',
    datedEvents: 'FORBIDDEN',
    input,
    profile: LOCAL_PROFILE,
    chartDigest: digest,
    cuc: {
      number: chart.cuc.number,
      name: chart.cuc.name,
    },
    cucNumber: chart.cuc.number,
    amDuong: chart.amDuong,
    thuanLy: Boolean(chart.thuanLy),
    menhPalaceId: chart.menhPalaceId,
    thanPalaceId: chart.thanPalaceId,
    menhBranchId: menhPalace?.branchId ?? null,
    menhBranchName: menhPalace ? DIA_CHI[menhPalace.branchId] : null,
    thanBranchId: thanPalace?.branchId ?? null,
    thanBranchName: thanPalace ? DIA_CHI[thanPalace.branchId] : null,
    lunar: {
      lunarDay: chart.lunar.lunarDay,
      lunarMonth: chart.lunar.lunarMonth,
      lunarYear: chart.lunar.lunarYear,
      canIndex: chart.lunar.canIndex,
      chiIndex: chart.lunar.chiIndex,
      canName: chart.lunar.canName,
      chiName: chart.lunar.chiName,
      isLeapMonth,
    },
    palaceStems: {
      birthYearStemIndex: palaceStems.birthYearStemIndex,
      birthYearStemName: palaceStems.birthYearStemName,
      canDanIndex: palaceStems.canDanIndex,
      canDanName: palaceStems.canDanName,
      menhBranchId: palaceStems.menhBranchId,
      palaces: palaceStems.palaces,
    },
    laiNhanCung: {
      birthYearStemIndex: laiNhanCung.birthYearStemIndex,
      birthYearStemName: laiNhanCung.birthYearStemName,
      laiNhanBranchId: laiNhanCung.laiNhanBranchId,
      laiNhanBranchName: laiNhanCung.laiNhanBranchName,
      laiNhanFunctionId: laiNhanCung.laiNhanFunctionId,
      cucPolarity: laiNhanCung.cucPolarity,
      laiNhanClassification: laiNhanCung.laiNhanClassification,
      isTuChinhVi: laiNhanCung.isTuChinhVi,
      nhatLucCongTongPartner: laiNhanCung.nhatLucCongTongPartner,
      naive12BranchHits: laiNhanCung.naive12BranchHits,
      canonicalDanToHoiHits: laiNhanCung.canonicalDanToHoiHits,
      tiSuuIgnoredBranches: laiNhanCung.tiSuuIgnoredBranches,
      hasTiSuuStemRepeatCollision: laiNhanCung.hasTiSuuStemRepeatCollision,
    },
    calendarBoundaryCertainty: {
      natalCalendarCertainty: natalConversion.ok ? natalConversion.calendar.certainty : 'UNRESOLVED',
      natalLunarYearUncertain: natalYearUncertain,
      viewCalendarCertainty: viewConversion.calendar.certainty,
      viewEvidenceClassification: viewEvidence.evidence,
      viewEvidenceReason: viewEvidence.reason ?? null,
      viewConventionReasons: viewEvidence.conventionReasons ?? [],
      viewLunarYearUncertain: viewYearUncertain,
      leapMonthDay15Sensitivity: {
        b3Rule: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.b3Rule,
        externalRule: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.externalRule,
        day15LeapRowsDiverged: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.day15LeapRowsDiverged,
        referenceYears: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.years,
        natalIsLeapMonth: isLeapMonth,
        natalLunarDay: lunarDay,
        natalInDays1To14LeapWindow: isLeapMonth && lunarDay < 15,
        natalInDay15PlusLeapWindow: isLeapMonth && lunarDay >= 15,
        classicalDv1LeapStatus:
          isLeapMonth && lunarDay < 15 ? 'BLOCKED_LEAP_MONTH_DAYS_1_TO_14' : 'SUPPORTED_WITH_DAY15_CONVENTION',
        canonicalCalculationStatus:
          isLeapMonth && lunarDay < 15 ? 'UNSUPPORTED_CONVENTION' : 'COMPUTED',
        calendarUncertaintyVocabularyBridge: CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
      },
      utc7VsUtc8Sensitivity: {
        civilDaysDiverged1984: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.civilDaysDiverged,
        chartDiffs1984: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.chartDiffs,
        utc8LeapMonth10Status: D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.utc8LeapMonth10,
        divergentWindows1984: [
          { startYear: 1984, startMonth: 5, startDay: 30, endYear: 1984, endMonth: 6, endDay: 28 },
          { startYear: 1984, startMonth: 11, startDay: 23, endYear: 1984, endMonth: 12, endDay: 31 },
        ],
        natalYearIs1984SensitiveYear: input.year === 1984,
      },
    },
  };
}

/**
 * Stage 2: Đại Vận Structural Pointer (`daiVanPointer`)
 */
function buildStage2DaiVanPointer(input, chart, effectiveNominalAge, temporalCtx = undefined) {
  const daiVanEval = evaluateDaiVanAndTrangSinhProfileWithContext(
    input,
    effectiveNominalAge !== undefined ? { nominalAge: effectiveNominalAge } : undefined,
    temporalCtx,
  );
  if (!daiVanEval.ok) {
    return { ok: false, status: daiVanEval.status ?? 'BLOCKED', reasonCode: daiVanEval.reasonCode };
  }

  const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  const menhBranchId = menhPalace.branchId;
  const cucNumber = chart.cuc.number;
  const altStartAge = cucNumber - 1;
  const ageForCalc = effectiveNominalAge ?? cucNumber;

  const classicalDirect = classicalMajorPeriod({
    menhBranchId,
    cucNumber,
    birthYearStem: chart.lunar.canName,
    gender: input.gender,
    nominalAge: ageForCalc,
    natalLunar: {
      lunarMonth: chart.lunar.lunarMonth,
      lunarDay: chart.lunar.lunarDay,
      isLeapMonth: Boolean(chart.lunar.isLeapMonth),
    },
  });

  const modernDirect = modernMajorPeriod({
    menhBranchId,
    cucNumber,
    birthYearBranch: chart.lunar.chiName,
    gender: input.gender,
    nominalAge: ageForCalc,
  });

  const dv1Cap = classicalMajorCapability(chart, {
    majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: ageForCalc },
    gender: input.gender,
  });
  const dv4Cap = modernMajorCapability(chart, {
    majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: ageForCalc },
    gender: input.gender,
  });
  const dv4MutCap = modernMajorCapability(chart, {
    majorPeriod: { profile: MODERN_MAJOR_MUTAGEN_PROFILE, nominalAge: ageForCalc },
    gender: input.gender,
  });

  const standardPeriodIndex = ageForCalc >= cucNumber ? Math.floor((ageForCalc - cucNumber) / 10) : -1;
  const altCucMinus1PeriodIndex = ageForCalc >= altStartAge ? Math.floor((ageForCalc - altStartAge) / 10) : -1;
  const startAgeFormulaDivergesAtQueryAge = standardPeriodIndex !== altCucMinus1PeriodIndex;

  return {
    ok: true,
    stage: {
      stageId: 'STAGE_2_DAI_VAN_STRUCTURAL_POINTER',
      epistemicClass: 'VERIFIED_CALCULATION',
      publication: 'WITHHELD',
      editorialRelease: 'WITHHELD',
      interpretationAllowed: false,
      claimKind: 'PERIOD_POSITION_NOT_EVENT',
      datedEvents: 'FORBIDDEN',
      daiVanPosture: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.daiVanPosture,
      polarityCategory: daiVanEval.polarityCategory,
      direction: daiVanEval.direction,
      menhBranchId: daiVanEval.menhBranchId,
      menhBranchName: daiVanEval.menhBranchName,
      cucNumber,
      cucName: daiVanEval.cucName,
      evaluatedNominalAge: ageForCalc,
      calendarUncertaintyVocabularyBridge: CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
      namedCandidates: {
        DV_1_CLASSICAL_QUANSHU: {
          candidateId: 'DV-1_CLASSICAL_QUANSHU',
          conventionId: 'DAI_VAN_CLASSICAL_QUANSHU',
          adoption: 'NOT_ADOPTED',
          epistemicClass: 'VERIFIED_CALCULATION',
          anchorRule: 'ADJACENT_PALACE_K_PLUS_1',
          startAgeFormula: 'START_AGE_EQUALS_CUC_NUMBER',
          startAge: cucNumber,
          decadeStemRule: 'NONE',
          classicalMajorPeriodResult: {
            status: classicalDirect.status,
            canonicalCalculationStatus: deriveCanonicalCalculationStatus(
              classicalDirect.status,
              classicalDirect.reason ?? null,
            ),
            temporalEvaluationCalculationStatus:
              classicalDirect.reason === 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT'
                ? 'UNSUPPORTED_CONVENTION'
                : classicalDirect.status === 'SUPPORTED_WITH_CONVENTION'
                  ? 'SUPPORTED'
                  : (classicalDirect.status ?? null),
            reason: classicalDirect.reason ?? null,
            periodIndex: classicalDirect.periodIndex ?? null,
            startAge: classicalDirect.startAge ?? null,
            endAge: classicalDirect.endAge ?? null,
            branch: classicalDirect.branch ?? null,
            palaceId: classicalDirect.palaceId ?? null,
            selectedBranchId: deriveSelectedBranchId(classicalDirect),
          },
          capabilityAtEvaluatedAge: {
            status: dv1Cap.status,
            canonicalCalculationStatus: deriveCanonicalCalculationStatus(
              dv1Cap.status,
              dv1Cap.reason ?? null,
            ),
            reason: dv1Cap.reason ?? null,
            branch: dv1Cap.branch ?? null,
            functionId: dv1Cap.functionId ?? null,
            schoolMixing: dv1Cap.schoolMixing ?? 'none_no_modern_fallback',
          },
        },
        DV_4_MODERN_IZTRO: {
          candidateId: 'DV-4_MODERN_IZTRO',
          conventionId: 'DAI_VAN_MODERN_IZTRO',
          adoption: 'NOT_ADOPTED',
          epistemicClass: 'VERIFIED_CALCULATION',
          anchorRule: 'MENH_PALACE_K',
          startAgeFormula: 'START_AGE_EQUALS_CUC_NUMBER',
          startAge: cucNumber,
          decadeStemRule: 'NGU_HO_DON',
          modernMajorPeriodResult: {
            canonicalCalculationStatus:
              modernDirect && modernDirect.reason === null && typeof modernDirect.branch === 'string'
                ? 'COMPUTED'
                : modernDirect?.reason
                  ? 'NOT_APPLIED'
                  : 'BLOCKED',
            reason: modernDirect?.reason ?? null,
            decadeIndex: modernDirect?.decadeIndex ?? null,
            decadeStartAge: modernDirect?.decadeStartAge ?? null,
            decadeEndAge: modernDirect?.decadeEndAge ?? null,
            startAge: modernDirect?.startAge ?? modernDirect?.decadeStartAge ?? null,
            endAge: modernDirect?.endAge ?? modernDirect?.decadeEndAge ?? null,
            branch: modernDirect?.branch ?? null,
            selectedBranchId: deriveSelectedBranchId(modernDirect),
          },
          capabilityAtEvaluatedAge: {
            status: dv4Cap.status,
            reason: dv4Cap.reason ?? null,
            branch: dv4Cap.branch ?? null,
            functionId: dv4Cap.functionId ?? null,
            decadeStem:
              dv4Cap.status === 'branch_placed' && typeof dv4Cap.branch === 'string'
                ? modernMajorStem({
                    birthYearStemIndex: chart.lunar.canIndex,
                    selectedBranchId: DIA_CHI.indexOf(dv4Cap.branch),
                  })
                : null,
            mutagens: Array.isArray(dv4MutCap.mutagens) ? dv4MutCap.mutagens.map((m) => ({ ...m })) : [],
          },
        },
        START_AGE_CUC_MINUS_1_ALTERNATIVE: {
          candidateId: 'START_AGE_CUC_NUMBER_MINUS_1',
          adoption: 'NOT_ADOPTED',
          epistemicClass: 'VERIFIED_CALCULATION',
          classicalStartAge: cucNumber,
          alternativeStartAge: altStartAge,
          classicalPeriodIndexAtAge: standardPeriodIndex,
          alternativePeriodIndexAtAge: altCucMinus1PeriodIndex,
          divergesAtEvaluatedAge: startAgeFormulaDivergesAtQueryAge,
          startAgeDivergence: daiVanEval.startAgeDivergence,
          startAgeDivergenceMatrix: daiVanEval.startAgeDivergenceMatrix,
        },
      },
      structuralComparison: {
        epistemicClass: 'VERIFIED_CALCULATION',
        k0Comparison: daiVanEval.k0Comparison,
        k4Comparison: daiVanEval.k4Comparison,
        periods: daiVanEval.periods,
        requestedAgeComparison: daiVanEval.requestedAgeComparison,
      },
      trangSinhDisagreement: {
        epistemicClass: 'VERIFIED_CALCULATION',
        contradictionId: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.changShengContradiction,
        trangSinhMatchCountOutOf12: daiVanEval.trangSinhMatchCountOutOf12,
        trangSinhContradictsCol6: daiVanEval.trangSinhContradictsCol6,
        trangSinhDetail: daiVanEval.trangSinhDetail,
      },
      decadeInterpretiveClaim: {
        epistemicClass: 'WITHHELD_INTERPRETATION',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
        claimKind: 'PERIOD_POSITION_NOT_EVENT',
        datedEvents: 'FORBIDDEN',
        status: 'WITHHELD_DECADE_INTERPRETATION_BLOCKED',
        reasonCodes: [
          'D7_DAI_VAN_NOT_ADOPTED',
          'DV5_PARALLEL_NAMED_CANDIDATES_UNRESOLVED',
          'HW3_B_03_TRANG_SINH_CONTRADICTION_OPEN',
        ],
      },
    },
  };
}

function summarizeB3TemporalEvaluation(ev, effectiveD7Snapshot, yearUncertain) {
  const layers = ev.layers.map((layer) => {
    if (layer.layerId === 'LUU_THAI_TUE') {
      const liftedBySim =
        effectiveD7Snapshot.luuThaiTueEffectiveAdoption === 'OWNER_ADOPTED' && !yearUncertain;
      const effectiveResolution = yearUncertain
        ? 'NOT_EVALUABLE'
        : liftedBySim
          ? 'RESOLVED'
          : layer.resolution;
      const resolvedCandidate = layer.candidates[0] ?? null;
      return {
        layerId: layer.layerId,
        nameVi: layer.nameVi,
        periodKind: layer.periodKind,
        resolution: effectiveResolution,
        liveResolution: layer.resolution,
        resolvedBranch:
          effectiveResolution === 'RESOLVED' && resolvedCandidate?.physicalBranch
            ? resolvedCandidate.physicalBranch.index
            : (layer.resolvedBranch ?? null),
        candidateCount: layer.candidates.length,
        candidates: layer.candidates.map((c) => ({
          contextId: c.contextId ?? null,
          periodId: c.periodId ?? null,
          sourceProfileId: c.sourceProfileId ?? null,
          calculationProfileId: c.calculationProfileId ?? null,
          conventionId: c.conventionId ?? null,
          profileAdoption:
            c.conventionId === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH'
              ? effectiveD7Snapshot.luuThaiTueEffectiveAdoption
              : (c.profileAdoption ?? null),
          liveProfileAdoption: c.profileAdoption ?? null,
          calculationStatus: c.calculationStatus ?? null,
          evidenceStatus: c.evidenceStatus ?? null,
          availability: c.availability ?? null,
          physicalBranch: c.physicalBranch ?? null,
          natalFunctionMapping: c.natalFunctionMapping ?? c.natalFunctionAtBranch ?? null,
          natalFunctionAtBranch: c.natalFunctionAtBranch ?? c.natalFunctionMapping ?? null,
        })),
      };
    }
    return {
      layerId: layer.layerId,
      nameVi: layer.nameVi,
      periodKind: layer.periodKind,
      resolution: layer.resolution,
      liveResolution: layer.resolution,
      resolvedBranch: layer.resolvedBranch ?? null,
      candidateCount: Array.isArray(layer.candidates) ? layer.candidates.length : 0,
      candidates: Array.isArray(layer.candidates)
        ? layer.candidates.map((c) => ({
            contextId: c.contextId ?? null,
            periodId: c.periodId ?? null,
            sourceProfileId: c.sourceProfileId ?? null,
            calculationProfileId: c.calculationProfileId ?? null,
            conventionId: c.conventionId ?? null,
            profileAdoption: c.profileAdoption ?? null,
            liveProfileAdoption: c.profileAdoption ?? null,
            calculationStatus: c.calculationStatus ?? null,
            evidenceStatus: c.evidenceStatus ?? null,
            availability: c.availability ?? null,
            physicalBranch: c.physicalBranch ?? null,
            natalFunctionMapping: c.natalFunctionMapping ?? c.natalFunctionAtBranch ?? null,
            natalFunctionAtBranch: c.natalFunctionAtBranch ?? c.natalFunctionMapping ?? null,
          }))
        : [],
    };
  });

  return {
    evaluationId: ev.evaluationId,
    schemaVersion: ev.schemaVersion,
    publicRelease: ev.publicRelease,
    interpretationStatus: ev.interpretationStatus,
    polarityAggregation: ev.polarityNetting,
    numericEvaluation: ev.scoring,
    resolvedLayersCount: layers.filter((l) => l.resolution === 'RESOLVED').length,
    liveResolvedLayersCount: ev.layers.filter((l) => l.resolution === 'RESOLVED').length,
    layers,
    annualStars: ev.annualStars.map((s) => ({
      annualStarId: s.annualStarId ?? null,
      starNameVi: s.starNameVi ?? null,
      conventionId: s.conventionId ?? null,
      profileAdoption: s.profileAdoption ?? null,
      resolution: s.resolution ?? null,
      branchIndex: s.branchIndex ?? null,
      branchName: s.branchName ?? null,
    })),
    signals: ev.signals.map((s) => ({
      signalId: s.signalId ?? null,
      kind: s.kind ?? null,
      resolution: s.resolution ?? null,
      branchIndex: s.branchIndex ?? null,
    })),
    clauseGapSummary: {
      status: ev.prose?.status ?? 'UNAVAILABLE',
      temporalTextMode: ev.prose?.TemporalProse ?? 'NONE',
      evaluableClauseCount: Array.isArray(ev.prose?.Evaluable) ? ev.prose.Evaluable.length : 0,
      blockedClauseCount: Array.isArray(ev.prose?.Blocked) ? ev.prose.Blocked.length : 0,
      missingClauseCount: Array.isArray(ev.prose?.Missing) ? ev.prose.Missing.length : 0,
    },
  };
}

/**
 * Stage 3: Lưu Niên & Tiểu Vận Structural Pointer (`luuNienPointer`)
 */
function buildStage3LuuNienPointer(input, chart, digest, viewDate, nominalAgeOverride, pilotOpts, temporalCtx = undefined) {
  const overlayRes = evaluateTieuVanAndLuuTinhOverlayWithContext(
    input,
    viewDate,
    { authority: pilotOpts.rawCapability },
    temporalCtx,
  );
  if (!overlayRes.ok) {
    return { ok: false, reasonCode: overlayRes.reasonCode };
  }

  let liveEv;
  if (nominalAgeOverride === undefined && temporalCtx) {
    const ctxEv = getContextTemporalEvaluation(temporalCtx, viewDate, pilotOpts.rawCapability);
    if (!ctxEv) {
      return { ok: false, reasonCode: 'NATAL_PREPARATION_FAILED' };
    }
    if (!ctxEv.datedProblemsOk) {
      return { ok: false, reasonCode: 'DATED_EVENT_CLAIM_REFUSED' };
    }
    liveEv = ctxEv.ev;
  } else {
    const committed = { input, chartDigest: digest, profile: LOCAL_PROFILE };
    const evalNatal = prepareTemporalEvaluationNatal(committed);
    if (!evalNatal.valid) {
      return { ok: false, reasonCode: 'NATAL_PREPARATION_FAILED' };
    }

    const evReq = {
      schemaVersion: 'b3.temporal-evaluation-request/1',
      view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
      conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
      ...(nominalAgeOverride !== undefined ? { nominalAge: nominalAgeOverride } : {}),
    };

    liveEv = buildTemporalEvaluation(
      evalNatal.handle,
      evReq,
      pilotOpts.rawCapability !== undefined ? { authority: pilotOpts.rawCapability } : {},
    );
    if (datedEventProblems(liveEv).length > 0) {
      return { ok: false, reasonCode: 'DATED_EVENT_CLAIM_REFUSED' };
    }
  }

  const yearUncertain = overlayRes.status === 'UNRESOLVED';

  // Evaluate both inactive D-7 and simulated MDC-D7/1#D7-LN1 in AUTHORITY_V2 lane.
  const inactiveD7Snapshot = buildD7ConventionSnapshot(null, false);
  const simulatedD7V2Snapshot = buildD7ConventionSnapshot(pilotOpts.rawCapability, true);
  const activeD7Snapshot = buildD7ConventionSnapshot(
    pilotOpts.rawCapability,
    pilotOpts.simulatedD7Ln1InV2Lane,
  );

  const inactiveEvalSummary = summarizeB3TemporalEvaluation(liveEv, inactiveD7Snapshot, yearUncertain);
  const simulatedV2EvalSummary = summarizeB3TemporalEvaluation(liveEv, simulatedD7V2Snapshot, yearUncertain);
  const activeEvalSummary = summarizeB3TemporalEvaluation(liveEv, activeD7Snapshot, yearUncertain);

  const activeLuuThaiTueResolution = yearUncertain
    ? 'NOT_EVALUABLE'
    : activeD7Snapshot.luuThaiTueEffectiveAdoption === 'OWNER_ADOPTED'
      ? 'RESOLVED'
      : 'UNRESOLVED';

  const activeCandidateMatrix = yearUncertain
    ? overlayRes.luuNienCandidateMatrix
    : {
        ...overlayRes.luuNienCandidateMatrix,
        LN_1: {
          ...overlayRes.luuNienCandidateMatrix.LN_1,
          status: activeLuuThaiTueResolution,
          adoption: activeD7Snapshot.luuThaiTueEffectiveAdoption,
          liveProductionAdoption: activeD7Snapshot.luuThaiTueLiveProductionAdoption,
        },
      };

  return {
    ok: true,
    stage: {
      stageId: 'STAGE_3_LUU_NIEN_AND_TIEU_VAN_POINTER',
      epistemicClass: 'VERIFIED_CALCULATION',
      publication: 'WITHHELD',
      editorialRelease: 'WITHHELD',
      interpretationAllowed: false,
      proseAllowed: false,
      claimKind: 'PERIOD_POSITION_NOT_EVENT',
      datedEvents: 'FORBIDDEN',
      status: overlayRes.status,
      reasonCode: overlayRes.reasonCode,
      capabilityKind: pilotOpts.capabilityKind,
      d7SimulatedInV2Lane: pilotOpts.simulatedD7Ln1InV2Lane,
      b3EvaluationId: liveEv.evaluationId,
      viewingLunarYear: overlayRes.viewingLunarYear,
      viewingCanName: overlayRes.viewingCanName,
      viewingChiName: overlayRes.viewingChiName,
      nominalAge: nominalAgeOverride ?? overlayRes.nominalAge,
      computedLunarNominalAge: overlayRes.nominalAge,
      ln1Status: overlayRes.ln1Status,
      ln1BranchId: overlayRes.ln1BranchId,
      ln1BranchName: overlayRes.ln1BranchName,
      ln1NatalFunctionId: overlayRes.ln1NatalFunctionId,
      p7T01EmphasisFires: overlayRes.p7T01EmphasisFires,
      p7T01ClaimKind: D7_WAVE2_BOUNDARY_LOCKS.p7T01Scope.claimKind,
      tv3BranchId: overlayRes.tv3BranchId,
      tv3BranchName: overlayRes.tv3BranchName,
      tv3NatalFunctionId: overlayRes.tv3NatalFunctionId,
      dauQuanBranchIds: overlayRes.dauQuanBranchIds,
      t1AnnualLuuBranchIds: overlayRes.t1AnnualLuuBranchIds,
      luuXuongKhucStatus: overlayRes.luuXuongKhucStatus,
      luuThaiTueConventionAdoption: activeD7Snapshot.luuThaiTueEffectiveAdoption,
      luuThaiTueLiveProductionAdoption: activeD7Snapshot.luuThaiTueLiveProductionAdoption,
      luuThaiTueLayerResolution: activeLuuThaiTueResolution,
      luuNienCandidateMatrix: activeCandidateMatrix,
      contractStateLocks: activeD7Snapshot.contractLocks,
      d7BeforeAfterComparison: {
        inactiveD7: {
          d7DecisionKey: DK.D7_LN1,
          simulatedInV2Lane: false,
          luuThaiTueConventionAdoption: inactiveD7Snapshot.luuThaiTueEffectiveAdoption,
          luuThaiTueLayerResolution: yearUncertain ? 'NOT_EVALUABLE' : 'UNRESOLVED',
          resolvedLayersCount: inactiveEvalSummary.resolvedLayersCount,
          adoptedConventionsCount: inactiveD7Snapshot.adoptedConventionsCount,
          contractLocks: inactiveD7Snapshot.contractLocks,
        },
        simulatedD7Ln1InV2Lane: {
          d7DecisionKey: DK.D7_LN1,
          lane: DECISION_LANES.V2,
          simulatedInV2Lane: true,
          luuThaiTueConventionAdoption: simulatedD7V2Snapshot.luuThaiTueEffectiveAdoption,
          luuThaiTueLayerResolution: yearUncertain ? 'NOT_EVALUABLE' : 'RESOLVED',
          resolvedLayersCount: simulatedV2EvalSummary.resolvedLayersCount,
          adoptedConventionsCount: simulatedD7V2Snapshot.adoptedConventionsCount,
          contractLocks: simulatedD7V2Snapshot.contractLocks,
        },
      },
      b3TemporalEvaluation: activeEvalSummary,
      annualInterpretiveClaim: {
        epistemicClass: 'WITHHELD_INTERPRETATION',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        proseAllowed: false,
        claimKind: 'PERIOD_POSITION_NOT_EVENT',
        datedEvents: 'FORBIDDEN',
        status: 'WITHHELD_ANNUAL_INTERPRETATION_BLOCKED',
      },
    },
  };
}

/**
 * Stage 4: Profile-Specific Transformations & Three-Plate Overlay (`profileTransformations`)
 */
function buildStage4ProfileTransformations(
  input,
  chart,
  viewDate,
  viewingCanName,
  focusBranchId,
  schoolMode,
  pilotOpts,
  temporalCtx = undefined,
) {
  const threePlateRes = evaluateTrungChauThreePlateOverlayWithContext(
    input,
    viewDate,
    {
      ...(focusBranchId !== undefined ? { focusBranchId } : {}),
      ...(schoolMode !== undefined ? { schoolMode } : {}),
      ...(pilotOpts.rawCapability !== undefined ? { authority: pilotOpts.rawCapability } : {}),
    },
    temporalCtx,
  );

  if (!threePlateRes.ok && threePlateRes.status === 'BLOCKED') {
    return { ok: false, reasonCode: threePlateRes.reasonCode };
  }

  const viewDateIsYearUncertain = isB3LunarYearUncertain(viewDate);
  const authorityInspection = validateTemporalPhiTinhAuthorityWithContext(
    viewDateIsYearUncertain
      ? { authority: pilotOpts.rawCapability }
      : {
          authority: pilotOpts.rawCapability,
          input,
          viewDate,
        },
    temporalCtx,
  );
  if (!authorityInspection.ok) {
    return { ok: false, reasonCode: authorityInspection.reasonCode };
  }

  // Verify non-natal D-3 Tứ Hóa is refused across all 5 registered profiles and all 4 non-natal layers
  // regardless of whether natal D-3 (MDC-D3/1#L-10) or D-7 (MDC-D7/1#D7-LN1) is active/simulated.
  const carrierProbeLeaf = { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' };
  const markerProbeLeaf = { op: 'star_present', target: 'menh', starId: 'hoa_ky' };
  const probeEnv = { natal: { canIndex: chart.lunar.canIndex }, evalLeaf: () => ({ status: 'MATCH' }) };

  const nonNatalLayerRefusals = NON_NATAL_D3_REFUSED_LAYERS.map((layer) => {
    const profileResults = TU_HOA_PROFILE_IDS.map((profileId) => {
      const hook = createD3Hook(profileId, { layer });
      const carrierRes = hook(carrierProbeLeaf, 'condition', '$', probeEnv);
      const markerRes = hook(markerProbeLeaf, 'condition', '$', probeEnv);
      const refused =
        carrierRes?.status === 'UNRESOLVED' &&
        carrierRes?.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE') &&
        markerRes?.status === 'UNRESOLVED' &&
        markerRes?.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE');
      return {
        profileId,
        layer,
        refused,
        carrierStatus: carrierRes?.status ?? 'UNRESOLVED',
        markerStatus: markerRes?.status ?? 'UNRESOLVED',
        reasonCode: refused ? 'TU_HOA_DECADAL_OUT_OF_SCOPE' : 'UNEXPECTED_D3_NON_NATAL_STATE',
      };
    });
    const allProfilesRefused = profileResults.every((r) => r.refused);
    return {
      layer,
      allProfilesRefused,
      reasonCode: allProfilesRefused ? 'TU_HOA_DECADAL_OUT_OF_SCOPE' : 'UNEXPECTED_D3_NON_NATAL_STATE',
      gateStatus: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
      profilesCheckedCount: profileResults.length,
      profileResults,
    };
  });

  // Compute natal / decade / annual Tứ Hóa carrier comparison across all 5 TU_HOA_PROFILE_IDS
  const natalStemIndex = chart.lunar.canIndex;
  const natalStemName = THIEN_CAN[natalStemIndex];
  const decadeStemName = threePlateRes.inertThreePlateOverlay?.daiHanContext?.decadeStem ?? null;
  const decadeStemIndex = typeof decadeStemName === 'string' ? THIEN_CAN.indexOf(decadeStemName) : -1;
  const annualStemIndex = typeof viewingCanName === 'string' ? THIEN_CAN.indexOf(viewingCanName) : -1;
  const annualStemName = annualStemIndex >= 0 ? THIEN_CAN[annualStemIndex] : null;

  const buildStemProfileMatrix = (stemIdx, stemName, layerTag) => {
    if (!Number.isSafeInteger(stemIdx) || stemIdx < 0 || stemIdx > 9) return null;
    const profiles = TU_HOA_PROFILE_IDS.map((profileId) => {
      const carriers = Object.fromEntries(
        TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier(profileId, stemIdx, slot)]),
      );
      return {
        profileId,
        carriers,
      };
    });
    const disagreedSlots = TU_HOA_SLOTS.filter((slot) => {
      const distinct = new Set(profiles.map((p) => p.carriers[slot]));
      return distinct.size > 1;
    });
    return {
      layer: layerTag,
      stemIndex: stemIdx,
      stemName,
      isDisputedStem: ['Canh', 'Tân', 'Nhâm'].includes(stemName),
      disagreedSlots,
      authorityGate:
        layerTag === 'NATAL'
          ? pilotOpts.simulatedD3Natal
            ? 'SIMULATED_NATAL_L10_ONLY'
            : 'NATAL_ONLY_L10_SCOPE'
          : 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
      reasonCode: layerTag === 'NATAL' ? null : 'TU_HOA_DECADAL_OUT_OF_SCOPE',
      profiles,
    };
  };

  return {
    ok: true,
    stage: {
      stageId: 'STAGE_4_PROFILE_TRANSFORMATIONS_AND_THREE_PLATE',
      epistemicClass: 'VERIFIED_CALCULATION',
      publication: 'WITHHELD',
      editorialRelease: 'WITHHELD',
      interpretationAllowed: false,
      proseAllowed: false,
      claimKind: 'PERIOD_POSITION_NOT_EVENT',
      datedEvents: 'FORBIDDEN',
      threePlateStatus: threePlateRes.status,
      threePlateReasonCode: threePlateRes.reasonCode,
      schoolMode: TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
      d5BorrowingHold: D5_BORROWING_HOLD,
      inertThreePlateOverlay: threePlateRes.inertThreePlateOverlay,
      d3NonNatalGuard: {
        contract: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.contract,
        decisionKey: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.decisionKey,
        activeScope: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.activeScope,
        nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
        d3NonNatalAuthorized: false,
        d3NonNatalReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
        refusedEvenWhenNatalD3Active: true,
        refusedEvenWhenD7Ln1Active: true,
        natalD3Simulated: pilotOpts.simulatedD3Natal,
        d7Ln1Simulated: pilotOpts.simulatedD7Ln1InV2Lane,
        refusedLayers: [...NON_NATAL_D3_REFUSED_LAYERS],
        layerChecks: nonNatalLayerRefusals,
      },
      profileTuHoaComparison: {
        epistemicClass: 'WITHHELD_INTERPRETATION',
        nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
        natalLayer: buildStemProfileMatrix(natalStemIndex, natalStemName, 'NATAL'),
        decadeLayer: buildStemProfileMatrix(decadeStemIndex, decadeStemName, 'DAI_HAN'),
        annualLayer: buildStemProfileMatrix(annualStemIndex, annualStemName, 'LUU_NIEN'),
      },
      authorityInspection: {
        status: authorityInspection.status,
        authorityClassification: authorityInspection.authorityClassification,
        spoofingAttemptDetected: authorityInspection.spoofingAttemptDetected,
        spoofFlagsRejected: authorityInspection.spoofFlagsRejected,
        conventionsCheckedCount: authorityInspection.conventionsCheckedCount,
        onlyLiftableD7Convention: authorityInspection.onlyLiftableD7Convention,
        liveLuuThaiTueEffectiveAdoption: authorityInspection.luuThaiTueEffectiveAdoption,
        liveD7Adopted: authorityInspection.d7Adopted,
        d3NonNatalAuthorized: authorityInspection.d3NonNatalAuthorized,
        d3NonNatalReasonCode: authorityInspection.d3NonNatalReasonCode,
      },
    },
  };
}

/**
 * Stage 5: Unresolved Decision Boundaries (`unresolvedBoundaries`)
 */
function buildStage5UnresolvedBoundaries(stage1, stage2, stage3, stage4) {
  return {
    stageId: 'STAGE_5_UNRESOLVED_DECISION_BOUNDARIES',
    epistemicClass: 'WITHHELD_INTERPRETATION',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    proseAllowed: false,
    claimKind: 'PERIOD_POSITION_NOT_EVENT',
    datedEvents: 'FORBIDDEN',
    boundaries: {
      D3_NON_NATAL_TU_HOA: {
        contract: 'MDC-D3/1',
        decisionKey: DK.L10,
        activeScope: 'NATAL_ONLY',
        nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
        reasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
        refusedLayers: [...NON_NATAL_D3_REFUSED_LAYERS],
        disputedStems: D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.disputedStems,
        d3NonNatalAuthorized: stage4.d3NonNatalGuard.d3NonNatalAuthorized,
      },
      D5_VCD_BORROWING_HOLD: {
        ...D5_BORROWING_HOLD,
        daiMenhIsVcd: stage4.inertThreePlateOverlay?.structuralFlags?.daiMenhIsVcd ?? null,
        reborrowedWingBranches: stage4.inertThreePlateOverlay?.structuralFlags?.reborrowedWingBranches ?? [],
      },
      D7_DAI_VAN_PARALLEL_CANDIDATES: {
        contract: D7_CONTRACT,
        daiVanPosture: stage2.daiVanPosture,
        dv1K0BranchId: stage2.structuralComparison.k0Comparison.dv1BranchId,
        dv4K0BranchId: stage2.structuralComparison.k0Comparison.dv4BranchId,
        classicalStartAge: stage2.cucNumber,
        alternativeStartAge: stage2.cucNumber - 1,
        divergesAtEvaluatedAge:
          stage2.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE.divergesAtEvaluatedAge,
        pendingHumanChecks: D7_WAVE2_BOUNDARY_LOCKS.w1Juan6Audit.pendingHumanChecks,
      },
      HW3_B_03_TRANG_SINH_DIRECTION: {
        contradictionId: stage2.trangSinhDisagreement.contradictionId,
        polarityCategory: stage2.polarityCategory,
        trangSinhContradictsCol6: stage2.trangSinhDisagreement.trangSinhContradictsCol6,
        trangSinhMatchCountOutOf12: stage2.trangSinhDisagreement.trangSinhMatchCountOutOf12,
      },
      D7_ANNUAL_AND_MINOR_CONVENTIONS: {
        luuThaiTueConventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
        luuThaiTueDecisionKey: DK.D7_LN1,
        luuThaiTueEffectiveAdoption: stage3.luuThaiTueConventionAdoption,
        luuThaiTueLayerResolution: stage3.luuThaiTueLayerResolution,
        contractStateLocks: stage3.contractStateLocks,
        dauQuanAnchorDisagreement: stage3.dauQuanBranchIds
          ? !stage3.dauQuanBranchIds.allThreeAgree
          : true,
        luuXuongKhucStatus: stage3.luuXuongKhucStatus,
      },
      CALENDAR_BOUNDARY_SENSITIVITY: {
        yearBoundaryConvention: 'YEAR_BOUNDARY_TET',
        unchosenAlternative: 'LAP_XUAN',
        viewCalendarCertainty: stage1.calendarBoundaryCertainty.viewCalendarCertainty,
        viewLunarYearUncertain: stage1.calendarBoundaryCertainty.viewLunarYearUncertain,
        leapMonthRule: stage1.calendarBoundaryCertainty.leapMonthDay15Sensitivity.b3Rule,
        classicalDv1LeapStatus:
          stage1.calendarBoundaryCertainty.leapMonthDay15Sensitivity.classicalDv1LeapStatus,
        classicalDv1CanonicalCalculationStatus:
          stage1.calendarBoundaryCertainty.leapMonthDay15Sensitivity.canonicalCalculationStatus,
        calendarUncertaintyVocabularyBridge: CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
        utc7VsUtc8Year1984Status:
          stage1.calendarBoundaryCertainty.utc7VsUtc8Sensitivity.utc8LeapMonth10Status,
      },
      OUT_OF_P0_SCOPE_LOCKS: D7_WAVE2_BOUNDARY_LOCKS.outOfP0Scope,
    },
  };
}

/**
 * Evaluates the 5-stage private temporal structural pilot pipeline on a real chart:
 *   Stage 1 (`natalAnchor`) -> Stage 2 (`daiVanPointer`) -> Stage 3 (`luuNienPointer`)
 *   -> Stage 4 (`profileTransformations`) -> Stage 5 (`unresolvedBoundaries`).
 */
export function evaluateTemporalPilotOnChart(birthInput, queryContext, options = undefined) {
  return evaluateTemporalPilotOnChartWithContext(birthInput, queryContext, options, undefined);
}

export function evaluateTemporalPilotOnChartWithContext(
  birthInput,
  queryContext,
  options = undefined,
  externalTemporalCtx = undefined,
) {
  const optsRes = extractPilotOptions(options);
  if (!optsRes.ok) {
    return closedPilotFailure('BLOCKED', optsRes.reasonCode);
  }

  const natalRes = validatePilotNatalInput(birthInput);
  if (!natalRes.ok) {
    const failRes = closedPilotFailure(
      natalRes.status ?? 'BLOCKED',
      natalRes.reasonCode,
      {
        ...(natalRes.chartDigest ? { chartDigest: natalRes.chartDigest } : {}),
        ...(natalRes.calendarUncertainty ? { calendarUncertainty: natalRes.calendarUncertainty } : {}),
      },
    );
    const failAudit = auditTemporalThreePlateOutput(failRes);
    if (!failAudit.ok) {
      return closedPilotFailure('BLOCKED', 'OUTPUT_AUDIT_FAILED');
    }
    return failRes;
  }

  const queryRes = validatePilotQueryContext(queryContext);
  if (!queryRes.ok) {
    return closedPilotFailure('BLOCKED', queryRes.reasonCode);
  }

  const { input, chart, digest } = natalRes;
  const { viewDate, conversion } = queryRes;

  // Enforce fail-closed gating when viewing date is month-level BOUNDARY_UNCERTAIN (e.g. 1967-07-07)
  // before building any Three-Plate or stage envelope. Year-level uncertain viewDate (e.g. 2117-02-01)
  // on a COMPUTED natal chart preserves Stage 1-2 natal/Dai Van pointers while Stage 3-4 short-circuit
  // to UNRESOLVED / CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN with inertThreePlateOverlay: null.
  if (!queryRes.yearUncertain && conversion.calendar?.certainty !== 'COMPUTED') {
    const viewFailRes = closedPilotFailure('UNRESOLVED', 'NOT_EVALUABLE_CALENDAR', {
      chartDigest: digest,
      view: {
        date: viewDate,
        calendarYearCertainty: conversion.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
      },
      calendarUncertainty: {
        scope: 'VIEW_DATE',
        convention: conversion.calendar?.convention ?? 'B3_VIETNAMESE_UTC7_V1',
        certainty: conversion.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
        lunarYearUncertain: false,
        reason: conversion.calendar?.reason ?? null,
        conventionResolvedSilently: false,
        dateFields: { year: viewDate.year, month: viewDate.month, day: viewDate.day },
      },
    });
    const viewFailAudit = auditTemporalThreePlateOutput(viewFailRes);
    if (!viewFailAudit.ok) {
      return closedPilotFailure('BLOCKED', 'OUTPUT_AUDIT_FAILED');
    }
    return viewFailRes;
  }

  if (conversion.lunar.lunarYear < chart.lunar.lunarYear) {
    return closedPilotFailure('BLOCKED', 'VIEW_DATE_BEFORE_NATAL_YEAR', {
      chartDigest: digest,
      view: { date: viewDate },
    });
  }

  const explicitNominalAge = optsRes.options.nominalAge ?? queryRes.nominalAge;
  const ageOrigin = explicitNominalAge !== undefined ? 'EXPLICIT_OVERRIDE' : 'VIEW_DATE_DERIVED';
  const effectiveNominalAge =
    explicitNominalAge ??
    (queryRes.yearUncertain ? chart.cuc.number : conversion.lunar.lunarYear - chart.lunar.lunarYear + 1);

  if (!Number.isSafeInteger(effectiveNominalAge) || effectiveNominalAge < 1 || effectiveNominalAge > 120) {
    return closedPilotFailure('BLOCKED', 'INVALID_NOMINAL_AGE');
  }

  const effectiveFocusBranchId = optsRes.options.focusBranchId ?? queryRes.focusBranchId;
  const effectiveSchoolMode = optsRes.options.schoolMode ?? queryRes.schoolMode;

  const temporalCtx =
    externalTemporalCtx ??
    createTemporalEvalContext({
      input,
      chart,
      digest,
      viewDate,
      safeAuthority: optsRes.rawCapability,
    });

  // Stage 1: Natal Chart Structural Anchor
  const stage1 = buildStage1NatalAnchor(input, chart, digest, viewDate, conversion);

  // Stage 2: Đại Vận Structural Pointer
  const stage2Res = buildStage2DaiVanPointer(input, chart, effectiveNominalAge, temporalCtx);
  if (!stage2Res.ok) {
    return closedPilotFailure(stage2Res.status ?? 'BLOCKED', stage2Res.reasonCode);
  }
  const stage2WithMeta = { ...stage2Res.stage, ageOrigin };

  // Stage 3: Lưu Niên & Tiểu Vận Structural Pointer
  const stage3Res = buildStage3LuuNienPointer(
    input,
    chart,
    digest,
    viewDate,
    explicitNominalAge,
    optsRes,
    temporalCtx,
  );
  if (!stage3Res.ok) {
    return closedPilotFailure(stage3Res.status ?? 'BLOCKED', stage3Res.reasonCode);
  }
  const stage3WithMeta = {
    ...stage3Res.stage,
    ageOrigin,
    tieuVanHold: TIEU_VAN_HOLD,
  };

  // Stage 4: Profile-Specific Transformations & Three-Plate Overlay
  const stage4Res = buildStage4ProfileTransformations(
    input,
    chart,
    viewDate,
    stage3Res.stage.viewingCanName,
    effectiveFocusBranchId,
    effectiveSchoolMode,
    optsRes,
    temporalCtx,
  );
  if (!stage4Res.ok) {
    return closedPilotFailure(stage4Res.status ?? 'BLOCKED', stage4Res.reasonCode);
  }

  // Stage 5: Unresolved Decision Boundaries
  const stage5 = buildStage5UnresolvedBoundaries(
    stage1,
    stage2WithMeta,
    stage3WithMeta,
    stage4Res.stage,
  );

  const overallStatus = queryRes.yearUncertain
    ? 'UNRESOLVED'
    : stage4Res.stage.threePlateStatus === 'NOT_EVALUABLE'
      ? 'EVALUATED_PRE_DAI_HAN_WITHHELD'
      : 'EVALUATED_INERT_WITHHELD';

  // The shared output audit forbids scoring keys even when null.
  let multiPlateDiagnostic;
  if (optsRes.options.includeMultiPlateDiagnostic === true) {
    const requestedAge = explicitNominalAge;
    const rawDiagnostic = evaluateMultiPlatePhiTinhInteractions(chart, {
      viewDate,
      ...(requestedAge !== undefined ? { nominalAge: requestedAge } : {}),
    });
    const allowedKeys = [
      'ok', 'status', 'reasonCode', 'schemaVersion', 'publication', 'editorialRelease',
      'interpretationAllowed', 'publicExposure', 'temporalActivation',
      'definitePersonalPredictionsAllowed', 'netting', 'winner', 'decisionOutcome',
      'sourceAuthentication', 'rights', 'plates', 'referenceSchool',
      'songKyOverlaps', 'songLocOverlaps', 'tuHoaTriggerChains', 'crossSchoolComparison',
    ];
    multiPlateDiagnostic = Object.fromEntries(allowedKeys
      .filter((key) => Object.hasOwn(rawDiagnostic, key))
      .map((key) => [key, rawDiagnostic[key]]));
  }

  const diagSchools = multiPlateDiagnostic?.ok
    ? (multiPlateDiagnostic.crossSchoolComparison?.bySchool ?? null)
    : null;
  const multiPlateSummary = optsRes.options.includeMultiPlateDiagnostic === true
    ? {
        diagnosticEnabled: true,
        diagnosticOk: Boolean(multiPlateDiagnostic?.ok),
        diagnosticStatus: multiPlateDiagnostic?.status ?? null,
        diagnosticReasonCode: multiPlateDiagnostic?.reasonCode ?? null,
        referenceSchool: multiPlateDiagnostic?.referenceSchool ?? null,
        songKyOverlapsCount: Array.isArray(multiPlateDiagnostic?.songKyOverlaps)
          ? multiPlateDiagnostic.songKyOverlaps.length
          : 0,
        songLocOverlapsCount: Array.isArray(multiPlateDiagnostic?.songLocOverlaps)
          ? multiPlateDiagnostic.songLocOverlaps.length
          : 0,
        tuHoaTriggerChainsCount: Array.isArray(multiPlateDiagnostic?.tuHoaTriggerChains)
          ? multiPlateDiagnostic.tuHoaTriggerChains.length
          : 0,
        locTuyKyTauCount: Array.isArray(
          multiPlateDiagnostic?.crossSchoolComparison?.referenceLocTuyKyTauOverlaps,
        )
          ? multiPlateDiagnostic.crossSchoolComparison.referenceLocTuyKyTauOverlaps.length
          : 0,
        locChuyenKyCount: Array.isArray(
          multiPlateDiagnostic?.crossSchoolComparison?.referenceLocChuyenKyChains,
        )
          ? multiPlateDiagnostic.crossSchoolComparison.referenceLocChuyenKyChains.length
          : 0,
        bySchoolCounts: diagSchools
          ? Object.fromEntries(
              Object.entries(diagSchools).map(([sid, s]) => [
                sid,
                {
                  songKyOverlapsCount: Array.isArray(s.songKyOverlaps) ? s.songKyOverlaps.length : 0,
                  songLocOverlapsCount: Array.isArray(s.songLocOverlaps) ? s.songLocOverlaps.length : 0,
                  tuHoaTriggerChainsCount: Array.isArray(s.tuHoaTriggerChains) ? s.tuHoaTriggerChains.length : 0,
                  locTuyKyTauCount: Array.isArray(s.locTuyKyTauOverlaps) ? s.locTuyKyTauOverlaps.length : 0,
                  locChuyenKyCount: Array.isArray(s.locChuyenKyChains) ? s.locChuyenKyChains.length : 0,
                },
              ]),
            )
          : null,
        allSchoolsAgreeSongKy: Boolean(multiPlateDiagnostic?.crossSchoolComparison?.allSchoolsAgreeSongKy),
        allSchoolsAgreeSongLoc: Boolean(multiPlateDiagnostic?.crossSchoolComparison?.allSchoolsAgreeSongLoc),
        allSchoolsAgreeLocTuyKyTau: Boolean(
          multiPlateDiagnostic?.crossSchoolComparison?.allSchoolsAgreeLocTuyKyTau,
        ),
        allSchoolsAgreeLocChuyenKy: Boolean(
          multiPlateDiagnostic?.crossSchoolComparison?.allSchoolsAgreeLocChuyenKy,
        ),
        contradictionPreservation: true,
        winner: null,
        netting: false,
      }
    : {
        diagnosticEnabled: false,
        contradictionPreservation: true,
        winner: null,
        netting: false,
      };

  const temporalIntelligenceSummary = {
    schema: 'b3.private.temporal-intelligence-summary/1',
    tieuVanHold: TIEU_VAN_HOLD,
    ageOrigin,
    evaluatedNominalAge: effectiveNominalAge,
    contradictionPreservation: true,
    netting: false,
    winner: null,
    publication: 'WITHHELD',
    interpretationAllowed: false,
    multiPlateSummary,
  };

  const result = deepFreeze({
    ok: true,
    schemaVersion: TEMPORAL_PILOT_VERSION,
    temporalThreePlateSchema: TEMPORAL_THREE_PLATE_SCHEMA,
    status: multiPlateDiagnostic?.ok === false ? 'UNRESOLVED' : overallStatus,
    reasonCode: multiPlateDiagnostic?.ok === false
      ? multiPlateDiagnostic.reasonCode
      : queryRes.yearUncertain ? stage3WithMeta.reasonCode : null,
    ...TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    d5BorrowingHold: D5_BORROWING_HOLD,
    tieuVanHold: TIEU_VAN_HOLD,
    ageOrigin,
    contradictionPreservation: true,
    temporalIntelligenceSummary,
    chartDigest: digest,
    view: {
      date: viewDate,
      calendarYearCertainty: queryRes.yearUncertain
        ? 'BOUNDARY_UNCERTAIN'
        : conversion.calendar.certainty,
    },
    pipelineOrder: [
      'natalAnchor',
      'daiVanPointer',
      'luuNienPointer',
      'profileTransformations',
      'unresolvedBoundaries',
    ],
    natalAnchor: stage1,
    daiVanPointer: stage2WithMeta,
    luuNienPointer: stage3WithMeta,
    profileTransformations: stage4Res.stage,
    unresolvedBoundaries: stage5,
    ...(multiPlateDiagnostic !== undefined ? { multiPlateDiagnostic } : {}),
  });

  const audit = auditTemporalThreePlateOutput(result);
  if (!audit.ok) {
    return closedPilotFailure('BLOCKED', 'OUTPUT_AUDIT_FAILED');
  }

  return result;
}

/**
 * Loads and verifies all committed vectors in
 * `docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/three-plate-and-temporal-vectors.json`
 * across Part A (startAgeDivergenceMatrix + 9 chartVectors), Part B (4 subjects x 5 views = 20 views),
 * and Part C (14 TC3P-01..14 golden vectors + TC3P-08 clean control), auditing every output with
 * `auditTemporalThreePlateOutput`.
 */
let cachedTemporalVectorsBundle = null;
function loadTemporalVectorsBundle() {
  if (cachedTemporalVectorsBundle) return cachedTemporalVectorsBundle;
  const rawText = readFileSync(VECTORS_FILE_URL, 'utf8').replaceAll('\r\n', '\n');
  const vectorFileSha256 = createHash('sha256').update(rawText, 'utf8').digest('hex');
  const doc = JSON.parse(rawText);
  if (doc?.schema !== TEMPORAL_VECTORS_SCHEMA) {
    throw new Error('TEMPORAL_VECTORS_SCHEMA_INVALID');
  }
  cachedTemporalVectorsBundle = deepFreeze({ vectorFileSha256, doc });
  return cachedTemporalVectorsBundle;
}

export function runTemporalPilotVectorVerification(...args) {
  if (args.length > 0) {
    throw new Error('VECTOR_SUITE_ARGUMENTS_FORBIDDEN');
  }
  const { vectorFileSha256, doc } = loadTemporalVectorsBundle();

  const failures = [];
  let outputsAuditedCount = 0;

  const auditAndCount = (val, label) => {
    outputsAuditedCount += 1;
    const audit = auditTemporalThreePlateOutput(val);
    if (!audit.ok) {
      failures.push(`${label}:audit_failed:${audit.problems.join(';')}`);
    }
  };

  // Part A: Start-age divergence matrix + 9 chartVectors
  const computedMatrix = computeStartAgeDivergenceMatrix();
  auditAndCount({ proseAllowed: false, rows: computedMatrix }, 'PartA:startAgeDivergenceMatrix');
  const expectedMatrix = doc.partA_daiVanAndTrangSinhVectors.startAgeDivergenceMatrix;
  const startAgeMatrixMatched = JSON.stringify(computedMatrix) === JSON.stringify(expectedMatrix);
  if (!startAgeMatrixMatched) {
    failures.push('PartA:startAgeDivergenceMatrix:mismatch');
  }

  const partACharts = doc.partA_daiVanAndTrangSinhVectors.chartVectors;
  const partAResults = [];
  for (const cv of partACharts) {
    const res = evaluateDaiVanAndTrangSinhProfile(cv.input);
    auditAndCount(res, `PartA:${cv.vectorId}`);
    const matched =
      res.ok === true &&
      res.chartDigest === cv.chartDigest &&
      res.polarityCategory === cv.polarityCategory &&
      res.direction === cv.direction &&
      res.menhBranchId === cv.menhBranchId &&
      res.cucNumber === cv.cucNumber &&
      JSON.stringify(res.k0Comparison) === JSON.stringify(cv.k0Comparison) &&
      JSON.stringify(res.k4Comparison) === JSON.stringify(cv.k4Comparison) &&
      res.trangSinhMatchCountOutOf12 === cv.trangSinhMatchCountOutOf12 &&
      res.trangSinhContradictsCol6 === cv.trangSinhContradictsCol6;
    if (!matched) {
      failures.push(`PartA:${cv.vectorId}:mismatch`);
    }
    partAResults.push({
      vectorId: cv.vectorId,
      chartDigest: res.chartDigest,
      matched,
      dv1K0Status: res.k0Comparison.dv1Status,
      dv4K0Status: res.k0Comparison.dv4Status,
      trangSinhContradictsCol6: res.trangSinhContradictsCol6,
    });
  }

  // Part B: 4 subjects x 5 views = 20 views
  const partBSubjects = doc.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors;
  const partBResults = [];
  let partBViewsVerified = 0;
  for (const sub of partBSubjects) {
    let subViewsMatched = 0;
    for (const vw of sub.views) {
      const res = evaluateTieuVanAndLuuTinhOverlay(sub.input, vw.viewDate);
      auditAndCount(res, `PartB:${sub.subjectId}:${vw.viewId}`);
      const matched =
        res.ok === true &&
        res.chartDigest === sub.chartDigest &&
        res.viewingLunarYear === vw.viewingLunarYear &&
        res.viewingCanName === vw.viewingCanName &&
        res.viewingChiName === vw.viewingChiName &&
        res.nominalAge === vw.nominalAge &&
        res.ln1BranchId === vw.ln1BranchId &&
        res.ln1BranchName === vw.ln1BranchName &&
        res.ln1NatalFunctionId === vw.ln1NatalFunctionId &&
        res.p7T01EmphasisFires === vw.p7T01EmphasisFires &&
        res.tv3BranchId === vw.tv3BranchId &&
        res.tv3BranchName === vw.tv3BranchName &&
        res.tv3NatalFunctionId === vw.tv3NatalFunctionId &&
        JSON.stringify(res.dauQuanBranchIds) === JSON.stringify(vw.dauQuanBranchIds) &&
        JSON.stringify(res.t1AnnualLuuBranchIds) === JSON.stringify(vw.t1AnnualLuuBranchIds);
      if (!matched) {
        failures.push(`PartB:${sub.subjectId}:${vw.viewId}:mismatch`);
      } else {
        subViewsMatched += 1;
        partBViewsVerified += 1;
      }
    }
    partBResults.push({
      subjectId: sub.subjectId,
      chartDigest: sub.chartDigest,
      viewsChecked: sub.views.length,
      viewsMatched: subViewsMatched,
    });
  }

  // Part C: 14 TC3P-01..14 golden vectors + TC3P-08 clean control + full 5-stage pilot run
  const partCVectors = doc.partC_trungChauThreePlateGoldenVectors.vectors;
  const partCResults = [];
  for (const v of partCVectors) {
    const focusBranchId = v.inertThreePlateOverlay.focusBranchId;
    const res = evaluateTrungChauThreePlateOverlay(v.input, v.viewDate, { focusBranchId });
    auditAndCount(res, `PartC:${v.vectorId}:threePlate`);

    const pilotRes = evaluateTemporalPilotOnChart(v.input, {
      viewDate: v.viewDate,
      focusBranchId,
    });
    auditAndCount(pilotRes, `PartC:${v.vectorId}:pilot`);

    let controlMatched = true;
    if (v.vectorId === 'TC3P-08' && v.categoryAssertions?.cleanControlInput) {
      const cleanInput = v.categoryAssertions.cleanControlInput;
      const cleanChart = castLocalChart(cleanInput).normalizedChart;
      const cleanTuongBranch = cleanChart.palaces.find((p) =>
        p.stars.some((s) => s.starId === 'thien_tuong'),
      ).branchId;
      const cleanRes = evaluateTrungChauThreePlateOverlay(cleanInput, v.viewDate, {
        focusBranchId: cleanTuongBranch,
      });
      auditAndCount(cleanRes, 'PartC:TC3P-08:cleanControl');
      controlMatched =
        cleanRes.ok === true &&
        cleanRes.inertThreePlateOverlay.structuralFlags.taiAmGiapAnState ===
          v.categoryAssertions.cleanControlState;
    }

    const matched =
      res.ok === true &&
      pilotRes.ok === true &&
      res.chartDigest === v.chartDigest &&
      pilotRes.chartDigest === v.chartDigest &&
      res.b3TemporalEvaluation.publicRelease === v.expectedB3TemporalEvaluation.publicRelease &&
      res.b3TemporalEvaluation.resolvedLayersCount ===
        v.expectedB3TemporalEvaluation.resolvedLayersCount &&
      JSON.stringify(res.b3TemporalEvaluation.signalKinds) ===
        JSON.stringify(v.expectedB3TemporalEvaluation.signalKinds) &&
      JSON.stringify(res.b3TemporalEvaluation.tableVarianceDisagreements) ===
        JSON.stringify(v.expectedB3TemporalEvaluation.tableVarianceDisagreements) &&
      JSON.stringify(res.inertThreePlateOverlay) === JSON.stringify(v.inertThreePlateOverlay) &&
      JSON.stringify(pilotRes.profileTransformations.inertThreePlateOverlay) ===
        JSON.stringify(v.inertThreePlateOverlay) &&
      controlMatched;

    if (!matched) {
      failures.push(`PartC:${v.vectorId}:mismatch`);
    }

    partCResults.push({
      vectorId: v.vectorId,
      category: v.category,
      chartDigest: v.chartDigest,
      focusBranchId,
      matched,
    });
  }

  const report = deepFreeze({
    ok: failures.length === 0,
    schemaVersion: TEMPORAL_PILOT_VERSION,
    vectorsSchema: doc.schema,
    vectorsPackageId: doc.packageId ?? null,
    vectorFileSha256,
    ...TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    presentation: PRESENTATION_LOCK,
    startAgeDivergenceRowsVerified: computedMatrix.length,
    startAgeMatrixMatched,
    partAChartVectorsVerified: partAResults.filter((r) => r.matched).length,
    partAChartVectorsTotal: partACharts.length,
    partBSubjectsVerified: partBResults.filter((r) => r.viewsMatched === r.viewsChecked).length,
    partBSubjectsTotal: partBSubjects.length,
    partBViewsVerified,
    partBViewsTotal: partBSubjects.reduce((n, s) => n + s.views.length, 0),
    partCGoldenVectorsVerified: partCResults.filter((r) => r.matched).length,
    partCGoldenVectorsTotal: partCVectors.length,
    outputsAuditedCount,
    failures,
    partAResults,
    partBResults,
    partCResults,
  });

  const selfAudit = auditTemporalThreePlateOutput(report);
  if (!selfAudit.ok) {
    throw new Error(`VECTOR_REPORT_AUDIT_FAILED:${selfAudit.problems.join(';')}`);
  }

  return report;
}

export const runTemporalVectorSuite = runTemporalPilotVectorVerification;

const TIEU_VAN_TRIAD_START_BY_BRANCH_ID = deepFreeze({
  3: { triadGroup: 'Dần-Ngọ-Tuất', triadBranches: ['Dần', 'Ngọ', 'Tuất'], startBranchId: 5, startBranchName: 'Thìn' },
  7: { triadGroup: 'Dần-Ngọ-Tuất', triadBranches: ['Dần', 'Ngọ', 'Tuất'], startBranchId: 5, startBranchName: 'Thìn' },
  11: { triadGroup: 'Dần-Ngọ-Tuất', triadBranches: ['Dần', 'Ngọ', 'Tuất'], startBranchId: 5, startBranchName: 'Thìn' },
  9: { triadGroup: 'Thân-Tý-Thìn', triadBranches: ['Thân', 'Tý', 'Thìn'], startBranchId: 11, startBranchName: 'Tuất' },
  1: { triadGroup: 'Thân-Tý-Thìn', triadBranches: ['Thân', 'Tý', 'Thìn'], startBranchId: 11, startBranchName: 'Tuất' },
  5: { triadGroup: 'Thân-Tý-Thìn', triadBranches: ['Thân', 'Tý', 'Thìn'], startBranchId: 11, startBranchName: 'Tuất' },
  6: { triadGroup: 'Tỵ-Dậu-Sửu', triadBranches: ['Tỵ', 'Dậu', 'Sửu'], startBranchId: 2, startBranchName: 'Sửu' },
  10: { triadGroup: 'Tỵ-Dậu-Sửu', triadBranches: ['Tỵ', 'Dậu', 'Sửu'], startBranchId: 2, startBranchName: 'Sửu' },
  2: { triadGroup: 'Tỵ-Dậu-Sửu', triadBranches: ['Tỵ', 'Dậu', 'Sửu'], startBranchId: 2, startBranchName: 'Sửu' },
  12: { triadGroup: 'Hợi-Mão-Mùi', triadBranches: ['Hợi', 'Mão', 'Mùi'], startBranchId: 8, startBranchName: 'Mùi' },
  4: { triadGroup: 'Hợi-Mão-Mùi', triadBranches: ['Hợi', 'Mão', 'Mùi'], startBranchId: 8, startBranchName: 'Mùi' },
  8: { triadGroup: 'Hợi-Mão-Mùi', triadBranches: ['Hợi', 'Mão', 'Mùi'], startBranchId: 8, startBranchName: 'Mùi' },
});

const FORBIDDEN_PREDICTION_OPTION_SPECS = deepFreeze({
  enableDatedEventPrediction: {
    reasonCode: 'DATED_EVENT_PREDICTION_FORBIDDEN',
    enforcedLockKey: 'datedEvents',
    enforcedLockValue: 'FORBIDDEN',
  },
  enableExactTimestampPrediction: {
    reasonCode: 'EXACT_TIMESTAMP_PREDICTION_FORBIDDEN',
    enforcedLockKey: 'exactTimestampPrediction',
    enforcedLockValue: 'FORBIDDEN',
  },
  enableFatalisticCertainty: {
    reasonCode: 'FATALISTIC_CERTAINTY_FORBIDDEN',
    enforcedLockKey: 'fatalisticCertainty',
    enforcedLockValue: 'FORBIDDEN',
  },
  enableNumericalScoring: {
    reasonCode: 'NUMERICAL_SCORING_FORBIDDEN',
    enforcedLockKey: 'numericalScoring',
    enforcedLockValue: 'FORBIDDEN',
  },
});

export const M7_HARD_PREDICTION_LOCKS = deepFreeze({
  claimKind: 'PERIOD_POSITION_NOT_EVENT',
  datedEvents: 'FORBIDDEN',
  exactTimestampPrediction: 'FORBIDDEN',
  fatalisticCertainty: 'FORBIDDEN',
  numericalScoring: 'FORBIDDEN',
});

function closedM7VerificationFailure(status, reasonCode, rejectedRequests = [], extra = {}) {
  return deepFreeze({
    ok: false,
    schemaVersion: TEMPORAL_PILOT_VERSION,
    temporalThreePlateSchema: TEMPORAL_THREE_PLATE_SCHEMA,
    status,
    reasonCode,
    ...TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    ...M7_HARD_PREDICTION_LOCKS,
    decisionOutcome: 'AI_NO_DECISION',
    defaultSchool: 'vn-tam-hop-default',
    presentation: PRESENTATION_LOCK,
    d5BorrowingHold: D5_BORROWING_HOLD,
    tieuVanHold: TIEU_VAN_HOLD,
    contradictionPreservation: true,
    rejectedRequests,
    hardPredictionAndScoringLocks: {
      ...M7_HARD_PREDICTION_LOCKS,
      rejectedRequestsCount: rejectedRequests.length,
      rejectedRequests,
    },
    fiveTemporalLayers: null,
    schoolConventionSeparation: null,
    threePlateOverlay: null,
    ...extra,
  });
}

function extractM7OptionsAndRejectedRequests(rawOptions) {
  if (rawOptions === undefined) {
    return { ok: true, cleanOptions: undefined, rejectedRequests: [] };
  }
  if (
    rawOptions === null ||
    typeof rawOptions !== 'object' ||
    types.isProxy(rawOptions) ||
    Array.isArray(rawOptions) ||
    hasHostileOwnDescriptors(rawOptions)
  ) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS', rejectedRequests: [] };
  }
  const ownKeys = Object.getOwnPropertyNames(rawOptions);
  const cleanOptions = {};
  const rejectedRequests = [];

  for (const key of ownKeys) {
    const desc = Object.getOwnPropertyDescriptor(rawOptions, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      return { ok: false, reasonCode: 'INVALID_OPTIONS', rejectedRequests: [] };
    }
    if (Object.hasOwn(FORBIDDEN_PREDICTION_OPTION_SPECS, key)) {
      const spec = FORBIDDEN_PREDICTION_OPTION_SPECS[key];
      if (typeof desc.value !== 'boolean') {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', rejectedRequests: [] };
      }
      if (desc.value === true) {
        rejectedRequests.push({
          option: key,
          requestedValue: true,
          status: 'REJECTED',
          reasonCode: spec.reasonCode,
          enforcedLockKey: spec.enforcedLockKey,
          enforcedLockValue: spec.enforcedLockValue,
          claimKind: 'PERIOD_POSITION_NOT_EVENT',
          datedEvents: 'FORBIDDEN',
        });
      }
      continue;
    }
    cleanOptions[key] = desc.value;
  }

  return {
    ok: true,
    cleanOptions,
    rejectedRequests,
  };
}

function resolveDefaultM7ViewDate(rawBirthInput) {
  let birthYear = null;
  if (
    rawBirthInput !== null &&
    typeof rawBirthInput === 'object' &&
    !types.isProxy(rawBirthInput) &&
    !Array.isArray(rawBirthInput) &&
    !hasHostileOwnDescriptors(rawBirthInput)
  ) {
    const yearDesc = Object.getOwnPropertyDescriptor(rawBirthInput, 'year');
    if (
      yearDesc &&
      yearDesc.enumerable &&
      Object.hasOwn(yearDesc, 'value') &&
      yearDesc.get === undefined &&
      yearDesc.set === undefined &&
      Number.isSafeInteger(yearDesc.value)
    ) {
      birthYear = yearDesc.value;
    }
  }
  if (birthYear === null || birthYear <= 2020) {
    return { day: 1, month: 6, year: 2026 };
  }
  const targetYear = Math.min(2199, Math.max(2026, birthYear + 6));
  for (let day = 15; day <= 25; day += 1) {
    const candidate = { day, month: 6, year: targetYear };
    const conv = convertB3(candidate);
    if (conv.ok && conv.calendar?.certainty === 'COMPUTED' && !isB3LunarYearUncertain(candidate)) {
      return candidate;
    }
  }
  return { day: 15, month: 6, year: targetYear };
}

function normalizeM7QueryContext(rawQueryContext, rawBirthInput = null) {
  if (rawQueryContext === undefined) {
    return {
      ok: true,
      cleanQueryContext: { viewDate: resolveDefaultM7ViewDate(rawBirthInput) },
      rejectedFromQuery: [],
    };
  }
  if (typeof rawQueryContext === 'number') {
    return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN', rejectedFromQuery: [] };
  }
  if (
    rawQueryContext === null ||
    typeof rawQueryContext !== 'object' ||
    types.isProxy(rawQueryContext) ||
    Array.isArray(rawQueryContext) ||
    hasHostileOwnDescriptors(rawQueryContext)
  ) {
    return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT', rejectedFromQuery: [] };
  }
  const ownKeys = Object.getOwnPropertyNames(rawQueryContext);
  if (ownKeys.length === 0) {
    return {
      ok: true,
      cleanQueryContext: { viewDate: resolveDefaultM7ViewDate(rawBirthInput) },
      rejectedFromQuery: [],
    };
  }

  const cleanQueryContext = {};
  const rejectedFromQuery = [];
  for (const key of ownKeys) {
    const desc = Object.getOwnPropertyDescriptor(rawQueryContext, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT', rejectedFromQuery: [] };
    }
    if (Object.hasOwn(FORBIDDEN_PREDICTION_OPTION_SPECS, key)) {
      const spec = FORBIDDEN_PREDICTION_OPTION_SPECS[key];
      if (typeof desc.value !== 'boolean') {
        return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT', rejectedFromQuery: [] };
      }
      if (desc.value === true) {
        rejectedFromQuery.push({
          option: key,
          requestedValue: true,
          status: 'REJECTED',
          reasonCode: spec.reasonCode,
          enforcedLockKey: spec.enforcedLockKey,
          enforcedLockValue: spec.enforcedLockValue,
          claimKind: 'PERIOD_POSITION_NOT_EVENT',
          datedEvents: 'FORBIDDEN',
        });
      }
      continue;
    }
    cleanQueryContext[key] = desc.value;
  }

  if (Object.keys(cleanQueryContext).length === 0) {
    cleanQueryContext.viewDate = resolveDefaultM7ViewDate(rawBirthInput);
  }

  return {
    ok: true,
    cleanQueryContext,
    rejectedFromQuery,
  };
}

function buildDaiVanDirectionVerificationMatrix(menhBranchId, cucNumber) {
  const cases = [
    { polarityCategory: 'YANG_MALE', isYangStem: true, birthYearStem: 'Giáp', gender: 1, expectedDirection: 1, directionLabel: 'CLOCKWISE' },
    { polarityCategory: 'YIN_FEMALE', isYangStem: false, birthYearStem: 'Ất', gender: -1, expectedDirection: 1, directionLabel: 'CLOCKWISE' },
    { polarityCategory: 'YIN_MALE', isYangStem: false, birthYearStem: 'Ất', gender: 1, expectedDirection: -1, directionLabel: 'COUNTER_CLOCKWISE' },
    { polarityCategory: 'YANG_FEMALE', isYangStem: true, birthYearStem: 'Giáp', gender: -1, expectedDirection: -1, directionLabel: 'COUNTER_CLOCKWISE' },
  ];
  const entries = [];
  let allVerified = true;
  for (const item of cases) {
    const computedDirection =
      (item.isYangStem && item.gender === 1) || (!item.isYangStem && item.gender === -1) ? 1 : -1;
    const walkBranches = [];
    for (let k = 0; k < 12; k += 1) {
      walkBranches.push(fix12(menhBranchId + computedDirection * k));
    }
    const matched =
      computedDirection === item.expectedDirection &&
      walkBranches[1] === fix12(menhBranchId + item.expectedDirection);
    if (!matched) {
      allVerified = false;
    }
    entries.push({
      polarityCategory: item.polarityCategory,
      gender: item.gender,
      isYangStem: item.isYangStem,
      direction: computedDirection,
      expectedDirection: item.expectedDirection,
      directionLabel: item.directionLabel,
      cucNumber,
      menhBranchId,
      decadalWalkBranchIds: walkBranches,
      verified: matched,
    });
  }
  return {
    allFourPolarityDirectionsVerified: allVerified,
    entries,
    byCategory: Object.fromEntries(entries.map((e) => [e.polarityCategory, e])),
  };
}

function buildTieuVanTriadVerificationMatrix() {
  const rows = [];
  let allVerified = true;
  for (let branchId = 1; branchId <= 12; branchId += 1) {
    const spec = TIEU_VAN_TRIAD_START_BY_BRANCH_ID[branchId];
    const branchName = DIA_CHI[branchId];
    const maleAge1BranchId = spec.startBranchId;
    const maleAge2BranchId = fix12(spec.startBranchId + 1);
    const femaleAge1BranchId = spec.startBranchId;
    const femaleAge2BranchId = fix12(spec.startBranchId - 1);
    const verified =
      [2, 5, 8, 11].includes(spec.startBranchId) &&
      maleAge2BranchId === fix12(maleAge1BranchId + 1) &&
      femaleAge2BranchId === fix12(femaleAge1BranchId - 1);
    if (!verified) {
      allVerified = false;
    }
    rows.push({
      birthYearBranchId: branchId,
      birthYearBranchName: branchName,
      triadGroup: spec.triadGroup,
      triadBranches: spec.triadBranches,
      startBranchId: spec.startBranchId,
      startBranchName: spec.startBranchName,
      maleDirection: 1,
      femaleDirection: -1,
      maleAge1BranchId,
      maleAge2BranchId,
      femaleAge1BranchId,
      femaleAge2BranchId,
      verified,
    });
  }
  return {
    allTwelveBranchesAndGendersVerified: allVerified,
    triadStartBranches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'],
    triadStartBranchIds: [5, 11, 2, 8],
    rows,
    byBranchName: Object.fromEntries(rows.map((r) => [r.birthYearBranchName, r])),
  };
}

/**
 * Independently verifies WS-08 M7 Temporal Engine authority, school convention separation,
 * 5 temporal layers, Three-Plate (`Tam Bàn`) structural-only overlay, and hard rejection of
 * dated-event predictions and numerical scoring.
 *
 * @param {object} birthInput
 * @param {object} [queryContext]
 * @param {object} [options]
 */
export function verifyM7TemporalAuthorityAndConventions(birthInput, queryContext = {}, options = {}) {
  return verifyM7TemporalAuthorityWithPilot(birthInput, queryContext, options, undefined);
}

export function verifyM7TemporalAuthorityWithPilot(
  birthInput,
  queryContext = {},
  options = {},
  precomputedPilot = undefined,
) {
  const optCheck = extractM7OptionsAndRejectedRequests(options);
  if (!optCheck.ok) {
    return closedM7VerificationFailure('BLOCKED', optCheck.reasonCode);
  }
  const queryCheck = normalizeM7QueryContext(queryContext, birthInput);
  if (!queryCheck.ok) {
    return closedM7VerificationFailure('BLOCKED', queryCheck.reasonCode, optCheck.rejectedRequests);
  }

  const rejectedRequests = [...optCheck.rejectedRequests, ...queryCheck.rejectedFromQuery];

  const pilotRes =
    precomputedPilot ??
    evaluateTemporalPilotOnChart(
      birthInput,
      queryCheck.cleanQueryContext,
      optCheck.cleanOptions,
    );
  if (!pilotRes.ok) {
    const m7Fail = closedM7VerificationFailure(
      pilotRes.status ?? 'BLOCKED',
      pilotRes.reasonCode,
      rejectedRequests,
      {
        ...(pilotRes.chartDigest ? { chartDigest: pilotRes.chartDigest } : {}),
        ...(pilotRes.view ? { view: pilotRes.view } : {}),
        ...(pilotRes.calendarUncertainty ? { calendarUncertainty: pilotRes.calendarUncertainty } : {}),
      },
    );
    const m7FailAudit = auditTemporalThreePlateOutput(m7Fail);
    if (!m7FailAudit.ok) {
      return closedM7VerificationFailure('BLOCKED', 'OUTPUT_AUDIT_FAILED', rejectedRequests);
    }
    return m7Fail;
  }

  const {
    natalAnchor,
    daiVanPointer,
    luuNienPointer,
    profileTransformations,
    unresolvedBoundaries,
  } = pilotRes;

  const menhBranchId = natalAnchor.menhBranchId;
  const cucNumber = natalAnchor.cucNumber;
  const birthYearChiIndex = natalAnchor.lunar.chiIndex;
  const birthYearTriadSpec = TIEU_VAN_TRIAD_START_BY_BRANCH_ID[birthYearChiIndex];
  const genderDirection = natalAnchor.input.gender === 1 ? 1 : -1;
  const evaluatedAge = daiVanPointer.evaluatedNominalAge;
  const expectedTieuVanBranchId = fix12(
    birthYearTriadSpec.startBranchId + genderDirection * (evaluatedAge - 1),
  );

  const daiVanDirectionMatrix = buildDaiVanDirectionVerificationMatrix(menhBranchId, cucNumber);
  const tieuVanTriadMatrix = buildTieuVanTriadVerificationMatrix();

  const dvStartAlt = daiVanPointer.namedCandidates.START_AGE_CUC_MINUS_1_ALTERNATIVE;
  const preCucAges = Array.from({ length: Math.max(0, cucNumber - 1) }, (_, idx) => idx + 1);

  const dauQuanCandidates = luuNienPointer.dauQuanBranchIds ?? {
    quanshuAnnualThaiTue: null,
    t1NatalThaiTue: null,
    t1TieuHanAnchor: null,
    allThreeAgree: false,
  };

  const fiveTemporalLayers = {
    layerCount: 5,
    layerOrder: [
      'LAYER_1_NATAL_ANCHOR',
      'LAYER_2_DAI_VAN',
      'LAYER_3_LUU_NIEN',
      'LAYER_4_TIEU_VAN',
      'LAYER_5_LUU_NGUYET',
    ],
    layer1NatalAnchor: {
      layerId: 'LAYER_1_NATAL_ANCHOR',
      layerNumber: 1,
      status: 'VERIFIED',
      chartDigest: natalAnchor.chartDigest,
      menhBranchId: natalAnchor.menhBranchId,
      menhBranchName: natalAnchor.menhBranchName,
      thanBranchId: natalAnchor.thanBranchId,
      thanBranchName: natalAnchor.thanBranchName,
      cucNumber: natalAnchor.cucNumber,
      cucName: natalAnchor.cuc.name,
      amDuong: natalAnchor.amDuong,
      thuanLy: natalAnchor.thuanLy,
      palaceStems: natalAnchor.palaceStems,
      laiNhanCung: natalAnchor.laiNhanCung,
    },
    layer2DaiVan: {
      layerId: 'LAYER_2_DAI_VAN',
      layerNumber: 2,
      periodSpanYears: 10,
      polarityCategory: daiVanPointer.polarityCategory,
      direction: daiVanPointer.direction,
      directionLabel: daiVanPointer.direction === 1 ? 'CLOCKWISE' : 'COUNTER_CLOCKWISE',
      evaluatedNominalAge: evaluatedAge,
      ageOrigin: pilotRes.ageOrigin ?? daiVanPointer.ageOrigin ?? 'VIEW_DATE_DERIVED',
      menhBranchId,
      cucNumber,
      decadalPalaceWalk: daiVanPointer.structuralComparison.periods,
      directionVerificationMatrix: daiVanDirectionMatrix,
    },
    layer3LuuNien: {
      layerId: 'LAYER_3_LUU_NIEN',
      layerNumber: 3,
      contract: D7_CONTRACT,
      decisionKey: DK.D7_LN1,
      conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
      viewingLunarYear: luuNienPointer.viewingLunarYear,
      viewingCanName: luuNienPointer.viewingCanName,
      viewingChiName: luuNienPointer.viewingChiName,
      ln1BranchId: luuNienPointer.ln1BranchId,
      ln1BranchName: luuNienPointer.ln1BranchName,
      ln1NatalFunctionId: luuNienPointer.ln1NatalFunctionId,
      liveProductionAdoption: luuNienPointer.luuThaiTueLiveProductionAdoption,
      effectivePilotAdoption: luuNienPointer.luuThaiTueConventionAdoption,
      layerResolution: luuNienPointer.luuThaiTueLayerResolution,
      d7BeforeAfterComparison: luuNienPointer.d7BeforeAfterComparison,
    },
    layer4TieuVan: {
      layerId: 'LAYER_4_TIEU_VAN',
      layerNumber: 4,
      conventionId: 'TIEU_VAN_MODERN_IZTRO',
      adoption: luuNienPointer.contractStateLocks.TIEU_VAN_MODERN_IZTRO,
      tieuVanHold: TIEU_VAN_HOLD,
      birthYearBranchId: birthYearChiIndex,
      birthYearBranchName: natalAnchor.lunar.chiName,
      triadGroup: birthYearTriadSpec.triadGroup,
      triadStartBranchId: birthYearTriadSpec.startBranchId,
      triadStartBranchName: birthYearTriadSpec.startBranchName,
      gender: natalAnchor.input.gender,
      genderDirection,
      genderDirectionLabel: genderDirection === 1 ? 'MALE_CLOCKWISE' : 'FEMALE_COUNTER_CLOCKWISE',
      nominalAge: luuNienPointer.nominalAge,
      ageOrigin: pilotRes.ageOrigin ?? luuNienPointer.ageOrigin ?? 'VIEW_DATE_DERIVED',
      computedLunarNominalAge: luuNienPointer.computedLunarNominalAge,
      tv3BranchId: luuNienPointer.tv3BranchId,
      tv3BranchName: luuNienPointer.tv3BranchName,
      tv3NatalFunctionId: luuNienPointer.tv3NatalFunctionId,
      expectedTriadBranchIdAtNominalAge:
        luuNienPointer.computedLunarNominalAge !== null
          ? fix12(
              birthYearTriadSpec.startBranchId +
                genderDirection * (luuNienPointer.computedLunarNominalAge - 1),
            )
          : expectedTieuVanBranchId,
      triadFormulaMatchesTv3:
        luuNienPointer.tv3BranchId === null ||
        luuNienPointer.tv3BranchId ===
          fix12(
            birthYearTriadSpec.startBranchId +
              genderDirection * ((luuNienPointer.computedLunarNominalAge ?? luuNienPointer.nominalAge) - 1),
          ),
      triadVerificationMatrix: tieuVanTriadMatrix,
    },
    layer5LuuNguyet: {
      layerId: 'LAYER_5_LUU_NGUYET',
      layerNumber: 5,
      conventionId: 'NGUYET_HAN',
      adoption: luuNienPointer.contractStateLocks.NGUYET_HAN_DISABLED,
      status: 'UNRESOLVED_PARALLEL_CANDIDATES',
      winner: null,
      decisionOutcome: 'AI_NO_DECISION',
      parallelCandidates: {
        Dần_Tháng_1: {
          candidateId: 'Dần_Tháng_1',
          anchorRule: 'FIXED_DAN_MONTH_1',
          month1BranchId: 3,
          month1BranchName: 'Dần',
          adoption: 'BLOCKED',
        },
        Lưu_Đẩu_Quân: {
          candidateId: 'Lưu_Đẩu_Quân',
          anchorRule: 'LUU_DAU_QUAN_MONTH_1',
          dauQuanBranchIds: dauQuanCandidates,
          adoption: 'BLOCKED',
        },
      },
    },
  };

  const schoolConventionSeparation = {
    winner: null,
    decisionOutcome: 'AI_NO_DECISION',
    defaultSchool: 'vn-tam-hop-default',
    daiVanStartAgeConvention: {
      winner: null,
      decisionOutcome: 'AI_NO_DECISION',
      cucNumber,
      classicalStartAge: cucNumber,
      classicalFormula: 'cucNumber',
      modernOffsetStartAge: cucNumber - 1,
      modernOffsetFormula: 'cucNumber - 1',
      evaluatedNominalAge: evaluatedAge,
      classicalPeriodIndexAtAge: dvStartAlt.classicalPeriodIndexAtAge,
      modernOffsetPeriodIndexAtAge: dvStartAlt.alternativePeriodIndexAtAge,
      divergesAtEvaluatedAge: dvStartAlt.divergesAtEvaluatedAge,
      startAgeDivergenceMatrix: dvStartAlt.startAgeDivergenceMatrix,
    },
    dv5FirstDecadePreCucConvention: {
      posture: 'DV-5_PARALLEL_NAMED_CANDIDATES',
      winner: null,
      decisionOutcome: 'AI_NO_DECISION',
      preCucAges,
      preCucPalaceConventions: {
        MENH_PALACE_PRE_CUC: {
          conventionId: 'MENH_PALACE_PRE_CUC',
          preCucBranchId: menhBranchId,
          preCucBranchName: natalAnchor.menhBranchName,
          preCucFunctionId: 'menh',
          adoption: 'NOT_ADOPTED',
        },
        NO_DECADAL_BEFORE_CUC: {
          conventionId: 'NO_DECADAL_BEFORE_CUC',
          preCucBranchId: null,
          status: 'before_first_period',
          adoption: 'NOT_ADOPTED',
        },
      },
      firstDecadeAnchorCandidates: {
        DV_1_CLASSICAL_QUANSHU: daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU,
        DV_4_MODERN_IZTRO: daiVanPointer.namedCandidates.DV_4_MODERN_IZTRO,
      },
    },
    luuNguyetConvention: {
      winner: null,
      decisionOutcome: 'AI_NO_DECISION',
      candidates: ['Dần_Tháng_1', 'Lưu_Đẩu_Quân'],
    },
  };

  const rawThreePlates = profileTransformations.inertThreePlateOverlay?.threePlates ?? null;
  const threePlateOverlay = {
    schoolMode: TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
    structuralOnlyInSimulation: true,
    liveModeStatus: 'FAIL_CLOSED',
    liveModeReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
    contractsChecked: ['MDC-D3/1#L-10', 'MDC-D7/1#D7-LN1'],
    nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
    d3NonNatalAuthorized: false,
    d5BorrowingHold: D5_BORROWING_HOLD,
    tamBan: rawThreePlates
      ? {
          THIEN_BAN: {
            ...rawThreePlates.THIEN_BAN,
            plateLayerRole: 'NATAL_THIEN_BAN',
          },
          DIA_BAN: {
            ...rawThreePlates.DIA_BAN,
            plateLayerRole: 'DAI_VAN_DIA_BAN',
          },
          NHAN_BAN: {
            ...rawThreePlates.NHAN_BAN,
            plateLayerRole: 'LUU_NIEN_NHAN_BAN',
          },
        }
      : null,
    inertThreePlateOverlay: profileTransformations.inertThreePlateOverlay,
    d3NonNatalGuard: profileTransformations.d3NonNatalGuard,
    profileTuHoaComparison: profileTransformations.profileTuHoaComparison,
  };

  const result = deepFreeze({
    ok: true,
    schemaVersion: TEMPORAL_PILOT_VERSION,
    temporalThreePlateSchema: TEMPORAL_THREE_PLATE_SCHEMA,
    status: pilotRes.status,
    reasonCode: pilotRes.reasonCode,
    ...TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    ...M7_HARD_PREDICTION_LOCKS,
    decisionOutcome: 'AI_NO_DECISION',
    defaultSchool: 'vn-tam-hop-default',
    presentation: PRESENTATION_LOCK,
    d5BorrowingHold: D5_BORROWING_HOLD,
    tieuVanHold: TIEU_VAN_HOLD,
    ageOrigin: pilotRes.ageOrigin ?? 'VIEW_DATE_DERIVED',
    contradictionPreservation: true,
    temporalIntelligenceSummary: pilotRes.temporalIntelligenceSummary,
    ...(pilotRes.multiPlateDiagnostic !== undefined ? { multiPlateDiagnostic: pilotRes.multiPlateDiagnostic } : {}),
    chartDigest: pilotRes.chartDigest,
    view: pilotRes.view,
    rejectedRequests,
    hardPredictionAndScoringLocks: {
      ...M7_HARD_PREDICTION_LOCKS,
      rejectedRequestsCount: rejectedRequests.length,
      rejectedRequests,
    },
    fiveTemporalLayers,
    schoolConventionSeparation,
    threePlateOverlay,
    unresolvedBoundaries,
  });

  const audit = auditTemporalThreePlateOutput(result);
  if (!audit.ok) {
    return closedM7VerificationFailure('BLOCKED', 'OUTPUT_AUDIT_FAILED', rejectedRequests);
  }

  return result;
}

export const evaluateM7TemporalVerification = verifyM7TemporalAuthorityAndConventions;

/**
 * Pure Phase 4 composition over the untouched Wave-26 `evaluateMultiPlateTemporalOverlay`.
 * Preserves `temporalMultiPlateOverlay.js` byte-identical to `origin/main` while evaluating
 * `trungChauRes`, `multiPlateRes` (with `locTuyKyTauOverlaps` / `locChuyenKyChains`), and
 * `wpqAllRes` for explicit `nominalAge` overrides inside the Đại Vận span and tagging `ageOrigin`.
 */
export function evaluatePhase4MultiPlateTemporalOverlay(rawChartOrBirth, rawViewDate, rawOptions = undefined) {
  if (arguments.length > 3) {
    return evaluateMultiPlateTemporalOverlay(null, null, null, null);
  }
  const base = evaluateMultiPlateTemporalOverlay(rawChartOrBirth, rawViewDate, rawOptions);
  if (!base || base.ok !== true || base.outcome === 'UNRESOLVED' || !base.view || !base.layers) {
    return base;
  }

  const hasExplicitNominalAge = Boolean(
    isPlainRecord(rawOptions) && Object.hasOwn(rawOptions, 'nominalAge') && rawOptions.nominalAge !== undefined,
  );
  const ageOrigin = hasExplicitNominalAge ? 'EXPLICIT_OVERRIDE' : 'VIEW_DATE_DERIVED';

  const rawBirthSource = isPlainRecord(rawChartOrBirth?.input) ? rawChartOrBirth.input : rawChartOrBirth;
  const birthInput = {
    year: rawBirthSource.year,
    month: rawBirthSource.month,
    day: rawBirthSource.day,
    hour: rawBirthSource.hour,
    gender: rawBirthSource.gender,
  };
  const viewDate = base.view.civilDate;
  const effectiveNominalAge = base.layers.DAI_VAN.nominalAge;
  const daiVanBoundsStatus = base.layers.DAI_VAN.boundsStatus;
  const isNominalAgeInDaiVanSpan = daiVanBoundsStatus === 'IN_RANGE';

  const cast = castLocalChart(birthInput);
  const chart = cast.normalizedChart;
  const { calendar: _cal, ...chartCore } = chart;
  const digest = chartDigest(chartCore);
  const evalCtx = createTemporalEvalContext({
    input: birthInput,
    chart,
    digest,
    viewDate,
  });

  const trungChauRes =
    isNominalAgeInDaiVanSpan && hasExplicitNominalAge
      ? evaluateTrungChauThreePlateOverlayWithContext(birthInput, viewDate, undefined, evalCtx)
      : null;
  const multiPlateRes = isNominalAgeInDaiVanSpan
    ? evaluateMultiPlatePhiTinhInteractionsForOverlay(
        chart,
        { viewDate, nominalAge: effectiveNominalAge },
        {},
        evalCtx,
      )
    : null;
  const wpqAllRes =
    isNominalAgeInDaiVanSpan && hasExplicitNominalAge
      ? evaluateAllWpqTemporalPredicates(birthInput, viewDate, {}, evalCtx)
      : null;

  const trungChauIsolated =
    hasExplicitNominalAge
      ? {
          schoolId: 'TRUNG_CHAU',
          overlayEvaluated: Boolean(trungChauRes?.ok && trungChauRes.status === 'EVALUATED_INERT_WITHHELD'),
          overlayStatus: trungChauRes?.status ?? daiVanBoundsStatus,
          adoption: 'NOT_ADOPTED_INERT',
          d5BorrowingHeld: true,
          threePlateAnchors: trungChauRes?.inertThreePlateOverlay
            ? {
                thienBanBranchId: trungChauRes.inertThreePlateOverlay.thienBan?.branchId ?? null,
                diaBanBranchId: trungChauRes.inertThreePlateOverlay.diaBan?.branchId ?? null,
                nhanBanBranchId: trungChauRes.inertThreePlateOverlay.nhanBan?.branchId ?? null,
              }
            : null,
        }
      : base.schoolIsolation.TRUNG_CHAU;

  const bacPhaiIsolated = {
    schoolId: 'BAC_PHAI',
    multiPlateEvaluated: Boolean(multiPlateRes?.ok && multiPlateRes.status === 'EVALUATED_INERT_WITHHELD'),
    multiPlateStatus: multiPlateRes?.status ?? daiVanBoundsStatus,
    ageOrigin,
    adoption: 'NOT_ADOPTED_INERT',
    schoolsCompared: [...MULTI_PLATE_SCHOOL_IDS],
    songKyOverlapCount: multiPlateRes?.ok ? multiPlateRes.songKyOverlaps.length : 0,
    songLocOverlapCount: multiPlateRes?.ok ? multiPlateRes.songLocOverlaps.length : 0,
    tuHoaTriggerChainCount: multiPlateRes?.ok ? multiPlateRes.tuHoaTriggerChains.length : 0,
    locTuyKyTauCount: multiPlateRes?.ok
      ? multiPlateRes.crossSchoolComparison.referenceLocTuyKyTauOverlaps.length
      : 0,
    locChuyenKyChainCount: multiPlateRes?.ok
      ? multiPlateRes.crossSchoolComparison.referenceLocChuyenKyChains.length
      : 0,
    d3NonNatalRefused: true,
  };

  const composed = deepFreeze({
    ...base,
    view: {
      ...base.view,
      ageOrigin,
    },
    layers: {
      ...base.layers,
      DAI_VAN: {
        ...base.layers.DAI_VAN,
        ageOrigin,
      },
    },
    schoolIsolation: {
      ...base.schoolIsolation,
      TRUNG_CHAU: trungChauIsolated,
      BAC_PHAI: bacPhaiIsolated,
    },
    wpqContractSummary: {
      ...base.wpqContractSummary,
      allWpqEvaluated: isNominalAgeInDaiVanSpan
        ? (hasExplicitNominalAge ? Boolean(wpqAllRes?.ok) : base.wpqContractSummary.allWpqEvaluated)
        : false,
    },
  });

  if (datedEventProblems(composed).length > 0 || !auditTemporalThreePlateOutput(composed).ok) {
    return closedPilotFailure('BLOCKED', 'OUTPUT_AUDIT_FAILED');
  }
  return composed;
}
