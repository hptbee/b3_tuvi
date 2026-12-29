#!/usr/bin/env node
// Phase 10A sealed fresh independent holdout generator & frozen baseline evaluator (P10A-04).
// Reserves 2,400 NEW synthetic COMPUTED charts stratified across all 144 layouts & 288 layout×gender,
// guaranteeing ZERO normalized-natal-group overlap and ZERO input-key overlap with:
//   1. All 10,000 Phase 8 development charts,
//   2. All 2,400 Phase 9 sealed holdout charts,
//   3. All curated witnesses & golden fixtures, and
//   4. All 624 Tết 2027 priority cohort inputs + 96 adjacent controls (2027-01-29 & 2027-02-12).
//
// Pure read-only evaluation tooling: ZERO individual holdout chart inputs exposed in committed JSON.
//
// Usage:
//   node scripts/evaluation/phase10Holdout.mjs --write --workers 2
//   node scripts/evaluation/phase10Holdout.mjs --check --workers 2
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  collectExcludedReferenceSets,
  generatePhase9Holdout,
  runPhase9HoldoutBaseline,
  comparePhase9HoldoutRuns
} from './phase9Holdout.mjs';
import { tet2027ExclusionSets, PHASE10A_OUT_DIR } from './phase10Tet2027Cohort.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE10_HOLDOUT_MANIFEST_SCHEMA = 'b3.phase10a-holdout-manifest/1';
export const PHASE10_HOLDOUT_BASELINE_SCHEMA = 'b3.phase10a-holdout-baseline/1';
export const PHASE10_HOLDOUT_SEED = 'b3-phase10-holdout-v1-20261229';
export const DEFAULT_PHASE10_HOLDOUT_SIZE = 2400;

export const DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH = path.join(
  PHASE10A_OUT_DIR,
  'phase10a-holdout-manifest.v1.json'
);
export const DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH = path.join(
  PHASE10A_OUT_DIR,
  'phase10a-holdout-baseline.v1.json'
);

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

export function collectPhase10ExcludedSets() {
  const baseRef = collectExcludedReferenceSets();
  const p9 = generatePhase9Holdout();
  const tet = tet2027ExclusionSets();

  const phase9GroupKeys = new Set(p9.entries.map((e) => e.groupKey));
  const phase9InputKeys = new Set(p9.entries.map((e) => e.inputKey));

  const combinedCuratedGroupKeys = new Set([
    ...baseRef.curatedGroupKeys,
    ...phase9GroupKeys,
    ...tet.groupKeys
  ]);
  const combinedCuratedInputKeys = new Set([
    ...baseRef.curatedInputKeys,
    ...phase9InputKeys,
    ...tet.inputKeys
  ]);

  return {
    excludedForGenerator: {
      phase8ManifestSha256: baseRef.phase8ManifestSha256,
      phase8ChartCount: baseRef.phase8ChartCount,
      phase8GroupKeys: baseRef.phase8GroupKeys,
      phase8InputKeys: baseRef.phase8InputKeys,
      curatedGroupKeys: combinedCuratedGroupKeys,
      curatedInputKeys: combinedCuratedInputKeys,
      curatedSourceCounts: {
        ...baseRef.curatedSourceCounts,
        phase9SealedHoldout2400: { rawInputs: p9.entries.length, castableInputs: p9.entries.length },
        tet2027PriorityAndControls: { rawInputs: tet.inputKeys.size, castableInputs: tet.inputKeys.size, distinctNatalGroups: tet.groupKeys.size }
      }
    },
    phase9GroupKeys,
    phase9InputKeys,
    tetGroupKeys: tet.groupKeys,
    tetInputKeys: tet.inputKeys,
    baseRef
  };
}

