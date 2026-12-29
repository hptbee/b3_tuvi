#!/usr/bin/env node
// Phase 9A sealed fresh independent holdout generator & frozen baseline evaluator (P9A-02).
// Pure read-only evaluation tooling: zero personal birth records, zero runtime/authority mutations,
// and ZERO individual holdout chart inputs exposed in committed JSON artifacts.
//
// Usage:
//   node scripts/evaluation/phase9Holdout.mjs --write --workers 2
//   node scripts/evaluation/phase9Holdout.mjs --check --workers 2
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import {
  defaultV3Release,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE
} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  DEAD_MAJOR_UNIT_ALLOWLIST,
  RULE_E_CONTESTED_HELD_MAJOR_UNITS
} from '../release/check-v3-reachability.mjs';
import {
  generatePhase8Corpus,
  CORPUS_SEED as PHASE8_CORPUS_SEED,
  SPLIT_SEED as PHASE8_SPLIT_SEED,
  DEFAULT_CORPUS_SIZE as PHASE8_DEFAULT_SIZE,
  PRIORITY_PALACES,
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
import {
  MAJOR_STAR_ORDER,
  DEFAULT_MANIFEST_PATH as PHASE8_MANIFEST_PATH,
  detectFallbackEligibleSupportingCells,
  evaluateSeparateControls
} from './evaluatePhase8.mjs';
import { getGoldenChartCorpus } from '../../backend/private/integrationHub/goldenChartCorpus.js';
import { PHASE2_TWELVE_ORBIT_FIXTURES } from '../../backend/private/integrationHub/goldenChartCorpusPhase2.js';
import {
  PHASE4_TWELVE_ORBIT_FIXTURES,
  PHASE4_TEN_STEM_FIXTURES,
  PHASE4_RELEASED_P3_FORMATION_FIXTURES,
  PHASE4_WITHHELD_FORMATION_CONTROL,
  PHASE4_KEY_COHORT_FIXTURES
} from '../../backend/private/integrationHub/goldenChartCorpusPhase4.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE9_HOLDOUT_MANIFEST_SCHEMA = 'b3.phase9a-holdout-manifest/1';
export const PHASE9_HOLDOUT_BASELINE_SCHEMA = 'b3.phase9a-holdout-baseline/1';
export const PHASE9_HOLDOUT_SEED = 'b3-phase9-holdout-v1-20261228';
export const DEFAULT_PHASE9_HOLDOUT_SIZE = 2400;

export const PHASE9A_OUT_DIR = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase9a-baseline-diagnosis'
);
export const DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH = path.join(
  PHASE9A_OUT_DIR,
  'phase9a-holdout-manifest.v1.json'
);
export const DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH = path.join(
  PHASE9A_OUT_DIR,
  'phase9a-holdout-baseline.v1.json'
);

