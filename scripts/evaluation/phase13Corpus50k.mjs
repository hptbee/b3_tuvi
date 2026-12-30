#!/usr/bin/env node
// Phase 13A Deterministic 50,000-Chart Evaluation Corpus (parameterized for 100k+)
// & Fresh Sealed 3,000-Chart 5-Way Zero-Overlap Holdout Generator.
//
// Pure read-only evaluation tooling: zero personal birth records, zero runtime/authority mutations,
// and ZERO individual holdout chart inputs exposed in any committed JSON artifact.
import { createHash } from 'node:crypto';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { classifyTetVsLapXuanWindow } from '../../backend/src/time/sharedTemporalDisplay.js';
import {
  CANONICAL_HOURS,
  CANONICAL_GENDERS,
  CANONICAL_CUCS,
  ERA_BUCKETS,
  CALENDAR_UNCERTAIN_CONTROLS,
  INVALID_INPUT_CONTROLS,
  RARE_WITNESSES,
  TOTAL_SUPPORTED_DAYS,
  dateFromDayOffset,
  eraIdForYear,
  inputKeyOf,
  natalFactGroupKeyOf
} from './phase8Corpus.mjs';
import { generatePhase9Holdout } from './phase9Holdout.mjs';
import {
  PHASE10_HOLDOUT_SEED,
  DEFAULT_PHASE10_HOLDOUT_SIZE,
  collectPhase10ExcludedSets
} from './phase10Holdout.mjs';

export const PHASE13_CORPUS_SCHEMA = 'b3.phase13-corpus50k-manifest/1';
export const PHASE13_HOLDOUT_SCHEMA = 'b3.phase13-sealed-holdout-manifest/1';

export const PHASE13_CORPUS_SEED = 'b3-phase13-corpus50k-v1-20261230';
export const PHASE13_HOLDOUT_SEED = 'b3-phase13-holdout-v1-20261230';

export const DEFAULT_PHASE13_CORPUS_SIZE = 50000;
export const DEFAULT_PHASE13_SHARDS = 20;
export const DEFAULT_PHASE13_HOLDOUT_SIZE = 3000;

// Separate non-headline boundary controls (strictly outside headline corpus rates).
export const PHASE13_BOUNDARY_CONTROLS = Object.freeze([
  Object.freeze({ id: 'P13-BND-01-LATE-TY-M', category: 'late_ty', year: 1988, month: 8, day: 8, hour: 23, gender: 1, note: 'Late-Ty 23:00 male keeping civil date' }),
  Object.freeze({ id: 'P13-BND-02-LATE-TY-F', category: 'late_ty', year: 2027, month: 2, day: 5, hour: 23, gender: -1, note: 'Giao Thua 2027 late-Ty 23:00 female' }),
  Object.freeze({ id: 'P13-BND-03-1984-DIV-A', category: '1984_divergence', year: 1984, month: 12, day: 22, hour: 12, gender: -1, note: '1984 UTC+7/UTC+8 divergence span (Dec 22)' }),
  Object.freeze({ id: 'P13-BND-04-1984-DIV-B', category: '1984_divergence', year: 1984, month: 11, day: 23, hour: 6, gender: 1, note: '1984 UTC+7/UTC+8 divergence span start (Nov 23)' }),
  Object.freeze({ id: 'P13-BND-05-E4B-1985', category: 'e4b_tet_lap_xuan', year: 1985, month: 2, day: 4, hour: 8, gender: 1, note: '1985 Tet vs Lap Xuan E-4b window' }),
  Object.freeze({ id: 'P13-BND-06-E4B-2027', category: 'e4b_tet_lap_xuan', year: 2027, month: 2, day: 4, hour: 10, gender: -1, note: '2027 Lap Xuan 28/12 Binh Ngo E-4b window' }),
  Object.freeze({ id: 'P13-BND-07-LEAP-D15', category: 'leap_day15_split', year: 1990, month: 7, day: 7, hour: 10, gender: -1, note: '1990 leap month 5 day 15 split boundary' }),
  Object.freeze({ id: 'P13-BND-08-LEAP-D16', category: 'leap_day15_split', year: 2023, month: 4, day: 6, hour: 14, gender: 1, note: '2023 leap month 2 day 16 (>15) boundary' }),
  Object.freeze({ id: 'P13-BND-09-CAL-UNC-1967', category: 'boundary_uncertain', year: 1967, month: 7, day: 7, hour: 10, gender: 1, note: '1967 BOUNDARY_UNCERTAIN month span' }),
  Object.freeze({ id: 'P13-BND-10-CAL-UNC-2117', category: 'boundary_uncertain', year: 2117, month: 2, day: 1, hour: 4, gender: 1, note: '2117 BOUNDARY_UNCERTAIN lunar-year Tet span' })
]);

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function createPrng(seedString) {
  const digest = createHash('sha256').update(seedString, 'utf8').digest();
  let state = digest.readUInt32BE(0) ^ digest.readUInt32BE(4) ^ 0x9e3779b9;
  return function nextUint32() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0);
  };
}

