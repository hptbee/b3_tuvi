// Private Layer-3 Phase D1 & D2: Tứ Hóa Cross-School 400-Entry Matrix Reconciliation & Carrier Semantic Catalog.
// Pure additive ESM module under backend/private/phiTinh/: zero I/O, zero public exposure,
// zero mutation of backend/src/** or existing phiTinh files, zero scoring/netting/winner selection.
import { createHash } from 'node:crypto';
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { getStarById } from '../../src/engine/starCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { castLocalChart, chartDigestLocal } from './chartDigestLocal.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  B3_PINNED_PROFILE_IDS,
  COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
  EXTENDED_TU_HOA_PROFILES,
  NON_NATAL_BLOCKED_LAYERS,
  STEM_VARIANT_CLASSIFICATION,
  compareChartTuHoaPlacementsAcrossProfiles,
  inspectCrossSchoolTuHoaStemMatrix,
} from './crossSchoolTuHoaMatrixExt.js';
import { KHAM_THIEN_18_CORE_STAR_IDS } from './flyingAndGraph.js';
import {
  D3_OWNER_DECISION_OPTIONS_4,
  UNATTESTED_FOLK_TU_HOA_SWAPS,
  auditUnattestedFolkTuHoaVariants,
} from './temporalWpqContracts.js';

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
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(canonicalValue);
  }
  const keys = Object.keys(value).sort();
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    out[keys[i]] = canonicalValue(value[keys[i]]);
  }
  return out;
}

function sha256Canonical(value) {
  return createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');
}

export const TU_HOA_SEMANTIC_CATALOG_SCHEMA = 'b3.private.phi-tinh.tu-hoa-semantic-catalog/1';

export const TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: TU_HOA_SEMANTIC_CATALOG_SCHEMA,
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
});

const MAJOR_14_SET = new Set([
  'tu_vi',
  'thien_co',
  'thai_duong',
  'vu_khuc',
  'thien_dong',
  'liem_trinh',
  'thien_phu',
  'thai_am',
  'tham_lang',
  'cu_mon',
  'thien_tuong',
  'thien_luong',
  'that_sat',
  'pha_quan',
]);

const SUPPORTING_4_SET = new Set(['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat']);

const TU_CHINH_BRANCHES = new Set([1, 4, 7, 10]);
const TU_SINH_BRANCHES = new Set([3, 6, 9, 12]);
const TU_MO_BRANCHES = new Set([2, 5, 8, 11]);
const STORAGE_PALACE_FUNCTIONS = new Set(['tai_bach', 'dien_trach']);
const EXTENDED_NON_NATAL_BLOCKED_LAYERS = Object.freeze([
  ...new Set([...NON_NATAL_BLOCKED_LAYERS, 'DECADAL']),
]);
const NON_NATAL_BLOCKED_SET = new Set(EXTENDED_NON_NATAL_BLOCKED_LAYERS);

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
  'overrideDefaultProfile',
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
  nodes: 128,
  depth: 6,
  keys: 32,
  string: 256,
  allowUndefined: true,
  truncate: false,
});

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
      if (SPOOF_KEYS.has(key) && desc.value !== undefined) {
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
    ...TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
    ok: false,
    operation,
    status,
    reasonCode,
    ...extra,
  });
}

function branchGroupOf(branchId) {
  if (TU_CHINH_BRANCHES.has(branchId)) return 'TU_CHINH';
  if (TU_SINH_BRANCHES.has(branchId)) return 'TU_SINH';
  if (TU_MO_BRANCHES.has(branchId)) return 'TU_MO';
  return 'UNKNOWN';
}

function opposite17(branchId) {
  return ((branchId - 1 + 6) % 12) + 1;
}

// ============================================================================
// 1. Live Derivation of Originating Stems per (carrierStarId, hoaType) from the 400-cell Matrix
// ============================================================================

function computeOriginatingStemsIndex() {
  const byCarrierSlot = new Map();
  for (const starId of KHAM_THIEN_18_CORE_STAR_IDS) {
    for (const slot of TU_HOA_SLOTS) {
      byCarrierSlot.set(`${starId}:${slot}`, []);
    }
  }

  for (let stemIndex = 0; stemIndex < TU_HOA_STEMS.length; stemIndex += 1) {
    const stemName = TU_HOA_STEMS[stemIndex];
    for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
      const slot = TU_HOA_SLOTS[slotIndex];
      const profilesByCarrier = new Map();
      for (const pid of COMPLETE_CROSS_SCHOOL_PROFILE_IDS) {
        const carrier = EXTENDED_TU_HOA_PROFILES[pid].rows[stemName][slotIndex];
        if (!profilesByCarrier.has(carrier)) {
          profilesByCarrier.set(carrier, []);
        }
        profilesByCarrier.get(carrier).push(pid);
      }
      const khamThienPartialCarrier =
        EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'].rows[stemName][slotIndex];
      const b3Distinct = new Set(
        B3_PINNED_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid].rows[stemName][slotIndex]),
      );

      for (const [carrierStarId, agreeingProfiles] of profilesByCarrier.entries()) {
        const isUnanimous9 = agreeingProfiles.length === COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length;
        const isB3DisputedSlot = b3Distinct.size > 1;
        const agreementClass = isUnanimous9
          ? 'UNANIMOUS_9_COMPLETE'
          : isB3DisputedSlot
            ? 'DISPUTED_D3'
            : 'B3_UNANIMOUS_EXTENDED_DISPUTED';
        const khamThienPartialStatus =
          khamThienPartialCarrier === carrierStarId
            ? 'ATTESTED_MATCH'
            : khamThienPartialCarrier === 'UNRESOLVED_OR_GATED'
              ? 'UNRESOLVED_OR_GATED'
              : 'ATTESTED_OTHER_CARRIER';

        const key = `${carrierStarId}:${slot}`;
        if (!byCarrierSlot.has(key)) {
          throw new Error(`TU_HOA_SEMANTIC_UNEXPECTED_CARRIER:${key}`);
        }
        byCarrierSlot.get(key).push({
          stemIndex,
          stemName,
          agreementClass,
          b3PinnedUnanimous: b3Distinct.size === 1 && b3Distinct.has(carrierStarId),
          completeProfilesAgreeing: agreeingProfiles,
          completeProfilesCount: agreeingProfiles.length,
          completeProfilesTotal: COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length,
          khamThienPartialStatus,
        });
      }
    }
  }

  return byCarrierSlot;
}

const ORIGINATING_STEMS_BY_CARRIER_SLOT = computeOriginatingStemsIndex();

// ============================================================================
// 2. Carrier × HoaType Contextual Semantic Specifications (14 Major + 4 Supporting)
// ============================================================================

const TARGET_PALACE_LAYER_LOCK = deepFreeze({
  activeScope: 'NATAL',
  natalSupported: true,
  nonNatalStatus: 'NON_NATAL_BLOCKED',
  blockedLayers: EXTENDED_NON_NATAL_BLOCKED_LAYERS,
  authorityContract: 'MDC-D3/1#L-10',
});

const DEFAULT_WITNESS_LOCATORS = Object.freeze([
  'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json',
  'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json',
  'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json',
]);

function buildSemanticEntrySpec(carrierStarId, hoaType, spec) {
  const starMeta = getStarById(carrierStarId);
  if (!starMeta) {
    throw new Error(`TU_HOA_SEMANTIC_UNKNOWN_STAR:${carrierStarId}`);
  }
  const key = `${carrierStarId}:${hoaType}`;
  const originatingStems = ORIGINATING_STEMS_BY_CARRIER_SLOT.get(key);
  if (!originatingStems || originatingStems.length === 0) {
    throw new Error(`TU_HOA_SEMANTIC_NO_ORIGINATING_STEMS:${key}`);
  }
  const starClass = MAJOR_14_SET.has(carrierStarId) ? 'MAJOR_14' : 'SUPPORTING_4';
  const hasB3DisputedStem = originatingStems.some((s) => s.agreementClass === 'DISPUTED_D3');
  const hasExtendedOnlyDisputedStem = originatingStems.some(
    (s) => s.agreementClass === 'B3_UNANIMOUS_EXTENDED_DISPUTED',
  );
  const hasDisputedStem = hasB3DisputedStem || hasExtendedOnlyDisputedStem;
  const allStemsUnanimous = originatingStems.every((s) => s.agreementClass === 'UNANIMOUS_9_COMPLETE');
  const allStemsB3Disputed = originatingStems.every((s) => s.agreementClass === 'DISPUTED_D3');
  const allStemsExtendedOnlyDisputed = originatingStems.every(
    (s) => s.agreementClass === 'B3_UNANIMOUS_EXTENDED_DISPUTED',
  );

  return {
    entryId: `tu_hoa_sem:${carrierStarId}:${hoaType}`,
    carrierStarId,
    canonicalStarName: starMeta.displayName,
    starClass,
    hoaType,
    originatingStems,
    originatingAgreementSummary: allStemsUnanimous
      ? 'UNANIMOUS_9_COMPLETE'
      : allStemsB3Disputed
        ? 'DISPUTED_D3_ONLY'
        : allStemsExtendedOnlyDisputed
          ? 'B3_UNANIMOUS_EXTENDED_DISPUTED'
          : hasB3DisputedStem
            ? 'MIXED_WITH_DISPUTED_D3'
            : 'MIXED_UNANIMOUS_AND_EXTENDED_DISPUTED',
    targetPalaceLayer: TARGET_PALACE_LAYER_LOCK,
    contextualPolarity: {
      universalPolarityAllowed: false,
      polarityClass: 'CONTEXT_DEPENDENT_NON_UNIVERSAL',
      favorableContextualModes: spec.favorableContextualModes,
      adverseOrFrictionContextualModes: spec.adverseOrFrictionContextualModes,
      inversionOrEdgeCases: spec.inversionOrEdgeCases,
    },
    hostStarConditions: {
      brightnessSensitiveInNamPhaiAndTrungChau: spec.brightnessSensitive ?? true,
      brightnessIgnoredInKhamThien18: true,
      branchGroupModulators: spec.branchGroupModulators,
      palaceFunctionSensitivity: spec.palaceFunctionSensitivity,
      tuMoStorageCondition: spec.tuMoStorageCondition ?? 'NOT_PRIMARY_STORAGE_MODIFIER',
      vcdBorrowingConstraint: 'D5_HELD_NO_BORROWED_STEM',
    },
    mitigationAndAggravationHooks: {
      coexistenceRule: 'NON_NETTING_BOTH_KEPT',
      mitigatingStarIds: spec.mitigatingStarIds,
      aggravatingStarIds: spec.aggravatingStarIds,
      structuralHooks: spec.structuralHooks,
    },
    competingSchoolRules: {
      namPhaiToanThu: spec.namPhaiToanThu,
      trungChau: spec.trungChau,
      bacPhaiTheDung: spec.bacPhaiTheDung,
    },
    epistemicStatus: {
      epistemicClass: hasDisputedStem
        ? 'UNRESOLVED_OR_GATED'
        : 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      publication: 'WITHHELD',
      interpretationAllowed: false,
      witnessLocators: [...DEFAULT_WITNESS_LOCATORS, ...(spec.extraWitnessLocators ?? [])],
    },
  };
}

