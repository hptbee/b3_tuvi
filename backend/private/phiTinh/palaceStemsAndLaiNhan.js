// Pure Layer-3 Bắc Phái Ngũ Hổ Độn Palace Stem & Lai Nhân Cung structural module.
// Strictly private and INERT: nothing under backend/src or frontend/src imports this module,
// no temporal or non-natal Tứ Hóa layer is activated, and zero interpretive prose is emitted.

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER, listFunctionPalaces } from '../../src/engine/palaceCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { modernMajorStem } from '../../src/time/modernMajor.js';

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

export const PHI_TINH_GOVERNANCE_LOCKS = Object.freeze({
  schemaVersion: 'b3.private-phi-tinh/1',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  proseAllowed: false,
  runtimeActivated: false,
  temporalActivation: 'BLOCKED_UNADOPTED',
});

export const NOI_CUC_FUNCTIONS = Object.freeze([
  'menh',
  'tai_bach',
  'quan_loc',
  'dien_trach',
  'tat_ach',
  'phuc_duc',
]);

export const NGOAI_CUC_FUNCTIONS = Object.freeze([
  'phu_mau',
  'no_boc',
  'thien_di',
  'tu_tuc',
  'phu_the',
  'huynh_de',
]);

export const TU_CHINH_VI_FUNCTIONS = Object.freeze([
  'menh',
  'dien_trach',
  'thien_di',
  'tu_tuc',
]);

export const VIETNAMESE_STEM_PREFIXES = Object.freeze([
  'G',
  'Ấ',
  'B',
  'Đ',
  'M',
  'K',
  'C',
  'T',
  'N',
  'Q',
]);

export const LAI_NHAN_BRANCH_BY_STEM = Object.freeze([11, 10, 9, 8, 7, 6, 5, 4, 3, 12]);

const NOI_CUC_SET = new Set(NOI_CUC_FUNCTIONS);
const TU_CHINH_VI_SET = new Set(TU_CHINH_VI_FUNCTIONS);

function fix12(branchId) {
  return ((((branchId - 1) % 12) + 12) % 12) + 1;
}

export const NHAT_LUC_CONG_TONG_RELATIONS = deepFreeze(
  Object.fromEntries(
    PALACE_FUNCTION_ORDER.map((functionId, forwardIndex) => {
      const forwardOrdinal = forwardIndex + 1;
      const ccwOrdinal = ((12 - forwardIndex) % 12) + 1;
      const clockwise6thIndex = (forwardIndex + 5) % 12;
      const counterClockwise6thIndex = (forwardIndex + 7) % 12;
      const clockwise6thFunctionId = PALACE_FUNCTION_ORDER[clockwise6thIndex];
      const counterClockwise6thFunctionId = PALACE_FUNCTION_ORDER[counterClockwise6thIndex];
      return [
        functionId,
        {
          functionId,
          forwardIndex,
          forwardOrdinal,
          ccwOrdinal,
          partnerFunctionId: counterClockwise6thFunctionId,
          partnerCcwOrdinal: ((12 - counterClockwise6thIndex) % 12) + 1,
          clockwise6thFunctionId,
          clockwise6thCcwOrdinal: ((12 - clockwise6thIndex) % 12) + 1,
          counterClockwise6thFunctionId,
          counterClockwise6thCcwOrdinal: ((12 - counterClockwise6thIndex) % 12) + 1,
        },
      ];
    }),
  ),
);

const CATALOG_BY_ID = new Map(listFunctionPalaces().map((entry) => [entry.palaceId, entry]));

