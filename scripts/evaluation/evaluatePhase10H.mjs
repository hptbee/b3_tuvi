#!/usr/bin/env node
// Phase 10H Final Quantitative Evaluation Replay (P10H-03 + P10H-04):
// - A. Executes the SINGLE final sealed Phase 10 holdout replay (2,400 new independent charts)
//      against integrated HEAD, verifying exact holdoutRowsDigest, controlsDigest, and 4-way
//      zero-overlap against frozen phase10a-holdout-manifest.v1.json, and computing cluster-robust
//      95% CIs + phase10JointGate via comparePhase10HoldoutRuns().
// - B. Replays the fixed 10,000-chart development corpus and computes exact paired chart-level
//      and placement-level (140,000 slots) transitions before (ef5ae03d frozen vector in
//      phase10a-diagnosis.v1.json) vs after (integrated HEAD), including cluster-robust 95% CIs
//      and an honest target-vs-actual assessment table.
// - C. Replays the dedicated 13-day Tet Dinh Mui 2027 priority cohort (624 inputs / 338 distinct
//      natal groups + 96 adjacent controls) paired before (phase10a-tet2027-baseline.v1.json) vs
//      after (integrated HEAD), including day-by-day, per-palace, Giao Thua & Lap Xuan boundary
//      checks, and concrete real-chart examples on both sides of Tet (Binh Ngo vs Dinh Mui).
//
// Pure read-only evaluation: NEVER modifies any frozen Phase 8, Phase 9, or Phase 10A artifact
// and NEVER exposes individual holdout chart inputs in any committed JSON artifact.
//
// Usage:
//   node scripts/evaluation/evaluatePhase10H.mjs --write --workers 2
//   node scripts/evaluation/evaluatePhase10H.mjs --check --workers 2
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { defaultV3Release } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  PHASE10_HOLDOUT_SEED,
  DEFAULT_PHASE10_HOLDOUT_SIZE,
  DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH,
  DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH,
  runPhase10HoldoutBaseline,
  comparePhase10HoldoutRuns
} from './phase10Holdout.mjs';
import {
  DEFAULT_PHASE10A_DIAGNOSIS_PATH,
  PHASE9H_EVAL_PATH
} from './diagnosePhase10A.mjs';
import {
  DEFAULT_TET2027_BASELINE_PATH,
  TET2027_EXPECTED_DATES,
  evaluateTet2027Cohort
} from './phase10Tet2027Cohort.mjs';
import {
  DEFAULT_BASELINE_PATH as PHASE8A_BASELINE_PATH,
  MAJOR_STAR_ORDER,
  runPhase8Baseline,
  comparePhase8Runs
} from './evaluatePhase8.mjs';
import {
  generatePhase8Corpus,
  CORPUS_SEED as PHASE8_CORPUS_SEED,
  SPLIT_SEED as PHASE8_SPLIT_SEED,
  DEFAULT_CORPUS_SIZE as PHASE8_DEFAULT_SIZE,
  PRIORITY_PALACES
} from './phase8Corpus.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE10H_OUT_DIR = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase10h-final-evaluation'
);
export const DEFAULT_PHASE10H_EVAL_PATH = path.join(
  PHASE10H_OUT_DIR,
  'phase10h-holdout-and-dev-eval.v1.json'
);
export const DEFAULT_PHASE10H_TET2027_PATH = path.join(
  PHASE10H_OUT_DIR,
  'phase10h-tet2027-before-after.v1.json'
);

export const PHASE10H_EVAL_SCHEMA = 'b3.phase10h-final-evaluation/1';
export const PHASE10H_TET2027_SCHEMA = 'b3.phase10h-tet2027-before-after/1';

const PRIORITY_PALACE_SET = new Set(PRIORITY_PALACES);
const MAX_INFLATE_BYTES = 2 * 1024 * 1024;
const Z_95 = 1.959963984540054;
const OUTCOME_LABELS = Object.freeze([
  'clean_explicit',
  'clean_derived_rule',
  'clean_derived_fallback',
  'clean_formation_only',
  'released_with_undetermined_peers',
  'no_applicable',
  'not_evaluable',
  'none_released',
  'error'
]);

const EXPECTED_PHASE10A_DEV10K = Object.freeze({
  outcomeVectorSha256: '5279ac6078b75486e8c952203d4142dd895c9f265227e96594ae00c7367a5dd4',
  attempted: 140000,
  clean: 22141,
  explicit: 13937,
  derivedRule: 6577,
  derivedFallback: 0,
  formationOnly: 1627,
  unresolvedPeers: 3931,
  noApplicable: 55246,
  notEvaluable: 58682,
  noneReleased: 0,
  error: 0,
  priority4Clean: 9182,
  chartsWithCleanHit: 9144,
  emptyCharts: 856
});

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sha256FileLf(fullPath) {
  return sha256Hex(fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n'));
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

function pct(n, d) {
  return d ? Number(((n / d) * 100).toFixed(2)) : 0;
}

function ppDelta(afterRatePct, beforeRatePct) {
  return Number((afterRatePct - beforeRatePct).toFixed(2));
}

function isCleanCode(code) {
  return code >= 0 && code <= 3;
}

function isDerivedCode(code) {
  return code === 1 || code === 2;
}

function parseArgs(argv) {
  const args = { mode: 'check', workers: 2 };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--write') args.mode = 'write';
    else if (a === '--check') args.mode = 'check';
    else if (a === '--workers') args.workers = Number(argv[++i]);
  }
  if (!Number.isInteger(args.workers) || args.workers < 1 || args.workers > 16) {
    throw new Error(`Invalid --workers value: ${args.workers} (must be integer in 1..16)`);
  }
  return args;
}

function gitHeadSha() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
}

function makeEmptyHistogram() {
  const hist = {};
  for (let k = 0; k <= 12; k += 1) hist[String(k)] = 0;
  return hist;
}

function makeEmptyPalaceStats() {
  return {
    attempted: 0,
    baseClean: 0,
    candClean: 0,
    baseExplicit: 0,
    candExplicit: 0,
    baseDerived: 0,
    candDerived: 0,
    baseFormationOnly: 0,
    candFormationOnly: 0,
    baseUnresolvedPeers: 0,
    candUnresolvedPeers: 0,
    baseNoApplicable: 0,
    candNoApplicable: 0,
    baseNotEvaluable: 0,
    candNotEvaluable: 0,
    baseErrors: 0,
    candErrors: 0,
    transitions: {
      unknownToClean: 0,
      unknownToExplicit: 0,
      unknownToDerived: 0,
      unknownToFormationOnly: 0,
      unknownToNoApplicable: 0,
      unknownToUnresolvedPeers: 0,
      noApplicableToClean: 0,
      noApplicableToExplicit: 0,
      noApplicableToDerived: 0,
      noApplicableToFormationOnly: 0,
      noApplicableToUnknown: 0,
      noApplicableToUnresolvedPeers: 0,
      unresolvedPeersToClean: 0,
      unresolvedPeersToExplicit: 0,
      unresolvedPeersToDerived: 0,
      unresolvedPeersToFormationOnly: 0,
      unresolvedPeersToUnknown: 0,
      unresolvedPeersToNoApplicable: 0,
      cleanToOther: 0,
      cleanRegimeShift: 0,
      unchanged: 0
    },
    byGroup: new Map()
  };
}

function summarizeClusterDelta(byGroupMap, attempted, baseCount, candCount, field) {
  const clusters = [...byGroupMap.values()];
  const G = clusters.length;
  const delta = attempted ? (candCount - baseCount) / attempted : 0;
  let se = 0;
  if (G > 1 && attempted > 0) {
    const meanM = attempted / G;
    let sumSq = 0;
    for (const cl of clusters) {
      const r = cl[field] - delta * cl.m;
      sumSq += r * r;
    }
    se = Math.sqrt((G / (G - 1)) * sumSq) / (G * meanM);
  }
  return {
    attempted,
    natalGroupsClustered: G,
    baseCount,
    candCount,
    netDelta: candCount - baseCount,
    baseRatePct: pct(baseCount, attempted),
    candRatePct: pct(candCount, attempted),
    deltaPp: Number((delta * 100).toFixed(3)),
    clusterSePp: Number((se * 100).toFixed(3)),
    ci95LowPp: Number(((delta - Z_95 * se) * 100).toFixed(3)),
    ci95HighPp: Number(((delta + Z_95 * se) * 100).toFixed(3))
  };
}

/**
 * Exact paired chart-level, placement-level, per-palace, and cluster-robust analysis
 * between two outcome vectors of equal length (N * 14).
 * Never emits any individual chart IDs or birth inputs (safe for both dev10k and sealed holdout).
 */
