// Pure Layer-3 Phi Tinh Tu Hoa structural cycle and palace-relation analyzers.
// Strictly structural and fail-closed: zero prose, zero numeric scoring, zero runtime publication.
import { types } from 'node:util';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { getStarById } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { D3_CONTRACT, createD3Hook } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import {
  LAI_NHAN_BRANCH_BY_STEM,
  NGOAI_CUC_FUNCTIONS,
  NOI_CUC_FUNCTIONS,
  TU_CHINH_VI_FUNCTIONS,
  enumerateAll120LaiNhanStates,
  identifyLaiNhanCung,
  resolvePalaceStems,
} from './palaceStemsAndLaiNhan.js';
import { PHI_TINH_MODES, buildPhiHoaGraph } from './flyingAndGraph.js';

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) {
    return value;
  }
  seen.add(value);
  if (Object.isFrozen(value)) {
    return value;
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const prop = keys[i];
    const desc = Object.getOwnPropertyDescriptor(value, prop);
    if (desc && Object.hasOwn(desc, 'value')) {
      deepFreeze(desc.value, seen);
    }
  }
  return Object.freeze(value);
}

export const PHI_HOA_SLOTS = deepFreeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
export const PHI_HOA_TYPES = deepFreeze(['LOC', 'QUYEN', 'KHOA', 'KY']);

export const SLOT_TO_HOA_TYPE = deepFreeze({
  hoa_loc: 'LOC',
  hoa_quyen: 'QUYEN',
  hoa_khoa: 'KHOA',
  hoa_ky: 'KY',
});

export const HOA_TYPE_TO_SLOT = deepFreeze({
  LOC: 'hoa_loc',
  QUYEN: 'hoa_quyen',
  KHOA: 'hoa_khoa',
  KY: 'hoa_ky',
});

const SLOT_ORDER_INDEX = Object.freeze({
  hoa_loc: 0,
  hoa_quyen: 1,
  hoa_khoa: 2,
  hoa_ky: 3,
});

export const MAX_HOPS_DEFAULT = 12;
export const MAX_HOPS_MIN = 1;
export const MAX_HOPS_MAX = 24;

export const GOVERNANCE_LOCKS = deepFreeze({
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  runtimeActivated: false,
  expertVerified: false,
});

const SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 2048,
  string: 4096,
  allowUndefined: true,
  truncate: false,
});

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const TEMPORAL_FORBIDDEN_TRUE_FLAGS = new Set([
  'activateTemporal',
  'd3NonNatalAuthorized',
  'temporalRuntimeActivated',
]);

const FORBIDDEN_TEMPORAL_LAYERS = new Set([
  'DECADE',
  'DAI_HAN',
  'DAI_VAN',
  'LUU_NIEN',
  'TIEU_HAN',
  'TIEU_VAN',
  'LUU_NGUYET',
  'LUU_NHAT',
  'LUU_THAI_TUE',
  'ANNUAL',
  'MONTHLY',
  'DAILY',
  'TEMPORAL',
]);

const ALLOWED_INERT_TEMPORAL_TAGS = new Set(['INERT_RESEARCH_SPEC_ONLY', 'INERT', 'DISABLED']);
const ALLOWED_HOLD_AUTH_TAGS = new Set(['UNRESOLVED', 'NOT_AUTHENTICATED']);
const ALLOWED_HOLD_RIGHTS_TAGS = new Set(['UNRESOLVED', 'NOT_CLEARED']);
const BASE_STRUCTURAL_OPTION_KEYS = new Set([
  ...TEMPORAL_FORBIDDEN_TRUE_FLAGS,
  'temporalActivation',
  'layer',
  'schoolMode',
  'publication',
  'editorialRelease',
  'sourceAuthentication',
  'rights',
]);
const KY_TRACE_OPTION_KEYS = new Set([...BASE_STRUCTURAL_OPTION_KEYS, 'maxHops']);

function hasUnknownOptionKey(record, allowedKeys) {
  const keys = Object.keys(record);
  for (let i = 0; i < keys.length; i += 1) {
    if (!allowedKeys.has(keys[i])) {
      return true;
    }
  }
  return false;
}

const AUTHORITY_SPOOF_TRUE_FLAGS = new Set([
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'editorialApproved',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'interpretationAllowed',
  'promotedToCatalog',
  'proseAllowed',
  'released',
  'runtimeActivated',
  'yearlyFortuneProseEmitted',
]);

const VALID_UNRESOLVED_STATUS_RE =
  /^(?:UNRESOLVED|BLOCKED|NOT_EVALUABLE|STAR_ABSENT|UNMAPPED|HALTED|FAILED_CLOSED)(?:_[A-Z0-9]+)*$/;

function isValidBranchId(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 12;
}

function isNonEmptySafeId(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 128 && value.trim() === value;
}

/**
 * Computes the 1-7 opposite Earthly Branch index on the 12-palace ring (1..12).
 * Returns null for any non-integer or out-of-range input without coercing objects or strings.
 *
 * @param {number} branchId
 * @returns {number | null}
 */
export function oppositeBranch17(branchId) {
  if (!isValidBranchId(branchId)) {
    return null;
  }
  return ((branchId - 1 + 6) % 12) + 1;
}

/**
 * Descriptor-safe reader for an options object.
 * Rejects Proxies, getters/setters, symbol keys, non-plain prototypes, and prototype-pollution keys
 * while preserving non-finite numeric primitives (NaN, Infinity) so `maxHops` validation can emit
 * `INVALID_MAX_HOPS` deterministically.
 */
function safeReadOptions(rawOptions) {
  if (rawOptions === undefined) {
    return { ok: true, value: {} };
  }
  if (rawOptions !== null && typeof rawOptions === 'object' && types.isProxy(rawOptions)) {
    return { ok: false, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
  }
  if (!isPlainRecord(rawOptions)) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  const ownKeys = Reflect.ownKeys(rawOptions);
  if (ownKeys.length > 64) {
    return { ok: false, reasonCode: 'INVALID_OPTIONS' };
  }
  const copied = {};
  for (let i = 0; i < ownKeys.length; i += 1) {
    const key = ownKeys[i];
    if (typeof key !== 'string' || FORBIDDEN_PROTO_KEYS.has(key)) {
      return { ok: false, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
    }
    const desc = Object.getOwnPropertyDescriptor(rawOptions, key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
      return { ok: false, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
    }
    const val = desc.value;
    if (val === null || val === undefined || typeof val === 'boolean' || typeof val === 'number') {
      copied[key] = val;
    } else if (typeof val === 'string') {
      if (val.length > 1024) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
      }
      copied[key] = val;
    } else {
      const nested = snapshotData(val, SNAPSHOT_LIMITS);
      if (!nested.ok) {
        return { ok: false, reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
      }
      copied[key] = nested.value;
    }
  }
  return { ok: true, value: copied };
}

function checkGovernanceAndSpoofingGuards(record) {
  if (!record || typeof record !== 'object') {
    return null;
  }
  const keys = Object.keys(record);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const val = record[key];
    if (TEMPORAL_FORBIDDEN_TRUE_FLAGS.has(key) && val === true) {
      return 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY';
    }
    if (AUTHORITY_SPOOF_TRUE_FLAGS.has(key) && val === true) {
      return 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED';
    }
  }
  if (record.temporalActivation !== undefined && !ALLOWED_INERT_TEMPORAL_TAGS.has(record.temporalActivation)) {
    return 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY';
  }
  if (typeof record.layer === 'string' && FORBIDDEN_TEMPORAL_LAYERS.has(record.layer.toUpperCase())) {
    return 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY';
  }
  if (record.schoolMode === 'NAM_PHAI' || record.schoolMode === 'TAM_HOP') {
    return 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP';
  }
  if (record.publication !== undefined && record.publication !== 'WITHHELD') {
    return 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED';
  }
  if (record.editorialRelease !== undefined && record.editorialRelease !== 'WITHHELD') {
    return 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED';
  }
  if (record.sourceAuthentication !== undefined && !ALLOWED_HOLD_AUTH_TAGS.has(record.sourceAuthentication)) {
    return 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED';
  }
  if (record.rights !== undefined && !ALLOWED_HOLD_RIGHTS_TAGS.has(record.rights)) {
    return 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED';
  }
  return null;
}

function resolveCanonicalSlot(rawEdge) {
  const hasSlot = rawEdge.slot !== undefined;
  const hasHoaSlot = rawEdge.hoaSlot !== undefined;
  const hasHoaType = rawEdge.hoaType !== undefined;
  if (!hasSlot && !hasHoaSlot && !hasHoaType) {
    return null;
  }
  let resolvedSlot = null;
  if (hasSlot) {
    if (typeof rawEdge.slot !== 'string' || !Object.hasOwn(SLOT_TO_HOA_TYPE, rawEdge.slot)) {
      return null;
    }
    resolvedSlot = rawEdge.slot;
  }
  if (hasHoaSlot) {
    if (typeof rawEdge.hoaSlot !== 'string' || !Object.hasOwn(SLOT_TO_HOA_TYPE, rawEdge.hoaSlot)) {
      return null;
    }
    if (resolvedSlot !== null && resolvedSlot !== rawEdge.hoaSlot) {
      return null;
    }
    resolvedSlot = rawEdge.hoaSlot;
  }
  if (hasHoaType) {
    if (typeof rawEdge.hoaType !== 'string' || !Object.hasOwn(HOA_TYPE_TO_SLOT, rawEdge.hoaType)) {
      return null;
    }
    const mapped = HOA_TYPE_TO_SLOT[rawEdge.hoaType];
    if (resolvedSlot !== null && resolvedSlot !== mapped) {
      return null;
    }
    resolvedSlot = mapped;
  }
  return resolvedSlot;
}

function normalizeSingleEdge(rawEdge) {
  if (!rawEdge || typeof rawEdge !== 'object' || Array.isArray(rawEdge)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE' };
  }
  const spoofErr = checkGovernanceAndSpoofingGuards(rawEdge);
  if (spoofErr) {
    return { ok: false, reasonCode: spoofErr };
  }

  const hasFrom = rawEdge.fromBranchId !== undefined;
  const hasSrc = rawEdge.sourceBranchId !== undefined;
  if (!hasFrom && !hasSrc) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_SOURCE_BRANCH' };
  }
  if (hasFrom && !isValidBranchId(rawEdge.fromBranchId)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_SOURCE_BRANCH' };
  }
  if (hasSrc && !isValidBranchId(rawEdge.sourceBranchId)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_SOURCE_BRANCH' };
  }
  if (hasFrom && hasSrc && rawEdge.fromBranchId !== rawEdge.sourceBranchId) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_SOURCE_BRANCH' };
  }
  const fromBranchId = hasFrom ? rawEdge.fromBranchId : rawEdge.sourceBranchId;

  const slot = resolveCanonicalSlot(rawEdge);
  if (!slot) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_HOA_SLOT' };
  }
  const hoaType = SLOT_TO_HOA_TYPE[slot];

  const hasStatus = rawEdge.status !== undefined;
  const hasEdgeStatus = rawEdge.edgeStatus !== undefined;
  if (hasStatus && typeof rawEdge.status !== 'string') {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STATUS' };
  }
  if (hasEdgeStatus && typeof rawEdge.edgeStatus !== 'string') {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STATUS' };
  }
  if (hasStatus && hasEdgeStatus && rawEdge.status !== rawEdge.edgeStatus) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STATUS' };
  }

  const hasTo = rawEdge.toBranchId !== undefined;
  const hasTarget = rawEdge.targetBranchId !== undefined;
  if (hasTo && hasTarget && rawEdge.toBranchId !== rawEdge.targetBranchId) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_TARGET_BRANCH' };
  }
  const rawTargetBranch = hasTo ? rawEdge.toBranchId : rawEdge.targetBranchId;

  let edgeStatus;
  if (hasEdgeStatus || hasStatus) {
    edgeStatus = hasEdgeStatus ? rawEdge.edgeStatus : rawEdge.status;
  } else if (isValidBranchId(rawTargetBranch)) {
    edgeStatus = 'RESOLVED';
  } else if (rawTargetBranch === null || rawTargetBranch === undefined) {
    edgeStatus = 'UNRESOLVED';
  } else {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_TARGET_BRANCH' };
  }

  let toBranchId = null;
  if (edgeStatus === 'RESOLVED') {
    if (!isValidBranchId(rawTargetBranch)) {
      return { ok: false, reasonCode: 'MALFORMED_RESOLVED_EDGE_TARGET_BRANCH' };
    }
    toBranchId = rawTargetBranch;
  } else if (VALID_UNRESOLVED_STATUS_RE.test(edgeStatus)) {
    if (rawTargetBranch !== null && rawTargetBranch !== undefined && !isValidBranchId(rawTargetBranch)) {
      return { ok: false, reasonCode: 'MALFORMED_EDGE_TARGET_BRANCH' };
    }
    toBranchId = null;
  } else {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STATUS' };
  }

  const hasStarId = rawEdge.starId !== undefined;
  const hasCarrierId = rawEdge.carrierStarId !== undefined;
  if (hasStarId && rawEdge.starId !== null && !isNonEmptySafeId(rawEdge.starId)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STAR_ID' };
  }
  if (hasCarrierId && rawEdge.carrierStarId !== null && !isNonEmptySafeId(rawEdge.carrierStarId)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STAR_ID' };
  }
  if (hasStarId && hasCarrierId && rawEdge.starId !== rawEdge.carrierStarId) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STAR_ID' };
  }
  const starId = hasStarId ? rawEdge.starId : hasCarrierId ? rawEdge.carrierStarId : null;
  if (starId !== null) {
    const catStar = getStarById(starId);
    if (!catStar || (catStar.category !== 'chinh_tinh' && catStar.category !== 'phu_tinh')) {
      return { ok: false, reasonCode: 'MALFORMED_EDGE_STAR_ID' };
    }
  } else if (edgeStatus === 'RESOLVED') {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STAR_ID' };
  }

  const rawFromFn = rawEdge.fromFunctionId ?? rawEdge.sourceFunction ?? rawEdge.sourcePalaceId ?? null;
  const rawToFn = rawEdge.toFunctionId ?? rawEdge.targetFunction ?? rawEdge.targetPalaceId ?? null;
  if (rawFromFn !== null && !isNonEmptySafeId(rawFromFn)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_FUNCTION_ID' };
  }
  if (rawToFn !== null && !isNonEmptySafeId(rawToFn)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_FUNCTION_ID' };
  }

  const rawStem = rawEdge.sourceStem ?? rawEdge.fromStem ?? null;
  if (rawStem !== null && !isNonEmptySafeId(rawStem)) {
    return { ok: false, reasonCode: 'MALFORMED_EDGE_STEM' };
  }

  let relationAxis = 'UNRESOLVED';
  let tuHoaAxis = 'NONE';
  if (edgeStatus === 'RESOLVED') {
    if (fromBranchId === toBranchId) {
      relationAxis = 'LY_TAM';
      tuHoaAxis = 'LY_TAM';
    } else if (oppositeBranch17(fromBranchId) === toBranchId) {
      relationAxis = 'HUONG_TAM';
      tuHoaAxis = 'HUONG_TAM';
    } else {
      relationAxis = 'CROSS_PALACE';
      tuHoaAxis = 'NONE';
    }
  }

  return {
    ok: true,
    edge: {
      fromBranchId,
      sourceBranchId: fromBranchId,
      toBranchId,
      targetBranchId: edgeStatus === 'RESOLVED' ? toBranchId : null,
      slot,
      hoaSlot: slot,
      hoaType,
      starId,
      status: edgeStatus,
      edgeStatus,
      relationAxis,
      tuHoaAxis,
      fromFunctionId: rawFromFn,
      toFunctionId: edgeStatus === 'RESOLVED' ? rawToFn : null,
      sourceStem: rawStem,
      d3CrossProfileDeterminate:
        typeof rawEdge.d3CrossProfileDeterminate === 'boolean' ? rawEdge.d3CrossProfileDeterminate : null,
    },
  };
}