function inc(map, key) {
  map[key] = (map[key] ?? 0) + 1;
}

function layoutSignatureOf(cast) {
  const menhPalace = cast.chart.palaces.find((p) => p.functionId === 'menh');
  const tuviLoc = cast.chart.byStarId?.tu_vi?.[0];
  if (!menhPalace || !tuviLoc) return null;
  const menhBranch = Number(menhPalace.id) - 1;
  const tuviBranch = Number(tuviLoc.palaceId) - 1;
  return { menhBranch, tuviBranch, key: `${menhBranch}:${tuviBranch}` };
}

function rareArrangementTagsOf(cast) {
  const menh = cast.chart.palaces.find((p) => p.functionId === 'menh');
  const menhMajors = menh ? menh.stars.filter((s) => s.category === 'chinh_tinh') : [];
  const thanPalace = cast.chart.palaces.find((p) => p.id === cast.chart.thanPalaceId);
  const tuviLoc = cast.chart.byStarId?.tu_vi?.[0];
  const thaiDuongLoc = cast.chart.byStarId?.thai_duong?.[0];
  const thaiAmLoc = cast.chart.byStarId?.thai_am?.[0];
  return {
    isMenhVcd: menhMajors.length === 0,
    isMenhDualMajor: menhMajors.length === 2,
    isMenhThanCoLocated: thanPalace?.functionId === 'menh',
    isTuViAtTyOrNgo: tuviLoc ? (Number(tuviLoc.palaceId) === 1 || Number(tuviLoc.palaceId) === 7) : false,
    isNhatNguyetSamePalace: Boolean(thaiDuongLoc && thaiAmLoc && thaiDuongLoc.palaceId === thaiAmLoc.palaceId)
  };
}

function buildControlsDigest() {
  return sha256Hex(JSON.stringify({
    phase13BoundaryControls: PHASE13_BOUNDARY_CONTROLS,
    calendarUncertainControls: CALENDAR_UNCERTAIN_CONTROLS,
    invalidInputControls: INVALID_INPUT_CONTROLS,
    rareWitnesses: RARE_WITNESSES
  }));
}

function makeEmptyStrata() {
  return {
    gender: { '1': 0, '-1': 0 },
    hour: Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), 0])),
    lunarMonth: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [String(i + 1), 0])),
    leapMonth: { nonLeap: 0, leapDayLe15: 0, leapDayGt15: 0, leapTotal: 0 },
    stem: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i), 0])),
    branch: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [String(i + 1), 0])),
    cuc: Object.fromEntries(CANONICAL_CUCS.map((c) => [String(c), 0])),
    era: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, 0])),
    rareArrangements: {
      menhVcd: 0,
      menhDualMajor: 0,
      menhSingleMajor: 0,
      menhThanCoLocated: 0,
      tuViAtTyOrNgo: 0,
      nhatNguyetSamePalace: 0
    }
  };
}

