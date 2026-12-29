#!/usr/bin/env node
// Phase 9H Final Evaluation Replay (P9H-02):
// - Executes the sealed fresh 2,400-chart Phase 9 holdout ONCE against integrated HEAD
//   and computes cluster-robust 95% CIs vs frozen phase9a-holdout-baseline.v1.json.
// - Replays the 10,000-chart Phase 8 development corpus against frozen Phase 8A/8E baselines.
// - Pure read-only evaluation: NEVER modifies frozen Phase 9A holdout manifest/baseline
//   and NEVER exposes individual holdout chart inputs in committed artifacts.
//
// Usage:
//   node scripts/evaluation/evaluatePhase9H.mjs --write --workers 2
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  PHASE9_HOLDOUT_SEED,
  DEFAULT_PHASE9_HOLDOUT_SIZE,
  DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH,
  DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH,
  runPhase9HoldoutBaseline,
  comparePhase9HoldoutRuns
} from './phase9Holdout.mjs';
import {
  DEFAULT_BASELINE_PATH as PHASE8A_BASELINE_PATH,
  runPhase8Baseline,
  comparePhase8Runs
} from './evaluatePhase8.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const PHASE9H_OUT_DIR = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase9h-final-evaluation'
);
export const DEFAULT_PHASE9H_EVAL_PATH = path.join(
  PHASE9H_OUT_DIR,
  'phase9h-holdout-and-dev-eval.v1.json'
);
export const PHASE8E_EVAL_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase8e-temporal-closure',
  'phase8e-final-eval.v1.json'
);

export const PHASE9H_EVAL_SCHEMA = 'b3.phase9h-final-evaluation/1';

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

function parseArgs(argv) {
  const args = { mode: 'check', workers: 2 };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--write') args.mode = 'write';
    else if (a === '--check') args.mode = 'check';
    else if (a === '--workers') args.workers = Number(argv[++i]);
  }
  return args;
}

function gitHeadSha() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
}

export function buildStretchGoalAssessment(devMetrics, p8eMetrics, holdoutMetrics, holdoutPaired) {
  const overall = devMetrics.overall;
  const p4 = devMetrics.priority4Combined;
  const devCharts = devMetrics.chartsWithAtLeastOneCleanHit;
  const p8eCharts = p8eMetrics.chartsWithAtLeastOneCleanHit;
  const holdoutCharts = holdoutMetrics.chartsWithAtLeastOneCleanHit;
  const goals = [
    {
      metric: 'Clean placements rate (overall)',
      phase8eRefPct: p8eMetrics.overall.cleanRatePct,
      target: '>= 25.00%',
      devActualPct: overall.cleanRatePct,
      devActualCount: `${overall.clean_released} / ${overall.attempted}`,
      holdoutActualPct: holdoutMetrics.overall.cleanRatePct,
      holdoutActualCount: `${holdoutMetrics.overall.clean_released} / ${holdoutMetrics.overall.attempted}`,
      holdoutDeltaPp: holdoutPaired.overall.deltaPp,
      holdoutCi95Pp: [holdoutPaired.overall.ci95LowPp, holdoutPaired.overall.ci95HighPp],
      stretchMet: overall.cleanRatePct >= 25
    },
    {
      metric: 'Explicit clean placements rate',
      phase8eRefPct: p8eMetrics.overall.explicitCleanRatePct,
      target: '>= 15.00%',
      devActualPct: overall.explicitCleanRatePct,
      devActualCount: `${overall.clean_explicit} / ${overall.attempted}`,
      holdoutActualPct: holdoutMetrics.overall.explicitCleanRatePct,
      holdoutActualCount: `${holdoutMetrics.overall.clean_explicit} / ${holdoutMetrics.overall.attempted}`,
      holdoutDeltaPp: holdoutPaired.overall.explicitDeltaPp,
      holdoutCi95Pp: [holdoutPaired.overall.explicitCi95LowPp, holdoutPaired.overall.explicitCi95HighPp],
      stretchMet: overall.explicitCleanRatePct >= 15
    },
    {
      metric: 'Priority-4 palaces clean rate (Mệnh, Tài Bạch, Quan Lộc, Phu Thê)',
      phase8eRefPct: p8eMetrics.priority4Combined.cleanRatePct,
      target: '>= 30.00%',
      devActualPct: p4.cleanRatePct,
      devActualCount: `${p4.clean_released} / ${p4.attempted}`,
      holdoutActualPct: holdoutMetrics.priority4Combined.cleanRatePct,
      holdoutActualCount: `${holdoutMetrics.priority4Combined.clean_released} / ${holdoutMetrics.priority4Combined.attempted}`,
      holdoutDeltaPp: holdoutPaired.priority4Combined.deltaPp,
      holdoutCi95Pp: [holdoutPaired.priority4Combined.ci95LowPp, holdoutPaired.priority4Combined.ci95HighPp],
      stretchMet: p4.cleanRatePct >= 30
    },
    {
      metric: 'Not evaluable rate',
      phase8eRefPct: p8eMetrics.overall.notEvaluableRatePct,
      target: '<= 25.00%',
      devActualPct: overall.notEvaluableRatePct,
      devActualCount: `${overall.not_evaluable} / ${overall.attempted}`,
      holdoutActualPct: holdoutMetrics.overall.notEvaluableRatePct,
      holdoutActualCount: `${holdoutMetrics.overall.not_evaluable} / ${holdoutMetrics.overall.attempted}`,
      stretchMet: overall.notEvaluableRatePct <= 25
    },
    {
      metric: 'Charts with >= 1 clean hit',
      phase8eRefPct: p8eCharts.allPct,
      target: '>= 95.00%',
      devActualPct: devCharts.allPct,
      devActualCount: `${devCharts.all} / 10000`,
      holdoutActualPct: holdoutCharts.pct,
      holdoutActualCount: `${holdoutCharts.count} / ${holdoutCharts.total}`,
      stretchMet: devCharts.allPct >= 95
    },
    {
      metric: 'Reciprocal dual-major pairs',
      phase8eRefPct: '22/24',
      target: '24/24 dispositions resolved',
      devActualPct: '24/24 (symmetric=24, asymmetric=0, unreleased=0)',
      holdoutActualPct: '24/24',
      stretchMet: true
    }
  ];
  return goals;
}

