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

const MATCHED_V3_STATUSES = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
const UNRESOLVED_V3_STATUSES = new Set(['UNRESOLVED', 'CONTESTED']);
const LIVE_WAVE12_STATES = new Set(['THANH_CACH', 'BIEN_CACH', 'PHA_CACH_CONDITIONAL', 'PHA_CACH_BROKEN', 'CUU_GIAI_RESTORED']);
const LIVE_WAVE16_STATES = new Set(['DAC_CACH', 'PHA_CACH', 'BIEN_CACH', 'BINH_THUONG']);

// Explicit verified formation valence maps (OD-INTERP-01: preserve favourable, unfavourable, mixed, neutral/unresolved).
// Never invert favourable formations (e.g. combo_09 Nguyet Lang Thien Mon, combo_59 Quan Than Khanh Hoi) or default
// adverse/neutral formations to FAVOURABLE.
export const FORMATION_VALENCE_MAP_V3 = Object.freeze({
  'FD-01': 'FAVOURABLE',     // combo_01 Tu Phu Dong Cung
  'FD-02': 'NEUTRAL',        // combo_32 Menh Vo Chinh Dieu (structural condition)
  'FD-03': 'FAVOURABLE',     // combo_36 Ta Huu Dong Cung
  'FD-04': 'FAVOURABLE',     // combo_09 Nguyet Lang Thien Mon
  'FD-05': 'FAVOURABLE',     // combo_59 Quan Than Khanh Hoi
  'FD-06': 'FAVOURABLE',     // combo_03 Co Nguyet Dong Luong
  'FD-P58': 'UNFAVOURABLE',  // combo_58 Kinh Da Giap Menh
  'FD-P3-06': 'FAVOURABLE',  // combo_06 Minh Chau Xuat Hai
  'FD-P3-18': 'FAVOURABLE',  // combo_18 Khoa Minh Loc Am
  'FD-P3-19': 'FAVOURABLE',  // combo_19 Loc Ma Giao Tri
  'FD-P3-25': 'UNFAVOURABLE', // combo_25 Loc Phung Xung Pha
  'FD-P3-27': 'UNFAVOURABLE', // combo_27 Cu Hoa Kinh Duong
  'FD-P3-28': 'UNFAVOURABLE', // combo_28 Phiem Thuy Dao Hoa
  'FD-P3-33': 'FAVOURABLE',  // combo_33 Am Loc
  'FD-P3-54': 'FAVOURABLE',  // combo_54 Phu Tuong Trieu Vien
  'FD-P57': 'UNFAVOURABLE',  // combo_57 Khong Kiep Giap Menh
  'FD-V05A': 'FAVOURABLE',   // combo_05 Nhat Nguyet Tinh Minh
  'FD-V05B': 'FAVOURABLE',   // combo_05 Nhat Nguyet Tinh Minh
  'FD-V07A': 'FAVOURABLE',   // combo_07 Cu Nhat Dong Cung
  'FD-V07B': 'FAVOURABLE',   // combo_07 Cu Nhat Dong Cung
  'FD-V11A': 'FAVOURABLE',   // combo_11 That Sat Trieu Dau
  'FD-V11B': 'FAVOURABLE',   // combo_11 That Sat Trieu Dau
  'FD-V12A': 'FAVOURABLE',   // combo_12 Tham Vu Dong Hanh
  'FD-V12B': 'FAVOURABLE',   // combo_12 Tham Vu Dong Hanh
  'FD-V26A': 'UNFAVOURABLE', // combo_26 Ma Lac Khong Vong
  'FD-V26B': 'UNFAVOURABLE', // combo_26 Ma Lac Khong Vong
  'FD-V34A': 'FAVOURABLE',   // combo_34 Tu Phu Trieu Vien
  'FD-V34B': 'FAVOURABLE',   // combo_34 Tu Phu Trieu Vien
  'FD-V38A': 'FAVOURABLE',   // combo_38 Nhat Nguyet Dong Lam
  'FD-V38B': 'FAVOURABLE',   // combo_38 Nhat Nguyet Dong Lam
  'FD-V48A': 'UNFAVOURABLE', // combo_48 Hinh Tu Giap An
  'FD-V48B': 'UNFAVOURABLE', // combo_48 Hinh Tu Giap An
  'FD-V55A': 'FAVOURABLE',   // combo_55 Nhat Le Trung Thien
  'FD-V55B': 'FAVOURABLE',   // combo_55 Nhat Le Trung Thien
  'FD-C08': 'FAVOURABLE',    // combo_08 Duong Luong Xuong Loc
  'FD-C20': 'FAVOURABLE',    // combo_20 Hung Tu Trieu Vien
  'FD-C24': 'UNFAVOURABLE',  // combo_24 Kinh Da Hiep Ky
  'FD-C29': 'UNFAVOURABLE',  // combo_29 Phong Luu Thai Truong
  'FD-C39': 'FAVOURABLE',    // combo_39 Tho Tinh Nhap Mieu
  'FD-C40': 'MIXED',         // combo_40 Anh Tinh Nhap Mieu (phu quy + co than)
  'FD-C43': 'FAVOURABLE',    // combo_43 Giap De Dang Khoa
  'FD-C49': 'UNFAVOURABLE',  // combo_49 Cu Phung Tu Sat
  'FD-C60A': 'UNFAVOURABLE', // combo_60 Co Cu Dong Lam (adverse tai quan khong ben)
  'FD-C60B': 'FAVOURABLE',   // combo_60 Co Cu Dong Lam (favourable chi cong khanh)
  'FD-C61': 'FAVOURABLE',    // combo_61 Thuy Trung Que Ngac
  'FD-C63': 'FAVOURABLE',    // combo_63 Menh VCD Dac Tam Khong
});