export const PALACE_STRUCTURAL_TAXONOMY = deepFreeze(
  PALACE_FUNCTION_ORDER.map((functionId, forwardIndex) => {
    const forwardOrdinal = forwardIndex + 1;
    const ccwOrdinal = ((12 - forwardIndex) % 12) + 1;
    const isNoiCuc = NOI_CUC_SET.has(functionId);
    const rel = NHAT_LUC_CONG_TONG_RELATIONS[functionId];
    return {
      functionId,
      canonicalName: CATALOG_BY_ID.get(functionId).canonicalName,
      forwardIndex,
      forwardOrdinal,
      ccwOrdinal,
      cucPolarity: isNoiCuc ? 'NOI_CUC' : 'NGOAI_CUC',
      laiNhanThreeWayClass:
        functionId === 'menh'
          ? 'NOI_CUC_TU_LAP_MENH'
          : isNoiCuc
            ? 'NOI_CUC_INTERNAL_SPHERE'
            : 'NGOAI_CUC_EXTERNAL_RELATIONAL',
      isTuChinhVi: TU_CHINH_VI_SET.has(functionId),
      nhatLucCongTongPartners: {
        clockwise6thFunctionId: rel.clockwise6thFunctionId,
        counterClockwise6thFunctionId: rel.counterClockwise6thFunctionId,
      },
    };
  }),
);

const OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 64,
  depth: 4,
  keys: 32,
  string: 256,
  allowUndefined: true,
  maxBytes: 16384,
});

const CHART_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 16,
  keys: 512,
  string: 8192,
  allowUndefined: true,
  maxBytes: 1024 * 1024,
});

const TEMPORAL_ACTIVATION_FLAGS = Object.freeze([
  'activateTemporal',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'temporalRuntimeActivated',
]);

const AUTHORITY_SPOOF_FLAGS = Object.freeze([
  'adopted',
  'approved',
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'bypassGovernance',
  'd3Adopted',
  'decisionOutcome',
  'editorialApproved',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'interpretationAllowed',
  'overrideNamPhai',
  'promotedToCatalog',
  'proseAllowed',
  'publicExposure',
  'released',
  'rights',
  'runtimeActivated',
  'sourceAuthentication',
  'winner',
  'winnerProfileId',
  'yearlyFortuneProseEmitted',
]);

function withinByteLimit(value, maxBytes) {
  let bytes = 0;
  const add = (n) => {
    bytes += n;
    return bytes <= maxBytes;
  };
  const walk = (v) => {
    if (v === undefined) return add(4);
    if (v === null || typeof v === 'boolean' || typeof v === 'number') {
      return add(String(v).length);
    }
    if (typeof v === 'string') {
      return add(v.length * 3 + 2);
    }
    if (Array.isArray(v)) {
      if (!add(2)) return false;
      for (let i = 0; i < v.length; i += 1) {
        if (i > 0 && !add(1)) return false;
        if (!walk(v[i])) return false;
      }
      return true;
    }
    const keys = Object.keys(v);
    if (!add(2)) return false;
    for (let i = 0; i < keys.length; i += 1) {
      if (i > 0 && !add(1)) return false;
      const k = keys[i];
      if (!add(k.length * 3 + 3)) return false;
      if (!walk(v[k])) return false;
    }
    return true;
  };
  return walk(value);
}

function safeSnapshotRecord(raw, limits) {
  if (!isPlainRecord(raw)) {
    return { ok: false, value: null };
  }
  const snap = snapshotData(raw, limits);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, value: null };
  }
  if (!withinByteLimit(snap.value, limits.maxBytes)) {
    return { ok: false, value: null };
  }
  return { ok: true, value: snap.value };
}

function failClosed(status, reasonCode, extra = {}) {
  return deepFreeze({
    ...PHI_TINH_GOVERNANCE_LOCKS,
    ok: false,
    status,
    reasonCode,
    ...extra,
  });
}

function isValidBranchId(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 12;
}