function compareNormalizedEdges(a, b) {
  if (a.fromBranchId !== b.fromBranchId) {
    return a.fromBranchId - b.fromBranchId;
  }
  const slotDiff = SLOT_ORDER_INDEX[a.slot] - SLOT_ORDER_INDEX[b.slot];
  if (slotDiff !== 0) {
    return slotDiff;
  }
  const aTo = a.toBranchId ?? 0;
  const bTo = b.toBranchId ?? 0;
  if (aTo !== bTo) {
    return aTo - bTo;
  }
  const aStar = a.starId ?? '';
  const bStar = b.starId ?? '';
  return aStar < bStar ? -1 : aStar > bStar ? 1 : 0;
}

function extractAndNormalizeEdges(rawGraphOrEdges) {
  if (rawGraphOrEdges === null || rawGraphOrEdges === undefined || typeof rawGraphOrEdges !== 'object') {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_GRAPH_OR_EDGES_INPUT' };
  }
  if (types.isProxy(rawGraphOrEdges)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
  }

  const snap = snapshotData(rawGraphOrEdges, SNAPSHOT_LIMITS);
  if (!snap.ok) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'UNSAFE_OR_MALFORMED_GRAPH_INPUT' };
  }

  const val = snap.value;
  let rawEdges;
  let upstreamStatus = null;
  let upstreamReason = null;

  if (Array.isArray(val)) {
    rawEdges = val;
  } else if (val !== null && typeof val === 'object') {
    const spoofErr = checkGovernanceAndSpoofingGuards(val);
    if (spoofErr) {
      return { ok: false, status: 'BLOCKED', reasonCode: spoofErr };
    }
    if (
      val.ok === false ||
      val.status === 'BLOCKED' ||
      val.status === 'NOT_EVALUABLE' ||
      (val.status === 'UNRESOLVED' && (!Array.isArray(val.edges) || val.edges.length === 0))
    ) {
      const preservedStatus =
        val.status === 'UNRESOLVED' || val.status === 'NOT_EVALUABLE' || val.status === 'BLOCKED'
          ? val.status
          : 'BLOCKED';
      const preservedReason =
        typeof val.reasonCode === 'string' && val.reasonCode.length > 0
          ? val.reasonCode
          : `UPSTREAM_GRAPH_${preservedStatus}`;
      return { ok: false, status: preservedStatus, reasonCode: preservedReason };
    }
    if (!Array.isArray(val.edges)) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'MISSING_EDGES_ARRAY' };
    }
    rawEdges = val.edges;
    if (val.status === 'UNRESOLVED') {
      upstreamStatus = 'UNRESOLVED';
      upstreamReason = typeof val.reasonCode === 'string' && val.reasonCode.length > 0 ? val.reasonCode : null;
    }
  } else {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_GRAPH_OR_EDGES_INPUT' };
  }

  if (rawEdges.length > 512) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'EDGE_COUNT_LIMIT_EXCEEDED' };
  }

  const normalizedEdges = [];
  for (let i = 0; i < rawEdges.length; i += 1) {
    const norm = normalizeSingleEdge(rawEdges[i]);
    if (!norm.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: norm.reasonCode };
    }
    normalizedEdges.push(norm.edge);
  }

  normalizedEdges.sort(compareNormalizedEdges);
  return {
    ok: true,
    edges: normalizedEdges,
    upstreamStatus,
    upstreamReason,
  };
}

function findDuplicatePalaceSlot(edges) {
  const seen = new Set();
  for (let i = 0; i < edges.length; i += 1) {
    const e = edges[i];
    const key = `${e.fromBranchId}:${e.slot}`;
    if (seen.has(key)) {
      return {
        branchId: e.fromBranchId,
        slot: e.slot,
        reasonCode: e.slot === 'hoa_ky' ? 'DUPLICATE_OUTGOING_HOA_KY_EDGE' : 'DUPLICATE_OUTGOING_SLOT_EDGE',
      };
    }
    seen.add(key);
  }
  return null;
}

function canonicalizeCycle(cycleBranches) {
  if (!Array.isArray(cycleBranches) || cycleBranches.length === 0) {
    return [];
  }
  let minIdx = 0;
  for (let i = 1; i < cycleBranches.length; i += 1) {
    if (cycleBranches[i] < cycleBranches[minIdx]) {
      minIdx = i;
    }
  }
  return [...cycleBranches.slice(minIdx), ...cycleBranches.slice(0, minIdx)];
}

function buildEmptySlotSummaries() {
  const bySlot = {};
  for (let i = 0; i < PHI_HOA_SLOTS.length; i += 1) {
    const slot = PHI_HOA_SLOTS[i];
    bySlot[slot] = {
      slot,
      hoaType: SLOT_TO_HOA_TYPE[slot],
      lyTamEdges: [],
      huongTamEdges: [],
      crossPalaceEdges: [],
      unresolvedEdges: [],
      counts: {
        resolved: 0,
        lyTam: 0,
        huongTam: 0,
        crossPalace: 0,
        unresolved: 0,
      },
    };
  }
  return bySlot;
}

function buildEmptyPalaceSummaries() {
  const byPalace = {};
  const palaceList = [];
  for (let b = 1; b <= 12; b += 1) {
    const entry = {
      branchId: b,
      oppositeBranchId: oppositeBranch17(b),
      outgoingResolvedEdges: [],
      incomingResolvedEdges: [],
      lyTamEdges: [],
      huongTamOutgoingEdges: [],
      huongTamIncomingEdges: [],
      crossPalaceOutgoingEdges: [],
      crossPalaceIncomingEdges: [],
      unresolvedOutgoingEdges: [],
    };
    byPalace[b] = entry;
    palaceList.push(entry);
  }
  return { byPalace, palaceList };
}

function buildBlockedRelationClassification(status, reasonCode) {
  const { byPalace, palaceList } = buildEmptyPalaceSummaries();
  return deepFreeze({
    ok: false,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    isComplete48EdgeGraph: false,
    hasUnresolvedEdges: false,
    unresolvedStatuses: [],
    lyTamCount: 0,
    huongTamCount: 0,
    crossPalaceCount: 0,
    unresolvedCount: 0,
    phiNhapBatXuatCount: 0,
    phiNhapDischargedCount: 0,
    counts: {
      totalEdges: 0,
      resolved: 0,
      unresolved: 0,
      lyTam: 0,
      huongTam: 0,
      crossPalace: 0,
      locXuat: 0,
      phiNhapBatXuat: 0,
      phiNhapDischarged: 0,
    },
    lyTamEdges: [],
    huongTamEdges: [],
    crossPalaceEdges: [],
    unresolvedEdges: [],
    lyTamCompact: [],
    huongTamCompact: [],
    locXuatEdges: [],
    locXuatCompact: [],
    phiNhapBatXuatEdges: [],
    phiNhapDischargedEdges: [],
    bySlot: buildEmptySlotSummaries(),
    byPalace,
    palaceList,
  });
}