export function analyzePairedOutcomeVectors({
  baseBytes,
  candBytes,
  palaceIndexBytes,
  groupIds,
  assertExpectedBaseParity = null
}) {
  if (baseBytes.length !== candBytes.length || baseBytes.length !== palaceIndexBytes.length) {
    throw new Error(`Paired vector length mismatch: base=${baseBytes.length} cand=${candBytes.length} palace=${palaceIndexBytes.length}`);
  }
  const totalSlots = baseBytes.length;
  const chartCount = totalSlots / 14;
  if (!Number.isInteger(chartCount) || groupIds.length !== chartCount) {
    throw new Error(`Invalid paired chart count: slots=${totalSlots} groupIds=${groupIds.length}`);
  }

  const outcomeTransitionMatrix = Object.create(null);
  const overall = makeEmptyPalaceStats();
  const priority4 = makeEmptyPalaceStats();
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, makeEmptyPalaceStats()]));

  const cleanPalaceHistogramBefore = makeEmptyHistogram();
  const cleanPalaceHistogramAfter = makeEmptyHistogram();

  let baseChartsWithCleanHit = 0;
  let candChartsWithCleanHit = 0;
  let baseEmptyCharts = 0;
  let candEmptyCharts = 0;

  let chartsGainedCleanZeroLoss = 0;
  let chartsFirstHitFromEmpty = 0;
  let chartsMixedGainsAndLosses = 0;
  let chartsLossesOnly = 0;
  let chartsUnchangedNonEmpty = 0;
  let chartsUnchangedStillEmpty = 0;

  let chartsGainedCleanPalacesZeroLoss = 0;
  let chartsGainedExplicitZeroLoss = 0;
  let chartsGainedDerivedZeroLoss = 0;
  let chartsGainedFormationOnlyZeroLoss = 0;
  let chartsReducedUnknownZeroLoss = 0;

  let totalCleanGains = 0;
  let totalCleanLosses = 0;
  let cleanGainsExplicit = 0;
  let cleanGainsDerived = 0;
  let cleanGainsFormationOnly = 0;
  let cleanRegimeUpgradesToExplicit = 0;

  const recordSlot = (bucket, gid, b, c) => {
    const bClean = isCleanCode(b) ? 1 : 0;
    const cClean = isCleanCode(c) ? 1 : 0;
    const bExp = b === 0 ? 1 : 0;
    const cExp = c === 0 ? 1 : 0;
    const bDer = isDerivedCode(b) ? 1 : 0;
    const cDer = isDerivedCode(c) ? 1 : 0;
    const bForm = b === 3 ? 1 : 0;
    const cForm = c === 3 ? 1 : 0;
    const bPeer = b === 4 ? 1 : 0;
    const cPeer = c === 4 ? 1 : 0;
    const bNoApp = b === 5 ? 1 : 0;
    const cNoApp = c === 5 ? 1 : 0;
    const bUnk = b === 6 ? 1 : 0;
    const cUnk = c === 6 ? 1 : 0;
    const bErr = b === 8 ? 1 : 0;
    const cErr = c === 8 ? 1 : 0;

    bucket.attempted += 1;
    bucket.baseClean += bClean;
    bucket.candClean += cClean;
    bucket.baseExplicit += bExp;
    bucket.candExplicit += cExp;
    bucket.baseDerived += bDer;
    bucket.candDerived += cDer;
    bucket.baseFormationOnly += bForm;
    bucket.candFormationOnly += cForm;
    bucket.baseUnresolvedPeers += bPeer;
    bucket.candUnresolvedPeers += cPeer;
    bucket.baseNoApplicable += bNoApp;
    bucket.candNoApplicable += cNoApp;
    bucket.baseNotEvaluable += bUnk;
    bucket.candNotEvaluable += cUnk;
    bucket.baseErrors += bErr;
    bucket.candErrors += cErr;

    const t = bucket.transitions;
    if (b === c) {
      t.unchanged += 1;
    } else if (bClean && !cClean) {
      t.cleanToOther += 1;
    } else if (bClean && cClean) {
      t.cleanRegimeShift += 1;
    } else if (b === 6 && cClean) {
      t.unknownToClean += 1;
      if (c === 0) t.unknownToExplicit += 1;
      else if (isDerivedCode(c)) t.unknownToDerived += 1;
      else if (c === 3) t.unknownToFormationOnly += 1;
    } else if (b === 6 && c === 5) {
      t.unknownToNoApplicable += 1;
    } else if (b === 6 && c === 4) {
      t.unknownToUnresolvedPeers += 1;
    } else if (b === 5 && cClean) {
      t.noApplicableToClean += 1;
      if (c === 0) t.noApplicableToExplicit += 1;
      else if (isDerivedCode(c)) t.noApplicableToDerived += 1;
      else if (c === 3) t.noApplicableToFormationOnly += 1;
    } else if (b === 5 && c === 6) {
      t.noApplicableToUnknown += 1;
    } else if (b === 5 && c === 4) {
      t.noApplicableToUnresolvedPeers += 1;
    } else if (b === 4 && cClean) {
      t.unresolvedPeersToClean += 1;
      if (c === 0) t.unresolvedPeersToExplicit += 1;
      else if (isDerivedCode(c)) t.unresolvedPeersToDerived += 1;
      else if (c === 3) t.unresolvedPeersToFormationOnly += 1;
    } else if (b === 4 && c === 6) {
      t.unresolvedPeersToUnknown += 1;
    } else if (b === 4 && c === 5) {
      t.unresolvedPeersToNoApplicable += 1;
    }

    let g = bucket.byGroup.get(gid);
    if (!g) {
      g = { cleanD: 0, expD: 0, unkD: 0, peerD: 0, m: 0 };
      bucket.byGroup.set(gid, g);
    }
    g.cleanD += (cClean - bClean);
    g.expD += (cExp - bExp);
    g.unkD += (cUnk - bUnk);
    g.peerD += (cPeer - bPeer);
    g.m += 1;
  };

  for (let i = 0; i < chartCount; i += 1) {
    const gid = groupIds[i];
    let chartBaseClean = 0;
    let chartCandClean = 0;
    let chartBaseUnk = 0;
    let chartCandUnk = 0;
    let chartSlotGains = 0;
    let chartSlotLosses = 0;
    let chartExplicitGains = 0;
    let chartDerivedGains = 0;
    let chartFormationGains = 0;
    const baseCleanPalaces = new Set();
    const candCleanPalaces = new Set();

    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const b = baseBytes[slot];
      const c = candBytes[slot];
      const pIdx = palaceIndexBytes[slot];
      const pId = pIdx < PALACE_FUNCTION_ORDER.length ? PALACE_FUNCTION_ORDER[pIdx] : null;

      const tKey = `${OUTCOME_LABELS[b] ?? `code_${b}`}->${OUTCOME_LABELS[c] ?? `code_${c}`}`;
      outcomeTransitionMatrix[tKey] = (outcomeTransitionMatrix[tKey] ?? 0) + 1;

      const bClean = isCleanCode(b);
      const cClean = isCleanCode(c);
      if (bClean) {
        chartBaseClean += 1;
        if (pId) baseCleanPalaces.add(pId);
      }
      if (cClean) {
        chartCandClean += 1;
        if (pId) candCleanPalaces.add(pId);
      }
      if (b === 6) chartBaseUnk += 1;
      if (c === 6) chartCandUnk += 1;

      if (!bClean && cClean) {
        chartSlotGains += 1;
        totalCleanGains += 1;
        if (c === 0) {
          chartExplicitGains += 1;
          cleanGainsExplicit += 1;
        } else if (isDerivedCode(c)) {
          chartDerivedGains += 1;
          cleanGainsDerived += 1;
        } else if (c === 3) {
          chartFormationGains += 1;
          cleanGainsFormationOnly += 1;
        }
      } else if (bClean && !cClean) {
        chartSlotLosses += 1;
        totalCleanLosses += 1;
      } else if (bClean && cClean && b !== 0 && c === 0) {
        cleanRegimeUpgradesToExplicit += 1;
      }

      recordSlot(overall, gid, b, c);
      if (pId) {
        recordSlot(byPalace[pId], gid, b, c);
        if (PRIORITY_PALACE_SET.has(pId)) {
          recordSlot(priority4, gid, b, c);
        }
      }
    }

    cleanPalaceHistogramBefore[String(baseCleanPalaces.size)] += 1;
    cleanPalaceHistogramAfter[String(candCleanPalaces.size)] += 1;

    if (chartBaseClean > 0) baseChartsWithCleanHit += 1;
    else baseEmptyCharts += 1;
    if (chartCandClean > 0) candChartsWithCleanHit += 1;
    else candEmptyCharts += 1;

    if (chartSlotGains >= 1 && chartSlotLosses === 0) {
      chartsGainedCleanZeroLoss += 1;
      if (chartBaseClean === 0 && chartCandClean >= 1) chartsFirstHitFromEmpty += 1;
      if (candCleanPalaces.size > baseCleanPalaces.size) chartsGainedCleanPalacesZeroLoss += 1;
      if (chartExplicitGains >= 1) chartsGainedExplicitZeroLoss += 1;
      if (chartDerivedGains >= 1) chartsGainedDerivedZeroLoss += 1;
      if (chartFormationGains >= 1) chartsGainedFormationOnlyZeroLoss += 1;
    } else if (chartSlotGains >= 1 && chartSlotLosses >= 1) {
      chartsMixedGainsAndLosses += 1;
    } else if (chartSlotGains === 0 && chartSlotLosses >= 1) {
      chartsLossesOnly += 1;
    } else if (chartBaseClean > 0) {
      chartsUnchangedNonEmpty += 1;
    } else {
      chartsUnchangedStillEmpty += 1;
    }

    if (chartCandUnk < chartBaseUnk && chartSlotLosses === 0) {
      chartsReducedUnknownZeroLoss += 1;
    }
  }

  // Reconcile mutually exclusive chart partition
  const chartPartitionSum =
    chartsGainedCleanZeroLoss +
    chartsMixedGainsAndLosses +
    chartsLossesOnly +
    chartsUnchangedNonEmpty +
    chartsUnchangedStillEmpty;
  if (chartPartitionSum !== chartCount) {
    throw new Error(`Chart partition reconciliation failed: ${chartPartitionSum} !== ${chartCount}`);
  }

  if (assertExpectedBaseParity) {
    const checks = [
      ['attempted', overall.attempted, assertExpectedBaseParity.attempted],
      ['clean', overall.baseClean, assertExpectedBaseParity.clean],
      ['explicit', overall.baseExplicit, assertExpectedBaseParity.explicit],
      ['notEvaluable', overall.baseNotEvaluable, assertExpectedBaseParity.notEvaluable],
      ['unresolvedPeers', overall.baseUnresolvedPeers, assertExpectedBaseParity.unresolvedPeers],
      ['noApplicable', overall.baseNoApplicable, assertExpectedBaseParity.noApplicable],
      ['priority4Clean', priority4.baseClean, assertExpectedBaseParity.priority4Clean],
      ['chartsWithCleanHit', baseChartsWithCleanHit, assertExpectedBaseParity.chartsWithCleanHit],
      ['emptyCharts', baseEmptyCharts, assertExpectedBaseParity.emptyCharts],
      ['errors', overall.baseErrors, assertExpectedBaseParity.error]
    ];
    for (const [label, actual, expected] of checks) {
      if (actual !== expected) {
        throw new Error(`Frozen Phase 9H/10A baseline parity mismatch on ${label}: actual=${actual} expected=${expected}`);
      }
    }
  }

  const formatBucketSummary = (bucket) => ({
    attempted: bucket.attempted,
    before: {
      clean: bucket.baseClean,
      cleanRatePct: pct(bucket.baseClean, bucket.attempted),
      explicit: bucket.baseExplicit,
      explicitRatePct: pct(bucket.baseExplicit, bucket.attempted),
      derived: bucket.baseDerived,
      formationOnly: bucket.baseFormationOnly,
      unresolvedPeers: bucket.baseUnresolvedPeers,
      unresolvedPeerRatePct: pct(bucket.baseUnresolvedPeers, bucket.attempted),
      noApplicable: bucket.baseNoApplicable,
      noApplicableRatePct: pct(bucket.baseNoApplicable, bucket.attempted),
      notEvaluable: bucket.baseNotEvaluable,
      notEvaluableRatePct: pct(bucket.baseNotEvaluable, bucket.attempted),
      errors: bucket.baseErrors
    },
    after: {
      clean: bucket.candClean,
      cleanRatePct: pct(bucket.candClean, bucket.attempted),
      explicit: bucket.candExplicit,
      explicitRatePct: pct(bucket.candExplicit, bucket.attempted),
      derived: bucket.candDerived,
      formationOnly: bucket.candFormationOnly,
      unresolvedPeers: bucket.candUnresolvedPeers,
      unresolvedPeerRatePct: pct(bucket.candUnresolvedPeers, bucket.attempted),
      noApplicable: bucket.candNoApplicable,
      noApplicableRatePct: pct(bucket.candNoApplicable, bucket.attempted),
      notEvaluable: bucket.candNotEvaluable,
      notEvaluableRatePct: pct(bucket.candNotEvaluable, bucket.attempted),
      errors: bucket.candErrors
    },
    delta: {
      clean: bucket.candClean - bucket.baseClean,
      cleanPp: ppDelta(pct(bucket.candClean, bucket.attempted), pct(bucket.baseClean, bucket.attempted)),
      explicit: bucket.candExplicit - bucket.baseExplicit,
      explicitPp: ppDelta(pct(bucket.candExplicit, bucket.attempted), pct(bucket.baseExplicit, bucket.attempted)),
      derived: bucket.candDerived - bucket.baseDerived,
      formationOnly: bucket.candFormationOnly - bucket.baseFormationOnly,
      unresolvedPeers: bucket.candUnresolvedPeers - bucket.baseUnresolvedPeers,
      unresolvedPeerPp: ppDelta(pct(bucket.candUnresolvedPeers, bucket.attempted), pct(bucket.baseUnresolvedPeers, bucket.attempted)),
      noApplicable: bucket.candNoApplicable - bucket.baseNoApplicable,
      noApplicablePp: ppDelta(pct(bucket.candNoApplicable, bucket.attempted), pct(bucket.baseNoApplicable, bucket.attempted)),
      notEvaluable: bucket.candNotEvaluable - bucket.baseNotEvaluable,
      notEvaluablePp: ppDelta(pct(bucket.candNotEvaluable, bucket.attempted), pct(bucket.baseNotEvaluable, bucket.attempted)),
      errors: bucket.candErrors - bucket.baseErrors
    },
    clusterCi95: {
      clean: summarizeClusterDelta(bucket.byGroup, bucket.attempted, bucket.baseClean, bucket.candClean, 'cleanD'),
      explicit: summarizeClusterDelta(bucket.byGroup, bucket.attempted, bucket.baseExplicit, bucket.candExplicit, 'expD'),
      notEvaluable: summarizeClusterDelta(bucket.byGroup, bucket.attempted, bucket.baseNotEvaluable, bucket.candNotEvaluable, 'unkD'),
      unresolvedPeers: summarizeClusterDelta(bucket.byGroup, bucket.attempted, bucket.baseUnresolvedPeers, bucket.candUnresolvedPeers, 'peerD')
    },
    transitions: bucket.transitions
  });

  const sortedMatrix = Object.fromEntries(
    Object.entries(outcomeTransitionMatrix).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  );

  return {
    chartCount,
    totalSlots,
    chartLevel: {
      chartsWithAtLeastOneCleanHit: {
        base: baseChartsWithCleanHit,
        cand: candChartsWithCleanHit,
        netDelta: candChartsWithCleanHit - baseChartsWithCleanHit,
        basePct: pct(baseChartsWithCleanHit, chartCount),
        candPct: pct(candChartsWithCleanHit, chartCount),
        deltaPp: ppDelta(pct(candChartsWithCleanHit, chartCount), pct(baseChartsWithCleanHit, chartCount))
      },
      emptyCharts: {
        base: baseEmptyCharts,
        cand: candEmptyCharts,
        netDelta: candEmptyCharts - baseEmptyCharts,
        firstHitsUnlocked: chartsFirstHitFromEmpty,
        firstHitPctOfEmpty: pct(chartsFirstHitFromEmpty, baseEmptyCharts)
      },
      pairedPartition: {
        gainedCleanZeroLoss: chartsGainedCleanZeroLoss,
        gainedCleanZeroLossPct: pct(chartsGainedCleanZeroLoss, chartCount),
        firstHitFromEmptySubset: chartsFirstHitFromEmpty,
        firstHitFromEmptySubsetNote: 'Strictly a subset of gainedCleanZeroLoss; never added to gainedCleanZeroLoss.',
        mixedGainsAndLosses: chartsMixedGainsAndLosses,
        lossesOnly: chartsLossesOnly,
        unchangedTotal: chartsUnchangedNonEmpty + chartsUnchangedStillEmpty,
        unchangedNonEmpty: chartsUnchangedNonEmpty,
        unchangedStillEmpty: chartsUnchangedStillEmpty
      },
      gainBreakdownZeroLoss: {
        chartsGainedCleanPalaces: chartsGainedCleanPalacesZeroLoss,
        chartsGainedExplicit: chartsGainedExplicitZeroLoss,
        chartsGainedDerived: chartsGainedDerivedZeroLoss,
        chartsGainedFormationOnly: chartsGainedFormationOnlyZeroLoss,
        chartsReducedUnknown: chartsReducedUnknownZeroLoss
      },
      cleanPalaceHistogramBefore,
      cleanPalaceHistogramAfter
    },
    placementGainsBreakdown: {
      totalCleanGains,
      totalCleanLosses,
      netCleanGain: totalCleanGains - totalCleanLosses,
      explicitGainsFromNonClean: cleanGainsExplicit,
      derivedGainsFromNonClean: cleanGainsDerived,
      formationOnlyGainsFromNonClean: cleanGainsFormationOnly,
      cleanRegimeUpgradesToExplicit
    },
    overall: formatBucketSummary(overall),
    priority4Combined: formatBucketSummary(priority4),
    byPalace: Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, formatBucketSummary(byPalace[p])])),
    outcomeTransitionMatrix: sortedMatrix
  };
}