const SEMANTIC_ENTRY_DEFINITIONS = [
  // ---- 1. Tử Vi (tu_vi): hoa_quyen (Nhâm), hoa_khoa (Ất) ----
  buildSemanticEntrySpec('tu_vi', 'hoa_quyen', {
    favorableContextualModes: [
      'EXECUTION_WITH_ASSISTANTS_TA_HUU_KHOI_VIET',
      'BRIGHT_OR_SUPPORTED_AUTHORITY_IN_MENH_QUAN',
    ],
    adverseOrFrictionContextualModes: [
      'ISOLATED_SOVEREIGN_RIGIDITY_WITHOUT_TA_HUU',
      'OVERCONTROL_FRICTION_WITH_SAT_OR_KHONG_KIEP',
    ],
    inversionOrEdgeCases: [
      'SOLO_TU_VI_QUYEN_CAN_INTENSIFY_AUTOCRACY_WITHOUT_ASSISTANTS',
      'KONG_KIEP_CO_LOCATION_DISRUPTS_AUTHORITY_WITHOUT_CANCELLING_QUYEN',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'phu_the'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet', 'loc_ton'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['CO_RESIDENT_TA_HUU_CHECK', 'SOLO_TU_VI_ISOLATION_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Nhâm Hóa Quyền elevates imperial command; requires Tả/Hữu/Khôi/Việt to avoid isolated rigidity.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Emphasizes ruler-minister balance (百官朝拱) before treating Quyền as stabilized leadership.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Sinh Niên Quyền on Tử Vi acts as natal authority anchor (Thể); palace Phi Quyền / Tự Hóa Quyền tracked structurally only.',
    },
  }),
  buildSemanticEntrySpec('tu_vi', 'hoa_khoa', {
    favorableContextualModes: [
      'REPUTATION_AND_INSTITUTIONAL_STANDING_IN_MENH_QUAN',
      'MODERATION_OF_AUTOCRATIC_TENDENCY_WITH_ASSISTANTS',
    ],
    adverseOrFrictionContextualModes: [
      'NAME_WITHOUT_SUBSTANCE_WHEN_ISOLATED_OR_HIT_BY_KHONG_KIEP',
      'MITIGATION_LIMIT_CANNOT_ERASE_SEVERE_SAT_BREAKAGE',
    ],
    inversionOrEdgeCases: [
      'HOA_KHOA_REDUCES_FRICTION_SURFACE_BUT_DOES_NOT_CANCEL_CO_LOCATED_BREAKERS',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phuc_duc', 'thien_di'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['KHOA_MITIGATION_LIMIT_NON_NETTING', 'ASSISTANT_SUPPORT_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Ất Hóa Khoa on Tử Vi (unanimous 9/9) grants scholarly/institutional repute; subject to Không/Kiếp hollowing.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Checks Ất-stem simultaneous Thái Âm Kỵ axis interaction across 60-system geometry.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Unanimous Ất Khoa anchor in complete tables; strict Khâm Thiên partial profile marks Ất:hoa_khoa UNRESOLVED_OR_GATED.',
    },
  }),

  // ---- 2. Thiên Cơ (thien_co): hoa_loc (Ất), hoa_quyen (Bính), hoa_khoa (Đinh), hoa_ky (Mậu) ----
  buildSemanticEntrySpec('thien_co', 'hoa_loc', {
    favorableContextualModes: [
      'STRATEGIC_AGILITY_AND_ADAPTIVE_RESOURCE_FLOW',
      'CONSTRUCTIVE_WITH_BRIGHT_THAI_AM_OR_THIEN_LUONG',
    ],
    adverseOrFrictionContextualModes: [
      'RESTLESS_DISPERSION_WITH_KHONG_KIEP_OR_HOA_LINH',
      'LOC_PHUNG_XUNG_PHA_WHEN_HIT_BY_KHONG_KIEP_OR_KY',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_PLUS_KHONG_KIEP_OR_KY_KEEPS_BOTH_GAIN_IMPULSE_AND_LEAKAGE',
    ],
    branchGroupModulators: ['TU_SINH', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'tai_bach', 'quan_loc', 'thien_di'],
    mitigatingStarIds: ['loc_ton', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh', 'kinh_duong', 'da_la'],
    structuralHooks: ['LOC_PHUNG_XUNG_PHA_NON_NETTING', 'MOBILITY_DISPERSION_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Ất Hóa Lộc on Thiên Cơ accelerates planning and movement; unstable if battered by Không/Kiếp/Hỏa/Linh.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Tracks Cơ–Nguyệt–Đồng–Lương fluidity vs excess motion in 60-system combinations.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Ất:hoa_loc = thien_co); mobility-coded Lộc anchor.',
    },
  }),
  buildSemanticEntrySpec('thien_co', 'hoa_quyen', {
    favorableContextualModes: [
      'STABILIZES_THIEN_CO_VOLATILITY_INTO_PLANNING_EXECUTION',
      'EFFECTIVE_IN_QUAN_LOC_AND_MENH_WITH_SUPPORT',
    ],
    adverseOrFrictionContextualModes: [
      'OVERCALCULATING_ANXIETY_OR_TACTICAL_FRICTION_WITH_SAT',
      'SCHEMING_OVEREXTENSION_IN_FALL_BRIGHTNESS',
    ],
    inversionOrEdgeCases: [
      'QUYEN_STABILIZES_INSTABILITY_BUT_AMPLIFIES_CONTROL_FRICTION_WITH_KINH_DA',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'thien_di', 'huynh_de'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['STABILIZATION_VS_CONTROL_FRICTION'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Bính Hóa Quyền anchors Thiên Cơ initiative; watch co-occurring Bính Liêm Trinh Kỵ across chart axes.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Distinguishes decisive planning (Quyền) from restless oscillation across Cơ–Cự / Cơ–Lương / Cơ–Âm pairs.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên strict partial profile holds Bính:hoa_quyen UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thien_co', 'hoa_khoa', {
    favorableContextualModes: [
      'ANALYTICAL_REPUTATION_AND_TECHNICAL_CREDIBILITY',
      'TEMPERED_PROBLEM_SOLVING_WITH_XUONG_KHUC',
    ],
    adverseOrFrictionContextualModes: [
      'THEORETICAL_OVERTHINKING_WITHOUT_EXECUTION_WHEN_LACKING_QUYEN_LOC',
      'MITIGATION_LIMIT_UNDER_HEAVY_SAT_OR_KY',
    ],
    inversionOrEdgeCases: [
      'KHOA_REFINE_INTELLECT_DOES_NOT_ELIMINATE_DINH_CU_MON_KY_FRICTION',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phuc_duc', 'huynh_de'],
    mitigatingStarIds: ['van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Đinh Hóa Khoa clarifies Thiên Cơ acumen; never cancels co-stem Đinh Cự Môn Kỵ.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Evaluates Cơ–Cự / Cơ–Âm intellectual polish alongside Kỵ triggers.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên strict partial profile holds Đinh:hoa_khoa UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thien_co', 'hoa_ky', {
    favorableContextualModes: [
      'DEEP_SPECIALIZED_RESEARCH_OR_INTERNALIZED_CALCULATION_IN_TU_MO_OR_CONTAINED_PALACES',
      'DISCIPLINED_TECHNICAL_FOCUS_WHEN_SUPPORTED_BY_KHOA_OR_XUONG_KHUC',
    ],
    adverseOrFrictionContextualModes: [
      'RUMINATION_MISCALCULATION_AND_DECISION_DEADLOCK',
      'RESTLESS_NERVOUS_STRAIN_IN_MENH_PHUC_DUC_OR_WITH_HOA_LINH_KINH_DA',
    ],
    inversionOrEdgeCases: [
      'KY_ON_WOOD_INTELLECT_STAR_CAN_CHANNEL_INTO_OBSESSED_CRAFT_OR_STALLING_DEPENDING_ON_HOST_AND_BRANCH',
      'TU_MO_CONTAINMENT_CHANGES_EXPRESSION_WITHOUT_ERASING_MENTAL_FRICTION',
    ],
    branchGroupModulators: ['TU_MO', 'TU_SINH', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'phuc_duc', 'quan_loc', 'tat_ach', 'tai_bach', 'dien_trach'],
    tuMoStorageCondition: 'TU_MO_CONTAINMENT_REDUCES_OUTWARD_DISPERSION_KEEPS_INTERNAL_TENSION',
    mitigatingStarIds: ['thien_luong', 'van_xuong', 'van_khuc', 'loc_ton'],
    aggravatingStarIds: ['hoa_tinh', 'linh_tinh', 'kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['TU_MO_KY_STORAGE_MODULATOR', 'COGNITIVE_DEADLOCK_VS_DEPTH_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Mậu Hóa Kỵ (unanimous 9/9) knots Thiên Cơ calculation; severe when colliding with Sát or dim host.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Highlights cognitive deadlock, plan reversal, and mobility mishaps in Cơ-axis systems.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Mậu:hoa_ky UNRESOLVED_OR_GATED.',
    },
  }),

  // ---- 3. Thái Dương (thai_duong): hoa_loc (Canh), hoa_quyen (Tân DISPUTED), hoa_khoa (Mậu/Quý DISPUTED), hoa_ky (Giáp) ----
  buildSemanticEntrySpec('thai_duong', 'hoa_loc', {
    favorableContextualModes: [
      'BRIGHT_DAY_PALACES_YIN_TO_WU_EXPANDING_PUBLIC_STANDING_AND_GENEROSITY',
      'STRONG_VISIBILITY_IN_MENH_QUAN_THIEN_DI',
    ],
    adverseOrFrictionContextualModes: [
      'DIM_NIGHT_PALACES_SHEN_TO_CHOU_EXERTION_WITH_DRAINED_RETURN',
      'LOC_PHUNG_XUNG_PHA_OVEREXTENDED_EXPENDITURE_WITH_KHONG_KIEP_OR_KY',
    ],
    inversionOrEdgeCases: [
      'BRIGHTNESS_DIVERGENCE_MAKES_DIM_THAI_DUONG_LOC_LABORIOUS_RATHER_THAN_EFFORTLESS',
      'CANH_STEM_COMPANION_KHOA_AND_KY_ARE_D3_DISPUTED_ACROSS_4_PERMUTATIONS',
    ],
    branchGroupModulators: ['TU_SINH', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'thien_di', 'tai_bach'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet', 'loc_ton'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['DAY_NIGHT_BRIGHTNESS_SPLIT', 'LOC_PHUNG_XUNG_PHA_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Canh Hóa Lộc (unanimous 9/9 + Khâm Thiên partial) favors bright Thái Dương reputation over private hoarding.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Strictly distinguishes bright (Dần..Ngọ) vs dim (Thân..Sửu) Thái Dương Lộc yield vs fatigue.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Canh:hoa_loc = thai_duong); brightness ignored in 18-star mode.',
    },
  }),
  buildSemanticEntrySpec('thai_duong', 'hoa_quyen', {
    favorableContextualModes: [
      'BRIGHT_PALACE_LEADERSHIP_AND_DECISIVE_PUBLIC_AUTHORITY',
      'COMPENSATES_SOME_PASSIVITY_IN_TRANSITIONAL_PALACES',
    ],
    adverseOrFrictionContextualModes: [
      'DOMINEERING_CONFRONTATION_OR_BURNOUT_WHEN_DIM_OR_HIT_BY_SAT',
      'D3_PROFILE_SPLIT_T1_TAN_BIEN_ASSIGNS_THIEN_LUONG_INSTEAD',
    ],
    inversionOrEdgeCases: [
      'DISPUTED_D3_SLOT_TAN_HOA_QUYEN_MUST_STAY_UNRESOLVED_UNDER_CONSENSUS_MODE',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'phu_mau'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['D3_DISPUTED_TAN_QUYEN_GATE', 'DAY_NIGHT_BRIGHTNESS_SPLIT'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Attested in Ming W1, Qing WS2, VN Thiên Lương, iztro; disputed against T1 Tân Biên §8.23 (Thiên Lương; HW-09 pending).',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Assigns Tân Quyền to Thái Dương; evaluates brightness to distinguish dignity from stubborn conflict.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Tân:hoa_quyen = thai_duong); never overrides B3 D-3 hold.',
    },
    extraWitnessLocators: ['docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json#T1_TANBIEN'],
  }),
  buildSemanticEntrySpec('thai_duong', 'hoa_khoa', {
    favorableContextualModes: [
      'PUBLIC_CLARITY_AND_HONOR_UNDER_TRUNG_CHAU_VARIANT_ONLY',
    ],
    adverseOrFrictionContextualModes: [
      'ABSENT_IN_ALL_5_PINNED_B3_D3_PROFILES_AND_BAC_PHAI',
      'MITIGATION_LIMIT_AND_SCHOOL_DISPUTE_UNRESOLVED',
    ],
    inversionOrEdgeCases: [
      'TRUNG_CHAU_ONLY_DISPUTED_CARRIER_AT_MAU_VDC_AND_QUY_LBT_ZERO_B3_ADOPTION',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'thien_di'],
    mitigatingStarIds: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['TRUNG_CHAU_SECONDARY_DISPUTE_MAU_QUY_KHOA', 'KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'ABSENT_IN_TOAN_THU',
      structuralStance: 'Not assigned to Thái Dương in Ming W1, Qing WS2, or T1 (Mậu uses Hữu Bật; Quý uses Thái Âm).',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Vương Đình Chi assigns Mậu:hoa_khoa = thai_duong (rejecting auxiliary Tứ Hóa); secondary LBT edition splits Quý:hoa_khoa = thai_duong.',
    },
    bacPhaiTheDung: {
      scope: 'ABSENT_IN_BAC_PHAI',
      structuralStance: 'Bắc Phái Khâm Thiên attests Mậu:hoa_khoa = huu_bat and Quý:hoa_khoa = thai_am.',
    },
  }),
  buildSemanticEntrySpec('thai_duong', 'hoa_ky', {
    favorableContextualModes: [
      'BRIGHT_PALACE_THAI_DUONG_KY_CHANNELLED_INTO_PERSISTENT_PUBLIC_RESPONSIBILITY_OR_SPECIALIZED_SCRUTINY',
      'TU_MO_OR_STRUCTURED_SERVICE_CONTAINMENT_WITH_KHOA_ASSISTANTS',
    ],
    adverseOrFrictionContextualModes: [
      'DIM_NIGHT_PALACE_STRAIN_EYES_HEAD_OR_MALE_KIN_FRICTION',
      'REPUTATIONAL_OBSCURATION_AND_UNREWARDED_EXERTION_WITH_SAT',
    ],
    inversionOrEdgeCases: [
      'BRIGHT_VS_DIM_THAI_DUONG_KY_DIVERGES_SHARPLY_IN_NAM_PHAI_AND_TRUNG_CHAU',
      'NEVER_MAKES_CERTAIN_MEDICAL_OR_KIN_MORTALITY_PREDICTION',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'phu_mau', 'phu_the', 'quan_loc', 'tat_ach', 'tai_bach', 'dien_trach'],
    tuMoStorageCondition: 'TU_MO_CONTAINMENT_MODERATES_PUBLIC_EXPOSURE_BUT_RETAINS_INTERNAL_DUTY_STRAIN',
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet', 'thien_luong'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['DAY_NIGHT_BRIGHTNESS_SPLIT', 'TU_MO_KY_STORAGE_MODULATOR', 'NO_MEDICAL_OR_MORTALITY_CERTAINTY'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Giáp Hóa Kỵ (unanimous 9/9 + Khâm Thiên partial) clouds Thái Dương; bright positions endure far better than dim positions.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Contrasts bright Dương Kỵ (toil + scrutiny) with dim Dương Kỵ (reputational or male-kin friction).',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Giáp:hoa_ky = thai_duong); male/father-figure and career-duty Kỵ anchor without brightness tier.',
    },
  }),

  // ---- 4. Vũ Khúc (vu_khuc): hoa_loc (Kỷ), hoa_quyen (Canh), hoa_khoa (Giáp), hoa_ky (Nhâm) ----
  buildSemanticEntrySpec('vu_khuc', 'hoa_loc', {
    favorableContextualModes: [
      'DIRECT_FINANCIAL_AND_EXECUTION_YIELD_IN_TAI_BACH_DIEN_TRACH_MENH',
      'STRONG_SYNERGY_WITH_LOC_TON_THIEN_PHU_OR_TU_MO',
    ],
    adverseOrFrictionContextualModes: [
      'LOC_PHUNG_XUNG_PHA_SHARP_LOSS_WHEN_COLLIDING_WITH_KHONG_KIEP_OR_KY',
      'MATERIALISTIC_ISOLATION_WITH_CO_THAN_QUA_TU_OR_KINH_DA',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_ON_METAL_WEALTH_STAR_WITH_KHONG_KIEP_PRODUCES_CONCURRENT_GAIN_AND_BREACH_NON_NETTING',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['tai_bach', 'dien_trach', 'menh', 'quan_loc', 'phu_the'],
    mitigatingStarIds: ['loc_ton', 'thien_phu', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['LOC_PHUNG_XUNG_PHA_NON_NETTING', 'METAL_ISOLATION_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Kỷ Hóa Lộc on Vũ Khúc (unanimous 9/9) activates wealth-star execution; watch Không/Kiếp breach.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Evaluates Vũ–Phủ / Vũ–Tham / Vũ–Tướng / Vũ–Sát / Vũ–Phá wealth generation vs solitary rigor.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên partial profile holds Kỷ:hoa_loc UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('vu_khuc', 'hoa_quyen', {
    favorableContextualModes: [
      'DECISIVE_FINANCIAL_AND_OPERATIONAL_COMMAND',
      'RESILIENT_ACTION_IN_MENH_QUAN_TAI',
    ],
    adverseOrFrictionContextualModes: [
      'HARSH_RIGIDITY_AND_RELATIONAL_ISOLATION_IN_PHU_THE',
      'CLASH_INTENSIFICATION_WITH_THAT_SAT_PHA_QUAN_OR_KINH_DA',
    ],
    inversionOrEdgeCases: [
      'QUYEN_ON_SOLITARY_METAL_STAR_CAN_IMPROVE_CAREER_DRIVE_WHILE_STRAINING_INTIMATE_PALACES',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'phu_the'],
    mitigatingStarIds: ['thien_phu', 'thien_tuong', 'ta_phu', 'huu_bat', 'loc_ton'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['CAREER_DRIVE_VS_RELATIONAL_RIGIDITY'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Canh Hóa Quyền (unanimous 9/9) reinforces Vũ Khúc decisiveness; prone to harshness in Phu Thê.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Tracks Vũ–Sát / Vũ–Phá operational force requiring Lộc/Khoa moderation.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên partial profile holds Canh:hoa_quyen UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('vu_khuc', 'hoa_khoa', {
    favorableContextualModes: [
      'TEMPERED_FINANCIAL_REPUTATION_AND_ORDERLY_DISCIPLINE',
      'SOFTENS_METAL_HARSHNESS_IN_MENH_QUAN_TAI',
    ],
    adverseOrFrictionContextualModes: [
      'MITIGATION_LIMIT_WHEN_HIT_BY_KINH_DA_HOA_LINH_OR_KHONG_KIEP',
      'CONSERVATIVE_CAUTION_LIMITING_SCALE',
    ],
    inversionOrEdgeCases: [
      'HOA_KHOA_TEMPERING_NEVER_NETS_AWAY_CO_LOCATED_SAT_BREAKERS',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'dien_trach'],
    mitigatingStarIds: ['loc_ton', 'thien_phu', 'van_xuong', 'van_khuc'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Giáp Hóa Khoa (unanimous 9/9) stabilizes Vũ Khúc fiscal honor and professional discipline.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Recognizes Khoa tempering rigid Vũ Khúc pairs without removing co-present Sát risks.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên partial profile holds Giáp:hoa_khoa UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('vu_khuc', 'hoa_ky', {
    favorableContextualModes: [
      'TU_MO_OR_TAI_DIEN_STORAGE_CONTAINMENT_CHANNELING_FRUGALITY_AND_RETENTION',
      'TECHNICAL_CRAFT_OR_AUDIT_DISCIPLINE_WHEN_FREE_OF_SEVERE_SAT',
    ],
    adverseOrFrictionContextualModes: [
      'CASHFLOW_RUPTURE_CAPITAL_SQUEEZE_AND_ABRUPT_BREAKS_WITH_SAT_OR_KHONG_KIEP',
      'SEVERE_ISOLATION_AND_RELATIONAL_SEVERANCE_IN_PHU_THE_OR_MENH',
    ],
    inversionOrEdgeCases: [
      'VU_KHUC_KY_AT_TU_MO_OR_TAI_DIEN_STORAGE_CONTRASTS_WITH_EXPOSED_CAPITAL_RUPTURE',
      'METAL_KY_WITH_KINH_DA_OR_LINH_HOA_HEIGHTENS_SUDDEN_FRICTION_NON_NETTING',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['tai_bach', 'dien_trach', 'menh', 'phu_the', 'tat_ach'],
    tuMoStorageCondition: 'TU_MO_AND_TAI_DIEN_STORAGE_RETENTION_MODIFIER_STILL_RETAINS_RIGIDITY',
    mitigatingStarIds: ['loc_ton', 'thien_phu', 'thien_luong', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['TU_MO_KY_STORAGE_MODULATOR', 'TAI_DIEN_STORAGE_VS_RUPTURE', 'VU_KY_CAPITAL_FRICTION'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Nhâm Hóa Kỵ (unanimous 9/9) brings acute fiscal/relational sharpness; Tứ Mộ / Tài-Điền containment differs from open Sát rupture.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Treats Vũ Khúc Kỵ as decisive cutoff/cashflow choke point, especially under Vũ–Phá / Vũ–Sát / Vũ–Tham.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Nhâm:hoa_ky UNRESOLVED_OR_GATED.',
    },
  }),

  // ---- 5. Thiên Đồng (thien_dong): hoa_loc (Bính), hoa_quyen (Đinh), hoa_khoa (Canh DISPUTED), hoa_ky (Canh DISPUTED) ----
  buildSemanticEntrySpec('thien_dong', 'hoa_loc', {
    favorableContextualModes: [
      'EASE_ENJOYMENT_AND_BENEVOLENT_SUPPORT_IN_PHUC_DUC_MENH',
      'PRODUCTIVE_WHEN_SPURRED_BY_QUYEN_OR_CONSTRUCTIVE_STRUCTURE',
    ],
    adverseOrFrictionContextualModes: [
      'COMPLACENCY_AND_LOW_DRIVE_WHEN_UNSPURRED_IN_MENH_QUAN',
      'LOC_PHUNG_XUNG_PHA_INDULGENT_LEAKAGE_WITH_KHONG_KIEP_OR_KY',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_ON_FORTUNE_STAR_CAN_INDUCE_INERTIA_WITHOUT_ACTIVATING_CATALYSTS',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['phuc_duc', 'menh', 'quan_loc', 'tai_bach'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['COMPLACENCY_VS_STIMULUS_CHECK', 'LOC_PHUNG_XUNG_PHA_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Bính Hóa Lộc (unanimous 9/9) softens hardship but can foster inertia unless galvanized.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Explicitly warns that Thiên Đồng Lộc without spurring pressure risks passivity.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên partial profile holds Bính:hoa_loc UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thien_dong', 'hoa_quyen', {
    favorableContextualModes: [
      'ACTIVATES_AMBITION_AND_RESILIENCE_IN_PASSIVE_THIEN_DONG',
      'CONSTRUCTIVE_ENTREPRENEURIAL_DRIVE_IN_MENH_QUAN',
    ],
    adverseOrFrictionContextualModes: [
      'RESTLESS_STRIVING_OR_EMOTIONAL_IMPATIENCE_WITH_SAT',
      'STRESSED_BY_CO_STEM_DINH_CU_MON_KY_IN_SAME_AXIS',
    ],
    inversionOrEdgeCases: [
      'QUYEN_ON_SOFT_WATER_STAR_REQUIRES_CO_CHECKING_DINH_CU_MON_KY',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'phuc_duc'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['PASSIVE_STAR_QUYEN_ACTIVATION'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Đinh Hóa Quyền (unanimous 9/9) turns Thiên Đồng from passive comfort toward active achievement.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Favors Thiên Đồng Quyền as energizing stimulus compared to pure Đồng Lộc.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; Khâm Thiên partial profile holds Đinh:hoa_quyen UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thien_dong', 'hoa_khoa', {
    favorableContextualModes: [
      'HARMONIOUS_SOCIAL_GRACE_AND_CULTURAL_REPUTATION_IN_DISPUTED_CANH_PROFILES',
    ],
    adverseOrFrictionContextualModes: [
      'DISPUTED_D3_CANH_CELL_GYWTX_AND_GYWTY_VS_GYWYT_AND_GYWFT',
      'MITIGATION_LIMIT_AND_CONFLICT_WITH_MAJORITY_CANH_DONG_KY',
    ],
    inversionOrEdgeCases: [
      'CANH_THIEN_DONG_IS_KHOA_IN_MING_W1_AND_VN_THIEN_LUONG_BUT_KY_IN_QING_WS2_T1_AND_RUNTIME',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'phuc_duc', 'quan_loc'],
    mitigatingStarIds: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['D3_DISPUTED_CANH_KHOA_KY_GATE', 'KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Attested in Ming W1 (GYWTX) and VN Thiên Lương (GYWTY); directly opposed by Qing WS2 & T1 assigning Thiên Đồng Kỵ.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Split between Lục Bân Triệu secondary edition (GYWTY Đồng Khoa) and Vương Đình Chi (GYWFT Đồng Kỵ).',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Bắc Phái ref assigns Canh:hoa_ky = thien_dong; strict partial witness keeps Canh:hoa_khoa UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thien_dong', 'hoa_ky', {
    favorableContextualModes: [
      'STIMULATES_THIEN_DONG_OUT_OF_COMPLACENCY_IN_TU_MO_OR_WATER_CUC_CONTAINMENT',
      'PERSISTENT_SELF_MADE_EFFORT_OVER_TIME',
    ],
    adverseOrFrictionContextualModes: [
      'EMOTIONAL_DISCONTENT_AND_DELAYED_PEACE_OF_MIND',
      'DISPUTED_D3_CANH_CELL_AGAINST_MING_W1_AND_VN_THIEN_LUONG',
    ],
    inversionOrEdgeCases: [
      'CLASSICAL_ANTI_UNIVERSAL_EXAMPLE_WATER_STAR_KY_AT_WATER_CUC_OR_TU_MO_CAN_SPUR_GROWTH_WITHOUT_ERASING_STRAIN',
      'D3_DISPUTED_CANH_KY_STAYS_UNRESOLVED_UNDER_CONSENSUS_MODE',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['phuc_duc', 'menh', 'tai_bach', 'dien_trach', 'quan_loc'],
    tuMoStorageCondition: 'WATER_STAR_AT_TU_MO_OR_WATER_CUC_SPURS_PRODUCTIVE_EFFORT_WHILE_KEEPING_RESTLESSNESS',
    mitigatingStarIds: ['loc_ton', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['D3_DISPUTED_CANH_KHOA_KY_GATE', 'TU_MO_KY_STORAGE_MODULATOR', 'WATER_CUC_KY_MODULATOR'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Attested in Qing WS2, T1, iztro, RUNTIME_ENGINE (GYWYT); disputed against Ming W1 (Thiên Tướng Kỵ) and VN Thiên Lương (Thái Âm Kỵ).',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Vương Đình Chi (GYWFT) highlights Thiên Đồng Kỵ as labor/anxiety that can nonetheless galvanize passive Đồng.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Bắc Phái ref uses GYWYT (Đồng Kỵ); strict partial witness keeps Canh:hoa_ky UNRESOLVED_OR_GATED.',
    },
  }),

  // ---- 6. Liêm Trinh (liem_trinh): hoa_loc (Giáp), hoa_ky (Bính) ----
  buildSemanticEntrySpec('liem_trinh', 'hoa_loc', {
    favorableContextualModes: [
      'CHARISMATIC_SOCIAL_NETWORKING_AND_RESOURCE_MAGNETISM',
      'REFINES_LIEM_TRINH_SHARPNESS_INTO_COMMERCIAL_OR_DIPLOMATIC_CHANNEL',
    ],
    adverseOrFrictionContextualModes: [
      'ROMANTIC_OR_ETHICAL_ENTANGLEMENT_WITH_THAM_LANG_AND_DAO_HOA_STARS',
      'LOC_PHUNG_XUNG_PHA_VOLATILITY_WITH_KHONG_KIEP_OR_SAT',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_ON_SECONDARY_PEACH_BLOSSOM_STAR_AMPLIFIES_BOTH_ATTRACTION_AND_ENTANGLEMENT_RISK',
    ],
    branchGroupModulators: ['TU_SINH', 'TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'tai_bach', 'thien_di'],
    mitigatingStarIds: ['thien_phu', 'thien_tuong', 'loc_ton', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['LOC_PHUNG_XUNG_PHA_NON_NETTING', 'ENTANGLEMENT_VS_DIPLOMACY_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Giáp Hóa Lộc (unanimous 9/9 + Khâm Thiên partial) softens Liêm Trinh rigidity and enhances social leverage.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Distinguishes refined Liêm Lộc (with Phủ/Tướng) from sentimental entanglement (with Tham/Đào).',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Giáp:hoa_loc = liem_trinh).',
    },
  }),
  buildSemanticEntrySpec('liem_trinh', 'hoa_ky', {
    favorableContextualModes: [
      'TU_MO_OR_DISCIPLINED_COMPLIANCE_CONTAINMENT_WITH_THIEN_PHU_OR_KHOA',
      'STRICT_LEGAL_OR_INSTITUTIONAL_SCRUTINY_FOCUS',
    ],
    adverseOrFrictionContextualModes: [
      'LEGAL_DISPUTE_BLOOD_OR_EMOTIONAL_ENTANGLEMENT_WITH_SAT_OR_BACH_HO',
      'COMPOUNDED_VOLATILITY_IN_LIEM_THAM_TY_HOI_OR_WITH_KHONG_KIEP',
    ],
    inversionOrEdgeCases: [
      'LIEM_TRINH_KY_IS_CLASSICAL_HIGH_FRICTION_CARRIER_YET_STILL_REQUIRES_HOST_AND_BRANCH_CONTEXT',
      'NEVER_MAKES_CERTAIN_MEDICAL_LEGAL_OR_MORTALITY_PREDICTION',
    ],
    branchGroupModulators: ['TU_SINH', 'TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'tat_ach', 'thien_di', 'tai_bach', 'dien_trach'],
    tuMoStorageCondition: 'TU_MO_CONTAINMENT_TESTS_SELF_RESTRAINT_WITHOUT_ERASING_COMPLIANCE_TENSION',
    mitigatingStarIds: ['thien_phu', 'thien_tuong', 'loc_ton', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['LIEM_KY_HIGH_FRICTION_GUARD', 'TU_MO_KY_STORAGE_MODULATOR', 'NO_MEDICAL_OR_MORTALITY_CERTAINTY'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Bính Hóa Kỵ (unanimous 9/9 + Khâm Thiên partial) is classically severe with Sát/Hình/Bạch Hổ; requires full palace check.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Separates emotional/sentimental entanglement from compliance/procedural crises across Liêm systems.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Bính:hoa_ky = liem_trinh).',
    },
  }),

  // ---- 7. Thiên Phủ (thien_phu): hoa_khoa (Canh DISPUTED VDC, Nhâm DISPUTED Toàn Thư/Trung Châu) ----
  buildSemanticEntrySpec('thien_phu', 'hoa_khoa', {
    favorableContextualModes: [
      'CONSERVATIVE_TREASURY_TRUSTWORTHINESS_AND_STEADY_CUSTODIANSHIP',
      'STABILIZES_REPUTATION_IN_TAI_BACH_DIEN_TRACH_MENH',
    ],
    adverseOrFrictionContextualModes: [
      'D3_DISPUTED_SLOT_NHAM_KHOA_VS_TA_PHU_AND_CANH_KHOA_VDC_ONLY',
      'EMPTY_TREASURY_RISK_WITH_KHONG_KIEP_DESPITE_KHOA',
    ],
    inversionOrEdgeCases: [
      'ABSENT_IN_RUNTIME_ENGINE_T1_IZTRO_AND_BAC_PHAI_WHICH_ASSIGN_TA_PHU_AT_NHAM_KHOA',
      'MITIGATION_LIMIT_CANNOT_REFILL_EMPTY_TREASURY_HIT_BY_KHONG_KIEP',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['tai_bach', 'dien_trach', 'menh', 'quan_loc'],
    mitigatingStarIds: ['loc_ton', 'ta_phu', 'huu_bat', 'thien_tuong'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['D3_DISPUTED_NHAM_KHOA_PHU_VS_TA_PHU', 'EMPTY_TREASURY_KHONG_KIEP_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Ming W1 (woodblock 府 clear) & Qing WS2 assign Nhâm:hoa_khoa = thien_phu; T1 & iztro assign ta_phu.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Both Vương Đình Chi and Lục Bân Triệu assign Nhâm:hoa_khoa = thien_phu; VDC also assigns Canh:hoa_khoa = thien_phu (GYWFT).',
    },
    bacPhaiTheDung: {
      scope: 'ABSENT_IN_BAC_PHAI',
      structuralStance: 'Khâm Thiên Bắc Phái assigns Nhâm:hoa_khoa = ta_phu and does not give Thiên Phủ Hóa Khoa.',
    },
    extraWitnessLocators: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:51-58'],
  }),

  // ---- 8. Thái Âm (thai_am): hoa_loc (Đinh), hoa_quyen (Mậu), hoa_khoa (Canh/Quý DISPUTED), hoa_ky (Ất + Canh DISPUTED) ----
  buildSemanticEntrySpec('thai_am', 'hoa_loc', {
    favorableContextualModes: [
      'BRIGHT_NIGHT_PALACES_SHEN_TO_CHOU_ACCUMULATING_PROPERTY_AND_STEADY_WEALTH',
      'STRONG_SYNERGY_IN_DIEN_TRACH_TAI_BACH_PHUC_DUC',
    ],
    adverseOrFrictionContextualModes: [
      'DIM_DAY_PALACES_YIN_TO_WU_HIDDEN_LEAKAGE_OR_EMOTIONAL_OVERCONCERN',
      'LOC_PHUNG_XUNG_PHA_DISRUPTION_WITH_KHONG_KIEP_OR_KY',
    ],
    inversionOrEdgeCases: [
      'BRIGHTNESS_INVERSION_BETWEEN_NIGHT_AND_DAY_PALACES_MODULATES_THAI_AM_LOC',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['dien_trach', 'tai_bach', 'phuc_duc', 'menh'],
    mitigatingStarIds: ['loc_ton', 'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh', 'kinh_duong', 'da_la'],
    structuralHooks: ['NIGHT_DAY_BRIGHTNESS_SPLIT', 'LOC_PHUNG_XUNG_PHA_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Đinh Hóa Lộc (unanimous 9/9 + Khâm Thiên partial) excels in bright night palaces for asset accumulation.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Evaluates night-palace wealth accumulation vs day-palace inward depletion.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Đinh:hoa_loc = thai_am); brightness ignored in 18-star mode.',
    },
  }),
  buildSemanticEntrySpec('thai_am', 'hoa_quyen', {
    favorableContextualModes: [
      'QUIET_STRATEGIC_CONTROL_AND_ASSET_STEWARDSHIP_WHEN_BRIGHT',
      'EMPOWERING_IN_DIEN_TRACH_TAI_BACH_MENH',
    ],
    adverseOrFrictionContextualModes: [
      'COVERT_CONTROL_OR_DOMESTIC_FRICTION_WHEN_DIM_OR_HIT_BY_SAT',
      'INTERPLAY_WITH_CO_STEM_MAU_THIEN_CO_KY',
    ],
    inversionOrEdgeCases: [
      'SOFT_WATER_STAR_QUYEN_ACTS_THROUGH_STEADY_CONTROL_RATHER_THAN_OVERT_FORCE',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['dien_trach', 'tai_bach', 'menh', 'phu_the'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['NIGHT_DAY_BRIGHTNESS_SPLIT'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Mậu Hóa Quyền (unanimous 9/9 + Khâm Thiên partial) strengthens quiet administrative and asset control.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Checks brightness and concurrent Mậu Thiên Cơ Kỵ tension.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Mậu:hoa_quyen = thai_am).',
    },
  }),
  buildSemanticEntrySpec('thai_am', 'hoa_khoa', {
    favorableContextualModes: [
      'REFINED_FINANCIAL_REPUTATION_AND_ARTISTIC_OR_SCHOLARLY_GRACE',
      'CALMING_INFLUENCE_IN_PHUC_DUC_MENH_TAI_BACH',
    ],
    adverseOrFrictionContextualModes: [
      'DISPUTED_D3_AT_CANH_KHOA_AND_SECONDARY_SPLIT_AT_QUY_KHOA',
      'MITIGATION_LIMIT_UNDER_DIM_HOST_OR_SEVERE_SAT',
    ],
    inversionOrEdgeCases: [
      'QUY_KHOA_IS_UNANIMOUS_ACROSS_ALL_5_B3_PROFILES_AND_KHAM_THIEN_BUT_SPLIT_IN_LBT_SECONDARY',
      'CANH_KHOA_IS_D3_DISPUTED_ACROSS_THREE_CANDIDATE_STARS',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['phuc_duc', 'menh', 'tai_bach', 'dien_trach'],
    mitigatingStarIds: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['D3_DISPUTED_CANH_KHOA_KY_GATE', 'KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Quý Hóa Khoa = Thái Âm across all 5 B3 profiles; Canh Hóa Khoa = Thái Âm in Qing WS2/T1/iztro/RUNTIME but not Ming W1.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Vương Đình Chi keeps Quý:hoa_khoa = thai_am; Lục Bân Triệu secondary edition splits Quý:hoa_khoa = thai_duong.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness at Quý:hoa_khoa = thai_am; Canh:hoa_khoa held UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thai_am', 'hoa_ky', {
    favorableContextualModes: [
      'TU_MO_OR_TAI_DIEN_STORAGE_CONTAINMENT_IN_BRIGHT_NIGHT_PALACES_HOLDING_ASSETS_PRIVATELY',
      'WATER_CUC_OR_QUIET_SAVINGS_DISCIPLINE_WHEN_FREE_OF_KHONG_KIEP',
    ],
    adverseOrFrictionContextualModes: [
      'DIM_DAY_PALACE_ASSET_EROSION_EMOTIONAL_ANXIETY_OR_FEMALE_KIN_STRAIN',
      'CONCEALED_LOSS_WHEN_COMBINED_WITH_KHONG_KIEP_OR_SAT',
    ],
    inversionOrEdgeCases: [
      'BRIGHT_NIGHT_OR_TU_MO_THAI_AM_KY_CONTAINS_WEALTH_BETTER_THAN_DIM_DAY_EXPOSURE',
      'AT_KY_IS_UNANIMOUS_9_OF_9_WHEREAS_CANH_KY_IS_DISPUTED_VN_THIEN_LUONG_AND_LBT_ONLY',
      'NEVER_MAKES_CERTAIN_MEDICAL_FERTILITY_OR_KIN_MORTALITY_PREDICTION',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['tai_bach', 'dien_trach', 'phuc_duc', 'phu_the', 'phu_mau', 'menh'],
    tuMoStorageCondition: 'TU_MO_AND_TAI_DIEN_STORAGE_CONTAINS_WATER_WEALTH_KY_WITHOUT_ERASING_INWARD_WORRY',
    mitigatingStarIds: ['loc_ton', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh', 'kinh_duong', 'da_la'],
    structuralHooks: ['TU_MO_KY_STORAGE_MODULATOR', 'WATER_CUC_KY_MODULATOR', 'NIGHT_DAY_BRIGHTNESS_SPLIT', 'NO_MEDICAL_OR_MORTALITY_CERTAINTY'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Ất Hóa Kỵ unanimous 9/9 + Khâm Thiên partial; Canh Hóa Kỵ = Thái Âm only in VN Thiên Lương (GYWTY).',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Contrasts bright Thái Âm Kỵ (retentive anxiety / covert planning) with dim Thái Âm Kỵ (erosion / domestic strain).',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Ất:hoa_ky = thai_am); female/mother/property Kỵ anchor.',
    },
  }),

  // ---- 9. Tham Lang (tham_lang): hoa_loc (Mậu), hoa_quyen (Kỷ), hoa_ky (Quý) ----
  buildSemanticEntrySpec('tham_lang', 'hoa_loc', {
    favorableContextualModes: [
      'VERSATILE_RESOURCEFULNESS_SOCIAL_REACH_AND_EXPANSIVE_DESIRE',
      'SYNERGISTIC_WITH_HOA_TINH_OR_LINH_TINH_IN_TU_MO_WHEN_UNBROKEN',
    ],
    adverseOrFrictionContextualModes: [
      'EXCESSIVE_APPETITE_OR_DISPERSION_WITH_KHONG_KIEP_OR_CHUONG_KHUC_ENTANGLEMENT',
      'LOC_PHUNG_XUNG_PHA_SPECULATIVE_REVERSAL',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_ON_DESIRE_STAR_AMPLIFIES_BOTH_OPPORTUNITY_AND_OVERINDULGENCE',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'tai_bach', 'quan_loc', 'thien_di', 'phu_the'],
    mitigatingStarIds: ['hoa_tinh', 'linh_tinh', 'loc_ton', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['LOC_PHUNG_XUNG_PHA_NON_NETTING', 'HOA_LINH_THAM_CONTEXT_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Mậu Hóa Lộc (unanimous 9/9) activates Tham Lang charm, versatility, and wealth-seeking drive.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Weighs creative enterprise vs sensual dispersion depending on co-stars and Địa Không restraint.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Mậu:hoa_loc UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('tham_lang', 'hoa_quyen', {
    favorableContextualModes: [
      'CHANNELS_THAM_LANG_DESIRE_INTO_AMBITIOUS_EXECUTION_AND_COMPETITIVE_DRIVE',
      'PRODUCTIVE_IN_MENH_QUAN_TAI_WITH_ASSISTANTS',
    ],
    adverseOrFrictionContextualModes: [
      'AGGRESSIVE_ACQUISITIVENESS_OR_POWER_STRUGGLE_WITH_SAT',
      'INTERPLAY_WITH_CO_STEM_KY_VAN_KHUC_KY',
    ],
    inversionOrEdgeCases: [
      'QUYEN_FOCUSES_THAM_LANG_BUT_HEIGHTENS_COMPETITIVE_FRICTION_WITH_KINH_DA',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'phu_the'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'loc_ton', 'hoa_tinh', 'linh_tinh'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['COMPETITIVE_DRIVE_VS_OVERREACH'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Kỷ Hóa Quyền (unanimous 9/9 + Khâm Thiên partial) focuses Tham Lang toward executive ambition.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Tracks steady control vs competitive excess in Vũ–Tham / Tử–Tham / Liêm–Tham systems.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Kỷ:hoa_quyen = tham_lang).',
    },
  }),
  buildSemanticEntrySpec('tham_lang', 'hoa_ky', {
    favorableContextualModes: [
      'TU_MO_OR_DISCIPLINED_TECHNICAL_CRAFT_REDIRECTING_DESIRE_INTO_SPECIALIZED_SKILL',
      'WATER_CUC_OR_RESTRAINED_CONTEMPLATIVE_PURSUIT_WHEN_UNSHATTERED',
    ],
    adverseOrFrictionContextualModes: [
      'UNFULFILLED_DESIRE_ROMANTIC_ENTANGLEMENT_OR_SPECULATIVE_LOSS',
      'COMPOUNDED_DISRUPTION_WITH_LIEM_TRINH_OR_KHONG_KIEP_OR_KINH_DA',
    ],
    inversionOrEdgeCases: [
      'THAM_LANG_KY_CLASSICAL_DUAL_MODE_CONVERTS_PEACH_BLOSSOM_INTO_CRAFT_OR_FIXATION',
      'TU_MO_CONTAINMENT_DAMPENS_SCATTERING_WITHOUT_REMOVING_OBSESSION_FRICTION',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'phu_the', 'tai_bach', 'dien_trach', 'phuc_duc'],
    tuMoStorageCondition: 'TU_MO_CONTAINMENT_CHANNELS_FIXATION_TOWARD_CRAFT_OR_RETENTION',
    mitigatingStarIds: ['loc_ton', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['TU_MO_KY_STORAGE_MODULATOR', 'THAM_KY_CRAFT_VS_ENTANGLEMENT'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Quý Hóa Kỵ (unanimous 9/9 + Khâm Thiên partial) twists Tham Lang desire into fixation or unorthodox skill.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Notes Tham Lang Kỵ can convert romantic distraction into specialized artistic/technical focus when well-framed.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Quý:hoa_ky = tham_lang).',
    },
  }),

  // ---- 10. Cự Môn (cu_mon): hoa_loc (Tân), hoa_quyen (Quý), hoa_ky (Đinh) ----
  buildSemanticEntrySpec('cu_mon', 'hoa_loc', {
    favorableContextualModes: [
      'PERSUASIVE_SPEECH_TEACHING_ADVOCACY_AND_COMMERCIAL_EXPRESSION',
      'REDUCES_CU_MON_SUSPICION_IN_BRIGHT_PALACES_WITH_THAI_DUONG',
    ],
    adverseOrFrictionContextualModes: [
      'VERBAL_FRICTION_STILL_PRESENT_WHEN_CO_LOCATED_WITH_SAT_OR_KY',
      'LOC_PHUNG_XUNG_PHA_DISPUTED_CONTRACTS_WITH_KHONG_KIEP',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_ON_DARK_DISPUTE_STAR_MONETIZES_SPEECH_BUT_DOES_NOT_ERASE_DEBATE_TENDENCY',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'thien_di'],
    mitigatingStarIds: ['thai_duong', 'loc_ton', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['LOC_PHUNG_XUNG_PHA_NON_NETTING', 'CU_MON_ILLUMINATION_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Tân Hóa Lộc (unanimous 9/9) turns Cự Môn rhetoric into persuasive livelihood.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Evaluates brightness of accompanying Thái Dương to measure clarity vs lingering dispute.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Tân:hoa_loc UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('cu_mon', 'hoa_quyen', {
    favorableContextualModes: [
      'AUTHORITATIVE_DEBATE_LEGAL_OR_ADVISORY_COMMAND',
      'CONVERTS_SKEPTICISM_INTO_RIGOROUS_INFLUENCE',
    ],
    adverseOrFrictionContextualModes: [
      'ARGUMENTATIVE_DOMINANCE_AND_POLARIZING_SPEECH_WITH_SAT',
      'RELATIONAL_FRICTION_IN_PHU_THE_OR_HUYNH_DE',
    ],
    inversionOrEdgeCases: [
      'QUYEN_AMPLIFIES_VERBAL_AUTHORITY_AND_INTERPERSONAL_SHARPNESS_SIMULTANEOUSLY',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'thien_di'],
    mitigatingStarIds: ['thai_duong', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['VERBAL_AUTHORITY_VS_DISPUTE_FRICTION'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Quý Hóa Quyền (unanimous 9/9) grants forceful persuasive command; watch co-stem Quý Tham Lang Kỵ.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Treats Cự Môn Quyền as strongest stabilizer of Cự Môn authority when paired with bright Thái Dương.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Quý:hoa_quyen UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('cu_mon', 'hoa_ky', {
    favorableContextualModes: [
      'CRITICAL_INVESTIGATION_AUDIT_OR_SPECIALIZED_SPEECH_IN_TU_MO_OR_STRUCTURED_ROLES',
      'WATER_CUC_OR_WELL_ILLUMINATED_CONTAINMENT_CHANNELING_DISCERNMENT',
    ],
    adverseOrFrictionContextualModes: [
      'GOSSIP_LITIGATION_SUSPICION_AND_VERBAL_ALIENATION',
      'SEVERE_ESCALATION_WITH_KINH_DA_HOA_LINH_OR_DIM_THAI_DUONG',
    ],
    inversionOrEdgeCases: [
      'CU_MON_KY_IS_CLASSICAL_VERBAL_FRICTION_CARRIER_YET_TU_MO_OR_AUDIT_VOCATIONS_MODULATE_EXPRESSION',
      'CO_STEM_DINH_THAI_AM_LOC_NEVER_NETS_AWAY_CU_MON_KY',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'no_boc', 'tai_bach', 'dien_trach'],
    tuMoStorageCondition: 'TU_MO_CONTAINMENT_LIMITS_OUTWARD_DISPUTE_WHILE_RETAINING_INWARD_SUSPICION',
    mitigatingStarIds: ['thai_duong', 'loc_ton', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['CU_MON_KY_VERBAL_FRICTION_GUARD', 'TU_MO_KY_STORAGE_MODULATOR', 'WATER_CUC_KY_MODULATOR'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Đinh Hóa Kỵ (unanimous 9/9) activates Cự Môn Ám-star dispute and litigation risks.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Distinguishes bright-axis investigative rigor from dim-axis slander and emotional alienation.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Đinh:hoa_ky UNRESOLVED_OR_GATED.',
    },
  }),

  // ---- 11. Thiên Tướng (thien_tuong): hoa_ky ONLY in Ming W1 GYWTX (DISPUTED_D3) ----
  buildSemanticEntrySpec('thien_tuong', 'hoa_ky', {
    favorableContextualModes: [
      'CAREFUL_DOCUMENTARY_AND_SEAL_COMPLIANCE_IN_MING_W1_ONLY_CONTEXT',
    ],
    adverseOrFrictionContextualModes: [
      'SEAL_AND_CONTRACT_BREACH_RISK_UNDER_MING_W1_GYWTX_ONLY',
      'ABSENT_IN_8_OF_9_COMPLETE_PROFILES_AND_CONFLICTS_WITH_W1_XU_LIST',
    ],
    inversionOrEdgeCases: [
      'SINGLE_PROFILE_MING_W1_GYWTX_DISPUTE_INTERNALLY_CONFLICTING_WITH_W1_JUAN5_XU_LIST_HW01_PENDING',
      'ALL_OTHER_8_COMPLETE_PROFILES_GIVE_THIEN_TUONG_ZERO_TU_HOA',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'tai_bach'],
    tuMoStorageCondition: 'DISPUTED_PROFILE_ONLY_NOT_ADOPTED_FOR_STORAGE_OR_BREACH_CLAIMS',
    mitigatingStarIds: ['loc_ton', 'ta_phu', 'huu_bat', 'thien_phu'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['D3_DISPUTED_CANH_KHOA_KY_GATE', 'MING_W1_INTERNAL_CONFLICT_HW01'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Carved in Ming NAJ W1 verse (庚日武同相為首) and 卷之六 charts, yet contradicted by W1 卷五 戌 list & Qing WS2 (Thiên Đồng Kỵ); HW-01 pending.',
    },
    trungChau: {
      scope: 'ABSENT_IN_TRUNG_CHAU',
      structuralStance: 'Trung Châu Phái does not assign any Tứ Hóa to Thiên Tướng (Canh Kỵ is Thiên Đồng or Thái Âm).',
    },
    bacPhaiTheDung: {
      scope: 'ABSENT_IN_BAC_PHAI',
      structuralStance: 'Bắc Phái does not assign Tứ Hóa to Thiên Tướng.',
    },
    extraWitnessLocators: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:51-58'],
  }),

  // ---- 12. Thiên Lương (thien_luong): hoa_loc (Nhâm), hoa_quyen (Ất + Tân DISPUTED T1), hoa_khoa (Kỷ) ----
  buildSemanticEntrySpec('thien_luong', 'hoa_loc', {
    favorableContextualModes: [
      'BENEFACTOR_SHELTER_MENTORSHIP_AND_ETHICAL_PROVISION',
      'CONSTRUCTIVE_IN_PHUC_DUC_PHU_MAU_MENH_AFTER_TRIAL',
    ],
    adverseOrFrictionContextualModes: [
      'TROUBLE_FOLLOWING_GAIN_OR_CONSCIENTIOUS_BURDEN_CLASSICALLY_ATTESTED_FOR_THIEN_LUONG_LOC',
      'LOC_PHUNG_XUNG_PHA_DISPUTES_OVER_INHERITANCE_OR_TRUST_FUNDS',
    ],
    inversionOrEdgeCases: [
      'CLASSICAL_ANTI_UNIVERSAL_EXAMPLE_HOA_LOC_ON_THIEN_LUONG_CAN_DRAW_SCRUTINY_AND_ENVY_WITHOUT_PURE_EASE',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'tai_bach', 'phuc_duc', 'phu_mau', 'quan_loc'],
    mitigatingStarIds: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['THIEN_LUONG_LOC_SCRUTINY_PARADOX', 'LOC_PHUNG_XUNG_PHA_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Nhâm Hóa Lộc (unanimous 9/9) brings shelter and provision alongside classical cautions against unearned-wealth friction.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Famous Trung Châu rule: Thiên Lương Hóa Lộc frequently triggers scrutiny, jealousy, or trouble before stabilizing.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Nhâm:hoa_loc UNRESOLVED_OR_GATED.',
    },
  }),
  buildSemanticEntrySpec('thien_luong', 'hoa_quyen', {
    favorableContextualModes: [
      'ETHICAL_OVERSIGHT_AUDIT_AND_SENIOR_ADVISORY_AUTHORITY',
      'STABILIZING_GOVERNANCE_IN_MENH_QUAN_PHUC_DUC',
    ],
    adverseOrFrictionContextualModes: [
      'MORALIZING_STUBBORNNESS_AND_ISOLATION_WITH_SAT',
      'TAN_QUYEN_VARIANT_IS_SINGLE_WITNESS_T1_TAN_BIEN_DISPUTED_D3',
    ],
    inversionOrEdgeCases: [
      'AT_QUYEN_IS_UNANIMOUS_9_OF_9_WHEREAS_TAN_QUYEN_IS_T1_TAN_BIEN_8_23_ONLY_HW09_PENDING',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_mau', 'phuc_duc'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['D3_DISPUTED_TAN_QUYEN_GATE', 'PRINCIPLED_RIGIDITY_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Ất Hóa Quyền is unanimous 9/9 + Khâm Thiên partial; Tân Hóa Quyền = Thiên Lương appears solely in T1 Tân Biên §8.23 (HW-09 pending).',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Recognizes Ất Thiên Lương Quyền as supervisory authority that risks over-criticism if isolated.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness at Ất:hoa_quyen = thien_luong (Tân:hoa_quyen is thai_duong).',
    },
  }),
  buildSemanticEntrySpec('thien_luong', 'hoa_khoa', {
    favorableContextualModes: [
      'SCHOLARLY_INTEGRITY_CLINICAL_OR_ADVISORY_REPUTATION',
      'STRONGEST_AFFINITY_BETWEEN_YIN_SHELTER_STAR_AND_HOA_KHOA',
    ],
    adverseOrFrictionContextualModes: [
      'REPUTATIONAL_STRAIN_IF_CO_LOCATED_WITH_KHONG_KIEP_OR_SAT',
      'MITIGATION_LIMIT_CANNOT_CANCEL_CO_STEM_KY_VAN_KHUC_KY',
    ],
    inversionOrEdgeCases: [
      'KHOA_MITIGATION_REMAINS_BOUNDED_AND_NON_NETTING_AGAINST_SAT_OR_KY',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phuc_duc', 'thien_di'],
    mitigatingStarIds: ['van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Kỷ Hóa Khoa (unanimous 9/9) aligns naturally with Thiên Lương guardianship and professional standing.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Favors Thiên Lương Khoa for professional/academic authority over pure Thiên Lương Lộc.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Complete 9/9 consensus; strict Khâm Thiên partial profile holds Kỷ:hoa_khoa UNRESOLVED_OR_GATED.',
    },
  }),

  // ---- 14. Phá Quân (pha_quan): hoa_loc (Quý), hoa_quyen (Giáp) ----
  buildSemanticEntrySpec('pha_quan', 'hoa_loc', {
    favorableContextualModes: [
      'RENEWAL_RECONSTRUCTION_AND_BREAKTHROUGH_PROFIT_AFTER_DISRUPTION',
      'CONSTRUCTIVE_IN_MENH_QUAN_TAI_WHEN_SUPPORTED_BY_LOC_TON_OR_ASSISTANTS',
    ],
    adverseOrFrictionContextualModes: [
      'DESTRUCTIVE_CHURN_BEFORE_GAIN_AND_SEVERE_SWINGS_WITH_KHONG_KIEP_OR_SAT',
      'LOC_PHUNG_XUNG_PHA_VOLATILITY_IN_PHU_THE_OR_DIEN_TRACH',
    ],
    inversionOrEdgeCases: [
      'HOA_LOC_ON_CONSUMPTION_STAR_STILL_INVOLVES_BREAK_AND_REBUILD_CYCLE',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'dien_trach', 'phu_the'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['LOC_PHUNG_XUNG_PHA_NON_NETTING', 'BREAK_AND_REBUILD_CYCLE_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Quý Hóa Lộc (unanimous 9/9 + Khâm Thiên partial) supplies replenishment to Phá Quân upheaval.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Notes Phá Quân Lộc transforms disruption into pioneering reconstruction while retaining volatility.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Quý:hoa_loc = pha_quan).',
    },
  }),
  buildSemanticEntrySpec('pha_quan', 'hoa_quyen', {
    favorableContextualModes: [
      'PIONEERING_EXECUTIVE_FORCE_AND_STRUCTURAL_TRANSFORMATION',
      'COMMANDING_DRIVE_IN_MENH_QUAN_WITH_TU_VI_OR_ASSISTANTS',
    ],
    adverseOrFrictionContextualModes: [
      'EXCESSIVE_UPHEAVAL_IMPATIENCE_AND_CONFLICT_WITH_SAT',
      'INSTABILITY_IN_PHU_THE_OR_DIEN_TRACH_WITHOUT_RESTRAINT',
    ],
    inversionOrEdgeCases: [
      'QUYEN_INTENSIFIES_DISRUPTIVE_INITIATIVE_WITHOUT_GUARANTEEING_RETENTION',
    ],
    branchGroupModulators: ['TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phu_the', 'thien_di'],
    mitigatingStarIds: ['ta_phu', 'huu_bat', 'loc_ton', 'tu_vi'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['PIONEERING_FORCE_VS_UPHEAVAL_FRICTION'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Giáp Hóa Quyền (unanimous 9/9 + Khâm Thiên partial) drives bold initiative and structural overhaul.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Contrasts disciplined Phá Quân Quyền (with Tử Vi/Lộc) against reckless upheaval (with Sát).',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Giáp:hoa_quyen = pha_quan).',
    },
  }),

  // ---- 15. Văn Xương (van_xuong): hoa_khoa (Bính), hoa_ky (Tân) ----
  buildSemanticEntrySpec('van_xuong', 'hoa_khoa', {
    favorableContextualModes: [
      'LITERARY_CREDENTIALS_EXAMINATIONS_AND_FORMAL_DOCUMENTATION',
      'CONSTRUCTIVE_IN_MENH_QUAN_PHUC_DUC_WITH_BRIGHT_MAJORS',
    ],
    adverseOrFrictionContextualModes: [
      'FORMALISM_OR_UNREALIZED_ACCLAIM_WHEN_HIT_BY_KHONG_KIEP_OR_KY',
      'MITIGATION_LIMIT_DOES_NOT_CANCEL_CO_STEM_BINH_LIEM_TRINH_KY',
    ],
    inversionOrEdgeCases: [
      'SUPPORTING_CARRIER_KHOA_MODULATES_REPUTATION_BUT_NEVER_OVERRIDES_HOST_MAJOR_BREAKAGE',
    ],
    branchGroupModulators: ['TU_SINH', 'TU_MO', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phuc_duc', 'phu_mau'],
    mitigatingStarIds: ['van_khuc', 'thien_khoi', 'thien_viet', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['KHOA_MITIGATION_LIMIT_NON_NETTING', 'SUPPORTING_CARRIER_HOST_DEPENDENCY'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Bính Hóa Khoa (unanimous 9/9 + Khâm Thiên partial) classically favors formal scholarship and credentials.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Evaluates formal examination/contract credibility in tandem with host major stars.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Bính:hoa_khoa = van_xuong); core 18-star auxiliary carrier.',
    },
  }),
  buildSemanticEntrySpec('van_xuong', 'hoa_ky', {
    favorableContextualModes: [
      'METICULOUS_PROOFREADING_LEGAL_DRAFTING_OR_TECHNICAL_PRECISION_IN_TU_MO_OR_CONTAINED_ROLES',
    ],
    adverseOrFrictionContextualModes: [
      'CONTRACT_ERRORS_DOCUMENT_DISPUTES_EXAM_SETBACKS_AND_GUARANTEE_LIABILITY',
      'ESCALATION_WITH_SAT_OR_LIEM_TRINH_OR_CU_MON',
    ],
    inversionOrEdgeCases: [
      'TANGIBLE_DOCUMENTARY_KY_CONTRASTS_WITH_VAN_KHUC_KY_EMOTIONAL_OR_VERBAL_KY',
      'TU_MO_OR_TAI_DIEN_RETAINS_PAPERWORK_SCRUTINY_WITHOUT_ERASING_LIABILITY_RISK',
    ],
    branchGroupModulators: ['TU_MO', 'TU_SINH', 'TU_CHINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'tai_bach', 'dien_trach', 'phu_mau', 'no_boc'],
    tuMoStorageCondition: 'TU_MO_CONTAINMENT_TESTS_DOCUMENT_AND_DEED_RIGOR_IN_TAI_DIEN',
    mitigatingStarIds: ['thien_khoi', 'thien_viet', 'thien_luong', 'loc_ton'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'],
    structuralHooks: ['DOCUMENTARY_CONTRACT_KY_CHECK', 'TU_MO_KY_STORAGE_MODULATOR', 'FOLK_SWAP_TAN_XUONG_KHUC_GUARD'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Tân Hóa Kỵ (unanimous 9/9 + Khâm Thiên partial; rejects folk Xương/Khúc swap) marks contract/document/exam friction.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Specifically flags written instruments, promissory obligations, and procedural errors.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Tân:hoa_ky = van_xuong); core 18-star document/contract Kỵ anchor.',
    },
  }),

  // ---- 16. Văn Khúc (van_khuc): hoa_khoa (Tân), hoa_ky (Kỷ) ----
  buildSemanticEntrySpec('van_khuc', 'hoa_khoa', {
    favorableContextualModes: [
      'ARTISTIC_ELOQUENCE_DIPLOMACY_AND_CREATIVE_REPUTATION',
      'CONSTRUCTIVE_IN_MENH_QUAN_PHUC_DUC_THIEN_DI',
    ],
    adverseOrFrictionContextualModes: [
      'SENTIMENTAL_COMPLICATION_WHEN_PAIRED_WITH_DAO_HOA_OR_KY',
      'MITIGATION_LIMIT_DOES_NOT_CANCEL_CO_STEM_TAN_VAN_XUONG_KY',
    ],
    inversionOrEdgeCases: [
      'CO_OCCURS_WITH_TAN_VAN_XUONG_KY_KEEPING_BOTH_REPUTATION_AND_DOCUMENT_RISK_SEPARATE',
    ],
    branchGroupModulators: ['TU_SINH', 'TU_CHINH', 'TU_MO'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'phuc_duc', 'thien_di'],
    mitigatingStarIds: ['van_xuong', 'thien_khoi', 'thien_viet', 'ta_phu', 'huu_bat'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['KHOA_MITIGATION_LIMIT_NON_NETTING', 'FOLK_SWAP_TAN_XUONG_KHUC_GUARD'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Tân Hóa Khoa (unanimous 9/9 + Khâm Thiên partial; rejects folk swap) favors eloquence and artistic/literary standing.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Balances expressive talent against sentimental distraction when co-present with Peach Blossom stars.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Tân:hoa_khoa = van_khuc).',
    },
  }),
  buildSemanticEntrySpec('van_khuc', 'hoa_ky', {
    favorableContextualModes: [
      'UNORTHODOX_CREATIVE_DEPTH_OR_PRIVATE_CRAFT_IN_TU_MO_OR_WATER_CUC',
    ],
    adverseOrFrictionContextualModes: [
      'MISCOMMUNICATION_SENTIMENTAL_ENTANGLEMENT_OR_INFORMAL_PROMISE_FAILURE',
      'FINANCIAL_OR_DECEIT_FRICTION_WITH_SAT_OR_KHONG_KIEP',
    ],
    inversionOrEdgeCases: [
      'WATER_AUXILIARY_KY_AT_WATER_CUC_OR_TU_MO_MODULATES_EXPRESSION_WITHOUT_REMOVING_VERBAL_OR_SENTIMENTAL_FRICTION',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'phu_the', 'tai_bach', 'dien_trach', 'no_boc'],
    tuMoStorageCondition: 'TU_MO_AND_WATER_CUC_MODULATOR_RETAINS_COMMUNICATION_AND_EMOTIONAL_CAUTION',
    mitigatingStarIds: ['thien_luong', 'loc_ton', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
    structuralHooks: ['TU_MO_KY_STORAGE_MODULATOR', 'WATER_CUC_KY_MODULATOR', 'INFORMAL_PROMISE_KY_CHECK'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Kỷ Hóa Kỵ (unanimous 9/9 + Khâm Thiên partial) marks verbal, financial-instrument, or sentimental tangles.',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Emphasizes spoken misunderstandings, broken informal assurances, and emotional knots.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Kỷ:hoa_ky = van_khuc); core 18-star auxiliary Kỵ anchor.',
    },
  }),

  // ---- 17. Tả Phù (ta_phu): hoa_khoa (Nhâm DISPUTED D-3) ----
  buildSemanticEntrySpec('ta_phu', 'hoa_khoa', {
    favorableContextualModes: [
      'RELIABLE_PEER_AND_COLLEAGUE_ASSISTANCE_IN_TA_PHU_PROFILES',
      'GRACIOUS_SUPPORT_NETWORK_IN_MENH_QUAN_NO_BOC',
    ],
    adverseOrFrictionContextualModes: [
      'D3_DISPUTED_NHAM_KHOA_REJECTED_BY_TOAN_THU_W1_WS2_AND_TRUNG_CHAU',
      'MITIGATION_LIMIT_AND_SOLO_AUXILIARY_STRAIN_IN_PHU_THE',
    ],
    inversionOrEdgeCases: [
      'TRADITION_LEVEL_SPLIT_TA_PHU_VS_THIEN_PHU_AT_NHAM_KHOA_REMAINS_UNRESOLVED_D3',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'no_boc', 'phu_the'],
    mitigatingStarIds: ['huu_bat', 'tu_vi', 'thien_phu', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['D3_DISPUTED_NHAM_KHOA_PHU_VS_TA_PHU', 'KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Assigned in T1 Tân Biên, iztro, RUNTIME_ENGINE, VN Thiên Lương table; rejected by Ming W1 & Qing WS2 (Thiên Phủ).',
    },
    trungChau: {
      scope: 'ABSENT_IN_TRUNG_CHAU',
      structuralStance: 'Trung Châu Phái rejects Tả Phù / Hữu Bật Tứ Hóa and assigns Thiên Phủ at Nhâm:hoa_khoa.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Nhâm:hoa_khoa = ta_phu); core 18-star noble-helper Khoa.',
    },
  }),

  // ---- 18. Hữu Bật (huu_bat): hoa_khoa (Mậu DISPUTED Trung Châu VDC) ----
  buildSemanticEntrySpec('huu_bat', 'hoa_khoa', {
    favorableContextualModes: [
      'DIPLOMATIC_BACKCHANNEL_SUPPORT_AND_ADVISORY_ASSISTANCE',
      'CONSTRUCTIVE_IN_MENH_QUAN_NO_BOC_THIEN_DI',
    ],
    adverseOrFrictionContextualModes: [
      'SECONDARY_TRUNG_CHAU_VDC_DISPUTE_ASSIGNING_THAI_DUONG_INSTEAD',
      'MITIGATION_LIMIT_AND_RELATIONAL_COMPLICATION_IF_SOLO_IN_PHU_THE',
    ],
    inversionOrEdgeCases: [
      'UNANIMOUS_ACROSS_ALL_5_B3_D3_PROFILES_AND_KHAM_THIEN_BUT_DISPUTED_BY_TRUNG_CHAU_VDC',
    ],
    branchGroupModulators: ['TU_MO', 'TU_CHINH', 'TU_SINH'],
    palaceFunctionSensitivity: ['menh', 'quan_loc', 'no_boc', 'phu_the'],
    mitigatingStarIds: ['ta_phu', 'tu_vi', 'thien_phu', 'thien_khoi', 'thien_viet'],
    aggravatingStarIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'],
    structuralHooks: ['TRUNG_CHAU_SECONDARY_DISPUTE_MAU_QUY_KHOA', 'KHOA_MITIGATION_LIMIT_NON_NETTING'],
    namPhaiToanThu: {
      scope: 'NATAL_YEAR_STEM_ONLY',
      structuralStance: 'Unanimous across all 5 B3 profiles (Ming W1 & Qing WS2 print 弼 expanded to Hữu Bật).',
    },
    trungChau: {
      scope: 'SIXTY_STAR_SYSTEM_THREE_PLATE_GATED',
      structuralStance: 'Vương Đình Chi rejects Hữu Bật Tứ Hóa (assigns Thái Dương at Mậu:hoa_khoa); Lục Bân Triệu secondary split retains Hữu Bật.',
    },
    bacPhaiTheDung: {
      scope: 'THE_DUNG_PRIVATE_INERT',
      structuralStance: 'Attested in Khâm Thiên partial witness (Mậu:hoa_khoa = huu_bat); core 18-star helper Khoa.',
    },
  }),
];

function buildCarrierSemanticCatalog() {
  const entriesById = {};
  const entriesByCarrierSlot = {};
  const carriersByStarId = {};

  for (const starId of KHAM_THIEN_18_CORE_STAR_IDS) {
    const starMeta = getStarById(starId);
    const starEntries = SEMANTIC_ENTRY_DEFINITIONS.filter((e) => e.carrierStarId === starId);
    const starClass = MAJOR_14_SET.has(starId) ? 'MAJOR_14' : 'SUPPORTING_4';

    for (const entry of starEntries) {
      entriesById[entry.entryId] = entry;
      entriesByCarrierSlot[`${entry.carrierStarId}:${entry.hoaType}`] = entry;
    }

    carriersByStarId[starId] = {
      starId,
      canonicalName: starMeta.displayName,
      starClass,
      inKhamThien18Core: true,
      carrierStatus:
        starEntries.length === 0
          ? 'NEVER_CARRIES_TU_HOA_UNANIMOUS_10_PROFILES'
          : starEntries.every((e) => e.originatingAgreementSummary === 'DISPUTED_D3_ONLY')
            ? 'DISPUTED_D3_PROFILES_ONLY_CARRIER'
            : starEntries.every((e) => e.originatingAgreementSummary === 'B3_UNANIMOUS_EXTENDED_DISPUTED')
              ? 'B3_UNANIMOUS_EXTENDED_DISPUTED_CARRIER'
              : 'ACTIVE_TU_HOA_CARRIER',
      applicableHoaTypes: starEntries.map((e) => e.hoaType),
      entryIds: starEntries.map((e) => e.entryId),
      entries: starEntries,
      ...(starId === 'that_sat'
        ? {
            structuralBoundaryNote:
              'Thất Sát never carries Hóa Lộc, Hóa Quyền, Hóa Khoa, or Hóa Kỵ in any of the 10 cross-school Tứ Hóa profiles; it interacts with Tứ Hóa solely via co-residence, 1-7 opposition, or Tam Hợp triads with other transformed stars.',
          }
        : {}),
    };
  }

  // Completeness verification against all 400-matrix active (carrierStarId, hoaType) pairs
  for (const [key, stems] of ORIGINATING_STEMS_BY_CARRIER_SLOT.entries()) {
    if (stems.length > 0 && !Object.hasOwn(entriesByCarrierSlot, key)) {
      throw new Error(`TU_HOA_SEMANTIC_CATALOG_MISSING_ENTRY:${key}`);
    }
  }

  const disputedOnlyCarriers = Object.values(carriersByStarId)
    .filter((c) => c.carrierStatus === 'DISPUTED_D3_PROFILES_ONLY_CARRIER')
    .map((c) => c.starId);
  const extendedDisputedOnlyCarriers = Object.values(carriersByStarId)
    .filter((c) => c.carrierStatus === 'B3_UNANIMOUS_EXTENDED_DISPUTED_CARRIER')
    .map((c) => c.starId);

  const payload = {
    ...TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
    carrierInventory: {
      totalCarriers: KHAM_THIEN_18_CORE_STAR_IDS.length,
      majorCarrierCount: MAJOR_14_SET.size,
      supportingCarrierCount: SUPPORTING_4_SET.size,
      zeroHoaMajorStars: ['that_sat'],
      disputedOnlyCarriers,
      extendedDisputedOnlyCarriers,
      totalSemanticEntries: SEMANTIC_ENTRY_DEFINITIONS.length,
    },
    carriersByStarId,
    entriesByCarrierSlot,
    entriesById,
    entries: SEMANTIC_ENTRY_DEFINITIONS,
  };

  return deepFreeze({
    ...payload,
    catalogSha256: sha256Canonical(payload),
  });
}

export const TU_HOA_CARRIER_SEMANTIC_CATALOG = buildCarrierSemanticCatalog();

// ============================================================================
// 3. Exported Capability A: reconcileCrossSchool400Matrix()
// ============================================================================

export function reconcileCrossSchool400Matrix(rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('RECONCILE_CROSS_SCHOOL_400_MATRIX', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return failClosed('RECONCILE_CROSS_SCHOOL_400_MATRIX', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const baseMatrix = inspectCrossSchoolTuHoaStemMatrix();
  if (!baseMatrix.ok) {
    return failClosed('RECONCILE_CROSS_SCHOOL_400_MATRIX', 'BLOCKED', baseMatrix.reasonCode ?? 'BASE_MATRIX_FAILED');
  }

  let totalCells = 0;
  let attestedCells = 0;
  let unresolvedOrGatedCells = 0;
  let completeProfilesAttestedCells = 0;
  let khamThienPartialAttestedCells = 0;
  let khamThienPartialUnresolvedCells = 0;
  let b3UnanimousSlots = 0;
  let b3DisputedSlots = 0;
  let extendedUnanimousSlots = 0;
  let extendedDisputedSlots = 0;

  const perProfileCounts = Object.fromEntries(
    ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => [
      pid,
      {
        profileId: pid,
        completeness: EXTENDED_TU_HOA_PROFILES[pid].completeness,
        committedInProfilesV1: EXTENDED_TU_HOA_PROFILES[pid].committedInProfilesV1,
        attestedCells: 0,
        unresolvedOrGatedCells: 0,
      },
    ]),
  );

  const stemSummaries = [];
  for (const stemEntry of baseMatrix.stems) {
    const slotSummaries = [];
    for (const slotEntry of stemEntry.slots) {
      if (slotEntry.b3D3AgreementStatus === 'UNANIMOUS_ACROSS_B3_D3_PROFILES') {
        b3UnanimousSlots += 1;
      } else {
        b3DisputedSlots += 1;
      }
      if (slotEntry.agreementStatus === 'UNANIMOUS_ACROSS_PROFILES') {
        extendedUnanimousSlots += 1;
      } else {
        extendedDisputedSlots += 1;
      }

      for (const pid of ALL_CROSS_SCHOOL_PROFILE_IDS) {
        totalCells += 1;
        const val = slotEntry.carriersByProfile[pid];
        if (val === 'UNRESOLVED_OR_GATED') {
          unresolvedOrGatedCells += 1;
          perProfileCounts[pid].unresolvedOrGatedCells += 1;
          if (pid === 'bac-phai-kham-thien-attested-partial') {
            khamThienPartialUnresolvedCells += 1;
          }
        } else {
          attestedCells += 1;
          perProfileCounts[pid].attestedCells += 1;
          if (pid === 'bac-phai-kham-thien-attested-partial') {
            khamThienPartialAttestedCells += 1;
          } else {
            completeProfilesAttestedCells += 1;
          }
        }
      }

      slotSummaries.push({
        cellKey: slotEntry.cellKey,
        slot: slotEntry.slot,
        b3D3AgreementStatus: slotEntry.b3D3AgreementStatus,
        extendedAgreementStatus: slotEntry.agreementStatus,
        distinctB3Carriers: slotEntry.distinctB3Carriers,
        distinctCompleteCarriers: slotEntry.distinctCompleteCarriers,
        attestedPartialKhamThienCarrier: slotEntry.attestedPartialKhamThienCarrier,
        winner: null,
        winnerProfileId: null,
      });
    }

    stemSummaries.push({
      stemIndex: stemEntry.stemIndex,
      stemName: stemEntry.stemName,
      b3CommittedStatus: STEM_VARIANT_CLASSIFICATION[stemEntry.stemName].b3CommittedStatus,
      extendedCrossSchoolStatus: STEM_VARIANT_CLASSIFICATION[stemEntry.stemName].extendedCrossSchoolStatus,
      disputedSlotsB3: STEM_VARIANT_CLASSIFICATION[stemEntry.stemName].disputedSlotsB3,
      disputedSlotsExtended: STEM_VARIANT_CLASSIFICATION[stemEntry.stemName].disputedSlotsExtended,
      slots: slotSummaries,
    });
  }

  // Verify every single one of the 9 rejected unattested folk swaps fails closed in auditUnattestedFolkTuHoaVariants
  const folkSwapVerifications = UNATTESTED_FOLK_TU_HOA_SWAPS.map((swap) => {
    const candidateRows = {};
    for (const s of TU_HOA_STEMS) {
      candidateRows[s] = [...EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows[s]];
    }
    const slotIdx = TU_HOA_SLOTS.indexOf(swap.slot);
    candidateRows[swap.stemName][slotIdx] = swap.unattestedStarId;
    const audit = auditUnattestedFolkTuHoaVariants(candidateRows);
    return {
      stemName: swap.stemName,
      slot: swap.slot,
      unattestedStarId: swap.unattestedStarId,
      note: swap.note,
      rejected: audit.ok === false && audit.reasonCode === 'UNATTESTED_IN_PINNED_WITNESSES',
      auditReasonCode: audit.reasonCode,
    };
  });

  const allInvariantsVerified =
    totalCells === 400 &&
    attestedCells === 381 &&
    unresolvedOrGatedCells === 19 &&
    completeProfilesAttestedCells === 360 &&
    khamThienPartialAttestedCells === 21 &&
    khamThienPartialUnresolvedCells === 19 &&
    b3UnanimousSlots === 36 &&
    b3DisputedSlots === 4 &&
    extendedUnanimousSlots === 34 &&
    extendedDisputedSlots === 6 &&
    folkSwapVerifications.length === 9 &&
    folkSwapVerifications.every((f) => f.rejected);

  if (!allInvariantsVerified) {
    return failClosed('RECONCILE_CROSS_SCHOOL_400_MATRIX', 'BLOCKED', 'MATRIX_400_INVARIANT_FAILURE');
  }

  const payload = {
    ...TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'RECONCILE_CROSS_SCHOOL_400_MATRIX',
    status: 'INERT',
    reconciliationStatus: 'RECONCILED_INERT_WITHHELD',
    reasonCode: null,
    matrixCounts: {
      profilesCount: ALL_CROSS_SCHOOL_PROFILE_IDS.length,
      completeProfileCount: COMPLETE_CROSS_SCHOOL_PROFILE_IDS.length,
      partialProfileCount: 1,
      stemsCount: TU_HOA_STEMS.length,
      slotsCount: TU_HOA_SLOTS.length,
      totalCells,
      attestedCells,
      unresolvedOrGatedCells,
      completeProfilesAttestedCells,
      khamThienPartialAttestedCells,
      khamThienPartialUnresolvedCells,
      b3UnanimousSlots,
      b3DisputedSlots,
      extendedUnanimousSlots,
      extendedDisputedSlots,
    },
    perProfileCounts,
    d3OwnerDecisionOptions: D3_OWNER_DECISION_OPTIONS_4,
    rejectedFolkSwaps: {
      totalCount: folkSwapVerifications.length,
      allRejected: folkSwapVerifications.every((f) => f.rejected),
      items: folkSwapVerifications,
    },
    semanticCatalogSummary: {
      totalCarriers: TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.totalCarriers,
      majorCarrierCount: TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.majorCarrierCount,
      supportingCarrierCount: TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.supportingCarrierCount,
      totalSemanticEntries: TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.totalSemanticEntries,
      catalogSha256: TU_HOA_CARRIER_SEMANTIC_CATALOG.catalogSha256,
    },
    stemSummaries,
  };

  return deepFreeze({
    ...payload,
    reportSha256: sha256Canonical(payload),
  });
}

// ============================================================================
// 4. Exported Capability B: evaluateChartTuHoaSemantics(chart, options)
// ============================================================================

function resolveSafeChart(rawChartOrBirth) {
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
    return {
      ok: true,
      chart: cast.normalizedChart,
      digest: chartDigestLocal(cast.normalizedChart),
    };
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

  return {
    ok: true,
    chart: val,
    digest: chartDigestLocal(val),
  };
}

const ALLOWED_EVAL_OPTIONS = new Set(['tuHoaProfileId', 'layer']);

export function evaluateChartTuHoaSemantics(rawChartOrBirth, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
    return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', 'BLOCKED', 'INVALID_OPTIONS');
  }
  for (const key of Object.keys(optSnap.value)) {
    if (!ALLOWED_EVAL_OPTIONS.has(key)) {
      return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', 'BLOCKED', 'INVALID_OPTIONS');
    }
  }

  const layer = optSnap.value.layer ?? 'NATAL';
  if (typeof layer !== 'string' || (layer !== 'NATAL' && NON_NATAL_BLOCKED_SET.has(layer.toUpperCase()))) {
    return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', 'BLOCKED', 'NON_NATAL_LAYER_BLOCKED_D3', {
      requestedLayer: typeof layer === 'string' ? layer : null,
      targetPalaceLayer: TARGET_PALACE_LAYER_LOCK,
    });
  }
  if (layer !== 'NATAL') {
    return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', 'BLOCKED', 'INVALID_LAYER_OPTION');
  }

  const profileMode = optSnap.value.tuHoaProfileId ?? 'D3_CONSENSUS_5';
  if (profileMode !== 'D3_CONSENSUS_5' && !ALL_CROSS_SCHOOL_PROFILE_IDS.includes(profileMode)) {
    return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', 'BLOCKED', 'UNKNOWN_TU_HOA_PROFILE');
  }

  const chartRes = resolveSafeChart(rawChartOrBirth);
  if (!chartRes.ok) {
    return failClosed('EVALUATE_CHART_TU_HOA_SEMANTICS', chartRes.status, chartRes.reasonCode, {
      ...(chartRes.spoofedKeys.length ? { spoofedKeys: chartRes.spoofedKeys } : {}),
    });
  }

  const { chart, digest } = chartRes;
  const crossCmp = compareChartTuHoaPlacementsAcrossProfiles(chart);
  if (!crossCmp.ok) {
    return failClosed(
      'EVALUATE_CHART_TU_HOA_SEMANTICS',
      crossCmp.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED',
      crossCmp.reasonCode ?? 'CROSS_PROFILE_COMPARISON_FAILED',
      { chartDigest: digest },
    );
  }

  const stemIndex = chart.lunar.canIndex;
  const stemName = THIEN_CAN[stemIndex];
  const cucNumber = chart.cuc?.number ?? chart.lunar?.cucNumber ?? null;

  const palaceByBranch = new Map();
  const starPlacement = new Map();
  for (const palace of chart.palaces) {
    palaceByBranch.set(palace.branchId, palace);
    for (const star of palace.stars) {
      if (!star || typeof star.starId !== 'string') continue;
      if (star.category === 'tu_hoa' || star.category === 'marker') continue;
      starPlacement.set(star.starId, { palace, star });
    }
  }

  const evaluatedSlots = [];
  let resolvedSlotCount = 0;
  let unresolvedSlotCount = 0;

  for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
    const slot = TU_HOA_SLOTS[slotIndex];
    const cmpSlot = crossCmp.slots[slotIndex];

    let resolutionStatus = 'RESOLVED';
    let carrierStarId = null;
    let unresolvedReasonCode = null;

    if (profileMode === 'D3_CONSENSUS_5') {
      const b3Carriers = [...new Set(TU_HOA_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid].rows[stemName][slotIndex]))];
      if (b3Carriers.length === 1) {
        carrierStarId = b3Carriers[0];
      } else {
        resolutionStatus = 'UNRESOLVED_DISPUTED_D3';
        unresolvedReasonCode = 'TU_HOA_PROFILE_DEPENDENT';
      }
    } else {
      const rawCarrier = EXTENDED_TU_HOA_PROFILES[profileMode].rows[stemName][slotIndex];
      if (!rawCarrier || rawCarrier === 'UNRESOLVED_OR_GATED') {
        resolutionStatus = 'UNRESOLVED_OR_GATED';
        unresolvedReasonCode = 'UNRESOLVED_OR_GATED';
      } else {
        carrierStarId = rawCarrier;
      }
    }

    if (resolutionStatus !== 'RESOLVED') {
      unresolvedSlotCount += 1;
      evaluatedSlots.push({
        slot,
        cellKey: `${stemName}:${slot}`,
        profileMode,
        resolutionStatus,
        reasonCode: unresolvedReasonCode,
        b3D3AgreementStatus: cmpSlot.b3D3AgreementStatus,
        extendedAgreementStatus: cmpSlot.slotAgreementStatus,
        distinctCompleteCarriers: cmpSlot.distinctCompleteCarriers,
        carrierStarId: null,
        semanticEntryId: null,
        palaceContext: null,
        contextualActivations: null,
        competingSchoolRules: null,
        epistemicStatus: {
          epistemicClass: 'UNRESOLVED_OR_GATED',
          sourceAuthentication: 'UNRESOLVED',
          rights: 'UNRESOLVED',
          editorialRelease: 'WITHHELD',
          publication: 'WITHHELD',
          interpretationAllowed: false,
        },
      });
      continue;
    }

    const catalogEntry = TU_HOA_CARRIER_SEMANTIC_CATALOG.entriesByCarrierSlot[`${carrierStarId}:${slot}`];
    const placed = starPlacement.get(carrierStarId);
    if (!catalogEntry || !placed) {
      unresolvedSlotCount += 1;
      evaluatedSlots.push({
        slot,
        cellKey: `${stemName}:${slot}`,
        profileMode,
        resolutionStatus: 'UNRESOLVED_CARRIER_OR_CATALOG',
        reasonCode: !placed ? 'CARRIER_STAR_ABSENT_ON_CHART' : 'SEMANTIC_ENTRY_NOT_FOUND',
        b3D3AgreementStatus: cmpSlot.b3D3AgreementStatus,
        extendedAgreementStatus: cmpSlot.slotAgreementStatus,
        distinctCompleteCarriers: cmpSlot.distinctCompleteCarriers,
        carrierStarId,
        semanticEntryId: null,
        palaceContext: null,
        contextualActivations: null,
        competingSchoolRules: null,
        epistemicStatus: {
          epistemicClass: 'UNRESOLVED_OR_GATED',
          sourceAuthentication: 'UNRESOLVED',
          rights: 'UNRESOLVED',
          editorialRelease: 'WITHHELD',
          publication: 'WITHHELD',
          interpretationAllowed: false,
        },
      });
      continue;
    }

    resolvedSlotCount += 1;
    const hostPalace = placed.palace;
    const oppBranchId = opposite17(hostPalace.branchId);
    const oppPalace = palaceByBranch.get(oppBranchId);
    const bGroup = branchGroupOf(hostPalace.branchId);

    const coResidentStarIds = hostPalace.stars
      .filter((s) => s.category !== 'tu_hoa' && s.category !== 'marker' && s.starId !== carrierStarId)
      .map((s) => s.starId)
      .sort();
    const oppositeStarIds = (oppPalace?.stars ?? [])
      .filter((s) => s.category !== 'tu_hoa' && s.category !== 'marker')
      .map((s) => s.starId)
      .sort();
    const axisStarSet = new Set([...coResidentStarIds, ...oppositeStarIds]);

    const activeMitigatingStarIds = catalogEntry.mitigationAndAggravationHooks.mitigatingStarIds.filter((sid) =>
      axisStarSet.has(sid),
    );
    const activeAggravatingStarIds = catalogEntry.mitigationAndAggravationHooks.aggravatingStarIds.filter((sid) =>
      axisStarSet.has(sid),
    );

    const isTuMo = bGroup === 'TU_MO';
    const isStorageFunction = STORAGE_PALACE_FUNCTIONS.has(hostPalace.functionId);
    const isThuyCuc = cucNumber === 2;
    const khongKiepOnAxis = axisStarSet.has('dia_khong') || axisStarSet.has('dia_kiep');

    evaluatedSlots.push({
      slot,
      cellKey: `${stemName}:${slot}`,
      profileMode,
      resolutionStatus: 'RESOLVED',
      reasonCode: null,
      b3D3AgreementStatus: cmpSlot.b3D3AgreementStatus,
      extendedAgreementStatus: cmpSlot.slotAgreementStatus,
      distinctCompleteCarriers: cmpSlot.distinctCompleteCarriers,
      carrierStarId,
      canonicalStarName: catalogEntry.canonicalStarName,
      starClass: catalogEntry.starClass,
      semanticEntryId: catalogEntry.entryId,
      originatingAgreementSummary: catalogEntry.originatingAgreementSummary,
      targetPalaceLayer: TARGET_PALACE_LAYER_LOCK,
      palaceContext: {
        branchId: hostPalace.branchId,
        branchName: DIA_CHI[hostPalace.branchId],
        branchGroup: bGroup,
        functionPalaceId: hostPalace.functionId,
        brightnessObserved: placed.star.brightness ?? null,
        brightnessIgnoredInKhamThien18: true,
        oppositeBranchId: oppBranchId,
        oppositeFunctionPalaceId: oppPalace?.functionId ?? null,
        coResidentStarIds,
      },
      contextualPolarity: catalogEntry.contextualPolarity,
      contextualActivations: {
        coexistenceRule: 'NON_NETTING_BOTH_KEPT',
        activeMitigatingStarIds,
        activeAggravatingStarIds,
        tuMoStorageModulatorActive: slot === 'hoa_ky' && (isTuMo || isStorageFunction),
        thuyCucKyModulatorActive: slot === 'hoa_ky' && isThuyCuc,
        locPhungKhongKiepCoexistence: slot === 'hoa_loc' && khongKiepOnAxis,
        khoaMitigationLimitActive: slot === 'hoa_khoa' && activeAggravatingStarIds.length > 0,
      },
      competingSchoolRules: catalogEntry.competingSchoolRules,
      epistemicStatus: catalogEntry.epistemicStatus,
    });
  }

  const payload = {
    ...TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'EVALUATE_CHART_TU_HOA_SEMANTICS',
    status: 'INERT',
    evaluationStatus:
      unresolvedSlotCount === 0 ? 'RESOLVED_ALL_4_SLOTS_INERT' : 'PARTIAL_UNRESOLVED_DISPUTED_OR_GATED',
    reasonCode: unresolvedSlotCount === 0 ? null : 'PARTIAL_DISPUTED_OR_GATED_SLOTS',
    chartDigest: digest,
    birthYearStemIndex: stemIndex,
    birthYearStemName: stemName,
    cucNumber,
    profileMode,
    layer: 'NATAL',
    targetPalaceLayer: TARGET_PALACE_LAYER_LOCK,
    counts: {
      totalSlots: 4,
      resolvedSlotCount,
      unresolvedSlotCount,
    },
    slots: evaluatedSlots,
  };

  return deepFreeze({
    ...payload,
    reportSha256: sha256Canonical(payload),
  });
}
