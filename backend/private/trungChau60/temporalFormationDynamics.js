// Pure additive Layer-2/3 Private Temporal Formation Dynamics Engine (Phase F2).
// Strictly PRIVATE, INERT, and WITHHELD under `backend/private/trungChau60/`:
// - Consumes read-only `combo21TemporalPrototype.js`, `wave12FormationsExt.js`, `wave16FormationsExt.js`,
//   `formationsV3/evaluate.js` (including `FD-P3-28`), and `temporalMultiPlateOverlay.js`.
// - Evaluates structural interactions between active Dai Van / Luu Nien / Luu Thai Tue palace arrivals
//   and natal formations without ever auto-labelling Pha Cach, without netting polarity, and with
//   `combo_21` (Linh Xuong Da Vu) strictly gated under `D7_INTERPRETATION_NOT_ADOPTED` (`UNRESOLVED`).
// - Explicitly enforces `dauQuanInterpretationActive: false`, `nguyetHanInterpretationActive: false`,
//   and `datedEventPredictionsAllowed: false`.

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { DIA_CHI } from '../../src/engine/constants.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationBatch } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';
import {
  TEMPORAL_PRESENTATION,
  datedEventProblems,
} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { castLocalChart } from '../phiTinh/chartDigestLocal.js';
import {
  evaluateMultiPlateTemporalOverlay,
  evaluateNatalVsTemporalContradictions,
} from '../phiTinh/temporalMultiPlateOverlay.js';
import {
  COMBO21_CORE_STAR_IDS,
  COMBO21_MITIGATOR_STAR_IDS,
  COMBO21_THIN_TUAT_BRANCHES,
  evaluateCombo21LinhXuongDaVu,
} from './combo21TemporalPrototype.js';
import {
  WAVE12_FORMATION_CATALOG,
  evaluateAllWave12Formations,
} from './wave12FormationsExt.js';
import {
  WAVE16_FORMATION_CATALOG,
  evaluateAllWave16Formations,
} from './wave16FormationsExt.js';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));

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

export const TEMPORAL_FORMATION_DYNAMICS_SCHEMA = 'b3.private.trung-chau-temporal-formation-dynamics/1';

export const TEMPORAL_FORMATION_INTERACTION_STATES = Object.freeze([
  'NATAL_REINFORCED_IN_PERIOD',
  'TEMPORAL_FORMATION_TRIGGER_CANDIDATE',
  'TEMPORAL_DISRUPTION_SIGNAL',
  'CONTRADICTORY_NATAL_AND_TEMPORAL_EVIDENCE',
  'UNCERTAIN_TEMPORAL_BOUNDARY',
]);

export const TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: TEMPORAL_FORMATION_DYNAMICS_SCHEMA,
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
  autoPhaCachLabellingForbidden: true,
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
  'autoPhaCachApplied',
  'bookVerified',
  'bypassGates',
  'd2Adopted',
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

const ALLOWED_DYNAMICS_OPTION_KEYS = new Set([
  'authority',
  'nominalAge',
  'allowLateTySingleChartOverride',
]);

const LIVE_V3_STATUSES = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'CONTESTED']);
const LIVE_WAVE12_STATES = new Set(['THANH_CACH', 'BIEN_CACH', 'PHA_CACH_CONDITIONAL', 'PHA_CACH_BROKEN', 'CUU_GIAI_RESTORED']);
const LIVE_WAVE16_STATES = new Set(['DAC_CACH', 'PHA_CACH', 'BIEN_CACH', 'BINH_THUONG']);

const ADVERSE_NATAL_V3_FORMATION_IDS = new Set([
  'combo_28', // Phiem Thuy Dao Hoa (FD-P3-28)
  'combo_09',
  'combo_59',
  'combo_21',
]);

const CHART_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 2048,
  string: 65536,
  allowUndefined: true,
  truncate: false,
});

let cachedFormationSources = null;
function getFormationSources() {
  if (!cachedFormationSources) {
    cachedFormationSources = loadFormationSources(REPO_ROOT);
  }
  return cachedFormationSources;
}