export const FORMATION_VALENCE_MAP_W12 = Object.freeze({
  'WF12-01': 'FAVOURABLE',   // combo_02 Tu Phu Vu Tuong
  'WF12-02': 'MIXED',        // combo_04 Sat Pha Tham
  'WF12-03': 'FAVOURABLE',   // combo_10 Nhat Chieu Loi Mon
  'WF12-04': 'FAVOURABLE',   // combo_13 Hoa Tham
  'WF12-05': 'FAVOURABLE',   // combo_14 Linh Tham
  'WF12-06': 'MIXED',        // combo_15 Thach Trung An Ngoc
  'WF12-07': 'FAVOURABLE',   // combo_16 Tam Ky Gia Hoi
  'WF12-08': 'UNFAVOURABLE', // combo_22 Hinh Ky Giap An (vs Tai Am Giap An)
  'WF12-09': 'UNFAVOURABLE', // combo_30 Nhat Nguyet Tang Huy / Phan Boi
  'WF12-10': 'UNFAVOURABLE', // combo_44 De Ngo Hung Do
  'WF12-11': 'UNFAVOURABLE', // combo_53 Cat Xu Tang Hung
  'WF12-12': 'FAVOURABLE',   // combo_56 Chung Thuy Trieu Dong
});

export const FORMATION_VALENCE_MAP_W16 = Object.freeze({
  'WF16-01': 'FAVOURABLE',   // combo_17 Song Loc Trieu Vien
  'WF16-02': 'UNFAVOURABLE', // combo_23 Menh Ly Phung Khong
  'WF16-03': 'FAVOURABLE',   // combo_35 Thien At Cung Menh
  'WF16-04': 'FAVOURABLE',   // combo_37 Van Tinh Cung Menh
  'WF16-05': 'MIXED',        // combo_41 Kinh Duong Nhap Mieu / Ma Dau Doi Tien
  'WF16-06': 'UNFAVOURABLE', // combo_45 Nhat Nguyet Tat Ach
  'WF16-07': 'UNFAVOURABLE', // combo_46 Khuc Am Dong Cung
  'WF16-08': 'MIXED',        // combo_47 Thien Co Ty Hoi
  'WF16-09': 'UNFAVOURABLE', // combo_50 Lo Bang Mai Thi
  'WF16-10': 'MIXED',        // combo_62 Dong Luong Ty Hoi
});

export function resolveFormationValence(sourceCatalog, definitionId, natalStatus = null) {
  if (sourceCatalog === 'formationsV3') {
    return Object.hasOwn(FORMATION_VALENCE_MAP_V3, definitionId)
      ? FORMATION_VALENCE_MAP_V3[definitionId]
      : 'UNRESOLVED';
  }
  if (sourceCatalog === 'wave12FormationsExt') {
    if (natalStatus === 'PHA_CACH_BROKEN') return 'UNFAVOURABLE';
    if (
      natalStatus === 'PHA_CACH_CONDITIONAL'
      || natalStatus === 'BIEN_CACH'
      || natalStatus === 'CUU_GIAI_RESTORED'
    ) {
      return 'MIXED';
    }
    if (natalStatus === 'THANH_CACH') {
      return Object.hasOwn(FORMATION_VALENCE_MAP_W12, definitionId)
        ? FORMATION_VALENCE_MAP_W12[definitionId]
        : 'UNRESOLVED';
    }
    return 'UNRESOLVED';
  }
  if (sourceCatalog === 'wave16FormationsExt') {
    if (natalStatus === 'PHA_CACH') return 'UNFAVOURABLE';
    if (natalStatus === 'BINH_THUONG') return 'NEUTRAL';
    if (natalStatus === 'BIEN_CACH') return 'MIXED';
    if (natalStatus === 'DAC_CACH') {
      return Object.hasOwn(FORMATION_VALENCE_MAP_W16, definitionId)
        ? FORMATION_VALENCE_MAP_W16[definitionId]
        : 'UNRESOLVED';
    }
    return 'UNRESOLVED';
  }
  if (definitionId === 'combo_21') return 'UNFAVOURABLE';
  return 'UNRESOLVED';
}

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