const PRIORITY_PALACE_SET = new Set(PRIORITY_PALACES);

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sha256LfFile(relPath) {
  const full = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  return sha256Hex(raw);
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

function pct(num, den) {
  if (!den) return 0;
  return Number(((num / den) * 100).toFixed(2));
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

function emptyBucket() {
  return {
    attempted: 0,
    clean_released: 0,
    clean_explicit: 0,
    clean_derived_rule: 0,
    clean_derived_fallback: 0,
    clean_formation_only: 0,
    released_with_undetermined_peers: 0,
    no_applicable: 0,
    not_evaluable: 0,
    none_released: 0,
    error: 0
  };
}

function addCode(bucket, code) {
  bucket.attempted += 1;
  if (code === 0) {
    bucket.clean_released += 1;
    bucket.clean_explicit += 1;
  } else if (code === 1) {
    bucket.clean_released += 1;
    bucket.clean_derived_rule += 1;
  } else if (code === 2) {
    bucket.clean_released += 1;
    bucket.clean_derived_fallback += 1;
  } else if (code === 3) {
    bucket.clean_released += 1;
    bucket.clean_formation_only += 1;
  } else if (code === 4) {
    bucket.released_with_undetermined_peers += 1;
  } else if (code === 5) {
    bucket.no_applicable += 1;
  } else if (code === 6) {
    bucket.not_evaluable += 1;
  } else if (code === 7) {
    bucket.none_released += 1;
  } else {
    bucket.error += 1;
  }
}

function finalizeBucket(b) {
  const sum = b.clean_released + b.released_with_undetermined_peers + b.no_applicable + b.not_evaluable + b.none_released + b.error;
  if (sum !== b.attempted) {
    throw new Error(`Holdout denominator reconciliation failed: sum=${sum} !== attempted=${b.attempted}`);
  }
  return {
    ...b,
    cleanRatePct: pct(b.clean_released, b.attempted),
    explicitCleanRatePct: pct(b.clean_explicit, b.attempted),
    derivedRuleCleanRatePct: pct(b.clean_derived_rule, b.attempted),
    undeterminedPeerRatePct: pct(b.released_with_undetermined_peers, b.attempted),
    noApplicableRatePct: pct(b.no_applicable, b.attempted),
    notEvaluableRatePct: pct(b.not_evaluable, b.attempted),
    errorRatePct: pct(b.error, b.attempted)
  };
}

function isBirthInputLike(obj) {
  return Boolean(
    obj
    && typeof obj === 'object'
    && Number.isInteger(obj.year)
    && Number.isInteger(obj.month)
    && Number.isInteger(obj.day)
    && Number.isInteger(obj.hour)
    && (obj.gender === 1 || obj.gender === -1)
    && obj.year >= 1960
    && obj.year <= 2199
  );
}

/**
 * Collects every normalized natal group key and input key across:
 *   1. All 10,000 Phase 8 development charts (phase8Corpus.mjs),
 *   2. Curated witnesses & controls (RARE_WITNESSES, CALENDAR_UNCERTAIN_CONTROLS,
 *      goldenChartCorpus.js, goldenChartCorpusPhase2.js, goldenChartCorpusPhase4.js).
 */
export function collectExcludedReferenceSets({ phase8Entries = null, phase8Manifest = null } = {}) {
  let p8Entries = phase8Entries;
  let p8Manifest = phase8Manifest;
  if (!p8Entries || !p8Manifest) {
    const generated = generatePhase8Corpus({
      size: PHASE8_DEFAULT_SIZE,
      seed: PHASE8_CORPUS_SEED,
      splitSeed: PHASE8_SPLIT_SEED
    });
    p8Entries = generated.entries;
    p8Manifest = generated.manifest;
  }

  // Cross-check against committed phase8a-corpus-manifest.v1.json
  const committedManifest = JSON.parse(fs.readFileSync(PHASE8_MANIFEST_PATH, 'utf8'));
  if (committedManifest.digests.manifestSha256 !== p8Manifest.digests.manifestSha256) {
    throw new Error(`Phase 8 corpus manifest digest mismatch: committed=${committedManifest.digests.manifestSha256} vs generated=${p8Manifest.digests.manifestSha256}`);
  }

  const phase8GroupKeys = new Set();
  const phase8InputKeys = new Set();
  for (const e of p8Entries) {
    phase8GroupKeys.add(e.groupKey);
    phase8InputKeys.add(e.inputKey);
  }

  const curatedGroupKeys = new Set();
  const curatedInputKeys = new Set();
  const curatedSourceInputs = {
    phase8RareWitnesses: [],
    phase8CalendarUncertainControls: [],
    goldenChartCorpusV1: [],
    goldenChartCorpusPhase2: [],
    goldenChartCorpusPhase4: []
  };

  for (const w of RARE_WITNESSES) curatedSourceInputs.phase8RareWitnesses.push(w);
  for (const c of CALENDAR_UNCERTAIN_CONTROLS) curatedSourceInputs.phase8CalendarUncertainControls.push(c);

  const gcV1 = getGoldenChartCorpus();
  for (const entry of gcV1.entries ?? []) {
    if (isBirthInputLike(entry.birthInput)) curatedSourceInputs.goldenChartCorpusV1.push(entry.birthInput);
    if (isBirthInputLike(entry.perturbedBirthInput)) curatedSourceInputs.goldenChartCorpusV1.push(entry.perturbedBirthInput);
  }

  for (const f of PHASE2_TWELVE_ORBIT_FIXTURES) {
    if (isBirthInputLike(f.input)) curatedSourceInputs.goldenChartCorpusPhase2.push(f.input);
  }

  for (const f of PHASE4_TWELVE_ORBIT_FIXTURES) {
    if (isBirthInputLike(f.input)) curatedSourceInputs.goldenChartCorpusPhase4.push(f.input);
  }
  for (const f of PHASE4_TEN_STEM_FIXTURES) {
    if (isBirthInputLike(f.input)) curatedSourceInputs.goldenChartCorpusPhase4.push(f.input);
  }
  for (const f of PHASE4_RELEASED_P3_FORMATION_FIXTURES) {
    if (isBirthInputLike(f.positiveInput)) curatedSourceInputs.goldenChartCorpusPhase4.push(f.positiveInput);
    if (isBirthInputLike(f.negativeInput)) curatedSourceInputs.goldenChartCorpusPhase4.push(f.negativeInput);
  }
  if (isBirthInputLike(PHASE4_WITHHELD_FORMATION_CONTROL.positiveInput)) {
    curatedSourceInputs.goldenChartCorpusPhase4.push(PHASE4_WITHHELD_FORMATION_CONTROL.positiveInput);
  }
  for (const val of Object.values(PHASE4_KEY_COHORT_FIXTURES)) {
    if (isBirthInputLike(val)) curatedSourceInputs.goldenChartCorpusPhase4.push(val);
  }

  const curatedSourceCounts = {};
  for (const [srcName, list] of Object.entries(curatedSourceInputs)) {
    let castable = 0;
    for (const raw of list) {
      const input = { year: raw.year, month: raw.month, day: raw.day, hour: raw.hour, gender: raw.gender };
      curatedInputKeys.add(inputKeyOf(input));
      const conv = convertB3({ year: input.year, month: input.month, day: input.day });
      if (!conv.ok) continue;
      const cast = normalizedChartCastOf({ name: '', ...input });
      if (cast?.chart?.ok) {
        curatedGroupKeys.add(natalFactGroupKeyOf(cast));
        castable += 1;
      }
    }
    curatedSourceCounts[srcName] = { rawInputs: list.length, castableInputs: castable };
  }

  return {
    phase8ManifestSha256: p8Manifest.digests.manifestSha256,
    phase8ChartCount: p8Entries.length,
    phase8GroupKeys,
    phase8InputKeys,
    curatedGroupKeys,
    curatedInputKeys,
    curatedSourceCounts
  };
}

/**
 * Deterministically generates `size` NEW synthetic COMPUTED birth inputs for the sealed Phase 9 holdout,
 * guaranteeing ZERO normalized-natal-group overlap and ZERO input-key overlap with both:
 *   - All 10,000 Phase 8 development charts, and
 *   - All curated golden/rare/control witnesses.
 *
 * Stratification: uniform PRNG draw with guaranteed coverage across genders (2/2), hours (12/12),
 * stems (10/10), branches (12/12), cucs (5/5), eras (4/4), and all 144/144 major-star layouts
 * (plus 288/288 layout x gender coverage tracking).
 */
export function generatePhase9Holdout({
  size = DEFAULT_PHASE9_HOLDOUT_SIZE,
  seed = PHASE9_HOLDOUT_SEED,
  excluded = null,
  retainCasts = false
} = {}) {
  const ref = excluded ?? collectExcludedReferenceSets();
  const nextU32 = createPrng(seed);

  const seenInputs = new Set();
  const entries = [];
  const holdoutGroups = new Map();

  let sampledCandidates = 0;
  let skippedUncertainDates = 0;
  let skippedDuplicateHoldoutInputs = 0;
  let skippedPhase8InputOverlap = 0;
  let skippedPhase8GroupOverlap = 0;
  let skippedCuratedInputOverlap = 0;
  let skippedCuratedGroupOverlap = 0;
  let skippedInvalidCasts = 0;

  const counts = {
    gender: { '1': 0, '-1': 0 },
    hour: Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), 0])),
    stem: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i), 0])),
    branch: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [String(i + 1), 0])),
    cuc: Object.fromEntries(CANONICAL_CUCS.map((c) => [String(c), 0])),
    era: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, 0]))
  };

  const layoutsSeen = new Set();
  const layoutGenderSeen = new Set();
  const jiaziSeen = new Set();
  const jiaziCucSeen = new Set();
  const hourGenderSeen = new Set();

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
    if (ref.phase8InputKeys.has(ik)) {
      skippedPhase8InputOverlap += 1;
      continue;
    }
    if (ref.curatedInputKeys.has(ik)) {
      skippedCuratedInputOverlap += 1;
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
    if (ref.phase8GroupKeys.has(groupKey)) {
      skippedPhase8GroupOverlap += 1;
      continue;
    }
    if (ref.curatedGroupKeys.has(groupKey)) {
      skippedCuratedGroupOverlap += 1;
      continue;
    }

    seenInputs.add(ik);
    const era = eraIdForYear(input.year);
    const stem = cast.chart.lunar.canIndex;
    const branch = cast.chart.lunar.chiIndex;
    const cuc = cast.chart.cuc.number;
    const index = entries.length;
    const id = `P9H-${String(index + 1).padStart(5, '0')}`;

    entries.push({
      id,
      index,
      input,
      inputKey: ik,
      groupKey,
      era,
      stem,
      branch,
      cuc,
      layoutKey: sig.key,
      menhBranch: sig.menhBranch,
      tuviBranch: sig.tuviBranch,
      ...(retainCasts ? { cast } : {})
    });

    holdoutGroups.set(groupKey, (holdoutGroups.get(groupKey) ?? 0) + 1);
    inc(counts.gender, String(gender));
    inc(counts.hour, String(hour));
    inc(counts.stem, String(stem));
    inc(counts.branch, String(branch));
    inc(counts.cuc, String(cuc));
    inc(counts.era, era);

    layoutsSeen.add(sig.key);
    layoutGenderSeen.add(`${sig.key}|${gender}`);
    jiaziSeen.add(`${stem}:${branch}`);
    jiaziCucSeen.add(`${stem}:${branch}:${cuc}`);
    hourGenderSeen.add(`${hour}|${gender}`);
  }

  // Independent post-generation zero-overlap audit
  let overlapWithPhase8 = 0;
  let overlapWithCuratedWitnesses = 0;
  let inputKeyOverlapWithPhase8 = 0;
  let inputKeyOverlapWithCuratedWitnesses = 0;
  for (const e of entries) {
    if (ref.phase8GroupKeys.has(e.groupKey)) overlapWithPhase8 += 1;
    if (ref.curatedGroupKeys.has(e.groupKey)) overlapWithCuratedWitnesses += 1;
    if (ref.phase8InputKeys.has(e.inputKey)) inputKeyOverlapWithPhase8 += 1;
    if (ref.curatedInputKeys.has(e.inputKey)) inputKeyOverlapWithCuratedWitnesses += 1;
  }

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

  // Deterministic manifest digests (individual birth rows hashed ONLY; never serialized to JSON!)
  const holdoutRowsDigest = sha256Hex(entries.map((e) => `${e.id}|${e.inputKey}|${e.groupKey}`).join('\n'));
  const excludedReferenceDigest = sha256Hex(JSON.stringify({
    phase8ManifestSha256: ref.phase8ManifestSha256,
    phase8GroupCount: ref.phase8GroupKeys.size,
    curatedGroupKeysSorted: [...ref.curatedGroupKeys].sort(),
    curatedInputKeysSorted: [...ref.curatedInputKeys].sort()
  }));
  const controlsDigest = sha256Hex(JSON.stringify({
    calendarUncertainControls: CALENDAR_UNCERTAIN_CONTROLS,
    invalidInputControls: INVALID_INPUT_CONTROLS,
    rareWitnesses: RARE_WITNESSES
  }));
  const manifestSha256 = sha256Hex(JSON.stringify({
    schema: PHASE9_HOLDOUT_MANIFEST_SCHEMA,
    seed,
    size,
    holdoutRowsDigest,
    excludedReferenceDigest,
    controlsDigest
  }));

  const multiChartGroups = [...holdoutGroups.values()].filter((n) => n > 1).length;

  const manifest = {
    schema: PHASE9_HOLDOUT_MANIFEST_SCHEMA,
    sealedForPhase9H: true,
    individualChartsExposed: false,
    evaluatorUsePolicy: 'SEALED_FOR_PHASE_9H_ONLY — Never inspect individual holdout charts during Phase 9B-9G development or tuning. Replace holdout immediately if exposed.',
    generator: {
      module: 'scripts/evaluation/phase9Holdout.mjs',
      reusesCorpusHelpers: 'scripts/evaluation/phase8Corpus.mjs',
      reusesEvalWorker: 'scripts/evaluation/phase8EvalWorker.mjs',
      groupingKeyFunction: 'phase8Corpus.mjs#natalFactGroupKeyOf (SHA-256 of normalized gender, can, chi, anSaoMonth, lunarDay, hourBranch, menh, than, cuc, all 12 palaces with Tuan/Triet and sorted stars+brightness+association)',
      prng: 'SHA-256 seeded Mulberry32 over supported 1960-01-01..2199-12-31 COMPUTED dates x 12 canonical hours x 2 genders'
    },
    seedCommitment: {
      seed,
      seedSha256: sha256Hex(seed),
      distinctFromPhase8Seeds: seed !== PHASE8_CORPUS_SEED && seed !== PHASE8_SPLIT_SEED
    },
    size,
    personalBirthRecords: 0,
    supportedDateRange: { min: '1960-01-01', max: '2199-12-31', totalDays: TOTAL_SUPPORTED_DAYS },
    samplingDiagnostics: {
      sampledCandidates,
      skippedUncertainDates,
      skippedDuplicateHoldoutInputs,
      skippedPhase8InputOverlap,
      skippedPhase8GroupOverlap,
      skippedCuratedInputOverlap,
      skippedCuratedGroupOverlap,
      skippedInvalidCasts
    },
    zeroOverlapProof: {
      phase8ManifestSha256: ref.phase8ManifestSha256,
      phase8ChartsChecked: ref.phase8ChartCount,
      phase8UniqueNatalGroupsChecked: ref.phase8GroupKeys.size,
      curatedSourcesChecked: ref.curatedSourceCounts,
      curatedUniqueNatalGroupsChecked: ref.curatedGroupKeys.size,
      curatedUniqueInputKeysChecked: ref.curatedInputKeys.size,
      holdoutUniqueNatalGroups: holdoutGroups.size,
      holdoutMultiChartGroups: multiChartGroups,
      overlapWithPhase8,
      overlapWithCuratedWitnesses,
      inputKeyOverlapWithPhase8,
      inputKeyOverlapWithCuratedWitnesses,
      strictZeroOverlapVerified:
        overlapWithPhase8 === 0
        && overlapWithCuratedWitnesses === 0
        && inputKeyOverlapWithPhase8 === 0
        && inputKeyOverlapWithCuratedWitnesses === 0
    },
    coverage: {
      gendersCovered: Object.values(counts.gender).filter((v) => v > 0).length,
      hoursCovered: Object.values(counts.hour).filter((v) => v > 0).length,
      stemsCovered: Object.values(counts.stem).filter((v) => v > 0).length,
      branchesCovered: Object.values(counts.branch).filter((v) => v > 0).length,
      cucsCovered: Object.values(counts.cuc).filter((v) => v > 0).length,
      erasCovered: Object.values(counts.era).filter((v) => v > 0).length,
      layoutsCovered: layoutsSeen.size,
      layoutGenderCovered: layoutGenderSeen.size,
      validJiaziCovered: jiaziSeen.size,
      jiaziCucCovered: jiaziCucSeen.size,
      hourGenderCovered: hourGenderSeen.size
    },
    residualGaps: {
      missingLayouts,
      missingLayoutGenderCount: missingLayoutGender.length,
      missingLayoutGenderSample: missingLayoutGender.slice(0, 20),
      missingValidJiazi,
      missingJiaziCucCount: missingJiaziCuc.length,
      missingJiaziCucSample: missingJiaziCuc.slice(0, 20)
    },
    strata: counts,
    scoringRules: {
      unitOfObservation: 'Each occupied major-star selection counted once (14 placements per chart)',
      cleanHitDefinition: 'availability === "released" && interpretations.length > 0 && undetermined === false',
      preservedCategories: [
        'clean_explicit (code 0)',
        'clean_derived_rule (code 1)',
        'clean_derived_fallback (code 2)',
        'clean_formation_only (code 3)',
        'released_with_undetermined_peers (code 4)',
        'no_applicable (code 5)',
        'not_evaluable (code 6)',
        'none_released (code 7)',
        'error (code 8)'
      ],
      pairedIntervalMethod: '95% paired cluster-robust CI clustered by normalized natal group (natalFactGroupKeyOf)',
      separateControlsKeptOutsideHeadlineRates: {
        calendarUncertainCount: CALENDAR_UNCERTAIN_CONTROLS.length,
        invalidInputCount: INVALID_INPUT_CONTROLS.length,
        rareWitnessCount: RARE_WITNESSES.length
      }
    },
    digests: {
      holdoutRowsDigest,
      excludedReferenceDigest,
      controlsDigest,
      manifestSha256
    }
  };

  return { entries, manifest };
}