function scanUnsafeOrSpoof(rawValue, { maxDepth = 12, allowAuthorityKey = false } = {}) {
  const spoofFound = [];
  const seen = new WeakSet();
  let unsafeReason = null;

  const walk = (node, depth, isTop) => {
    if (unsafeReason !== null) return;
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
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], depth + 1, false);
        if (unsafeReason !== null) return;
      }
      return;
    }

    if (!isPlainRecord(node)) {
      unsafeReason = 'NON_PLAIN_OBJECT_REJECTED';
      return;
    }

    const keys = Reflect.ownKeys(node);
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
        continue;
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

function validateDynamicsOptions(rawOptions) {
  if (rawOptions === undefined) {
    return { ok: true, options: {} };
  }
  const scan = scanUnsafeOrSpoof(rawOptions, { maxDepth: 6, allowAuthorityKey: true });
  if (!scan.ok) return scan;
  if (!isPlainRecord(rawOptions)) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  for (const k of Object.keys(rawOptions)) {
    if (!ALLOWED_DYNAMICS_OPTION_KEYS.has(k)) {
      return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY_REJECTED' };
    }
  }
  const clean = {};
  if (Object.hasOwn(rawOptions, 'authority')) clean.authority = rawOptions.authority;
  if (Object.hasOwn(rawOptions, 'nominalAge')) clean.nominalAge = rawOptions.nominalAge;
  if (Object.hasOwn(rawOptions, 'allowLateTySingleChartOverride')) {
    clean.allowLateTySingleChartOverride = rawOptions.allowLateTySingleChartOverride;
  }
  return { ok: true, options: clean };
}

function extractBirthInput(rawChartOrBirth) {
  const snap = snapshotData(rawChartOrBirth, CHART_SNAPSHOT_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) return null;
  const src = isPlainRecord(snap.value.input) ? snap.value.input : snap.value;
  if (
    !isPlainRecord(src)
    || ![src.year, src.month, src.day, src.hour, src.gender].every(Number.isSafeInteger)
    || (src.gender !== 1 && src.gender !== -1)
  ) {
    return null;
  }
  return {
    year: src.year,
    month: src.month,
    day: src.day,
    hour: src.hour,
    gender: src.gender,
  };
}

function buildClosedDynamics(outcome, dynamicsState, reasonCode, extra = {}) {
  return deepFreeze({
    ...TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS,
    ok: outcome !== 'BLOCKED',
    outcome,
    dynamicsState,
    reasonCode,
    presentation: TEMPORAL_PRESENTATION,
    uncertaintyDegradation: extra.uncertaintyDegradation ?? null,
    scope004D7Ln1Authority: extra.scope004D7Ln1Authority ?? null,
    fdP328Summary: null,
    combo21Dynamics: null,
    natalFormationCounts: null,
    interactions: extra.interactions ?? [],
    countsByInteractionState: extra.countsByInteractionState ?? Object.fromEntries(
      TEMPORAL_FORMATION_INTERACTION_STATES.map((s) => [s, 0]),
    ),
    contradictions: null,
    ...extra,
  });
}