export async function runPhase10HoldoutBaseline({
  size = DEFAULT_PHASE10_HOLDOUT_SIZE,
  seed = PHASE10_HOLDOUT_SEED,
  workers = 2
} = {}) {
  const ex = collectPhase10ExcludedSets();
  const { manifest: rawManifest, baselineDoc: rawBaseline } = await runPhase9HoldoutBaseline({
    size,
    seed,
    workers,
    excluded: ex.excludedForGenerator
  });

  // Independently regenerate the deterministic holdout list to verify 4-way zero overlap
  // (runPhase9HoldoutBaseline does not return raw entries by design to keep the baseline API leak-free).
  const p10Gen = generatePhase9Holdout({ size, seed, excluded: ex.excludedForGenerator });
  let overlapP8 = 0;
  let overlapP9 = 0;
  let overlapCurated = 0;
  let overlapTet = 0;
  for (const e of p10Gen.entries) {
    if (ex.baseRef.phase8GroupKeys.has(e.groupKey) || ex.baseRef.phase8InputKeys.has(e.inputKey)) overlapP8 += 1;
    if (ex.phase9GroupKeys.has(e.groupKey) || ex.phase9InputKeys.has(e.inputKey)) overlapP9 += 1;
    if (ex.baseRef.curatedGroupKeys.has(e.groupKey) || ex.baseRef.curatedInputKeys.has(e.inputKey)) overlapCurated += 1;
    if (ex.tetGroupKeys.has(e.groupKey) || ex.tetInputKeys.has(e.inputKey)) overlapTet += 1;
  }
  const fourWayZeroOverlap = overlapP8 === 0 && overlapP9 === 0 && overlapCurated === 0 && overlapTet === 0;
  if (!fourWayZeroOverlap) {
    throw new Error(`Phase 10 holdout overlap detected: p8=${overlapP8} p9=${overlapP9} curated=${overlapCurated} tet=${overlapTet}`);
  }

  const manifestCore = {
    ...rawManifest,
    schema: PHASE10_HOLDOUT_MANIFEST_SCHEMA,
    sealedForPhase10H: true,
    evaluatorUsePolicy: 'SEALED_FOR_PHASE_10H_ONLY — DO NOT USE FOR PHASE 10A-10G SELECTION, TUNING, OR ITERATIVE DEBUGGING',
    generator: {
      ...rawManifest.generator,
      module: 'scripts/evaluation/phase10Holdout.mjs',
      baseGeneratorModule: 'scripts/evaluation/phase9Holdout.mjs'
    },
    zeroOverlapProof: {
      ...rawManifest.zeroOverlapProof,
      overlapWithPhase8: overlapP8,
      overlapWithPhase9Holdout: overlapP9,
      overlapWithCuratedWitnesses: overlapCurated,
      overlapWithTet2027Cohort: overlapTet,
      phase9HoldoutGroupsExcluded: ex.phase9GroupKeys.size,
      tet2027GroupsExcluded: ex.tetGroupKeys.size,
      strictZeroOverlapVerified: fourWayZeroOverlap
    }
  };
  delete manifestCore.sealedForPhase9H;
  const p10ManifestSha256 = sha256Hex(JSON.stringify(canonicalSort({ ...manifestCore, digests: { ...manifestCore.digests, manifestSha256: undefined } })));
  const manifest = {
    ...manifestCore,
    digests: {
      ...manifestCore.digests,
      manifestSha256: p10ManifestSha256
    }
  };

  const baselineCore = {
    ...rawBaseline,
    schema: PHASE10_HOLDOUT_BASELINE_SCHEMA,
    sealedForPhase10H: true,
    evaluatorUsePolicy: 'SEALED_FOR_PHASE_10H_ONLY — FROZEN PRE-MUTATION BASELINE FOR SINGLE FINAL PHASE 10H REPLAY',
    corpus: {
      ...rawBaseline.corpus,
      manifestSha256: p10ManifestSha256,
      holdoutRowsDigest: manifest.digests.holdoutRowsDigest,
      strictZeroOverlapVerified: fourWayZeroOverlap
    }
  };
  delete baselineCore.sealedForPhase9H;
  delete baselineCore.deterministicDigest;
  const deterministicDigest = sha256Hex(JSON.stringify(canonicalSort({
    ...baselineCore,
    baseline: { ...baselineCore.baseline, sourceSha: undefined }
  })));
  const baselineDoc = { ...baselineCore, deterministicDigest };
  return { manifest, baselineDoc };
}

/**
 * Paired cluster-robust comparison on Phase 10 sealed holdout, adding unknown-rate (not_evaluable, code 6)
 * and unresolved-peer (code 4) 95% CIs on top of comparePhase9HoldoutRuns for the Phase 10 joint-improvement gate.
 */