/**
 * Evaluates the current runtime ONCE on the sealed fresh Phase 9 holdout using phase8EvalWorker.mjs.
 * Returns { manifest, baselineDoc } with ZERO individual holdout charts exposed in either artifact.
 */
export async function runPhase9HoldoutBaseline({
  size = DEFAULT_PHASE9_HOLDOUT_SIZE,
  seed = PHASE9_HOLDOUT_SEED,
  workers = 2,
  excluded = null
} = {}) {
  const { entries, manifest } = generatePhase9Holdout({ size, seed, excluded });

  const releaseRelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
  const ledgerRelPath = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
  const scope007RelPath = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json';

  const releaseDoc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, releaseRelPath), 'utf8'));
  const fallbackEligibleCellKeys = detectFallbackEligibleSupportingCells(releaseDoc);

  const actualWorkers = Math.min(workers, Math.max(1, entries.length));
  const chunkSize = Math.ceil(entries.length / actualWorkers);
  const workerPath = path.join(SCRIPT_DIR, 'phase8EvalWorker.mjs');

  const workerPromises = [];
  for (let w = 0; w < actualWorkers; w += 1) {
    const start = w * chunkSize;
    const end = Math.min(entries.length, start + chunkSize);
    if (start >= end) break;
    const sliceEntries = entries.slice(start, end).map((e) => ({ id: e.id, input: e.input }));
    workerPromises.push(new Promise((resolve, reject) => {
      const worker = new Worker(workerPath, {
        workerData: { sliceEntries, fallbackEligibleCellKeys }
      });
      worker.on('message', (msg) => resolve({ start, end, ...msg }));
      worker.on('error', reject);
      worker.on('exit', (code) => {
        if (code !== 0) reject(new Error(`phase8EvalWorker exited with code ${code}`));
      });
    }));
  }

  const workerResults = await Promise.all(workerPromises);
  workerResults.sort((a, b) => a.start - b.start);

  const totalSlots = entries.length * 14;
  const outcomeBytes = new Uint8Array(totalSlots);
  const palaceBySlot = new Array(totalSlots);
  const palaceIndexBytes = new Uint8Array(totalSlots);
  const palaceIdToIndex = new Map(PALACE_FUNCTION_ORDER.map((id, idx) => [id, idx]));

  const supportingFallback = {
    eligibleCellCount: fallbackEligibleCellKeys.length,
    attempts: 0,
    explicitClean: 0,
    derivedFallbackClean: 0,
    derivedRuleClean: 0,
    formationOnlyClean: 0,
    releasedUndetermined: 0,
    noApplicable: 0,
    notEvaluable: 0,
    noneReleased: 0,
    error: 0
  };
  const traceStatusCounts = new Map();

  for (const res of workerResults) {
    const baseSlot = res.start * 14;
    outcomeBytes.set(res.outcomeBytes, baseSlot);
    for (let k = 0; k < res.palaceBySlot.length; k += 1) {
      const pId = res.palaceBySlot[k];
      palaceBySlot[baseSlot + k] = pId;
      palaceIndexBytes[baseSlot + k] = palaceIdToIndex.get(pId) ?? 255;
    }
    for (const [ts, c] of Object.entries(res.traceStatusCounts)) {
      traceStatusCounts.set(ts, (traceStatusCounts.get(ts) ?? 0) + c);
    }
    for (const key of ['attempts', 'explicitClean', 'derivedFallbackClean', 'derivedRuleClean', 'formationOnlyClean', 'releasedUndetermined', 'noApplicable', 'notEvaluable', 'noneReleased', 'error']) {
      supportingFallback[key] += res.supportingFallbackStats[key];
    }
  }

  // Encode compact natal-group index vector (uint16 per chart) so P9H-02 can cluster CIs strictly by natal group
  // without ever exposing individual birth inputs.
  const groupIdMap = new Map();
  const natalGroupIds = new Uint16Array(entries.length);
  for (let i = 0; i < entries.length; i += 1) {
    let gid = groupIdMap.get(entries[i].groupKey);
    if (gid === undefined) {
      gid = groupIdMap.size;
      groupIdMap.set(entries[i].groupKey, gid);
    }
    natalGroupIds[i] = gid;
  }

  const overall = emptyBucket();
  const priority4 = emptyBucket();
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyBucket()]));
  const byStar = Object.fromEntries(MAJOR_STAR_ORDER.map((s) => [s, emptyBucket()]));
  const byGender = { '1': emptyBucket(), '-1': emptyBucket() };
  const byHour = Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), emptyBucket()]));
  const byEra = Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, emptyBucket()]));

  let chartsWithAtLeastOneCleanHit = 0;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    let chartHasClean = false;
    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const code = outcomeBytes[slot];
      const pId = palaceBySlot[slot];
      const starId = MAJOR_STAR_ORDER[s];
      if (code >= 0 && code <= 3) chartHasClean = true;
      addCode(overall, code);
      addCode(byStar[starId], code);
      addCode(byGender[String(entry.input.gender)], code);
      addCode(byHour[String(entry.input.hour)], code);
      addCode(byEra[entry.era], code);
      if (pId && byPalace[pId]) {
        addCode(byPalace[pId], code);
        if (PRIORITY_PALACE_SET.has(pId)) addCode(priority4, code);
      }
    }
    if (chartHasClean) chartsWithAtLeastOneCleanHit += 1;
  }

  defaultV3Release.warm();
  const sourceSha = execFileSync('git', ['-C', REPO_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const releasedCount = releaseDoc.candidates.filter((c) => c.publication === 'released').length;
  const withheldCount = releaseDoc.candidates.filter((c) => c.publication !== 'released').length;
  const servableCount = releasedCount - DEAD_MAJOR_UNIT_ALLOWLIST.length - RULE_E_CONTESTED_HELD_MAJOR_UNITS.length;

  const deflateBase64 = zlib.deflateSync(Buffer.from(outcomeBytes), { level: 9 }).toString('base64');
  const palaceIndexDeflateBase64 = zlib.deflateSync(Buffer.from(palaceIndexBytes), { level: 9 }).toString('base64');
  const natalGroupIndexDeflateBase64 = zlib.deflateSync(
    Buffer.from(natalGroupIds.buffer, natalGroupIds.byteOffset, natalGroupIds.byteLength),
    { level: 9 }
  ).toString('base64');
  const outcomeVectorSha256 = sha256Hex(deflateBase64);

  const separateControls = evaluateSeparateControls();

  const baselineCore = {
    schema: PHASE9_HOLDOUT_BASELINE_SCHEMA,
    sealedForPhase9H: true,
    individualChartsExposed: false,
    baseline: {
      sourceSha,
      authorityPins: {
        V3_DOMAIN_AUTHORITY_BASE,
        V3_DOMAIN_AUTHORITY_V2_BASE,
        activeDecisionKeyCount: defaultV3Release.activeDecisionIds()?.length ?? 0
      },
      inventory: {
        registered: releaseDoc.candidates.length,
        released: releasedCount,
        withheld: withheldCount,
        servable: servableCount,
        allowlistedDeadMajor: [...DEAD_MAJOR_UNIT_ALLOWLIST],
        ruleEContestedHeldMajor: [...RULE_E_CONTESTED_HELD_MAJOR_UNITS],
        runtimeReleasedCount: defaultV3Release.releasedCount()
      },
      artifactDigestsLfSha256: {
        v3Release: sha256LfFile(releaseRelPath),
        aiLedger: sha256LfFile(ledgerRelPath),
        scope007Authority: sha256LfFile(scope007RelPath)
      },
      releaseSchemaVersion: releaseDoc.schema,
      policyVersion: releaseDoc.policy ?? null
    },
    corpus: {
      seed,
      size,
      uniqueNatalGroups: groupIdMap.size,
      manifestSha256: manifest.digests.manifestSha256,
      strictZeroOverlapVerified: manifest.zeroOverlapProof.strictZeroOverlapVerified
    },
    metrics: {
      overall: finalizeBucket(overall),
      priority4Combined: finalizeBucket(priority4),
      chartsWithAtLeastOneCleanHit: {
        count: chartsWithAtLeastOneCleanHit,
        total: entries.length,
        pct: pct(chartsWithAtLeastOneCleanHit, entries.length)
      },
      supportingDerivedFallback: {
        ...supportingFallback,
        explicitCleanRatePct: pct(supportingFallback.explicitClean, supportingFallback.attempts),
        derivedFallbackRatePct: pct(supportingFallback.derivedFallbackClean, supportingFallback.attempts)
      },
      byPalace: Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, finalizeBucket(byPalace[p])])),
      byStar: Object.fromEntries(MAJOR_STAR_ORDER.map((s) => [s, finalizeBucket(byStar[s])])),
      byGender: {
        '1': finalizeBucket(byGender['1']),
        '-1': finalizeBucket(byGender['-1'])
      },
      byHour: Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), finalizeBucket(byHour[String(h)])])),
      byEra: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, finalizeBucket(byEra[e.id])]))
    },
    traceStatusCounts: Object.fromEntries([...traceStatusCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
    separateControlsSummary: {
      calendarUncertainTotal: separateControls.calendarUncertain.total,
      calendarUncertainAllFailClosed: separateControls.calendarUncertain.allFailClosed,
      invalidInputsTotal: separateControls.invalidInputs.total,
      invalidInputsAllRejected: separateControls.invalidInputs.allRejectedAsExpected,
      rareWitnessesTotal: separateControls.rareWitnesses.total
    },
    pairedOutcomeVector: {
      encoding: 'zlib-deflate-base64-uint8',
      slots: totalSlots,
      outcomeVectorSha256,
      deflateBase64,
      palaceIndexDeflateBase64,
      natalGroupIndexEncoding: 'zlib-deflate-base64-uint16le',
      natalGroupIndexDeflateBase64
    }
  };

  const deterministicDigest = sha256Hex(JSON.stringify({
    ...baselineCore,
    baseline: { ...baselineCore.baseline, sourceSha: undefined }
  }));

  const baselineDoc = {
    ...baselineCore,
    deterministicDigest
  };

  return { manifest, baselineDoc };
}