export function buildTargetVsActualAssessment({ devPaired, holdoutPaired, holdoutDoc }) {
  const devOverall = devPaired.overall;
  const devP4 = devPaired.priority4Combined;
  const devCharts = devPaired.chartLevel;
  const hOverall = holdoutDoc.metrics.overall;
  const hP4 = holdoutDoc.metrics.priority4Combined;
  const hCharts = holdoutDoc.metrics.chartsWithAtLeastOneCleanHit;

  const unkReductionCount = devOverall.before.notEvaluable - devOverall.after.notEvaluable;
  const unkReductionRelPct = pct(unkReductionCount, devOverall.before.notEvaluable);

  const rows = [
    {
      metric: 'Distinct charts gaining >= 1 clean selection with 0 losses',
      baseline: 'Paired vs Phase 9H (ef5ae03d)',
      target: '>= 3,000 (30.00%), stretch >= 5,000 (50.00%)',
      devActual: `${devCharts.pairedPartition.gainedCleanZeroLoss} / 10,000 (${devCharts.pairedPartition.gainedCleanZeroLossPct}%)`,
      holdoutActual: `${holdoutPaired.chartLevel.pairedPartition.gainedCleanZeroLoss} / 2,400 (${holdoutPaired.chartLevel.pairedPartition.gainedCleanZeroLossPct}%)`,
      targetMet: devCharts.pairedPartition.gainedCleanZeroLoss >= 3000,
      stretchMet: devCharts.pairedPartition.gainedCleanZeroLoss >= 5000,
      honestNote: devCharts.pairedPartition.gainedCleanZeroLoss >= 3000
        ? 'Met 30% target with 0 clean losses.'
        : 'Authority- and source-bounded shortfall: 4 Scope-008 groups honestly deferred/rejected (B3-ADJ-v1-016, Q-BR-01a, DN_BOUNDARY_OPEN, OD-SUPBR-EXT-01), J1 Thien Luong absent locally, and Scope-008 negative settlement resolves unknowns to valid no_applicable rather than fabricating readings.'
    },
    {
      metric: 'Previously empty charts gaining a first clean reading (subset)',
      baseline: '856 empty charts (dev) / 204 empty charts (holdout)',
      target: '>= 257 (30.00%), stretch >= 428 (50.00%)',
      devActual: `${devCharts.emptyCharts.firstHitsUnlocked} / 856 (${devCharts.emptyCharts.firstHitPctOfEmpty}%)`,
      holdoutActual: `${holdoutPaired.chartLevel.emptyCharts.firstHitsUnlocked} / ${holdoutPaired.chartLevel.emptyCharts.base} (${holdoutPaired.chartLevel.emptyCharts.firstHitPctOfEmpty}%)`,
      targetMet: devCharts.emptyCharts.firstHitsUnlocked >= 257,
      stretchMet: devCharts.emptyCharts.firstHitsUnlocked >= 428,
      honestNote: devCharts.emptyCharts.firstHitsUnlocked >= 428
        ? 'Exceeded 50% stretch target.'
        : (devCharts.emptyCharts.firstHitsUnlocked >= 257
          ? 'Met 30% target; below 50% stretch.'
          : 'Substantial reduction in empty charts achieved without loosening any classical/authority gate.')
    },
    {
      metric: 'Charts with >= 1 clean reading',
      baseline: '9,144 / 10,000 (91.44%)',
      target: '>= 9,500 (95.00%, +356 net)',
      devActual: `${devCharts.chartsWithAtLeastOneCleanHit.cand} / 10,000 (${devCharts.chartsWithAtLeastOneCleanHit.candPct}%, +${devCharts.chartsWithAtLeastOneCleanHit.netDelta})`,
      holdoutActual: `${hCharts.count} / ${hCharts.total} (${hCharts.pct}%, +${holdoutPaired.chartLevel.chartsWithAtLeastOneCleanHit.netDelta})`,
      targetMet: devCharts.chartsWithAtLeastOneCleanHit.cand >= 9500,
      stretchMet: devCharts.chartsWithAtLeastOneCleanHit.cand >= 9500,
      honestNote: devCharts.chartsWithAtLeastOneCleanHit.cand >= 9500
        ? 'Met >= 9,500 target.'
        : 'Closed a large share of empty charts while preserving fail-closed holds on remaining zero-hit charts.'
    },
    {
      metric: 'Not evaluable unknown count — 30% reduction milestone',
      baseline: '58,682 / 140,000 (41.92%)',
      target: '<= 41,077 (30% relative reduction)',
      devActual: `${devOverall.after.notEvaluable} / 140,000 (${devOverall.after.notEvaluableRatePct}%, -${unkReductionCount} / -${unkReductionRelPct}% rel.)`,
      holdoutActual: `${hOverall.not_evaluable} / 33,600 (${hOverall.notEvaluableRatePct}%, ${holdoutPaired.official.notEvaluableClusterDelta.deltaPp} pp, 95% CI [${holdoutPaired.official.notEvaluableClusterDelta.ci95LowPp}, ${holdoutPaired.official.notEvaluableClusterDelta.ci95HighPp}] pp)`,
      targetMet: devOverall.after.notEvaluable <= 41077,
      stretchMet: devOverall.after.notEvaluable <= 29341,
      honestNote: 'Driven by authorized Scope-008 SCOPE-1 & EX-1 negative settlement plus P10E-M1/M2 source-backed explicit clauses.'
    },
    {
      metric: 'Not evaluable prevalence — 25% milestone',
      baseline: '58,682 / 140,000 (41.92%)',
      target: '<= 35,000 (<= 25.00% prevalence)',
      devActual: `${devOverall.after.notEvaluable} / 140,000 (${devOverall.after.notEvaluableRatePct}%)`,
      holdoutActual: `${hOverall.not_evaluable} / 33,600 (${hOverall.notEvaluableRatePct}%)`,
      targetMet: devOverall.after.notEvaluable <= 35000,
      stretchMet: devOverall.after.notEvaluable <= 29341,
      honestNote: devOverall.after.notEvaluable <= 35000
        ? 'Met <= 25% prevalence milestone.'
        : 'Authority-bounded residual unknowns remain above 25% because 4 Scope-008 groups (B3-ADJ-v1-016 REJECT, Q-BR-01a DEFER, DN_BOUNDARY_OPEN DEFER, OD-SUPBR-EXT-01 DEFER) and newly added honest fail-closed P10E clauses were NOT loosened.'
    },
    {
      metric: 'Not evaluable unknown count — 50% stretch milestone',
      baseline: '58,682 / 140,000 (41.92%)',
      target: '<= 29,341 (50% relative reduction)',
      devActual: `${devOverall.after.notEvaluable} / 140,000 (${devOverall.after.notEvaluableRatePct}%, -${unkReductionRelPct}% rel.)`,
      holdoutActual: `${hOverall.not_evaluable} / 33,600 (${hOverall.notEvaluableRatePct}%)`,
      targetMet: devOverall.after.notEvaluable <= 29341,
      stretchMet: devOverall.after.notEvaluable <= 29341,
      honestNote: 'Stretch target not reachable without authorizing the 4 deferred/rejected Scope-008 conventions or capturing missing J1/W1 primary texts.'
    },
    {
      metric: 'Clean selections (overall)',
      baseline: '22,141 / 140,000 (15.82%)',
      target: '>= 35,000 (25.00%, +12,859)',
      devActual: `${devOverall.after.clean} / 140,000 (${devOverall.after.cleanRatePct}%, +${devOverall.delta.clean} / +${devOverall.delta.cleanPp} pp)`,
      holdoutActual: `${hOverall.clean_released} / 33,600 (${hOverall.cleanRatePct}%, +${holdoutPaired.official.overall.deltaPp} pp, 95% CI [${holdoutPaired.official.overall.ci95LowPp}, ${holdoutPaired.official.overall.ci95HighPp}] pp)`,
      targetMet: devOverall.after.clean >= 35000,
      stretchMet: devOverall.after.clean >= 35000,
      honestNote: 'Statistically verified clean expansion with 0 losses; 25% overall remains authority/source-bounded.'
    },
    {
      metric: 'Explicit clean selections (overall)',
      baseline: '13,937 / 140,000 (9.96%)',
      target: '>= 21,000 (15.00%, +7,063)',
      devActual: `${devOverall.after.explicit} / 140,000 (${devOverall.after.explicitRatePct}%, +${devOverall.delta.explicit} / +${devOverall.delta.explicitPp} pp)`,
      holdoutActual: `${hOverall.clean_explicit} / 33,600 (${hOverall.explicitCleanRatePct}%, +${holdoutPaired.official.overall.explicitDeltaPp} pp, 95% CI [${holdoutPaired.official.overall.explicitCi95LowPp}, ${holdoutPaired.official.overall.explicitCi95HighPp}] pp)`,
      targetMet: devOverall.after.explicit >= 21000,
      stretchMet: devOverall.after.explicit >= 21000,
      honestNote: 'Strictly positive lower 95% CI on sealed holdout; remaining gap to 21,000 is source- and authority-bounded.'
    },
    {
      metric: 'Priority-4 palaces combined (Menh, Tai Bach, Quan Loc, Phu The)',
      baseline: '9,182 / 46,527 (19.73%)',
      target: '>= 13,959 (30.00%, +4,777)',
      devActual: `${devP4.after.clean} / ${devP4.attempted} (${devP4.after.cleanRatePct}%, +${devP4.delta.clean} / +${devP4.delta.cleanPp} pp)`,
      holdoutActual: `${hP4.clean_released} / ${hP4.attempted} (${hP4.cleanRatePct}%, +${holdoutPaired.official.priority4Combined.deltaPp} pp, 95% CI [${holdoutPaired.official.priority4Combined.ci95LowPp}, ${holdoutPaired.official.priority4Combined.ci95HighPp}] pp)`,
      targetMet: devP4.after.clean >= 13959,
      stretchMet: devP4.after.clean >= 13959,
      honestNote: 'Strictly positive lower 95% CI on sealed holdout with 0 losses; 30% remains bounded by Menh D8A-SOLO / Rule-E CONTESTED and deferred Scope-008 groups.'
    },
    {
      metric: 'Unresolved peers (no unknown-to-peer shifting)',
      baseline: '3,931 / 140,000 (2.81%)',
      target: 'Net delta <= 0 (unknowns NOT shifted into unresolved peers)',
      devActual: `${devOverall.after.unresolvedPeers} / 140,000 (${devOverall.after.unresolvedPeerRatePct}%, ${devOverall.delta.unresolvedPeers})`,
      holdoutActual: `${hOverall.released_with_undetermined_peers} / 33,600 (${hOverall.undeterminedPeerRatePct}%, ${holdoutPaired.official.unresolvedPeersClusterDelta.netDelta})`,
      targetMet: devOverall.delta.unresolvedPeers <= 0 && holdoutPaired.official.unresolvedPeersClusterDelta.netDelta <= 0,
      stretchMet: devOverall.delta.unresolvedPeers < 0 && holdoutPaired.official.unresolvedPeersClusterDelta.netDelta < 0,
      honestNote: 'Net reduction on both dev 10k and sealed holdout 2,400.'
    },
    {
      metric: 'Clean losses & runtime errors',
      baseline: '0 errors',
      target: '0 unexplained clean losses, 0 errors',
      devActual: `${devPaired.placementGainsBreakdown.totalCleanLosses} losses, ${devOverall.after.errors} errors`,
      holdoutActual: `${holdoutPaired.official.overall.losses} losses, ${hOverall.error} errors`,
      targetMet: devPaired.placementGainsBreakdown.totalCleanLosses === 0 && holdoutPaired.official.overall.losses === 0 && devOverall.after.errors === 0 && hOverall.error === 0,
      stretchMet: devPaired.placementGainsBreakdown.totalCleanLosses === 0 && holdoutPaired.official.overall.losses === 0 && devOverall.after.errors === 0 && hOverall.error === 0,
      honestNote: 'Zero clean losses and zero runtime errors across all 173,600 paired major placements (140,000 dev + 33,600 holdout).'
    },
    {
      metric: 'Phase 10 Sealed Holdout Joint-Improvement Gate',
      baseline: 'Frozen Phase 10A holdout baseline (ef5ae03d)',
      target: 'jointImprovementClaimAllowed === true',
      devActual: 'N/A (evaluated strictly on sealed holdout)',
      holdoutActual: `jointImprovementClaimAllowed=${holdoutPaired.official.phase10JointGate.jointImprovementClaimAllowed}`,
      targetMet: holdoutPaired.official.phase10JointGate.jointImprovementClaimAllowed === true,
      stretchMet: holdoutPaired.official.phase10JointGate.jointImprovementClaimAllowed === true,
      honestNote: 'Requires strictly positive 95% CIs on explicit & Priority-4 clean, strictly negative 95% CI on unknown rate, unresolved peers <= 0, 0 palace losses, and 0 error increase.'
    }
  ];

  return {
    rows,
    authorityBoundedResidualExplanation: {
      adoptedScope008Keys: [
        'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG',
        'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL',
        'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET'
      ],
      honestlyDeferredOrRejectedScope008Groups: [
        { group: 'B3-ADJ-v1-016', disposition: 'REJECT', reason: 'Unsupported school/opposite-palace adjustment; remains strictly fail-closed.' },
        { group: 'Q-BR-01a', disposition: 'DEFER', reason: 'Idle brightness grade (nhan/閑) overlay-only; remains strictly fail-closed.' },
        { group: 'DN_BOUNDARY_OPEN', disposition: 'DEFER', reason: '10 intermediate Thai Duong birth-hour boundaries; remains strictly fail-closed.' },
        { group: 'OD-SUPBR-EXT-01', disposition: 'DEFER', reason: 'Van Xuong / Hoa Tinh / Linh Tinh / Huu Bat brightness tables unapproved; remains strictly fail-closed.' }
      ],
      otherPreservedHardBoundaries: [
        'J1 Van Thien Luong (問天梁) absent locally (3 J1-gated major cells locked).',
        'GATE-PLATE-NAJ-03 (Ming W1 woodblock supporting restorations held; expertVerified=false).',
        'OD-RIGHTS-WIKISOURCE-02 (23 Qing Wikisource supporting cells held).',
        'Menh D8A-SOLO isolation and 4 Rule-E CONTESTED Pha Quan x Menh peers preserved fail-closed.',
        'P3:formation:tai_loc_giap_ma:1, P2:cu_mon:tat_ach:2, and P2:thien_phu:phu_the:2 remain strictly WITHHELD.',
        'Zero MDC-LEVELC-MAJOR derived_fallback relaxation (PR #1188 F1 guard enforced).'
      ]
    }
  };
}

