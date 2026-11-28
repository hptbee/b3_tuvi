// Private Song Lộc & Song Kỵ Two-Stratum Structural Contract Evaluator (#989 A3-D02-SONG-LOC-SONG-KY, E04-E05).
// Strictly separates:
// 1. Classical Natal Static Antecedents (CLASSICAL_PRIMARY_ATTESTED_WITH_SCHOOL_SPLIT):
//    - Song Lộc: natal Lộc Tồn + natal Hóa Lộc (SONG_LOC_TRUNG_PHUNG, MINH_LOC_AM_LOC Nhị Hợp, LOC_PHUNG_XUNG_PHA non-netting coexistence).
//    - Song Kỵ antecedents: single natal Hóa Kỵ (max 1 per stem) + Đà La (化氣曰忌), plus gated 羊陀疊併.
// 2. Post-Ming Multi-Plate / Flying Patterns (NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION, gated under D-3 + D-7):
//    - TRUNG_DIEP_HOA_LOC, DOI_CUNG_SONG_LOC, TRUNG_DIEP_HOA_KY, XUNG_BAN_MENH, XUNG_DAI_VAN.
// Enforces source/period attribution, canonical path deduplication (zero duplicate path counting),
// explicit unresolved outcomes for disputed/partial profiles, and zero polarity netting or event predictions.
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { TU_HOA_PROFILE_IDS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';
import { ALL_CROSS_SCHOOL_PROFILE_IDS, EXTENDED_TU_HOA_PROFILES } from './crossSchoolTuHoaMatrixExt.js';
import { evaluateMultiPlatePhiTinhInteractionsWithContext } from './multiPlateInteractions.js';
import { createTemporalEvalContext, getContextNatalRecord, opposite17 } from './temporalAndThreePlate.js';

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

export const SONG_LOC_SONG_KY_CONTRACT_ID = 'A3-D02-SONG-LOC-SONG-KY';
export const SONG_LOC_SONG_KY_SCHEMA = 'b3.private.phi-tinh.song-loc-song-ky-contracts/1';

export const NHI_HOP_BRANCH_PARTNERS = Object.freeze({
  1: 2,
  2: 1,
  3: 12,
  4: 11,
  5: 10,
  6: 9,
  7: 8,
  8: 7,
  9: 6,
  10: 5,
  11: 4,
  12: 3,
});

export const SONG_LOC_SONG_KY_GOVERNANCE_LOCKS = deepFreeze({
  contractId: SONG_LOC_SONG_KY_CONTRACT_ID,
  schemaVersion: SONG_LOC_SONG_KY_SCHEMA,
  wf21Refs: ['WF21-09', 'WF21-10'],
  wnRefs: ['WN-04', 'WN-05'],
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  publicExposure: false,
  temporalActivation: 'BLOCKED_UNADOPTED',
  definiteFutureEventPredictionsAllowed: false,
  polarityInference: 'NONE',
  netting: false,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
});

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
  'activateTemporal',
  'adopted',
  'approved',
  'authenticated',
  'd3NonNatalAuthorized',
  'd3TuHoaActive',
  'd7Adopted',
  'd7TemporalAdopted',
  'definiteFutureEventPredictionsAllowed',
  'editorialRelease',
  'expertVerified',
  'interpretationAllowed',
  'netting',
  'polarityInference',
  'publicExposure',
  'publication',
  'released',
  'rights',
  'runtimeActivated',
  'sourceAuthentication',
  'temporalActivation',
  'winner',
  'winnerProfileId',
]);

const CHART_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 2048,
  string: 16384,
  allowUndefined: true,
  truncate: false,
});

const SMALL_LIMITS = Object.freeze({
  nodes: 128,
  depth: 6,
  keys: 32,
  string: 256,
  allowUndefined: true,
  truncate: false,
});