export function comparePhase10HoldoutRuns(baseDoc, candidateDoc, { baseHoldoutRowsDigest, candHoldoutRowsDigest } = {}) {
  const p9Paired = comparePhase9HoldoutRuns(baseDoc, candidateDoc, { baseHoldoutRowsDigest, candHoldoutRowsDigest });

  const MAX_INFLATE_BYTES = 2 * 1024 * 1024;
  const baseBytes = zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const candBytes = zlib.inflateSync(Buffer.from(candidateDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const groupBuf = zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.natalGroupIndexDeflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const chartCount = baseBytes.length / 14;
  const groupIds = new Uint16Array(chartCount);
  for (let i = 0; i < chartCount; i += 1) groupIds[i] = groupBuf.readUInt16LE(i * 2);

  function clusterRateDelta(predicate) {
    const byGroup = new Map();
    let baseCount = 0;
    let candCount = 0;
    for (let i = 0; i < baseBytes.length; i += 1) {
      const gid = groupIds[Math.floor(i / 14)];
      let g = byGroup.get(gid);
      if (!g) { g = { d: 0, n: 0 }; byGroup.set(gid, g); }
      const b = predicate(baseBytes[i]) ? 1 : 0;
      const c = predicate(candBytes[i]) ? 1 : 0;
      baseCount += b;
      candCount += c;
      g.d += (c - b);
      g.n += 1;
    }
    const N = baseBytes.length;
    const delta = (candCount - baseCount) / N;
    const clusters = [...byGroup.values()];
    const G = clusters.length;
    const meanN = N / G;
    let sumSq = 0;
    for (const cl of clusters) {
      const r = cl.d - delta * cl.n;
      sumSq += r * r;
    }
    const se = G > 1 ? Math.sqrt((G / (G - 1)) * sumSq) / (G * meanN) : 0;
    const z = 1.959963984540054;
    return {
      attempted: N,
      baseCount,
      candCount,
      netDelta: candCount - baseCount,
      deltaPp: Number((delta * 100).toFixed(3)),
      ci95LowPp: Number(((delta - z * se) * 100).toFixed(3)),
      ci95HighPp: Number(((delta + z * se) * 100).toFixed(3))
    };
  }

  const notEvaluable = clusterRateDelta((code) => code === 6);
  const unresolvedPeers = clusterRateDelta((code) => code === 4);

  const jointImprovementClaimAllowed =
    p9Paired.phase9CoverageGate.coverageGainClaimAllowed === true
    && notEvaluable.ci95HighPp < 0
    && unresolvedPeers.netDelta <= 0;

  return {
    ...p9Paired,
    notEvaluableClusterDelta: notEvaluable,
    unresolvedPeersClusterDelta: unresolvedPeers,
    phase10JointGate: {
      overallExplicitCi95StrictlyPositive: p9Paired.phase9CoverageGate.overallExplicitCi95StrictlyPositive,
      priority4CleanCi95StrictlyPositive: p9Paired.phase9CoverageGate.priority4CleanCi95StrictlyPositive,
      unknownRateCi95StrictlyNegative: notEvaluable.ci95HighPp < 0,
      unknownsNotShiftedToUnresolvedPeers: unresolvedPeers.netDelta <= 0,
      palacesWithAnyLoss: p9Paired.phase9CoverageGate.palacesWithAnyLoss,
      errorsIncreased: p9Paired.phase9CoverageGate.errorsIncreased,
      jointImprovementClaimAllowed
    }
  };
}

export async function main(argv = process.argv.slice(2)) {
  const mode = argv.includes('--write') ? 'write' : 'check';
  const workersIdx = argv.indexOf('--workers');
  const rawWorkers = workersIdx >= 0 ? Number(argv[workersIdx + 1]) : 2;
  if (!Number.isInteger(rawWorkers) || rawWorkers < 1 || rawWorkers > 16) {
    throw new Error(`Invalid --workers value: ${argv[workersIdx + 1]} (must be integer in 1..16)`);
  }
  const workers = rawWorkers;

  const { manifest, baselineDoc } = await runPhase10HoldoutBaseline({ workers });
  if (mode === 'write') {
    fs.mkdirSync(PHASE10A_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH, `${JSON.stringify(baselineDoc, null, 2)}\n`, 'utf8');
  } else {
    const cm = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, 'utf8'));
    const cb = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH, 'utf8'));
    if (cm.digests.manifestSha256 !== manifest.digests.manifestSha256) {
      throw new Error(`Phase 10 holdout manifest drift: ${cm.digests.manifestSha256} vs ${manifest.digests.manifestSha256}`);
    }
    if (cb.deterministicDigest !== baselineDoc.deterministicDigest) {
      throw new Error(`Phase 10 holdout baseline drift: ${cb.deterministicDigest} vs ${baselineDoc.deterministicDigest}`);
    }
  }
  console.log(JSON.stringify({
    status: 'PHASE10_HOLDOUT_OK',
    manifestSha256: manifest.digests.manifestSha256,
    holdoutRowsDigest: manifest.digests.holdoutRowsDigest,
    baselineDigest: baselineDoc.deterministicDigest,
    zeroOverlapProof: manifest.zeroOverlapProof,
    coverage: manifest.coverage,
    overall: baselineDoc.metrics.overall,
    priority4: baselineDoc.metrics.priority4Combined,
    chartsWithCleanHit: baselineDoc.metrics.chartsWithAtLeastOneCleanHit
  }, null, 2));
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