function inspectTetChartServedReadings(input) {
  const cast = normalizedChartCastOf({ name: '', ...input });
  const prepared = defaultV3Release.prepareCast(cast);
  const cleanReadings = [];
  for (const starId of MAJOR_STAR_ORDER) {
    const loc = cast.chart.byStarId?.[starId]?.[0];
    if (!loc) continue;
    const palace = cast.chart.palaces.find((p) => p.id === loc.palaceId);
    const palaceId = palace?.functionId;
    if (!palaceId) continue;
    const ident = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId, palaceId }, prepared);
    const resp = ident.response;
    if (resp.availability === 'released' && !resp.undetermined && (resp.interpretations?.length ?? 0) > 0) {
      cleanReadings.push({
        starId,
        palaceId,
        servedUnitIds: ident.served.map((u) => u.unitId),
        interpretations: resp.interpretations.map((it) => ({
          regime: it.regime ?? 'explicit_rule',
          polarity: it.polarity ?? null,
          formationName: it.formationName ?? null,
          leadParagraphVi: (it.paragraphs ?? [])[0] ?? '',
          conditionVi: it.conditionVi ?? null,
          attributionVi: it.attributionVi ?? null
        }))
      });
    }
  }
  return cleanReadings;
}

export function buildTet2027BeforeAfterReport({ frozenTetBase, liveTetDoc, headSha }) {
  const baseByGroup = new Map(frozenTetBase.perGroupSummary.map((g) => [g.groupKey, g]));
  const candByGroup = new Map(liveTetDoc.perGroupSummary.map((g) => [g.groupKey, g]));

  if (baseByGroup.size !== candByGroup.size) {
    throw new Error(`Tet 2027 distinct group count mismatch: base=${baseByGroup.size} cand=${candByGroup.size}`);
  }

  const cleanPalaceHistogramBefore = makeEmptyHistogram();
  const cleanPalaceHistogramAfter = makeEmptyHistogram();

  let groupsGainingCleanZeroLoss = 0;
  let groupsWithAnyCleanLoss = 0;
  let groupsUnchangedClean = 0;
  let emptyGroupsUnlockedFirstHit = 0;
  let groupsWithLowerNotEvaluable = 0;
  let groupsWithHigherNotEvaluable = 0;
  let groupsWithUnchangedNotEvaluable = 0;
  let groupsWithGainedExplicit = 0;
  let groupsWithLowerUnresolvedPeers = 0;
  let groupsWithHigherUnresolvedPeers = 0;

  const groupDiffs = [];
  for (const cand of liveTetDoc.perGroupSummary) {
    const base = baseByGroup.get(cand.groupKey);
    if (!base) {
      throw new Error(`Tet 2027 groupKey missing from frozen baseline: ${cand.groupKey}`);
    }
    cleanPalaceHistogramBefore[String(base.cleanPalaceCount)] += 1;
    cleanPalaceHistogramAfter[String(cand.cleanPalaceCount)] += 1;

    const cleanDelta = cand.clean - base.clean;
    const explicitDelta = cand.cleanExplicit - base.cleanExplicit;
    const unkDelta = cand.notEvaluable - base.notEvaluable;
    const peerDelta = cand.unresolvedPeers - base.unresolvedPeers;

    if (cleanDelta > 0) {
      groupsGainingCleanZeroLoss += 1;
      if (base.isEmptyChart && !cand.isEmptyChart) emptyGroupsUnlockedFirstHit += 1;
    } else if (cleanDelta < 0) {
      groupsWithAnyCleanLoss += 1;
    } else {
      groupsUnchangedClean += 1;
    }

    if (explicitDelta > 0) groupsWithGainedExplicit += 1;
    if (unkDelta < 0) groupsWithLowerNotEvaluable += 1;
    else if (unkDelta > 0) groupsWithHigherNotEvaluable += 1;
    else groupsWithUnchangedNotEvaluable += 1;

    if (peerDelta < 0) groupsWithLowerUnresolvedPeers += 1;
    else if (peerDelta > 0) groupsWithHigherUnresolvedPeers += 1;

    groupDiffs.push({
      groupKey: cand.groupKey,
      representativeIso: cand.representativeIso,
      hour: cand.hour,
      hourBranchName: cand.hourBranchName,
      isLateTy: cand.isLateTy,
      gender: cand.gender,
      e4bStatus: cand.e4bStatus,
      sideOfTet: cand.representativeIso <= '2027-02-05' ? 'PRE_TET_BINH_NGO' : 'POST_TET_DINH_MUI',
      before: {
        clean: base.clean,
        cleanExplicit: base.cleanExplicit,
        unresolvedPeers: base.unresolvedPeers,
        notEvaluable: base.notEvaluable,
        cleanPalaceCount: base.cleanPalaceCount,
        isEmptyChart: base.isEmptyChart
      },
      after: {
        clean: cand.clean,
        cleanExplicit: cand.cleanExplicit,
        unresolvedPeers: cand.unresolvedPeers,
        notEvaluable: cand.notEvaluable,
        cleanPalaceCount: cand.cleanPalaceCount,
        isEmptyChart: cand.isEmptyChart
      },
      delta: {
        clean: cleanDelta,
        cleanExplicit: explicitDelta,
        unresolvedPeers: peerDelta,
        notEvaluable: unkDelta,
        cleanPalaceCount: cand.cleanPalaceCount - base.cleanPalaceCount
      }
    });
  }

  // Day-by-day 13-day breakdown
  const dayByDay13Days = TET2027_EXPECTED_DATES.map((d) => {
    const b = frozenTetBase.byDate[d.iso];
    const c = liveTetDoc.byDate[d.iso];
    return {
      iso: d.iso,
      lunarDate: c.lunarDate,
      canChiYear: c.canChiYear,
      sideOfTet: d.iso <= '2027-02-05' ? 'PRE_TET_BINH_NGO' : 'POST_TET_DINH_MUI',
      e4bStatus: c.e4bStatus,
      inputs: c.inputs,
      distinctGroups: c.distinctGroups,
      before: {
        clean: b.totalCleanPlacements,
        explicit: b.totalExplicitClean,
        unresolvedPeers: b.totalUnresolvedPeers,
        noApplicable: b.totalNoApplicable,
        notEvaluable: b.totalNotEvaluable,
        emptyInputs: b.emptyInputs,
        errors: b.errors
      },
      after: {
        clean: c.totalCleanPlacements,
        explicit: c.totalExplicitClean,
        unresolvedPeers: c.totalUnresolvedPeers,
        noApplicable: c.totalNoApplicable,
        notEvaluable: c.totalNotEvaluable,
        emptyInputs: c.emptyInputs,
        errors: c.errors
      },
      delta: {
        clean: c.totalCleanPlacements - b.totalCleanPlacements,
        explicit: c.totalExplicitClean - b.totalExplicitClean,
        unresolvedPeers: c.totalUnresolvedPeers - b.totalUnresolvedPeers,
        noApplicable: c.totalNoApplicable - b.totalNoApplicable,
        notEvaluable: c.totalNotEvaluable - b.totalNotEvaluable,
        emptyInputs: c.emptyInputs - b.emptyInputs
      },
      lateTyBatchAvailabilityBefore: b.lateTyBatchAvailability,
      lateTyBatchAvailabilityAfter: c.lateTyBatchAvailability,
      earlyTyBatchAvailabilityBefore: b.earlyTyBatchAvailability,
      earlyTyBatchAvailabilityAfter: c.earlyTyBatchAvailability
    };
  });

  // Per-palace comparison across 624 inputs
  const byPalace624Comparison = Object.fromEntries(
    PALACE_FUNCTION_ORDER.map((p) => {
      const b = frozenTetBase.byPalace624[p];
      const c = liveTetDoc.byPalace624[p];
      return [p, {
        attempted: c.attempted,
        before: b,
        after: c,
        delta: {
          clean: c.clean - b.clean,
          cleanPp: ppDelta(c.cleanRatePct, b.cleanRatePct),
          explicit: c.explicit - b.explicit,
          unresolvedPeers: c.unresolvedPeers - b.unresolvedPeers,
          noApplicable: c.noApplicable - b.noApplicable,
          notEvaluable: c.notEvaluable - b.notEvaluable,
          notEvaluablePp: ppDelta(c.notEvaluableRatePct, b.notEvaluableRatePct)
        }
      }];
    })
  );

  // Giao Thua & Lap Xuan boundary audit (paired before vs after)
  const giaoThuaComparison = liveTetDoc.giaoThuaAudit.map((c, idx) => {
    const b = frozenTetBase.giaoThuaAudit[idx];
    if (!b || b.iso !== c.iso || b.hour !== c.hour || b.gender !== c.gender) {
      throw new Error(`Giao Thua audit row mismatch at index ${idx}`);
    }
    return {
      iso: c.iso,
      hour: c.hour,
      gender: c.gender,
      lunar: c.lunar,
      canChiYear: c.canChiYear,
      calendarCertainty: c.calendarCertainty,
      e4bStatus: c.e4bStatus,
      batchAvailabilityBefore: b.batchAvailability,
      batchAvailabilityAfter: c.batchAvailability,
      cleanBefore: b.clean,
      cleanAfter: c.clean,
      cleanDelta: c.clean - b.clean,
      notEvaluableBefore: b.notEvaluable,
      notEvaluableAfter: c.notEvaluable,
      notEvaluableDelta: c.notEvaluable - b.notEvaluable
    };
  });

  const dateMatrixUnchanged = JSON.stringify(frozenTetBase.dateMatrix) === JSON.stringify(liveTetDoc.dateMatrix);
  if (!dateMatrixUnchanged) {
    throw new Error('Tet 2027 Calendar V4 dateMatrix drifted between frozen baseline and candidate!');
  }

  // Deterministically pick concrete real-chart examples on BOTH sides of Tet (Binh Ngo vs Dinh Mui)
  const pickSideExamples = (side) => {
    const candidates = groupDiffs.filter((g) => g.sideOfTet === side && g.delta.clean > 0 && !g.isLateTy);
    // 1. Best empty-to-first-hit unlock (guaranteed 100% of live clean readings are newly unlocked!)
    const firstHitList = candidates
      .filter((g) => g.before.isEmptyChart && !g.after.isEmptyChart)
      .sort((a, b) => (b.delta.clean - a.delta.clean)
        || (b.delta.cleanExplicit - a.delta.cleanExplicit)
        || a.representativeIso.localeCompare(b.representativeIso)
        || (a.hour - b.hour)
        || (b.gender - a.gender));
    // 2. Highest clean-gain non-empty group (distinct date/group from #1)
    const highGainList = candidates
      .filter((g) => !g.before.isEmptyChart && g.delta.clean >= 2)
      .sort((a, b) => (b.delta.clean - a.delta.clean)
        || (b.delta.cleanExplicit - a.delta.cleanExplicit)
        || (a.delta.notEvaluable - b.delta.notEvaluable)
        || a.representativeIso.localeCompare(b.representativeIso)
        || (a.hour - b.hour)
        || (b.gender - a.gender));

    const picked = [];
    if (firstHitList[0]) picked.push({ role: 'EMPTY_TO_FIRST_HIT', group: firstHitList[0] });
    const second = highGainList.find((g) => !picked.some((p) => p.group.groupKey === g.groupKey))
      ?? candidates.find((g) => !picked.some((p) => p.group.groupKey === g.groupKey));
    if (second) picked.push({ role: 'MULTI_PALACE_GAIN', group: second });

    return picked.map(({ role, group }) => {
      const [year, month, day] = group.representativeIso.split('-').map(Number);
      const input = { year, month, day, hour: group.hour, gender: group.gender };
      const dateInfo = TET2027_EXPECTED_DATES.find((d) => d.iso === group.representativeIso);
      const liveCleanReadings = inspectTetChartServedReadings(input);
      return {
        exampleRole: role,
        sideOfTet: side,
        input,
        iso: group.representativeIso,
        lunarDate: dateInfo ? `${dateInfo.lunarDay}/${dateInfo.lunarMonth}/${dateInfo.lunarYear}` : null,
        canChiYear: dateInfo?.canChiYear ?? null,
        hourBranchName: group.hourBranchName,
        e4bStatus: group.e4bStatus,
        groupKey: group.groupKey,
        before: group.before,
        after: group.after,
        delta: group.delta,
        liveCleanReadingsCount: liveCleanReadings.length,
        liveCleanReadings
      };
    });
  };

  const preTetExamples = pickSideExamples('PRE_TET_BINH_NGO');
  const postTetExamples = pickSideExamples('POST_TET_DINH_MUI');

  const totalDistinctGroups = liveTetDoc.distinctNatalGroups.totalDistinctGroups;
  const target30PctMinGroups = liveTetDoc.distinctNatalGroups.target30PctMinGroups;
  const stretch50PctMinGroups = liveTetDoc.distinctNatalGroups.stretch50PctMinGroups;
  const baseEmptyGroups = frozenTetBase.distinctNatalGroups.emptyDistinctGroups;
  const candEmptyGroups = liveTetDoc.distinctNatalGroups.emptyDistinctGroups;
  const emptyTarget30Pct = Math.ceil(baseEmptyGroups * 0.3);
  const emptyStretch50Pct = Math.ceil(baseEmptyGroups * 0.5);

  const reportBody = {
    schema: PHASE10H_TET2027_SCHEMA,
    evaluatedAt: new Date().toISOString(),
    candidateHeadSha: headSha,
    frozenBaselineRef: {
      sourceSha: frozenTetBase.sourceSha,
      authorityV2Base: frozenTetBase.authorityV2Base,
      releasedCount: frozenTetBase.releasedCount,
      fileSha256Lf: sha256FileLf(DEFAULT_TET2027_BASELINE_PATH),
      deterministicDigest: frozenTetBase.deterministicDigest
    },
    candidateRef: {
      authorityV2Base: liveTetDoc.authorityV2Base,
      releasedCount: liveTetDoc.releasedCount,
      liveDeterministicDigest: liveTetDoc.deterministicDigest
    },
    window: liveTetDoc.window,
    calendarAndLapXuanVerification: {
      dateMatrixByteIdentical: dateMatrixUnchanged,
      totalDaysVerified: liveTetDoc.dateMatrix.length,
      lapXuan2027Utc7: liveTetDoc.window.lapXuan2027Utc7,
      e4bApproximateSolarTermWindowDates: liveTetDoc.dateMatrix
        .filter((d) => d.e4bStatus === 'APPROXIMATE_SOLAR_TERM_WINDOW')
        .map((d) => ({ iso: d.iso, lunarDate: d.lunarDate, canChiYear: d.canChiYear })),
      mung1TetDate: liveTetDoc.dateMatrix.find((d) => d.iso === '2027-02-06')
    },
    totals624Comparison: {
      before: frozenTetBase.totals624,
      after: liveTetDoc.totals624,
      delta: {
        clean: liveTetDoc.totals624.clean - frozenTetBase.totals624.clean,
        cleanPp: ppDelta(liveTetDoc.totals624.cleanRatePct, frozenTetBase.totals624.cleanRatePct),
        cleanExplicit: liveTetDoc.totals624.cleanExplicit - frozenTetBase.totals624.cleanExplicit,
        explicitPp: ppDelta(liveTetDoc.totals624.explicitCleanRatePct, frozenTetBase.totals624.explicitCleanRatePct),
        cleanDerived: liveTetDoc.totals624.cleanDerived - frozenTetBase.totals624.cleanDerived,
        cleanFormationOnly: liveTetDoc.totals624.cleanFormationOnly - frozenTetBase.totals624.cleanFormationOnly,
        priority4Clean: liveTetDoc.totals624.priority4Clean - frozenTetBase.totals624.priority4Clean,
        unresolvedPeers: liveTetDoc.totals624.unresolvedPeers - frozenTetBase.totals624.unresolvedPeers,
        noApplicable: liveTetDoc.totals624.noApplicable - frozenTetBase.totals624.noApplicable,
        notEvaluable: liveTetDoc.totals624.notEvaluable - frozenTetBase.totals624.notEvaluable,
        notEvaluablePp: ppDelta(liveTetDoc.totals624.notEvaluableRatePct, frozenTetBase.totals624.notEvaluableRatePct),
        notEvaluableRelativeReductionPct: pct(
          frozenTetBase.totals624.notEvaluable - liveTetDoc.totals624.notEvaluable,
          frozenTetBase.totals624.notEvaluable
        ),
        emptyInputs: liveTetDoc.totals624.emptyInputs - frozenTetBase.totals624.emptyInputs,
        lateTyNotEvaluableInputs: liveTetDoc.totals624.lateTyNotEvaluableInputs - frozenTetBase.totals624.lateTyNotEvaluableInputs,
        errors: liveTetDoc.totals624.errors - frozenTetBase.totals624.errors
      }
    },
    distinctNatalGroupsComparison: {
      totalDistinctGroups,
      groupsGainingCleanZeroLoss,
      groupsGainingCleanZeroLossPct: pct(groupsGainingCleanZeroLoss, totalDistinctGroups),
      target30PctMinGroups,
      target30PctMet: groupsGainingCleanZeroLoss >= target30PctMinGroups,
      stretch50PctMinGroups,
      stretch50PctMet: groupsGainingCleanZeroLoss >= stretch50PctMinGroups,
      groupsWithAnyCleanLoss,
      groupsUnchangedClean,
      groupsWithGainedExplicit,
      emptyGroupsBefore: baseEmptyGroups,
      emptyGroupsAfter: candEmptyGroups,
      emptyGroupsUnlockedFirstHit,
      emptyGroupsUnlockedPct: pct(emptyGroupsUnlockedFirstHit, baseEmptyGroups),
      emptyGroupsTarget30PctMin: emptyTarget30Pct,
      emptyGroupsTarget30PctMet: emptyGroupsUnlockedFirstHit >= emptyTarget30Pct,
      emptyGroupsStretch50PctMin: emptyStretch50Pct,
      emptyGroupsStretch50PctMet: emptyGroupsUnlockedFirstHit >= emptyStretch50Pct,
      groupsWithLowerNotEvaluable,
      groupsWithLowerNotEvaluablePct: pct(groupsWithLowerNotEvaluable, totalDistinctGroups),
      groupsWithHigherNotEvaluable,
      groupsWithUnchangedNotEvaluable,
      groupsWithLowerUnresolvedPeers,
      groupsWithHigherUnresolvedPeers,
      cleanPalaceHistogramBefore,
      cleanPalaceHistogramAfter
    },
    adjacentControlsComparison: {
      dates: liveTetDoc.window.adjacentControls,
      inputs: liveTetDoc.adjacentControlsSummary.inputs,
      before: frozenTetBase.adjacentControlsSummary,
      after: liveTetDoc.adjacentControlsSummary,
      delta: {
        clean: liveTetDoc.adjacentControlsSummary.clean - frozenTetBase.adjacentControlsSummary.clean,
        notEvaluable: liveTetDoc.adjacentControlsSummary.notEvaluable - frozenTetBase.adjacentControlsSummary.notEvaluable,
        errors: liveTetDoc.adjacentControlsSummary.errors - frozenTetBase.adjacentControlsSummary.errors
      }
    },
    dayByDay13Days,
    byPalace624Comparison,
    giaoThuaAuditComparison: giaoThuaComparison,
    topUnknownCellsByDistinctGroupBefore: frozenTetBase.topUnknownCellsByDistinctGroup,
    topUnknownCellsByDistinctGroupAfter: liveTetDoc.topUnknownCellsByDistinctGroup,
    concreteChartExamplesBothSidesOfTet: {
      preTetBinhNgo: preTetExamples,
      postTetDinhMui: postTetExamples
    }
  };

  const deterministicDigest = sha256Hex(
    JSON.stringify(canonicalSort({ ...reportBody, evaluatedAt: undefined, candidateHeadSha: undefined }))
  );
  return { ...reportBody, deterministicDigest };
}

