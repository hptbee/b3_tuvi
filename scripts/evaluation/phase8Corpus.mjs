#!/usr/bin/env node
// Phase 8A deterministic synthetic birth corpus & grouped 80/20 split generator (P8A-02, P8A-03).
// Pure read-only evaluation tooling: zero personal birth records, zero runtime/authority mutations.
import { createHash } from 'node:crypto';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { hourBranchIndex } from '../../backend/src/engine/hourBranch.js';

export const PHASE8_CORPUS_SCHEMA = 'b3.phase8-corpus-manifest/1';
export const CORPUS_SEED = 'b3-phase8-corpus-v1-20261228';
export const SPLIT_SEED = 'b3-phase8-split-v1-20261228';
export const DEFAULT_CORPUS_SIZE = 10000;

export const PRIORITY_PALACES = Object.freeze(['menh', 'tai_bach', 'quan_loc', 'phu_the']);
export const CANONICAL_HOURS = Object.freeze([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]);
export const CANONICAL_GENDERS = Object.freeze([1, -1]);
export const CANONICAL_CUCS = Object.freeze([2, 3, 4, 5, 6]);

export const ERA_BUCKETS = Object.freeze([
  Object.freeze({ id: '1960-1989', min: 1960, max: 1989 }),
  Object.freeze({ id: '1990-2029', min: 1990, max: 2029 }),
  Object.freeze({ id: '2030-2099', min: 2030, max: 2099 }),
  Object.freeze({ id: '2100-2199', min: 2100, max: 2199 })
]);

// Separate non-headline controls: real BOUNDARY_UNCERTAIN civil dates from the 37 V4 spans.
export const CALENDAR_UNCERTAIN_CONTROLS = Object.freeze([
  Object.freeze({ id: 'CAL-UNC-01', year: 1967, month: 7, day: 7, hour: 10, gender: 1, note: '1967 span start' }),
  Object.freeze({ id: 'CAL-UNC-02', year: 1967, month: 8, day: 5, hour: 14, gender: -1, note: '1967 span end' }),
  Object.freeze({ id: 'CAL-UNC-03', year: 2031, month: 4, day: 21, hour: 6, gender: 1, note: '2031-04-21 uncertain span start' }),
  Object.freeze({ id: 'CAL-UNC-04', year: 2054, month: 5, day: 7, hour: 8, gender: 1, note: '2054 converter-diff span start' }),
  Object.freeze({ id: 'CAL-UNC-05', year: 2054, month: 6, day: 5, hour: 20, gender: -1, note: '2054 converter-diff span end' }),
  Object.freeze({ id: 'CAL-UNC-06', year: 2070, month: 12, day: 2, hour: 12, gender: -1, note: '2070-12-02 uncertain span start' }),
  Object.freeze({ id: 'CAL-UNC-07', year: 2117, month: 2, day: 1, hour: 4, gender: 1, note: 'Tet 2117 lunar-year uncertain' }),
  Object.freeze({ id: 'CAL-UNC-08', year: 2175, month: 1, day: 22, hour: 16, gender: -1, note: 'Tet 2175 lunar-year uncertain' }),
  Object.freeze({ id: 'CAL-UNC-09', year: 2179, month: 2, day: 6, hour: 2, gender: 1, note: 'Tet 2179 lunar-year uncertain' }),
  Object.freeze({ id: 'CAL-UNC-10', year: 2199, month: 1, day: 26, hour: 18, gender: -1, note: 'Tet 2199 lunar-year uncertain' })
]);

// Separate non-headline controls: invalid / out-of-range inputs that must fail validation cleanly.
export const INVALID_INPUT_CONTROLS = Object.freeze([
  Object.freeze({ id: 'INV-01', input: Object.freeze({ year: 1959, month: 12, day: 31, hour: 10, gender: 1 }), expectedCode: 'DATE_OUT_OF_SUPPORTED_RANGE' }),
  Object.freeze({ id: 'INV-02', input: Object.freeze({ year: 2200, month: 1, day: 1, hour: 10, gender: -1 }), expectedCode: 'DATE_OUT_OF_SUPPORTED_RANGE' }),
  Object.freeze({ id: 'INV-03', input: Object.freeze({ year: 1990, month: 2, day: 31, hour: 10, gender: 1 }), expectedCode: null }),
  Object.freeze({ id: 'INV-04', input: Object.freeze({ year: 1990, month: 5, day: 15, hour: 24, gender: 1 }), expectedCode: null }),
  Object.freeze({ id: 'INV-05', input: Object.freeze({ year: 1990, month: 5, day: 15, hour: -1, gender: 1 }), expectedCode: null }),
  Object.freeze({ id: 'INV-06', input: Object.freeze({ year: 1990, month: 5, day: 15, hour: 10, gender: 0 }), expectedCode: null }),
  Object.freeze({ id: 'INV-07', input: Object.freeze({ year: 1990, month: 5, day: 15, hour: 10, gender: 2 }), expectedCode: null }),
  Object.freeze({ id: 'INV-08', input: Object.freeze({ year: 1990, month: 5, day: 15.5, hour: 10, gender: 1 }), expectedCode: null })
]);

