#!/usr/bin/env node
// Phase 10A Baseline Reproduction, Phase 8->9 Transition Reconstruction,
// 856 Empty-Chart Trace, 58,682 Unknown Ranking & Scope-008 Feasibility Analysis
// (P10A-01, P10A-02, P10A-03, P10A-05).
//
// Operates strictly on the 10,000-chart development corpus (NEVER touches the sealed Phase 10 holdout).
// Reuses scripts/evaluation/phase9ADiagnosisWorker.mjs read-only without mutating any Phase 9A file.
//
// Usage:
//   node scripts/evaluation/diagnosePhase10A.mjs --write --workers 2
//   node scripts/evaluation/diagnosePhase10A.mjs --check --workers 2
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, defaultV3Release } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  generatePhase8Corpus,
  CORPUS_SEED as PHASE8_CORPUS_SEED,
  SPLIT_SEED as PHASE8_SPLIT_SEED,
  DEFAULT_CORPUS_SIZE as PHASE8_DEFAULT_SIZE,
  PRIORITY_PALACES
} from './phase8Corpus.mjs';
import { MAJOR_STAR_ORDER, DEFAULT_BASELINE_PATH as PHASE8A_BASELINE_PATH } from './evaluatePhase8.mjs';
import { PHASE10A_OUT_DIR, DEFAULT_TET2027_BASELINE_PATH } from './phase10Tet2027Cohort.mjs';
import { DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH } from './phase10Holdout.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE10A_DIAGNOSIS_SCHEMA = 'b3.phase10a-diagnosis-and-transitions/1';
export const DEFAULT_PHASE10A_DIAGNOSIS_PATH = path.join(PHASE10A_OUT_DIR, 'phase10a-diagnosis.v1.json');
export const PHASE9H_EVAL_PATH = path.join(
  REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase9h-final-evaluation', 'phase9h-holdout-and-dev-eval.v1.json'
);
export const PHASE9A_DIAG_PATH = path.join(
  REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase9a-baseline-diagnosis', 'phase9a-diagnosis.v1.json'
);

const PRIORITY_PALACE_SET = new Set(PRIORITY_PALACES);
const OUTCOME_LABELS = [
  'clean_explicit', 'clean_derived_rule', 'clean_derived_fallback', 'clean_formation_only',
  'released_with_undetermined_peers', 'no_applicable', 'not_evaluable', 'none_released', 'error'
];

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

function mergeCountMaps(target, src) {
  for (const [k, v] of Object.entries(src)) target[k] = (target[k] ?? 0) + v;
}

function emptyBucket() {
  return {
    attempted: 0, clean_released: 0, clean_explicit: 0, clean_derived_rule: 0,
    clean_derived_fallback: 0, clean_formation_only: 0, released_with_undetermined_peers: 0,
    no_applicable: 0, not_evaluable: 0, none_released: 0, error: 0
  };
}

function addCode(b, code) {
  b.attempted += 1;
  if (code === 0) { b.clean_released += 1; b.clean_explicit += 1; }
  else if (code === 1) { b.clean_released += 1; b.clean_derived_rule += 1; }
  else if (code === 2) { b.clean_released += 1; b.clean_derived_fallback += 1; }
  else if (code === 3) { b.clean_released += 1; b.clean_formation_only += 1; }
  else if (code === 4) b.released_with_undetermined_peers += 1;
  else if (code === 5) b.no_applicable += 1;
  else if (code === 6) b.not_evaluable += 1;
  else if (code === 7) b.none_released += 1;
  else b.error += 1;
}

function finalizeBucket(b) {
  return {
    ...b,
    cleanRatePct: pct(b.clean_released, b.attempted),
    explicitCleanRatePct: pct(b.clean_explicit, b.attempted),
    notEvaluableRatePct: pct(b.not_evaluable, b.attempted),
    noApplicableRatePct: pct(b.no_applicable, b.attempted),
    undeterminedPeerRatePct: pct(b.released_with_undetermined_peers, b.attempted)
  };
}

function topEntries(map, limit = 30) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}