function validateSafeOptions(options) {
  const optSnap = safeSnapshotRecord(options, OPTIONS_SNAPSHOT_LIMITS);
  if (!optSnap.ok) {
    return { ok: false, failure: failClosed('BLOCKED', 'INVALID_OPTIONS_INPUT', { palaces: [] }) };
  }
  const safeOptions = optSnap.value;

  for (const key of TEMPORAL_ACTIVATION_FLAGS) {
    if (safeOptions[key] !== undefined && safeOptions[key] !== false) {
      return {
        ok: false,
        failure: failClosed('BLOCKED', 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY', { palaces: [] }),
      };
    }
  }

  if (
    AUTHORITY_SPOOF_FLAGS.some((key) => safeOptions[key] !== undefined && safeOptions[key] !== false) ||
    (safeOptions.publication !== undefined && safeOptions.publication !== 'WITHHELD') ||
    (safeOptions.editorialRelease !== undefined && safeOptions.editorialRelease !== 'WITHHELD') ||
    (safeOptions.temporalActivation !== undefined && safeOptions.temporalActivation !== 'BLOCKED_UNADOPTED')
  ) {
    return {
      ok: false,
      failure: failClosed('BLOCKED', 'AUTHORITY_SPOOFING_FORBIDDEN', { palaces: [] }),
    };
  }

  if (
    safeOptions.calendarBoundaryUncertain !== undefined &&
    typeof safeOptions.calendarBoundaryUncertain !== 'boolean'
  ) {
    return { ok: false, failure: failClosed('BLOCKED', 'INVALID_OPTIONS_INPUT', { palaces: [] }) };
  }

  if (safeOptions.menhBranchId !== undefined && !isValidBranchId(safeOptions.menhBranchId)) {
    return { ok: false, failure: failClosed('BLOCKED', 'INVALID_MENH_BRANCH', { palaces: [] }) };
  }

  const allowedOptionKeys = new Set([
    ...TEMPORAL_ACTIVATION_FLAGS,
    ...AUTHORITY_SPOOF_FLAGS,
    'publication',
    'editorialRelease',
    'temporalActivation',
    'calendarBoundaryUncertain',
    'menhBranchId',
  ]);
  for (const key of Object.keys(safeOptions)) {
    if (!allowedOptionKeys.has(key)) {
      return { ok: false, failure: failClosed('BLOCKED', 'INVALID_OPTIONS_INPUT', { palaces: [] }) };
    }
  }

  return { ok: true, safeOptions };
}

function parseBranchIdFromPalaceId(rawId) {
  if (isValidBranchId(rawId)) return rawId;
  if (typeof rawId === 'string' && /^(?:[1-9]|1[0-2])$/.test(rawId)) {
    return Number(rawId);
  }
  return null;
}

/**
 * Computes Ngũ Hổ Độn palace stems across all 12 branches (1..12, Tí..Hợi),
 * cross-verifying every branch against modernMajorStem() and chart fullCanChi prefixes.
 */
export function resolvePalaceStems(birthYearStemIndex, chart = null, options = {}) {
  const optCheck = validateSafeOptions(options);
  if (!optCheck.ok) {
    return optCheck.failure;
  }
  const { safeOptions } = optCheck;

  if (
    typeof birthYearStemIndex !== 'number' ||
    !Number.isInteger(birthYearStemIndex) ||
    birthYearStemIndex < 0 ||
    birthYearStemIndex > 9
  ) {
    return failClosed('BLOCKED', 'INVALID_BIRTH_YEAR_STEM', { palaces: [] });
  }

  if (safeOptions.calendarBoundaryUncertain === true) {
    return failClosed('UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', { palaces: [] });
  }

  const canDanIndex = (birthYearStemIndex * 2 + 2) % 10;
  const canDanName = THIEN_CAN[canDanIndex];

  let menhBranchId = safeOptions.menhBranchId ?? null;
  const chartPalacesByBranch = new Map();

  if (chart !== null && chart !== undefined) {
    const chartSnap = safeSnapshotRecord(chart, CHART_SNAPSHOT_LIMITS);
    if (!chartSnap.ok) {
      return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
    }
    const safeChart = chartSnap.value;

    if (safeChart.ok === false) {
      return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
    }

    if (
      safeChart.lunarYearUncertain === true ||
      safeChart.calendarBoundaryUncertain === true ||
      safeChart.provenance?.lunarYearUncertain === true ||
      safeChart.provenance?.calendarBoundaryUncertain === true
    ) {
      return failClosed('UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', { palaces: [] });
    }

    if (safeChart.calendar !== undefined && safeChart.calendar !== null && !isPlainRecord(safeChart.calendar)) {
      return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
    }

    if (safeChart.input !== undefined && safeChart.input !== null && !isPlainRecord(safeChart.input)) {
      return failClosed('UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED', { palaces: [] });
    }
    if (isPlainRecord(safeChart.input)) {
      const { day, month, year } = safeChart.input;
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
          return failClosed('UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', { palaces: [] });
        }
        const b3 = convertB3({ day, month, year });
        if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
          return failClosed('UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED', { palaces: [] });
        }
      }
    }

    if (isPlainRecord(safeChart.calendar) && safeChart.calendar.certainty !== undefined && safeChart.calendar.certainty !== 'COMPUTED') {
      return failClosed(
        'UNRESOLVED',
        safeChart.calendar.certainty === 'BOUNDARY_UNCERTAIN'
          ? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
          : 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        { palaces: [] },
      );
    }

    if (safeChart.calendarCertainty !== undefined && safeChart.calendarCertainty !== 'COMPUTED') {
      return failClosed('UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED', { palaces: [] });
    }

    if (safeChart.lunar !== undefined && safeChart.lunar !== null) {
      if (!isPlainRecord(safeChart.lunar)) {
        return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
      }
      if (safeChart.lunar.yearBoundaryUncertain === true) {
        return failClosed('UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', { palaces: [] });
      }
      if (safeChart.lunar.canIndex !== undefined && safeChart.lunar.canIndex !== birthYearStemIndex) {
        return failClosed('BLOCKED', 'CHART_BIRTH_STEM_MISMATCH', { palaces: [] });
      }
      if (safeChart.lunar.canYearIndex !== undefined && safeChart.lunar.canYearIndex !== birthYearStemIndex) {
        return failClosed('BLOCKED', 'CHART_BIRTH_STEM_MISMATCH', { palaces: [] });
      }
      if (
        safeChart.lunar.canName !== undefined &&
        safeChart.lunar.canName !== null &&
        safeChart.lunar.canName !== THIEN_CAN[birthYearStemIndex]
      ) {
        return failClosed('BLOCKED', 'CHART_BIRTH_STEM_MISMATCH', { palaces: [] });
      }
    }

    const menhCandidates = new Set();
    if (menhBranchId !== null) {
      menhCandidates.add(menhBranchId);
    }

    if (safeChart.menhBranchId !== undefined && safeChart.menhBranchId !== null) {
      if (!isValidBranchId(safeChart.menhBranchId)) {
        return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
      }
      menhCandidates.add(safeChart.menhBranchId);
    }

    if (safeChart.menhPalaceId !== undefined && safeChart.menhPalaceId !== null) {
      const parsedMenhId = parseBranchIdFromPalaceId(safeChart.menhPalaceId);
      if (parsedMenhId === null) {
        return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
      }
      menhCandidates.add(parsedMenhId);
    }

    let hasFunctionProperty = false;
    if (safeChart.palaces !== undefined && safeChart.palaces !== null) {
      if (!Array.isArray(safeChart.palaces) || safeChart.palaces.length === 0 || safeChart.palaces.length > 12) {
        return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
      }

      let isMenhCount = 0;
      let hasIsMenhAnnotation = false;
      let menhFunctionCount = 0;

      for (const palace of safeChart.palaces) {
        if (!isPlainRecord(palace) || !isValidBranchId(palace.branchId)) {
          return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
        }
        if (chartPalacesByBranch.has(palace.branchId)) {
          return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
        }
        chartPalacesByBranch.set(palace.branchId, palace);

        const nguHoDonIndex = (palace.branchId + 9) % 12;
        const expectedCanIndex = (canDanIndex + nguHoDonIndex) % 10;
        const expectedStemName = THIEN_CAN[expectedCanIndex];
        const expectedPrefix = VIETNAMESE_STEM_PREFIXES[expectedCanIndex];
        const expectedFullCanChi = `${expectedStemName[0]}.${DIA_CHI[palace.branchId]}`;

        if (palace.fullCanChi !== undefined && palace.fullCanChi !== null) {
          if (typeof palace.fullCanChi !== 'string') {
            return failClosed('BLOCKED', 'PALACE_CAN_CHI_CONFLICT', { palaces: [] });
          }
          const dotIdx = palace.fullCanChi.indexOf('.');
          const prefix = dotIdx >= 0 ? palace.fullCanChi.slice(0, dotIdx) : '';
          if (prefix !== expectedPrefix || palace.fullCanChi !== expectedFullCanChi) {
            return failClosed('BLOCKED', 'PALACE_CAN_CHI_CONFLICT', { palaces: [] });
          }
        }

        if (
          (palace.canIndex !== undefined && palace.canIndex !== expectedCanIndex) ||
          (palace.stemName !== undefined && palace.stemName !== expectedStemName)
        ) {
          return failClosed('BLOCKED', 'PALACE_CAN_CHI_CONFLICT', { palaces: [] });
        }

        if (palace.functionStatus === 'unknown') {
          return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
        }

        if (palace.isMenh !== undefined) {
          if (typeof palace.isMenh !== 'boolean') {
            return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
          }
          hasIsMenhAnnotation = true;
          if (palace.isMenh === true) {
            isMenhCount += 1;
            menhCandidates.add(palace.branchId);
          }
        }

        if (palace.functionId !== undefined) {
          hasFunctionProperty = true;
          if (!PALACE_FUNCTION_ORDER.includes(palace.functionId)) {
            return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
          }
          if (palace.functionId === 'menh') {
            menhFunctionCount += 1;
            menhCandidates.add(palace.branchId);
          }
        }
      }

      if (safeChart.palaces.length !== 12) {
        return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
      }
      if ((hasIsMenhAnnotation && isMenhCount !== 1) || (hasFunctionProperty && menhFunctionCount !== 1)) {
        return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
      }
    }

    if (menhCandidates.size > 1) {
      return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
    }

    if (menhCandidates.size === 1) {
      menhBranchId = [...menhCandidates][0];
      if (chartPalacesByBranch.size === 12 && hasFunctionProperty) {
        for (const [bId, palace] of chartPalacesByBranch.entries()) {
          const expectedForward = (((bId - menhBranchId) % 12) + 12) % 12;
          if (palace.functionId !== PALACE_FUNCTION_ORDER[expectedForward]) {
            return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
          }
        }
      }
    } else if (safeChart.lunar === undefined && chartPalacesByBranch.size === 0) {
      return failClosed('BLOCKED', 'INVALID_CHART_INPUT', { palaces: [] });
    }
  }

  const palaces = [];
  for (let branchId = 1; branchId <= 12; branchId += 1) {
    const nguHoDonIndex = (branchId + 9) % 12;
    const canIndex = (canDanIndex + nguHoDonIndex) % 10;
    const stemName = THIEN_CAN[canIndex];
    const stemPrefix = VIETNAMESE_STEM_PREFIXES[canIndex];

    const modStem = modernMajorStem({ birthYearStemIndex, selectedBranchId: branchId });
    if (modStem !== stemName) {
      return failClosed('BLOCKED', 'MODERN_MAJOR_STEM_PARITY_FAILURE', { palaces: [] });
    }

    const expectedFullCanChi = `${stemName[0]}.${DIA_CHI[branchId]}`;
    if (expectedFullCanChi.split('.')[0] !== stemPrefix) {
      return failClosed('BLOCKED', 'STEM_PREFIX_PARITY_FAILURE', { palaces: [] });
    }

    const chartPalace = chartPalacesByBranch.get(branchId);
    const forwardIndex = menhBranchId !== null ? (((branchId - menhBranchId) % 12) + 12) % 12 : null;
    const forwardOrdinal = forwardIndex !== null ? forwardIndex + 1 : null;
    const ccwOrdinal = forwardIndex !== null ? ((12 - forwardIndex) % 12) + 1 : null;
    const functionId = forwardIndex !== null ? PALACE_FUNCTION_ORDER[forwardIndex] : null;

    palaces.push({
      branchId,
      branchName: DIA_CHI[branchId],
      nguHoDonIndex,
      canIndex,
      stemName,
      stemPrefix,
      fullCanChi: expectedFullCanChi,
      modernMajorStemVerified: true,
      chartFullCanChiVerified:
        chartPalace?.fullCanChi !== undefined && chartPalace.fullCanChi !== null ? true : null,
      functionId,
      forwardIndex,
      palaceFunctionIndex: forwardIndex,
      forwardOrdinal,
      ccwOrdinal,
    });
  }

  return deepFreeze({
    ...PHI_TINH_GOVERNANCE_LOCKS,
    ok: true,
    status: 'RESOLVED_INERT',
    birthYearStemIndex,
    birthYearStemName: THIEN_CAN[birthYearStemIndex],
    canDanIndex,
    canDanName,
    menhBranchId,
    palaces,
  });
}