// Targeted rare witnesses kept strictly outside headline corpus rates.
export const RARE_WITNESSES = Object.freeze([
  Object.freeze({ id: 'RARE-01-LATE-TY', year: 1988, month: 8, day: 8, hour: 23, gender: 1, note: 'Late Ty hour 23 keeping civil date' }),
  Object.freeze({ id: 'RARE-02-LEAP-DAY15', year: 1990, month: 7, day: 7, hour: 10, gender: -1, note: 'Leap month day 15 split boundary' }),
  Object.freeze({ id: 'RARE-03-LEAP-DAY10', year: 1990, month: 7, day: 2, hour: 10, gender: 1, note: 'Leap month day 10 <= 15' }),
  Object.freeze({ id: 'RARE-04-TET-LAPXUAN', year: 1985, month: 2, day: 4, hour: 8, gender: 1, note: 'Tet vs Lap Xuan E-4b window' }),
  Object.freeze({ id: 'RARE-05-1984-DIV', year: 1984, month: 12, day: 22, hour: 12, gender: -1, note: '1984 UTC+7/UTC+8 divergence span' }),
  Object.freeze({ id: 'RARE-06-PRE1968', year: 1965, month: 2, day: 1, hour: 6, gender: 1, note: 'Pre-1968 Calendar V4 Tet shift' }),
  Object.freeze({ id: 'RARE-07-VCD-MENH', year: 1988, month: 1, day: 2, hour: 6, gender: -1, note: 'Menh Vo Chinh Dieu chart' }),
  Object.freeze({ id: 'RARE-08-DUAL-MENH', year: 1990, month: 2, day: 14, hour: 6, gender: -1, note: 'Dual-major Menh chart' })
]);

const EPOCH_START_UTC_MS = Date.UTC(1960, 0, 1);
const EPOCH_END_UTC_MS = Date.UTC(2199, 11, 31);
const MS_PER_DAY = 86400000;
export const TOTAL_SUPPORTED_DAYS = Math.floor((EPOCH_END_UTC_MS - EPOCH_START_UTC_MS) / MS_PER_DAY) + 1;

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

export function dateFromDayOffset(offset) {
  const d = new Date(EPOCH_START_UTC_MS + offset * MS_PER_DAY);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate()
  };
}

export function eraIdForYear(year) {
  for (const b of ERA_BUCKETS) {
    if (year >= b.min && year <= b.max) return b.id;
  }
  return 'out_of_range';
}

export function inputKeyOf(input) {
  return `${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')}T${String(input.hour).padStart(2, '0')}:G${input.gender}`;
}

/**
 * Computes a deterministic group key from normalized natal facts so charts with identical
 * normalized natal facts are always placed in the same dev/holdout partition.
 */
export function natalFactGroupKeyOf(cast) {
  const chart = cast.chart;
  const hourBranch = hourBranchIndex(chart.input.hour);
  const palaces = chart.palaces.map((p) => {
    const stars = [...p.stars]
      .map((s) => `${s.starId}:${s.brightness ?? ''}:${s.association?.sourceStarId ?? ''}`)
      .sort();
    return `${p.id}|${p.functionId}|${p.isTuan ? 1 : 0}${p.isTriet ? 1 : 0}|${stars.join(',')}`;
  });
  const canonical = JSON.stringify({
    gender: chart.input.gender,
    can: chart.lunar.canIndex,
    chi: chart.lunar.chiIndex,
    anSaoMonth: chart.anSaoMonth,
    lunarDay: chart.lunar.lunarDay,
    hourBranch,
    menh: chart.menhPalaceId,
    than: chart.thanPalaceId,
    cuc: chart.cuc?.number ?? null,
    palaces
  });
  return sha256Hex(canonical);
}

/**
 * Assigns a natalFactGroupKey to 'dev' (~80%) or 'holdout' (~20%) deterministically.
 */
export function assignGroupedSplit(groupKey, splitSeed = SPLIT_SEED) {
  const hex = sha256Hex(`${splitSeed}:${groupKey}`);
  const bucket = parseInt(hex.slice(0, 8), 16) % 100;
  return bucket < 80 ? 'dev' : 'holdout';
}