export async function runPhase10ADiagnosis({ workers = 2 } = {}) {
  const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
  const p9hDoc = JSON.parse(fs.readFileSync(PHASE9H_EVAL_PATH, 'utf8'));
  const p8aDoc = JSON.parse(fs.readFileSync(PHASE8A_BASELINE_PATH, 'utf8'));
  const tetDoc = fs.existsSync(DEFAULT_TET2027_BASELINE_PATH)
    ? JSON.parse(fs.readFileSync(DEFAULT_TET2027_BASELINE_PATH, 'utf8'))
    : null;
  const p10HoldoutManifest = fs.existsSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, 'utf8'))
    : null;
  const p10HoldoutBaseline = fs.existsSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH)
    ? JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_BASELINE_PATH, 'utf8'))
    : null;

  const { entries } = generatePhase8Corpus({
    size: PHASE8_DEFAULT_SIZE,
    seed: PHASE8_CORPUS_SEED,
    splitSeed: PHASE8_SPLIT_SEED
  });

  // Run read-only phase9ADiagnosisWorker across all 10,000 charts
  const workerPath = path.join(SCRIPT_DIR, 'phase9ADiagnosisWorker.mjs');
  const actualWorkers = Math.min(workers, Math.max(1, entries.length));
  const chunkSize = Math.ceil(entries.length / actualWorkers);
  const workerPromises = [];
  for (let w = 0; w < actualWorkers; w += 1) {
    const start = w * chunkSize;
    const end = Math.min(entries.length, start + chunkSize);
    if (start >= end) break;
    const sliceEntries = entries.slice(start, end).map((e) => ({ id: e.id, input: e.input }));
    workerPromises.push(new Promise((resolve, reject) => {
      const worker = new Worker(workerPath, { workerData: { sliceEntries } });
      worker.on('message', (msg) => resolve({ start, end, ...msg }));
      worker.on('error', reject);
      worker.on('exit', (code) => { if (code !== 0) reject(new Error(`worker exit ${code}`)); });
    }));
  }
  const workerResults = (await Promise.all(workerPromises)).sort((a, b) => a.start - b.start);

  const totalSlots = entries.length * 14;
  const outcomeBytes = new Uint8Array(totalSlots);
  const palaceBySlot = new Array(totalSlots);
  const notEvaluableByCause = Object.create(null);
  const notEvaluableBySubCause = Object.create(null);
  const noApplicableByCause = Object.create(null);
  const undetPeerByCause = Object.create(null);
  const byPalaceCause = Object.create(null);
  const conventionBreakdown = Object.create(null);
  const unitReasonVolume = Object.create(null);
  const cellCauseBreakdown = Object.create(null);
  const menhUndetPeers = Object.create(null);
  const thienLuongTaiBach = Object.create(null);

  for (const res of workerResults) {
    const baseSlot = res.start * 14;
    outcomeBytes.set(res.outcomeBytes, baseSlot);
    for (let k = 0; k < res.palaceBySlot.length; k += 1) palaceBySlot[baseSlot + k] = res.palaceBySlot[k];
    mergeCountMaps(notEvaluableByCause, res.notEvaluableByCause);
    mergeCountMaps(notEvaluableBySubCause, res.notEvaluableBySubCause);
    mergeCountMaps(noApplicableByCause, res.noApplicableByCause);
    mergeCountMaps(undetPeerByCause, res.undetPeerByCause);
    mergeCountMaps(byPalaceCause, res.byPalaceCause);
    mergeCountMaps(conventionBreakdown, res.conventionBreakdown);
    mergeCountMaps(unitReasonVolume, res.unitReasonVolume);
    mergeCountMaps(cellCauseBreakdown, res.cellCauseBreakdown);
    mergeCountMaps(menhUndetPeers, res.menhUndetPeers);
    mergeCountMaps(thienLuongTaiBach, res.thienLuongTaiBach);
  }

  const deflateBase64 = zlib.deflateSync(Buffer.from(outcomeBytes), { level: 9 }).toString('base64');
  const outcomeVectorSha256 = sha256Hex(deflateBase64);
  const expectedP9HSha = p9hDoc.fixedDevCorpus10000.candOutcomeVectorSha256;

  // P10A-01: Exact reconciliation
  const overall = emptyBucket();
  const priority4 = emptyBucket();
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyBucket()]));
  const byCell = new Map();
  for (const p of PALACE_FUNCTION_ORDER) {
    for (const s of MAJOR_STAR_ORDER) byCell.set(`${s}|${p}`, emptyBucket());
  }

  let chartsWithClean = 0;
  let chartsWithoutClean = 0;
  const emptyChartIds = [];
  const emptyChartOutcomeCounts = Object.create(null);
  const emptyChartByPalaceUnknown = Object.create(null);
  const cleanPalaceHistogram = Object.create(null);

  for (let i = 0; i < entries.length; i += 1) {
    const cleanPalaces = new Set();
    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const code = outcomeBytes[slot];
      const pId = palaceBySlot[slot];
      const starId = MAJOR_STAR_ORDER[s];
      addCode(overall, code);
      if (pId && byPalace[pId]) {
        addCode(byPalace[pId], code);
        if (PRIORITY_PALACE_SET.has(pId)) addCode(priority4, code);
        addCode(byCell.get(`${starId}|${pId}`), code);
        if (code >= 0 && code <= 3) cleanPalaces.add(pId);
      }
    }
    const cpCount = cleanPalaces.size;
    cleanPalaceHistogram[String(cpCount)] = (cleanPalaceHistogram[String(cpCount)] ?? 0) + 1;
    if (cpCount > 0) chartsWithClean += 1;
    else {
      chartsWithoutClean += 1;
      emptyChartIds.push(entries[i].id);
      for (let s = 0; s < 14; s += 1) {
        const slot = i * 14 + s;
        const code = outcomeBytes[slot];
        const pId = palaceBySlot[slot];
        const lbl = OUTCOME_LABELS[code] ?? `code_${code}`;
        emptyChartOutcomeCounts[lbl] = (emptyChartOutcomeCounts[lbl] ?? 0) + 1;
        if (code === 6 && pId) emptyChartByPalaceUnknown[pId] = (emptyChartByPalaceUnknown[pId] ?? 0) + 1;
      }
    }
  }

  // P10A-02: Reconstruct Phase 8A -> Phase 9H exact 9x9 per-slot transitions + Phase 8E -> Phase 9H exact per-palace & per-cell deltas
  const p8aBytes = zlib.inflateSync(Buffer.from(p8aDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: 2 * 1024 * 1024 });
  const transitionsVsPhase8A = Object.create(null);
  const palaceTransitionsVsPhase8A = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    palaceTransitionsVsPhase8A[p] = {
      noAppToClean: 0, noAppToUnknown: 0, noAppToUndetPeer: 0,
      unknownToClean: 0, unknownToNoApp: 0, unknownToUndetPeer: 0,
      cleanToNonClean: 0, undetPeerToClean: 0, unchanged: 0
    };
  }
  for (let slot = 0; slot < totalSlots; slot += 1) {
    const b = p8aBytes[slot];
    const c = outcomeBytes[slot];
    const pId = palaceBySlot[slot];
    const tKey = `${OUTCOME_LABELS[b]}->${OUTCOME_LABELS[c]}`;
    transitionsVsPhase8A[tKey] = (transitionsVsPhase8A[tKey] ?? 0) + 1;
    if (pId && palaceTransitionsVsPhase8A[pId]) {
      const pt = palaceTransitionsVsPhase8A[pId];
      const bClean = b >= 0 && b <= 3;
      const cClean = c >= 0 && c <= 3;
      if (b === c) pt.unchanged += 1;
      else if (b === 5 && cClean) pt.noAppToClean += 1;
      else if (b === 5 && c === 6) pt.noAppToUnknown += 1;
      else if (b === 5 && c === 4) pt.noAppToUndetPeer += 1;
      else if (b === 6 && cClean) pt.unknownToClean += 1;
      else if (b === 6 && c === 5) pt.unknownToNoApp += 1;
      else if (b === 6 && c === 4) pt.unknownToUndetPeer += 1;
      else if (b === 4 && cClean) pt.undetPeerToClean += 1;
      else if (bClean && !cClean) pt.cleanToNonClean += 1;
    }
  }

  // Exact Phase 8E -> Phase 9H per-palace & top-cell unknown inflow breakdown
  const p8eByPalace = p9hDoc.fixedDevCorpus10000.phase8eRefMetrics.byPalace;
  const phase8eTo9hPalaceDelta = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    const prev = p8eByPalace[p];
    const cur = byPalace[p];
    phase8eTo9hPalaceDelta[p] = {
      cleanDelta: cur.clean_released - prev.clean_released,
      explicitDelta: cur.clean_explicit - prev.clean_explicit,
      noApplicableDelta: cur.no_applicable - prev.no_applicable,
      notEvaluableDelta: cur.not_evaluable - prev.not_evaluable,
      unresolvedPeersDelta: cur.released_with_undetermined_peers - prev.released_with_undetermined_peers,
      currentNotEvaluable: cur.not_evaluable,
      currentUnresolvedPeers: cur.released_with_undetermined_peers
    };
  }

  // Scope-008 exact placement volumes on Phase 9H (from conventionBreakdown + notEvaluableBySubCause)
  const scope008Volumes = {
    SCOPE_1_notEvaluable: conventionBreakdown['not_evaluable|SCOPE-1'] ?? 0,
    SCOPE_1_undetPeer: conventionBreakdown['released_with_undetermined_peers|SCOPE-1'] ?? 0,
    EX_1_notEvaluable: conventionBreakdown['not_evaluable|EX-1'] ?? 0,
    EX_1_undetPeer: conventionBreakdown['released_with_undetermined_peers|EX-1'] ?? 0,
    B3_ADJ_v1_016_notEvaluable: conventionBreakdown['not_evaluable|B3-ADJ-v1-016'] ?? 0,
    B3_ADJ_v1_016_undetPeer: conventionBreakdown['released_with_undetermined_peers|B3-ADJ-v1-016'] ?? 0,
    CO_1_notEvaluable: conventionBreakdown['not_evaluable|CO-1'] ?? 0,
    CO_1_undetPeer: conventionBreakdown['released_with_undetermined_peers|CO-1'] ?? 0,
    Q_BR_01a_notEvaluable: Object.entries(notEvaluableBySubCause).filter(([k]) => k.includes('QBR01A') || k.includes('Q-BR-01a') || k.includes('OVERLAY_ONLY')).reduce((s, [, v]) => s + v, 0),
    DN_BOUNDARY_OPEN_notEvaluable: Object.entries(notEvaluableBySubCause).filter(([k]) => k.includes('DN_BOUNDARY_OPEN')).reduce((s, [, v]) => s + v, 0),
    SUPBR_EXT_notEvaluable: Object.entries(notEvaluableBySubCause).filter(([k]) => k.includes('BRIGHTNESS_UNAPPROVED')).reduce((s, [, v]) => s + v, 0)
  };

  // Rank top 30 unknown cells and top 30 unit drivers
  const topUnknownCells = [...byCell.entries()]
    .map(([cell, b]) => ({ cell, notEvaluable: b.not_evaluable, clean: b.clean_released, noApplicable: b.no_applicable, unresolvedPeers: b.released_with_undetermined_peers, attempted: b.attempted }))
    .sort((a, b) => b.notEvaluable - a.notEvaluable || a.cell.localeCompare(b.cell))
    .slice(0, 35);

  const reportBody = {
    schema: PHASE10A_DIAGNOSIS_SCHEMA,
    sourceSha: headSha,
    authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    releasedCount: defaultV3Release.releasedCount(),
    devCorpusOnly: true,
    sealedHoldoutTouchedDuringDiagnosis: false,
    frozenReferences: {
      phase9hEvalFileSha256: sha256FileLf(PHASE9H_EVAL_PATH),
      phase9aDiagFileSha256: sha256FileLf(PHASE9A_DIAG_PATH),
      phase8aBaselineFileSha256: sha256FileLf(PHASE8A_BASELINE_PATH),
      phase10HoldoutManifestSha256: p10HoldoutManifest?.digests?.manifestSha256 ?? null,
      phase10HoldoutBaselineDigest: p10HoldoutBaseline?.deterministicDigest ?? null,
      tet2027BaselineDigest: tetDoc?.deterministicDigest ?? null
    },
    p10a01Reproduction: {
      attempted: overall.attempted,
      overall: finalizeBucket(overall),
      priority4Combined: finalizeBucket(priority4),
      chartsWithAtLeastOneCleanHit: chartsWithClean,
      chartsWithoutAnyCleanHit: chartsWithoutClean,
      cleanPalaceHistogram,
      outcomeVectorSha256,
      matchesPhase9HOutcomeVector: outcomeVectorSha256 === expectedP9HSha,
      exactPhase9HParity:
        overall.clean_released === 22141
        && overall.clean_explicit === 13937
        && overall.released_with_undetermined_peers === 3931
        && overall.no_applicable === 55246
        && overall.not_evaluable === 58682
        && overall.error === 0
        && chartsWithClean === 9144
        && chartsWithoutClean === 856
    },
    p10a02Transitions: {
      phase8eTo9hPalaceDelta,
      transitionsVsPhase8A,
      palaceTransitionsVsPhase8A
    },
    p10a03UnknownAndEmptyCharts: {
      emptyChartsTotal: chartsWithoutClean,
      emptyChartSampleIds: emptyChartIds.slice(0, 25),
      emptyChartOutcomeCounts,
      emptyChartByPalaceUnknown,
      notEvaluableByCause,
      noApplicableByCause,
      undetPeerByCause,
      topNotEvaluableSubCauses: topEntries(notEvaluableBySubCause, 35),
      conventionBreakdown: topEntries(conventionBreakdown, 40),
      topUnknownCells,
      topUnitReasonDrivers: topEntries(unitReasonVolume, 40),
      menhUnresolvedPeerTopDrivers: topEntries(menhUndetPeers, 25),
      thienLuongTaiBachBreakdown: topEntries(thienLuongTaiBach, 25)
    },
    p10a05Scope008Feasibility: {
      scope008Volumes,
      note: 'Individual convention placement volumes overlap where a single placement has multiple undetermined units or leaves; combined attainable net unknown reduction and chart gains are measured via paired runtime evaluation after Scope-008 activation rather than by summing overlapping buckets.'
    },
    pairedOutcomeVector: {
      encoding: 'zlib-deflate-base64-uint8',
      slots: totalSlots,
      outcomeVectorSha256,
      deflateBase64
    }
  };

  const deterministicDigest = sha256Hex(JSON.stringify(canonicalSort({ ...reportBody, sourceSha: undefined })));
  return { ...reportBody, deterministicDigest };
}

