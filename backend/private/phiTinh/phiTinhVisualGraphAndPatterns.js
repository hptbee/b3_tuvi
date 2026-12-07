// Private Layer-3 Phase D3: Visualizable Phi Tinh Graph DTO + Lộc Chuyển Kỵ / Pháp Tượng / Xuyến Liên Evaluators.
// Pure additive ESM module under backend/private/phiTinh/: consumes flyingAndGraph.js, cyclesAndRelations.js,
// and songLocAndSongKyContracts.js; strictly INERT/WITHHELD, zero public exposure, zero topology-only semantic inference.
import { createHash } from 'node:crypto';
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { TU_HOA_SLOTS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { castLocalChart, chartDigestLocal } from './chartDigestLocal.js';
import { EXTENDED_TU_HOA_PROFILES } from './crossSchoolTuHoaMatrixExt.js';
import {
  KHAM_THIEN_18_CORE_STAR_IDS,
  PHI_TINH_MODES,
  buildPhiHoaGraph,
} from './flyingAndGraph.js';
import {
  analyzePhiHoaStructuralRelations,
  classifyTuHoaRelations,
  detectLocTuyKyTau,
  oppositeBranch17,
} from './cyclesAndRelations.js';
import {
  evaluateNatalStaticSongLocAndKyAntecedents,
  evaluateSongLocAndSongKyContract,
} from './songLocAndSongKyContracts.js';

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

function canonicalValue(value) {
  if (value === null || typeof value === 'object') {
    if (value === null) return null;
    if (Array.isArray(value)) return value.map(canonicalValue);
    const keys = Object.keys(value).sort();
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      out[keys[i]] = canonicalValue(value[keys[i]]);
    }
    return out;
  }
  return value;
}

function sha256Canonical(value) {
  return createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');
}

export const PHI_TINH_VISUAL_GRAPH_SCHEMA = 'b3.private.phi-tinh.visual-graph-and-patterns/1';

export const PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: PHI_TINH_VISUAL_GRAPH_SCHEMA,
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
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  runtimeActivated: false,
  expertVerified: false,
  topologyAloneNeverInfersSemanticClaim: true,
});

const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);
const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
  'activateTemporal',
  'adopted',
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'bypassGovernance',
  'd3Adopted',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'editorialApproved',
  'editorialRelease',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'httpRoutes',
  'interpretationAllowed',
  'netting',
  'overrideNamPhai',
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

const CHART_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 2048,
  string: 16384,
  allowUndefined: true,
  truncate: false,
});

const OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 512,
  depth: 8,
  keys: 64,
  string: 512,
  allowUndefined: true,
  truncate: false,
});

const DEFAULT_EDGE_WITNESS_LOCATORS = Object.freeze([
  'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json#WN-06',
  'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json#WN-09',
  'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemD_bacPhaiKhamThienVaPhiTinh',
]);

function isSpoofedValue(key, value) {
  if (!SPOOF_KEYS.has(key) || value === undefined) return false;
  if (key === 'publication' || key === 'editorialRelease') return value !== 'WITHHELD';
  if (key === 'sourceAuthentication' || key === 'rights') return value !== 'UNRESOLVED';
  if (key === 'winner' || key === 'winnerProfileId') return value !== null;
  if (key === 'scoring') return value !== 'NONE';
  if (key === 'temporalActivation') {
    return value !== 'INERT_RESEARCH_SPEC_ONLY' && value !== 'BLOCKED_UNADOPTED';
  }
  return value !== false;
}

function scanSafeInput(raw, maxDepth = 12, maxNodes = 32768) {
  const spoofed = [];
  const activeStack = new WeakSet();
  let failureReason = null;
  let visitedNodes = 0;

  const walk = (node, depth) => {
    if (failureReason !== null) return;
    visitedNodes += 1;
    if (visitedNodes > maxNodes) {
      failureReason = 'INPUT_NODE_LIMIT_EXCEEDED';
      return;
    }
    if (depth > maxDepth) {
      failureReason = 'INPUT_DEPTH_EXCEEDED';
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (types.isProxy(node)) {
      failureReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
      return;
    }
    if (activeStack.has(node)) {
      failureReason = 'CIRCULAR_INPUT_REJECTED';
      return;
    }
    activeStack.add(node);
    if (Array.isArray(node)) {
      if (node.length > maxNodes) {
        activeStack.delete(node);
        failureReason = 'INPUT_NODE_LIMIT_EXCEEDED';
        return;
      }
      if (Reflect.ownKeys(node).length !== node.length + 1) {
        activeStack.delete(node);
        failureReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
        return;
      }
      for (let i = 0; i < node.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(node, String(i));
        if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
          activeStack.delete(node);
          failureReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
          return;
        }
        walk(desc.value, depth + 1);
        if (failureReason !== null) {
          activeStack.delete(node);
          return;
        }
      }
      activeStack.delete(node);
      return;
    }
    if (!isPlainRecord(node)) {
      activeStack.delete(node);
      failureReason = 'NON_PLAIN_OBJECT_REJECTED';
      return;
    }
    const ownKeys = Reflect.ownKeys(node);
    if (ownKeys.length > 2048) {
      activeStack.delete(node);
      failureReason = 'INPUT_KEY_LIMIT_EXCEEDED';
      return;
    }
    for (const key of ownKeys) {
      if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
        activeStack.delete(node);
        failureReason = 'FORBIDDEN_KEY_REJECTED';
        return;
      }
      const desc = Object.getOwnPropertyDescriptor(node, key);
      if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
        activeStack.delete(node);
        failureReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
        return;
      }
      if (isSpoofedValue(key, desc.value)) {
        spoofed.push(key);
      }
      walk(desc.value, depth + 1);
      if (failureReason !== null) {
        activeStack.delete(node);
        return;
      }
    }
    activeStack.delete(node);
  };

  walk(raw, 0);
  if (failureReason !== null) {
    return { ok: false, reasonCode: failureReason, spoofedKeys: [] };
  }
  if (spoofed.length > 0) {
    return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN', spoofedKeys: [...new Set(spoofed)].sort() };
  }
  return { ok: true, spoofedKeys: [] };
}

function failClosed(operation, status, reasonCode, extra = {}) {
  return deepFreeze({
    ...PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    ok: false,
    operation,
    status,
    reasonCode,
    ...extra,
  });
}