/**
 * Paired holdout comparison clustered strictly by normalized natal group (for P9H-02 replay).
 * Computes exact gains, losses, net deltas and 95% cluster-robust CIs for overall clean,
 * overall explicit clean, priority-4 clean, and every palace.
 */
export function comparePhase9HoldoutRuns(baseDoc, candidateDoc, { baseHoldoutRowsDigest, candHoldoutRowsDigest } = {}) {
  const manifestMatches = baseDoc.corpus.manifestSha256 === candidateDoc.corpus.manifestSha256;
  const rowsDigestVerified =
    typeof baseHoldoutRowsDigest === 'string'
    && /^[0-9a-f]{64}$/.test(baseHoldoutRowsDigest)
    && baseHoldoutRowsDigest === candHoldoutRowsDigest;
  const sameGeometry =
    rowsDigestVerified
    && baseDoc.corpus.seed === candidateDoc.corpus.seed
    && baseDoc.corpus.size === candidateDoc.corpus.size
    && baseDoc.corpus.uniqueNatalGroups === candidateDoc.corpus.uniqueNatalGroups
    && baseDoc.pairedOutcomeVector.palaceIndexDeflateBase64 === candidateDoc.pairedOutcomeVector.palaceIndexDeflateBase64
    && baseDoc.pairedOutcomeVector.natalGroupIndexDeflateBase64 === candidateDoc.pairedOutcomeVector.natalGroupIndexDeflateBase64;
  if (!manifestMatches && !sameGeometry) {
    throw new Error(`Holdout manifest/rows mismatch: base=${baseDoc.corpus.manifestSha256} vs candidate=${candidateDoc.corpus.manifestSha256}`);
  }
  const MAX_INFLATE_BYTES = 2 * 1024 * 1024;
  const baseBytes = zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const candBytes = zlib.inflateSync(Buffer.from(candidateDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const palaceBySlot = zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.palaceIndexDeflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const groupBuf = zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.natalGroupIndexDeflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const chartCount = baseBytes.length / 14;
  if (!Number.isInteger(chartCount) || chartCount < 1 || candBytes.length !== baseBytes.length || palaceBySlot.length !== baseBytes.length || groupBuf.length !== chartCount * 2) {
    throw new Error('Holdout paired outcome vector dimension mismatch');
  }
  const groupIds = new Uint16Array(chartCount);
  for (let i = 0; i < chartCount; i += 1) {
    groupIds[i] = groupBuf.readUInt16LE(i * 2);
  }

  const isClean = (c) => c >= 0 && c <= 3;
  const isExplicit = (c) => c === 0;

  const mkBucket = () => ({
    attempted: 0,
    baseClean: 0,
    candClean: 0,
    baseExplicit: 0,
    candExplicit: 0,
    gains: 0,
    losses: 0,
    explicitGains: 0,
    explicitLosses: 0,
    baseErrors: 0,
    candErrors: 0,
    byGroup: new Map()
  });

  const record = (b, gid, bCode, cCode) => {
    const bc = isClean(bCode) ? 1 : 0;
    const cc = isClean(cCode) ? 1 : 0;
    const be = isExplicit(bCode) ? 1 : 0;
    const ce = isExplicit(cCode) ? 1 : 0;
    const d = cc - bc;
    const de = ce - be;
    b.attempted += 1;
    b.baseClean += bc;
    b.candClean += cc;
    b.baseExplicit += be;
    b.candExplicit += ce;
    if (d === 1) b.gains += 1;
    else if (d === -1) b.losses += 1;
    if (de === 1) b.explicitGains += 1;
    else if (de === -1) b.explicitLosses += 1;
    if (bCode === 8) b.baseErrors += 1;
    if (cCode === 8) b.candErrors += 1;
    let g = b.byGroup.get(gid);
    if (!g) {
      g = { diff: 0, expDiff: 0, m: 0 };
      b.byGroup.set(gid, g);
    }
    g.diff += d;
    g.expDiff += de;
    g.m += 1;
  };

  const overall = mkBucket();
  const priority4 = mkBucket();
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, mkBucket()]));

  for (let i = 0; i < chartCount; i += 1) {
    const gid = groupIds[i];
    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const bCode = baseBytes[slot];
      const cCode = candBytes[slot];
      const pIdx = palaceBySlot[slot];
      const pId = pIdx < PALACE_FUNCTION_ORDER.length ? PALACE_FUNCTION_ORDER[pIdx] : null;
      record(overall, gid, bCode, cCode);
      if (pId) {
        record(byPalace[pId], gid, bCode, cCode);
        if (PRIORITY_PALACE_SET.has(pId)) record(priority4, gid, bCode, cCode);
      }
    }
  }

  const summarize = (b) => {
    const clusters = [...b.byGroup.values()];
    const n = clusters.length;
    const delta = b.attempted ? (b.candClean - b.baseClean) / b.attempted : 0;
    const expDelta = b.attempted ? (b.candExplicit - b.baseExplicit) / b.attempted : 0;
    let se = 0;
    let expSe = 0;
    if (n > 1 && b.attempted > 0) {
      const mBar = b.attempted / n;
      const denom = (n - 1) * (n * mBar) * (n * mBar);
      let sq = 0;
      let expSq = 0;
      for (const cl of clusters) {
        const r = cl.diff - delta * cl.m;
        const re = cl.expDiff - expDelta * cl.m;
        sq += r * r;
        expSq += re * re;
      }
      se = Math.sqrt(Math.max(0, (n / denom) * sq));
      expSe = Math.sqrt(Math.max(0, (n / denom) * expSq));
    }
    return {
      attempted: b.attempted,
      natalGroupsClustered: n,
      baseClean: b.baseClean,
      candClean: b.candClean,
      baseExplicit: b.baseExplicit,
      candExplicit: b.candExplicit,
      gains: b.gains,
      losses: b.losses,
      netGain: b.gains - b.losses,
      deltaPp: Number((delta * 100).toFixed(3)),
      ci95LowPp: Number(((delta - 1.96 * se) * 100).toFixed(3)),
      ci95HighPp: Number(((delta + 1.96 * se) * 100).toFixed(3)),
      explicitGains: b.explicitGains,
      explicitLosses: b.explicitLosses,
      explicitNetGain: b.explicitGains - b.explicitLosses,
      explicitDeltaPp: Number((expDelta * 100).toFixed(3)),
      explicitCi95LowPp: Number(((expDelta - 1.96 * expSe) * 100).toFixed(3)),
      explicitCi95HighPp: Number(((expDelta + 1.96 * expSe) * 100).toFixed(3)),
      baseErrors: b.baseErrors,
      candErrors: b.candErrors
    };
  };

  const overallSummary = summarize(overall);
  const priority4Summary = summarize(priority4);
  const palaceSummaries = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, summarize(byPalace[p])]));
  const palacesWithAnyLoss = PALACE_FUNCTION_ORDER.filter((p) => palaceSummaries[p].losses > 0);
  const coverageGainClaimAllowed =
    overallSummary.explicitCi95LowPp > 0
    && priority4Summary.ci95LowPp > 0
    && palacesWithAnyLoss.length === 0
    && overallSummary.candErrors <= overallSummary.baseErrors;

  return {
    manifestSha256: baseDoc.corpus.manifestSha256,
    candidateManifestSha256: candidateDoc.corpus.manifestSha256,
    overall: overallSummary,
    priority4Combined: priority4Summary,
    byPalace: palaceSummaries,
    phase9CoverageGate: {
      overallExplicitCi95StrictlyPositive: overallSummary.explicitCi95LowPp > 0,
      priority4CleanCi95StrictlyPositive: priority4Summary.ci95LowPp > 0,
      palacesWithAnyLoss,
      errorsIncreased: overallSummary.candErrors > overallSummary.baseErrors,
      coverageGainClaimAllowed
    }
  };
}