/**
 * Classifies resolved Phi Hoa edges into:
 * - `lyTamEdges` (`fromBranchId === toBranchId`, centrifugal Ly Tam Tu Hoa)
 * - `huongTamEdges` (`oppositeBranch17(fromBranchId) === toBranchId`, centripetal 1-7 Huong Tam Tu Hoa)
 * - `crossPalaceEdges` (non-self, non-opposite cross-palace transfers)
 * and summarizes per-slot (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) and per-palace structural lists.
 *
 * @param {object | Array<object>} graphOrEdges
 * @param {object} [options]
 */
export function classifyTuHoaRelations(graphOrEdges, options = undefined) {
  const optRes = safeReadOptions(options);
  if (!optRes.ok) {
    return buildBlockedRelationClassification('BLOCKED', optRes.reasonCode);
  }
  const optSpoof = checkGovernanceAndSpoofingGuards(optRes.value);
  if (optSpoof) {
    return buildBlockedRelationClassification('BLOCKED', optSpoof);
  }
  if (hasUnknownOptionKey(optRes.value, BASE_STRUCTURAL_OPTION_KEYS)) {
    return buildBlockedRelationClassification('BLOCKED', 'INVALID_OPTIONS');
  }

  const extracted = extractAndNormalizeEdges(graphOrEdges);
  if (!extracted.ok) {
    return buildBlockedRelationClassification(extracted.status, extracted.reasonCode);
  }

  const dup = findDuplicatePalaceSlot(extracted.edges);
  if (dup) {
    return buildBlockedRelationClassification('BLOCKED', dup.reasonCode);
  }

  const bySlot = buildEmptySlotSummaries();
  const { byPalace, palaceList } = buildEmptyPalaceSummaries();

  const lyTamEdges = [];
  const huongTamEdges = [];
  const crossPalaceEdges = [];
  const unresolvedEdges = [];
  const resolvedEdges = [];

  for (let i = 0; i < extracted.edges.length; i += 1) {
    const edge = extracted.edges[i];
    const slotBucket = bySlot[edge.slot];
    const srcPalace = byPalace[edge.fromBranchId];

    if (edge.edgeStatus !== 'RESOLVED') {
      unresolvedEdges.push(edge);
      slotBucket.unresolvedEdges.push(edge);
      slotBucket.counts.unresolved += 1;
      srcPalace.unresolvedOutgoingEdges.push(edge);
      continue;
    }

    resolvedEdges.push(edge);
    slotBucket.counts.resolved += 1;
    srcPalace.outgoingResolvedEdges.push(edge);
    const dstPalace = byPalace[edge.toBranchId];
    dstPalace.incomingResolvedEdges.push(edge);

    if (edge.fromBranchId === edge.toBranchId) {
      lyTamEdges.push(edge);
      slotBucket.lyTamEdges.push(edge);
      slotBucket.counts.lyTam += 1;
      srcPalace.lyTamEdges.push(edge);
    } else if (oppositeBranch17(edge.fromBranchId) === edge.toBranchId) {
      huongTamEdges.push(edge);
      slotBucket.huongTamEdges.push(edge);
      slotBucket.counts.huongTam += 1;
      srcPalace.huongTamOutgoingEdges.push(edge);
      dstPalace.huongTamIncomingEdges.push(edge);
    } else {
      crossPalaceEdges.push(edge);
      slotBucket.crossPalaceEdges.push(edge);
      slotBucket.counts.crossPalace += 1;
      srcPalace.crossPalaceOutgoingEdges.push(edge);
      dstPalace.crossPalaceIncomingEdges.push(edge);
    }
  }

  const lyTamKeySet = new Set(lyTamEdges.map((e) => `${e.fromBranchId}:${e.slot}`));
  const phiNhapBatXuatEdges = [];
  const phiNhapDischargedEdges = [];
  for (let i = 0; i < resolvedEdges.length; i += 1) {
    const e = resolvedEdges[i];
    if (e.fromBranchId === e.toBranchId) {
      continue;
    }
    if (lyTamKeySet.has(`${e.toBranchId}:${e.slot}`)) {
      phiNhapDischargedEdges.push(e);
    } else {
      phiNhapBatXuatEdges.push(e);
    }
  }

  const locXuatEdges = lyTamEdges.filter((e) => e.slot === 'hoa_loc');
  const lyTamCompact = lyTamEdges.map((e) => ({
    branchId: e.fromBranchId,
    hoaType: e.hoaType,
    starId: e.starId,
  }));
  const huongTamCompact = huongTamEdges.map((e) => ({
    sourceBranchId: e.fromBranchId,
    targetBranchId: e.toBranchId,
    hoaType: e.hoaType,
    starId: e.starId,
  }));
  const locXuatCompact = locXuatEdges.map((e) => ({
    branchId: e.fromBranchId,
    starId: e.starId,
  }));

  const unresolvedStatuses = [...new Set(unresolvedEdges.map((e) => e.edgeStatus))].sort();
  const hasUnresolvedEdges = unresolvedEdges.length > 0 || extracted.upstreamStatus === 'UNRESOLVED';
  const isEmpty = extracted.edges.length === 0;
  const status = isEmpty || hasUnresolvedEdges ? 'UNRESOLVED' : 'RESOLVED';
  const reasonCode = isEmpty
    ? 'EMPTY_EDGE_SET'
    : unresolvedEdges.length > 0
      ? 'CONTAINS_UNRESOLVED_EDGES'
      : extracted.upstreamStatus === 'UNRESOLVED'
        ? extracted.upstreamReason ?? 'UPSTREAM_GRAPH_UNRESOLVED'
        : null;

  return deepFreeze({
    ok: true,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    isComplete48EdgeGraph: extracted.edges.length === 48 && unresolvedEdges.length === 0,
    hasUnresolvedEdges,
    unresolvedStatuses,
    lyTamCount: lyTamEdges.length,
    huongTamCount: huongTamEdges.length,
    crossPalaceCount: crossPalaceEdges.length,
    unresolvedCount: unresolvedEdges.length,
    phiNhapBatXuatCount: phiNhapBatXuatEdges.length,
    phiNhapDischargedCount: phiNhapDischargedEdges.length,
    counts: {
      totalEdges: extracted.edges.length,
      resolved: resolvedEdges.length,
      unresolved: unresolvedEdges.length,
      lyTam: lyTamEdges.length,
      huongTam: huongTamEdges.length,
      crossPalace: crossPalaceEdges.length,
      locXuat: locXuatEdges.length,
      phiNhapBatXuat: phiNhapBatXuatEdges.length,
      phiNhapDischarged: phiNhapDischargedEdges.length,
    },
    lyTamEdges,
    huongTamEdges,
    crossPalaceEdges,
    unresolvedEdges,
    lyTamCompact,
    huongTamCompact,
    locXuatEdges,
    locXuatCompact,
    phiNhapBatXuatEdges,
    phiNhapDischargedEdges,
    bySlot,
    byPalace,
    palaceList,
  });
}

function buildFailedKyTrace({
  status,
  reasonCode,
  terminationReason,
  startBranchId,
  maxHops = null,
  hopCount = 0,
  pathBranches = [],
  steps = [],
  haltedAtBranchId = null,
  unresolvedEdgeStatus = null,
  detailTerminationReason = null,
}) {
  return deepFreeze({
    ok: false,
    status,
    reasonCode,
    terminationReason,
    detailTerminationReason: detailTerminationReason ?? terminationReason,
    unresolvedEdgeStatus,
    haltedAtBranchId,
    startBranchId: isValidBranchId(startBranchId) ? startBranchId : null,
    maxHops,
    hopCount,
    path: [...pathBranches],
    pathBranches: [...pathBranches],
    steps: [...steps],
    cycleClosed: false,
    cycleStartIndex: null,
    cycleLength: 0,
    cycleBranches: [],
    canonicalCycleBranches: [],
    tailBranches: [...pathBranches],
    ...GOVERNANCE_LOCKS,
  });
}

function validateMaxHopsOption(optionsObj) {
  if (!Object.hasOwn(optionsObj, 'maxHops') || optionsObj.maxHops === undefined) {
    return { ok: true, maxHops: MAX_HOPS_DEFAULT };
  }
  const raw = optionsObj.maxHops;
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < MAX_HOPS_MIN || raw > MAX_HOPS_MAX) {
    return { ok: false, reasonCode: 'INVALID_MAX_HOPS' };
  }
  return { ok: true, maxHops: raw };
}

function traceKyFromNormalizedEdges(normalizedEdges, startBranchId, maxHops) {
  const kyByBranch = new Map();
  for (let i = 0; i < normalizedEdges.length; i += 1) {
    const e = normalizedEdges[i];
    if (e.slot !== 'hoa_ky') {
      continue;
    }
    let bucket = kyByBranch.get(e.fromBranchId);
    if (!bucket) {
      bucket = [];
      kyByBranch.set(e.fromBranchId, bucket);
    }
    bucket.push(e);
  }

  const pathBranches = [startBranchId];
  const seenAtIdx = new Map([[startBranchId, 0]]);
  const steps = [];
  let cur = startBranchId;
  let hopCount = 0;

  while (hopCount < maxHops) {
    const outgoing = kyByBranch.get(cur) ?? [];
    if (outgoing.length > 1) {
      return buildFailedKyTrace({
        status: 'BLOCKED',
        reasonCode: 'DUPLICATE_OUTGOING_HOA_KY_EDGE',
        terminationReason: 'DUPLICATE_OUTGOING_HOA_KY_EDGE',
        startBranchId,
        maxHops,
        hopCount,
        pathBranches,
        steps,
        haltedAtBranchId: cur,
      });
    }

    const edge = outgoing.length === 1 ? outgoing[0] : null;
    if (!edge || edge.edgeStatus !== 'RESOLVED' || !isValidBranchId(edge.toBranchId)) {
      const unresolvedEdgeStatus = edge ? edge.edgeStatus : 'MISSING_OUTGOING_HOA_KY_EDGE';
      const detailTerminationReason =
        edge && edge.edgeStatus === 'UNRESOLVED_DISPUTED_STEM'
          ? 'HALTED_UNRESOLVED_DISPUTED_STEM'
          : 'TERMINATED_UNRESOLVED_EDGE';
      return buildFailedKyTrace({
        status: 'UNRESOLVED',
        reasonCode: 'TERMINATED_UNRESOLVED_EDGE',
        terminationReason: 'TERMINATED_UNRESOLVED_EDGE',
        detailTerminationReason,
        unresolvedEdgeStatus,
        startBranchId,
        maxHops,
        hopCount,
        pathBranches,
        steps,
        haltedAtBranchId: cur,
      });
    }

    hopCount += 1;
    const next = edge.toBranchId;
    steps.push({
      hop: hopCount,
      fromBranchId: cur,
      toBranchId: next,
      starId: edge.starId,
      relationAxis: edge.relationAxis,
    });

    if (next === cur) {
      const cycleStartIndex = seenAtIdx.get(cur);
      const cycleBranches = [cur];
      return deepFreeze({
        ok: true,
        status: 'RESOLVED',
        reasonCode: null,
        terminationReason: 'SELF_LOOP_1_HOP',
        detailTerminationReason: 'SELF_LOOP_1_HOP',
        unresolvedEdgeStatus: null,
        haltedAtBranchId: null,
        startBranchId,
        maxHops,
        hopCount,
        path: [...pathBranches],
        pathBranches: [...pathBranches],
        steps,
        cycleClosed: true,
        cycleStartIndex,
        cycleLength: 1,
        cycleBranches,
        canonicalCycleBranches: [cur],
        tailBranches: pathBranches.slice(0, cycleStartIndex),
        ...GOVERNANCE_LOCKS,
      });
    }

    if (seenAtIdx.has(next)) {
      const cycleStartIndex = seenAtIdx.get(next);
      const cycleBranches = pathBranches.slice(cycleStartIndex);
      return deepFreeze({
        ok: true,
        status: 'RESOLVED',
        reasonCode: null,
        terminationReason: 'CYCLE_DETECTED',
        detailTerminationReason: 'CYCLE_DETECTED',
        unresolvedEdgeStatus: null,
        haltedAtBranchId: null,
        startBranchId,
        maxHops,
        hopCount,
        path: [...pathBranches],
        pathBranches: [...pathBranches],
        steps,
        cycleClosed: true,
        cycleStartIndex,
        cycleLength: cycleBranches.length,
        cycleBranches,
        canonicalCycleBranches: canonicalizeCycle(cycleBranches),
        tailBranches: pathBranches.slice(0, cycleStartIndex),
        ...GOVERNANCE_LOCKS,
      });
    }

    pathBranches.push(next);
    seenAtIdx.set(next, pathBranches.length - 1);
    cur = next;
  }

  return buildFailedKyTrace({
    status: 'TRUNCATED_MAX_HOPS',
    reasonCode: 'MAX_HOP_GUARD_ABORT',
    terminationReason: 'MAX_HOP_GUARD_ABORT',
    startBranchId,
    maxHops,
    hopCount,
    pathBranches,
    steps,
    haltedAtBranchId: cur,
  });
}