function summarizeIntersections(layoutsSeen, layoutGenderSeen, jiaziSeen, jiaziCucSeen, hourGenderSeen, leapMonthsSeen) {
  const missingLayouts = [];
  const missingLayoutGender = [];
  for (let m = 0; m < 12; m += 1) {
    for (let t = 0; t < 12; t += 1) {
      const lk = `${m}:${t}`;
      if (!layoutsSeen.has(lk)) missingLayouts.push(lk);
      for (const g of CANONICAL_GENDERS) {
        const lgk = `${lk}|${g}`;
        if (!layoutGenderSeen.has(lgk)) missingLayoutGender.push(lgk);
      }
    }
  }
  const validJiazi = [];
  for (let s = 0; s < 10; s += 1) {
    for (let b = 1; b <= 12; b += 1) {
      if ((s % 2) === ((b - 1) % 2)) validJiazi.push(`${s}:${b}`);
    }
  }
  const missingValidJiazi = validJiazi.filter((k) => !jiaziSeen.has(k));
  const missingJiaziCuc = [];
  for (const jz of validJiazi) {
    for (const c of CANONICAL_CUCS) {
      const k = `${jz}:${c}`;
      if (!jiaziCucSeen.has(k)) missingJiaziCuc.push(k);
    }
  }
  return {
    coverage: {
      layoutsCovered: layoutsSeen.size,
      layoutGenderCovered: layoutGenderSeen.size,
      validJiaziCovered: jiaziSeen.size,
      jiaziCucCovered: jiaziCucSeen.size,
      hourGenderCovered: hourGenderSeen.size,
      leapMonthsDistinctCovered: [...leapMonthsSeen].sort((a, b) => a - b)
    },
    missingIntersections: {
      missingLayouts,
      missingLayoutGenderCount: missingLayoutGender.length,
      missingLayoutGenderSample: missingLayoutGender.slice(0, 20),
      missingValidJiazi,
      missingJiaziCucCount: missingJiaziCuc.length,
      missingJiaziCucSample: missingJiaziCuc.slice(0, 20)
    }
  };
}

/**
 * Partitions an entry list deterministically into `shardCount` contiguous shards.
 */
export function sliceIntoShards(entries, shardCount = DEFAULT_PHASE13_SHARDS) {
  if (!Number.isInteger(shardCount) || shardCount < 1) {
    throw new RangeError(`shardCount must be a positive integer (got ${shardCount})`);
  }
  const actualShards = Math.min(shardCount, Math.max(1, entries.length));
  const shards = [];
  const baseSize = Math.floor(entries.length / actualShards);
  const remainder = entries.length % actualShards;
  let offset = 0;
  for (let s = 0; s < actualShards; s += 1) {
    const len = baseSize + (s < remainder ? 1 : 0);
    const slice = entries.slice(offset, offset + len);
    shards.push({
      shardIndex: s,
      totalShards: actualShards,
      startIndex: offset,
      endIndex: offset + len,
      count: slice.length,
      entries: slice
    });
    offset += len;
  }
  return shards;
}

/**
 * Deterministically generates the Phase 13 large-scale synthetic COMPUTED evaluation corpus
 * (default 50,000 charts across 20 shards x 2,500; parameterized so `--size 100000` works seamlessly).
 */