function layoutSignatureOf(cast) {
  const menhPalace = cast.chart.palaces.find((p) => p.functionId === 'menh');
  const tuviLoc = cast.chart.byStarId?.tu_vi?.[0];
  if (!menhPalace || !tuviLoc) return null;
  const menhBranch = Number(menhPalace.id) - 1;
  const tuviBranch = Number(tuviLoc.palaceId) - 1;
  return {
    menhBranch,
    tuviBranch,
    key: `${menhBranch}:${tuviBranch}`
  };
}

function inc(map, key) {
  map[key] = (map[key] ?? 0) + 1;
}

/**
 * Deterministically generates `size` unique synthetic COMPUTED birth inputs with
 * grouped 80/20 dev/holdout split and complete stratum + intersection diagnostics.
 */
export function generatePhase8Corpus({
  size = DEFAULT_CORPUS_SIZE,
  seed = CORPUS_SEED,
  splitSeed = SPLIT_SEED,
  retainCasts = false
} = {}) {
  const nextU32 = createPrng(seed);
  const seenInputs = new Set();
  const rareWitnessKeySet = new Set(RARE_WITNESSES.map((w) => inputKeyOf(w)));
  const entries = [];
  const devGroups = new Set();
  const holdoutGroups = new Set();
  const allGroups = new Map();

  let sampledCandidates = 0;
  let skippedDuplicateInputs = 0;
  let skippedUncertainDates = 0;
  let skippedInvalidCasts = 0;

  // Stratification counters
  const counts = {
    split: { dev: 0, holdout: 0 },
    gender: { '1': 0, '-1': 0 },
    hour: Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), 0])),
    stem: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i), 0])),
    branch: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [String(i + 1), 0])),
    cuc: Object.fromEntries(CANONICAL_CUCS.map((c) => [String(c), 0])),
    era: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, 0]))
  };
  const splitStrata = {
    dev: { gender: { '1': 0, '-1': 0 }, era: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, 0])), layouts: new Set() },
    holdout: { gender: { '1': 0, '-1': 0 }, era: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, 0])), layouts: new Set() }
  };

  const layoutsSeen = new Set();
  const layoutGenderSeen = new Set();
  const jiaziSeen = new Set();
  const jiaziCucSeen = new Set();
  const hourGenderSeen = new Set();

  // Cache calendar conversion by dayOffset since multiple draws may hit different hours of same day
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
    if (seenInputs.has(ik) || rareWitnessKeySet.has(ik)) {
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
    const split = assignGroupedSplit(groupKey, splitSeed);
    const era = eraIdForYear(input.year);
    const stem = cast.chart.lunar.canIndex;
    const branch = cast.chart.lunar.chiIndex;
    const cuc = cast.chart.cuc.number;

    const index = entries.length;
    const id = `P8C-${String(index + 1).padStart(5, '0')}`;

    const entry = {
      id,
      index,
      input,
      inputKey: ik,
      groupKey,
      split,
      era,
      stem,
      branch,
      cuc,
      layoutKey: sig.key,
      menhBranch: sig.menhBranch,
      tuviBranch: sig.tuviBranch,
      isMenhVcd: !cast.chart.palaces.find((p) => p.functionId === 'menh')?.stars.some((s) => s.category === 'chinh_tinh'),
      ...(retainCasts ? { cast } : {})
    };
    entries.push(entry);

    if (split === 'dev') devGroups.add(groupKey);
    else holdoutGroups.add(groupKey);
    allGroups.set(groupKey, (allGroups.get(groupKey) ?? 0) + 1);

    inc(counts.split, split);
    inc(counts.gender, String(gender));
    inc(counts.hour, String(hour));
    inc(counts.stem, String(stem));
    inc(counts.branch, String(branch));
    inc(counts.cuc, String(cuc));
    inc(counts.era, era);

    inc(splitStrata[split].gender, String(gender));
    inc(splitStrata[split].era, era);
    splitStrata[split].layouts.add(sig.key);

    layoutsSeen.add(sig.key);
    layoutGenderSeen.add(`${sig.key}|${gender}`);
    jiaziSeen.add(`${stem}:${branch}`);
    jiaziCucSeen.add(`${stem}:${branch}:${cuc}`);
    hourGenderSeen.add(`${hour}|${gender}`);
  }

  // Verify zero group overlap between dev and holdout
  let overlappingGroupCount = 0;
  for (const g of devGroups) {
    if (holdoutGroups.has(g)) overlappingGroupCount += 1;
  }

  // Compute missing intersections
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
  const impossibleStemBranchPairs = 60; // opposite parity in sexagenary cycle
  for (let s = 0; s < 10; s += 1) {
    for (let b = 1; b <= 12; b += 1) {
      if ((s % 2) === ((b - 1) % 2)) {
        validJiazi.push(`${s}:${b}`);
      }
    }
  }
  const missingJiazi = validJiazi.filter((k) => !jiaziSeen.has(k));
  const missingJiaziCuc = [];
  for (const jz of validJiazi) {
    for (const c of CANONICAL_CUCS) {
      const k = `${jz}:${c}`;
      if (!jiaziCucSeen.has(k)) missingJiaziCuc.push(k);
    }
  }

  const multiChartGroups = [...allGroups.values()].filter((n) => n > 1).length;

  // Deterministic manifest hash over all ordered corpus rows + controls
  const manifestLines = entries.map((e) => `${e.id}|${e.inputKey}|${e.split}|${e.groupKey}`);
  const controlsDigest = sha256Hex(JSON.stringify({
    calendarUncertainControls: CALENDAR_UNCERTAIN_CONTROLS,
    invalidInputControls: INVALID_INPUT_CONTROLS,
    rareWitnesses: RARE_WITNESSES
  }));
  const corpusRowsDigest = sha256Hex(manifestLines.join('\n'));
  const manifestSha256 = sha256Hex(JSON.stringify({
    schema: PHASE8_CORPUS_SCHEMA,
    seed,
    splitSeed,
    size,
    corpusRowsDigest,
    controlsDigest
  }));

  const manifest = {
    schema: PHASE8_CORPUS_SCHEMA,
    generator: 'scripts/evaluation/phase8Corpus.mjs',
    seed,
    splitSeed,
    size,
    supportedDateRange: { min: '1960-01-01', max: '2199-12-31', totalDays: TOTAL_SUPPORTED_DAYS },
    samplingDiagnostics: {
      sampledCandidates,
      skippedDuplicateInputs,
      skippedUncertainDates,
      skippedInvalidCasts
    },
    splitIntegrity: {
      devCharts: counts.split.dev,
      holdoutCharts: counts.split.holdout,
      devPct: Number(((counts.split.dev / size) * 100).toFixed(2)),
      holdoutPct: Number(((counts.split.holdout / size) * 100).toFixed(2)),
      uniqueNatalFactGroups: allGroups.size,
      devGroups: devGroups.size,
      holdoutGroups: holdoutGroups.size,
      multiChartGroups,
      overlappingGroupCount,
      personalBirthRecords: 0
    },
    coverage: {
      gendersCovered: Object.values(counts.gender).filter((v) => v > 0).length,
      hoursCovered: Object.values(counts.hour).filter((v) => v > 0).length,
      stemsCovered: Object.values(counts.stem).filter((v) => v > 0).length,
      branchesCovered: Object.values(counts.branch).filter((v) => v > 0).length,
      cucsCovered: Object.values(counts.cuc).filter((v) => v > 0).length,
      layoutsCovered: layoutsSeen.size,
      layoutGenderCovered: layoutGenderSeen.size,
      validJiaziCovered: jiaziSeen.size,
      jiaziCucCovered: jiaziCucSeen.size,
      hourGenderCovered: hourGenderSeen.size
    },
    missingIntersections: {
      missingLayouts,
      missingLayoutGenderCount: missingLayoutGender.length,
      missingLayoutGenderSample: missingLayoutGender.slice(0, 20),
      missingValidJiazi: missingJiazi,
      impossibleStemBranchParityPairs: impossibleStemBranchPairs,
      missingJiaziCucCount: missingJiaziCuc.length,
      missingJiaziCucSample: missingJiaziCuc.slice(0, 20),
      scalingTo50kNeeded: missingLayouts.length > 0 || missingLayoutGender.length > 0 || missingJiazi.length > 0
    },
    strata: counts,
    splitStrata: {
      dev: {
        gender: splitStrata.dev.gender,
        era: splitStrata.dev.era,
        layoutsCovered: splitStrata.dev.layouts.size
      },
      holdout: {
        gender: splitStrata.holdout.gender,
        era: splitStrata.holdout.era,
        layoutsCovered: splitStrata.holdout.layouts.size
      }
    },
    separateControls: {
      calendarUncertainCount: CALENDAR_UNCERTAIN_CONTROLS.length,
      invalidInputCount: INVALID_INPUT_CONTROLS.length,
      rareWitnessCount: RARE_WITNESSES.length
    },
    digests: {
      corpusRowsDigest,
      controlsDigest,
      manifestSha256
    }
  };

  return { entries, manifest };
}