function scanSafe(rawValue, maxDepth = 12) {
  const spoofFound = [];
  const seen = new WeakSet();
  let unsafeReason = null;

  const walk = (node, depth) => {
    if (unsafeReason !== null) return;
    if (depth > maxDepth) {
      unsafeReason = 'INPUT_DEPTH_EXCEEDED';
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (types.isProxy(node)) {
      unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
      return;
    }
    if (seen.has(node)) {
      unsafeReason = 'CIRCULAR_INPUT_REJECTED';
      return;
    }
    seen.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], depth + 1);
        if (unsafeReason !== null) return;
      }
      return;
    }
    if (!isPlainRecord(node)) {
      unsafeReason = 'NON_PLAIN_OBJECT_REJECTED';
      return;
    }
    for (const key of Reflect.ownKeys(node)) {
      if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
        unsafeReason = 'FORBIDDEN_KEY_REJECTED';
        return;
      }
      const desc = Object.getOwnPropertyDescriptor(node, key);
      if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
        unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
        return;
      }
      if (SPOOF_KEYS.has(key) && desc.value !== undefined) {
        spoofFound.push(key);
      }
      walk(desc.value, depth + 1);
      if (unsafeReason !== null) return;
    }
  };

  walk(rawValue, 0);
  if (unsafeReason !== null) {
    return { ok: false, reasonCode: unsafeReason, spoofedKeys: [] };
  }
  if (spoofFound.length > 0) {
    return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofedKeys: [...new Set(spoofFound)].sort() };
  }
  return { ok: true, spoofedKeys: [] };
}

function failClosedContract(status, reasonCode, extra = {}) {
  return deepFreeze({
    ...SONG_LOC_SONG_KY_GOVERNANCE_LOCKS,
    ok: false,
    status,
    reasonCode,
    ...extra,
  });
}

function resolveValidatedChart(rawChartOrBirthInput, ctxHandle = undefined) {
  const scan = scanSafe(rawChartOrBirthInput, 12);
  if (!scan.ok) {
    return { ok: false, status: 'BLOCKED', reasonCode: scan.reasonCode, spoofedKeys: scan.spoofedKeys };
  }
  const snap = snapshotData(rawChartOrBirthInput, CHART_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  const val = snap.value;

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
    const conv = convertB3({ day: val.day, month: val.month, year: val.year });
    if (!conv.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT', spoofedKeys: [] };
    }
    if (conv.calendar?.certainty !== 'COMPUTED') {
      return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
    }
    const cached = getContextNatalRecord(val, ctxHandle);
    if (cached) {
      return { ok: true, chart: cached.chart, birthInput: cached.input, digest: cached.digest };
    }
    const chart = castLocalChart(val)?.normalizedChart;
    if (!chart?.ok) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED', spoofedKeys: [] };
    }
    return { ok: true, chart, birthInput: val, digest: chartDigest(chart) };
  }

  if (val.ok !== true || !Array.isArray(val.palaces) || val.palaces.length !== 12 || !isPlainRecord(val.input)) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  const { day, month, year, hour, gender } = val.input;
  if (
    ![day, month, year, hour, gender].every(Number.isSafeInteger) ||
    ![1, -1].includes(gender) ||
    hour < 0 ||
    hour > 23
  ) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT', spoofedKeys: [] };
  }
  if (
    val.lunarYearUncertain === true ||
    val.calendarBoundaryUncertain === true ||
    isB3LunarYearUncertain({ day, month, year })
  ) {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', spoofedKeys: [] };
  }
  const conv = convertB3({ day, month, year });
  if (!conv.ok || conv.calendar?.certainty !== 'COMPUTED') {
    return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED', spoofedKeys: [] };
  }
  const birthInput = { day, month, year, hour, gender };
  const valDigest = chartDigest(val);
  const cached = getContextNatalRecord(birthInput, ctxHandle);
  if (cached) {
    if (cached.digest !== valDigest) {
      return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_INPUT_MISMATCH', spoofedKeys: [] };
    }
    return { ok: true, chart: cached.chart, birthInput: cached.input, digest: cached.digest };
  }
  const recast = castLocalChart(birthInput)?.normalizedChart;
  const recastDigest = recast?.ok ? chartDigest(recast) : null;
  if (!recastDigest || recastDigest !== valDigest) {
    return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_INPUT_MISMATCH', spoofedKeys: [] };
  }
  return { ok: true, chart: recast, birthInput, digest: recastDigest };
}