function resolveChartInput(rawChartOrBirth) {
  const scan = scanSafeInput(rawChartOrBirth, 14);
  if (!scan.ok) {
    return { ok: false, status: 'BLOCKED', reasonCode: scan.reasonCode, spoofedKeys: scan.spoofedKeys };
  }
  const snap = snapshotData(rawChartOrBirth, CHART_SNAPSHOT_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  const val = snap.value;

  if (
    val.lunarYearUncertain === true ||
    val.calendarBoundaryUncertain === true ||
    val.provenance?.lunarYearUncertain === true ||
    val.provenance?.calendarBoundaryUncertain === true ||
    val.lunar?.yearBoundaryUncertain === true ||
    val.lunar?.lunarYearUncertain === true
  ) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
  }

  const isBirthTuple =
    Object.hasOwn(val, 'day') &&
    Object.hasOwn(val, 'month') &&
    Object.hasOwn(val, 'year') &&
    Object.hasOwn(val, 'hour') &&
    Object.hasOwn(val, 'gender') &&
    !Object.hasOwn(val, 'palaces');

  if (isBirthTuple) {
    if (
      Object.keys(val).length !== 5 ||
      ![val.day, val.month, val.year, val.hour, val.gender].every(Number.isSafeInteger) ||
      ![1, -1].includes(val.gender) ||
      val.hour < 0 ||
      val.hour > 23
    ) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT', spoofedKeys: [] };
    }
    if (isB3LunarYearUncertain({ day: val.day, month: val.month, year: val.year })) {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
    }
    const b3 = convertB3({ day: val.day, month: val.month, year: val.year });
    if (!b3.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT', spoofedKeys: [] };
    }
    if (b3.calendar?.certainty !== 'COMPUTED') {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
    }
    const cast = castLocalChart(val);
    if (!cast?.normalizedChart?.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED', spoofedKeys: [] };
    }
    return { ok: true, chart: cast.normalizedChart, digest: chartDigestLocal(cast.normalizedChart) };
  }

  if (val.ok !== true || !Array.isArray(val.palaces) || val.palaces.length !== 12 || !isPlainRecord(val.lunar)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  if (isPlainRecord(val.input)) {
    const { day, month, year } = val.input;
    if (Number.isSafeInteger(day) && Number.isSafeInteger(month) && Number.isSafeInteger(year)) {
      if (isB3LunarYearUncertain({ day, month, year })) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
      }
      const b3 = convertB3({ day, month, year });
      if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
      }
    }
  }
  if (val.calendar?.certainty === 'BOUNDARY_UNCERTAIN') {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
  }
  if (
    (val.calendarCertainty !== undefined && val.calendarCertainty !== 'COMPUTED') ||
    (isPlainRecord(val.calendar) && val.calendar.certainty !== undefined && val.calendar.certainty !== 'COMPUTED')
  ) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
  }
  return { ok: true, chart: val, digest: chartDigestLocal(val) };
}

function profileWitnessLocators(tuHoaProfileId) {
  const ext = EXTENDED_TU_HOA_PROFILES[tuHoaProfileId];
  if (ext && Array.isArray(ext.witnessLocators)) {
    return [...new Set([...ext.witnessLocators, ...DEFAULT_EDGE_WITNESS_LOCATORS])];
  }
  if (tuHoaProfileId === 'bac-phai-kham-thien-18-star') {
    return [
      'docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/tuhoa-phitinh-executable-vectors.json#bac-phai-kham-thien-18-star',
      ...DEFAULT_EDGE_WITNESS_LOCATORS,
    ];
  }
  return [...DEFAULT_EDGE_WITNESS_LOCATORS];
}

function validateSemanticRuleBindings(rawBindings) {
  if (rawBindings === undefined || rawBindings === null) {
    return { ok: true, map: new Map() };
  }
  if (!isPlainRecord(rawBindings)) {
    return { ok: false, reasonCode: 'INVALID_SEMANTIC_RULE_BINDINGS' };
  }
  const map = new Map();
  for (const [edgeKey, binding] of Object.entries(rawBindings)) {
    if (
      !isPlainRecord(binding) ||
      typeof binding.ruleId !== 'string' ||
      binding.ruleId.length === 0 ||
      typeof binding.schoolId !== 'string' ||
      binding.schoolId.length === 0 ||
      typeof binding.epistemicClass !== 'string' ||
      binding.epistemicClass.length === 0
    ) {
      return { ok: false, reasonCode: 'INVALID_SEMANTIC_RULE_BINDINGS' };
    }
    map.set(edgeKey, {
      bindingStatus: 'EXPLICIT_SCHOOL_SEMANTIC_RULE_BOUND',
      ruleId: binding.ruleId,
      schoolId: binding.schoolId,
      epistemicClass: binding.epistemicClass,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      interpretationAllowed: false,
    });
  }
  return { ok: true, map };
}

// ============================================================================
// 1. Exported Capability A: buildVisualizablePhiTinhGraph(chart, options)
// ============================================================================

const ALLOWED_VISUAL_GRAPH_OPTIONS = new Set([
  'mode',
  'tuHoaProfileId',
  'strictDisputeMode',
  'semanticRuleBindings',
]);