function scanUnsafeOrSpoof(
  rawValue,
  { maxDepth = 12, maxNodes = 4096, maxKeys = 2048, allowAuthorityKey = false } = {},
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
        if (desc.value !== null && desc.value !== undefined && types.isProxy(desc.value)) {
          unsafeReason = 'PROXY_INPUT_REJECTED';
          return;
        }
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
  if (Object.hasOwn(rawOptions, 'authority')) {
    if (rawOptions.authority !== null && rawOptions.authority !== undefined && types.isProxy(rawOptions.authority)) {
      return { ok: false, reasonCode: 'PROXY_INPUT_REJECTED' };
    }
    clean.authority = rawOptions.authority;
  }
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
    errorCode: outcome === 'BLOCKED' ? reasonCode : null,
    presentation: TEMPORAL_PRESENTATION,
    uncertaintyDegradation: extra.uncertaintyDegradation ?? null,
    scope004D7Ln1Authority: extra.scope004D7Ln1Authority ?? null,
    fdP328Summary: null,
    combo21Dynamics: null,
    natalFormationCounts: null,
    unresolvedFormationHolds: [],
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
  if (rawViewDate === undefined || rawViewDate === null || !isPlainRecord(rawViewDate)) {
    return buildClosedDynamics('BLOCKED', 'UNCERTAIN_TEMPORAL_BOUNDARY', 'INVALID_VIEW_DATE');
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

  // Process formationsV3 (including FD-P3-28):
  // Only formations whose structural status actually matches (APPLIES / APPLIES_UNDER_CONVENTION with non-empty
  // matchedAnchors and without an open VARIANT_CONFLICT_OPEN hold) emit temporal interactions and contradiction
  // signals. Unmatched UNRESOLVED / CONTESTED / conflictHold formations are recorded separately as non-active holds.
  let fdP328Summary = null;
  const defById = new Map(TRUSTED_FORMATION_DEFINITIONS.map((d) => [d.definitionId, d]));
  const matchedV3Results = [];
  const unresolvedFormationHolds = [];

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
        natalValence: resolveFormationValence('formationsV3', 'FD-P3-28', res.status),
        anchors: [...anchors],
        matchedAnchors: [...(res.matchedAnchors ?? [])],
        menhBranchId,
        arrivals,
        effectiveResolution: 'UNRESOLVED',
        gateReasonCode: 'D7_INTERPRETATION_NOT_ADOPTED',
        autoPhaCachApplied: false,
        interpretationAllowed: false,
      };
    }

    const reasonCodes = Array.isArray(res.reasonCodes) ? res.reasonCodes : [];
    const matchedAnchors = Array.isArray(res.matchedAnchors) ? res.matchedAnchors : [];
    const hasConflictHold = reasonCodes.some((c) => c.startsWith('VARIANT_CONFLICT_OPEN:'));
    const heldNonMatch =
      res.heldStructuralStatus === 'DOES_NOT_APPLY' || reasonCodes.includes('CONDITION_NOT_MET');

    if (UNRESOLVED_V3_STATUSES.has(res.status) || hasConflictHold) {
      unresolvedFormationHolds.push({
        sourceCatalog: 'formationsV3',
        definitionId: res.definitionId,
        formationId: res.formationId,
        name: def?.name ?? res.formationId,
        natalStatus: res.status,
        natalValence: resolveFormationValence('formationsV3', res.definitionId, res.status),
        matchedAnchors: [...matchedAnchors],
        reasonCodes: [...reasonCodes],
        phantomInteractionPrevented: true,
      });
      continue;
    }

    if (!MATCHED_V3_STATUSES.has(res.status) || matchedAnchors.length === 0 || heldNonMatch) {
      continue;
    }

    matchedV3Results.push(res);
    const natalPolarity = resolveFormationValence('formationsV3', res.definitionId, res.status);
    for (const anchor of matchedAnchors) {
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
        natalValence: natalPolarity,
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
    const natalPolarity = resolveFormationValence('wave12FormationsExt', r.formationKey, r.state);
    const state = classifyInteractionState({ natalPolarity, arrivals });
    if (!state) continue;

    interactions.push({
      interactionId: `W12:${r.formationKey}:${r.targetAnchor ?? 'menh'}`,
      sourceCatalog: 'wave12FormationsExt',
      definitionId: r.formationKey,
      formationId: r.combinationId,
      name: r.name,
      natalStatus: r.state,
      natalValence: natalPolarity,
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
    const natalPolarity = resolveFormationValence('wave16FormationsExt', r.formationKey, r.state);
    const state = classifyInteractionState({ natalPolarity, arrivals });
    if (!state) continue;

    interactions.push({
      interactionId: `W16:${r.formationKey}:menh`,
      sourceCatalog: 'wave16FormationsExt',
      definitionId: r.formationKey,
      formationId: r.combinationId,
      name: r.name,
      natalStatus: r.state,
      natalValence: natalPolarity,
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
      formationsV3MatchedCount: matchedV3Results.length,
      formationsV3UnresolvedHoldCount: unresolvedFormationHolds.length,
      wave12CatalogCount: WAVE12_FORMATION_CATALOG.length,
      wave12LiveCount: liveWave12.length,
      wave16CatalogCount: WAVE16_FORMATION_CATALOG.length,
      wave16LiveCount: liveWave16.length,
    },
    unresolvedFormationHolds,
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