/**
 * Deterministically traces outgoing `hoa_ky` transfers (`Ky Chuyen Ky`) step-by-step from `startBranchId`.
 * Validates `startBranchId` (`1..12`) and `maxHops` (`1..24`, default `12`).
 *
 * @param {object | Array<object>} graphOrEdges
 * @param {number} startBranchId
 * @param {object} [options]
 */
export function traceKyChuyenKy(graphOrEdges, startBranchId, options = undefined) {
  const optRes = safeReadOptions(options);
  if (!optRes.ok) {
    return buildFailedKyTrace({
      status: 'BLOCKED',
      reasonCode: optRes.reasonCode,
      terminationReason: optRes.reasonCode,
      startBranchId,
    });
  }
  const optSpoof = checkGovernanceAndSpoofingGuards(optRes.value);
  if (optSpoof) {
    return buildFailedKyTrace({
      status: 'BLOCKED',
      reasonCode: optSpoof,
      terminationReason: optSpoof,
      startBranchId,
    });
  }
  if (hasUnknownOptionKey(optRes.value, KY_TRACE_OPTION_KEYS)) {
    return buildFailedKyTrace({
      status: 'BLOCKED',
      reasonCode: 'INVALID_OPTIONS',
      terminationReason: 'INVALID_OPTIONS',
      startBranchId,
    });
  }

  if (!isValidBranchId(startBranchId)) {
    return buildFailedKyTrace({
      status: 'BLOCKED',
      reasonCode: 'INVALID_START_BRANCH_ID',
      terminationReason: 'INVALID_START_BRANCH_ID',
      startBranchId,
    });
  }

  const hopCheck = validateMaxHopsOption(optRes.value);
  if (!hopCheck.ok) {
    return buildFailedKyTrace({
      status: 'BLOCKED',
      reasonCode: 'INVALID_MAX_HOPS',
      terminationReason: 'INVALID_MAX_HOPS',
      startBranchId,
    });
  }

  const extracted = extractAndNormalizeEdges(graphOrEdges);
  if (!extracted.ok) {
    return buildFailedKyTrace({
      status: extracted.status,
      reasonCode: extracted.reasonCode,
      terminationReason: extracted.reasonCode,
      startBranchId,
      maxHops: hopCheck.maxHops,
    });
  }

  return traceKyFromNormalizedEdges(extracted.edges, startBranchId, hopCheck.maxHops);
}

function buildBlockedLocTuyKyTau(status, reasonCode) {
  return deepFreeze({
    ok: false,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    entries: [],
    highlights: [],
    coLandings: [],
    locToKyTransfers: [],
    counts: {
      resolvedChains: 0,
      unresolvedChains: 0,
      highlights: 0,
      coLandings: 0,
      locToKyTransfers: 0,
    },
  });
}

function computeLocTuyKyTauFromNormalizedEdges(normalizedEdges, upstreamStatus, upstreamReason) {
  const kyBySrc = new Map();
  const locBySrc = new Map();
  for (let i = 0; i < normalizedEdges.length; i += 1) {
    const e = normalizedEdges[i];
    if (e.slot === 'hoa_ky') {
      kyBySrc.set(e.fromBranchId, e);
    } else if (e.slot === 'hoa_loc') {
      locBySrc.set(e.fromBranchId, e);
    }
  }

  const entries = [];
  const highlights = [];
  const coLandings = [];
  const locToKyTransfers = [];
  let resolvedChains = 0;
  let unresolvedChains = 0;

  for (let b = 1; b <= 12; b += 1) {
    const kyE = kyBySrc.get(b);
    const originLoc = locBySrc.get(b);

    if (
      kyE &&
      kyE.edgeStatus === 'RESOLVED' &&
      originLoc &&
      originLoc.edgeStatus === 'RESOLVED' &&
      originLoc.toBranchId === kyE.toBranchId
    ) {
      coLandings.push({
        fromBranchId: b,
        toBranchId: originLoc.toBranchId,
        locStarId: originLoc.starId,
        kyStarId: kyE.starId,
        isSelfPalace: originLoc.toBranchId === b,
        isOppositePalace: originLoc.toBranchId === oppositeBranch17(b),
      });
    }

    if (originLoc && originLoc.edgeStatus === 'RESOLVED') {
      const targetKy = kyBySrc.get(originLoc.toBranchId);
      if (targetKy && targetKy.edgeStatus === 'RESOLVED') {
        locToKyTransfers.push({
          startBranchId: b,
          locTargetBranchId: originLoc.toBranchId,
          locStarId: originLoc.starId,
          followKyTargetBranchId: targetKy.toBranchId,
          followKyStarId: targetKy.starId,
          locDestSelfKyXuat: targetKy.toBranchId === originLoc.toBranchId,
          returnsToOrigin: targetKy.toBranchId === b,
          hitsOppositeOfOrigin: targetKy.toBranchId === oppositeBranch17(b),
          coLandsWithOriginKy: Boolean(
            kyE && kyE.edgeStatus === 'RESOLVED' && kyE.toBranchId === originLoc.toBranchId,
          ),
        });
      }
    }

    if (!kyE || kyE.edgeStatus !== 'RESOLVED') {
      unresolvedChains += 1;
      entries.push({
        startBranchId: b,
        status: kyE ? kyE.edgeStatus : 'UNRESOLVED',
      });
      continue;
    }

    const followLoc = locBySrc.get(kyE.toBranchId);
    if (!followLoc || followLoc.edgeStatus !== 'RESOLVED') {
      unresolvedChains += 1;
      entries.push({
        startBranchId: b,
        status: followLoc ? followLoc.edgeStatus : 'UNRESOLVED',
      });
      continue;
    }

    resolvedChains += 1;
    const entry = {
      startBranchId: b,
      status: 'RESOLVED',
      kyTargetBranchId: kyE.toBranchId,
      kyStarId: kyE.starId,
      followLocTargetBranchId: followLoc.toBranchId,
      followLocStarId: followLoc.starId,
      kyDestSelfLocXuat: followLoc.toBranchId === kyE.toBranchId,
      returnsToOrigin: followLoc.toBranchId === b,
      hitsOppositeOfOrigin: followLoc.toBranchId === oppositeBranch17(b),
      convergesWithOriginLoc: Boolean(
        originLoc && originLoc.edgeStatus === 'RESOLVED' && originLoc.toBranchId === followLoc.toBranchId,
      ),
    };
    entries.push(entry);

    if (
      entry.returnsToOrigin ||
      entry.hitsOppositeOfOrigin ||
      entry.convergesWithOriginLoc ||
      entry.kyDestSelfLocXuat
    ) {
      highlights.push({ ...entry });
    }
  }

  const isUnresolved = unresolvedChains > 0 || upstreamStatus === 'UNRESOLVED';
  const status = isUnresolved ? 'UNRESOLVED' : 'RESOLVED';
  const reasonCode =
    unresolvedChains > 0
      ? 'UNRESOLVED_LOC_OR_KY_CHAIN'
      : upstreamStatus === 'UNRESOLVED'
        ? upstreamReason ?? 'UPSTREAM_GRAPH_UNRESOLVED'
        : null;

  return deepFreeze({
    ok: true,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    entries,
    highlights,
    coLandings,
    locToKyTransfers,
    counts: {
      resolvedChains,
      unresolvedChains,
      highlights: highlights.length,
      coLandings: coLandings.length,
      locToKyTransfers: locToKyTransfers.length,
    },
  });
}

/**
 * Identifies structural `Loc Tuy Ky Tau` relations across all 12 branches:
 * - Follow-chain transfers (`b --KY--> Y --LOC--> Z`) and highlights matching committed Layer-3 vectors
 * - Same-source co-landings (`locEdge.toBranchId === kyEdge.toBranchId`)
 * - Loc-to-Ky chain transfers (`b --LOC--> X --KY--> Y`)
 *
 * @param {object | Array<object>} graphOrEdges
 * @param {object} [options]
 */
export function detectLocTuyKyTau(graphOrEdges, options = undefined) {
  const optRes = safeReadOptions(options);
  if (!optRes.ok) {
    return buildBlockedLocTuyKyTau('BLOCKED', optRes.reasonCode);
  }
  const optSpoof = checkGovernanceAndSpoofingGuards(optRes.value);
  if (optSpoof) {
    return buildBlockedLocTuyKyTau('BLOCKED', optSpoof);
  }
  if (hasUnknownOptionKey(optRes.value, BASE_STRUCTURAL_OPTION_KEYS)) {
    return buildBlockedLocTuyKyTau('BLOCKED', 'INVALID_OPTIONS');
  }

  const extracted = extractAndNormalizeEdges(graphOrEdges);
  if (!extracted.ok) {
    return buildBlockedLocTuyKyTau(extracted.status, extracted.reasonCode);
  }

  const dup = findDuplicatePalaceSlot(extracted.edges);
  if (dup) {
    return buildBlockedLocTuyKyTau('BLOCKED', dup.reasonCode);
  }

  return computeLocTuyKyTauFromNormalizedEdges(
    extracted.edges,
    extracted.upstreamStatus,
    extracted.upstreamReason,
  );
}