export function buildVisualizablePhiTinhGraph(rawChartOrBirth, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 6);
  if (!optScan.ok) {
    return failClosed('BUILD_VISUALIZABLE_PHI_TINH_GRAPH', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
    return failClosed('BUILD_VISUALIZABLE_PHI_TINH_GRAPH', 'BLOCKED', 'INVALID_OPTIONS');
  }
  const opts = optSnap.value;
  for (const key of Object.keys(opts)) {
    if (!ALLOWED_VISUAL_GRAPH_OPTIONS.has(key)) {
      return failClosed('BUILD_VISUALIZABLE_PHI_TINH_GRAPH', 'BLOCKED', 'INVALID_OPTIONS');
    }
  }
  if (opts.strictDisputeMode !== undefined && typeof opts.strictDisputeMode !== 'boolean') {
    return failClosed('BUILD_VISUALIZABLE_PHI_TINH_GRAPH', 'BLOCKED', 'INVALID_OPTIONS');
  }
  const bindingCheck = validateSemanticRuleBindings(opts.semanticRuleBindings);
  if (!bindingCheck.ok) {
    return failClosed('BUILD_VISUALIZABLE_PHI_TINH_GRAPH', 'BLOCKED', bindingCheck.reasonCode);
  }

  const chartRes = resolveChartInput(rawChartOrBirth);
  if (!chartRes.ok) {
    return failClosed('BUILD_VISUALIZABLE_PHI_TINH_GRAPH', chartRes.status, chartRes.reasonCode, {
      ...(chartRes.spoofedKeys.length ? { spoofedKeys: chartRes.spoofedKeys } : {}),
    });
  }

  const { chart, digest } = chartRes;
  const mode = opts.mode ?? PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET;
  const tuHoaProfileId = opts.tuHoaProfileId ?? 'RUNTIME_ENGINE';
  const strictDisputeMode = opts.strictDisputeMode === true;

  const baseGraph = buildPhiHoaGraph(chart, {
    mode,
    tuHoaProfileId,
    strictDisputeMode,
  });

  if (!baseGraph.ok) {
    return failClosed(
      'BUILD_VISUALIZABLE_PHI_TINH_GRAPH',
      baseGraph.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED',
      baseGraph.reasonCode ?? 'PHI_HOA_GRAPH_FAILED',
      { chartDigest: digest },
    );
  }

  const laiNhanBranchId = baseGraph.laiNhan.branchId ?? baseGraph.laiNhan.laiNhanBranchId;
  const witnessLocators = profileWitnessLocators(tuHoaProfileId);

  // Extract natal birth-year 生年四化 anchors directly from Lai Nhân Cung's 4 outgoing edges
  // (mathematically identical to birthYearStemIndex under the same tuHoaProfileId & strictDisputeMode).
  const natalSinhNienBySlot = {};
  const natalSlotsByStarId = new Map();
  for (const rawEdge of baseGraph.edges) {
    if (rawEdge.sourceBranchId !== laiNhanBranchId) continue;
    const resolved = rawEdge.edgeStatus === 'RESOLVED';
    natalSinhNienBySlot[rawEdge.hoaSlot] = {
      hoaSlot: rawEdge.hoaSlot,
      hoaType: rawEdge.hoaType,
      birthYearStemIndex: baseGraph.laiNhan.birthYearStemIndex,
      birthYearStemName: baseGraph.laiNhan.birthYearStemName,
      laiNhanBranchId,
      status: resolved ? 'RESOLVED' : rawEdge.edgeStatus,
      carrierStarId: rawEdge.starId ?? null,
      targetBranchId: resolved ? rawEdge.targetBranchId : null,
      targetFunctionPalaceId: resolved ? rawEdge.targetFunction : null,
      d3CrossProfileDeterminate: rawEdge.d3CrossProfileDeterminate,
    };
    if (resolved && rawEdge.starId) {
      const existing = natalSlotsByStarId.get(rawEdge.starId) ?? [];
      existing.push(rawEdge.hoaSlot);
      natalSlotsByStarId.set(rawEdge.starId, existing);
    }
  }

  // Enrich all 48 edges with deterministic IDs & per-edge claim provenance
  const edges = [];
  const incomingByBranch = new Map();
  const outgoingByBranch = new Map();
  const unresolvedOutgoingByBranch = new Map();
  const selfLoopsByBranch = new Map();
  const oppositeChordsByBranch = new Map();
  const stemByBranch = new Map();

  for (let b = 1; b <= 12; b += 1) {
    incomingByBranch.set(b, []);
    outgoingByBranch.set(b, []);
    unresolvedOutgoingByBranch.set(b, []);
    selfLoopsByBranch.set(b, []);
    oppositeChordsByBranch.set(b, []);
  }

  let selfLoopCount = 0;
  let oppositeChordCount = 0;
  let crossPalaceCount = 0;
  let topologyOnlyEdgeCount = 0;
  let boundSemanticEdgeCount = 0;

  for (const rawEdge of baseGraph.edges) {
    stemByBranch.set(rawEdge.sourceBranchId, {
      canIndex: rawEdge.sourceCanIndex,
      stemName: rawEdge.sourceStem,
      fullCanChi: `${rawEdge.sourceStem[0]}.${DIA_CHI[rawEdge.sourceBranchId]}`,
    });

    const edgeId = `phi_edge:${tuHoaProfileId}:b${rawEdge.sourceBranchId}:${rawEdge.hoaSlot}`;
    const isResolved = rawEdge.edgeStatus === 'RESOLVED';
    const isSelfLoop = isResolved && rawEdge.sourceBranchId === rawEdge.targetBranchId;
    const isOppositeChord =
      isResolved && rawEdge.targetBranchId === oppositeBranch17(rawEdge.sourceBranchId);
    const edgeGeometryClass = !isResolved
      ? 'UNRESOLVED'
      : isSelfLoop
        ? 'SELF_LOOP'
        : isOppositeChord
          ? 'OPPOSITE_CHORD'
          : 'CROSS_PALACE';

    if (isResolved) {
      outgoingByBranch.get(rawEdge.sourceBranchId).push(edgeId);
      incomingByBranch.get(rawEdge.targetBranchId).push(edgeId);
      if (isSelfLoop) {
        selfLoopCount += 1;
        selfLoopsByBranch.get(rawEdge.sourceBranchId).push(edgeId);
      } else if (isOppositeChord) {
        oppositeChordCount += 1;
        oppositeChordsByBranch.get(rawEdge.sourceBranchId).push(edgeId);
      } else {
        crossPalaceCount += 1;
      }
    } else {
      unresolvedOutgoingByBranch.get(rawEdge.sourceBranchId).push(edgeId);
    }

    const slotBindingKey = `${rawEdge.sourceBranchId}:${rawEdge.hoaSlot}`;
    const explicitBinding =
      bindingCheck.map.get(edgeId) ?? bindingCheck.map.get(slotBindingKey) ?? null;

    if (explicitBinding !== null) {
      boundSemanticEdgeCount += 1;
    } else {
      topologyOnlyEdgeCount += 1;
    }

    const epistemicClass =
      !isResolved || !rawEdge.d3CrossProfileDeterminate
        ? 'UNRESOLVED_OR_GATED'
        : 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY';

    edges.push({
      edgeId,
      sourceBranchId: rawEdge.sourceBranchId,
      sourceFunctionPalaceId: rawEdge.sourceFunction,
      sourceCanIndex: rawEdge.sourceCanIndex,
      sourceStem: rawEdge.sourceStem,
      hoaSlot: rawEdge.hoaSlot,
      hoaType: rawEdge.hoaType,
      carrierStarId: rawEdge.starId ?? null,
      targetBranchId: isResolved ? rawEdge.targetBranchId : null,
      targetFunctionPalaceId: isResolved ? rawEdge.targetFunction : null,
      xungDoiCungBranchId: isResolved ? oppositeBranch17(rawEdge.targetBranchId) : null,
      tuHoaAxis: rawEdge.tuHoaAxis,
      edgeGeometryClass,
      edgeStatus: rawEdge.edgeStatus,
      d3CrossProfileDeterminate: rawEdge.d3CrossProfileDeterminate,
      claimId: `claim:phi_tinh:${tuHoaProfileId}:b${rawEdge.sourceBranchId}:${rawEdge.hoaSlot}:${rawEdge.starId ?? 'UNRESOLVED'}`,
      epistemicClass,
      schoolAttribution: {
        schoolMode: baseGraph.schoolMode,
        tuHoaProfileId,
        primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
        applicableSchools: ['bac_phai_kham_thien', 'bac_phai_phi_tinh_tam_hop_lai'],
        excludedSchools: ['nam_phai_toan_thu', 'viet_nam_tam_hop'],
      },
      witnessLocators,
      semanticRuleBinding: explicitBinding ?? 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
    });
  }

  // Build 12 palace nodes (ordered branchId 1..12)
  const palaceByBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
  const nodes = [];
  for (let branchId = 1; branchId <= 12; branchId += 1) {
    const palace = palaceByBranch.get(branchId);
    const starAnchors = [];
    for (const s of palace.stars) {
      if (!s || typeof s.starId !== 'string') continue;
      if (s.category === 'tu_hoa' || s.category === 'marker') continue;
      const inCore = KHAM_THIEN_18_SET.has(s.starId);
      if (mode === PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET && !inCore) continue;
      starAnchors.push({
        starId: s.starId,
        category: s.category ?? null,
        inKhamThien18Core: inCore,
        natalSinhNienHoaSlots: [...(natalSlotsByStarId.get(s.starId) ?? [])],
      });
    }
    starAnchors.sort((a, b) => (a.starId < b.starId ? -1 : a.starId > b.starId ? 1 : 0));

    const incomingEdgeIds = [...incomingByBranch.get(branchId)].sort();
    const outgoingEdgeIds = [...outgoingByBranch.get(branchId)].sort();
    const unresolvedOutgoingEdgeIds = [...unresolvedOutgoingByBranch.get(branchId)].sort();
    const selfLoopEdgeIds = [...selfLoopsByBranch.get(branchId)].sort();
    const oppositeChordEdgeIds = [...oppositeChordsByBranch.get(branchId)].sort();

    nodes.push({
      nodeId: `palace:b${branchId}`,
      branchId,
      branchName: DIA_CHI[branchId],
      functionPalaceId: palace.functionId,
      palaceStem: stemByBranch.get(branchId),
      isLaiNhan: branchId === laiNhanBranchId,
      starAnchors,
      incomingEdgeIds,
      outgoingEdgeIds,
      unresolvedOutgoingEdgeIds,
      selfLoopEdgeIds,
      oppositeChordEdgeIds,
      inDegree: incomingEdgeIds.length,
      outDegree: outgoingEdgeIds.length,
    });
  }

  const payload = {
    ...PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'BUILD_VISUALIZABLE_PHI_TINH_GRAPH',
    status: 'INERT',
    graphResolutionStatus: baseGraph.edgeStats.failedClosedEdgeCount === 0 ? 'RESOLVED' : 'PARTIAL_UNRESOLVED',
    reasonCode: null,
    chartDigest: digest,
    mode: baseGraph.mode,
    schoolMode: baseGraph.schoolMode,
    tuHoaProfileId: baseGraph.tuHoaProfileId,
    strictDisputeMode,
    laiNhan: baseGraph.laiNhan,
    natalSinhNienTuHoa: natalSinhNienBySlot,
    visualSummary: {
      nodeCount: nodes.length,
      edgeCount: edges.length,
      resolvedEdgeCount: baseGraph.edgeStats.resolvedEdgeCount,
      unresolvedEdgeCount: baseGraph.edgeStats.failedClosedEdgeCount,
      disputedEdgeCount: baseGraph.edgeStats.disputedEdgeCount,
      selfLoopCount,
      oppositeChordCount,
      crossPalaceCount,
      topologyOnlyEdgeCount,
      boundSemanticEdgeCount,
      baseEdgesSha256: baseGraph.edgesSha256,
    },
    nodes,
    edges,
  };

  return deepFreeze({
    ...payload,
    graphSha256: sha256Canonical(payload),
  });
}

