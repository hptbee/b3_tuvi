// Private Layer-3 Phase E: 3-School Lai Nhân Cung Comparator & Committed 120-State Reference Corpus Builder.
// Pure additive ESM module under backend/private/phiTinh/: consumes palaceStemsAndLaiNhan.js,
// crossSchoolTuHoaMatrixExt.js, and temporalWpqContracts.js; strictly INERT/WITHHELD, zero public exposure,
// zero forced cross-school projection onto Nam Phái Toàn Thư or Trung Châu Three-Plate.
import { createHash } from 'node:crypto';
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { TU_HOA_SLOTS, TU_HOA_STEMS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { castLocalChart, chartDigestLocal } from './chartDigestLocal.js';
import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  EXTENDED_TU_HOA_PROFILES,
  analyzeLaiNhanFlyingGeometryAcrossProfiles,
} from './crossSchoolTuHoaMatrixExt.js';
import {
  LAI_NHAN_BRANCH_BY_STEM,
  NGOAI_CUC_FUNCTIONS,
  NHAT_LUC_CONG_TONG_RELATIONS,
  NOI_CUC_FUNCTIONS,
  TU_CHINH_VI_FUNCTIONS,
  enumerateAll120LaiNhanStates,
  identifyLaiNhanCung,
  resolvePalaceStems,
} from './palaceStemsAndLaiNhan.js';
import { NHAT_LUC_VS_KHI_SO_VI_12 } from './temporalWpqContracts.js';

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

function fix12(branchId) {
  return ((((branchId - 1) % 12) + 12) % 12) + 1;
}

export const LAI_NHAN_THREE_SCHOOL_SCHEMA = 'b3.private.phi-tinh.lai-nhan-three-school-comparator/1';
export const LAI_NHAN_120_CORPUS_SCHEMA = 'b3.private.phi-tinh.lai-nhan-120-reference-corpus/1';

export const LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: LAI_NHAN_THREE_SCHOOL_SCHEMA,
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

export const THREE_SCHOOL_LAI_NHAN_APPLICABILITY = deepFreeze({
  nam_phai_toan_thu: 'ABSENT_NOT_USED',
  trung_chau_three_plate: 'ABSENT_REPLACED_BY_THREE_PLATE',
  bac_phai_kham_thien: 'CORE_MANDATORY_PRIVATE_INERT',
});

const KHI_SO_VI_BY_FUNCTION = new Map(
  NHAT_LUC_VS_KHI_SO_VI_12.map((entry) => [entry.functionId, entry]),
);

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
  'forceLaiNhanOntoNamPhai',
  'forceLaiNhanOntoTrungChau',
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
    ...LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS,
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

// ============================================================================
// 1. Exported Capability A: compareLaiNhanAcrossThreeSchools(chart, options)
// ============================================================================