/**
 * Identifies the unique Bắc Phái Lai Nhân Cung in Dần(3)..Hợi(12) (branchId >= 3),
 * explicitly recording naive 12-branch stem-repeat collisions on Tân [2, 4] and Nhâm [1, 3],
 * and classifying Nội/Ngoại Cục, Tứ Chính Vị, and Nhất Lục Cộng Tông (1↔6) structural partner.
 */
export function identifyLaiNhanCung(birthYearStemIndex, chartOrMenhBranchId, options = {}) {
  const optCheck = validateSafeOptions(options);
  if (!optCheck.ok) {
    const { palaces: _omitted, ...rest } = optCheck.failure;
    return deepFreeze(rest);
  }
  const { safeOptions } = optCheck;

  let stemRes;
  if (typeof chartOrMenhBranchId === 'number') {
    if (!isValidBranchId(chartOrMenhBranchId)) {
      const prelim = resolvePalaceStems(birthYearStemIndex, null, safeOptions);
      if (!prelim.ok) {
        const { palaces: _omitted, ...rest } = prelim;
        return deepFreeze(rest);
      }
      return failClosed('BLOCKED', 'INVALID_MENH_BRANCH');
    }
    if (safeOptions.menhBranchId !== undefined && safeOptions.menhBranchId !== chartOrMenhBranchId) {
      return failClosed('BLOCKED', 'MENH_BRANCH_CONFLICT');
    }
    stemRes = resolvePalaceStems(birthYearStemIndex, null, {
      ...safeOptions,
      menhBranchId: chartOrMenhBranchId,
    });
  } else if (chartOrMenhBranchId !== null && typeof chartOrMenhBranchId === 'object') {
    stemRes = resolvePalaceStems(birthYearStemIndex, chartOrMenhBranchId, safeOptions);
  } else if (chartOrMenhBranchId === null && safeOptions.menhBranchId !== undefined) {
    stemRes = resolvePalaceStems(birthYearStemIndex, null, safeOptions);
  } else {
    const prelim = resolvePalaceStems(birthYearStemIndex, null, safeOptions);
    if (!prelim.ok) {
      const { palaces: _omitted, ...rest } = prelim;
      return deepFreeze(rest);
    }
    return failClosed('BLOCKED', 'INVALID_MENH_BRANCH');
  }

  if (!stemRes.ok) {
    const { palaces: _omitted, ...rest } = stemRes;
    return deepFreeze(rest);
  }

  if (!isValidBranchId(stemRes.menhBranchId)) {
    return failClosed('BLOCKED', 'MISSING_MENH_BRANCH');
  }

  const naive12BranchHits = [];
  const canonicalDanToHoiHits = [];
  const tiSuuIgnoredBranches = [];

  for (const palace of stemRes.palaces) {
    if (palace.canIndex === birthYearStemIndex) {
      naive12BranchHits.push(palace.branchId);
      if (palace.branchId >= 3) {
        canonicalDanToHoiHits.push(palace.branchId);
      } else {
        tiSuuIgnoredBranches.push(palace.branchId);
      }
    }
  }

  if (canonicalDanToHoiHits.length !== 1) {
    return failClosed('BLOCKED', 'LAI_NHAN_UNIQUENESS_INVARIANT_FAILURE');
  }

  const laiNhanBranchId = canonicalDanToHoiHits[0];
  if (laiNhanBranchId < 3 || laiNhanBranchId > 12 || laiNhanBranchId !== LAI_NHAN_BRANCH_BY_STEM[birthYearStemIndex]) {
    return failClosed('BLOCKED', 'LAI_NHAN_BRANCH_RANGE_FAILURE');
  }

  const hasTiSuuStemRepeatCollision = naive12BranchHits.length > canonicalDanToHoiHits.length;
  const laiNhanPalace = stemRes.palaces[laiNhanBranchId - 1];
  const laiNhanFunctionId = laiNhanPalace.functionId;
  const isNoiCuc = NOI_CUC_SET.has(laiNhanFunctionId);
  const cucPolarity = isNoiCuc ? 'NOI_CUC' : 'NGOAI_CUC';
  const laiNhanClassification =
    laiNhanFunctionId === 'menh'
      ? 'NOI_CUC_TU_LAP_MENH'
      : isNoiCuc
        ? 'NOI_CUC_INTERNAL_SPHERE'
        : 'NGOAI_CUC_EXTERNAL_RELATIONAL';
  const isTuChinhVi = TU_CHINH_VI_SET.has(laiNhanFunctionId);

  const rel = NHAT_LUC_CONG_TONG_RELATIONS[laiNhanFunctionId];
  const ccw6BranchId = fix12(laiNhanBranchId - 5);
  const cw6BranchId = fix12(laiNhanBranchId + 5);
  const ccw6Palace = stemRes.palaces[ccw6BranchId - 1];

  const nhatLucCongTongPartner = {
    functionId: rel.counterClockwise6thFunctionId,
    branchId: ccw6BranchId,
    branchName: ccw6Palace.branchName,
    canIndex: ccw6Palace.canIndex,
    stemName: ccw6Palace.stemName,
    ccwOrdinal: ccw6Palace.ccwOrdinal,
    counterClockwise6thFunctionId: rel.counterClockwise6thFunctionId,
    counterClockwise6thBranchId: ccw6BranchId,
    clockwise6thFunctionId: rel.clockwise6thFunctionId,
    clockwise6thBranchId: cw6BranchId,
  };

  return deepFreeze({
    ...PHI_TINH_GOVERNANCE_LOCKS,
    ok: true,
    status: 'RESOLVED_INERT',
    birthYearStemIndex,
    birthYearStemName: stemRes.birthYearStemName,
    canDanIndex: stemRes.canDanIndex,
    canDanName: stemRes.canDanName,
    menhBranchId: stemRes.menhBranchId,
    menhBranchName: DIA_CHI[stemRes.menhBranchId],
    laiNhanBranchId,
    laiNhanBranchName: laiNhanPalace.branchName,
    laiNhanFunctionId,
    laiNhanForwardIndex: laiNhanPalace.forwardIndex,
    laiNhanCcwOrdinal: laiNhanPalace.ccwOrdinal,
    cucPolarity,
    laiNhanClassification,
    isTuChinhVi,
    nhatLucCongTongPartner,
    naive12BranchHits,
    canonicalDanToHoiHits,
    tiSuuIgnoredBranches,
    hasTiSuuStemRepeatCollision,
    palaces: stemRes.palaces,
  });
}

let cached120LaiNhanStates = null;

/**
 * Enumerates the complete frozen 120-entry (birthYearStemIndex 0..9 × menhBranchId 1..12)
 * Lai Nhân Cung verification table.
 */
export function enumerateAll120LaiNhanStates() {
  if (cached120LaiNhanStates !== null) {
    return cached120LaiNhanStates;
  }
  const rows = [];
  let stateIndex = 0;
  for (let birthYearStemIndex = 0; birthYearStemIndex <= 9; birthYearStemIndex += 1) {
    for (let menhBranchId = 1; menhBranchId <= 12; menhBranchId += 1) {
      const state = identifyLaiNhanCung(birthYearStemIndex, menhBranchId);
      rows.push({
        stateIndex,
        ...state,
      });
      stateIndex += 1;
    }
  }
  cached120LaiNhanStates = deepFreeze(rows);
  return cached120LaiNhanStates;
}