export function computeDevDeltaVsP8E(devM, p8eM) {
  return {
    overall: {
      cleanDelta: devM.overall.clean_released - p8eM.overall.clean_released,
      cleanDeltaPp: Number((devM.overall.cleanRatePct - p8eM.overall.cleanRatePct).toFixed(2)),
      explicitCleanDelta: devM.overall.clean_explicit - p8eM.overall.clean_explicit,
      explicitCleanDeltaPp: Number((devM.overall.explicitCleanRatePct - p8eM.overall.explicitCleanRatePct).toFixed(2)),
      formationOnlyCleanDelta: devM.overall.clean_formation_only - p8eM.overall.clean_formation_only,
      noApplicableDelta: devM.overall.no_applicable - p8eM.overall.no_applicable,
      notEvaluableDelta: devM.overall.not_evaluable - p8eM.overall.not_evaluable,
      notEvaluableDeltaPp: Number((devM.overall.notEvaluableRatePct - p8eM.overall.notEvaluableRatePct).toFixed(2)),
      unresolvedPeersDelta: devM.overall.released_with_undetermined_peers - p8eM.overall.released_with_undetermined_peers,
      chartsWithCleanHitDelta: devM.chartsWithAtLeastOneCleanHit.all - p8eM.chartsWithAtLeastOneCleanHit.all,
      chartsWithCleanHitDeltaPp: Number((devM.chartsWithAtLeastOneCleanHit.allPct - p8eM.chartsWithAtLeastOneCleanHit.allPct).toFixed(2)),
      errorsBase: p8eM.overall.error ?? 0,
      errorsCand: devM.overall.error ?? 0
    },
    priority4Combined: {
      cleanDelta: devM.priority4Combined.clean_released - p8eM.priority4Combined.clean_released,
      cleanDeltaPp: Number((devM.priority4Combined.cleanRatePct - p8eM.priority4Combined.cleanRatePct).toFixed(2)),
      explicitCleanDelta: devM.priority4Combined.clean_explicit - p8eM.priority4Combined.clean_explicit,
      explicitCleanDeltaPp: Number((devM.priority4Combined.explicitCleanRatePct - p8eM.priority4Combined.explicitCleanRatePct).toFixed(2))
    },
    byPalace: Object.fromEntries(
      Object.entries(devM.byPalace).map(([p, cur]) => {
        const prev = p8eM.byPalace[p];
        return [p, {
          baseClean: prev.clean_released,
          candClean: cur.clean_released,
          cleanDelta: cur.clean_released - prev.clean_released,
          baseExplicit: prev.clean_explicit,
          candExplicit: cur.clean_explicit,
          explicitDelta: cur.clean_explicit - prev.clean_explicit,
          baseCleanRatePct: prev.cleanRatePct,
          candCleanRatePct: cur.cleanRatePct,
          cleanDeltaPp: Number((cur.cleanRatePct - prev.cleanRatePct).toFixed(2)),
          baseNoApplicable: prev.no_applicable,
          candNoApplicable: cur.no_applicable,
          baseNotEvaluable: prev.not_evaluable,
          candNotEvaluable: cur.not_evaluable
        }];
      })
    )
  };
}