export function generatePhase13Corpus50k({
  size = DEFAULT_PHASE13_CORPUS_SIZE,
  seed = PHASE13_CORPUS_SEED,
  shardCount = DEFAULT_PHASE13_SHARDS
} = {}) {
  const nextU32 = createPrng(seed);
  const seenInputs = new Set();
  const excludedControlKeys = new Set([
    ...RARE_WITNESSES.map((w) => inputKeyOf(w)),
    ...CALENDAR_UNCERTAIN_CONTROLS.map((c) => inputKeyOf(c)),
    ...PHASE13_BOUNDARY_CONTROLS.map((b) => inputKeyOf(b))
  ]);

  const entries = [];
  const allGroups = new Map();
  const counts = makeEmptyStrata();
  const layoutsSeen = new Set();
  const layoutGenderSeen = new Set();
  const jiaziSeen = new Set();
  const jiaziCucSeen = new Set();
  const hourGenderSeen = new Set();
  const leapMonthsSeen = new Set();

  let sampledCandidates = 0;
  let skippedDuplicateInputs = 0;
  let skippedUncertainDates = 0;
  let skippedInvalidCasts = 0;

  const convCache = new Map();

  while (entries.length < size) {
    sampledCandidates += 1;
    const dayOffset = nextU32() % TOTAL_SUPPORTED_DAYS;
    const hour = CANONICAL_HOURS[nextU32() % CANONICAL_HOURS.length];
    const gender = CANONICAL_GENDERS[nextU32() % CANONICAL_GENDERS.length];

    let conv = convCache.get(dayOffset);
    let dateObj;
    if (!conv) {
      dateObj = dateFromDayOffset(dayOffset);
      conv = { dateObj, result: convertB3(dateObj) };
      convCache.set(dayOffset, conv);
    } else {
      dateObj = conv.dateObj;
    }

    if (!conv.result.ok || conv.result.calendar.certainty !== 'COMPUTED') {
      skippedUncertainDates += 1;
      continue;
    }

    const input = {
      year: dateObj.year,
      month: dateObj.month,
      day: dateObj.day,
      hour,
      gender
    };
    const ik = inputKeyOf(input);
    if (seenInputs.has(ik) || excludedControlKeys.has(ik)) {
      skippedDuplicateInputs += 1;
      continue;
    }

    const cast = normalizedChartCastOf({ name: '', ...input });
    if (!cast?.chart?.ok) {
      skippedInvalidCasts += 1;
      continue;
    }
    const sig = layoutSignatureOf(cast);
    if (!sig) {
      skippedInvalidCasts += 1;
      continue;
    }

    seenInputs.add(ik);
    const groupKey = natalFactGroupKeyOf(cast);
    const era = eraIdForYear(input.year);
    const stem = cast.chart.lunar.canIndex;
    const branch = cast.chart.lunar.chiIndex;
    const lunarMonth = cast.chart.lunar.lunarMonth;
    const lunarDay = cast.chart.lunar.lunarDay;
    const isLeapMonth = Boolean(cast.chart.lunar.isLeapMonth);
    const cuc = cast.chart.cuc.number;
    const rare = rareArrangementTagsOf(cast);

    const index = entries.length;
    const id = `P13C-${String(index + 1).padStart(6, '0')}`;
    entries.push({
      id,
      index,
      input,
      inputKey: ik,
      groupKey,
      era,
      stem,
      branch,
      lunarMonth,
      lunarDay,
      isLeapMonth,
      cuc,
      layoutKey: sig.key,
      isMenhVcd: rare.isMenhVcd
    });

    allGroups.set(groupKey, (allGroups.get(groupKey) ?? 0) + 1);
    inc(counts.gender, String(gender));
    inc(counts.hour, String(hour));
    inc(counts.lunarMonth, String(lunarMonth));
    if (isLeapMonth) {
      counts.leapMonth.leapTotal += 1;
      if (lunarDay <= 15) counts.leapMonth.leapDayLe15 += 1;
      else counts.leapMonth.leapDayGt15 += 1;
      leapMonthsSeen.add(lunarMonth);
    } else {
      counts.leapMonth.nonLeap += 1;
    }
    inc(counts.stem, String(stem));
    inc(counts.branch, String(branch));
    inc(counts.cuc, String(cuc));
    inc(counts.era, era);

    if (rare.isMenhVcd) counts.rareArrangements.menhVcd += 1;
    else if (rare.isMenhDualMajor) counts.rareArrangements.menhDualMajor += 1;
    else counts.rareArrangements.menhSingleMajor += 1;
    if (rare.isMenhThanCoLocated) counts.rareArrangements.menhThanCoLocated += 1;
    if (rare.isTuViAtTyOrNgo) counts.rareArrangements.tuViAtTyOrNgo += 1;
    if (rare.isNhatNguyetSamePalace) counts.rareArrangements.nhatNguyetSamePalace += 1;

    layoutsSeen.add(sig.key);
    layoutGenderSeen.add(`${sig.key}|${gender}`);
    jiaziSeen.add(`${stem}:${branch}`);
    jiaziCucSeen.add(`${stem}:${branch}:${cuc}`);
    hourGenderSeen.add(`${hour}|${gender}`);
  }

  const { coverage: interCov, missingIntersections } = summarizeIntersections(
    layoutsSeen, layoutGenderSeen, jiaziSeen, jiaziCucSeen, hourGenderSeen, leapMonthsSeen
  );

  const corpusRowsDigest = sha256Hex(entries.map((e) => `${e.id}|${e.inputKey}|${e.groupKey}`).join('\n'));
  const controlsDigest = buildControlsDigest();
  const manifestSha256 = sha256Hex(JSON.stringify({
    schema: PHASE13_CORPUS_SCHEMA,
    seed,
    size,
    shardCount,
    corpusRowsDigest,
    controlsDigest
  }));

  const boundaryControlSummary = PHASE13_BOUNDARY_CONTROLS.map((c) => {
    const conv = convertB3({ year: c.year, month: c.month, day: c.day });
    const e4b = classifyTetVsLapXuanWindow({ year: c.year, month: c.month, day: c.day }, conv?.lunar?.lunarYear);
    return {
      id: c.id,
      category: c.category,
      certainty: conv?.calendar?.certainty ?? null,
      isLeapMonth: Boolean(conv?.lunar?.isLeapMonth),
      lunarDay: conv?.lunar?.lunarDay ?? null,
      e4bStatus: e4b?.windowStatus ?? null
    };
  });

  const manifest = {
    schema: PHASE13_CORPUS_SCHEMA,
    generator: 'scripts/evaluation/phase13Corpus50k.mjs',
    seed,
    seedSha256: sha256Hex(seed),
    size,
    shardCount,
    chartsPerShardNominal: Math.ceil(size / shardCount),
    personalBirthRecords: 0,
    supportedDateRange: { min: '1960-01-01', max: '2199-12-31', totalDays: TOTAL_SUPPORTED_DAYS },
    samplingDiagnostics: {
      sampledCandidates,
      skippedDuplicateInputs,
      skippedUncertainDates,
      skippedInvalidCasts
    },
    groupIntegrity: {
      uniqueNatalFactGroups: allGroups.size,
      multiChartGroups: [...allGroups.values()].filter((n) => n > 1).length
    },
    coverage: {
      gendersCovered: Object.values(counts.gender).filter((v) => v > 0).length,
      hoursCovered: Object.values(counts.hour).filter((v) => v > 0).length,
      lunarMonthsCovered: Object.values(counts.lunarMonth).filter((v) => v > 0).length,
      stemsCovered: Object.values(counts.stem).filter((v) => v > 0).length,
      branchesCovered: Object.values(counts.branch).filter((v) => v > 0).length,
      cucsCovered: Object.values(counts.cuc).filter((v) => v > 0).length,
      erasCovered: Object.values(counts.era).filter((v) => v > 0).length,
      leapDayLe15Covered: counts.leapMonth.leapDayLe15 > 0,
      leapDayGt15Covered: counts.leapMonth.leapDayGt15 > 0,
      ...interCov
    },
    missingIntersections,
    strata: counts,
    separateBoundaryControls: {
      count: PHASE13_BOUNDARY_CONTROLS.length,
      calendarUncertainControlCount: CALENDAR_UNCERTAIN_CONTROLS.length,
      invalidInputControlCount: INVALID_INPUT_CONTROLS.length,
      rareWitnessCount: RARE_WITNESSES.length,
      controlsDigest,
      boundaryControlsVerification: boundaryControlSummary
    },
    digests: {
      corpusRowsDigest,
      controlsDigest,
      manifestSha256
    }
  };

  return { entries, manifest };
}