function collectArrivalsAtBranch(branchId, overlay) {
  const rel = branchIndexRelations(branchId);
  const triadSet = new Set([branchId, rel.xungChieu, ...rel.tamHop]);

  const dv1 = overlay.layers.DAI_VAN.dv1Candidate;
  const dv4 = overlay.layers.DAI_VAN.dv4Candidate;
  const ltt = overlay.layers.LUU_NIEN.luuThaiTuePointer;
  const tv3 = overlay.layers.TIEU_VAN.tv3Candidate;
  const annualStars = overlay.layers.LUU_NIEN.annualStarCandidates ?? {};

  const directPeriodArrivals = [];
  const geometryPeriodContacts = [];

  const checkPointer = (label, pointerBranchId) => {
    if (!Number.isSafeInteger(pointerBranchId)) return;
    if (pointerBranchId === branchId) {
      directPeriodArrivals.push(label);
    } else if (triadSet.has(pointerBranchId)) {
      geometryPeriodContacts.push({ pointer: label, relation: pointerBranchId === rel.xungChieu ? 'XUNG_CHIEU' : 'TAM_HOP', branchId: pointerBranchId });
    }
  };

  checkPointer('DAI_VAN_DV1', dv1?.branchId);
  checkPointer('DAI_VAN_DV4', dv4?.branchId);
  checkPointer('LUU_THAI_TUE_LN1', ltt?.branchId);
  checkPointer('TIEU_VAN_TV3', tv3?.branchId);

  const reinforcingArrivals = [];
  const disruptiveArrivals = [];

  if (annualStars.luuLocTon === branchId) reinforcingArrivals.push('LUU_LOC_TON_DIRECT');
  if (annualStars.luuThienMa === branchId) reinforcingArrivals.push('LUU_THIEN_MA_PROPOSED_DIRECT');
  if (annualStars.thienDuc === branchId) reinforcingArrivals.push('ANNUAL_THIEN_DUC_UNADOPTED');
  if (annualStars.nguyetDuc === branchId) reinforcingArrivals.push('ANNUAL_NGUYET_DUC_UNADOPTED');

  if (annualStars.luuKinhDuong === branchId) disruptiveArrivals.push('LUU_KINH_DUONG_DIRECT');
  if (annualStars.luuDaLa === branchId) disruptiveArrivals.push('LUU_DA_LA_DIRECT');
  if (annualStars.luuTangMon === branchId) disruptiveArrivals.push('LUU_TANG_MON_DIRECT');
  if (annualStars.luuBachHo === branchId) disruptiveArrivals.push('LUU_BACH_HO_DIRECT');

  // Modern Dai Van mutagens (explicitly tagged UNADOPTED_CANDIDATE)
  for (const m of dv4?.mutagens ?? []) {
    // Match by natal palace function/branch if present
    const mPalaceId = Number(m.palaceId);
    if (mPalaceId === branchId) {
      if (m.mutagenId === 'hoa_ky') {
        disruptiveArrivals.push(`DAI_VAN_HOA_KY_CANDIDATE:${m.sourceStarId}`);
      } else {
        reinforcingArrivals.push(`DAI_VAN_${String(m.mutagenId).toUpperCase()}_CANDIDATE:${m.sourceStarId}`);
      }
    }
  }

  return {
    directPeriodArrivals: uniqueSorted(directPeriodArrivals),
    geometryPeriodContacts,
    reinforcingArrivals: uniqueSorted(reinforcingArrivals),
    disruptiveArrivals: uniqueSorted(disruptiveArrivals),
  };
}

function classifyInteractionState({ natalPolarity, arrivals }) {
  const hasDirectPeriod = arrivals.directPeriodArrivals.length > 0;
  const hasReinforcing = arrivals.reinforcingArrivals.length > 0;
  const hasDisruptive = arrivals.disruptiveArrivals.length > 0;

  if (hasReinforcing && hasDisruptive) {
    return 'CONTRADICTORY_NATAL_AND_TEMPORAL_EVIDENCE';
  }
  if (natalPolarity === 'FAVOURABLE' && hasDisruptive) {
    return 'TEMPORAL_DISRUPTION_SIGNAL';
  }
  if (natalPolarity === 'UNFAVOURABLE' && hasReinforcing) {
    return 'CONTRADICTORY_NATAL_AND_TEMPORAL_EVIDENCE';
  }
  if (natalPolarity === 'UNFAVOURABLE' && (hasDirectPeriod || hasDisruptive)) {
    return 'TEMPORAL_FORMATION_TRIGGER_CANDIDATE';
  }
  if (hasDirectPeriod && hasReinforcing) {
    return 'NATAL_REINFORCED_IN_PERIOD';
  }
  if (hasDirectPeriod) {
    return 'TEMPORAL_FORMATION_TRIGGER_CANDIDATE';
  }
  if (hasDisruptive) {
    return 'TEMPORAL_DISRUPTION_SIGNAL';
  }
  if (hasReinforcing) {
    return 'NATAL_REINFORCED_IN_PERIOD';
  }
  return null;
}