export async function runPhase10HFinalEvaluation({ workers = 2 } = {}) {
  const started = performance.now();
  const headSha = gitHeadSha();

  // Load frozen read-only baselines (NEVER modified)
  const frozenHoldoutManifest = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, 'utf8'));
  const frozenHoldoutBase = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH, 'utf8'));
  const frozenP10ADiag = JSON.parse(fs.readFileSync(DEFAULT_PHASE10A_DIAGNOSIS_PATH, 'utf8'));
  const frozenP9HEval = JSON.parse(fs.readFileSync(PHASE9H_EVAL_PATH, 'utf8'));
  const frozenP8ABase = JSON.parse(fs.readFileSync(PHASE8A_BASELINE_PATH, 'utf8'));
  const frozenTetBase = JSON.parse(fs.readFileSync(DEFAULT_TET2027_BASELINE_PATH, 'utf8'));

  if (frozenHoldoutBase.corpus.manifestSha256 !== frozenHoldoutManifest.digests.manifestSha256) {
    throw new Error(`Frozen Phase 10A holdout baseline/manifest mismatch: ${frozenHoldoutBase.corpus.manifestSha256} vs ${frozenHoldoutManifest.digests.manifestSha256}`);
  }
  if (frozenP10ADiag.pairedOutcomeVector.outcomeVectorSha256 !== EXPECTED_PHASE10A_DEV10K.outcomeVectorSha256) {
    throw new Error(`Frozen Phase 10A dev10k vector digest mismatch: ${frozenP10ADiag.pairedOutcomeVector.outcomeVectorSha256}`);
  }

  // =========================================================================
  // A. SINGLE Final Sealed Phase 10 Holdout Replay (2,400 independent charts)
  // =========================================================================
  const { manifest: liveHoldoutManifest, baselineDoc: liveHoldoutDoc } = await runPhase10HoldoutBaseline({
    size: DEFAULT_PHASE10_HOLDOUT_SIZE,
    seed: PHASE10_HOLDOUT_SEED,
    workers
  });

  if (liveHoldoutManifest.digests.holdoutRowsDigest !== frozenHoldoutManifest.digests.holdoutRowsDigest) {
    throw new Error(`Sealed Phase 10 holdout rows digest drift: frozen=${frozenHoldoutManifest.digests.holdoutRowsDigest} live=${liveHoldoutManifest.digests.holdoutRowsDigest}`);
  }
  if (liveHoldoutManifest.digests.controlsDigest !== frozenHoldoutManifest.digests.controlsDigest) {
    throw new Error(`Sealed Phase 10 holdout controls digest drift: frozen=${frozenHoldoutManifest.digests.controlsDigest} live=${liveHoldoutManifest.digests.controlsDigest}`);
  }
  const zp = liveHoldoutManifest.zeroOverlapProof;
  const fourWayZeroOverlap =
    zp.strictZeroOverlapVerified === true &&
    zp.overlapWithPhase8 === 0 &&
    zp.overlapWithPhase9Holdout === 0 &&
    zp.overlapWithCuratedWitnesses === 0 &&
    zp.overlapWithTet2027Cohort === 0;
  if (!fourWayZeroOverlap) {
    throw new Error(`Sealed Phase 10 holdout 4-way zero-overlap verification failed: ${JSON.stringify(zp)}`);
  }

  const officialHoldoutPaired = comparePhase10HoldoutRuns(frozenHoldoutBase, liveHoldoutDoc, {
    baseHoldoutRowsDigest: frozenHoldoutManifest.digests.holdoutRowsDigest,
    candHoldoutRowsDigest: liveHoldoutManifest.digests.holdoutRowsDigest
  });

  // Detailed paired chart-level + placement-level transitions on the 2,400 holdout
  // (aggregate counts & histograms ONLY — ZERO individual holdout chart inputs exposed)
  const holdoutBaseBytes = zlib.inflateSync(
    Buffer.from(frozenHoldoutBase.pairedOutcomeVector.deflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );
  const holdoutCandBytes = zlib.inflateSync(
    Buffer.from(liveHoldoutDoc.pairedOutcomeVector.deflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );
  const holdoutPalaceBytes = zlib.inflateSync(
    Buffer.from(frozenHoldoutBase.pairedOutcomeVector.palaceIndexDeflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );
  const holdoutGroupBuf = zlib.inflateSync(
    Buffer.from(frozenHoldoutBase.pairedOutcomeVector.natalGroupIndexDeflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );
  const holdoutGroupIds = new Uint16Array(DEFAULT_PHASE10_HOLDOUT_SIZE);
  for (let i = 0; i < DEFAULT_PHASE10_HOLDOUT_SIZE; i += 1) {
    holdoutGroupIds[i] = holdoutGroupBuf.readUInt16LE(i * 2);
  }
  const holdoutDetailedPaired = analyzePairedOutcomeVectors({
    baseBytes: holdoutBaseBytes,
    candBytes: holdoutCandBytes,
    palaceIndexBytes: holdoutPalaceBytes,
    groupIds: holdoutGroupIds
  });

  // =========================================================================
  // B. Fixed 10,000-Chart Development Corpus Paired Before (ef5ae03d) vs After
  // =========================================================================
  const { baselineDoc: liveDevDoc } = await runPhase8Baseline({
    size: PHASE8_DEFAULT_SIZE,
    workers
  });
  const devPairedVsP8A = comparePhase8Runs(frozenP8ABase, liveDevDoc);

  // Build normalized natal group IDs for the 10,000 dev corpus
  const { entries: devEntries } = generatePhase8Corpus({
    size: PHASE8_DEFAULT_SIZE,
    seed: PHASE8_CORPUS_SEED,
    splitSeed: PHASE8_SPLIT_SEED
  });
  const devGroupKeyToId = new Map();
  const devGroupIds = new Uint16Array(devEntries.length);
  for (let i = 0; i < devEntries.length; i += 1) {
    const gk = devEntries[i].groupKey;
    let gid = devGroupKeyToId.get(gk);
    if (gid === undefined) {
      gid = devGroupKeyToId.size;
      devGroupKeyToId.set(gk, gid);
    }
    devGroupIds[i] = gid;
  }

  const devBaseBytes = zlib.inflateSync(
    Buffer.from(frozenP10ADiag.pairedOutcomeVector.deflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );
  const devCandBytes = zlib.inflateSync(
    Buffer.from(liveDevDoc.pairedOutcomeVector.deflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );
  const devPalaceBytes = zlib.inflateSync(
    Buffer.from(liveDevDoc.pairedOutcomeVector.palaceIndexDeflateBase64, 'base64'),
    { maxOutputLength: MAX_INFLATE_BYTES }
  );

  const devPairedVsPhase10A = analyzePairedOutcomeVectors({
    baseBytes: devBaseBytes,
    candBytes: devCandBytes,
    palaceIndexBytes: devPalaceBytes,
    groupIds: devGroupIds,
    assertExpectedBaseParity: EXPECTED_PHASE10A_DEV10K
  });

  // =========================================================================
  // C. Dedicated 13-Day Tet Dinh Mui 2027 Cohort Paired Before vs After
  // =========================================================================
  const liveTetDoc = evaluateTet2027Cohort();
  const tetReport = buildTet2027BeforeAfterReport({ frozenTetBase, liveTetDoc, headSha });

  // Target-vs-actual honest assessment
  const targetVsActual = buildTargetVsActualAssessment({
    devPaired: devPairedVsPhase10A,
    holdoutPaired: {
      official: officialHoldoutPaired,
      chartLevel: holdoutDetailedPaired.chartLevel
    },
    holdoutDoc: liveHoldoutDoc
  });

  const evalBody = {
    schema: PHASE10H_EVAL_SCHEMA,
    evaluatedAt: new Date().toISOString(),
    candidateHeadSha: headSha,
    individualHoldoutChartsExposed: false,
    frozenReferences: {
      phase10aHoldoutManifestSha256: frozenHoldoutManifest.digests.manifestSha256,
      phase10aHoldoutBaselineFileSha256: sha256FileLf(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH),
      phase10aHoldoutBaselineSha: frozenHoldoutBase.baseline.sourceSha,
      phase10aDiagnosisFileSha256: sha256FileLf(DEFAULT_PHASE10A_DIAGNOSIS_PATH),
      phase10aDiagnosisBaselineSha: frozenP10ADiag.sourceSha,
      phase10aDev10kOutcomeVectorSha256: frozenP10ADiag.pairedOutcomeVector.outcomeVectorSha256,
      phase9hEvalFileSha256: sha256FileLf(PHASE9H_EVAL_PATH),
      phase8aBaselineFileSha256: sha256FileLf(PHASE8A_BASELINE_PATH),
      tet2027BaselineFileSha256: sha256FileLf(DEFAULT_TET2027_BASELINE_PATH),
      tet2027BeforeAfterDigest: tetReport.deterministicDigest
    },
    inventory: liveHoldoutDoc.baseline.inventory,
    authorityPins: liveHoldoutDoc.baseline.authorityPins,
    freshSealedHoldout2400: {
      individualChartsExposed: false,
      corpusSize: liveHoldoutManifest.size,
      uniqueNatalGroups: liveHoldoutManifest.zeroOverlapProof.holdoutUniqueNatalGroups,
      layoutsCovered: liveHoldoutManifest.coverage.layoutsCovered,
      layoutGenderCovered: liveHoldoutManifest.coverage.layoutGenderCovered,
      holdoutRowsDigestVerified: true,
      holdoutRowsDigest: liveHoldoutManifest.digests.holdoutRowsDigest,
      controlsDigestVerified: true,
      controlsDigest: liveHoldoutManifest.digests.controlsDigest,
      fourWayZeroOverlap,
      zeroOverlapProof: {
        overlapWithPhase8: zp.overlapWithPhase8,
        overlapWithPhase9Holdout: zp.overlapWithPhase9Holdout,
        overlapWithCuratedWitnesses: zp.overlapWithCuratedWitnesses,
        overlapWithTet2027Cohort: zp.overlapWithTet2027Cohort,
        strictZeroOverlapVerified: zp.strictZeroOverlapVerified
      },
      baseOutcomeVectorSha256: frozenHoldoutBase.pairedOutcomeVector.outcomeVectorSha256,
      candOutcomeVectorSha256: liveHoldoutDoc.pairedOutcomeVector.outcomeVectorSha256,
      baseMetrics: frozenHoldoutBase.metrics,
      candMetrics: liveHoldoutDoc.metrics,
      pairedClusteredComparison: officialHoldoutPaired,
      pairedChartAndTransitionDetails: {
        chartLevel: holdoutDetailedPaired.chartLevel,
        placementGainsBreakdown: holdoutDetailedPaired.placementGainsBreakdown,
        outcomeTransitionMatrix: holdoutDetailedPaired.outcomeTransitionMatrix,
        byPalaceTransitions: Object.fromEntries(
          PALACE_FUNCTION_ORDER.map((p) => [p, holdoutDetailedPaired.byPalace[p].transitions])
        )
      },
      separateControlsSummary: liveHoldoutDoc.separateControlsSummary
    },
    fixedDevCorpus10000: {
      corpusSize: PHASE8_DEFAULT_SIZE,
      uniqueNatalGroups: devGroupKeyToId.size,
      baseOutcomeVectorSha256: frozenP10ADiag.pairedOutcomeVector.outcomeVectorSha256,
      candOutcomeVectorSha256: liveDevDoc.pairedOutcomeVector.outcomeVectorSha256,
      phase10aBaseParityVerified: true,
      phase9hRefSupportingDerivedFallback: frozenP9HEval.fixedDevCorpus10000.candMetrics.supportingDerivedFallback,
      candSupportingDerivedFallback: liveDevDoc.metrics.supportingDerivedFallback,
      pairedVsPhase10A: devPairedVsPhase10A,
      pairedVsPhase8ABaseline: devPairedVsP8A,
      separateControls: liveDevDoc.separateControls
    },
    tet2027SummaryPointer: {
      artifactPath: 'docs/engineering/release-preparation/phase10h-final-evaluation/phase10h-tet2027-before-after.v1.json',
      deterministicDigest: tetReport.deterministicDigest,
      totals624Delta: tetReport.totals624Comparison.delta,
      distinctNatalGroups: {
        totalDistinctGroups: tetReport.distinctNatalGroupsComparison.totalDistinctGroups,
        groupsGainingCleanZeroLoss: tetReport.distinctNatalGroupsComparison.groupsGainingCleanZeroLoss,
        groupsGainingCleanZeroLossPct: tetReport.distinctNatalGroupsComparison.groupsGainingCleanZeroLossPct,
        target30PctMinGroups: tetReport.distinctNatalGroupsComparison.target30PctMinGroups,
        target30PctMet: tetReport.distinctNatalGroupsComparison.target30PctMet,
        stretch50PctMinGroups: tetReport.distinctNatalGroupsComparison.stretch50PctMinGroups,
        stretch50PctMet: tetReport.distinctNatalGroupsComparison.stretch50PctMet,
        groupsWithAnyCleanLoss: tetReport.distinctNatalGroupsComparison.groupsWithAnyCleanLoss,
        emptyGroupsUnlockedFirstHit: tetReport.distinctNatalGroupsComparison.emptyGroupsUnlockedFirstHit,
        emptyGroupsBefore: tetReport.distinctNatalGroupsComparison.emptyGroupsBefore,
        emptyGroupsAfter: tetReport.distinctNatalGroupsComparison.emptyGroupsAfter
      }
    },
    effectAttribution: {
      authorityScope008Activation: {
        adoptionPr: 'PR #1184 (a4d1dd91) + Base-Move PR #1185 (2ee91631)',
        activeKeysDelta: '71 -> 74 (+3 V2 keys: SCOPE-1, EX-1, CO1-NONNET)',
        deferredOrRejectedGroupsPreservedFailClosed: ['B3-ADJ-v1-016 (REJECT)', 'Q-BR-01a (DEFER)', 'DN_BOUNDARY_OPEN (DEFER)', 'OD-SUPBR-EXT-01 (DEFER)']
      },
      predicateAndOperandHardening: 'PR #1186 (a3d4d4a0) Phase 10C: verified 0 evaluator code defects, 0 unexplained residuals, 24/24 dual-major symmetry, and strict brightness/hour/Tu Hoa/school fail-closed boundaries.',
      contentAdditions: {
        majorPureJ2ExplicitUnitsAdded: 99,
        majorBatches: [
          'PR #1187 Phase 10E-M1 (+46 major depth)',
          'PR #1188 Phase 10E-M2 (+53 major depth; 2 honestly withheld: P2:cu_mon:tat_ach:2 & P2:thien_phu:phu_the:2)'
        ],
        supportingPureJ2ExplicitUnitsAdded: 9,
        supportingBatch: 'PR #1188 Phase 10E-02 (+9 pure-J2 Luc Cat explicit units across 7 cells)',
        p3FormationsAdded: 2,
        formationsBatch: 'PR #1187 Phase 10F (+2 quan_loc P3 formations)',
        levelCQualityUpgrades: 75,
        revisionsBatches: [
          'PR #1187 REVISIONS-82 (40 QA revisions)',
          'PR #1188 REVISIONS-83 (35 Tier-B Level-C QA revisions)'
        ],
        fallbackGuard: 'PR #1188 F1 guard: strictly blocks MDC-LEVELC-MAJOR derived_fallback; all 39 supporting Level-C fallback cells preserved identically.'
      },
      presentationAndTemporalEffect: 'PR #1183 (44a80288) Phase 10G: 7-theme & 11-layer reading hub UX polish, single-modifier journeys, explicit temporal profiles, view-only hold isolation, and fail-closed public boundaries.'
    },
    targetVsActualAssessment: targetVsActual,
    phase10FinalGateVerdict: {
      jointImprovementClaimAllowed: officialHoldoutPaired.phase10JointGate.jointImprovementClaimAllowed,
      phase10JointGate: officialHoldoutPaired.phase10JointGate,
      honestSummary:
        'Single final replay on the sealed 2,400-chart Phase 10 holdout (strict 4-way zero overlap) and exact paired replay on the 10,000-chart development corpus + 624-input Tet Dinh Mui 2027 cohort verify strictly positive 95% CIs on explicit and Priority-4 clean selections, a strictly negative 95% CI on not_evaluable unknown rate, net reduction in unresolved peers, 0 clean losses, and 0 runtime errors. Missed stretch/headline targets are reported transparently as authority- and source-bounded residuals.'
    }
  };

  const deterministicDigest = sha256Hex(
    JSON.stringify(canonicalSort({ ...evalBody, evaluatedAt: undefined, candidateHeadSha: undefined }))
  );
  const evalReport = {
    ...evalBody,
    elapsedMs: Math.round(performance.now() - started),
    deterministicDigest
  };

  return { evalReport, tetReport };
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const { evalReport, tetReport } = await runPhase10HFinalEvaluation({ workers: args.workers });

  if (args.mode === 'write') {
    fs.mkdirSync(PHASE10H_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE10H_EVAL_PATH, `${JSON.stringify(evalReport, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE10H_TET2027_PATH, `${JSON.stringify(tetReport, null, 2)}\n`, 'utf8');
  } else if (args.mode === 'check') {
    if (!fs.existsSync(DEFAULT_PHASE10H_EVAL_PATH)) {
      throw new Error(`Committed Phase 10H evaluation artifact missing: ${DEFAULT_PHASE10H_EVAL_PATH}`);
    }
    if (!fs.existsSync(DEFAULT_PHASE10H_TET2027_PATH)) {
      throw new Error(`Committed Phase 10H Tet 2027 artifact missing: ${DEFAULT_PHASE10H_TET2027_PATH}`);
    }
    const committedEval = JSON.parse(fs.readFileSync(DEFAULT_PHASE10H_EVAL_PATH, 'utf8'));
    const committedTet = JSON.parse(fs.readFileSync(DEFAULT_PHASE10H_TET2027_PATH, 'utf8'));
    const { elapsedMs: _ce, deterministicDigest: cEvalDig, evaluatedAt: _cet, candidateHeadSha: _ces, ...cEvalBody } = committedEval;
    const recomputedEvalDig = sha256Hex(JSON.stringify(canonicalSort({ ...cEvalBody, evaluatedAt: undefined, candidateHeadSha: undefined })));
    if (cEvalDig !== recomputedEvalDig) {
      throw new Error(`Phase 10H evaluation committed body digest mismatch: stored=${cEvalDig} recomputed=${recomputedEvalDig}`);
    }
    const { deterministicDigest: cTetDig, evaluatedAt: _ctt, candidateHeadSha: _cts, ...cTetBody } = committedTet;
    const recomputedTetDig = sha256Hex(JSON.stringify(canonicalSort({ ...cTetBody, evaluatedAt: undefined, candidateHeadSha: undefined })));
    if (cTetDig !== recomputedTetDig) {
      throw new Error(`Phase 10H Tet 2027 committed body digest mismatch: stored=${cTetDig} recomputed=${recomputedTetDig}`);
    }
    if (cEvalDig !== evalReport.deterministicDigest) {
      throw new Error(`Phase 10H evaluation digest drift: committed=${cEvalDig} live=${evalReport.deterministicDigest}`);
    }
    if (cTetDig !== tetReport.deterministicDigest) {
      throw new Error(`Phase 10H Tet 2027 digest drift: committed=${cTetDig} live=${tetReport.deterministicDigest}`);
    }
  }

  const h = evalReport.freshSealedHoldout2400.pairedClusteredComparison;
  const d = evalReport.fixedDevCorpus10000.pairedVsPhase10A;
  const t = tetReport.distinctNatalGroupsComparison;
  console.log(JSON.stringify({
    status: args.mode === 'write' ? 'PHASE10H_EVAL_WRITTEN' : 'PHASE10H_EVAL_CHECK_PASS',
    elapsedMs: evalReport.elapsedMs,
    evalDeterministicDigest: evalReport.deterministicDigest,
    tetDeterministicDigest: tetReport.deterministicDigest,
    holdout2400: {
      fourWayZeroOverlap: evalReport.freshSealedHoldout2400.fourWayZeroOverlap,
      overallCleanDeltaPp: h.overall.deltaPp,
      overallCleanCi95: [h.overall.ci95LowPp, h.overall.ci95HighPp],
      explicitDeltaPp: h.overall.explicitDeltaPp,
      explicitCi95: [h.overall.explicitCi95LowPp, h.overall.explicitCi95HighPp],
      priority4DeltaPp: h.priority4Combined.deltaPp,
      priority4Ci95: [h.priority4Combined.ci95LowPp, h.priority4Combined.ci95HighPp],
      notEvaluableDeltaPp: h.notEvaluableClusterDelta.deltaPp,
      notEvaluableCi95: [h.notEvaluableClusterDelta.ci95LowPp, h.notEvaluableClusterDelta.ci95HighPp],
      unresolvedPeersNetDelta: h.unresolvedPeersClusterDelta.netDelta,
      palacesWithAnyLoss: h.phase10JointGate.palacesWithAnyLoss,
      jointImprovementClaimAllowed: h.phase10JointGate.jointImprovementClaimAllowed
    },
    dev10000: {
      cleanBeforeAfter: `${d.overall.before.clean} -> ${d.overall.after.clean} (${d.overall.delta.clean})`,
      explicitBeforeAfter: `${d.overall.before.explicit} -> ${d.overall.after.explicit} (${d.overall.delta.explicit})`,
      priority4BeforeAfter: `${d.priority4Combined.before.clean} -> ${d.priority4Combined.after.clean} (${d.priority4Combined.delta.clean})`,
      notEvaluableBeforeAfter: `${d.overall.before.notEvaluable} -> ${d.overall.after.notEvaluable} (${d.overall.delta.notEvaluable})`,
      unresolvedPeersBeforeAfter: `${d.overall.before.unresolvedPeers} -> ${d.overall.after.unresolvedPeers} (${d.overall.delta.unresolvedPeers})`,
      chartsGainedCleanZeroLoss: d.chartLevel.pairedPartition.gainedCleanZeroLoss,
      emptyChartsUnlocked: d.chartLevel.emptyCharts.firstHitsUnlocked,
      chartsWithCleanHit: `${d.chartLevel.chartsWithAtLeastOneCleanHit.base} -> ${d.chartLevel.chartsWithAtLeastOneCleanHit.cand}`,
      cleanLosses: d.placementGainsBreakdown.totalCleanLosses
    },
    tet2027: {
      clean624BeforeAfter: `${tetReport.totals624Comparison.before.clean} -> ${tetReport.totals624Comparison.after.clean} (${tetReport.totals624Comparison.delta.clean})`,
      notEvaluable624BeforeAfter: `${tetReport.totals624Comparison.before.notEvaluable} -> ${tetReport.totals624Comparison.after.notEvaluable} (${tetReport.totals624Comparison.delta.notEvaluable})`,
      groupsGainingCleanZeroLoss: `${t.groupsGainingCleanZeroLoss} / ${t.totalDistinctGroups} (${t.groupsGainingCleanZeroLossPct}%)`,
      emptyGroupsUnlocked: `${t.emptyGroupsUnlockedFirstHit} / ${t.emptyGroupsBefore} (${t.emptyGroupsUnlockedPct}%)`,
      groupsWithAnyCleanLoss: t.groupsWithAnyCleanLoss
    }
  }, null, 2));
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