function buildBlockedStructuralReport(status, reasonCode, maxHops = null) {
  return deepFreeze({
    ok: false,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    tuHoaRelations: buildBlockedRelationClassification(status, reasonCode),
    kyChuyenKy: {
      maxHops,
      maxKyChuyenKyHops: 0,
      distinctCycles: [],
      allCyclesClosed: false,
      truncatedCount: 0,
      unresolvedTraceCount: 0,
      tracesByStartBranch: {},
      traceList: [],
    },
    locTuyKyTau: buildBlockedLocTuyKyTau(status, reasonCode),
  });
}

/**
 * Combines `classifyTuHoaRelations`, all-12-branch `traceKyChuyenKy`, and `detectLocTuyKyTau`
 * into a single deep-frozen structural report (`publication: 'WITHHELD'`, `interpretationAllowed: false`).
 *
 * @param {object | Array<object>} graph
 * @param {object} [options]
 */
export function analyzePhiHoaStructuralRelations(graph, options = undefined) {
  const optRes = safeReadOptions(options);
  if (!optRes.ok) {
    return buildBlockedStructuralReport('BLOCKED', optRes.reasonCode);
  }
  const optSpoof = checkGovernanceAndSpoofingGuards(optRes.value);
  if (optSpoof) {
    return buildBlockedStructuralReport('BLOCKED', optSpoof);
  }
  if (hasUnknownOptionKey(optRes.value, KY_TRACE_OPTION_KEYS)) {
    return buildBlockedStructuralReport('BLOCKED', 'INVALID_OPTIONS');
  }

  const hopCheck = validateMaxHopsOption(optRes.value);
  if (!hopCheck.ok) {
    return buildBlockedStructuralReport('BLOCKED', 'INVALID_MAX_HOPS');
  }

  const extracted = extractAndNormalizeEdges(graph);
  if (!extracted.ok) {
    return buildBlockedStructuralReport(extracted.status, extracted.reasonCode, hopCheck.maxHops);
  }

  const dup = findDuplicatePalaceSlot(extracted.edges);
  if (dup) {
    return buildBlockedStructuralReport('BLOCKED', dup.reasonCode, hopCheck.maxHops);
  }

  const tuHoaRelations = classifyTuHoaRelations(extracted.edges);
  const locTuyKyTau = computeLocTuyKyTauFromNormalizedEdges(
    extracted.edges,
    extracted.upstreamStatus,
    extracted.upstreamReason,
  );

  const maxHops = hopCheck.maxHops;
  const tracesByStartBranch = {};
  const traceList = [];
  const cycleMap = new Map();
  let maxKyChuyenKyHops = 0;
  let truncatedCount = 0;
  let unresolvedTraceCount = 0;

  for (let b = 1; b <= 12; b += 1) {
    const trace = traceKyFromNormalizedEdges(extracted.edges, b, maxHops);
    tracesByStartBranch[b] = trace;
    traceList.push(trace);
    if (trace.hopCount > maxKyChuyenKyHops) {
      maxKyChuyenKyHops = trace.hopCount;
    }
    if (trace.status === 'TRUNCATED_MAX_HOPS') {
      truncatedCount += 1;
    } else if (!trace.ok) {
      unresolvedTraceCount += 1;
    }
    if (trace.cycleBranches.length > 0) {
      const canonical = trace.canonicalCycleBranches;
      const cycleKey = canonical.join(',');
      if (!cycleMap.has(cycleKey)) {
        cycleMap.set(cycleKey, canonical);
      }
    }
  }

  const distinctCycles = [...cycleMap.values()];
  const allCyclesClosed = traceList.every((t) => t.cycleClosed);

  let status = 'RESOLVED';
  let reasonCode = null;
  if (
    tuHoaRelations.status === 'UNRESOLVED' ||
    locTuyKyTau.status === 'UNRESOLVED' ||
    unresolvedTraceCount > 0 ||
    extracted.upstreamStatus === 'UNRESOLVED'
  ) {
    status = 'UNRESOLVED';
    reasonCode =
      tuHoaRelations.reasonCode ??
      locTuyKyTau.reasonCode ??
      (unresolvedTraceCount > 0 ? 'TERMINATED_UNRESOLVED_EDGE' : 'UPSTREAM_GRAPH_UNRESOLVED');
  } else if (truncatedCount > 0) {
    status = 'TRUNCATED_MAX_HOPS';
    reasonCode = 'MAX_HOP_GUARD_ABORT';
  }

  return deepFreeze({
    ok: true,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    tuHoaRelations,
    kyChuyenKy: {
      maxHops,
      maxKyChuyenKyHops,
      distinctCycles,
      allCyclesClosed,
      truncatedCount,
      unresolvedTraceCount,
      tracesByStartBranch,
      traceList,
    },
    locTuyKyTau,
  });
}

export const CROSS_SCHOOL_IDS = deepFreeze([
  'vn_toan_thu',
  'vn_tan_bien',
  'trung_chau',
  'bac_phai_kham_thien',
]);