function evaluateCombo21Dynamics(chart, overlay) {
  const dv1BranchId = overlay.layers.DAI_VAN.dv1Candidate.branchId;
  const dv4BranchId = overlay.layers.DAI_VAN.dv4Candidate.branchId;
  const lttBranchId = overlay.layers.LUU_NIEN.luuThaiTuePointer.branchId;
  const annualStars = overlay.layers.LUU_NIEN.annualStarCandidates ?? {};

  // Always invoke the canonical isolated prototype with default options to verify D7_NOT_ADOPTED lock.
  const prototypeDefaultRes = evaluateCombo21LinhXuongDaVu(chart, {
    ...(Number.isSafeInteger(dv4BranchId) ? { daiVanBranchId: dv4BranchId } : {}),
    ...(Number.isSafeInteger(lttBranchId) ? { luuNienBranchId: lttBranchId } : {}),
    viewYear: overlay.view.viewingLunarYear,
    nominalAge: overlay.view.nominalAge,
  });

  // Structural arrival inspection on Thin (5) and Tuat (11) palaces (W1 G:72 限至 mechanics)
  const palaceByBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
  const branchInspections = COMBO21_THIN_TUAT_BRANCHES.map((branchId) => {
    const rel = branchIndexRelations(branchId);
    const triadBranches = [branchId, rel.xungChieu, ...rel.tamHop];
    const directStars = new Set((palaceByBranch.get(branchId)?.stars ?? []).map((s) => s.starId).filter(Boolean));
    const triadStars = new Set(
      triadBranches.flatMap((b) => (palaceByBranch.get(b)?.stars ?? []).map((s) => s.starId).filter(Boolean)),
    );
    const coreInDirect = COMBO21_CORE_STAR_IDS.filter((sid) => directStars.has(sid));
    const coreInTriad = COMBO21_CORE_STAR_IDS.filter((sid) => triadStars.has(sid));
    const mitigatorsInTriad = COMBO21_MITIGATOR_STAR_IDS.filter((sid) => triadStars.has(sid));

    const periodArriving = [];
    if (dv1BranchId === branchId) periodArriving.push('DAI_VAN_DV1');
    if (dv4BranchId === branchId) periodArriving.push('DAI_VAN_DV4');
    if (lttBranchId === branchId) periodArriving.push('LUU_THAI_TUE_LN1');

    const annualDaLaArrives = annualStars.luuDaLa === branchId;
    const annualLocTonArrives = annualStars.luuLocTon === branchId;
    const structuralArrivalDetected = periodArriving.length > 0 && (coreInTriad.length >= 2 || annualDaLaArrives);

    return {
      branchId,
      branchName: DIA_CHI[branchId],
      natalFunctionId: palaceByBranch.get(branchId)?.functionId ?? null,
      coreStarsDirect: coreInDirect,
      coreStarsInTriad: coreInTriad,
      mitigatorsInTriad,
      periodArriving,
      annualDaLaArrives,
      annualLocTonArrives,
      structuralArrivalDetected,
    };
  });

  const anyArrival = branchInspections.some((b) => b.structuralArrivalDetected);
  const anyMitigator = branchInspections.some((b) => b.mitigatorsInTriad.length > 0);

  return {
    combinationId: 'combo_21',
    name: 'Linh Xương Đà Vũ',
    prototypeDefaultState: prototypeDefaultRes.state,
    prototypeDefaultReasonCode: prototypeDefaultRes.reasonCode,
    effectiveResolution: 'UNRESOLVED',
    gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
    structuralCandidateState: anyArrival
      ? (anyMitigator ? 'CONTRADICTORY_NATAL_AND_TEMPORAL_EVIDENCE' : 'TEMPORAL_FORMATION_TRIGGER_CANDIDATE')
      : null,
    thinTuatInspections: branchInspections,
    autoPhaCachApplied: false,
    interpretationAllowed: false,
    definitePersonalPredictionAllowed: false,
  };
}

/**
 * Evaluates general temporal formation activation, disruption, and rescue across natal
 * `formationsV3` (including `FD-P3-28`), `wave12FormationsExt`, `wave16FormationsExt`, and
 * `combo_21` (*Linh Xương Đà Vũ*), propagating calendar/hour uncertainty fail-closed.
 */