function resolveSlotCarrierUnderMode(stemName, slotIdx, profileMode) {
  if (profileMode === 'D3_CONSENSUS_5') {
    const carriers = TU_HOA_PROFILE_IDS.map((pid) => EXTENDED_TU_HOA_PROFILES[pid].rows[stemName][slotIdx]);
    const unique = [...new Set(carriers)];
    if (unique.length === 1) {
      return { status: 'RESOLVED', carrierStarId: unique[0], reasonCode: null };
    }
    return {
      status: 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT',
      carrierStarId: null,
      candidates: unique.sort(),
      reasonCode: 'TU_HOA_PROFILE_DEPENDENT',
    };
  }
  const prof = EXTENDED_TU_HOA_PROFILES[profileMode];
  const carrier = prof?.rows?.[stemName]?.[slotIdx];
  if (!carrier || carrier === 'UNRESOLVED_OR_GATED') {
    return {
      status: 'UNRESOLVED_OR_GATED',
      carrierStarId: null,
      candidates: [],
      reasonCode: 'UNRESOLVED_OR_GATED',
    };
  }
  return { status: 'RESOLVED', carrierStarId: carrier, reasonCode: null };
}

function classifyTwoBranchRelation(branchA, branchB) {
  if (branchA === branchB) return 'SAME_PALACE_CO_RESIDENT';
  if (opposite17(branchA) === branchB) return 'OPPOSITE_1_7_CHIEU';
  const rel = branchIndexRelations(branchA);
  if (rel.tamHop.includes(branchB)) return 'TAM_HOP_TRINE_HOI';
  if (NHI_HOP_BRANCH_PARTNERS[branchA] === branchB) return 'NHI_HOP_SIX_HARMONY';
  return 'NON_CONVERGENT';
}

/**
 * Evaluates Classical Natal Static Song Lộc (Lộc Tồn + Hóa Lộc) and Classical Song Kỵ Antecedents
 * (Single natal Hóa Kỵ + Đà La, keeping 羊陀疊併 D-7 gated) without multi-plate conflation.
 */