export const CONSENSUS_TU_HOA_STEMS = deepFreeze(['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
export const DISPUTED_TU_HOA_STEMS = deepFreeze(['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
export const MAX_CHAIN_DEPTH = 12;

const CROSS_SCHOOL_TU_HOA_TABLE = deepFreeze({
  vn_toan_thu: {
    Giáp: { hoa_loc: 'liem_trinh', hoa_quyen: 'pha_quan', hoa_khoa: 'vu_khuc', hoa_ky: 'thai_duong' },
    Ất: { hoa_loc: 'thien_co', hoa_quyen: 'thien_luong', hoa_khoa: 'tu_vi', hoa_ky: 'thai_am' },
    Bính: { hoa_loc: 'thien_dong', hoa_quyen: 'thien_co', hoa_khoa: 'van_xuong', hoa_ky: 'liem_trinh' },
    Đinh: { hoa_loc: 'thai_am', hoa_quyen: 'thien_dong', hoa_khoa: 'thien_co', hoa_ky: 'cu_mon' },
    Mậu: { hoa_loc: 'tham_lang', hoa_quyen: 'thai_am', hoa_khoa: 'huu_bat', hoa_ky: 'thien_co' },
    Kỷ: { hoa_loc: 'vu_khuc', hoa_quyen: 'tham_lang', hoa_khoa: 'thien_luong', hoa_ky: 'van_khuc' },
    Canh: { hoa_loc: 'thai_duong', hoa_quyen: 'vu_khuc', hoa_khoa: 'thai_am', hoa_ky: 'thien_dong' },
    Tân: { hoa_loc: 'cu_mon', hoa_quyen: 'thai_duong', hoa_khoa: 'van_khuc', hoa_ky: 'van_xuong' },
    Nhâm: { hoa_loc: 'thien_luong', hoa_quyen: 'tu_vi', hoa_khoa: 'thien_phu', hoa_ky: 'vu_khuc' },
    Quý: { hoa_loc: 'pha_quan', hoa_quyen: 'cu_mon', hoa_khoa: 'thai_am', hoa_ky: 'tham_lang' },
  },
  vn_tan_bien: {
    Giáp: { hoa_loc: 'liem_trinh', hoa_quyen: 'pha_quan', hoa_khoa: 'vu_khuc', hoa_ky: 'thai_duong' },
    Ất: { hoa_loc: 'thien_co', hoa_quyen: 'thien_luong', hoa_khoa: 'tu_vi', hoa_ky: 'thai_am' },
    Bính: { hoa_loc: 'thien_dong', hoa_quyen: 'thien_co', hoa_khoa: 'van_xuong', hoa_ky: 'liem_trinh' },
    Đinh: { hoa_loc: 'thai_am', hoa_quyen: 'thien_dong', hoa_khoa: 'thien_co', hoa_ky: 'cu_mon' },
    Mậu: { hoa_loc: 'tham_lang', hoa_quyen: 'thai_am', hoa_khoa: 'huu_bat', hoa_ky: 'thien_co' },
    Kỷ: { hoa_loc: 'vu_khuc', hoa_quyen: 'tham_lang', hoa_khoa: 'thien_luong', hoa_ky: 'van_khuc' },
    Canh: { hoa_loc: 'thai_duong', hoa_quyen: 'vu_khuc', hoa_khoa: 'thai_am', hoa_ky: 'thien_dong' },
    Tân: { hoa_loc: 'cu_mon', hoa_quyen: 'thien_luong', hoa_khoa: 'van_khuc', hoa_ky: 'van_xuong' },
    Nhâm: { hoa_loc: 'thien_luong', hoa_quyen: 'tu_vi', hoa_khoa: 'ta_phu', hoa_ky: 'vu_khuc' },
    Quý: { hoa_loc: 'pha_quan', hoa_quyen: 'cu_mon', hoa_khoa: 'thai_am', hoa_ky: 'tham_lang' },
  },
  trung_chau: {
    Giáp: { hoa_loc: 'liem_trinh', hoa_quyen: 'pha_quan', hoa_khoa: 'vu_khuc', hoa_ky: 'thai_duong' },
    Ất: { hoa_loc: 'thien_co', hoa_quyen: 'thien_luong', hoa_khoa: 'tu_vi', hoa_ky: 'thai_am' },
    Bính: { hoa_loc: 'thien_dong', hoa_quyen: 'thien_co', hoa_khoa: 'van_xuong', hoa_ky: 'liem_trinh' },
    Đinh: { hoa_loc: 'thai_am', hoa_quyen: 'thien_dong', hoa_khoa: 'thien_co', hoa_ky: 'cu_mon' },
    Mậu: { hoa_loc: 'tham_lang', hoa_quyen: 'thai_am', hoa_khoa: 'thai_duong', hoa_ky: 'thien_co' },
    Kỷ: { hoa_loc: 'vu_khuc', hoa_quyen: 'tham_lang', hoa_khoa: 'thien_luong', hoa_ky: 'van_khuc' },
    Canh: { hoa_loc: 'thai_duong', hoa_quyen: 'vu_khuc', hoa_khoa: 'thien_dong', hoa_ky: 'thai_am' },
    Tân: { hoa_loc: 'cu_mon', hoa_quyen: 'thai_duong', hoa_khoa: 'van_khuc', hoa_ky: 'van_xuong' },
    Nhâm: { hoa_loc: 'thien_luong', hoa_quyen: 'tu_vi', hoa_khoa: 'thien_phu', hoa_ky: 'vu_khuc' },
    Quý: { hoa_loc: 'pha_quan', hoa_quyen: 'cu_mon', hoa_khoa: 'thai_duong', hoa_ky: 'tham_lang' },
  },
  bac_phai_kham_thien: {
    Giáp: { hoa_loc: 'liem_trinh', hoa_quyen: 'pha_quan', hoa_khoa: 'vu_khuc', hoa_ky: 'thai_duong' },
    Ất: { hoa_loc: 'thien_co', hoa_quyen: 'thien_luong', hoa_khoa: 'tu_vi', hoa_ky: 'thai_am' },
    Bính: { hoa_loc: 'thien_dong', hoa_quyen: 'thien_co', hoa_khoa: 'van_xuong', hoa_ky: 'liem_trinh' },
    Đinh: { hoa_loc: 'thai_am', hoa_quyen: 'thien_dong', hoa_khoa: 'thien_co', hoa_ky: 'cu_mon' },
    Mậu: { hoa_loc: 'tham_lang', hoa_quyen: 'thai_am', hoa_khoa: 'huu_bat', hoa_ky: 'thien_co' },
    Kỷ: { hoa_loc: 'vu_khuc', hoa_quyen: 'tham_lang', hoa_khoa: 'thien_luong', hoa_ky: 'van_khuc' },
    Canh: { hoa_loc: 'thai_duong', hoa_quyen: 'vu_khuc', hoa_khoa: 'thai_am', hoa_ky: 'thien_dong' },
    Tân: { hoa_loc: 'cu_mon', hoa_quyen: 'thai_duong', hoa_khoa: 'van_khuc', hoa_ky: 'van_xuong' },
    Nhâm: { hoa_loc: 'thien_luong', hoa_quyen: 'tu_vi', hoa_khoa: 'ta_phu', hoa_ky: 'vu_khuc' },
    Quý: { hoa_loc: 'pha_quan', hoa_quyen: 'cu_mon', hoa_khoa: 'thai_am', hoa_ky: 'tham_lang' },
  },
});

const DISPUTED_STEM_METADATA = deepFreeze({
  Mậu: {
    disputedSlots: ['hoa_khoa'],
    candidatesBySlot: {
      hoa_loc: ['tham_lang'],
      hoa_quyen: ['thai_am'],
      hoa_khoa: ['huu_bat', 'thai_duong'],
      hoa_ky: ['thien_co'],
    },
    divergenceLabel: 'Hữu Bật vs Thái Dương Khoa',
  },
  Canh: {
    disputedSlots: ['hoa_khoa', 'hoa_ky'],
    candidatesBySlot: {
      hoa_loc: ['thai_duong'],
      hoa_quyen: ['vu_khuc'],
      hoa_khoa: ['thai_am', 'thien_dong', 'thien_phu'],
      hoa_ky: ['thai_am', 'thien_dong', 'thien_tuong'],
    },
    divergenceLabel: 'GYWYT vs GYWTX vs GYWFT vs GYWTY Khoa/Kỵ',
  },
  Tân: {
    disputedSlots: ['hoa_quyen'],
    candidatesBySlot: {
      hoa_loc: ['cu_mon'],
      hoa_quyen: ['thai_duong', 'thien_luong'],
      hoa_khoa: ['van_khuc'],
      hoa_ky: ['van_xuong'],
    },
    divergenceLabel: 'Thái Dương vs Thiên Lương Quyền',
  },
  Nhâm: {
    disputedSlots: ['hoa_khoa'],
    candidatesBySlot: {
      hoa_loc: ['thien_luong'],
      hoa_quyen: ['tu_vi'],
      hoa_khoa: ['ta_phu', 'thien_phu'],
      hoa_ky: ['vu_khuc'],
    },
    divergenceLabel: 'Thiên Phủ vs Tả Phù Khoa',
  },
  Quý: {
    disputedSlots: ['hoa_khoa'],
    candidatesBySlot: {
      hoa_loc: ['pha_quan'],
      hoa_quyen: ['cu_mon'],
      hoa_khoa: ['thai_am', 'thai_duong'],
      hoa_ky: ['tham_lang'],
    },
    divergenceLabel: 'Thái Âm vs Thái Dương Khoa',
  },
});

const TU_CHINH_BRANCH_SET = new Set([1, 4, 7, 10]);
const TU_SINH_BRANCH_SET = new Set([3, 6, 9, 12]);
const TU_MO_BRANCH_SET = new Set([2, 5, 8, 11]);
const NON_NATAL_REFUSED_D3_LAYERS = Object.freeze(['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA']);

function classifyEarthlyBranchGroup(branchId) {
  if (TU_CHINH_BRANCH_SET.has(branchId)) return 'TU_CHINH_VI';
  if (TU_SINH_BRANCH_SET.has(branchId)) return 'TU_SINH';
  if (TU_MO_BRANCH_SET.has(branchId)) return 'TU_MO';
  return 'UNKNOWN';
}

function buildBlockedCrossSchoolMatrixReport(reasonCode, status = 'BLOCKED') {
  return deepFreeze({
    ok: false,
    status,
    reasonCode,
    ...GOVERNANCE_LOCKS,
    proseAllowed: false,
    publicExposure: false,
    decisionOutcome: 'AI_NO_DECISION',
    defaultSchool: 'vn-tam-hop-default',
    authorityStatus: 'GATED_REQUIRE_D3_NON_NATAL_AND_SP01',
    chartDigest: null,
    crossSchoolTuHoaMatrix: null,
    nguHoDonAndLaiNhan: null,
    phiTinhGraphVerification: null,
    authorityBoundary: null,
  });
}

function resolveChartFromChartOrBirthInput(rawInput) {
  if (rawInput === null || rawInput === undefined || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_OR_BIRTH_INPUT' };
  }
  if (types.isProxy(rawInput)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'UNSAFE_INPUT_ACCESSOR_OR_PROXY' };
  }
  const snap = snapshotData(rawInput, SNAPSHOT_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'UNSAFE_OR_MALFORMED_CHART_INPUT' };
  }
  const val = snap.value;
  const spoofErr = checkGovernanceAndSpoofingGuards(val);
  if (spoofErr) {
    return { ok: false, status: 'BLOCKED', reasonCode: spoofErr };
  }
  if (
    val.lunarYearUncertain === true ||
    val.calendarBoundaryUncertain === true ||
    val.provenance?.lunarYearUncertain === true ||
    val.provenance?.calendarBoundaryUncertain === true ||
    val.lunar?.yearBoundaryUncertain === true ||
    val.lunar?.lunarYearUncertain === true ||
    val.lunar?.calendarBoundaryUncertain === true
  ) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
  }

  const isBirthInput =
    Object.hasOwn(val, 'day') &&
    Object.hasOwn(val, 'month') &&
    Object.hasOwn(val, 'year') &&
    Object.hasOwn(val, 'hour') &&
    Object.hasOwn(val, 'gender') &&
    !Object.hasOwn(val, 'palaces');

  if (isBirthInput) {
    const keys = Object.keys(val);
    if (
      keys.length !== 5 ||
      ![val.day, val.month, val.year, val.hour, val.gender].every(Number.isSafeInteger) ||
      ![1, -1].includes(val.gender) ||
      val.hour < 0 ||
      val.hour > 23
    ) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (isB3LunarYearUncertain({ day: val.day, month: val.month, year: val.year })) {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const b3Birth = convertB3({ day: val.day, month: val.month, year: val.year });
    if (!b3Birth.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (b3Birth.calendar?.certainty !== 'COMPUTED') {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    try {
      const cast = castLocalChart(val);
      const chart = cast?.normalizedChart;
      if (!chart?.ok || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
      }
      const { calendar: _cal, ...digestChart } = chart;
      return { ok: true, chart, digest: chartDigest(digestChart) };
    } catch {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
  }

  if (val.ok === false || !Array.isArray(val.palaces) || val.palaces.length !== 12) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
  }
  if (val.calendar !== undefined && val.calendar !== null && !isPlainRecord(val.calendar)) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  if (val.input !== undefined && val.input !== null && !isPlainRecord(val.input)) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  if (isPlainRecord(val.input)) {
    const { day, month, year } = val.input;
    const hasDateInput =
      (day !== undefined && day !== null) ||
      (month !== undefined && month !== null) ||
      (year !== undefined && year !== null);
    if (hasDateInput) {
      if (
        Number.isSafeInteger(day) &&
        Number.isSafeInteger(month) &&
        Number.isSafeInteger(year) &&
        isB3LunarYearUncertain({ day, month, year })
      ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
      }
      const b3Chart = convertB3({ day, month, year });
      if (!b3Chart.ok || b3Chart.calendar?.certainty !== 'COMPUTED') {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
      }
    }
  }
  if (val.calendar?.certainty === 'BOUNDARY_UNCERTAIN') {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
  }
  if (
    (val.calendarCertainty !== undefined && val.calendarCertainty !== 'COMPUTED') ||
    (isPlainRecord(val.calendar) && val.calendar.certainty !== undefined && val.calendar.certainty !== 'COMPUTED')
  ) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
  }
  try {
    const { calendar: _valCal, ...digestVal } = val;
    return { ok: true, chart: val, digest: chartDigest(digestVal) };
  } catch {
    return { ok: true, chart: val, digest: null };
  }
}

/**
 * Independently verifies the Tứ Hóa and Phi Tinh cross-school matrix across:
 * 1. All 10 Heavenly Stems (`Giáp`..`Quý`) × 4 Schools (`vn_toan_thu`, `vn_tan_bien`, `trung_chau`, `bac_phai_kham_thien`),
 *    proving unanimous agreement on the 5 consensus stems (`Giáp`, `Ất`, `Bính`, `Đinh`, `Kỷ`) and exposing
 *    side-by-side divergence matrices (`winner: null`) on the 5 disputed stems (`Mậu`, `Canh`, `Tân`, `Nhâm`, `Quý`).
 * 2. Ngũ Hổ Độn palace stems (`((yearStemIdx % 5) * 2 + 2) % 10` at `Dần`, `branchIndex = 2`) and `Lai Nhân Cung`
 *    (non-Tý/Sửu repeat rule, `Nội Cục` vs `Ngoại Cục`, `Tứ Chính Vị` / `Tứ Sinh` / `Tứ Mộ`).
 * 3. `Tự Hóa` (`Ly Tâm` vs `Hướng Tâm`), `Hóa Kỵ Xung Đối Cung` (`(targetBranch + 6) % 12`),
 *    `Lộc Tùy Kỵ Tẩu`, and `Kỵ Chuyển Kỵ` (bounded 2-step chain + cycle termination `CYCLE_DETECTED` + `MAX_CHAIN_DEPTH = 12`).
 * 4. Strict authority boundary (`MDC-D3/1#L-10` natal-only under `vn-tam-hop-default` vs gated non-natal `D-3` and `SP-01`).
 *
 * @param {object} chartOrBirthInput
 * @param {object} [options]
 */
const ALLOWED_CROSS_SCHOOL_MATRIX_OPTION_KEYS = new Set(['mode', 'tuHoaProfileId', 'maxHops']);

const MATRIX_OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 64,
  depth: 4,
  keys: 32,
  string: 256,
  allowUndefined: true,
  truncate: false,
});

export function verifyTuHoaPhiTinhCrossSchoolMatrix(chartOrBirthInput, options = undefined) {
  const optRes = safeReadOptions(options);
  if (!optRes.ok) {
    return buildBlockedCrossSchoolMatrixReport(optRes.reasonCode);
  }
  if (options !== undefined) {
    const strictOptSnap = snapshotData(options, MATRIX_OPTIONS_SNAPSHOT_LIMITS);
    if (!strictOptSnap.ok || !isPlainRecord(strictOptSnap.value)) {
      return buildBlockedCrossSchoolMatrixReport('INVALID_OPTIONS');
    }
  }
  const optSpoof = checkGovernanceAndSpoofingGuards(optRes.value);
  if (optSpoof) {
    return buildBlockedCrossSchoolMatrixReport(optSpoof);
  }
  if (optRes.value.publicExposure === true) {
    return buildBlockedCrossSchoolMatrixReport('UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED');
  }
  for (const k of Object.keys(optRes.value)) {
    if (!ALLOWED_CROSS_SCHOOL_MATRIX_OPTION_KEYS.has(k)) {
      return buildBlockedCrossSchoolMatrixReport('INVALID_OPTIONS');
    }
  }
  const hopCheck = validateMaxHopsOption(optRes.value);
  if (!hopCheck.ok) {
    return buildBlockedCrossSchoolMatrixReport(hopCheck.reasonCode);
  }
  if (
    optRes.value.mode !== undefined &&
    optRes.value.mode !== PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET &&
    optRes.value.mode !== PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX
  ) {
    return buildBlockedCrossSchoolMatrixReport('INVALID_PHI_TINH_MODE');
  }

  const chartRes = resolveChartFromChartOrBirthInput(chartOrBirthInput);
  if (!chartRes.ok) {
    return buildBlockedCrossSchoolMatrixReport(chartRes.reasonCode, chartRes.status ?? 'BLOCKED');
  }
  const { chart, digest } = chartRes;

  const mode =
    optRes.value.mode === PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX
      ? PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX
      : PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET;
  const tuHoaProfileId =
    typeof optRes.value.tuHoaProfileId === 'string' && optRes.value.tuHoaProfileId.length > 0
      ? optRes.value.tuHoaProfileId
      : 'RUNTIME_ENGINE';

  const graph = buildPhiHoaGraph(chart, { mode, tuHoaProfileId });
  if (!graph.ok) {
    return buildBlockedCrossSchoolMatrixReport(
      graph.reasonCode,
      graph.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED',
    );
  }

  const structuralRelations = analyzePhiHoaStructuralRelations(graph, { maxHops: hopCheck.maxHops });
  if (!structuralRelations.ok) {
    return buildBlockedCrossSchoolMatrixReport(structuralRelations.reasonCode);
  }

  // 1. 10 Heavenly Stems x 4 Schools verification
  const rows = [];
  const byStem = {};
  const disputedStemDivergenceMatrix = {};
  let allConsensusStemsUnanimous = true;
  let allDisputedStemsHaveNullWinner = true;

  for (let stemIndex = 0; stemIndex < TU_HOA_STEMS.length; stemIndex += 1) {
    const stemName = TU_HOA_STEMS[stemIndex];
    const isConsensus = CONSENSUS_TU_HOA_STEMS.includes(stemName);
    const isDisputed = DISPUTED_TU_HOA_STEMS.includes(stemName);

    const schoolsRow = {
      vn_toan_thu: { ...CROSS_SCHOOL_TU_HOA_TABLE.vn_toan_thu[stemName] },
      vn_tan_bien: { ...CROSS_SCHOOL_TU_HOA_TABLE.vn_tan_bien[stemName] },
      trung_chau: { ...CROSS_SCHOOL_TU_HOA_TABLE.trung_chau[stemName] },
      bac_phai_kham_thien: { ...CROSS_SCHOOL_TU_HOA_TABLE.bac_phai_kham_thien[stemName] },
    };

    for (const sch of CROSS_SCHOOL_IDS) {
      if (new Set(Object.values(schoolsRow[sch])).size !== 4) {
        return buildBlockedCrossSchoolMatrixReport('DUPLICATE_CARRIER_IN_CROSS_SCHOOL_ROW');
      }
    }

    const slotAgreement = {};
    const computedDisputedSlots = [];
    for (const slot of TU_HOA_SLOTS) {
      const distinct = new Set(CROSS_SCHOOL_IDS.map((sch) => schoolsRow[sch][slot]));
      slotAgreement[slot] = distinct.size === 1;
      if (distinct.size > 1) {
        computedDisputedSlots.push(slot);
      }
    }
    const allFourSchoolsIdentical = Object.values(slotAgreement).every(Boolean);
    const unanimousAcrossFourSchools = isConsensus && allFourSchoolsIdentical;
    if (isConsensus && !unanimousAcrossFourSchools) {
      allConsensusStemsUnanimous = false;
    }

    const disputedMeta = isDisputed ? DISPUTED_STEM_METADATA[stemName] : null;
    if (
      (isDisputed && JSON.stringify(computedDisputedSlots) !== JSON.stringify(disputedMeta.disputedSlots)) ||
      (!isDisputed && computedDisputedSlots.length > 0)
    ) {
      return buildBlockedCrossSchoolMatrixReport('CROSS_SCHOOL_DISPUTED_SLOT_MISMATCH');
    }
    const row = {
      stemIndex,
      stemName,
      isConsensus,
      isDisputed,
      unanimousAcrossFourSchools,
      winner: null,
      decisionOutcome: 'AI_NO_DECISION',
      schools: schoolsRow,
      disputedSlots: disputedMeta ? [...disputedMeta.disputedSlots] : [],
      candidatesBySlot: disputedMeta
        ? structuredClone(disputedMeta.candidatesBySlot)
        : Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, [schoolsRow.vn_toan_thu[slot]]])),
      divergenceLabel: disputedMeta ? disputedMeta.divergenceLabel : 'UNANIMOUS_CONSENSUS',
    };
    if (isDisputed && row.winner !== null) {
      allDisputedStemsHaveNullWinner = false;
    }
    rows.push(row);
    byStem[stemName] = row;
    if (isDisputed) {
      disputedStemDivergenceMatrix[stemName] = {
        stemIndex,
        stemName,
        winner: null,
        decisionOutcome: 'AI_NO_DECISION',
        disputedSlots: [...disputedMeta.disputedSlots],
        candidatesBySlot: structuredClone(disputedMeta.candidatesBySlot),
        divergenceLabel: disputedMeta.divergenceLabel,
        schools: schoolsRow,
      };
    }
  }

  // 2. Ngũ Hổ Độn Palace Stems & Lai Nhân Cung independent verification
  const stemFormulaChecks = [];
  let allTenStemsFormulaVerified = true;
  for (let yearStemIdx = 0; yearStemIdx <= 9; yearStemIdx += 1) {
    const expectedDanStemIdx = ((yearStemIdx % 5) * 2 + 2) % 10;
    const stemRes = resolvePalaceStems(yearStemIdx);
    const danPalace = stemRes.palaces.find((p) => p.branchId === 3);
    const consecutiveOk = stemRes.palaces.every((p) => {
      const branchIndex0 = p.branchId - 1;
      const offsetFromDan = (branchIndex0 - 2 + 12) % 12;
      const expectedCan = (expectedDanStemIdx + offsetFromDan) % 10;
      return p.canIndex === expectedCan && p.stemName === THIEN_CAN[expectedCan];
    });
    const matched = stemRes.ok && danPalace?.canIndex === expectedDanStemIdx && consecutiveOk;
    if (!matched) {
      allTenStemsFormulaVerified = false;
    }
    stemFormulaChecks.push({
      yearStemIdx,
      yearStemName: THIEN_CAN[yearStemIdx],
      danBranchIndex: 2,
      danBranchId: 3,
      expectedDanStemIdx,
      actualDanStemIdx: danPalace?.canIndex ?? null,
      danStemName: THIEN_CAN[expectedDanStemIdx],
      consecutive12BranchesVerified: consecutiveOk,
      verified: matched,
    });
  }

  const all120LaiNhan = enumerateAll120LaiNhanStates();
  const nonTySuuRepeatRuleVerified = all120LaiNhan.every((state) => {
    if (!state.ok || state.laiNhanBranchId < 3 || state.laiNhanBranchId > 12) return false;
    if (state.laiNhanBranchId !== LAI_NHAN_BRANCH_BY_STEM[state.birthYearStemIndex]) return false;
    if (state.birthYearStemIndex === 7) {
      return (
        state.laiNhanBranchId === 4 &&
        state.naive12BranchHits.length === 2 &&
        state.tiSuuIgnoredBranches.includes(2)
      );
    }
    if (state.birthYearStemIndex === 8) {
      return (
        state.laiNhanBranchId === 3 &&
        state.naive12BranchHits.length === 2 &&
        state.tiSuuIgnoredBranches.includes(1)
      );
    }
    return state.naive12BranchHits.length === 1 && state.tiSuuIgnoredBranches.length === 0;
  });

  const chartPalaceStems = resolvePalaceStems(chart.lunar.canIndex, chart);
  const chartLaiNhan = identifyLaiNhanCung(chart.lunar.canIndex, chart);
  if (!chartPalaceStems.ok || !chartLaiNhan.ok) {
    const failStatus =
      chartPalaceStems.status === 'UNRESOLVED' || chartLaiNhan.status === 'UNRESOLVED'
        ? 'UNRESOLVED'
        : 'BLOCKED';
    return buildBlockedCrossSchoolMatrixReport(
      chartPalaceStems.reasonCode ?? chartLaiNhan.reasonCode ?? 'LAI_NHAN_VERIFICATION_FAILED',
      failStatus,
    );
  }

  const laiNhanBranchGroup = classifyEarthlyBranchGroup(chartLaiNhan.laiNhanBranchId);

  // 3. Tự Hóa (Ly Tâm vs Hướng Tâm), Hóa Kỵ Xung Đối Cung, Lộc Tùy Kỵ Tẩu, Kỵ Chuyển Kỵ
  const { tuHoaRelations, kyChuyenKy, locTuyKyTau } = structuralRelations;

  const lyTamVerified = tuHoaRelations.lyTamEdges.every(
    (e) => e.fromBranchId === e.toBranchId && e.tuHoaAxis === 'LY_TAM',
  );
  const huongTamVerified = tuHoaRelations.huongTamEdges.every(
    (e) => oppositeBranch17(e.fromBranchId) === e.toBranchId && e.tuHoaAxis === 'HUONG_TAM',
  );

  // Hóa Kỵ Xung Đối Cung: for each outgoing hoa_ky edge, impact on (targetBranch + 6) % 12
  const kyEdgesBySource = new Map();
  const locEdgesBySource = new Map();
  for (const e of tuHoaRelations.bySlot.hoa_ky.lyTamEdges
    .concat(tuHoaRelations.bySlot.hoa_ky.huongTamEdges)
    .concat(tuHoaRelations.bySlot.hoa_ky.crossPalaceEdges)) {
    kyEdgesBySource.set(e.fromBranchId, e);
  }
  for (const e of tuHoaRelations.bySlot.hoa_loc.lyTamEdges
    .concat(tuHoaRelations.bySlot.hoa_loc.huongTamEdges)
    .concat(tuHoaRelations.bySlot.hoa_loc.crossPalaceEdges)) {
    locEdgesBySource.set(e.fromBranchId, e);
  }

  const hoaKyXungDoiCungEntries = [];
  let hoaKyXungFormulaVerified = true;
  for (let b = 1; b <= 12; b += 1) {
    const kyE = kyEdgesBySource.get(b);
    if (!kyE) {
      hoaKyXungDoiCungEntries.push({
        fromBranchId: b,
        status: 'UNRESOLVED',
        targetBranchId: null,
        targetBranchIndex: null,
        xungDoiCungBranchId: null,
        xungDoiCungBranchIndex: null,
        formulaMatched: true,
      });
      continue;
    }
    const targetBranchId = kyE.toBranchId;
    const targetBranchIndex = targetBranchId - 1;
    const expectedXungBranchIndex = (targetBranchIndex + 6) % 12;
    const expectedXungBranchId = expectedXungBranchIndex + 1;
    const actualXungBranchId = oppositeBranch17(targetBranchId);
    const formulaMatched = actualXungBranchId === expectedXungBranchId;
    if (!formulaMatched) {
      hoaKyXungFormulaVerified = false;
    }
    hoaKyXungDoiCungEntries.push({
      fromBranchId: b,
      fromBranchIndex: b - 1,
      status: 'RESOLVED',
      kyStarId: kyE.starId,
      targetBranchId,
      targetBranchIndex,
      xungDoiCungBranchId: actualXungBranchId,
      xungDoiCungBranchIndex: expectedXungBranchIndex,
      isSelfLyTamKy: targetBranchId === b,
      isOppositeHuongTamKy: actualXungBranchId === b,
      formulaMatched,
    });
  }

  // Bounded 2-step Kỵ Chuyển Kỵ chain from each branch (step 1: b --KY--> Y, step 2: Y --KY--> Z)
  const twoStepChainsByBranch = {};
  for (let b = 1; b <= 12; b += 1) {
    const step1 = kyEdgesBySource.get(b) ?? null;
    const step2 = step1 ? (kyEdgesBySource.get(step1.toBranchId) ?? null) : null;
    twoStepChainsByBranch[b] = {
      startBranchId: b,
      status: step1 && step2 ? 'RESOLVED' : 'UNRESOLVED',
      step1: step1
        ? {
            fromBranchId: b,
            toBranchId: step1.toBranchId,
            kyStarId: step1.starId,
            xungBranchId: oppositeBranch17(step1.toBranchId),
          }
        : null,
      chuyenKyStep2: step2
        ? {
            fromBranchId: step1.toBranchId,
            toBranchId: step2.toBranchId,
            chuyenKyStarId: step2.starId,
            xungBranchId: oppositeBranch17(step2.toBranchId),
          }
        : null,
      formsImmediate2Cycle: Boolean(step1 && step2 && step2.toBranchId === b),
      formsSelfLoopAtStep1: Boolean(step1 && step1.toBranchId === b),
    };
  }

  // Synthetic 12-branch ring probe for CYCLE_DETECTED at MAX_CHAIN_DEPTH = 12 and depth guard truncation
  const ring12KyEdges = Array.from({ length: 12 }, (_, idx) => ({
    fromBranchId: idx + 1,
    toBranchId: idx === 11 ? 1 : idx + 2,
    slot: 'hoa_ky',
    starId: 'liem_trinh',
    edgeStatus: 'RESOLVED',
  }));
  const syntheticCycleProbe = traceKyChuyenKy(ring12KyEdges, 1, { maxHops: MAX_CHAIN_DEPTH });
  const syntheticDepthGuardProbe = traceKyChuyenKy(ring12KyEdges, 1, { maxHops: 5 });
  const cycleTerminationVerified =
    syntheticCycleProbe.ok === true &&
    syntheticCycleProbe.terminationReason === 'CYCLE_DETECTED' &&
    syntheticCycleProbe.hopCount === MAX_CHAIN_DEPTH &&
    kyChuyenKy.traceList.every(
      (t) =>
        t.terminationReason === 'CYCLE_DETECTED' ||
        t.terminationReason === 'SELF_LOOP_1_HOP' ||
        t.terminationReason === 'TERMINATED_UNRESOLVED_EDGE',
    );
  const depthGuardVerified =
    MAX_CHAIN_DEPTH === 12 &&
    syntheticDepthGuardProbe.ok === false &&
    syntheticDepthGuardProbe.status === 'TRUNCATED_MAX_HOPS' &&
    syntheticDepthGuardProbe.reasonCode === 'MAX_HOP_GUARD_ABORT';

  // 4. Strict Authority Boundary (MDC-D3/1#L-10 Natal vs Non-Natal D-3)
  const probeLeaf = { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' };
  const probeEnv = { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) };
  const natalHookOut = createD3Hook('RUNTIME_ENGINE', { layer: 'NATAL' })(
    probeLeaf,
    'condition',
    '$',
    probeEnv,
  );
  const natalAuthorized = natalHookOut?.status === 'MATCH';

  const nonNatalLayerRefusals = NON_NATAL_REFUSED_D3_LAYERS.map((layer) => {
    const allRefused = TU_HOA_PROFILE_IDS.every((pid) => {
      const out = createD3Hook(pid, { layer })(probeLeaf, 'condition', '$', probeEnv);
      return out?.status === 'UNRESOLVED' && out?.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE');
    });
    return {
      layer,
      allProfilesRefused: allRefused,
      reasonCode: allRefused ? 'TU_HOA_DECADAL_OUT_OF_SCOPE' : 'UNEXPECTED_D3_NON_NATAL_STATE',
    };
  });
  const allNonNatalD3HooksRefused = nonNatalLayerRefusals.every((r) => r.allProfilesRefused);

  return deepFreeze({
    ok: true,
    status: 'VERIFIED_INERT_WITHHELD',
    reasonCode: null,
    ...GOVERNANCE_LOCKS,
    proseAllowed: false,
    publicExposure: false,
    decisionOutcome: 'AI_NO_DECISION',
    defaultSchool: 'vn-tam-hop-default',
    authorityStatus: 'GATED_REQUIRE_D3_NON_NATAL_AND_SP01',
    chartDigest: digest,
    crossSchoolTuHoaMatrix: {
      schools: CROSS_SCHOOL_IDS,
      stems: TU_HOA_STEMS,
      consensusStems: CONSENSUS_TU_HOA_STEMS,
      disputedStems: DISPUTED_TU_HOA_STEMS,
      allConsensusStemsUnanimous,
      allDisputedStemsHaveNullWinner,
      winner: null,
      decisionOutcome: 'AI_NO_DECISION',
      rows,
      byStem,
      disputedStemDivergenceMatrix,
    },
    nguHoDonAndLaiNhan: {
      formula: '((yearStemIdx % 5) * 2 + 2) % 10',
      danBranchIndex: 2,
      danBranchId: 3,
      allTenStemsFormulaVerified,
      stemFormulaChecks,
      nonTySuuRepeatRuleVerified,
      tanCollisionBranches: [2, 4],
      tanLaiNhanBranchId: 4,
      nhamCollisionBranches: [1, 3],
      nhamLaiNhanBranchId: 3,
      noiCucFunctions: NOI_CUC_FUNCTIONS,
      ngoaiCucFunctions: NGOAI_CUC_FUNCTIONS,
      tuChinhViFunctions: TU_CHINH_VI_FUNCTIONS,
      tuChinhBranches: [1, 4, 7, 10],
      tuSinhBranches: [3, 6, 9, 12],
      tuMoBranches: [2, 5, 8, 11],
      chartPalaceStems: {
        birthYearStemIndex: chartPalaceStems.birthYearStemIndex,
        birthYearStemName: chartPalaceStems.birthYearStemName,
        canDanIndex: chartPalaceStems.canDanIndex,
        canDanName: chartPalaceStems.canDanName,
        menhBranchId: chartPalaceStems.menhBranchId,
        palaces: chartPalaceStems.palaces,
      },
      chartLaiNhanCung: {
        birthYearStemIndex: chartLaiNhan.birthYearStemIndex,
        birthYearStemName: chartLaiNhan.birthYearStemName,
        laiNhanBranchId: chartLaiNhan.laiNhanBranchId,
        laiNhanBranchIndex: chartLaiNhan.laiNhanBranchId - 1,
        laiNhanBranchName: chartLaiNhan.laiNhanBranchName,
        laiNhanFunctionId: chartLaiNhan.laiNhanFunctionId,
        cucPolarity: chartLaiNhan.cucPolarity,
        laiNhanClassification: chartLaiNhan.laiNhanClassification,
        isTuChinhVi: chartLaiNhan.isTuChinhVi,
        branchGroup: laiNhanBranchGroup,
        naive12BranchHits: chartLaiNhan.naive12BranchHits,
        canonicalDanToHoiHits: chartLaiNhan.canonicalDanToHoiHits,
        tiSuuIgnoredBranches: chartLaiNhan.tiSuuIgnoredBranches,
        hasTiSuuStemRepeatCollision: chartLaiNhan.hasTiSuuStemRepeatCollision,
      },
    },
    phiTinhGraphVerification: {
      mode,
      tuHoaProfileId,
      totalEdges: graph.edgeStats.totalEdges,
      resolvedEdgeCount: graph.edgeStats.resolvedEdgeCount,
      edgesSha256: graph.edgesSha256,
      tuHoa: {
        lyTamCount: tuHoaRelations.lyTamCount,
        huongTamCount: tuHoaRelations.huongTamCount,
        crossPalaceCount: tuHoaRelations.crossPalaceCount,
        lyTamEdges: tuHoaRelations.lyTamEdges,
        huongTamEdges: tuHoaRelations.huongTamEdges,
        lyTamCompact: tuHoaRelations.lyTamCompact,
        huongTamCompact: tuHoaRelations.huongTamCompact,
        lyTamVerified,
        huongTamVerified,
      },
      hoaKyXungDoiCung: {
        formula: '(targetBranch + 6) % 12',
        formulaVerified: hoaKyXungFormulaVerified,
        entries: hoaKyXungDoiCungEntries,
      },
      locTuyKyTau: {
        status: locTuyKyTau.status,
        sameSourceCoLandings: locTuyKyTau.coLandings,
        followChains: locTuyKyTau.entries,
        locToKyTransfers: locTuyKyTau.locToKyTransfers,
        highlights: locTuyKyTau.highlights,
        counts: locTuyKyTau.counts,
        verified: true,
      },
      kyChuyenKy: {
        MAX_CHAIN_DEPTH,
        maxChainDepth: MAX_CHAIN_DEPTH,
        maxKyChuyenKyHops: kyChuyenKy.maxKyChuyenKyHops,
        distinctCycles: kyChuyenKy.distinctCycles,
        allCyclesClosed: kyChuyenKy.allCyclesClosed,
        twoStepChainsByBranch,
        tracesByStartBranch: kyChuyenKy.tracesByStartBranch,
        cycleTerminationVerified,
        depthGuardVerified,
        syntheticCycleProbe: {
          terminationReason: syntheticCycleProbe.terminationReason,
          hopCount: syntheticCycleProbe.hopCount,
          cycleLength: syntheticCycleProbe.cycleLength,
        },
        syntheticDepthGuardProbe: {
          status: syntheticDepthGuardProbe.status,
          reasonCode: syntheticDepthGuardProbe.reasonCode,
          hopCount: syntheticDepthGuardProbe.hopCount,
        },
      },
    },
    authorityBoundary: {
      defaultSchool: 'vn-tam-hop-default',
      natalYearStemTuHoa: {
        schoolId: 'vn-tam-hop-default',
        contract: D3_CONTRACT,
        decisionKey: 'MDC-D3/1#L-10',
        activeScope: 'NATAL_ONLY',
        authorized: natalAuthorized,
      },
      nonNatalAndPhiTinhGated: {
        authorityStatus: 'GATED_REQUIRE_D3_NON_NATAL_AND_SP01',
        pendingContractsActivated: false,
        interpretationAllowed: false,
        publicExposure: false,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        gatedMechanisms: [
          'CUNG_CAN_PHI_HOA',
          'LAI_NHAN_CUNG',
          'TU_HOA',
          'HOA_KY_XUNG_DOI_CUNG',
          'LOC_TUY_KY_TAU',
          'KY_CHUYEN_KY',
        ],
        d3HookRefusedLayers: NON_NATAL_REFUSED_D3_LAYERS,
        d3RefusalReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
        allNonNatalD3HooksRefused,
        layerChecks: nonNatalLayerRefusals,
      },
    },
  });
}