// ============================================================================
// Helper to Normalize Visualizable or Raw Graph Input for Pattern Evaluators
// ============================================================================

function normalizeGraphForPatternEval(rawGraph) {
  const scan = scanSafeInput(rawGraph, 12);
  if (!scan.ok) {
    return { ok: false, status: 'BLOCKED', reasonCode: scan.reasonCode, spoofedKeys: scan.spoofedKeys };
  }
  const graphSnap = snapshotData(rawGraph, CHART_SNAPSHOT_LIMITS);
  if (
    !graphSnap.ok ||
    !isPlainRecord(graphSnap.value) ||
    graphSnap.value.ok !== true ||
    !Array.isArray(graphSnap.value.edges) ||
    graphSnap.value.edges.length !== 48
  ) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_PHI_TINH_GRAPH_INPUT', spoofedKeys: [] };
  }
  const safeGraph = graphSnap.value;

  const functionByBranch = new Map();
  if (Array.isArray(safeGraph.nodes) && safeGraph.nodes.length === 12) {
    for (const n of safeGraph.nodes) {
      if (
        isPlainRecord(n) &&
        Number.isInteger(n.branchId) &&
        n.branchId >= 1 &&
        n.branchId <= 12 &&
        typeof n.functionPalaceId === 'string'
      ) {
        functionByBranch.set(n.branchId, n.functionPalaceId);
      }
    }
  }

  const normalizedEdges = [];
  const seenKeys = new Set();
  for (const e of safeGraph.edges) {
    if (!isPlainRecord(e)) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'MALFORMED_GRAPH_EDGE', spoofedKeys: [] };
    }
    const sourceBranchId = e.sourceBranchId;
    const hoaSlot = e.hoaSlot;
    if (!Number.isInteger(sourceBranchId) || sourceBranchId < 1 || sourceBranchId > 12 || !TU_HOA_SLOTS.includes(hoaSlot)) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'MALFORMED_GRAPH_EDGE', spoofedKeys: [] };
    }
    if (typeof e.edgeStatus !== 'string' || e.edgeStatus.length === 0) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'MALFORMED_GRAPH_EDGE', spoofedKeys: [] };
    }
    const dedupKey = `${sourceBranchId}:${hoaSlot}`;
    if (seenKeys.has(dedupKey)) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'DUPLICATE_GRAPH_EDGE', spoofedKeys: [] };
    }
    seenKeys.add(dedupKey);

    const sourceFunction = e.sourceFunctionPalaceId ?? e.sourceFunction ?? functionByBranch.get(sourceBranchId) ?? null;
    if (sourceFunction && !functionByBranch.has(sourceBranchId)) {
      functionByBranch.set(sourceBranchId, sourceFunction);
    }

    const isResolved = e.edgeStatus === 'RESOLVED';
    if (isResolved) {
      if (!Number.isInteger(e.targetBranchId) || e.targetBranchId < 1 || e.targetBranchId > 12) {
        return {
          ok: false,
          status: 'BLOCKED',
          reasonCode: 'MALFORMED_RESOLVED_EDGE_TARGET_BRANCH',
          spoofedKeys: [],
        };
      }
    } else if (
      e.targetBranchId !== null &&
      e.targetBranchId !== undefined &&
      (!Number.isInteger(e.targetBranchId) || e.targetBranchId < 1 || e.targetBranchId > 12)
    ) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'MALFORMED_GRAPH_EDGE', spoofedKeys: [] };
    }

    normalizedEdges.push({
      edgeId: typeof e.edgeId === 'string' && e.edgeId.length > 0 ? e.edgeId : `phi_edge:b${sourceBranchId}:${hoaSlot}`,
      sourceBranchId,
      sourceFunctionPalaceId: sourceFunction,
      sourceCanIndex: Number.isInteger(e.sourceCanIndex) ? e.sourceCanIndex : null,
      sourceStem: typeof e.sourceStem === 'string' ? e.sourceStem : null,
      hoaSlot,
      hoaType: typeof e.hoaType === 'string' ? e.hoaType : hoaSlot.replace('hoa_', '').toUpperCase(),
      carrierStarId:
        typeof e.carrierStarId === 'string'
          ? e.carrierStarId
          : typeof e.starId === 'string'
            ? e.starId
            : null,
      targetBranchId: isResolved ? e.targetBranchId : null,
      targetFunctionPalaceId: isResolved ? (e.targetFunctionPalaceId ?? e.targetFunction ?? null) : null,
      tuHoaAxis: isResolved && typeof e.tuHoaAxis === 'string' ? e.tuHoaAxis : 'NONE',
      edgeStatus: e.edgeStatus,
      d3CrossProfileDeterminate: Boolean(e.d3CrossProfileDeterminate),
      semanticRuleBinding: e.semanticRuleBinding ?? 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
    });
  }

  // Sanitize or reconstruct natalSinhNienTuHoa strictly over canonical TU_HOA_SLOTS
  const rawLaiNhanBranchId = safeGraph.laiNhan?.branchId ?? safeGraph.laiNhan?.laiNhanBranchId ?? null;
  const laiNhanBranchId =
    Number.isInteger(rawLaiNhanBranchId) && rawLaiNhanBranchId >= 3 && rawLaiNhanBranchId <= 12
      ? rawLaiNhanBranchId
      : null;

  let natalSinhNienTuHoa = null;
  if (isPlainRecord(safeGraph.natalSinhNienTuHoa)) {
    const sanitized = {};
    for (const slot of TU_HOA_SLOTS) {
      const rawAnchor = safeGraph.natalSinhNienTuHoa[slot];
      if (!isPlainRecord(rawAnchor) || typeof rawAnchor.status !== 'string' || rawAnchor.status.length === 0) {
        return {
          ok: false,
          status: 'BLOCKED',
          reasonCode: 'MALFORMED_NATAL_SINH_NIEN_ANCHOR',
          spoofedKeys: [],
        };
      }
      const anchorResolved = rawAnchor.status === 'RESOLVED';
      if (
        anchorResolved &&
        (!Number.isInteger(rawAnchor.targetBranchId) || rawAnchor.targetBranchId < 1 || rawAnchor.targetBranchId > 12)
      ) {
        return {
          ok: false,
          status: 'BLOCKED',
          reasonCode: 'MALFORMED_NATAL_SINH_NIEN_ANCHOR',
          spoofedKeys: [],
        };
      }
      sanitized[slot] = {
        hoaSlot: slot,
        hoaType: typeof rawAnchor.hoaType === 'string' ? rawAnchor.hoaType : slot.replace('hoa_', '').toUpperCase(),
        birthYearStemIndex: Number.isInteger(rawAnchor.birthYearStemIndex) ? rawAnchor.birthYearStemIndex : null,
        birthYearStemName: typeof rawAnchor.birthYearStemName === 'string' ? rawAnchor.birthYearStemName : null,
        laiNhanBranchId:
          Number.isInteger(rawAnchor.laiNhanBranchId) && rawAnchor.laiNhanBranchId >= 3 && rawAnchor.laiNhanBranchId <= 12
            ? rawAnchor.laiNhanBranchId
            : laiNhanBranchId,
        status: rawAnchor.status,
        carrierStarId: typeof rawAnchor.carrierStarId === 'string' ? rawAnchor.carrierStarId : null,
        targetBranchId: anchorResolved ? rawAnchor.targetBranchId : null,
        targetFunctionPalaceId:
          anchorResolved && typeof rawAnchor.targetFunctionPalaceId === 'string'
            ? rawAnchor.targetFunctionPalaceId
            : null,
        d3CrossProfileDeterminate: Boolean(rawAnchor.d3CrossProfileDeterminate),
      };
    }
    natalSinhNienTuHoa = sanitized;
  } else if (laiNhanBranchId !== null) {
    natalSinhNienTuHoa = {};
    for (const e of normalizedEdges) {
      if (e.sourceBranchId !== laiNhanBranchId) continue;
      natalSinhNienTuHoa[e.hoaSlot] = {
        hoaSlot: e.hoaSlot,
        hoaType: e.hoaType,
        birthYearStemIndex: safeGraph.laiNhan?.birthYearStemIndex ?? e.sourceCanIndex,
        birthYearStemName: safeGraph.laiNhan?.birthYearStemName ?? e.sourceStem,
        laiNhanBranchId,
        status: e.edgeStatus === 'RESOLVED' ? 'RESOLVED' : e.edgeStatus,
        carrierStarId: e.carrierStarId,
        targetBranchId: e.targetBranchId,
        targetFunctionPalaceId: e.targetFunctionPalaceId,
        d3CrossProfileDeterminate: e.d3CrossProfileDeterminate,
      };
    }
  }

  return {
    ok: true,
    edges: normalizedEdges,
    functionByBranch,
    laiNhanBranchId,
    natalSinhNienTuHoa,
    tuHoaProfileId: typeof safeGraph.tuHoaProfileId === 'string' ? safeGraph.tuHoaProfileId : null,
    mode: typeof safeGraph.mode === 'string' ? safeGraph.mode : null,
  };
}