export function compareLaiNhanAcrossThreeSchools(rawChartOrBirth, rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('COMPARE_LAI_NHAN_THREE_SCHOOLS', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return failClosed('COMPARE_LAI_NHAN_THREE_SCHOOLS', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const chartRes = resolveChartInput(rawChartOrBirth);
  if (!chartRes.ok) {
    return failClosed('COMPARE_LAI_NHAN_THREE_SCHOOLS', chartRes.status, chartRes.reasonCode, {
      ...(chartRes.spoofedKeys.length ? { spoofedKeys: chartRes.spoofedKeys } : {}),
    });
  }

  const { chart, digest } = chartRes;
  const stemIndex = chart.lunar.canIndex;
  const stemName = THIEN_CAN[stemIndex];

  const palaceStems = resolvePalaceStems(stemIndex, chart);
  const laiNhan = identifyLaiNhanCung(stemIndex, chart);
  if (!palaceStems.ok || !laiNhan.ok) {
    const status =
      palaceStems.status === 'UNRESOLVED' || laiNhan.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED';
    return failClosed(
      'COMPARE_LAI_NHAN_THREE_SCHOOLS',
      status,
      palaceStems.reasonCode ?? laiNhan.reasonCode ?? 'LAI_NHAN_RESOLUTION_FAILED',
      { chartDigest: digest },
    );
  }

  const flyingGeo = analyzeLaiNhanFlyingGeometryAcrossProfiles(chart);
  if (!flyingGeo.ok) {
    return failClosed(
      'COMPARE_LAI_NHAN_THREE_SCHOOLS',
      flyingGeo.status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED',
      flyingGeo.reasonCode ?? 'LAI_NHAN_FLYING_GEOMETRY_FAILED',
      { chartDigest: digest },
    );
  }

  const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  const thanPalace = chart.palaces.find((p) => p.isThan === true);
  const phucDucPalace = chart.palaces.find((p) => p.functionId === 'phuc_duc');
  const menhStemEntry = palaceStems.palaces[menhPalace.branchId - 1];

  // 1-6 Nhất Lục Cộng Tông & 1-9 Khí Số Vị partners for Bắc Phái Khâm Thiên
  const laiNhanBranchId = laiNhan.laiNhanBranchId;
  const laiNhanFunctionId = laiNhan.laiNhanFunctionId;
  const khiSoViEntry = KHI_SO_VI_BY_FUNCTION.get(laiNhanFunctionId);
  const khiSoViBranchId = fix12(laiNhanBranchId + 4);
  const khiSoViStemEntry = palaceStems.palaces[khiSoViBranchId - 1];

  // Outgoing 4-Hoa Thể/Dụng vector across all 10 profiles
  const outgoingFourHoaVector = flyingGeo.outgoingFlyingFromLaiNhan.slots.map((slotObj) => ({
    slot: slotObj.slot,
    edgeAgreementStatus: slotObj.edgeAgreementStatus,
    carrierDivergesAcrossProfiles: slotObj.distinctCompleteCarriers.length > 1,
    targetPalaceDivergesAcrossProfiles: slotObj.targetPalaceDiverges,
    distinctCompleteCarriers: slotObj.distinctCompleteCarriers,
    distinctCompleteTargetBranches: slotObj.distinctCompleteTargetBranches,
    byProfile: Object.fromEntries(
      ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => {
        const edge = slotObj.edgesByProfile[pid];
        return [
          pid,
          {
            status: edge.status,
            carrierStarId: edge.carrierStarId,
            targetBranchId: edge.targetBranchId,
            targetBranchName: edge.targetBranchName,
            targetFunctionId: edge.targetFunctionId,
            targetCucSphere: edge.targetCucSphere,
            tuHoaAxis: edge.tuHoaAxis,
            crossCucFlow: edge.crossCucFlow,
          },
        ];
      }),
    ),
  }));

  // School-attributed structural claim slots for Bắc Phái Khâm Thiên (never prose, strictly inert)
  const structuralClaimSlots = [
    {
      slotId: `bac_phai_lai_nhan:sphere:${laiNhan.laiNhanClassification}`,
      structuralDimension: 'CUC_SPHERE_ORIGIN',
      resolvedTag: laiNhan.laiNhanClassification,
      cucPolarity: laiNhan.cucPolarity,
      laiNhanFunctionId,
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
      corpusStatus: 'CLASS_D_CORPUS_UNINGESTED',
      interpretationAllowed: false,
      publication: 'WITHHELD',
    },
    {
      slotId: `bac_phai_lai_nhan:tu_chinh_vi:${laiNhan.isTuChinhVi ? 'TRUE' : 'FALSE'}`,
      structuralDimension: 'TU_CHINH_VI_ANCHOR',
      isTuChinhVi: laiNhan.isTuChinhVi,
      laiNhanFunctionId,
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
      corpusStatus: 'CLASS_D_CORPUS_UNINGESTED',
      interpretationAllowed: false,
      publication: 'WITHHELD',
    },
    {
      slotId: `bac_phai_lai_nhan:nhat_luc_16:${laiNhanFunctionId}:${laiNhan.nhatLucCongTongPartner.functionId}`,
      structuralDimension: 'NHAT_LUC_CONG_TONG_1_6_PARTNER',
      sourceFunctionId: laiNhanFunctionId,
      partnerFunctionId: laiNhan.nhatLucCongTongPartner.functionId,
      partnerBranchId: laiNhan.nhatLucCongTongPartner.branchId,
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
      corpusStatus: 'CLASS_D_CORPUS_UNINGESTED',
      interpretationAllowed: false,
      publication: 'WITHHELD',
    },
    {
      slotId: `bac_phai_lai_nhan:khi_so_vi_19:${laiNhanFunctionId}:${khiSoViEntry.khiSoViQuanLocPartner}`,
      structuralDimension: 'KHI_SO_VI_1_9_PARTNER',
      sourceFunctionId: laiNhanFunctionId,
      partnerFunctionId: khiSoViEntry.khiSoViQuanLocPartner,
      partnerBranchId: khiSoViBranchId,
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
      corpusStatus: 'CLASS_D_CORPUS_UNINGESTED',
      interpretationAllowed: false,
      publication: 'WITHHELD',
    },
  ];

  const payload = {
    ...LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'COMPARE_LAI_NHAN_THREE_SCHOOLS',
    status: 'INERT',
    comparisonStatus: 'COMPARED_THREE_SCHOOLS_NON_MERGED',
    reasonCode: null,
    chartDigest: digest,
    birthYearStemIndex: stemIndex,
    birthYearStemName: stemName,
    menhBranchId: menhPalace.branchId,
    menhBranchName: DIA_CHI[menhPalace.branchId],
    schoolsMerged: false,
    schools: {
      nam_phai_toan_thu: {
        schoolId: 'nam_phai_toan_thu',
        applicability: THREE_SCHOOL_LAI_NHAN_APPLICABILITY.nam_phai_toan_thu,
        laiNhanProjected: false,
        forcedProjectionBlocked: true,
        mingQingToanThuOccurrences: 0,
        nguHoDonActualRole: 'NAP_AM_CUC_DERIVATION_ONLY',
        menhPalaceStem: {
          branchId: menhStemEntry.branchId,
          branchName: menhStemEntry.branchName,
          canIndex: menhStemEntry.canIndex,
          stemName: menhStemEntry.stemName,
          fullCanChi: menhStemEntry.fullCanChi,
        },
        cucNumber: chart.cuc?.number ?? chart.lunar?.cucNumber ?? null,
        laiNhanBranchId: null,
        laiNhanFunctionId: null,
        epistemicClass: 'PRIMARY_VERIFIED_WITNESS',
        witnessLocators: [
          'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemA_namPhaiCoDien',
          'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json#WN-07',
        ],
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        interpretationAllowed: false,
        publication: 'WITHHELD',
      },
      trung_chau_three_plate: {
        schoolId: 'trung_chau_three_plate',
        applicability: THREE_SCHOOL_LAI_NHAN_APPLICABILITY.trung_chau_three_plate,
        laiNhanProjected: false,
        forcedProjectionBlocked: true,
        laiNhanBranchId: null,
        laiNhanFunctionId: null,
        replacementStructuralAnchors: {
          menhBranchId: menhPalace.branchId,
          menhBranchName: DIA_CHI[menhPalace.branchId],
          thanBranchId: thanPalace?.branchId ?? null,
          thanBranchName: thanPalace ? DIA_CHI[thanPalace.branchId] : null,
          thanFunctionId: thanPalace?.functionId ?? null,
          phucDucBranchId: phucDucPalace?.branchId ?? null,
          phucDucBranchName: phucDucPalace ? DIA_CHI[phucDucPalace.branchId] : null,
          threePlateProgression: ['THIEN_BAN_NATAL', 'DIA_BAN_DAI_HAN', 'NHAN_BAN_LUU_NIEN'],
        },
        epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
        witnessLocators: [
          'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemC_trungChauPhai',
          'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json#WN-10',
        ],
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        interpretationAllowed: false,
        publication: 'WITHHELD',
      },
      bac_phai_kham_thien: {
        schoolId: 'bac_phai_kham_thien',
        applicability: THREE_SCHOOL_LAI_NHAN_APPLICABILITY.bac_phai_kham_thien,
        laiNhanProjected: true,
        laiNhanBranchId,
        laiNhanBranchName: laiNhan.laiNhanBranchName,
        laiNhanFunctionId,
        laiNhanCcwOrdinal: laiNhan.laiNhanCcwOrdinal,
        cucPolarity: laiNhan.cucPolarity,
        laiNhanClassification: laiNhan.laiNhanClassification,
        isTuChinhVi: laiNhan.isTuChinhVi,
        naive12BranchHits: laiNhan.naive12BranchHits,
        canonicalDanToHoiHits: laiNhan.canonicalDanToHoiHits,
        tiSuuIgnoredBranches: laiNhan.tiSuuIgnoredBranches,
        hasTiSuuStemRepeatCollision: laiNhan.hasTiSuuStemRepeatCollision,
        nhatLucCongTong16Partner: {
          functionId: laiNhan.nhatLucCongTongPartner.functionId,
          branchId: laiNhan.nhatLucCongTongPartner.branchId,
          branchName: laiNhan.nhatLucCongTongPartner.branchName,
          canIndex: laiNhan.nhatLucCongTongPartner.canIndex,
          stemName: laiNhan.nhatLucCongTongPartner.stemName,
        },
        khiSoVi19Partner: {
          functionId: khiSoViEntry.khiSoViQuanLocPartner,
          branchId: khiSoViBranchId,
          branchName: DIA_CHI[khiSoViBranchId],
          canIndex: khiSoViStemEntry.canIndex,
          stemName: khiSoViStemEntry.stemName,
        },
        outgoingFourHoaTheDungVectorAcrossProfiles: outgoingFourHoaVector,
        structuralClaimSlots,
        primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
        corpusStatus: 'CLASS_D_CORPUS_UNINGESTED',
        epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
        witnessLocators: [
          'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/tu-hoa-phi-tinh-methodology.json#systemD_bacPhaiKhamThienVaPhiTinh',
          'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json#WN-07',
          'docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/wave22-bacphai-khamthien-tuhoa-temporal.v1.json#WN-08',
        ],
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        interpretationAllowed: false,
        publication: 'WITHHELD',
      },
    },
  };

  return deepFreeze({
    ...payload,
    reportSha256: sha256Canonical(payload),
  });
}

// ============================================================================
// 2. Exported Capability B: buildCommitted120LaiNhanReferenceCorpus()
// ============================================================================

export function buildCommitted120LaiNhanReferenceCorpus(rawOptions = {}) {
  const optScan = scanSafeInput(rawOptions, 4);
  if (!optScan.ok) {
    return failClosed('BUILD_120_LAI_NHAN_CORPUS', 'BLOCKED', optScan.reasonCode, {
      ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
    });
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
    return failClosed('BUILD_120_LAI_NHAN_CORPUS', 'BLOCKED', 'INVALID_OPTIONS');
  }

  const raw120 = enumerateAll120LaiNhanStates();
  if (!Array.isArray(raw120) || raw120.length !== 120) {
    return failClosed('BUILD_120_LAI_NHAN_CORPUS', 'BLOCKED', 'LAI_NHAN_120_ENUMERATION_FAILED');
  }

  let noiCucCount = 0;
  let ngoaiCucCount = 0;
  let tuLapMenhCount = 0;
  let noiCucInternalSphereCount = 0;
  let ngoaiCucExternalRelationalCount = 0;
  let tuChinhViCount = 0;
  let tySuuBranchHits = 0;
  let tanVerifiedCount = 0;
  let nhamVerifiedCount = 0;

  const states = [];
  for (const s of raw120) {
    if (!s.ok) {
      return failClosed('BUILD_120_LAI_NHAN_CORPUS', 'BLOCKED', 'LAI_NHAN_STATE_INVALID');
    }
    if (s.laiNhanBranchId === 1 || s.laiNhanBranchId === 2) {
      tySuuBranchHits += 1;
    }
    if (s.cucPolarity === 'NOI_CUC') noiCucCount += 1;
    if (s.cucPolarity === 'NGOAI_CUC') ngoaiCucCount += 1;
    if (s.laiNhanClassification === 'NOI_CUC_TU_LAP_MENH') tuLapMenhCount += 1;
    if (s.laiNhanClassification === 'NOI_CUC_INTERNAL_SPHERE') noiCucInternalSphereCount += 1;
    if (s.laiNhanClassification === 'NGOAI_CUC_EXTERNAL_RELATIONAL') ngoaiCucExternalRelationalCount += 1;
    if (s.isTuChinhVi) tuChinhViCount += 1;

    if (
      s.birthYearStemIndex === 7 &&
      s.laiNhanBranchId === 4 &&
      s.naive12BranchHits.length === 2 &&
      s.naive12BranchHits[0] === 2 &&
      s.naive12BranchHits[1] === 4
    ) {
      tanVerifiedCount += 1;
    }
    if (
      s.birthYearStemIndex === 8 &&
      s.laiNhanBranchId === 3 &&
      s.naive12BranchHits.length === 2 &&
      s.naive12BranchHits[0] === 1 &&
      s.naive12BranchHits[1] === 3
    ) {
      nhamVerifiedCount += 1;
    }

    const khiEntry = KHI_SO_VI_BY_FUNCTION.get(s.laiNhanFunctionId);
    const khiBranchId = fix12(s.laiNhanBranchId + 4);
    const nhatLuc = s.nhatLucCongTongPartner;

    states.push({
      stateIndex: s.stateIndex,
      canIndex: s.birthYearStemIndex,
      stemName: s.birthYearStemName,
      menhBranchId: s.menhBranchId,
      menhBranchName: s.menhBranchName,
      laiNhanBranchId: s.laiNhanBranchId,
      laiNhanBranchName: s.laiNhanBranchName,
      laiNhanFunctionId: s.laiNhanFunctionId,
      cucPolarity: s.cucPolarity,
      laiNhanClassification: s.laiNhanClassification,
      isTuChinhVi: s.isTuChinhVi,
      naive12BranchHits: s.naive12BranchHits,
      tiSuuIgnoredBranches: s.tiSuuIgnoredBranches,
      hasTiSuuStemRepeatCollision: s.hasTiSuuStemRepeatCollision,
      nhatLuc16Partner: {
        functionId: nhatLuc.functionId,
        branchId: nhatLuc.branchId,
        branchName: nhatLuc.branchName,
      },
      khiSoVi19Partner: {
        functionId: khiEntry.khiSoViQuanLocPartner,
        branchId: khiBranchId,
        branchName: DIA_CHI[khiBranchId],
      },
      threeSchoolSlots: THREE_SCHOOL_LAI_NHAN_APPLICABILITY,
    });
  }

  const invariantsOk =
    states.length === 120 &&
    tySuuBranchHits === 0 &&
    noiCucCount === 60 &&
    ngoaiCucCount === 60 &&
    tuLapMenhCount === 10 &&
    noiCucInternalSphereCount === 50 &&
    ngoaiCucExternalRelationalCount === 60 &&
    tuChinhViCount === 40 &&
    tanVerifiedCount === 12 &&
    nhamVerifiedCount === 12;

  if (!invariantsOk) {
    return failClosed('BUILD_120_LAI_NHAN_CORPUS', 'BLOCKED', 'LAI_NHAN_120_INVARIANT_MISMATCH');
  }

  const payload = {
    ...LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS,
    schemaVersion: LAI_NHAN_120_CORPUS_SCHEMA,
    ok: true,
    operation: 'BUILD_120_LAI_NHAN_CORPUS',
    status: 'INERT',
    reasonCode: null,
    summary: {
      totalStates: states.length,
      stemCount: TU_HOA_STEMS.length,
      menhBranchCount: 12,
      uniqueDanToHoiStates: states.length,
      tySuuBranchHits,
      noiCucCount,
      ngoaiCucCount,
      tuLapMenhCount,
      noiCucInternalSphereCount,
      ngoaiCucExternalRelationalCount,
      tuChinhViCount,
      laiNhanBranchByStem: LAI_NHAN_BRANCH_BY_STEM,
      noiCucFunctions: NOI_CUC_FUNCTIONS,
      ngoaiCucFunctions: NGOAI_CUC_FUNCTIONS,
      tuChinhViFunctions: TU_CHINH_VI_FUNCTIONS,
      collisionDisambiguation: {
        tan: {
          stemIndex: 7,
          stemName: 'Tân',
          naive12BranchHits: [2, 4],
          resolvedLaiNhanBranchId: 4,
          resolvedLaiNhanBranchName: DIA_CHI[4],
          ignoredTiSuuBranches: [2],
          verifiedMenhStates: tanVerifiedCount,
        },
        nham: {
          stemIndex: 8,
          stemName: 'Nhâm',
          naive12BranchHits: [1, 3],
          resolvedLaiNhanBranchId: 3,
          resolvedLaiNhanBranchName: DIA_CHI[3],
          ignoredTiSuuBranches: [1],
          verifiedMenhStates: nhamVerifiedCount,
        },
      },
      threeSchoolApplicability: THREE_SCHOOL_LAI_NHAN_APPLICABILITY,
      primaryTextStatusBySchool: {
        nam_phai_toan_thu: 'PRIMARY_VERIFIED_WITNESS_ABSENT_ZERO_OCCURRENCES',
        trung_chau_three_plate: 'ATTRIBUTED_DOCTRINE_REPLACED_BY_THREE_PLATE',
        bac_phai_kham_thien: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION_CLASS_D_UNINGESTED',
      },
    },
    states,
  };

  return deepFreeze({
    ...payload,
    corpusSha256: sha256Canonical(payload),
  });
}