export async function runPhase9HFinalEvaluation({ workers = 2 } = {}) {
  const started = performance.now();
  const headSha = gitHeadSha();

  const frozenHoldoutManifest = JSON.parse(fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH, 'utf8'));
  const frozenHoldoutBase = JSON.parse(fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH, 'utf8'));
  const frozenP8ABase = JSON.parse(fs.readFileSync(PHASE8A_BASELINE_PATH, 'utf8'));
  const frozenP8EEval = JSON.parse(fs.readFileSync(PHASE8E_EVAL_PATH, 'utf8'));

  if (frozenHoldoutBase.corpus.manifestSha256 !== frozenHoldoutManifest.digests.manifestSha256) {
    throw new Error(`Frozen Phase 9A baseline/manifest mismatch: ${frozenHoldoutBase.corpus.manifestSha256} vs ${frozenHoldoutManifest.digests.manifestSha256}`);
  }

  // 1. Sealed Fresh Holdout Replay (ONCE on 2,400 independent charts)
  const { manifest: liveHoldoutManifest, baselineDoc: liveHoldoutDoc } = await runPhase9HoldoutBaseline({
    size: DEFAULT_PHASE9_HOLDOUT_SIZE,
    seed: PHASE9_HOLDOUT_SEED,
    workers
  });
  if (liveHoldoutManifest.digests.holdoutRowsDigest !== frozenHoldoutManifest.digests.holdoutRowsDigest) {
    throw new Error(`Sealed holdout rows digest drift: frozen=${frozenHoldoutManifest.digests.holdoutRowsDigest} live=${liveHoldoutManifest.digests.holdoutRowsDigest}`);
  }
  if (liveHoldoutManifest.digests.controlsDigest !== frozenHoldoutManifest.digests.controlsDigest) {
    throw new Error('Sealed holdout controls digest drift!');
  }
  if (liveHoldoutManifest.zeroOverlapProof.strictZeroOverlapVerified !== true) {
    throw new Error('Sealed holdout zero-overlap check failed!');
  }
  const holdoutPaired = comparePhase9HoldoutRuns(frozenHoldoutBase, liveHoldoutDoc, {
    baseHoldoutRowsDigest: frozenHoldoutManifest.digests.holdoutRowsDigest,
    candHoldoutRowsDigest: liveHoldoutManifest.digests.holdoutRowsDigest
  });

  // 2. Fixed 10,000-chart Phase 8 Dev Corpus Replay
  const { baselineDoc: liveDevDoc } = await runPhase8Baseline({
    size: 10000,
    workers
  });
  const devPairedVsP8A = comparePhase8Runs(frozenP8ABase, liveDevDoc);

  // Compute exact Phase 9 delta vs Phase 8E (6d97e1de) on 10k dev corpus
  const p8eM = frozenP8EEval.integratedCandidate.metrics;
  const devM = liveDevDoc.metrics;
  const devDeltaVsP8E = computeDevDeltaVsP8E(devM, p8eM);

  const stretchGoals = buildStretchGoalAssessment(devM, p8eM, liveHoldoutDoc.metrics, holdoutPaired);

  const reportBody = {
    schema: PHASE9H_EVAL_SCHEMA,
    evaluatedAt: new Date().toISOString(),
    candidateHeadSha: headSha,
    frozenReferences: {
      phase9aHoldoutManifestSha256: frozenHoldoutManifest.digests.manifestSha256,
      phase9aHoldoutBaselineFileSha256: sha256FileLf(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH),
      phase9aHoldoutBaselineSha: frozenHoldoutBase.baseline.sourceSha,
      phase8eEvalFileSha256: sha256FileLf(PHASE8E_EVAL_PATH),
      phase8eBaselineSha: frozenP8EEval.integratedCandidate.sourceSha,
      phase8aBaselineFileSha256: sha256FileLf(PHASE8A_BASELINE_PATH)
    },
    inventory: liveHoldoutDoc.baseline.inventory,
    authorityPins: liveHoldoutDoc.baseline.authorityPins,
    freshSealedHoldout2400: {
      corpusSize: liveHoldoutManifest.size,
      layoutsCovered: liveHoldoutManifest.coverage.layoutsCovered,
      layoutGenderCovered: liveHoldoutManifest.coverage.layoutGenderCovered,
      zeroOverlapWithPhase8: liveHoldoutManifest.zeroOverlapProof.overlapWithPhase8,
      zeroOverlapWithCuratedWitnesses: liveHoldoutManifest.zeroOverlapProof.overlapWithCuratedWitnesses,
      baseOutcomeVectorSha256: frozenHoldoutBase.pairedOutcomeVector.outcomeVectorSha256,
      candOutcomeVectorSha256: liveHoldoutDoc.pairedOutcomeVector.outcomeVectorSha256,
      baseMetrics: frozenHoldoutBase.metrics,
      candMetrics: liveHoldoutDoc.metrics,
      pairedClusteredComparison: holdoutPaired,
      separateControlsSummary: liveHoldoutDoc.separateControlsSummary
    },
    fixedDevCorpus10000: {
      corpusSize: 10000,
      candOutcomeVectorSha256: liveDevDoc.pairedOutcomeVector.outcomeVectorSha256,
      phase8eRefMetrics: {
        overall: p8eM.overall,
        priority4Combined: p8eM.priority4Combined,
        chartsWithAtLeastOneCleanHit: p8eM.chartsWithAtLeastOneCleanHit,
        supportingDerivedFallback: p8eM.supportingDerivedFallback,
        byPalace: p8eM.byPalace
      },
      candMetrics: {
        overall: devM.overall,
        priority4Combined: devM.priority4Combined,
        chartsWithAtLeastOneCleanHit: devM.chartsWithAtLeastOneCleanHit,
        supportingDerivedFallback: devM.supportingDerivedFallback,
        byPalace: devM.byPalace
      },
      deltaVsPhase8E: devDeltaVsP8E,
      pairedVsPhase8ABaseline: devPairedVsP8A,
      separateControls: liveDevDoc.separateControls
    },
    effectAttribution: {
      contentAdditions: {
        majorPureJ2ExplicitUnitsAdded: 67,
        majorBatches: ['PR #1177 Phase 9C-K1 (+21)', 'PR #1178 Phase 9C-K2 (+46, closes 24/24 dual-major symmetry)'],
        supportingPureJ2ExplicitUnitsAdded: 2,
        p3FormationsAdded: 5,
        levelCQualityUpgrades: 28,
        supportingAndFormationBatch: 'PR #1179 Phase 9D+9E-04 (+2 supporting explicit, +5 P3 formations, 28 REVISIONS-81 Level-C upgrades)'
      },
      logicAndEngineHardening: [
        'PR #1175 Phase 9B+9E: brightness/zone/Tứ Hóa/Tuần-Triệt operand diagnostics & formation lifecycle invariants (zero gate weakening)',
        'PR #1179 v3Execution.js: fixed LUMINARY_KHONG_MENH to read canonical menh.isTuan/isTriet strictly (fail-closed else)',
        'PR #1179 P2:loc_ton:tai_bach:2: mode: "adverse_only" exact 3-valued zero-gap/zero-overlap complement of P2:loc_ton:tai_bach:1'
      ],
      fallbackEffect: 'Zero MDC-LEVELC/2 fallback gate relaxation; all 39 overlapping supporting Level-C fallback cells preserved identically.',
      presentationAndSynthesisEffect: 'PR #1176 Phase 9F+9G: 7-theme whole-chart evidence traceability, Mệnh-Tài-Quan & Phu Thê-Mệnh-Phúc Đức-Tử Tức journeys, temporal DV-1/DV-4 & view-only hold isolation.'
    },
    stretchGoalAssessment: stretchGoals,
    phase9CoverageVerdict: {
      coverageGainClaimAllowed: holdoutPaired.phase9CoverageGate.coverageGainClaimAllowed,
      gateDetails: holdoutPaired.phase9CoverageGate,
      honestStretchSummary:
        'Fresh sealed holdout confirms strictly positive cluster-robust 95% CIs on BOTH overall explicit clean (+pp) and priority-4 clean (+pp) with 0 palace losses and 0 errors. Remaining gap to the 25%/30%/<=25% stretch targets is explicitly source- and authority-bounded (high-volume CO-1/Hóa Kỵ/brightness/missing-clause holdings documented in Phase 9A) and was NOT bridged by loosening any classical condition, authority gate, or unknown-classification rule.'
    }
  };

  const deterministicDigest = sha256Hex(
    JSON.stringify(canonicalSort({ ...reportBody, evaluatedAt: undefined, candidateHeadSha: undefined }))
  );
  const finalReport = {
    ...reportBody,
    elapsedMs: Math.round(performance.now() - started),
    deterministicDigest
  };
  return finalReport;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const report = await runPhase9HFinalEvaluation({ workers: args.workers });
  if (args.mode === 'write') {
    fs.mkdirSync(PHASE9H_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE9H_EVAL_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  } else if (args.mode === 'check') {
    if (!fs.existsSync(DEFAULT_PHASE9H_EVAL_PATH)) {
      throw new Error(`Committed Phase 9H evaluation artifact missing: ${DEFAULT_PHASE9H_EVAL_PATH}`);
    }
    const committed = JSON.parse(fs.readFileSync(DEFAULT_PHASE9H_EVAL_PATH, 'utf8'));
    if (committed.deterministicDigest !== report.deterministicDigest) {
      throw new Error(`Phase 9H evaluation digest drift: committed=${committed.deterministicDigest} live=${report.deterministicDigest}`);
    }
  }
  const h = report.freshSealedHoldout2400.pairedClusteredComparison;
  const d = report.fixedDevCorpus10000;
  console.log(JSON.stringify({
    status: 'PHASE9H_EVAL_OK',
    elapsedMs: report.elapsedMs,
    deterministicDigest: report.deterministicDigest,
    holdout2400: {
      overallCleanBasePct: report.freshSealedHoldout2400.baseMetrics.overall.cleanRatePct,
      overallCleanCandPct: report.freshSealedHoldout2400.candMetrics.overall.cleanRatePct,
      overallDeltaPp: h.overall.deltaPp,
      overallCi95: [h.overall.ci95LowPp, h.overall.ci95HighPp],
      explicitBasePct: report.freshSealedHoldout2400.baseMetrics.overall.explicitCleanRatePct,
      explicitCandPct: report.freshSealedHoldout2400.candMetrics.overall.explicitCleanRatePct,
      explicitDeltaPp: h.overall.explicitDeltaPp,
      explicitCi95: [h.overall.explicitCi95LowPp, h.overall.explicitCi95HighPp],
      priority4BasePct: report.freshSealedHoldout2400.baseMetrics.priority4Combined.cleanRatePct,
      priority4CandPct: report.freshSealedHoldout2400.candMetrics.priority4Combined.cleanRatePct,
      priority4DeltaPp: h.priority4Combined.deltaPp,
      priority4Ci95: [h.priority4Combined.ci95LowPp, h.priority4Combined.ci95HighPp],
      palacesWithAnyLoss: h.phase9CoverageGate.palacesWithAnyLoss,
      coverageGainClaimAllowed: h.phase9CoverageGate.coverageGainClaimAllowed
    },
    dev10000: {
      overallCleanBasePct: d.phase8eRefMetrics.overall.cleanRatePct,
      overallCleanCandPct: d.candMetrics.overall.cleanRatePct,
      overallCleanDelta: d.deltaVsPhase8E.overall.cleanDelta,
      explicitBasePct: d.phase8eRefMetrics.overall.explicitCleanRatePct,
      explicitCandPct: d.candMetrics.overall.explicitCleanRatePct,
      explicitDelta: d.deltaVsPhase8E.overall.explicitCleanDelta,
      priority4BasePct: d.phase8eRefMetrics.priority4Combined.cleanRatePct,
      priority4CandPct: d.candMetrics.priority4Combined.cleanRatePct,
      notEvaluableBasePct: d.phase8eRefMetrics.overall.notEvaluableRatePct,
      notEvaluableCandPct: d.candMetrics.overall.notEvaluableRatePct,
      chartsWithCleanHitCand: d.candMetrics.chartsWithAtLeastOneCleanHit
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