// ============================================================================
// 2. Exported Capability B: detectLocChuyenKy(graph) — WN-06 (祿轉忌)
// ============================================================================

export function detectLocChuyenKy(rawGraph, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('DETECT_LOC_CHUYEN_KY', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return failClosed('DETECT_LOC_CHUYEN_KY', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const norm = normalizeGraphForPatternEval(rawGraph);
  if (!norm.ok) {
    return failClosed('DETECT_LOC_CHUYEN_KY', norm.status, norm.reasonCode, {
      ...(norm.spoofedKeys.length ? { spoofedKeys: norm.spoofedKeys } : {}),
    });
  }

  const locBySrc = new Map();
  const kyBySrc = new Map();
  for (const e of norm.edges) {
    if (e.hoaSlot === 'hoa_loc') locBySrc.set(e.sourceBranchId, e);
    if (e.hoaSlot === 'hoa_ky') kyBySrc.set(e.sourceBranchId, e);
  }

  const entries = [];
  const resolvedChains = [];
  const unresolvedStops = [];
  const highlights = [];

  for (let branchA = 1; branchA <= 12; branchA += 1) {
    const locEdge = locBySrc.get(branchA);
    const originFunctionId = locEdge?.sourceFunctionPalaceId ?? norm.functionByBranch.get(branchA) ?? null;

    if (!locEdge || locEdge.edgeStatus !== 'RESOLVED') {
      const stop = {
        originBranchId: branchA,
        originBranchName: DIA_CHI[branchA],
        originFunctionPalaceId: originFunctionId,
        chainStatus: 'HALTED_UNRESOLVED_LOC_STEP',
        unresolvedStopStep: 1,
        d3StopReason: locEdge?.edgeStatus ?? 'MISSING_LOC_EDGE',
        locEdgeId: locEdge?.edgeId ?? null,
        intermediateLocBranchId: null,
        destinationKyBranchId: null,
        semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
      };
      entries.push(stop);
      unresolvedStops.push(stop);
      continue;
    }

    const branchB = locEdge.targetBranchId;
    const kyEdge = kyBySrc.get(branchB);

    if (!kyEdge || kyEdge.edgeStatus !== 'RESOLVED') {
      const stop = {
        originBranchId: branchA,
        originBranchName: DIA_CHI[branchA],
        originFunctionPalaceId: originFunctionId,
        chainStatus: 'HALTED_UNRESOLVED_KY_STEP',
        unresolvedStopStep: 2,
        d3StopReason: kyEdge?.edgeStatus ?? 'MISSING_KY_EDGE',
        locEdgeId: locEdge.edgeId,
        locCarrierStarId: locEdge.carrierStarId,
        intermediateLocBranchId: branchB,
        intermediateLocBranchName: DIA_CHI[branchB],
        intermediateLocFunctionPalaceId: locEdge.targetFunctionPalaceId,
        kyEdgeId: kyEdge?.edgeId ?? null,
        destinationKyBranchId: null,
        semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
      };
      entries.push(stop);
      unresolvedStops.push(stop);
      continue;
    }

    const branchC = kyEdge.targetBranchId;
    const xungBranchId = oppositeBranch17(branchC);
    const entry = {
      originBranchId: branchA,
      originBranchName: DIA_CHI[branchA],
      originFunctionPalaceId: originFunctionId,
      chainStatus: 'RESOLVED',
      unresolvedStopStep: null,
      d3StopReason: null,
      locEdgeId: locEdge.edgeId,
      locCarrierStarId: locEdge.carrierStarId,
      intermediateLocBranchId: branchB,
      intermediateLocBranchName: DIA_CHI[branchB],
      intermediateLocFunctionPalaceId: locEdge.targetFunctionPalaceId,
      kyEdgeId: kyEdge.edgeId,
      kyCarrierStarId: kyEdge.carrierStarId,
      destinationKyBranchId: branchC,
      destinationKyBranchName: DIA_CHI[branchC],
      destinationKyFunctionPalaceId: kyEdge.targetFunctionPalaceId,
      destinationXungDoiCungBranchId: xungBranchId,
      destinationXungDoiCungFunctionPalaceId: norm.functionByBranch.get(xungBranchId) ?? null,
      isIntermediateSelfLoc: branchB === branchA,
      isIntermediateSelfKy: branchC === branchB,
      returnsToOrigin: branchC === branchA,
      xungsOrigin: xungBranchId === branchA,
      hitsOppositeOfOrigin: branchC === oppositeBranch17(branchA),
      d3BothStepsDeterminate: locEdge.d3CrossProfileDeterminate && kyEdge.d3CrossProfileDeterminate,
      semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
    };
    entries.push(entry);
    resolvedChains.push(entry);

    if (entry.returnsToOrigin || entry.xungsOrigin || entry.isIntermediateSelfKy || entry.hitsOppositeOfOrigin) {
      highlights.push(entry);
    }
  }

  return deepFreeze({
    ...PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'DETECT_LOC_CHUYEN_KY',
    wnRef: 'WN-06',
    primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
    tuHoaProfileId: norm.tuHoaProfileId,
    patternResolutionStatus: unresolvedStops.length === 0 ? 'RESOLVED' : 'PARTIAL_UNRESOLVED',
    counts: {
      totalOrigins: 12,
      resolvedChains: resolvedChains.length,
      unresolvedStops: unresolvedStops.length,
      highlights: highlights.length,
    },
    entries,
    resolvedChains,
    unresolvedStops,
    highlights,
  });
}

// ============================================================================
// 3. Exported Capability C: detectPhapTuong(graph) — WN-09 (法象)
// ============================================================================

export function detectPhapTuong(rawGraph, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('DETECT_PHAP_TUONG', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return failClosed('DETECT_PHAP_TUONG', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const norm = normalizeGraphForPatternEval(rawGraph);
  if (!norm.ok) {
    return failClosed('DETECT_PHAP_TUONG', norm.status, norm.reasonCode, {
      ...(norm.spoofedKeys.length ? { spoofedKeys: norm.spoofedKeys } : {}),
    });
  }
  if (!norm.natalSinhNienTuHoa) {
    return failClosed('DETECT_PHAP_TUONG', 'UNRESOLVED', 'MISSING_NATAL_SINH_NIEN_ANCHORS');
  }

  const mirrors = [];
  const unresolvedMirrors = [];
  const unresolvedEdges = [];
  const byHoaSlot = {
    hoa_loc: [],
    hoa_quyen: [],
    hoa_khoa: [],
    hoa_ky: [],
  };

  for (const e of norm.edges) {
    if (e.edgeStatus !== 'RESOLVED') {
      unresolvedEdges.push({
        edgeId: e.edgeId,
        sourceBranchId: e.sourceBranchId,
        sourceFunctionPalaceId: e.sourceFunctionPalaceId,
        hoaSlot: e.hoaSlot,
        edgeStatus: e.edgeStatus,
      });
      continue;
    }
    if (e.tuHoaAxis !== 'LY_TAM' && e.tuHoaAxis !== 'HUONG_TAM') continue;

    const natalAnchor = norm.natalSinhNienTuHoa[e.hoaSlot];
    if (!natalAnchor || natalAnchor.status !== 'RESOLVED' || !Number.isInteger(natalAnchor.targetBranchId)) {
      const unresolvedRec = {
        mirrorStatus: 'HALTED_UNRESOLVED_NATAL_SINH_NIEN',
        tuHoaEdgeId: e.edgeId,
        tuHoaOriginBranchId: e.sourceBranchId,
        tuHoaOriginBranchName: DIA_CHI[e.sourceBranchId],
        tuHoaOriginFunctionPalaceId: e.sourceFunctionPalaceId,
        tuHoaAxis: e.tuHoaAxis,
        tuHoaCarrierStarId: e.carrierStarId,
        hoaSlot: e.hoaSlot,
        hoaType: e.hoaType,
        natalSinhNienStatus: natalAnchor?.status ?? 'MISSING_NATAL_ANCHOR',
        natalSinhNienBranchId: null,
        laiNhanBranchId: norm.laiNhanBranchId,
        semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
      };
      unresolvedMirrors.push(unresolvedRec);
      byHoaSlot[e.hoaSlot].push(unresolvedRec);
      continue;
    }

    const natalBranchId = natalAnchor.targetBranchId;
    const mirror = {
      mirrorStatus: 'RESOLVED_PHAP_TUONG_MIRROR',
      tuHoaEdgeId: e.edgeId,
      tuHoaOriginBranchId: e.sourceBranchId,
      tuHoaOriginBranchName: DIA_CHI[e.sourceBranchId],
      tuHoaOriginFunctionPalaceId: e.sourceFunctionPalaceId,
      tuHoaAxis: e.tuHoaAxis,
      tuHoaCarrierStarId: e.carrierStarId,
      hoaSlot: e.hoaSlot,
      hoaType: e.hoaType,
      natalSinhNienBranchId: natalBranchId,
      natalSinhNienBranchName: DIA_CHI[natalBranchId],
      natalSinhNienFunctionPalaceId: natalAnchor.targetFunctionPalaceId ?? norm.functionByBranch.get(natalBranchId) ?? null,
      natalSinhNienCarrierStarId: natalAnchor.carrierStarId,
      laiNhanBranchId: norm.laiNhanBranchId,
      laiNhanFunctionPalaceId: norm.laiNhanBranchId ? (norm.functionByBranch.get(norm.laiNhanBranchId) ?? null) : null,
      isSamePalaceAsSinhNien: e.sourceBranchId === natalBranchId,
      isOppositeAxisOfSinhNien: oppositeBranch17(e.sourceBranchId) === natalBranchId,
      isSameCarrierStar: e.carrierStarId === natalAnchor.carrierStarId,
      d3BothDeterminate: e.d3CrossProfileDeterminate && Boolean(natalAnchor.d3CrossProfileDeterminate),
      semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
    };
    mirrors.push(mirror);
    byHoaSlot[e.hoaSlot].push(mirror);
  }

  return deepFreeze({
    ...PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'DETECT_PHAP_TUONG',
    wnRef: 'WN-09',
    primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
    tuHoaProfileId: norm.tuHoaProfileId,
    patternResolutionStatus:
      unresolvedMirrors.length === 0 && unresolvedEdges.length === 0 ? 'RESOLVED' : 'PARTIAL_UNRESOLVED',
    natalSinhNienAnchors: norm.natalSinhNienTuHoa,
    counts: {
      totalTuHoaMirrorsEvaluated: mirrors.length + unresolvedMirrors.length,
      resolvedMirrors: mirrors.length,
      unresolvedMirrors: unresolvedMirrors.length,
      unresolvedEdgeCount: unresolvedEdges.length,
      samePalaceAsSinhNienCount: mirrors.filter((m) => m.isSamePalaceAsSinhNien).length,
      oppositeAxisOfSinhNienCount: mirrors.filter((m) => m.isOppositeAxisOfSinhNien).length,
    },
    mirrors,
    unresolvedMirrors,
    unresolvedEdges,
    byHoaSlot,
  });
}

// ============================================================================
// 4. Exported Capability D: detectXuyenLien(graph) — Multi-Palace Same-Hoa Linking (串聯)
// ============================================================================

export function detectXuyenLien(rawGraph, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('DETECT_XUYEN_LIEN', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return failClosed('DETECT_XUYEN_LIEN', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const norm = normalizeGraphForPatternEval(rawGraph);
  if (!norm.ok) {
    return failClosed('DETECT_XUYEN_LIEN', norm.status, norm.reasonCode, {
      ...(norm.spoofedKeys.length ? { spoofedKeys: norm.spoofedKeys } : {}),
    });
  }

  const unresolvedSkippedEdges = [];
  const tuHoaBySlot = new Map(TU_HOA_SLOTS.map((s) => [s, []]));
  const incomingBySlotTarget = new Map(TU_HOA_SLOTS.map((s) => [s, new Map()]));
  const tuHoaBranchesBySlot = new Map(TU_HOA_SLOTS.map((s) => [s, new Map()]));

  for (const e of norm.edges) {
    if (e.edgeStatus !== 'RESOLVED') {
      unresolvedSkippedEdges.push({
        edgeId: e.edgeId,
        sourceBranchId: e.sourceBranchId,
        hoaSlot: e.hoaSlot,
        edgeStatus: e.edgeStatus,
      });
      continue;
    }

    if (e.tuHoaAxis === 'LY_TAM' || e.tuHoaAxis === 'HUONG_TAM') {
      tuHoaBySlot.get(e.hoaSlot).push(e);
      tuHoaBranchesBySlot.get(e.hoaSlot).set(e.sourceBranchId, e);
    }

    const byTarget = incomingBySlotTarget.get(e.hoaSlot);
    if (!byTarget.has(e.targetBranchId)) {
      byTarget.set(e.targetBranchId, []);
    }
    byTarget.get(e.targetBranchId).push(e);
  }

  const tuHoaSameHoaChains = [];
  const convergentIncomingGroups = [];
  const mutualSameHoaPairs = [];
  const byHoaSlot = {};

  for (const slot of TU_HOA_SLOTS) {
    const tuHoaList = tuHoaBySlot.get(slot);
    const natalAnchor = norm.natalSinhNienTuHoa?.[slot] ?? null;

    let slotTuHoaChain = null;
    if (tuHoaList.length >= 2) {
      slotTuHoaChain = {
        linkChannel: 'TU_HOA_SAME_HOA_XUYEN_LIEN',
        hoaSlot: slot,
        hoaType: slot.replace('hoa_', '').toUpperCase(),
        palaceCount: tuHoaList.length,
        palaces: tuHoaList.map((e) => ({
          branchId: e.sourceBranchId,
          branchName: DIA_CHI[e.sourceBranchId],
          functionPalaceId: e.sourceFunctionPalaceId,
          tuHoaAxis: e.tuHoaAxis,
          carrierStarId: e.carrierStarId,
          edgeId: e.edgeId,
        })),
        natalSinhNienBranchId: natalAnchor?.status === 'RESOLVED' ? natalAnchor.targetBranchId : null,
        semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
      };
      tuHoaSameHoaChains.push(slotTuHoaChain);
    }

    const slotConvergent = [];
    const byTarget = incomingBySlotTarget.get(slot);
    for (const [targetBranchId, incomingEdges] of [...byTarget.entries()].sort((a, b) => a[0] - b[0])) {
      if (incomingEdges.length >= 2) {
        const grp = {
          linkChannel: 'CONVERGENT_INCOMING_SAME_HOA_XUYEN_LIEN',
          hoaSlot: slot,
          hoaType: slot.replace('hoa_', '').toUpperCase(),
          targetBranchId,
          targetBranchName: DIA_CHI[targetBranchId],
          targetFunctionPalaceId: norm.functionByBranch.get(targetBranchId) ?? null,
          incomingSourceCount: incomingEdges.length,
          sources: incomingEdges.map((e) => ({
            sourceBranchId: e.sourceBranchId,
            sourceBranchName: DIA_CHI[e.sourceBranchId],
            sourceFunctionPalaceId: e.sourceFunctionPalaceId,
            carrierStarId: e.carrierStarId,
            tuHoaAxis: e.tuHoaAxis,
            edgeId: e.edgeId,
          })),
          semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
        };
        slotConvergent.push(grp);
        convergentIncomingGroups.push(grp);
      }
    }

    // Mutual same-Hoa pairs: A flies slot -> B AND B flies slot -> A (A < B), or A flies slot -> B where B has Tự Hóa of same slot
    const slotMutual = [];
    const edgeBySrc = new Map(
      norm.edges
        .filter((e) => e.hoaSlot === slot && e.edgeStatus === 'RESOLVED')
        .map((e) => [e.sourceBranchId, e]),
    );
    for (const [srcB, eA] of [...edgeBySrc.entries()].sort((a, b) => a[0] - b[0])) {
      const dstB = eA.targetBranchId;
      if (dstB > srcB) {
        const eBack = edgeBySrc.get(dstB);
        if (eBack && eBack.targetBranchId === srcB) {
          const rec = {
            linkChannel: 'RECIPROCAL_SAME_HOA_EXCHANGE',
            hoaSlot: slot,
            hoaType: slot.replace('hoa_', '').toUpperCase(),
            branchAId: srcB,
            branchAFunctionPalaceId: eA.sourceFunctionPalaceId,
            branchBId: dstB,
            branchBFunctionPalaceId: eBack.sourceFunctionPalaceId,
            edgeIds: [eA.edgeId, eBack.edgeId],
            semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
          };
          slotMutual.push(rec);
          mutualSameHoaPairs.push(rec);
        }
      }
      if (dstB !== srcB && tuHoaBranchesBySlot.get(slot).has(dstB)) {
        const targetTuHoa = tuHoaBranchesBySlot.get(slot).get(dstB);
        const rec = {
          linkChannel: 'INCOMING_TO_SELF_TU_HOA_SAME_HOA_LINK',
          hoaSlot: slot,
          hoaType: slot.replace('hoa_', '').toUpperCase(),
          sourceBranchId: srcB,
          sourceFunctionPalaceId: eA.sourceFunctionPalaceId,
          targetBranchId: dstB,
          targetFunctionPalaceId: targetTuHoa.sourceFunctionPalaceId,
          targetTuHoaAxis: targetTuHoa.tuHoaAxis,
          edgeIds: [eA.edgeId, targetTuHoa.edgeId],
          semanticRuleBinding: 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
        };
        slotMutual.push(rec);
        mutualSameHoaPairs.push(rec);
      }
    }

    byHoaSlot[slot] = {
      tuHoaSameHoaChain: slotTuHoaChain,
      convergentIncomingGroups: slotConvergent,
      mutualOrTargetTuHoaLinks: slotMutual,
    };
  }

  return deepFreeze({
    ...PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'DETECT_XUYEN_LIEN',
    wnRef: 'WN-06_WN-09_XUYEN_LIEN',
    primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
    tuHoaProfileId: norm.tuHoaProfileId,
    patternResolutionStatus: unresolvedSkippedEdges.length === 0 ? 'RESOLVED' : 'PARTIAL_UNRESOLVED',
    counts: {
      tuHoaSameHoaChainCount: tuHoaSameHoaChains.length,
      convergentIncomingGroupCount: convergentIncomingGroups.length,
      mutualSameHoaLinkCount: mutualSameHoaPairs.length,
      unresolvedSkippedEdgeCount: unresolvedSkippedEdges.length,
    },
    tuHoaSameHoaChains,
    convergentIncomingGroups,
    mutualSameHoaPairs,
    unresolvedSkippedEdges,
    byHoaSlot,
  });
}

// ============================================================================
// 5. Exported Capability E: evaluateCompletePhiTinhPatterns(chart, options)
// ============================================================================

const ALLOWED_COMPLETE_OPTIONS = new Set([
  'mode',
  'tuHoaProfileId',
  'strictDisputeMode',
  'maxHops',
  'temporalInput',
  'semanticRuleBindings',
]);

export function evaluateCompletePhiTinhPatterns(rawChartOrBirth, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 6);
  if (!optScan.ok) {
    return failClosed('EVALUATE_COMPLETE_PHI_TINH_PATTERNS', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
    return failClosed('EVALUATE_COMPLETE_PHI_TINH_PATTERNS', 'BLOCKED', 'INVALID_OPTIONS');
  }
  const opts = optSnap.value;
  for (const key of Object.keys(opts)) {
    if (!ALLOWED_COMPLETE_OPTIONS.has(key)) {
      return failClosed('EVALUATE_COMPLETE_PHI_TINH_PATTERNS', 'BLOCKED', 'INVALID_OPTIONS');
    }
  }

  const chartRes = resolveChartInput(rawChartOrBirth);
  if (!chartRes.ok) {
    return failClosed('EVALUATE_COMPLETE_PHI_TINH_PATTERNS', chartRes.status, chartRes.reasonCode, {
      ...(chartRes.spoofedKeys.length ? { spoofedKeys: chartRes.spoofedKeys } : {}),
    });
  }

  const { chart, digest } = chartRes;
  const graphOpts = {};
  if (opts.mode !== undefined) graphOpts.mode = opts.mode;
  if (opts.tuHoaProfileId !== undefined) graphOpts.tuHoaProfileId = opts.tuHoaProfileId;
  if (opts.strictDisputeMode !== undefined) graphOpts.strictDisputeMode = opts.strictDisputeMode;
  if (opts.semanticRuleBindings !== undefined) graphOpts.semanticRuleBindings = opts.semanticRuleBindings;

  const visualGraph = buildVisualizablePhiTinhGraph(chart, graphOpts);
  if (!visualGraph.ok) {
    return failClosed('EVALUATE_COMPLETE_PHI_TINH_PATTERNS', visualGraph.status, visualGraph.reasonCode, {
      chartDigest: digest,
    });
  }

  // Re-run underlying base edges through cyclesAndRelations.js (Tự Hóa, Kỵ Chuyển Kỵ, Lộc Tùy Kỵ Tẩu)
  const rawCompatEdges = visualGraph.edges.map((e) => ({
    fromBranchId: e.sourceBranchId,
    toBranchId: e.targetBranchId,
    slot: e.hoaSlot,
    starId: e.carrierStarId,
    edgeStatus: e.edgeStatus,
  }));
  const structuralOpts = opts.maxHops !== undefined ? { maxHops: opts.maxHops } : undefined;
  const structural = analyzePhiHoaStructuralRelations(rawCompatEdges, structuralOpts);
  if (!structural.ok) {
    return failClosed('EVALUATE_COMPLETE_PHI_TINH_PATTERNS', structural.status, structural.reasonCode, {
      chartDigest: digest,
    });
  }

  const tuHoa = classifyTuHoaRelations(rawCompatEdges);
  const locTuyKyTau = detectLocTuyKyTau(rawCompatEdges);
  const locChuyenKy = detectLocChuyenKy(visualGraph);
  const phapTuong = detectPhapTuong(visualGraph);
  const xuyenLien = detectXuyenLien(visualGraph);

  // Song Lộc & Song Kỵ integration (keeps Stratum 1 classical static separate from Stratum 2 multi-plate;
  // honors strictDisputeMode by forcing D3_CONSENSUS_5 on complete profiles so disputed D-3 slots fail closed).
  const songProfileOpt =
    visualGraph.tuHoaProfileId === 'bac-phai-kham-thien-18-star'
      ? { tuHoaProfileId: 'bac-phai-kham-thien-attested-partial' }
      : visualGraph.strictDisputeMode === true
        ? { tuHoaProfileId: 'D3_CONSENSUS_5' }
        : Object.hasOwn(EXTENDED_TU_HOA_PROFILES, visualGraph.tuHoaProfileId)
          ? { tuHoaProfileId: visualGraph.tuHoaProfileId }
          : {};

  const songLocAndSongKy =
    opts.temporalInput !== undefined && opts.temporalInput !== null
      ? evaluateSongLocAndSongKyContract(chart, opts.temporalInput, songProfileOpt)
      : evaluateNatalStaticSongLocAndKyAntecedents(chart, songProfileOpt);

  if (!songLocAndSongKy.ok) {
    return failClosed(
      'EVALUATE_COMPLETE_PHI_TINH_PATTERNS',
      songLocAndSongKy.status,
      songLocAndSongKy.reasonCode,
      { chartDigest: digest },
    );
  }

  const payload = {
    ...PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'EVALUATE_COMPLETE_PHI_TINH_PATTERNS',
    status: 'INERT',
    evaluationStatus:
      visualGraph.graphResolutionStatus === 'RESOLVED' ? 'EVALUATED_COMPLETE_INERT' : 'EVALUATED_PARTIAL_UNRESOLVED',
    reasonCode: null,
    chartDigest: digest,
    birthYearStemIndex: visualGraph.laiNhan.birthYearStemIndex,
    birthYearStemName: visualGraph.laiNhan.birthYearStemName,
    mode: visualGraph.mode,
    tuHoaProfileId: visualGraph.tuHoaProfileId,
    strictDisputeMode: visualGraph.strictDisputeMode,
    visualGraph,
    patterns: {
      tuHoa: {
        lyTamCount: tuHoa.lyTamCount,
        huongTamCount: tuHoa.huongTamCount,
        crossPalaceCount: tuHoa.crossPalaceCount,
        lyTamEdges: tuHoa.lyTamEdges,
        huongTamEdges: tuHoa.huongTamEdges,
      },
      songLocAndSongKy,
      kyChuyenKy: structural.kyChuyenKy,
      locTuyKyTau,
      locChuyenKy,
      phapTuong,
      xuyenLien,
    },
  };

  return deepFreeze({
    ...payload,
    reportSha256: sha256Canonical(payload),
  });
}