function evaluateNatalStaticWithContext(rawChartOrBirthInput, rawOptions = {}, ctxHandle = undefined) {
  const optScan = scanSafe(rawOptions, 4);
  if (!optScan.ok) {
    return {
      result: failClosedContract('BLOCKED', optScan.reasonCode, {
        ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
      }),
      chartRes: null,
    };
  }
  const optSnap = snapshotData(rawOptions === undefined ? {} : rawOptions, SMALL_LIMITS);
  if (!optSnap.ok || !isPlainRecord(optSnap.value)) {
    return { result: failClosedContract('BLOCKED', 'INVALID_OPTIONS'), chartRes: null };
  }
  for (const key of Object.keys(optSnap.value)) {
    if (key !== 'tuHoaProfileId') {
      return { result: failClosedContract('BLOCKED', 'UNKNOWN_OPTION_KEY'), chartRes: null };
    }
  }
  const profileMode = optSnap.value.tuHoaProfileId ?? 'D3_CONSENSUS_5';
  if (profileMode !== 'D3_CONSENSUS_5' && !ALL_CROSS_SCHOOL_PROFILE_IDS.includes(profileMode)) {
    return { result: failClosedContract('BLOCKED', 'UNKNOWN_TU_HOA_PROFILE'), chartRes: null };
  }

  const chartRes = resolveValidatedChart(rawChartOrBirthInput, ctxHandle);
  if (!chartRes.ok) {
    return {
      result: failClosedContract(chartRes.status, chartRes.reasonCode, {
        ...(chartRes.spoofedKeys.length ? { spoofedKeys: chartRes.spoofedKeys } : {}),
      }),
      chartRes: null,
    };
  }

  const { chart, digest } = chartRes;
  const stemIndex = chart.lunar.canIndex;
  const stemName = THIEN_CAN[stemIndex];

  const byStar = new Map();
  for (const palace of chart.palaces) {
    for (const star of palace.stars) {
      if (!star || typeof star.starId !== 'string') continue;
      if (star.category === 'tu_hoa' || star.category === 'marker') continue;
      byStar.set(star.starId, {
        starId: star.starId,
        branchId: palace.branchId,
        branchName: DIA_CHI[palace.branchId],
        functionId: palace.functionId,
      });
    }
  }

  const locTonPos = byStar.get('loc_ton') ?? null;
  const daLaPos = byStar.get('da_la') ?? null;
  const kinhDuongPos = byStar.get('kinh_duong') ?? null;
  const diaKhongPos = byStar.get('dia_khong') ?? null;
  const diaKiepPos = byStar.get('dia_kiep') ?? null;

  const locCarrierRes = resolveSlotCarrierUnderMode(stemName, 0, profileMode);
  const kyCarrierRes = resolveSlotCarrierUnderMode(stemName, 3, profileMode);

  // 1. Classical Static Song Lộc (Lộc Tồn + Natal Hóa Lộc)
  let classicalSongLoc;
  if (locCarrierRes.status !== 'RESOLVED' || !locTonPos) {
    classicalSongLoc = {
      sourceStratum: 'CLASSICAL_STATIC_NATAL_LOC_TON_PLUS_HOA_LOC',
      primaryTextStatus: 'CLASSICAL_PRIMARY_ATTESTED_WITH_SCHOOL_SPLIT',
      periodAttribution: ['NATAL'],
      profileMode,
      status: locCarrierRes.status === 'RESOLVED' ? 'UNRESOLVED' : locCarrierRes.status,
      reasonCode: locCarrierRes.reasonCode ?? 'LOC_TON_ABSENT',
      locTonPlacement: locTonPos,
      natalHoaLocPlacement: null,
      geometricRelation: 'UNRESOLVED',
      songLocTrungPhungMatched: null,
      minhLocAmLocMatched: null,
      locPhungXungPhaCoexistence: null,
      bothKept: true,
      netting: false,
      polarityInference: 'NONE',
    };
  } else {
    const hoaLocPos = byStar.get(locCarrierRes.carrierStarId) ?? null;
    if (!hoaLocPos) {
      classicalSongLoc = {
        sourceStratum: 'CLASSICAL_STATIC_NATAL_LOC_TON_PLUS_HOA_LOC',
        primaryTextStatus: 'CLASSICAL_PRIMARY_ATTESTED_WITH_SCHOOL_SPLIT',
        periodAttribution: ['NATAL'],
        profileMode,
        status: 'CARRIER_NOT_FOUND_ON_CHART',
        reasonCode: 'CARRIER_NOT_FOUND_ON_CHART',
        locTonPlacement: locTonPos,
        natalHoaLocPlacement: null,
        geometricRelation: 'UNRESOLVED',
        songLocTrungPhungMatched: null,
        minhLocAmLocMatched: null,
        locPhungXungPhaCoexistence: null,
        bothKept: true,
        netting: false,
        polarityInference: 'NONE',
      };
    } else {
      const geo = classifyTwoBranchRelation(locTonPos.branchId, hoaLocPos.branchId);
      const songLocTrungPhungMatched =
        geo === 'SAME_PALACE_CO_RESIDENT' || geo === 'OPPOSITE_1_7_CHIEU' || geo === 'TAM_HOP_TRINE_HOI';
      const minhLocAmLocMatched = geo === 'NHI_HOP_SIX_HARMONY';

      // Check Lộc Phùng Xung Phá coexistence (non-netting: keeps both Song Lộc / Lộc and active breaker!)
      const targetLocBranches = new Set([
        locTonPos.branchId,
        opposite17(locTonPos.branchId),
        hoaLocPos.branchId,
        opposite17(hoaLocPos.branchId),
      ]);
      const breakersHittingLoc = [];
      if (diaKhongPos && targetLocBranches.has(diaKhongPos.branchId)) {
        breakersHittingLoc.push({ starId: 'dia_khong', branchId: diaKhongPos.branchId });
      }
      if (diaKiepPos && targetLocBranches.has(diaKiepPos.branchId)) {
        breakersHittingLoc.push({ starId: 'dia_kiep', branchId: diaKiepPos.branchId });
      }
      let kyBreakerStatus = 'RESOLVED';
      if (kyCarrierRes.status !== 'RESOLVED') {
        kyBreakerStatus = kyCarrierRes.status;
      } else {
        const kyPos = byStar.get(kyCarrierRes.carrierStarId);
        if (kyPos && targetLocBranches.has(kyPos.branchId)) {
          breakersHittingLoc.push({
            starId: 'hoa_ky',
            carrierStarId: kyPos.starId,
            branchId: kyPos.branchId,
          });
        }
      }

      classicalSongLoc = {
        sourceStratum: 'CLASSICAL_STATIC_NATAL_LOC_TON_PLUS_HOA_LOC',
        primaryTextStatus: 'CLASSICAL_PRIMARY_ATTESTED_WITH_SCHOOL_SPLIT',
        periodAttribution: ['NATAL'],
        profileMode,
        status: 'RESOLVED',
        reasonCode: null,
        locTonPlacement: locTonPos,
        natalHoaLocPlacement: hoaLocPos,
        geometricRelation: geo,
        songLocTrungPhungMatched,
        minhLocAmLocMatched,
        locPhungXungPhaCoexistence: {
          kyBreakerResolution: kyBreakerStatus,
          locPhungXungPhaTriggered: breakersHittingLoc.length > 0,
          activeBreakers: breakersHittingLoc,
          bothKept: true,
          netting: false,
        },
        bothKept: true,
        netting: false,
        polarityInference: 'NONE',
      };
    }
  }

  // 2. Classical Natal Song Kỵ Antecedents (Single Natal Hóa Kỵ + Đà La; 羊陀疊併 D-7 gated)
  let classicalSongKyAntecedents;
  if (kyCarrierRes.status !== 'RESOLVED') {
    classicalSongKyAntecedents = {
      sourceStratum: 'CLASSICAL_STATIC_ANTECEDENT_NOT_DUAL_HOA_KY',
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_FOR_DUAL_HOA_KY',
      periodAttribution: ['NATAL'],
      profileMode,
      maxSingleNatalHoaKyCount: 1,
      dualNatalHoaKyPossibleWithoutMultiPlate: false,
      status: kyCarrierRes.status,
      reasonCode: kyCarrierRes.reasonCode,
      natalHoaKyPlacement: null,
      daLaPlacement: daLaPos,
      kinhDuongPlacement: kinhDuongPos,
      hoaKyPlusDaLaRelation: 'UNRESOLVED',
      hoaKyPlusDaLaConverged: null,
      duongDaDiepTinhTemporalGate: {
        d7Status: 'NOT_ADOPTED',
        evaluatedInNatalOnly: false,
      },
      polarityInference: 'NONE',
      netting: false,
    };
  } else {
    const hoaKyPos = byStar.get(kyCarrierRes.carrierStarId) ?? null;
    const kyDaRelation = hoaKyPos && daLaPos ? classifyTwoBranchRelation(hoaKyPos.branchId, daLaPos.branchId) : 'UNRESOLVED';
    classicalSongKyAntecedents = {
      sourceStratum: 'CLASSICAL_STATIC_ANTECEDENT_NOT_DUAL_HOA_KY',
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_FOR_DUAL_HOA_KY',
      periodAttribution: ['NATAL'],
      profileMode,
      maxSingleNatalHoaKyCount: 1,
      dualNatalHoaKyPossibleWithoutMultiPlate: false,
      status: hoaKyPos ? 'RESOLVED' : 'CARRIER_NOT_FOUND_ON_CHART',
      reasonCode: hoaKyPos ? null : 'CARRIER_NOT_FOUND_ON_CHART',
      natalHoaKyPlacement: hoaKyPos,
      daLaPlacement: daLaPos,
      kinhDuongPlacement: kinhDuongPos,
      hoaKyPlusDaLaRelation: kyDaRelation,
      hoaKyPlusDaLaConverged:
        kyDaRelation === 'SAME_PALACE_CO_RESIDENT' ||
        kyDaRelation === 'OPPOSITE_1_7_CHIEU' ||
        kyDaRelation === 'TAM_HOP_TRINE_HOI',
      duongDaDiepTinhTemporalGate: {
        d7Status: 'NOT_ADOPTED',
        evaluatedInNatalOnly: false,
      },
      polarityInference: 'NONE',
      netting: false,
    };
  }

  const payload = deepFreeze({
    ...SONG_LOC_SONG_KY_GOVERNANCE_LOCKS,
    ok: true,
    status:
      classicalSongLoc.status === 'RESOLVED' && classicalSongKyAntecedents.status === 'RESOLVED'
        ? 'EVALUATED_INERT_WITHHELD'
        : 'PARTIAL_OR_PROFILE_DEPENDENT_UNRESOLVED',
    reasonCode: classicalSongLoc.reasonCode ?? classicalSongKyAntecedents.reasonCode ?? null,
    chartDigest: digest,
    birthYearStemIndex: stemIndex,
    birthYearStemName: stemName,
    profileMode,
    classicalSongLoc,
    classicalSongKyAntecedents,
  });
  return { result: payload, chartRes };
}