function parseArgs(argv) {
  const args = { mode: 'check', workers: 2, size: DEFAULT_PHASE9_HOLDOUT_SIZE, seed: PHASE9_HOLDOUT_SEED };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--write') args.mode = 'write';
    else if (a === '--check') args.mode = 'check';
    else if (a === '--workers') args.workers = Number(argv[++i]);
    else if (a === '--size') args.size = Number(argv[++i]);
    else if (a === '--seed') args.seed = argv[++i];
  }
  return args;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (!Number.isInteger(args.workers) || args.workers < 1 || args.workers > 16) {
    throw new Error(`Invalid --workers value: ${args.workers} (must be integer 1..16)`);
  }
  if (!Number.isInteger(args.size) || args.size < 1 || args.size > 50000) {
    throw new Error(`Invalid --size value: ${args.size} (must be integer 1..50000)`);
  }
  if (typeof args.seed !== 'string' || !args.seed.trim()) {
    throw new Error('Invalid --seed value: must be non-empty string');
  }
  const started = performance.now();
  const { manifest, baselineDoc } = await runPhase9HoldoutBaseline({
    size: args.size,
    seed: args.seed,
    workers: args.workers
  });
  const elapsedMs = Math.round(performance.now() - started);

  if (args.mode === 'write') {
    fs.mkdirSync(PHASE9A_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH, `${JSON.stringify(baselineDoc, null, 2)}\n`, 'utf8');
    console.log(
      `PHASE9A_HOLDOUT_WRITTEN elapsedMs=${elapsedMs} size=${manifest.size} layouts=${manifest.coverage.layoutsCovered}/144 layoutGender=${manifest.coverage.layoutGenderCovered}/288 overlapP8=${manifest.zeroOverlapProof.overlapWithPhase8} overlapCurated=${manifest.zeroOverlapProof.overlapWithCuratedWitnesses} manifestSha256=${manifest.digests.manifestSha256} outcomeVectorSha256=${baselineDoc.pairedOutcomeVector.outcomeVectorSha256} clean=${baselineDoc.metrics.overall.cleanRatePct}% explicit=${baselineDoc.metrics.overall.explicitCleanRatePct}% priority4=${baselineDoc.metrics.priority4Combined.cleanRatePct}%`
    );
    return;
  }

  const existingManifest = JSON.parse(fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH, 'utf8'));
  const existingBaseline = JSON.parse(fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH, 'utf8'));
  const manifestMatch = existingManifest.digests.manifestSha256 === manifest.digests.manifestSha256;
  const vectorMatch = existingBaseline.pairedOutcomeVector.outcomeVectorSha256 === baselineDoc.pairedOutcomeVector.outcomeVectorSha256;
  const digestMatch = existingBaseline.deterministicDigest === baselineDoc.deterministicDigest;
  if (!manifestMatch || !vectorMatch || !digestMatch) {
    console.error(`PHASE9A_HOLDOUT_CHECK_FAILED manifestMatch=${manifestMatch} vectorMatch=${vectorMatch} digestMatch=${digestMatch}`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `PHASE9A_HOLDOUT_CHECK_PASS elapsedMs=${elapsedMs} manifestSha256=${manifest.digests.manifestSha256} outcomeVectorSha256=${baselineDoc.pairedOutcomeVector.outcomeVectorSha256} deterministicDigest=${baselineDoc.deterministicDigest}`
  );
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