/**
 * Collects all 5 exclusion universes for the sealed Phase 13 3,000-chart holdout:
 *   1. Phase 8 (10,000 dev corpus),
 *   2. Phase 9 (2,400 sealed holdout),
 *   3. Phase 10 (2,400 sealed holdout),
 *   4. Curated/golden witnesses + boundary controls + Tết 2027 (624 + 96 = 720 inputs),
 *   5. New Phase 13 50,000-chart dev corpus.
 */
export function collectPhase13ExcludedSets({ phase13DevEntries = null, phase13DevManifest = null } = {}) {
  const p10Ex = collectPhase10ExcludedSets();
  const p10Gen = generatePhase9Holdout({
    size: DEFAULT_PHASE10_HOLDOUT_SIZE,
    seed: PHASE10_HOLDOUT_SEED,
    excluded: p10Ex.excludedForGenerator
  });
  const phase10GroupKeys = new Set(p10Gen.entries.map((e) => e.groupKey));
  const phase10InputKeys = new Set(p10Gen.entries.map((e) => e.inputKey));

  let devEntries = phase13DevEntries;
  let devManifest = phase13DevManifest;
  if (!devEntries || !devManifest) {
    const gen = generatePhase13Corpus50k();
    devEntries = gen.entries;
    devManifest = gen.manifest;
  }
  const phase13DevGroupKeys = new Set(devEntries.map((e) => e.groupKey));
  const phase13DevInputKeys = new Set(devEntries.map((e) => e.inputKey));

  // Add Phase 13 boundary controls into curated exclusion set too
  const extraBoundaryInputKeys = new Set();
  const extraBoundaryGroupKeys = new Set();
  for (const b of PHASE13_BOUNDARY_CONTROLS) {
    const input = { year: b.year, month: b.month, day: b.day, hour: b.hour, gender: b.gender };
    extraBoundaryInputKeys.add(inputKeyOf(input));
    const conv = convertB3({ year: input.year, month: input.month, day: input.day });
    if (!conv.ok) continue;
    const cast = normalizedChartCastOf({ name: '', ...input });
    if (cast?.chart?.ok) extraBoundaryGroupKeys.add(natalFactGroupKeyOf(cast));
  }

  const curatedGroupKeys = new Set([...p10Ex.baseRef.curatedGroupKeys, ...extraBoundaryGroupKeys]);
  const curatedInputKeys = new Set([...p10Ex.baseRef.curatedInputKeys, ...extraBoundaryInputKeys]);

  return {
    phase8GroupKeys: p10Ex.baseRef.phase8GroupKeys,
    phase8InputKeys: p10Ex.baseRef.phase8InputKeys,
    phase8ManifestSha256: p10Ex.baseRef.phase8ManifestSha256,
    phase9GroupKeys: p10Ex.phase9GroupKeys,
    phase9InputKeys: p10Ex.phase9InputKeys,
    phase10GroupKeys,
    phase10InputKeys,
    curatedGroupKeys,
    curatedInputKeys,
    tetGroupKeys: p10Ex.tetGroupKeys,
    tetInputKeys: p10Ex.tetInputKeys,
    phase13DevGroupKeys,
    phase13DevInputKeys,
    phase13DevManifestSha256: devManifest.digests.manifestSha256,
    phase13DevSize: devEntries.length
  };
}