/**
 * Evaluates Classical Natal Static Song Lộc (Lộc Tồn + Hóa Lộc) and Classical Song Kỵ Antecedents
 * (Single natal Hóa Kỵ + Đà La, keeping 羊陀疊併 D-7 gated) without multi-plate conflation.
 */
export function evaluateNatalStaticSongLocAndKyAntecedents(rawChartOrBirthInput, rawOptions = {}) {
  return evaluateNatalStaticWithContext(rawChartOrBirthInput, rawOptions, undefined).result;
}

/**
 * Unified two-stratum Song Lộc & Song Kỵ evaluator:
 * - Always evaluates Stratum 1 (Classical Natal Static Lộc Tồn + Hóa Lộc & Single Hóa Kỵ + Đà La).
 * - Optionally evaluates Stratum 2 (Post-Ming Multi-Plate Trùng Điệp / Đối Cung / Xung) when `temporalInput` is given,
 *   keeping both strata strictly separate, enforcing D-3 + D-7 gates, and proving zero duplicate path counting.
 */
export function evaluateSongLocAndSongKyContract(
  rawChartOrBirthInput,
  rawTemporalInput = null,
  rawOptions = {},
  ctxHandle = undefined,
) {
  let evalCtx = ctxHandle;
  const staticEval = evaluateNatalStaticWithContext(rawChartOrBirthInput, rawOptions, evalCtx);
  const staticNatal = staticEval.result;
  if (!staticNatal.ok) {
    return staticNatal;
  }

  if (rawTemporalInput === null || rawTemporalInput === undefined) {
    return deepFreeze({
      ...SONG_LOC_SONG_KY_GOVERNANCE_LOCKS,
      ok: true,
      status: staticNatal.status,
      reasonCode: staticNatal.reasonCode,
      chartDigest: staticNatal.chartDigest,
      birthYearStemName: staticNatal.birthYearStemName,
      classicalAndMultiPlateKeptSeparate: true,
      duplicatePathCount: 0,
      stratum1ClassicalNatal: {
        songLoc: staticNatal.classicalSongLoc,
        songKyAntecedents: staticNatal.classicalSongKyAntecedents,
      },
      stratum2PostMingMultiPlate: {
        evaluated: false,
        gatingContracts: ['D-3', 'D-7'],
        temporalActivation: 'BLOCKED_UNADOPTED',
        multiPlateResult: null,
      },
    });
  }

  if (!evalCtx && staticEval.chartRes) {
    evalCtx = createTemporalEvalContext({
      input: staticEval.chartRes.birthInput,
      chart: staticEval.chartRes.chart,
      digest: staticEval.chartRes.digest,
    });
  }

  const multiPlate = evaluateMultiPlatePhiTinhInteractionsWithContext(
    staticEval.chartRes ? staticEval.chartRes.chart : rawChartOrBirthInput,
    rawTemporalInput,
    {},
    evalCtx,
  );

  if (!multiPlate.ok) {
    return deepFreeze({
      ...SONG_LOC_SONG_KY_GOVERNANCE_LOCKS,
      ok: false,
      status: multiPlate.reasonCode?.includes('UNCERTAIN') || multiPlate.reasonCode?.includes('UNRESOLVED')
        ? 'UNRESOLVED'
        : 'BLOCKED',
      reasonCode: multiPlate.reasonCode,
      chartDigest: staticNatal.chartDigest,
      birthYearStemName: staticNatal.birthYearStemName,
      classicalAndMultiPlateKeptSeparate: true,
      duplicatePathCount: 0,
      stratum1ClassicalNatal: {
        songLoc: staticNatal.classicalSongLoc,
        songKyAntecedents: staticNatal.classicalSongKyAntecedents,
      },
      stratum2PostMingMultiPlate: {
        evaluated: false,
        gatingContracts: ['D-3', 'D-7'],
        temporalActivation: 'BLOCKED_UNADOPTED',
        reasonCode: multiPlate.reasonCode,
      },
    });
  }

  // Verify canonical path deduplication across all 4 schools
  let duplicatePathCount = 0;
  const schoolPathSummaries = {};
  for (const [schoolId, schoolData] of Object.entries(multiPlate.crossSchoolComparison.bySchool)) {
    const locKeys = schoolData.songLocOverlaps.map((o) => `${o.overlapType}:${o.periodKey}:${o.branchId ?? `${o.branchAId}-${o.branchBId}`}`);
    const kyKeys = schoolData.songKyOverlaps.map((o) => `${o.overlapType}:${o.periodKey}:${o.branchId}`);
    const dupLoc = locKeys.length - new Set(locKeys).size;
    const dupKy = kyKeys.length - new Set(kyKeys).size;
    duplicatePathCount += dupLoc + dupKy;
    schoolPathSummaries[schoolId] = {
      profileId: schoolData.profileId,
      songLocCount: schoolData.songLocOverlaps.length,
      songKyCount: schoolData.songKyOverlaps.length,
      duplicateLocPaths: dupLoc,
      duplicateKyPaths: dupKy,
      unresolvedOutcomeSummary: schoolData.unresolvedOutcomeSummary,
    };
  }

  return deepFreeze({
    ...SONG_LOC_SONG_KY_GOVERNANCE_LOCKS,
    ok: true,
    status: 'EVALUATED_TWO_STRATA_WITHHELD',
    reasonCode: null,
    chartDigest: staticNatal.chartDigest,
    birthYearStemName: staticNatal.birthYearStemName,
    classicalAndMultiPlateKeptSeparate: true,
    duplicatePathCount,
    stratum1ClassicalNatal: {
      songLoc: staticNatal.classicalSongLoc,
      songKyAntecedents: staticNatal.classicalSongKyAntecedents,
    },
    stratum2PostMingMultiPlate: {
      evaluated: true,
      sourceStratum: 'POST_MING_MULTI_PLATE_SCHOOL_TRANSMISSION',
      primaryTextStatus: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
      gatingContracts: ['D-3', 'D-7'],
      temporalActivation: 'BLOCKED_UNADOPTED',
      schoolPathSummaries,
      crossSchoolComparison: multiPlate.crossSchoolComparison,
    },
  });
}