export function evaluateTemporalFormationDynamics(rawChartOrBirth, rawViewDate, rawOptions = undefined) {
  if (arguments.length > 3) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', 'EXTRA_ARGUMENTS_FORBIDDEN');
  }

  const optRes = validateDynamicsOptions(rawOptions);
  if (!optRes.ok) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', optRes.reasonCode, {
      ...(optRes.spoofKeys?.length ? { rejectedSpoofKeys: optRes.spoofKeys } : {}),
    });
  }

  const chartScan = scanUnsafeOrSpoof(rawChartOrBirth, { maxDepth: 12 });
  if (!chartScan.ok) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', chartScan.reasonCode, {
      ...(chartScan.spoofKeys.length ? { rejectedSpoofKeys: chartScan.spoofKeys } : {}),
    });
  }

  const viewScan = scanUnsafeOrSpoof(rawViewDate, { maxDepth: 6 });
  if (!viewScan.ok) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', viewScan.reasonCode, {
      ...(viewScan.spoofKeys.length ? { rejectedSpoofKeys: viewScan.spoofKeys } : {}),
    });
  }

  // Step 1: Delegate to multi-plate temporal overlay (enforces uncertainty degradation + Scope-004 awareness).
  const overlay = evaluateMultiPlateTemporalOverlay(rawChartOrBirth, rawViewDate, optRes.options);
  if (overlay.outcome === 'BLOCKED') {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', overlay.reasonCode, {
      uncertaintyDegradation: overlay.uncertaintyDegradation,
      scope004D7Ln1Authority: overlay.scope004D7Ln1Authority,
    });
  }

  if (overlay.outcome === 'UNRESOLVED' && overlay.layers === null) {
    const boundaryInteraction = {
      interactionId: 'TEMPORAL_BOUNDARY:UNCERTAIN',
      sourceCatalog: 'CALENDAR_AND_HOUR_GATE',
      formationId: null,
      definitionId: null,
      state: 'UNCERTAIN_TEMPORAL_BOUNDARY',
      effectiveResolution: 'UNRESOLVED',
      gateReasonCode: overlay.reasonCode ?? 'UNCERTAIN_TEMPORAL_BOUNDARY',
      reasonCodes: [...(overlay.uncertaintyDegradation?.reasonCodes ?? [])],
      autoPhaCachApplied: false,
      interpretationAllowed: false,
    };
    const counts = Object.fromEntries(TEMPORAL_FORMATION_INTERACTION_STATES.map((s) => [s, 0]));
    counts.UNCERTAIN_TEMPORAL_BOUNDARY = 1;
    return buildClosedDynamics('UNRESOLVED', 'UNCERTAIN_TEMPORAL_BOUNDARY', overlay.reasonCode, {
      uncertaintyDegradation: overlay.uncertaintyDegradation,
      scope004D7Ln1Authority: overlay.scope004D7Ln1Authority,
      interactions: [boundaryInteraction],
      countsByInteractionState: counts,
    });
  }

  const birthInput = extractBirthInput(rawChartOrBirth);
  if (!birthInput) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', 'INVALID_BIRTH_INPUT', {
      uncertaintyDegradation: overlay.uncertaintyDegradation,
      scope004D7Ln1Authority: overlay.scope004D7Ln1Authority,
    });
  }
  const chart = castLocalChart(birthInput).normalizedChart;
  const palaceByFunction = new Map(chart.palaces.map((p) => [p.functionId, p]));
  const thanPalace = chart.palaces.find((p) => p.isThan === true) ?? null;

  // Step 2: Evaluate read-only natal formations (formationsV3 + wave12 + wave16).
  const preparedV3 = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
  const v3Batch = preparedV3.valid
    ? evaluateFormationBatch(
        TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId),
        preparedV3.handle,
        { sources: getFormationSources() },
      )
    : { valid: false, results: [] };

  const wave12Batch = evaluateAllWave12Formations(chart);
  const wave16Batch = evaluateAllWave16Formations(chart);

  const interactions = [];
  const natalContradictionSignals = [];
  const periodContradictionSignals = [];

  // Process formationsV3 (including FD-P3-28)
  let fdP328Summary = null;
  const defById = new Map(TRUSTED_FORMATION_DEFINITIONS.map((d) => [d.definitionId, d]));
  const liveV3Results = (v3Batch.results ?? []).filter((r) => LIVE_V3_STATUSES.has(r.status));

  for (const res of v3Batch.results ?? []) {
    const def = defById.get(res.definitionId);
    const anchors = def?.anchors ?? ['menh'];
    const isFdP328 = res.definitionId === 'FD-P3-28';

    if (isFdP328) {
      const menhBranchId = palaceByFunction.get('menh')?.branchId ?? null;
      const arrivals = Number.isSafeInteger(menhBranchId)
        ? collectArrivalsAtBranch(menhBranchId, overlay)
        : null;
      fdP328Summary = {
        definitionId: 'FD-P3-28',
        formationId: def?.formationId ?? 'combo_28',
        name: def?.name ?? 'Phiếm Thủy Đào Hoa',
        natalStatus: res.status,
        anchors: [...anchors],
        menhBranchId,
        arrivals,
        effectiveResolution: 'UNRESOLVED',
        gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
        autoPhaCachApplied: false,
        interpretationAllowed: false,
      };
    }

    if (!LIVE_V3_STATUSES.has(res.status)) continue;

    const natalPolarity = ADVERSE_NATAL_V3_FORMATION_IDS.has(res.formationId) ? 'UNFAVOURABLE' : 'FAVOURABLE';
    for (const anchor of anchors) {
      const anchorPalace = anchor === 'than' ? thanPalace : palaceByFunction.get(anchor);
      if (!anchorPalace) continue;
      const arrivals = collectArrivalsAtBranch(anchorPalace.branchId, overlay);
      const state = classifyInteractionState({ natalPolarity, arrivals });
      if (!state) continue;

      interactions.push({
        interactionId: `V3:${res.definitionId}:${anchor}`,
        sourceCatalog: 'formationsV3',
        definitionId: res.definitionId,
        formationId: res.formationId,
        name: def?.name ?? res.formationId,
        natalStatus: res.status,
        anchorFunctionId: anchor,
        anchorBranchId: anchorPalace.branchId,
        anchorBranchName: DIA_CHI[anchorPalace.branchId],
        state,
        directPeriodArrivals: arrivals.directPeriodArrivals,
        geometryPeriodContacts: arrivals.geometryPeriodContacts,
        reinforcingArrivals: arrivals.reinforcingArrivals,
        disruptiveArrivals: arrivals.disruptiveArrivals,
        effectiveResolution: 'UNRESOLVED',
        gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
        autoPhaCachApplied: false,
        requiresSourceBackedBreakRule: state === 'TEMPORAL_DISRUPTION_SIGNAL',
        interpretationAllowed: false,
      });

      natalContradictionSignals.push({
        signalId: `NATAL_FORM:V3:${res.definitionId}`,
        layer: 'NATAL',
        palaceFunctionId: anchorPalace.functionId,
        branchId: anchorPalace.branchId,
        starId: null,
        polarity: natalPolarity,
        category: 'NATAL_FORMATION',
        schoolId: 'NAM_PHAI_QUANSHU',
        summaryCode: res.status,
      });
      if (arrivals.disruptiveArrivals.length > 0) {
        periodContradictionSignals.push({
          signalId: `PERIOD_DISRUPT:V3:${res.definitionId}`,
          layer: 'LUU_NIEN',
          palaceFunctionId: anchorPalace.functionId,
          branchId: anchorPalace.branchId,
          starId: null,
          polarity: 'UNFAVOURABLE',
          category: 'TEMPORAL_FORMATION_DISRUPTION_CANDIDATE',
          schoolId: 'MULTI_PLATE_CANDIDATE',
          summaryCode: arrivals.disruptiveArrivals[0],
        });
      }
      if (arrivals.reinforcingArrivals.length > 0) {
        periodContradictionSignals.push({
          signalId: `PERIOD_REINFORCE:V3:${res.definitionId}`,
          layer: 'LUU_NIEN',
          palaceFunctionId: anchorPalace.functionId,
          branchId: anchorPalace.branchId,
          starId: null,
          polarity: 'FAVOURABLE',
          category: 'TEMPORAL_FORMATION_REINFORCEMENT_CANDIDATE',
          schoolId: 'MULTI_PLATE_CANDIDATE',
          summaryCode: arrivals.reinforcingArrivals[0],
        });
      }
    }
  }

  // Process wave12FormationsExt
  const liveWave12 = (wave12Batch.results ?? []).filter((r) => LIVE_WAVE12_STATES.has(r.state));
  for (const r of liveWave12) {
    const anchorBranchId = r.targetBranchId ?? r.menhBranchId;
    if (!Number.isSafeInteger(anchorBranchId)) continue;
    const arrivals = collectArrivalsAtBranch(anchorBranchId, overlay);
    const natalPolarity = r.state === 'PHA_CACH_BROKEN' ? 'UNFAVOURABLE' : 'FAVOURABLE';
    const state = classifyInteractionState({ natalPolarity, arrivals });
    if (!state) continue;

    interactions.push({
      interactionId: `W12:${r.formationKey}:${r.targetAnchor ?? 'menh'}`,
      sourceCatalog: 'wave12FormationsExt',
      definitionId: r.formationKey,
      formationId: r.combinationId,
      name: r.name,
      natalStatus: r.state,
      anchorFunctionId: r.targetAnchor ?? 'menh',
      anchorBranchId,
      anchorBranchName: DIA_CHI[anchorBranchId],
      state,
      directPeriodArrivals: arrivals.directPeriodArrivals,
      geometryPeriodContacts: arrivals.geometryPeriodContacts,
      reinforcingArrivals: arrivals.reinforcingArrivals,
      disruptiveArrivals: arrivals.disruptiveArrivals,
      effectiveResolution: 'UNRESOLVED',
      gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
      autoPhaCachApplied: false,
      requiresSourceBackedBreakRule: state === 'TEMPORAL_DISRUPTION_SIGNAL',
      interpretationAllowed: false,
    });
  }

  // Process wave16FormationsExt
  const wave16Values = Object.values(wave16Batch.results ?? {});
  const liveWave16 = wave16Values.filter((r) => LIVE_WAVE16_STATES.has(r.state));
  const menhPalace = palaceByFunction.get('menh');
  for (const r of liveWave16) {
    if (!menhPalace) continue;
    const arrivals = collectArrivalsAtBranch(menhPalace.branchId, overlay);
    const natalPolarity = r.state === 'PHA_CACH' ? 'UNFAVOURABLE' : 'FAVOURABLE';
    const state = classifyInteractionState({ natalPolarity, arrivals });
    if (!state) continue;

    interactions.push({
      interactionId: `W16:${r.formationKey}:menh`,
      sourceCatalog: 'wave16FormationsExt',
      definitionId: r.formationKey,
      formationId: r.combinationId,
      name: r.name,
      natalStatus: r.state,
      anchorFunctionId: 'menh',
      anchorBranchId: menhPalace.branchId,
      anchorBranchName: DIA_CHI[menhPalace.branchId],
      state,
      directPeriodArrivals: arrivals.directPeriodArrivals,
      geometryPeriodContacts: arrivals.geometryPeriodContacts,
      reinforcingArrivals: arrivals.reinforcingArrivals,
      disruptiveArrivals: arrivals.disruptiveArrivals,
      effectiveResolution: 'UNRESOLVED',
      gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
      autoPhaCachApplied: false,
      requiresSourceBackedBreakRule: state === 'TEMPORAL_DISRUPTION_SIGNAL',
      interpretationAllowed: false,
    });
  }

  // Step 3: Evaluate combo_21 (Linh Xuong Da Vu) strictly gated under D7_INTERPRETATION_NOT_ADOPTED.
  const combo21Dynamics = evaluateCombo21Dynamics(chart, overlay);
  if (combo21Dynamics.structuralCandidateState !== null) {
    interactions.push({
      interactionId: 'COMBO21:LINH_XUONG_DA_VU:THIN_TUAT',
      sourceCatalog: 'combo21TemporalPrototype',
      definitionId: 'combo_21',
      formationId: 'combo_21',
      name: combo21Dynamics.name,
      natalStatus: 'TEMPORAL_TRIGGER_GATED',
      anchorFunctionId: null,
      anchorBranchId: null,
      anchorBranchName: 'Thìn/Tuất',
      state: combo21Dynamics.structuralCandidateState,
      directPeriodArrivals: uniqueSorted(combo21Dynamics.thinTuatInspections.flatMap((i) => i.periodArriving)),
      geometryPeriodContacts: [],
      reinforcingArrivals: [],
      disruptiveArrivals: combo21Dynamics.thinTuatInspections.some((i) => i.annualDaLaArrives)
        ? ['LUU_DA_LA_DIRECT']
        : [],
      effectiveResolution: 'UNRESOLVED',
      gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
      autoPhaCachApplied: false,
      requiresSourceBackedBreakRule: true,
      interpretationAllowed: false,
    });
  }

  // Propagate non-blocking leap-month uncertainty notice if present.
  if (overlay.uncertaintyDegradation?.degradationState === 'UNRESOLVED') {
    interactions.push({
      interactionId: 'TEMPORAL_BOUNDARY:LEAP_OR_CONVENTION_UNCERTAIN',
      sourceCatalog: 'CALENDAR_AND_HOUR_GATE',
      definitionId: null,
      formationId: null,
      name: 'Calendar or Leap-Month Boundary Uncertainty',
      natalStatus: 'UNRESOLVED',
      anchorFunctionId: null,
      anchorBranchId: null,
      anchorBranchName: null,
      state: 'UNCERTAIN_TEMPORAL_BOUNDARY',
      directPeriodArrivals: [],
      geometryPeriodContacts: [],
      reinforcingArrivals: [],
      disruptiveArrivals: [],
      effectiveResolution: 'UNRESOLVED',
      gateReasonCode: overlay.uncertaintyDegradation.reasonCodes[0] ?? 'UNCERTAIN_TEMPORAL_BOUNDARY',
      autoPhaCachApplied: false,
      requiresSourceBackedBreakRule: false,
      interpretationAllowed: false,
    });
  }

  const countsByInteractionState = Object.fromEntries(
    TEMPORAL_FORMATION_INTERACTION_STATES.map((s) => [s, 0]),
  );
  for (const item of interactions) {
    if (Object.hasOwn(countsByInteractionState, item.state)) {
      countsByInteractionState[item.state] += 1;
    }
  }

  const contradictions = evaluateNatalVsTemporalContradictions(
    natalContradictionSignals,
    periodContradictionSignals,
  );

  const primaryDynamicsState =
    countsByInteractionState.UNCERTAIN_TEMPORAL_BOUNDARY > 0
      ? 'UNCERTAIN_TEMPORAL_BOUNDARY'
      : countsByInteractionState.CONTRADICTORY_NATAL_AND_TEMPORAL_EVIDENCE > 0
        ? 'CONTRADICTORY_NATAL_AND_TEMPORAL_EVIDENCE'
        : countsByInteractionState.TEMPORAL_DISRUPTION_SIGNAL > 0
          ? 'TEMPORAL_DISRUPTION_SIGNAL'
          : countsByInteractionState.TEMPORAL_FORMATION_TRIGGER_CANDIDATE > 0
            ? 'TEMPORAL_FORMATION_TRIGGER_CANDIDATE'
            : countsByInteractionState.NATAL_REINFORCED_IN_PERIOD > 0
              ? 'NATAL_REINFORCED_IN_PERIOD'
              : 'NO_ACTIVE_FORMATION_ARRIVAL';

  const payload = {
    ...TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS,
    ok: true,
    outcome: overlay.outcome,
    dynamicsState: primaryDynamicsState,
    reasonCode: overlay.reasonCode,
    view: overlay.view,
    presentation: TEMPORAL_PRESENTATION,
    scope004D7Ln1Authority: overlay.scope004D7Ln1Authority,
    uncertaintyDegradation: overlay.uncertaintyDegradation,
    fdP328Summary,
    combo21Dynamics,
    natalFormationCounts: {
      formationsV3CatalogCount: TRUSTED_FORMATION_DEFINITIONS.length,
      formationsV3LiveCount: liveV3Results.length,
      wave12CatalogCount: WAVE12_FORMATION_CATALOG.length,
      wave12LiveCount: liveWave12.length,
      wave16CatalogCount: WAVE16_FORMATION_CATALOG.length,
      wave16LiveCount: liveWave16.length,
    },
    interactions,
    countsByInteractionState,
    contradictions,
  };

  if (datedEventProblems(payload).length > 0) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', 'DATED_EVENT_CLAIM_REFUSED', {
      uncertaintyDegradation: overlay.uncertaintyDegradation,
      scope004D7Ln1Authority: overlay.scope004D7Ln1Authority,
    });
  }

  return deepFreeze(payload);
}