export async function main(argv = process.argv.slice(2)) {
  const mode = argv.includes('--write') ? 'write' : 'check';
  const workersIdx = argv.indexOf('--workers');
  const rawWorkers = workersIdx >= 0 ? Number(argv[workersIdx + 1]) : 2;
  if (!Number.isInteger(rawWorkers) || rawWorkers < 1 || rawWorkers > 16) {
    throw new Error(`Invalid --workers value: ${argv[workersIdx + 1]} (must be integer in 1..16)`);
  }
  const workers = rawWorkers;
  const report = await runPhase10ADiagnosis({ workers });
  if (mode === 'write') {
    fs.mkdirSync(PHASE10A_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE10A_DIAGNOSIS_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  } else {
    const committed = JSON.parse(fs.readFileSync(DEFAULT_PHASE10A_DIAGNOSIS_PATH, 'utf8'));
    if (committed.deterministicDigest !== report.deterministicDigest) {
      throw new Error(`Phase 10A diagnosis drift: ${committed.deterministicDigest} vs ${report.deterministicDigest}`);
    }
  }
  console.log(JSON.stringify({
    status: 'PHASE10A_DIAGNOSIS_OK',
    deterministicDigest: report.deterministicDigest,
    p10a01: {
      exactPhase9HParity: report.p10a01Reproduction.exactPhase9HParity,
      matchesPhase9HOutcomeVector: report.p10a01Reproduction.matchesPhase9HOutcomeVector,
      chartsWithClean: report.p10a01Reproduction.chartsWithAtLeastOneCleanHit,
      chartsEmpty: report.p10a01Reproduction.chartsWithoutAnyCleanHit
    },
    scope008Volumes: report.p10a05Scope008Feasibility.scope008Volumes,
    notEvaluableByCause: report.p10a03UnknownAndEmptyCharts.notEvaluableByCause
  }, null, 2));
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