/**
 * Generates the fresh sealed Phase 13 3,000-chart holdout with strict 5-way zero overlap
 * by BOTH `inputKey` AND `natalFactGroupKeyOf`.
 * IMPORTANT: Callers must NEVER serialize `entries` into any committed JSON file!
 */
export function generatePhase13SealedHoldout({
  size = DEFAULT_PHASE13_HOLDOUT_SIZE,
  seed = PHASE13_HOLDOUT_SEED,
  excluded = null
} = {}) {
  const ex = excluded ?? collectPhase13ExcludedSets();
  const nextU32 = createPrng(seed);

  const seenInputs = new Set();
  const entries = [];
  const holdoutGroups = new Map();
  const counts = makeEmptyStrata();
  const layoutsSeen = new Set();
  const layoutGenderSeen = new Set();
  const jiaziSeen = new Set();
  const jiaziCucSeen = new Set();
  const hourGenderSeen = new Set();
  const leapMonthsSeen = new Set();

  let sampledCandidates = 0;
  let skippedUncertainDates = 0;
  let skippedDuplicateHoldoutInputs = 0;
  let skippedExcludedInputOverlap = 0;
  let skippedExcludedGroupOverlap = 0;
  let skippedInvalidCasts = 0;

  const convCache = new Map();

  while (entries.length < size) {
    sampledCandidates += 1;
    const dayOffset = nextU32() % TOTAL_SUPPORTED_DAYS;
    const hour = CANONICAL_HOURS[nextU32() % CANONICAL_HOURS.length];
    const gender = CANONICAL_GENDERS[nextU32() % CANONICAL_GENDERS.length];

    let conv = convCache.get(dayOffset);
    let dateObj;
    if (!conv) {
      dateObj = dateFromDayOffset(dayOffset);
      conv = { dateObj, result: convertB3(dateObj) };
      convCache.set(dayOffset, conv);
    } else {
      dateObj = conv.dateObj;
    }

    if (!conv.result.ok || conv.result.calendar.certainty !== 'COMPUTED') {
      skippedUncertainDates += 1;
      continue;
    }

    const input = {
      year: dateObj.year,
      month: dateObj.month,
      day: dateObj.day,
      hour,
      gender
    };
    const ik = inputKeyOf(input);
    if (seenInputs.has(ik)) {
      skippedDuplicateHoldoutInputs += 1;
      continue;
    }
    if (
      ex.phase8InputKeys.has(ik)
      || ex.phase9InputKeys.has(ik)
      || ex.phase10InputKeys.has(ik)
      || ex.curatedInputKeys.has(ik)
      || ex.tetInputKeys.has(ik)
      || ex.phase13DevInputKeys.has(ik)
    ) {
      skippedExcludedInputOverlap += 1;
      continue;
    }

    const cast = normalizedChartCastOf({ name: '', ...input });
    if (!cast?.chart?.ok) {
      skippedInvalidCasts += 1;
      continue;
    }
    const sig = layoutSignatureOf(cast);
    if (!sig) {
      skippedInvalidCasts += 1;
      continue;
    }

    const groupKey = natalFactGroupKeyOf(cast);
    if (
      ex.phase8GroupKeys.has(groupKey)
      || ex.phase9GroupKeys.has(groupKey)
      || ex.phase10GroupKeys.has(groupKey)
      || ex.curatedGroupKeys.has(groupKey)
      || ex.tetGroupKeys.has(groupKey)
      || ex.phase13DevGroupKeys.has(groupKey)
    ) {
      skippedExcludedGroupOverlap += 1;
      continue;
    }

    seenInputs.add(ik);
    const era = eraIdForYear(input.year);
    const stem = cast.chart.lunar.canIndex;
    const branch = cast.chart.lunar.chiIndex;
    const lunarMonth = cast.chart.lunar.lunarMonth;
    const lunarDay = cast.chart.lunar.lunarDay;
    const isLeapMonth = Boolean(cast.chart.lunar.isLeapMonth);
    const cuc = cast.chart.cuc.number;
    const rare = rareArrangementTagsOf(cast);

    const index = entries.length;
    const id = `P13H-${String(index + 1).padStart(5, '0')}`;
    entries.push({
      id,
      index,
      input,
      inputKey: ik,
      groupKey,
      era,
      stem,
      branch,
      lunarMonth,
      lunarDay,
      isLeapMonth,
      cuc,
      layoutKey: sig.key,
      isMenhVcd: rare.isMenhVcd
    });

    holdoutGroups.set(groupKey, (holdoutGroups.get(groupKey) ?? 0) + 1);
    inc(counts.gender, String(gender));
    inc(counts.hour, String(hour));
    inc(counts.lunarMonth, String(lunarMonth));
    if (isLeapMonth) {
      counts.leapMonth.leapTotal += 1;
      if (lunarDay <= 15) counts.leapMonth.leapDayLe15 += 1;
      else counts.leapMonth.leapDayGt15 += 1;
      leapMonthsSeen.add(lunarMonth);
    } else {
      counts.leapMonth.nonLeap += 1;
    }
    inc(counts.stem, String(stem));
    inc(counts.branch, String(branch));
    inc(counts.cuc, String(cuc));
    inc(counts.era, era);

    if (rare.isMenhVcd) counts.rareArrangements.menhVcd += 1;
    else if (rare.isMenhDualMajor) counts.rareArrangements.menhDualMajor += 1;
    else counts.rareArrangements.menhSingleMajor += 1;
    if (rare.isMenhThanCoLocated) counts.rareArrangements.menhThanCoLocated += 1;
    if (rare.isTuViAtTyOrNgo) counts.rareArrangements.tuViAtTyOrNgo += 1;
    if (rare.isNhatNguyetSamePalace) counts.rareArrangements.nhatNguyetSamePalace += 1;

    layoutsSeen.add(sig.key);
    layoutGenderSeen.add(`${sig.key}|${gender}`);
    jiaziSeen.add(`${stem}:${branch}`);
    jiaziCucSeen.add(`${stem}:${branch}:${cuc}`);
    hourGenderSeen.add(`${hour}|${gender}`);
  }

  // Independent post-generation 5-way (6-bucket) zero-overlap audit on BOTH inputKey and groupKey
  const overlap = {
    phase8ByInputKey: 0,
    phase8ByGroupKey: 0,
    phase9ByInputKey: 0,
    phase9ByGroupKey: 0,
    phase10ByInputKey: 0,
    phase10ByGroupKey: 0,
    curatedByInputKey: 0,
    curatedByGroupKey: 0,
    tet2027ByInputKey: 0,
    tet2027ByGroupKey: 0,
    phase13Dev50kByInputKey: 0,
    phase13Dev50kByGroupKey: 0
  };
  for (const e of entries) {
    if (ex.phase8InputKeys.has(e.inputKey)) overlap.phase8ByInputKey += 1;
    if (ex.phase8GroupKeys.has(e.groupKey)) overlap.phase8ByGroupKey += 1;
    if (ex.phase9InputKeys.has(e.inputKey)) overlap.phase9ByInputKey += 1;
    if (ex.phase9GroupKeys.has(e.groupKey)) overlap.phase9ByGroupKey += 1;
    if (ex.phase10InputKeys.has(e.inputKey)) overlap.phase10ByInputKey += 1;
    if (ex.phase10GroupKeys.has(e.groupKey)) overlap.phase10ByGroupKey += 1;
    if (ex.curatedInputKeys.has(e.inputKey)) overlap.curatedByInputKey += 1;
    if (ex.curatedGroupKeys.has(e.groupKey)) overlap.curatedByGroupKey += 1;
    if (ex.tetInputKeys.has(e.inputKey)) overlap.tet2027ByInputKey += 1;
    if (ex.tetGroupKeys.has(e.groupKey)) overlap.tet2027ByGroupKey += 1;
    if (ex.phase13DevInputKeys.has(e.inputKey)) overlap.phase13Dev50kByInputKey += 1;
    if (ex.phase13DevGroupKeys.has(e.groupKey)) overlap.phase13Dev50kByGroupKey += 1;
  }

  const strictFiveWayZeroOverlapVerified = Object.values(overlap).every((v) => v === 0);
  if (!strictFiveWayZeroOverlapVerified) {
    throw new Error(`Phase 13 sealed holdout overlap detected: ${JSON.stringify(overlap)}`);
  }

  const { coverage: interCov, missingIntersections } = summarizeIntersections(
    layoutsSeen, layoutGenderSeen, jiaziSeen, jiaziCucSeen, hourGenderSeen, leapMonthsSeen
  );

  // Hash individual rows ONLY; NEVER emit raw holdout rows in manifest!
  const holdoutRowsDigest = sha256Hex(entries.map((e) => `${e.id}|${e.inputKey}|${e.groupKey}`).join('\n'));
  const controlsDigest = buildControlsDigest();
  const manifestSha256 = sha256Hex(JSON.stringify({
    schema: PHASE13_HOLDOUT_SCHEMA,
    seed,
    size,
    holdoutRowsDigest,
    controlsDigest,
    phase8ManifestSha256: ex.phase8ManifestSha256,
    phase13DevManifestSha256: ex.phase13DevManifestSha256
  }));

  const manifest = {
    schema: PHASE13_HOLDOUT_SCHEMA,
    sealedForPhase13Final: true,
    individualChartsExposed: false,
    evaluatorUsePolicy: 'SEALED_FOR_PHASE_13_FINAL_ONLY — DO NOT INSPECT INDIVIDUAL HOLDOUT ROWS DURING PHASE 13 DEVELOPMENT OR TUNING',
    generator: 'scripts/evaluation/phase13Corpus50k.mjs',
    seed,
    seedSha256: sha256Hex(seed),
    size,
    personalBirthRecords: 0,
    samplingDiagnostics: {
      sampledCandidates,
      skippedUncertainDates,
      skippedDuplicateHoldoutInputs,
      skippedExcludedInputOverlap,
      skippedExcludedGroupOverlap,
      skippedInvalidCasts
    },
    zeroOverlapProof: {
      excludedUniverseCounts: {
        phase8Dev10kGroups: ex.phase8GroupKeys.size,
        phase9Holdout2400Groups: ex.phase9GroupKeys.size,
        phase10Holdout2400Groups: ex.phase10GroupKeys.size,
        curatedAndBoundaryGroups: ex.curatedGroupKeys.size,
        tet2027Groups: ex.tetGroupKeys.size,
        phase13Dev50kGroups: ex.phase13DevGroupKeys.size
      },
      holdoutUniqueNatalGroups: holdoutGroups.size,
      holdoutMultiChartGroups: [...holdoutGroups.values()].filter((n) => n > 1).length,
      overlapBySource: overlap,
      strictFiveWayZeroOverlapVerified
    },
    coverage: {
      gendersCovered: Object.values(counts.gender).filter((v) => v > 0).length,
      hoursCovered: Object.values(counts.hour).filter((v) => v > 0).length,
      lunarMonthsCovered: Object.values(counts.lunarMonth).filter((v) => v > 0).length,
      stemsCovered: Object.values(counts.stem).filter((v) => v > 0).length,
      branchesCovered: Object.values(counts.branch).filter((v) => v > 0).length,
      cucsCovered: Object.values(counts.cuc).filter((v) => v > 0).length,
      erasCovered: Object.values(counts.era).filter((v) => v > 0).length,
      leapDayLe15Covered: counts.leapMonth.leapDayLe15 > 0,
      leapDayGt15Covered: counts.leapMonth.leapDayGt15 > 0,
      ...interCov
    },
    missingIntersections,
    strata: counts,
    digests: {
      holdoutRowsDigest,
      controlsDigest,
      manifestSha256
    }
  };

  return { entries, manifest };
}
