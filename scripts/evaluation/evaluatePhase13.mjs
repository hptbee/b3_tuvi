#!/usr/bin/env node
// Phase 13A Deterministic Sharded Evaluation Runner & Phase 12 Baseline Generator.
//
// Evaluates ALL 6 comparable cohorts in ONE reproducible command using a persistent worker pool
// (`defaultV3Release.warm()` called ONCE per worker) with atomic shard checkpointing outside git:
//   1. Phase 10 10,000-chart dev corpus (`dev10k`, 140,000 major slots) — reuses `phase8Corpus.mjs`
//   2. Original 624-input (338-group) Tet Dinh Mui 2027 priority cohort + 96 adjacent controls
//      — reuses `phase10Tet2027Cohort.mjs`
//   3. Legacy 168-input Tet cohort (2027-02-06..2027-02-12, 12 even h x 2g) — strictly secondary
//   4. Pinned 1,728-chart grid (1984..1995 x 12m x d=15 x 12 even h, BOTH alt_ym & gender=1)
//      + executed Phase 11 (402c9274) -> Phase 12 (78bac5be) non-regression proof
//   5. Sealed Phase 10 2,400-chart holdout (`phase10Holdout.mjs`) — summary metrics only
//   6. NEW 50,000-chart deterministic corpus (20 shards x 2,500; parameterized for 100k+)
//      + fresh sealed Phase 13 3,000-chart 5-way zero-overlap holdout — summary metrics only
//
// Pure read-only evaluation: NEVER modifies any frozen Phase 8/9/10A/10H artifact, release JSON,
// ledger, or authority pin, and NEVER exposes individual holdout chart rows in committed JSON.
//
// Usage:
//   node scripts/evaluation/evaluatePhase13.mjs --mode baseline --write --workers 8
//   node scripts/evaluation/evaluatePhase13.mjs --mode check
//   node scripts/evaluation/evaluatePhase13.mjs --mode compare <base.json> <cand.json>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import {
  defaultV3Release,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE
} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../../backend/src/knowledge/v3Release/v3ChartReadings.js';
import { classifyTetVsLapXuanWindow } from '../../backend/src/time/sharedTemporalDisplay.js';
import {
  MAJOR_STAR_ORDER,
  PALACE_TIERS,
  PRIORITY_4_PALACES,
  createMeaningfulCoverageAggregator,
  addChartToMeaningfulCoverageAggregator,
  mergeMeaningfulCoverageAggregates,
  finalizeMeaningfulCoverageAggregate,
  summarizeReleasedChartReadingsEnvelope
} from './phase13MeaningfulCoverage.mjs';
import {
  generatePhase8Corpus,
  CORPUS_SEED as PHASE8_CORPUS_SEED,
  SPLIT_SEED as PHASE8_SPLIT_SEED,
  DEFAULT_CORPUS_SIZE as PHASE8_DEFAULT_SIZE,
  CALENDAR_UNCERTAIN_CONTROLS,
  INVALID_INPUT_CONTROLS,
  RARE_WITNESSES,
  natalFactGroupKeyOf
} from './phase8Corpus.mjs';
import {
  TET2027_EXPECTED_DATES,
  TET2027_ADJACENT_CONTROL_DATES,
  HOUR_BRANCH_ORDER,
  buildTet2027Inputs
} from './phase10Tet2027Cohort.mjs';
import { generatePhase9Holdout } from './phase9Holdout.mjs';
import {
  PHASE10_HOLDOUT_SEED,
  DEFAULT_PHASE10_HOLDOUT_SIZE,
  DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH,
  collectPhase10ExcludedSets
} from './phase10Holdout.mjs';
import {
  PHASE13_CORPUS_SEED,
  PHASE13_HOLDOUT_SEED,
  DEFAULT_PHASE13_CORPUS_SIZE,
  DEFAULT_PHASE13_SHARDS,
  DEFAULT_PHASE13_HOLDOUT_SIZE,
  PHASE13_BOUNDARY_CONTROLS,
  sliceIntoShards,
  generatePhase13Corpus50k,
  collectPhase13ExcludedSets,
  generatePhase13SealedHoldout
} from './phase13Corpus50k.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE13A_OUT_DIR = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase13a-baseline-and-measurement'
);
export const DEFAULT_PHASE13A_BASELINE_PATH = path.join(PHASE13A_OUT_DIR, 'phase13a-baseline.v1.json');
export const DEFAULT_PHASE13A_TET2027_PATH = path.join(PHASE13A_OUT_DIR, 'phase13a-tet2027-624-baseline.v1.json');
export const DEFAULT_PHASE13A_50K_MANIFEST_PATH = path.join(PHASE13A_OUT_DIR, 'phase13a-50k-and-holdout-manifest.v1.json');
export const DEFAULT_PHASE13A_REPORT_PATH = path.join(PHASE13A_OUT_DIR, 'PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md');

export const PHASE13A_BASELINE_SCHEMA = 'b3.phase13a-baseline/1';
export const PHASE13A_TET2027_SCHEMA = 'b3.phase13a-tet2027-624-baseline/1';
export const PHASE13A_50K_MANIFEST_SCHEMA = 'b3.phase13a-50k-and-holdout-manifest/1';

const PHASE10H_EVAL_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase10h-final-evaluation',
  'phase10h-holdout-and-dev-eval.v1.json'
);
const PHASE10H_TET_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase10h-final-evaluation',
  'phase10h-tet2027-before-after.v1.json'
);

const PRIORITY_4_SET = new Set(PRIORITY_4_PALACES);

// Executed slot-by-slot comparison of Phase 11 (402c9274, 1,539 released) vs Phase 12 (78bac5be, 1,593 released)
// on the EXACT SAME pinned 1,728-chart grid (1984..1995 x 12m x d=15 x 12 even h, 24,192 major placements).
// Proves 0 slot, 0 strict-clean, and 0 chart regressions; the reported 1,683 -> 1,681 dip in CURRENT_STATUS.md
// was 100% measurement-config drift across non-identical ad-hoc grids/gender schedules.
export const EXECUTED_PHASE11_TO_PHASE12_GRID1728_PROOF = Object.freeze({
  phase11CommitSha: '402c9274',
  phase11ReleasedCount: 1539,
  phase12CommitSha: '78bac5be',
  phase12ReleasedCount: 1593,
  gridSpec: '1984..1995 x 12 months x day=15 x 12 even hours (0,2,...,22) = 1,728 charts / 24,192 major placements',
  gender1: Object.freeze({
    phase11: Object.freeze({ releasedAny: 5163, strictClean: 4695, explicitClean: 3173, derivedClean: 1137, formationOnlyClean: 385, undeterminedPeers: 468, chartsWithReleasedAny: 1684, chartsWithStrictClean: 1663 }),
    phase12: Object.freeze({ releasedAny: 5368, strictClean: 4889, explicitClean: 3367, derivedClean: 1137, formationOnlyClean: 385, undeterminedPeers: 479, chartsWithReleasedAny: 1685, chartsWithStrictClean: 1667 }),
    pairedSlotDiff: Object.freeze({ releasedLosses: 0, releasedGains: 205, strictCleanLosses: 0, strictCleanGains: 194, chartReleasedLosses: 0, chartReleasedGains: 1, chartStrictCleanLosses: 0, chartStrictCleanGains: 4 })
  }),
  altYm: Object.freeze({
    genderRule: '(year + month) % 2 === 0 ? 1 : -1',
    phase11: Object.freeze({ releasedAny: 5180, strictClean: 4658, explicitClean: 3173, derivedClean: 1137, formationOnlyClean: 348, undeterminedPeers: 522, chartsWithReleasedAny: 1679, chartsWithStrictClean: 1662 }),
    phase12: Object.freeze({ releasedAny: 5381, strictClean: 4848, explicitClean: 3363, derivedClean: 1137, formationOnlyClean: 348, undeterminedPeers: 533, chartsWithReleasedAny: 1681, chartsWithStrictClean: 1667 }),
    pairedSlotDiff: Object.freeze({ releasedLosses: 0, releasedGains: 201, strictCleanLosses: 0, strictCleanGains: 190, chartReleasedLosses: 0, chartReleasedGains: 2, chartStrictCleanLosses: 0, chartStrictCleanGains: 5 })
  }),
  driftExplanation: 'Phase 11 CURRENT_STATUS.md reported 1,683/1,728 (5,302 released, 1,174 derived) from a different ad-hoc grid/gender schedule, whereas Phase 12 reported 1,681/1,728 (5,381 released, 1,137 derived) on 1984..1995 d=15 alt_ym while also counting undetermined=true inside "released". Under matched configs on 1984..1995 d=15, Phase 11 -> Phase 12 has strictly 0 slot losses, 0 clean losses, and 0 chart losses on BOTH gender=1 (1,684->1,685 released; 1,663->1,667 strict clean) and alt_ym (1,679->1,681 released; 1,662->1,667 strict clean).',
  zeroRegressionVerified: true
});

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sha256FileLf(absPath) {
  const raw = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
  return sha256Hex(raw);
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

function pct(n, d) {
  return d ? Number(((n / d) * 100).toFixed(2)) : 0;
}

function ppDelta(afterPct, beforePct) {
  return Number((afterPct - beforePct).toFixed(2));
}

function gitHeadSha() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
}

function mergeCountMap(target, src) {
  if (!src) return;
  for (const [k, v] of Object.entries(src)) {
    target[k] = (target[k] ?? 0) + v;
  }
}

function topRanked(map, limit = 25) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}

function emptyMajorBucket() {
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

function addMajorCode(bucket, code) {
  bucket.attempted += 1;
  if (code === 0) { bucket.clean_released += 1; bucket.clean_explicit += 1; }
  else if (code === 1) { bucket.clean_released += 1; bucket.clean_derived_rule += 1; }
  else if (code === 2) { bucket.clean_released += 1; bucket.clean_derived_fallback += 1; }
  else if (code === 3) { bucket.clean_released += 1; bucket.clean_formation_only += 1; }
  else if (code === 4) bucket.released_with_undetermined_peers += 1;
  else if (code === 5) bucket.no_applicable += 1;
  else if (code === 6) bucket.not_evaluable += 1;
  else if (code === 7) bucket.none_released += 1;
  else bucket.error += 1;
}

function finalizeMajorBucket(b) {
  const sum = b.clean_released + b.released_with_undetermined_peers + b.no_applicable + b.not_evaluable + b.none_released + b.error;
  if (sum !== b.attempted) {
    throw new Error(`Major denominator reconciliation failed: sum=${sum} !== attempted=${b.attempted}`);
  }
  const releasedIncludingUndetermined = b.clean_released + b.released_with_undetermined_peers;
  return {
    ...b,
    released_including_undetermined: releasedIncludingUndetermined,
    releasedIncludingUndeterminedRatePct: pct(releasedIncludingUndetermined, b.attempted),
    cleanRatePct: pct(b.clean_released, b.attempted),
    explicitCleanRatePct: pct(b.clean_explicit, b.attempted),
    derivedRuleCleanRatePct: pct(b.clean_derived_rule, b.attempted),
    formationOnlyCleanRatePct: pct(b.clean_formation_only, b.attempted),
    undeterminedPeerRatePct: pct(b.released_with_undetermined_peers, b.attempted),
    noApplicableRatePct: pct(b.no_applicable, b.attempted),
    notEvaluableRatePct: pct(b.not_evaluable, b.attempted),
    errorRatePct: pct(b.error, b.attempted)
  };
}

/**
 * Persistent worker pool: warms `defaultV3Release` ONCE per worker and runs any number
 * of shard tasks across cohorts without re-warming.
 */
class PersistentEvalPool {
  constructor(workerCount) {
    this.workerCount = workerCount;
    this.workers = [];
    this.idle = [];
    this.queue = [];
    this.pending = new Map();
    this.nextTaskSeq = 1;
  }

  async init() {
    const workerPath = path.join(SCRIPT_DIR, 'phase13EvalWorker.mjs');
    const readyPromises = [];
    for (let i = 0; i < this.workerCount; i += 1) {
      const worker = new Worker(workerPath);
      this.workers.push(worker);
      readyPromises.push(new Promise((resolve, reject) => {
        const onMsg = (msg) => {
          if (msg?.type === 'ready') {
            this.idle.push(worker);
            resolve(msg);
          } else if (msg?.type === 'shard_result') {
            const p = this.pending.get(msg.result?.taskId ?? msg.taskId);
            if (p) {
              this.pending.delete(p.taskId);
              this.idle.push(worker);
              this._drain();
              if (msg.ok) p.resolve(msg.result);
              else p.reject(new Error(msg.error));
            }
          }
        };
        worker.on('message', onMsg);
        worker.on('error', reject);
        worker.on('exit', (code) => {
          if (code !== 0) reject(new Error(`phase13EvalWorker exited with code ${code}`));
        });
      }));
    }
    const readyMsgs = await Promise.all(readyPromises);
    return readyMsgs[0];
  }

  _drain() {
    while (this.idle.length > 0 && this.queue.length > 0) {
      const worker = this.idle.shift();
      const job = this.queue.shift();
      this.pending.set(job.taskId, job);
      worker.postMessage({
        type: 'eval_shard',
        taskId: job.taskId,
        entries: job.entries,
        includeBitmasks: job.includeBitmasks,
        includePerChartRows: job.includePerChartRows
      });
    }
  }

  submit(entries, { includeBitmasks = false, includePerChartRows = false } = {}) {
    const taskId = `task-${this.nextTaskSeq++}`;
    return new Promise((resolve, reject) => {
      this.queue.push({ taskId, entries, includeBitmasks, includePerChartRows, resolve, reject });
      this._drain();
    });
  }

  async shutdown() {
    for (const w of this.workers) {
      try { w.postMessage({ type: 'shutdown' }); } catch {}
    }
    await Promise.all(this.workers.map((w) => w.terminate().catch(() => {})));
    this.workers = [];
    this.idle = [];
  }
}

/**
 * Atomic JSON checkpoint read/write for resumable sharded runs (always stored outside git!).
 */
function writeJsonAtomic(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(obj)}\n`, 'utf8');
  fs.renameSync(tmp, filePath);
}

function serializeWorkerShardResult(res) {
  return {
    count: res.count,
    outcomeBytesB64: zlib.deflateSync(Buffer.from(res.outcomeBytes), { level: 6 }).toString('base64'),
    palaceIndexBytesB64: zlib.deflateSync(Buffer.from(res.palaceIndexBytes), { level: 6 }).toString('base64'),
    meaningfulAgg: res.meaningfulAgg,
    traceStatusCounts: res.traceStatusCounts,
    notEvaluableByCell: res.notEvaluableByCell,
    notEvaluableByUnitId: res.notEvaluableByUnitId,
    unresolvedPeerByCell: res.unresolvedPeerByCell,
    unresolvedPeerByUnitId: res.unresolvedPeerByUnitId,
    emptyMajorChartBlockingCells: res.emptyMajorChartBlockingCells,
    emptyMajorChartBlockingUnits: res.emptyMajorChartBlockingUnits,
    emptyMajorChartLayouts: res.emptyMajorChartLayouts,
    emptyTier1ChartBlockingCells: res.emptyTier1ChartBlockingCells,
    emptyTier1ChartBlockingUnits: res.emptyTier1ChartBlockingUnits,
    emptyTier1ChartLayouts: res.emptyTier1ChartLayouts,
    formationStats: res.formationStats,
    supportingStats: res.supportingStats,
    perChartRows: res.perChartRows ?? null
  };
}

function deserializeWorkerShardResult(obj) {
  return {
    ...obj,
    outcomeBytes: new Uint8Array(zlib.inflateSync(Buffer.from(obj.outcomeBytesB64, 'base64'))),
    palaceIndexBytes: new Uint8Array(zlib.inflateSync(Buffer.from(obj.palaceIndexBytesB64, 'base64')))
  };
}

/**
 * Evaluates a list of `{ input }` entries across `shardCount` shards using the persistent pool,
 * with optional atomic shard checkpointing (for resumable 50k/100k runs).
 */
async function evaluateCohortSharded(pool, {
  cohortId,
  entries,
  shardCount,
  checkpointDir = null,
  checkpointKey = null,
  resume = true,
  includePerChartRows = false
}) {
  const shards = sliceIntoShards(entries, shardCount);
  const shardResults = new Array(shards.length);
  const pendingPromises = [];

  for (const sh of shards) {
    const ckPath = checkpointDir && checkpointKey
      ? path.join(checkpointDir, `${cohortId}-${checkpointKey}-shard-${String(sh.shardIndex).padStart(3, '0')}.json`)
      : null;

    if (ckPath && resume && fs.existsSync(ckPath)) {
      try {
        const loaded = JSON.parse(fs.readFileSync(ckPath, 'utf8'));
        if (loaded.count === sh.count && loaded.checkpointKey === checkpointKey) {
          shardResults[sh.shardIndex] = deserializeWorkerShardResult(loaded.data);
          continue;
        }
      } catch {
        // Recompute corrupt checkpoint
      }
    }

    const minimalEntries = sh.entries.map((e) => ({ input: e.input }));
    pendingPromises.push(
      pool.submit(minimalEntries, { includePerChartRows }).then((res) => {
        shardResults[sh.shardIndex] = res;
        if (ckPath) {
          writeJsonAtomic(ckPath, {
            cohortId,
            shardIndex: sh.shardIndex,
            count: sh.count,
            checkpointKey,
            data: serializeWorkerShardResult(res)
          });
        }
      })
    );
  }

  await Promise.all(pendingPromises);
  return summarizeMergedCohort(entries.length, shardResults);
}

function summarizeMergedCohort(totalCharts, shardResults) {
  const totalSlots = totalCharts * 14;
  const outcomeBytes = new Uint8Array(totalSlots);
  const palaceIndexBytes = new Uint8Array(totalSlots);

  const traceStatusCounts = Object.create(null);
  const notEvaluableByCell = Object.create(null);
  const notEvaluableByUnitId = Object.create(null);
  const unresolvedPeerByCell = Object.create(null);
  const unresolvedPeerByUnitId = Object.create(null);
  const emptyMajorChartBlockingCells = Object.create(null);
  const emptyMajorChartBlockingUnits = Object.create(null);
  const emptyMajorChartLayouts = Object.create(null);
  const emptyTier1ChartBlockingCells = Object.create(null);
  const emptyTier1ChartBlockingUnits = Object.create(null);
  const emptyTier1ChartLayouts = Object.create(null);

  const formationStats = {
    chartsWithCleanFormation: 0,
    cleanFormationHits: 0,
    taintedFormationHits: 0,
    byUnitId: Object.create(null)
  };
  const supportingStats = {
    selectionsEvaluated: 0,
    cleanExplicitHits: 0,
    taintedExplicitHits: 0,
    cleanDerivedRuleHits: 0,
    cleanDerivedFallbackHits: 0,
    taintedDerivedHits: 0,
    notEvaluableSelections: 0,
    noApplicableSelections: 0,
    errorSelections: 0
  };

  const perChartRows = shardResults[0]?.perChartRows ? [] : null;
  const shardDigests = [];

  let slotOffset = 0;
  for (let s = 0; s < shardResults.length; s += 1) {
    const r = shardResults[s];
    outcomeBytes.set(r.outcomeBytes, slotOffset);
    palaceIndexBytes.set(r.palaceIndexBytes, slotOffset);
    slotOffset += r.outcomeBytes.length;

    shardDigests.push(sha256Hex(Buffer.from(r.outcomeBytes).toString('base64')));

    mergeCountMap(traceStatusCounts, r.traceStatusCounts);
    mergeCountMap(notEvaluableByCell, r.notEvaluableByCell);
    mergeCountMap(notEvaluableByUnitId, r.notEvaluableByUnitId);
    mergeCountMap(unresolvedPeerByCell, r.unresolvedPeerByCell);
    mergeCountMap(unresolvedPeerByUnitId, r.unresolvedPeerByUnitId);
    mergeCountMap(emptyMajorChartBlockingCells, r.emptyMajorChartBlockingCells);
    mergeCountMap(emptyMajorChartBlockingUnits, r.emptyMajorChartBlockingUnits);
    mergeCountMap(emptyMajorChartLayouts, r.emptyMajorChartLayouts);
    mergeCountMap(emptyTier1ChartBlockingCells, r.emptyTier1ChartBlockingCells);
    mergeCountMap(emptyTier1ChartBlockingUnits, r.emptyTier1ChartBlockingUnits);
    mergeCountMap(emptyTier1ChartLayouts, r.emptyTier1ChartLayouts);

    formationStats.chartsWithCleanFormation += r.formationStats.chartsWithCleanFormation;
    formationStats.cleanFormationHits += r.formationStats.cleanFormationHits;
    formationStats.taintedFormationHits += r.formationStats.taintedFormationHits;
    mergeCountMap(formationStats.byUnitId, r.formationStats.byUnitId);

    for (const k of Object.keys(supportingStats)) {
      supportingStats[k] += r.supportingStats[k] ?? 0;
    }

    if (perChartRows && r.perChartRows) {
      for (const row of r.perChartRows) perChartRows.push(row);
    }
  }

  const mergedMeaningfulAgg = mergeMeaningfulCoverageAggregates(shardResults.map((r) => r.meaningfulAgg));
  const meaningfulCoverage = finalizeMeaningfulCoverageAggregate(mergedMeaningfulAgg);

  const overall = emptyMajorBucket();
  const priority4 = emptyMajorBucket();
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyMajorBucket()]));
  const byMajorStar = Object.fromEntries(MAJOR_STAR_ORDER.map((s) => [s, emptyMajorBucket()]));

  let chartsWithMajorCleanHit = 0;
  let chartsWithMajorReleasedAny = 0;
  let emptyMajorCharts = 0;

  for (let i = 0; i < totalCharts; i += 1) {
    let cClean = 0;
    let cRelAny = 0;
    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const code = outcomeBytes[slot];
      const pIdx = palaceIndexBytes[slot];
      const pId = pIdx < PALACE_FUNCTION_ORDER.length ? PALACE_FUNCTION_ORDER[pIdx] : null;
      const starId = MAJOR_STAR_ORDER[s];

      addMajorCode(overall, code);
      addMajorCode(byMajorStar[starId], code);
      if (pId) {
        addMajorCode(byPalace[pId], code);
        if (PRIORITY_4_SET.has(pId)) addMajorCode(priority4, code);
      }
      if (code >= 0 && code <= 3) cClean += 1;
      if (code >= 0 && code <= 4) cRelAny += 1;
    }
    if (cClean > 0) chartsWithMajorCleanHit += 1;
    else emptyMajorCharts += 1;
    if (cRelAny > 0) chartsWithMajorReleasedAny += 1;
  }

  const deflateB64 = zlib.deflateSync(Buffer.from(outcomeBytes), { level: 9 }).toString('base64');
  const outcomeVectorSha256 = sha256Hex(deflateB64);

  const emptyTier1Charts = meaningfulCoverage.tier1PalaceHistogram['0'] ?? 0;

  return {
    charts: totalCharts,
    majorSlots: totalSlots,
    outcomeVectorSha256,
    shardDigests,
    majorOverall: finalizeMajorBucket(overall),
    majorPriority4Combined: finalizeMajorBucket(priority4),
    majorChartsSummary: {
      chartsWithAtLeastOneCleanHit: chartsWithMajorCleanHit,
      chartsWithAtLeastOneCleanHitPct: pct(chartsWithMajorCleanHit, totalCharts),
      chartsWithAtLeastOneReleasedAny: chartsWithMajorReleasedAny,
      chartsWithAtLeastOneReleasedAnyPct: pct(chartsWithMajorReleasedAny, totalCharts),
      emptyMajorCharts,
      emptyMajorChartsPct: pct(emptyMajorCharts, totalCharts),
      emptyTier1Charts,
      emptyTier1ChartsPct: pct(emptyTier1Charts, totalCharts)
    },
    majorByPalace: Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, finalizeMajorBucket(byPalace[p])])),
    majorByStar: Object.fromEntries(MAJOR_STAR_ORDER.map((s) => [s, finalizeMajorBucket(byMajorStar[s])])),
    meaningfulCoverage,
    formations: {
      chartsWithCleanFormation: formationStats.chartsWithCleanFormation,
      chartsWithCleanFormationPct: pct(formationStats.chartsWithCleanFormation, totalCharts),
      cleanFormationHits: formationStats.cleanFormationHits,
      taintedFormationHits: formationStats.taintedFormationHits,
      distinctFormationsObserved: Object.keys(formationStats.byUnitId).length,
      byUnitId: Object.fromEntries(
        Object.entries(formationStats.byUnitId).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      )
    },
    supporting: {
      ...supportingStats,
      cleanExplicitPerChart: totalCharts ? Number((supportingStats.cleanExplicitHits / totalCharts).toFixed(3)) : 0,
      cleanDerivedRulePerChart: totalCharts ? Number((supportingStats.cleanDerivedRuleHits / totalCharts).toFixed(3)) : 0,
      cleanDerivedFallbackPerChart: totalCharts ? Number((supportingStats.cleanDerivedFallbackHits / totalCharts).toFixed(3)) : 0
    },
    traceStatusCounts,
    rootCauseRankings: {
      topNotEvaluableMajorCells: topRanked(notEvaluableByCell, 25),
      topNotEvaluableMajorUnits: topRanked(notEvaluableByUnitId, 25),
      topUnresolvedPeerMajorCells: topRanked(unresolvedPeerByCell, 20),
      topUnresolvedPeerMajorUnits: topRanked(unresolvedPeerByUnitId, 20),
      emptyMajorChartTopBlockingCells: topRanked(emptyMajorChartBlockingCells, 20),
      emptyMajorChartTopBlockingUnits: topRanked(emptyMajorChartBlockingUnits, 20),
      emptyMajorChartTopLayouts: topRanked(emptyMajorChartLayouts, 20),
      emptyTier1ChartTopBlockingCells: topRanked(emptyTier1ChartBlockingCells, 20),
      emptyTier1ChartTopBlockingUnits: topRanked(emptyTier1ChartBlockingUnits, 20),
      emptyTier1ChartTopLayouts: topRanked(emptyTier1ChartLayouts, 20)
    },
    _raw: { outcomeBytes, palaceIndexBytes, perChartRows }
  };
}

function stripRaw(summary) {
  const { _raw, ...clean } = summary;
  return clean;
}

function buildLegacyTet168Inputs() {
  // 2027-02-06..2027-02-12 (7 days) x 12 even hours (0,2,...,22) x 2 genders = 168 inputs
  const dates = [
    ...TET2027_EXPECTED_DATES.filter((d) => d.iso >= '2027-02-06'),
    ...TET2027_ADJACENT_CONTROL_DATES.filter((d) => d.iso === '2027-02-12')
  ];
  const rows = [];
  for (const d of dates) {
    for (let h = 0; h < 24; h += 2) {
      for (const gender of [1, -1]) {
        rows.push({
          iso: d.iso,
          input: { year: d.year, month: d.month, day: d.day, hour: h, gender }
        });
      }
    }
  }
  return rows;
}

function buildPinnedGrid1728Inputs(mode) {
  const rows = [];
  for (let y = 1984; y <= 1995; y += 1) {
    for (let m = 1; m <= 12; m += 1) {
      for (let h = 0; h < 24; h += 2) {
        const gender = mode === 'alt_ym' ? ((y + m) % 2 === 0 ? 1 : -1) : 1;
        rows.push({ input: { year: y, month: m, day: 15, hour: h, gender } });
      }
    }
  }
  return rows;
}

function summarizeSubsliceFromRaw(indices, raw, rowsMeta = null) {
  const bucket = emptyMajorBucket();
  const p4Bucket = emptyMajorBucket();
  const tier1Hist = Object.fromEntries(Array.from({ length: 13 }, (_, k) => [String(k), 0]));
  const tier1AHist = Object.fromEntries(Array.from({ length: 13 }, (_, k) => [String(k), 0]));
  let chartsClean = 0;
  let emptyMajor = 0;
  let emptyTier1 = 0;
  let allFourTier1 = 0;
  let allFourTier1A = 0;
  let thanTier1 = 0;
  let sumTier1 = 0;
  let sumTier1A = 0;
  let cleanFormationCharts = 0;
  let cleanFormationHits = 0;
  let supExplicitClean = 0;

  for (const i of indices) {
    let cClean = 0;
    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const code = raw.outcomeBytes[slot];
      const pIdx = raw.palaceIndexBytes[slot];
      const pId = pIdx < PALACE_FUNCTION_ORDER.length ? PALACE_FUNCTION_ORDER[pIdx] : null;
      addMajorCode(bucket, code);
      if (pId && PRIORITY_4_SET.has(pId)) addMajorCode(p4Bucket, code);
      if (code >= 0 && code <= 3) cClean += 1;
    }
    if (cClean > 0) chartsClean += 1;
    else emptyMajor += 1;

    const r = raw.perChartRows[i];
    tier1Hist[String(r.tier1PalaceCount)] += 1;
    tier1AHist[String(r.tier1APalaceCount)] += 1;
    sumTier1 += r.tier1PalaceCount;
    sumTier1A += r.tier1APalaceCount;
    if (r.tier1PalaceCount === 0) emptyTier1 += 1;
    if (r.allFourPriorityTier1) allFourTier1 += 1;
    if (r.allFourPriorityTier1A) allFourTier1A += 1;
    if (r.thanTier === PALACE_TIERS.TIER_1_EXPLICIT_SUBSTANTIVE) thanTier1 += 1;
    if (r.cleanFormationCount > 0) cleanFormationCharts += 1;
    cleanFormationHits += r.cleanFormationCount;
    supExplicitClean += r.supExplicitClean;
  }

  const N = indices.length;
  return {
    charts: N,
    major: finalizeMajorBucket(bucket),
    priority4Major: finalizeMajorBucket(p4Bucket),
    chartsWithMajorCleanHit: chartsClean,
    chartsWithMajorCleanHitPct: pct(chartsClean, N),
    emptyMajorCharts: emptyMajor,
    emptyMajorChartsPct: pct(emptyMajor, N),
    emptyTier1Charts: emptyTier1,
    emptyTier1ChartsPct: pct(emptyTier1, N),
    tier1MeanPalaces: N ? Number((sumTier1 / N).toFixed(3)) : 0,
    tier1AMeanPalaces: N ? Number((sumTier1A / N).toFixed(3)) : 0,
    allFourPriorityTier1Count: allFourTier1,
    allFourPriorityTier1Pct: pct(allFourTier1, N),
    allFourPriorityTier1ACount: allFourTier1A,
    allFourPriorityTier1APct: pct(allFourTier1A, N),
    thanHostTier1Count: thanTier1,
    thanHostTier1Pct: pct(thanTier1, N),
    chartsWithCleanFormation: cleanFormationCharts,
    cleanFormationHits,
    supExplicitClean,
    tier1PalaceHistogram: tier1Hist,
    tier1APalaceHistogram: tier1AHist
  };
}

function buildTet2027FullReport({
  releaseProvenance,
  priorityInputs,
  priorityEval,
  controlInputs,
  controlEval,
  p10hTetDoc
}) {
  // 1. Verify all 15 dates (13 priority + 2 adjacent controls) against Calendar V4
  const dateMatrix = [];
  for (const d of [...TET2027_ADJACENT_CONTROL_DATES.slice(0, 1), ...TET2027_EXPECTED_DATES, ...TET2027_ADJACENT_CONTROL_DATES.slice(1)]) {
    const cal = convertB3({ year: d.year, month: d.month, day: d.day });
    const e4b = classifyTetVsLapXuanWindow({ year: d.year, month: d.month, day: d.day }, cal?.lunar?.lunarYear);
    const ok = Boolean(
      cal?.ok
      && cal?.calendar?.certainty === 'COMPUTED'
      && cal?.lunar
      && cal.lunar.lunarYear === d.lunarYear
      && cal.lunar.lunarMonth === d.lunarMonth
      && cal.lunar.lunarDay === d.lunarDay
      && cal.lunar.isLeapMonth === false
    );
    if (!ok) {
      throw new Error(`Calendar V4 mismatch on Tet 2027 date ${d.iso}`);
    }
    dateMatrix.push({
      iso: d.iso,
      isControl: d.isControl,
      lunarDate: `${cal.lunar.lunarDay}/${cal.lunar.lunarMonth}/${cal.lunar.lunarYear}`,
      canChiYear: `${cal.lunar.canName} ${cal.lunar.chiName}`,
      certainty: cal.calendar.certainty,
      e4bStatus: e4b?.windowStatus ?? null
    });
  }

  // 2. Deduplicate 624 priority inputs into 338 distinct normalized natal groups (matching phase10Tet2027Cohort.mjs!)
  const distinctGroups = new Map();
  const groupRepresentativeIndices = [];
  for (let i = 0; i < priorityInputs.length; i += 1) {
    const row = priorityInputs[i];
    const cast = normalizedChartCastOf({ name: '', ...row.input });
    const canonicalGroupKey = natalFactGroupKeyOf(cast);
    const groupKey = `${canonicalGroupKey}|lateTy:${row.isLateTy ? 1 : 0}`;
    const e4b = classifyTetVsLapXuanWindow({ year: row.input.year, month: row.input.month, day: row.input.day }, cast.chart.lunar.lunarYear);
    if (!distinctGroups.has(groupKey)) {
      const pr = priorityEval._raw.perChartRows[i];
      let majorExplicit = 0;
      let majorDerived = 0;
      let majorFormOnly = 0;
      let majorUndetPeers = 0;
      let majorNoApp = 0;
      let majorNotEval = 0;
      for (let s = 0; s < 14; s += 1) {
        const c = priorityEval._raw.outcomeBytes[i * 14 + s];
        if (c === 0) majorExplicit += 1;
        else if (c === 1 || c === 2) majorDerived += 1;
        else if (c === 3) majorFormOnly += 1;
        else if (c === 4) majorUndetPeers += 1;
        else if (c === 5) majorNoApp += 1;
        else if (c === 6) majorNotEval += 1;
      }
      distinctGroups.set(groupKey, {
        groupKey,
        representativeIndex: i,
        representativeIso: row.iso,
        hour: row.input.hour,
        hourBranchName: row.hourBranchName,
        isLateTy: row.isLateTy,
        gender: row.input.gender,
        genderLabel: row.input.gender === 1 ? 'male' : 'female',
        e4bStatus: e4b?.windowStatus ?? null,
        layoutKey: pr.layoutKey,
        thanCuFunctionId: pr.thanCuFunctionId,
        thanCoLocatedWithMenh: pr.thanCoLocatedWithMenh,
        thanTier: pr.thanTier,
        majorClean: pr.majorCleanCount,
        majorExplicit,
        majorDerived,
        majorFormationOnly: majorFormOnly,
        majorUnresolvedPeers: majorUndetPeers,
        majorNoApplicable: majorNoApp,
        majorNotEvaluable: majorNotEval,
        tier1PalaceCount: pr.tier1PalaceCount,
        tier1APalaceCount: pr.tier1APalaceCount,
        tier1BPalaceCount: pr.tier1BPalaceCount,
        tier1CPalaceCount: pr.tier1CPalaceCount,
        tier2PalaceCount: pr.tier2PalaceCount,
        tier3PalaceCount: pr.tier3PalaceCount,
        tier4PalaceCount: pr.tier4PalaceCount,
        allFourPriorityTier1: pr.allFourPriorityTier1,
        allFourPriorityTier1A: pr.allFourPriorityTier1A,
        cleanSubstantiveItemCount: pr.cleanSubstantiveItemCount,
        cleanFormationCount: pr.cleanFormationCount,
        servedFormationUnits: pr.servedFormationUnits,
        supExplicitClean: pr.supExplicitClean,
        supDerivedClean: pr.supDerivedClean,
        isEmptyMajor: pr.majorCleanCount === 0,
        isEmptyTier1: pr.tier1PalaceCount === 0,
        isWeaklyCoveredTier1: pr.tier1PalaceCount <= 2,
        palaceTiers: pr.palaceTiers,
        notEvaluableMajorCells: pr.notEvaluableMajorCells,
        notEvaluableMajorUnits: pr.notEvaluableMajorUnits,
        memberCount: 0
      });
      groupRepresentativeIndices.push(i);
    }
    distinctGroups.get(groupKey).memberCount += 1;
  }

  const groupList = [...distinctGroups.values()];
  const maleInputIndices = [];
  const femaleInputIndices = [];
  const maleGroupIndices = [];
  const femaleGroupIndices = [];

  for (let i = 0; i < priorityInputs.length; i += 1) {
    if (priorityInputs[i].input.gender === 1) maleInputIndices.push(i);
    else femaleInputIndices.push(i);
  }
  for (const g of groupList) {
    if (g.gender === 1) maleGroupIndices.push(g.representativeIndex);
    else femaleGroupIndices.push(g.representativeIndex);
  }

  const byDate = {};
  for (const d of TET2027_EXPECTED_DATES) {
    const idxs = [];
    for (let i = 0; i < priorityInputs.length; i += 1) {
      if (priorityInputs[i].iso === d.iso) idxs.push(i);
    }
    const daySummary = summarizeSubsliceFromRaw(idxs, priorityEval._raw);
    const dm = dateMatrix.find((x) => x.iso === d.iso);
    byDate[d.iso] = {
      lunarDate: dm.lunarDate,
      canChiYear: dm.canChiYear,
      e4bStatus: dm.e4bStatus,
      distinctGroups: groupList.filter((g) => g.representativeIso === d.iso).length,
      ...daySummary
    };
  }

  const byHour = {};
  for (let h = 0; h <= 23; h += 1) {
    const idxs = [];
    for (let i = 0; i < priorityInputs.length; i += 1) {
      if (priorityInputs[i].input.hour === h) idxs.push(i);
    }
    const bIdx = (h === 23 || h === 0) ? 0 : Math.floor((h + 1) / 2) % 12;
    byHour[String(h).padStart(2, '0')] = {
      hour: h,
      hourBranchName: HOUR_BRANCH_ORDER[bIdx],
      isLateTy: h === 23,
      isEarlyTy: h === 0,
      ...summarizeSubsliceFromRaw(idxs, priorityEval._raw)
    };
  }

  const maleInputsSummary = summarizeSubsliceFromRaw(maleInputIndices, priorityEval._raw);
  const femaleInputsSummary = summarizeSubsliceFromRaw(femaleInputIndices, priorityEval._raw);
  const maleGroupsSummary = summarizeSubsliceFromRaw(maleGroupIndices, priorityEval._raw);
  const femaleGroupsSummary = summarizeSubsliceFromRaw(femaleGroupIndices, priorityEval._raw);
  const all338GroupsSummary = summarizeSubsliceFromRaw(groupRepresentativeIndices, priorityEval._raw);

  const giaoThuaAudit = [];
  for (let i = 0; i < priorityInputs.length; i += 1) {
    const r = priorityInputs[i];
    if (
      (r.iso === '2027-02-05' && (r.input.hour === 22 || r.input.hour === 23))
      || (r.iso === '2027-02-06' && (r.input.hour === 0 || r.input.hour === 1))
    ) {
      const pr = priorityEval._raw.perChartRows[i];
      const dm = dateMatrix.find((x) => x.iso === r.iso);
      giaoThuaAudit.push({
        iso: r.iso,
        hour: r.input.hour,
        gender: r.input.gender,
        lunarDate: dm.lunarDate,
        canChiYear: dm.canChiYear,
        e4bStatus: dm.e4bStatus,
        majorClean: pr.majorCleanCount,
        tier1PalaceCount: pr.tier1PalaceCount,
        tier1APalaceCount: pr.tier1APalaceCount,
        thanCuFunctionId: pr.thanCuFunctionId,
        thanTier: pr.thanTier,
        cleanFormationCount: pr.cleanFormationCount
      });
    }
  }

  // Remaining empty & weak groups inventory with root causes
  const emptyMajorGroups = groupList.filter((g) => g.isEmptyMajor);
  const emptyTier1Groups = groupList.filter((g) => g.isEmptyTier1);
  const weaklyCoveredTier1Groups = groupList.filter((g) => g.isWeaklyCoveredTier1);

  const weakCellCounts = Object.create(null);
  const weakUnitCounts = Object.create(null);
  for (const g of weaklyCoveredTier1Groups) {
    for (const c of g.notEvaluableMajorCells) weakCellCounts[c] = (weakCellCounts[c] ?? 0) + 1;
    for (const u of g.notEvaluableMajorUnits) weakUnitCounts[u] = (weakUnitCounts[u] ?? 0) + 1;
  }

  const p10hAfter624 = p10hTetDoc?.totals624Comparison?.after ?? null;
  const deltaVsPhase10H = p10hAfter624 ? {
    phase10hClean: p10hAfter624.clean,
    phase12Clean: priorityEval.majorOverall.clean_released,
    cleanDelta: priorityEval.majorOverall.clean_released - p10hAfter624.clean,
    phase10hExplicit: p10hAfter624.cleanExplicit,
    phase12Explicit: priorityEval.majorOverall.clean_explicit,
    explicitDelta: priorityEval.majorOverall.clean_explicit - p10hAfter624.cleanExplicit,
    phase10hNotEvaluable: p10hAfter624.notEvaluable,
    phase12NotEvaluable: priorityEval.majorOverall.not_evaluable,
    notEvaluableDelta: priorityEval.majorOverall.not_evaluable - p10hAfter624.notEvaluable,
    phase10hEmptyInputs: p10hAfter624.emptyInputs,
    phase12EmptyInputs: priorityEval.majorChartsSummary.emptyMajorCharts,
    emptyInputsDelta: priorityEval.majorChartsSummary.emptyMajorCharts - p10hAfter624.emptyInputs,
    phase10hEmptyDistinctGroups: p10hTetDoc?.distinctNatalGroupsComparison?.emptyGroupsAfter ?? null,
    phase12EmptyDistinctGroups: emptyMajorGroups.length
  } : null;

  const body = {
    schema: PHASE13A_TET2027_SCHEMA,
    releaseProvenance,
    window: {
      lunarInclusive: '23/12 Bính Ngọ -> 06/01 Đinh Mùi',
      gregorianInclusiveUtc7: '2027-01-30 -> 2027-02-11',
      days: 13,
      hoursPerDay: 24,
      genders: 2,
      totalInputs: 624,
      distinctNormalizedGroups: groupList.length,
      adjacentControlDates: ['2027-01-29', '2027-02-12'],
      adjacentControlInputs: controlInputs.length,
      lapXuan2027Utc7: '2027-02-04T08:43:00+07:00'
    },
    dateMatrix,
    totals624: {
      ...priorityEval.majorOverall,
      priority4Combined: priorityEval.majorPriority4Combined,
      ...priorityEval.majorChartsSummary
    },
    distinctNatalGroups338: {
      totalDistinctGroups: groupList.length,
      emptyMajorGroupsCount: emptyMajorGroups.length,
      emptyMajorGroupsPct: pct(emptyMajorGroups.length, groupList.length),
      emptyTier1GroupsCount: emptyTier1Groups.length,
      emptyTier1GroupsPct: pct(emptyTier1Groups.length, groupList.length),
      weaklyCoveredTier1Le2GroupsCount: weaklyCoveredTier1Groups.length,
      weaklyCoveredTier1Le2GroupsPct: pct(weaklyCoveredTier1Groups.length, groupList.length),
      ...all338GroupsSummary
    },
    meaningfulCoverage624: priorityEval.meaningfulCoverage,
    byPalace624: priorityEval.majorByPalace,
    byMajorStar624: priorityEval.majorByStar,
    formations624: priorityEval.formations,
    supporting624: priorityEval.supporting,
    byGender: {
      inputs624: {
        male: maleInputsSummary,
        female: femaleInputsSummary,
        femaleMinusMale: {
          majorCleanRatePp: ppDelta(femaleInputsSummary.major.cleanRatePct, maleInputsSummary.major.cleanRatePct),
          tier1MeanPalacesDelta: Number((femaleInputsSummary.tier1MeanPalaces - maleInputsSummary.tier1MeanPalaces).toFixed(3)),
          allFourPriorityTier1Pp: ppDelta(femaleInputsSummary.allFourPriorityTier1Pct, maleInputsSummary.allFourPriorityTier1Pct),
          emptyMajorChartsDelta: femaleInputsSummary.emptyMajorCharts - maleInputsSummary.emptyMajorCharts,
          emptyTier1ChartsDelta: femaleInputsSummary.emptyTier1Charts - maleInputsSummary.emptyTier1Charts
        }
      },
      distinctGroups338: {
        male: maleGroupsSummary,
        female: femaleGroupsSummary,
        femaleMinusMale: {
          majorCleanRatePp: ppDelta(femaleGroupsSummary.major.cleanRatePct, maleGroupsSummary.major.cleanRatePct),
          tier1MeanPalacesDelta: Number((femaleGroupsSummary.tier1MeanPalaces - maleGroupsSummary.tier1MeanPalaces).toFixed(3)),
          allFourPriorityTier1Pp: ppDelta(femaleGroupsSummary.allFourPriorityTier1Pct, maleGroupsSummary.allFourPriorityTier1Pct),
          emptyMajorGroupsDelta: femaleGroupsSummary.emptyMajorCharts - maleGroupsSummary.emptyMajorCharts,
          emptyTier1GroupsDelta: femaleGroupsSummary.emptyTier1Charts - maleGroupsSummary.emptyTier1Charts
        }
      }
    },
    byDate,
    byHour,
    giaoThuaAudit,
    adjacentControls96: stripRaw(controlEval),
    deltaVsPhase10H,
    all338NormalizedGroupSummaries: groupList.map((g) => ({
      groupKey: g.groupKey,
      representativeIso: g.representativeIso,
      hour: g.hour,
      hourBranchName: g.hourBranchName,
      isLateTy: g.isLateTy,
      gender: g.gender,
      e4bStatus: g.e4bStatus,
      layoutKey: g.layoutKey,
      thanCuFunctionId: g.thanCuFunctionId,
      thanTier: g.thanTier,
      majorClean: g.majorClean,
      majorExplicit: g.majorExplicit,
      majorDerived: g.majorDerived,
      majorNotEvaluable: g.majorNotEvaluable,
      tier1PalaceCount: g.tier1PalaceCount,
      tier1APalaceCount: g.tier1APalaceCount,
      allFourPriorityTier1: g.allFourPriorityTier1,
      cleanSubstantiveItemCount: g.cleanSubstantiveItemCount,
      cleanFormationCount: g.cleanFormationCount,
      supExplicitClean: g.supExplicitClean,
      isEmptyMajor: g.isEmptyMajor,
      isEmptyTier1: g.isEmptyTier1,
      isWeaklyCoveredTier1: g.isWeaklyCoveredTier1,
      memberCount: g.memberCount
    })),
    remainingEmptyAndWeakGroupsInventory: {
      emptyMajorGroups: emptyMajorGroups.map((g) => ({
        groupKey: g.groupKey,
        representativeIso: g.representativeIso,
        hour: g.hour,
        gender: g.gender,
        layoutKey: g.layoutKey,
        tier1PalaceCount: g.tier1PalaceCount,
        notEvaluableMajorCells: g.notEvaluableMajorCells,
        notEvaluableMajorUnits: g.notEvaluableMajorUnits,
        palaceTiers: g.palaceTiers
      })),
      emptyTier1Groups: emptyTier1Groups.map((g) => ({
        groupKey: g.groupKey,
        representativeIso: g.representativeIso,
        hour: g.hour,
        gender: g.gender,
        layoutKey: g.layoutKey,
        majorClean: g.majorClean,
        notEvaluableMajorCells: g.notEvaluableMajorCells,
        notEvaluableMajorUnits: g.notEvaluableMajorUnits,
        palaceTiers: g.palaceTiers
      })),
      weaklyCoveredTier1GroupsCount: weaklyCoveredTier1Groups.length,
      weaklyCoveredTier1Groups: weaklyCoveredTier1Groups.map((g) => ({
        groupKey: g.groupKey,
        representativeIso: g.representativeIso,
        hour: g.hour,
        gender: g.gender,
        layoutKey: g.layoutKey,
        majorClean: g.majorClean,
        tier1PalaceCount: g.tier1PalaceCount,
        tier1APalaceCount: g.tier1APalaceCount,
        notEvaluableMajorCells: g.notEvaluableMajorCells,
        notEvaluableMajorUnits: g.notEvaluableMajorUnits
      })),
      weakGroupRootCauseRankings: {
        topBlockingMajorCells: topRanked(weakCellCounts, 25),
        topBlockingMajorUnits: topRanked(weakUnitCounts, 25)
      }
    }
  };

  const deterministicDigest = sha256Hex(JSON.stringify(canonicalSort(body)));
  return { ...body, deterministicDigest };
}

function evaluateBoundaryControls() {
  defaultV3Release.warm();
  const calUncertainResults = CALENDAR_UNCERTAIN_CONTROLS.map((c) => {
    const conv = convertB3({ year: c.year, month: c.month, day: c.day });
    const env = releasedChartReadings({ year: c.year, month: c.month, day: c.day, hour: c.hour, gender: c.gender });
    return {
      id: c.id,
      certainty: conv?.calendar?.certainty ?? null,
      chartReadingsAvailability: env.availability,
      failClosedOk: conv?.calendar?.certainty === 'BOUNDARY_UNCERTAIN' && env.availability === 'not_evaluable'
    };
  });

  const invalidResults = INVALID_INPUT_CONTROLS.map((c) => {
    const v = validateChartInput(c.input);
    return {
      id: c.id,
      valid: v.ok,
      code: v.code ?? null,
      rejectedCleanly: !v.ok && (c.expectedCode === null || v.code === c.expectedCode)
    };
  });

  const boundaryResults = PHASE13_BOUNDARY_CONTROLS.map((c) => {
    const conv = convertB3({ year: c.year, month: c.month, day: c.day });
    const e4b = classifyTetVsLapXuanWindow({ year: c.year, month: c.month, day: c.day }, conv?.lunar?.lunarYear);
    const env = releasedChartReadings({ year: c.year, month: c.month, day: c.day, hour: c.hour, gender: c.gender });
    return {
      id: c.id,
      category: c.category,
      certainty: conv?.calendar?.certainty ?? null,
      e4bStatus: e4b?.windowStatus ?? null,
      chartReadingsAvailability: env.availability
    };
  });

  return {
    calendarUncertainCount: calUncertainResults.length,
    calendarUncertainAllFailClosed: calUncertainResults.every((r) => r.failClosedOk),
    invalidInputCount: invalidResults.length,
    invalidInputsAllRejected: invalidResults.every((r) => r.rejectedCleanly),
    phase13BoundaryControlCount: boundaryResults.length,
    phase13BoundaryControls: boundaryResults,
    rareWitnessCount: RARE_WITNESSES.length
  };
}

/**
 * Deterministic public-envelope parity check against `releasedChartReadings(input)` on
 * a stratified subsample (never exposing sealed holdout inputs!).
 */
function runPublicEnvelopeParityCheck(sampleEntries) {
  defaultV3Release.warm();
  let checked = 0;
  let mismatches = 0;
  const mismatchDetails = [];

  const authByPalace = new Map();
  for (const sel of defaultV3Release.authorizedSelections()) {
    if (!authByPalace.has(sel.palaceId)) authByPalace.set(sel.palaceId, new Set());
    authByPalace.get(sel.palaceId).add(sel.starId);
  }
  const formByPalace = new Map();
  for (const sel of defaultV3Release.authorizedFormationSelections()) {
    if (!formByPalace.has(sel.palaceId)) formByPalace.set(sel.palaceId, new Set());
    formByPalace.get(sel.palaceId).add(sel.starId);
  }
  const vcdFlanking = [...defaultV3Release.authorizedVcdFlankingMenhStars()];

  for (const entry of sampleEntries) {
    checked += 1;
    const input = entry.input;
    const cast = normalizedChartCastOf({ name: '', ...input });
    const prepared = defaultV3Release.prepareCast(cast);
    const thanPalace = cast.chart.palaces.find((p) => p.id === cast.chart.thanPalaceId);
    const envelope = releasedChartReadings(input);
    const envSummary = summarizeReleasedChartReadingsEnvelope(envelope, thanPalace?.functionId ?? null);

    if (envSummary.canonicalFunctionPalaceCount !== 12) {
      mismatches += 1;
      mismatchDetails.push({ id: entry.id, reason: `palaceCount=${envSummary.canonicalFunctionPalaceCount}` });
      continue;
    }

    // Recompute directly via interpretCastIdentified and compare exact per-palace readings + supportingSummary
    for (const pObj of cast.chart.palaces) {
      const palaceId = pObj.functionId;
      let directSupExplicit = 0;
      let directSupDerived = 0;
      let directMajorAndFormCleanSub = 0;
      const authStars = authByPalace.get(palaceId);
      const formStars = formByPalace.get(palaceId);
      const seen = new Set();
      let hasMajor = false;

      for (const star of pObj.stars) {
        if (seen.has(star.starId)) continue;
        const isMajor = star.category === 'chinh_tinh';
        if (isMajor) hasMajor = true;
        const isAuthSup = !isMajor && Boolean(authStars?.has(star.starId));
        const isAuthForm = !isMajor && Boolean(formStars?.has(star.starId));
        if (!isMajor && !isAuthSup && !isAuthForm) continue;
        seen.add(star.starId);

        const idRes = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId: star.starId, palaceId }, prepared);
        const resp = idRes.response;
        if (resp.availability !== 'released') continue;
        const interps = resp.interpretations ?? [];

        if (isMajor) {
          if (!resp.undetermined) {
            for (const it of interps) {
              const reg = it.regime ?? 'explicit_rule';
              if (reg === 'explicit_rule' || reg === 'formation_peer') directMajorAndFormCleanSub += 1;
            }
          }
        } else {
          // Supporting star: individual items go to supportingSummary, formation_peer items go to readings
          const hasFormationPeer = interps.some((it) => it.regime === 'formation_peer');
          if (isAuthForm && hasFormationPeer && !resp.undetermined) {
            for (const it of interps) {
              const reg = it.regime ?? 'explicit_rule';
              if (reg === 'explicit_rule' || reg === 'formation_peer') directMajorAndFormCleanSub += 1;
            }
          }
          if (isAuthSup) {
            for (const it of interps) {
              if (it.regime === 'formation_peer') continue;
              const reg = it.regime === 'derived_rule' || it.regime === 'derived_fallback' ? it.regime : 'explicit_rule';
              if (reg === 'explicit_rule') directSupExplicit += 1;
              else directSupDerived += 1;
            }
          }
        }
      }

      if (palaceId === 'menh' && !hasMajor && formStars) {
        for (const anchorId of vcdFlanking) {
          if (seen.has(anchorId) || !formStars.has(anchorId)) continue;
          seen.add(anchorId);
          const idRes = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId: anchorId, palaceId: 'menh' }, prepared);
          const resp = idRes.response;
          if (resp.availability === 'released' && !resp.undetermined) {
            for (const it of resp.interpretations ?? []) {
              if (it.regime === 'formation_peer') directMajorAndFormCleanSub += 1;
            }
          }
        }
      }

      const envReadingsCleanSub = envSummary.readingsCoverage.byPalace[palaceId].counts.cleanSubstantiveTotal;
      const envSup = envSummary.supportingEnvelopeByPalace[palaceId];
      if (
        envReadingsCleanSub !== directMajorAndFormCleanSub
        || envSup.explicitCount !== directSupExplicit
        || envSup.derivedCount !== directSupDerived
      ) {
        mismatches += 1;
        mismatchDetails.push({
          id: entry.id,
          palaceId,
          envReadingsCleanSub,
          directMajorAndFormCleanSub,
          envSupExplicit: envSup.explicitCount,
          directSupExplicit,
          envSupDerived: envSup.derivedCount,
          directSupDerived
        });
      }
    }
  }

  return {
    chartsChecked: checked,
    mismatches,
    exactParityVerified: mismatches === 0,
    mismatchSample: mismatchDetails.slice(0, 10)
  };
}

function buildMarkdownReport(baselineDoc, tetDoc, manifest50kDoc) {
  const c = baselineDoc.cohorts;
  const prov = baselineDoc.releaseProvenance;
  const d10 = c.dev10k;
  const d50 = manifest50kDoc.dev50kPhase12Baseline;
  const h3k = manifest50kDoc.sealedHoldout3kPhase12Baseline;
  const h10 = c.sealedPhase10Holdout2400;
  const t624 = tetDoc;
  const t168 = c.tet2027_168_legacy;
  const g1728 = c.grid1728;
  const prf = g1728.phase11To12NonRegressionProof;

  const fmtBucketRow = (label, mc) => {
    const b = mc.coveredPalaceBuckets;
    return `| ${label} | ${mc.chartsEvaluated.toLocaleString('en-US')} | ${mc.tier1MeanPalacesPerChart.toFixed(2)} | ${mc.tier1AMeanPalacesPerChart.toFixed(2)} | ${b['0'].charts} (${b['0'].pct}%) | ${b['1-3'].charts} (${b['1-3'].pct}%) | ${b['4-6'].charts} (${b['4-6'].pct}%) | ${b['7-9'].charts} (${b['7-9'].pct}%) | ${b['10-11'].charts} (${b['10-11'].pct}%) | ${b['12'].charts} (${b['12'].pct}%) | ${mc.allFourPriorityPalaces.tier1Count} (${mc.allFourPriorityPalaces.tier1Pct}%) | ${mc.thanHostPalace.tier1Count} (${mc.thanHostPalace.tier1Pct}%) |`;
  };

  const lines = [
    '# Phase 13A — Measurement Correction, 50,000-Chart Deterministic Corpus, Sealed Holdout & Phase 12 Baseline Report',
    '',
    `**Baseline Commit SHA:** \`${baselineDoc.baselineHeadSha}\` (Phase 12 Complete, PR #1195 merged)`,
    `**Canonical Release Artifact:** \`v3-release.v1.json\` LF SHA-256 \`${prov.v3ReleaseSha256Lf}\``,
    `**Canonical AI Ledger:** \`ai-release-ledger.json\` LF SHA-256 \`${prov.aiLedgerSha256Lf}\``,
    `**Inventory & Authority:** \`${prov.inventory.registered}\` registered / \`${prov.inventory.released}\` \`RELEASED\` / \`${prov.inventory.withheld}\` \`WITHHELD\` / \`${prov.inventory.served}\` \`SERVED\` (\`MAJ_EXP=${prov.inventory.majorExplicit}\`, \`SUP_EXP=${prov.inventory.supportingExplicit}\`, \`LEVEL_C=${prov.inventory.levelC}\`, \`FORMATION=${prov.inventory.formation}\`); \`${prov.activeAuthorityKeys}\` active authority keys on \`V3_DOMAIN_AUTHORITY_V2_BASE = ${prov.authorityV2Base}\`.`,
    `**Governance:** Read-only P0 measurement baseline executed BEFORE any Phase 13 coverage additions. Zero frozen Phase 8/9/10A/10H artifacts modified; zero individual holdout chart rows committed; \`Docker\`, \`M0\`, \`M1\` remain \`DEFERRED\`.`,
    '',
    '---',
    '',
    '## 1. Anti-Gaming Meaningful Coverage Contract (`phase13MeaningfulCoverage.mjs`)',
    '',
    '- **Strict 12 Canonical Function Palaces (`PALACE_FUNCTION_ORDER`, NEVER 13):** `menh, phu_mau, phuc_duc, dien_trach, quan_loc, no_boc, thien_di, tat_ach, tai_bach, tu_tuc, phu_the, huynh_de`.',
    '- **`Thân` Reported Separately (`thanHostPalace`, `governsIsNeverOccupies: true`):** `Thân` is an overlay on one of the 12 canonical function palaces and is NEVER counted as a 13th palace.',
    '- **Four Non-Gamed Palace Tiers:**',
    '  - **`TIER_1_EXPLICIT_SUBSTANTIVE`**: palace has `>= 1` strictly clean (`availability === "released" && undetermined === false`) item from `major_explicit` (`TIER_1A`), `supporting_explicit` (`TIER_1B`), or `formation_peer` (`TIER_1C`) — **strictly EXCLUDING all `derived_rule` (`MDC-LEVELC-MAJOR/1` and Supporting `LEVEL_C`) and `derived_fallback` (`MDC-LEVELC/2`)**.',
    '  - **`TIER_2_PEER_TAINTED_EXPLICIT`**: fails Tier 1 clean, has `>= 1` `availability === "released" && undetermined === true` explicit/formation item.',
    '  - **`TIER_3_DERIVED_ONLY`**: zero Tier 1/2 explicit/formation readings; covered only by `major_derived` and/or `supporting_derived` (`LEVEL_C`).',
    '  - **`TIER_4_UNCOVERED_GAP`**: zero released readings of any regime.',
    `- **Public-Envelope Parity Check:** \`${baselineDoc.publicEnvelopeParityCheck.chartsChecked}\` stratified charts verified against \`releasedChartReadings(input)\` with **\`${baselineDoc.publicEnvelopeParityCheck.mismatches}\` mismatches** (\`exactParityVerified: ${baselineDoc.publicEnvelopeParityCheck.exactParityVerified}\`).`,
    '',
    '---',
    '',
    '## 2. Exact `1,683 -> 1,681` Non-Regression Proof (Phase 11 `402c9274` -> Phase 12 `78bac5be`)',
    '',
    `> **Verdict:** \`zeroRegressionVerified = ${prf.zeroRegressionVerified}\`. ${prf.driftExplanation}`,
    '',
    '| Pinned `1,728`-Chart Grid Config (`1984..1995` × `12m` × `d=15` × `12` even h) | Phase 11 (`402c9274`, `1,539` rel) | Phase 12 (`78bac5be`, `1,593` rel) | Paired Slot Gains | Paired Slot Losses | Chart Gains / Losses |',
    '| --- | --- | --- | ---: | ---: | --- |',
    `| \`gender = 1\` | \`${prf.gender1.phase11.releasedAny}\` rel / \`${prf.gender1.phase11.strictClean}\` clean / \`${prf.gender1.phase11.chartsWithReleasedAny}\` charts rel (\`${prf.gender1.phase11.chartsWithStrictClean}\` clean) | **\`${prf.gender1.phase12.releasedAny}\`** rel / **\`${prf.gender1.phase12.strictClean}\`** clean / **\`${prf.gender1.phase12.chartsWithReleasedAny}\`** charts rel (**\`${prf.gender1.phase12.chartsWithStrictClean}\`** clean) | \`+${prf.gender1.pairedSlotDiff.releasedGains}\` rel / \`+${prf.gender1.pairedSlotDiff.strictCleanGains}\` clean | **\`${prf.gender1.pairedSlotDiff.releasedLosses}\` rel / \`${prf.gender1.pairedSlotDiff.strictCleanLosses}\` clean** | \`+${prf.gender1.pairedSlotDiff.chartReleasedGains}\` rel (\`+${prf.gender1.pairedSlotDiff.chartStrictCleanGains}\` clean) / **\`0\` losses** |`,
    `| \`alt_ym\` (\`(y+m)%2===0 ? 1 : -1\`) | \`${prf.altYm.phase11.releasedAny}\` rel / \`${prf.altYm.phase11.strictClean}\` clean / \`${prf.altYm.phase11.chartsWithReleasedAny}\` charts rel (\`${prf.altYm.phase11.chartsWithStrictClean}\` clean) | **\`${prf.altYm.phase12.releasedAny}\`** rel / **\`${prf.altYm.phase12.strictClean}\`** clean / **\`${prf.altYm.phase12.chartsWithReleasedAny}\`** charts rel (**\`${prf.altYm.phase12.chartsWithStrictClean}\`** clean) | \`+${prf.altYm.pairedSlotDiff.releasedGains}\` rel / \`+${prf.altYm.pairedSlotDiff.strictCleanGains}\` clean | **\`${prf.altYm.pairedSlotDiff.releasedLosses}\` rel / \`${prf.altYm.pairedSlotDiff.strictCleanLosses}\` clean** | \`+${prf.altYm.pairedSlotDiff.chartReleasedGains}\` rel (\`+${prf.altYm.pairedSlotDiff.chartStrictCleanGains}\` clean) / **\`0\` losses** |`,
    '',
    '---',
    '',
    '## 3. Cross-Cohort Phase 12 (`78bac5be`) Baseline Summary (All 6 Comparable Cohorts)',
    '',
    '| Cohort | Charts | Major Slots | Clean Major (%) | Explicit Clean (%) | Derived Major | Formation-Only | Undet Peers (%) | `not_evaluable` (%) | Charts `>=1` Clean (%) | Empty Major | Empty Tier-1 | Errors |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    `| **1. Dev 10k (\`phase8Corpus\`)** | ${d10.charts.toLocaleString('en-US')} | ${d10.majorSlots.toLocaleString('en-US')} | ${d10.majorOverall.clean_released.toLocaleString('en-US')} (${d10.majorOverall.cleanRatePct}%) | ${d10.majorOverall.clean_explicit.toLocaleString('en-US')} (${d10.majorOverall.explicitCleanRatePct}%) | ${d10.majorOverall.clean_derived_rule.toLocaleString('en-US')} | ${d10.majorOverall.clean_formation_only.toLocaleString('en-US')} | ${d10.majorOverall.released_with_undetermined_peers.toLocaleString('en-US')} (${d10.majorOverall.undeterminedPeerRatePct}%) | ${d10.majorOverall.not_evaluable.toLocaleString('en-US')} (${d10.majorOverall.notEvaluableRatePct}%) | ${d10.majorChartsSummary.chartsWithAtLeastOneCleanHit.toLocaleString('en-US')} (${d10.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${d10.majorChartsSummary.emptyMajorCharts} | ${d10.majorChartsSummary.emptyTier1Charts} | ${d10.majorOverall.error} |`,
    `| **2. Tết 2027 624-Input (\`338\` groups)** | ${t624.window.totalInputs} | ${t624.totals624.attempted.toLocaleString('en-US')} | ${t624.totals624.clean_released.toLocaleString('en-US')} (${t624.totals624.cleanRatePct}%) | ${t624.totals624.clean_explicit.toLocaleString('en-US')} (${t624.totals624.explicitCleanRatePct}%) | ${t624.totals624.clean_derived_rule} | ${t624.totals624.clean_formation_only} | ${t624.totals624.released_with_undetermined_peers} (${t624.totals624.undeterminedPeerRatePct}%) | ${t624.totals624.not_evaluable.toLocaleString('en-US')} (${t624.totals624.notEvaluableRatePct}%) | ${t624.totals624.chartsWithAtLeastOneCleanHit} (${t624.totals624.chartsWithAtLeastOneCleanHitPct}%) | ${t624.totals624.emptyMajorCharts} | ${t624.totals624.emptyTier1Charts} | ${t624.totals624.error} |`,
    `| **3. Legacy Tết 168 *(secondary only)*** | ${t168.charts} | ${t168.majorSlots.toLocaleString('en-US')} | ${t168.majorOverall.clean_released} (${t168.majorOverall.cleanRatePct}%) | ${t168.majorOverall.clean_explicit} (${t168.majorOverall.explicitCleanRatePct}%) | ${t168.majorOverall.clean_derived_rule} | ${t168.majorOverall.clean_formation_only} | ${t168.majorOverall.released_with_undetermined_peers} (${t168.majorOverall.undeterminedPeerRatePct}%) | ${t168.majorOverall.not_evaluable} (${t168.majorOverall.notEvaluableRatePct}%) | ${t168.majorChartsSummary.chartsWithAtLeastOneCleanHit} (${t168.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${t168.majorChartsSummary.emptyMajorCharts} | ${t168.majorChartsSummary.emptyTier1Charts} | ${t168.majorOverall.error} |`,
    `| **4a. Pinned Grid 1,728 (\`alt_ym\`)** | ${g1728.altYm.charts.toLocaleString('en-US')} | ${g1728.altYm.majorSlots.toLocaleString('en-US')} | ${g1728.altYm.majorOverall.clean_released.toLocaleString('en-US')} (${g1728.altYm.majorOverall.cleanRatePct}%) | ${g1728.altYm.majorOverall.clean_explicit.toLocaleString('en-US')} (${g1728.altYm.majorOverall.explicitCleanRatePct}%) | ${g1728.altYm.majorOverall.clean_derived_rule.toLocaleString('en-US')} | ${g1728.altYm.majorOverall.clean_formation_only} | ${g1728.altYm.majorOverall.released_with_undetermined_peers} (${g1728.altYm.majorOverall.undeterminedPeerRatePct}%) | ${g1728.altYm.majorOverall.not_evaluable.toLocaleString('en-US')} (${g1728.altYm.majorOverall.notEvaluableRatePct}%) | ${g1728.altYm.majorChartsSummary.chartsWithAtLeastOneCleanHit.toLocaleString('en-US')} (${g1728.altYm.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${g1728.altYm.majorChartsSummary.emptyMajorCharts} | ${g1728.altYm.majorChartsSummary.emptyTier1Charts} | ${g1728.altYm.majorOverall.error} |`,
    `| **4b. Pinned Grid 1,728 (\`gender=1\`)** | ${g1728.gender1.charts.toLocaleString('en-US')} | ${g1728.gender1.majorSlots.toLocaleString('en-US')} | ${g1728.gender1.majorOverall.clean_released.toLocaleString('en-US')} (${g1728.gender1.majorOverall.cleanRatePct}%) | ${g1728.gender1.majorOverall.clean_explicit.toLocaleString('en-US')} (${g1728.gender1.majorOverall.explicitCleanRatePct}%) | ${g1728.gender1.majorOverall.clean_derived_rule.toLocaleString('en-US')} | ${g1728.gender1.majorOverall.clean_formation_only} | ${g1728.gender1.majorOverall.released_with_undetermined_peers} (${g1728.gender1.majorOverall.undeterminedPeerRatePct}%) | ${g1728.gender1.majorOverall.not_evaluable.toLocaleString('en-US')} (${g1728.gender1.majorOverall.notEvaluableRatePct}%) | ${g1728.gender1.majorChartsSummary.chartsWithAtLeastOneCleanHit.toLocaleString('en-US')} (${g1728.gender1.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${g1728.gender1.majorChartsSummary.emptyMajorCharts} | ${g1728.gender1.majorChartsSummary.emptyTier1Charts} | ${g1728.gender1.majorOverall.error} |`,
    `| **5. Sealed Phase 10 Holdout (\`2.4k\`)** | ${h10.charts.toLocaleString('en-US')} | ${h10.majorSlots.toLocaleString('en-US')} | ${h10.majorOverall.clean_released.toLocaleString('en-US')} (${h10.majorOverall.cleanRatePct}%) | ${h10.majorOverall.clean_explicit.toLocaleString('en-US')} (${h10.majorOverall.explicitCleanRatePct}%) | ${h10.majorOverall.clean_derived_rule.toLocaleString('en-US')} | ${h10.majorOverall.clean_formation_only} | ${h10.majorOverall.released_with_undetermined_peers} (${h10.majorOverall.undeterminedPeerRatePct}%) | ${h10.majorOverall.not_evaluable.toLocaleString('en-US')} (${h10.majorOverall.notEvaluableRatePct}%) | ${h10.majorChartsSummary.chartsWithAtLeastOneCleanHit.toLocaleString('en-US')} (${h10.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${h10.majorChartsSummary.emptyMajorCharts} | ${h10.majorChartsSummary.emptyTier1Charts} | ${h10.majorOverall.error} |`,
    `| **6a. NEW Phase 13 Dev 50k (\`20\` shards)** | ${d50.charts.toLocaleString('en-US')} | ${d50.majorSlots.toLocaleString('en-US')} | ${d50.majorOverall.clean_released.toLocaleString('en-US')} (${d50.majorOverall.cleanRatePct}%) | ${d50.majorOverall.clean_explicit.toLocaleString('en-US')} (${d50.majorOverall.explicitCleanRatePct}%) | ${d50.majorOverall.clean_derived_rule.toLocaleString('en-US')} | ${d50.majorOverall.clean_formation_only.toLocaleString('en-US')} | ${d50.majorOverall.released_with_undetermined_peers.toLocaleString('en-US')} (${d50.majorOverall.undeterminedPeerRatePct}%) | ${d50.majorOverall.not_evaluable.toLocaleString('en-US')} (${d50.majorOverall.notEvaluableRatePct}%) | ${d50.majorChartsSummary.chartsWithAtLeastOneCleanHit.toLocaleString('en-US')} (${d50.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${d50.majorChartsSummary.emptyMajorCharts} | ${d50.majorChartsSummary.emptyTier1Charts} | ${d50.majorOverall.error} |`,
    `| **6b. NEW Sealed Phase 13 Holdout (\`3k\`)** | ${h3k.charts.toLocaleString('en-US')} | ${h3k.majorSlots.toLocaleString('en-US')} | ${h3k.majorOverall.clean_released.toLocaleString('en-US')} (${h3k.majorOverall.cleanRatePct}%) | ${h3k.majorOverall.clean_explicit.toLocaleString('en-US')} (${h3k.majorOverall.explicitCleanRatePct}%) | ${h3k.majorOverall.clean_derived_rule.toLocaleString('en-US')} | ${h3k.majorOverall.clean_formation_only} | ${h3k.majorOverall.released_with_undetermined_peers} (${h3k.majorOverall.undeterminedPeerRatePct}%) | ${h3k.majorOverall.not_evaluable.toLocaleString('en-US')} (${h3k.majorOverall.notEvaluableRatePct}%) | ${h3k.majorChartsSummary.chartsWithAtLeastOneCleanHit.toLocaleString('en-US')} (${h3k.majorChartsSummary.chartsWithAtLeastOneCleanHitPct}%) | ${h3k.majorChartsSummary.emptyMajorCharts} | ${h3k.majorChartsSummary.emptyTier1Charts} | ${h3k.majorOverall.error} |`,
    '',
    '### Phase 10H (`0b0e8a86`) -> Phase 12 (`78bac5be`) Cumulative Delta (Same Cohorts)',
    '',
    `- **Dev 10k (\`140,000\` major slots):** Clean \`${d10.deltaVsPhase10H.phase10hClean.toLocaleString('en-US')} -> ${d10.deltaVsPhase10H.phase12Clean.toLocaleString('en-US')}\` (**\`${d10.deltaVsPhase10H.cleanDelta >= 0 ? '+' : ''}${d10.deltaVsPhase10H.cleanDelta.toLocaleString('en-US')}\`**), Explicit Clean \`${d10.deltaVsPhase10H.phase10hExplicit.toLocaleString('en-US')} -> ${d10.deltaVsPhase10H.phase12Explicit.toLocaleString('en-US')}\` (**\`${d10.deltaVsPhase10H.explicitDelta >= 0 ? '+' : ''}${d10.deltaVsPhase10H.explicitDelta.toLocaleString('en-US')}\`**), \`not_evaluable\` \`${d10.deltaVsPhase10H.phase10hNotEvaluable.toLocaleString('en-US')} -> ${d10.deltaVsPhase10H.phase12NotEvaluable.toLocaleString('en-US')}\` (\`${d10.deltaVsPhase10H.notEvaluableDelta >= 0 ? '+' : ''}${d10.deltaVsPhase10H.notEvaluableDelta.toLocaleString('en-US')}\`), Empty Major Charts \`${d10.deltaVsPhase10H.phase10hEmptyCharts} -> ${d10.deltaVsPhase10H.phase12EmptyCharts}\` (\`${d10.deltaVsPhase10H.emptyChartsDelta}\`).`,
    `- **Sealed Phase 10 Holdout (\`2,400\` charts / \`33,600\` slots):** Clean \`${h10.deltaVsPhase10H.phase10hClean.toLocaleString('en-US')} -> ${h10.deltaVsPhase10H.phase12Clean.toLocaleString('en-US')}\` (**\`+${h10.deltaVsPhase10H.cleanDelta}\`**), Explicit Clean \`${h10.deltaVsPhase10H.phase10hExplicit.toLocaleString('en-US')} -> ${h10.deltaVsPhase10H.phase12Explicit.toLocaleString('en-US')}\` (**\`+${h10.deltaVsPhase10H.explicitDelta}\`**), \`not_evaluable\` \`${h10.deltaVsPhase10H.phase10hNotEvaluable.toLocaleString('en-US')} -> ${h10.deltaVsPhase10H.phase12NotEvaluable.toLocaleString('en-US')}\` (\`${h10.deltaVsPhase10H.notEvaluableDelta >= 0 ? '+' : ''}${h10.deltaVsPhase10H.notEvaluableDelta}\`).`,
    `- **Tết 2027 \`624\`-Input (\`338\` groups):** Clean \`${t624.deltaVsPhase10H.phase10hClean} -> ${t624.deltaVsPhase10H.phase12Clean}\` (**\`+${t624.deltaVsPhase10H.cleanDelta}\`**), Explicit Clean \`${t624.deltaVsPhase10H.phase10hExplicit} -> ${t624.deltaVsPhase10H.phase12Explicit}\` (**\`+${t624.deltaVsPhase10H.explicitDelta}\`**), Empty Inputs \`${t624.deltaVsPhase10H.phase10hEmptyInputs} -> ${t624.deltaVsPhase10H.phase12EmptyInputs}\` (Empty Distinct Groups: \`${t624.deltaVsPhase10H.phase10hEmptyDistinctGroups} -> ${t624.deltaVsPhase10H.phase12EmptyDistinctGroups}\`).`,
    '',
    '---',
    '',
    '## 4. Tier-1 Meaningful Palace Coverage Distribution (Strictly Excluding All Derived / Level-C)',
    '',
    '| Cohort | Charts | Mean Tier-1 | Mean Tier-1A | `0` Palaces | `1-3` Palaces | `4-6` Palaces | `7-9` Palaces | `10-11` Palaces | `12` Palaces | All 4 Priority Tier-1 | `Thân` Host Tier-1 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    fmtBucketRow('Dev 10k', d10.meaningfulCoverage),
    fmtBucketRow('Tết 2027 624', t624.meaningfulCoverage624),
    fmtBucketRow('Legacy Tết 168', t168.meaningfulCoverage),
    fmtBucketRow('Grid 1,728 (`alt_ym`)', g1728.altYm.meaningfulCoverage),
    fmtBucketRow('Sealed P10 Holdout `2.4k`', h10.meaningfulCoverage),
    fmtBucketRow('**Phase 13 Dev 50k**', d50.meaningfulCoverage),
    fmtBucketRow('**Sealed P13 Holdout `3k`**', h3k.meaningfulCoverage),
    '',
    '### Full `0..12` Tier-1 Meaningful Palace Histogram (`50,000`-Chart Dev Baseline)',
    '',
    '| Tier-1 Palaces (`0..12`) | `0` | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | `10` | `11` | `12` |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    `| **Tier-1 (1A+1B+1C)** | ${Array.from({ length: 13 }, (_, k) => d50.meaningfulCoverage.tier1PalaceHistogram[String(k)]).join(' | ')} |`,
    `| **Tier-1A (Major Explicit)** | ${Array.from({ length: 13 }, (_, k) => d50.meaningfulCoverage.tier1APalaceHistogram[String(k)]).join(' | ')} |`,
    '',
    '---',
    '',
    '## 5. `50,000`-Chart Stratification & Sealed `3,000`-Chart 5-Way Zero-Overlap Proof',
    '',
    `- **Phase 13 Dev 50k (\`phase13Corpus50k.mjs\`):** \`${manifest50kDoc.dev50kManifest.size.toLocaleString('en-US')}\` unique \`COMPUTED\` charts across \`${manifest50kDoc.dev50kManifest.shardCount}\` shards (\`${manifest50kDoc.dev50kManifest.groupIntegrity.uniqueNatalFactGroups.toLocaleString('en-US')}\` unique natal groups): \`${manifest50kDoc.dev50kManifest.coverage.erasCovered}/4\` eras (\`1960..2199\`), \`${manifest50kDoc.dev50kManifest.coverage.lunarMonthsCovered}/12\` lunar months, leap months explicitly covered (\`leapDayLe15 = ${manifest50kDoc.dev50kManifest.strata.leapMonth.leapDayLe15}\`, \`leapDayGt15 = ${manifest50kDoc.dev50kManifest.strata.leapMonth.leapDayGt15}\`), \`${manifest50kDoc.dev50kManifest.coverage.hoursCovered}/12\` hour branches, \`${manifest50kDoc.dev50kManifest.coverage.gendersCovered}/2\` genders, \`${manifest50kDoc.dev50kManifest.coverage.layoutsCovered}/144\` layouts, \`${manifest50kDoc.dev50kManifest.coverage.layoutGenderCovered}/288\` layout×gender, \`${manifest50kDoc.dev50kManifest.coverage.validJiaziCovered}/60\` Jiazi, \`${manifest50kDoc.dev50kManifest.coverage.jiaziCucCovered}/300\` Jiazi×Cục. Manifest SHA-256: \`${manifest50kDoc.dev50kManifest.digests.manifestSha256}\`.`,
    `- **Sealed Phase 13 Holdout 3k:** \`${manifest50kDoc.sealedHoldout3kManifest.size.toLocaleString('en-US')}\` unseen \`COMPUTED\` charts (\`${manifest50kDoc.sealedHoldout3kManifest.zeroOverlapProof.holdoutUniqueNatalGroups.toLocaleString('en-US')}\` unique natal groups, \`${manifest50kDoc.sealedHoldout3kManifest.coverage.layoutsCovered}/144\` layouts, \`${manifest50kDoc.sealedHoldout3kManifest.coverage.layoutGenderCovered}/288\` layout×gender), **\`strictFiveWayZeroOverlapVerified: ${manifest50kDoc.sealedHoldout3kManifest.zeroOverlapProof.strictFiveWayZeroOverlapVerified}\`** (\`0\` overlap by both \`inputKey\` and \`groupKey\` against Phase 8 \`10k\`, Phase 9 \`2.4k\`, Phase 10 \`2.4k\`, curated/boundary witnesses, Tết 2027 \`720\`, AND Phase 13 Dev \`50k\`). Zero individual holdout rows committed; \`holdoutRowsDigest = ${manifest50kDoc.sealedHoldout3kManifest.digests.holdoutRowsDigest}\`.`,
    '',
    '---',
    '',
    '## 6. Empty-Chart & `not_evaluable` Root-Cause Cluster Ranking (`50,000`-Chart Dev Baseline)',
    '',
    '### Top 15 `not_evaluable` Major Cells (`starId|palaceId`)',
    '',
    '| Rank | Cell (`starId|palaceId`) | `not_evaluable` Slots (out of `700,000`) |',
    '| ---: | --- | ---: |',
    ...d50.rootCauseRankings.topNotEvaluableMajorCells.slice(0, 15).map((r, i) => `| ${i + 1} | \`${r.key}\` | ${r.count.toLocaleString('en-US')} |`),
    '',
    '### Top 15 Empty-Major-Chart Blocking Layouts (`menhBranch:tuviBranch`) & Blocking Cells',
    '',
    '| Rank | Blocking Layout (`menh:tuvi`) | Empty Major Charts | Top Blocking Cell in Empty Major Charts | Count |',
    '| ---: | --- | ---: | --- | ---: |',
    ...Array.from({ length: 15 }, (_, i) => {
      const ly = d50.rootCauseRankings.emptyMajorChartTopLayouts[i];
      const cl = d50.rootCauseRankings.emptyMajorChartTopBlockingCells[i];
      return `| ${i + 1} | ${ly ? `\`${ly.key}\`` : '—'} | ${ly ? ly.count.toLocaleString('en-US') : '—'} | ${cl ? `\`${cl.key}\`` : '—'} | ${cl ? cl.count.toLocaleString('en-US') : '—'} |`;
    }),
    '',
    '---',
    '',
    '## 7. Tết Đinh Mùi 2027 (`624` Inputs / `338` Groups) Female-Chart Spotlight & Weak-Group Inventory',
    '',
    '| Gender Slice (`624` Inputs / `338` Groups) | Major Clean (%) | Priority-4 Major Clean (%) | Mean Tier-1 Palaces | Mean Tier-1A Palaces | All 4 Priority Tier-1 (%) | `Thân` Host Tier-1 (%) | Empty Major | Empty Tier-1 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    `| **Male (\`312\` inputs)** | ${t624.byGender.inputs624.male.major.clean_released} (${t624.byGender.inputs624.male.major.cleanRatePct}%) | ${t624.byGender.inputs624.male.priority4Major.clean_released} (${t624.byGender.inputs624.male.priority4Major.cleanRatePct}%) | ${t624.byGender.inputs624.male.tier1MeanPalaces} | ${t624.byGender.inputs624.male.tier1AMeanPalaces} | ${t624.byGender.inputs624.male.allFourPriorityTier1Count} (${t624.byGender.inputs624.male.allFourPriorityTier1Pct}%) | ${t624.byGender.inputs624.male.thanHostTier1Count} (${t624.byGender.inputs624.male.thanHostTier1Pct}%) | ${t624.byGender.inputs624.male.emptyMajorCharts} | ${t624.byGender.inputs624.male.emptyTier1Charts} |`,
    `| **Female (\`312\` inputs)** | ${t624.byGender.inputs624.female.major.clean_released} (${t624.byGender.inputs624.female.major.cleanRatePct}%) | ${t624.byGender.inputs624.female.priority4Major.clean_released} (${t624.byGender.inputs624.female.priority4Major.cleanRatePct}%) | ${t624.byGender.inputs624.female.tier1MeanPalaces} | ${t624.byGender.inputs624.female.tier1AMeanPalaces} | ${t624.byGender.inputs624.female.allFourPriorityTier1Count} (${t624.byGender.inputs624.female.allFourPriorityTier1Pct}%) | ${t624.byGender.inputs624.female.thanHostTier1Count} (${t624.byGender.inputs624.female.thanHostTier1Pct}%) | ${t624.byGender.inputs624.female.emptyMajorCharts} | ${t624.byGender.inputs624.female.emptyTier1Charts} |`,
    `| **Male (\`169\` distinct groups)** | ${t624.byGender.distinctGroups338.male.major.clean_released} (${t624.byGender.distinctGroups338.male.major.cleanRatePct}%) | ${t624.byGender.distinctGroups338.male.priority4Major.clean_released} (${t624.byGender.distinctGroups338.male.priority4Major.cleanRatePct}%) | ${t624.byGender.distinctGroups338.male.tier1MeanPalaces} | ${t624.byGender.distinctGroups338.male.tier1AMeanPalaces} | ${t624.byGender.distinctGroups338.male.allFourPriorityTier1Count} (${t624.byGender.distinctGroups338.male.allFourPriorityTier1Pct}%) | ${t624.byGender.distinctGroups338.male.thanHostTier1Count} (${t624.byGender.distinctGroups338.male.thanHostTier1Pct}%) | ${t624.byGender.distinctGroups338.male.emptyMajorCharts} | ${t624.byGender.distinctGroups338.male.emptyTier1Charts} |`,
    `| **Female (\`169\` distinct groups)** | ${t624.byGender.distinctGroups338.female.major.clean_released} (${t624.byGender.distinctGroups338.female.major.cleanRatePct}%) | ${t624.byGender.distinctGroups338.female.priority4Major.clean_released} (${t624.byGender.distinctGroups338.female.priority4Major.cleanRatePct}%) | ${t624.byGender.distinctGroups338.female.tier1MeanPalaces} | ${t624.byGender.distinctGroups338.female.tier1AMeanPalaces} | ${t624.byGender.distinctGroups338.female.allFourPriorityTier1Count} (${t624.byGender.distinctGroups338.female.allFourPriorityTier1Pct}%) | ${t624.byGender.distinctGroups338.female.thanHostTier1Count} (${t624.byGender.distinctGroups338.female.thanHostTier1Pct}%) | ${t624.byGender.distinctGroups338.female.emptyMajorCharts} | ${t624.byGender.distinctGroups338.female.emptyTier1Charts} |`,
    '',
    `- **Remaining Weak / Empty Groups (\`338\` distinct groups):** \`${t624.distinctNatalGroups338.emptyMajorGroupsCount}\` empty-major groups, \`${t624.distinctNatalGroups338.emptyTier1GroupsCount}\` empty-Tier-1 groups, \`${t624.distinctNatalGroups338.weaklyCoveredTier1Le2GroupsCount}\` weakly covered (\`<= 2\` Tier-1 palaces) groups. Full per-group root-cause inventory lives in [\`phase13a-tet2027-624-baseline.v1.json\`](phase13a-tet2027-624-baseline.v1.json).`,
    `- **Adjacent Controls (\`2027-01-29\` & \`2027-02-12\`, \`96\` inputs):** Clean \`${t624.adjacentControls96.majorOverall.clean_released}/${t624.adjacentControls96.majorOverall.attempted}\` (\`${t624.adjacentControls96.majorOverall.cleanRatePct}%\`), Mean Tier-1 Palaces \`${t624.adjacentControls96.meaningfulCoverage.tier1MeanPalacesPerChart}\`, \`${t624.adjacentControls96.majorOverall.error}\` errors.`,
    '',
    '---',
    '',
    '## 8. Committed Artifact Digests',
    '',
    `- [\`phase13a-baseline.v1.json\`](phase13a-baseline.v1.json) — \`deterministicDigest\`: \`${baselineDoc.deterministicDigest}\``,
    `- [\`phase13a-tet2027-624-baseline.v1.json\`](phase13a-tet2027-624-baseline.v1.json) — \`deterministicDigest\`: \`${tetDoc.deterministicDigest}\``,
    `- [\`phase13a-50k-and-holdout-manifest.v1.json\`](phase13a-50k-and-holdout-manifest.v1.json) — \`deterministicDigest\`: \`${manifest50kDoc.deterministicDigest}\``,
    ''
  ];

  return `${lines.join('\n')}\n`;
}

export function comparePhase13Baselines(baseDoc, candDoc) {
  const comparePair = (label, b, c) => {
    const bMc = b.meaningfulCoverage;
    const cMc = c.meaningfulCoverage;
    const palacesWithTier1Loss = [];
    for (const p of PALACE_FUNCTION_ORDER) {
      if ((cMc.byPalace[p]?.tier1 ?? 0) < (bMc.byPalace[p]?.tier1 ?? 0)) {
        palacesWithTier1Loss.push(p);
      }
    }
    return {
      cohort: label,
      majorCleanDelta: c.majorOverall.clean_released - b.majorOverall.clean_released,
      majorExplicitDelta: c.majorOverall.clean_explicit - b.majorOverall.clean_explicit,
      notEvaluableDelta: c.majorOverall.not_evaluable - b.majorOverall.not_evaluable,
      emptyMajorDelta: c.majorChartsSummary.emptyMajorCharts - b.majorChartsSummary.emptyMajorCharts,
      emptyTier1Delta: c.majorChartsSummary.emptyTier1Charts - b.majorChartsSummary.emptyTier1Charts,
      tier1MeanPalacesDelta: Number((cMc.tier1MeanPalacesPerChart - bMc.tier1MeanPalacesPerChart).toFixed(3)),
      allFourPriorityTier1Delta: cMc.allFourPriorityPalaces.tier1Count - bMc.allFourPriorityPalaces.tier1Count,
      thanHostTier1Delta: cMc.thanHostPalace.tier1Count - bMc.thanHostPalace.tier1Count,
      palacesWithTier1Loss
    };
  };

  return {
    baseHeadSha: baseDoc.baselineHeadSha,
    candHeadSha: candDoc.baselineHeadSha,
    baseReleaseSha: baseDoc.releaseProvenance.v3ReleaseSha256Lf,
    candReleaseSha: candDoc.releaseProvenance.v3ReleaseSha256Lf,
    comparisons: [
      comparePair('dev10k', baseDoc.cohorts.dev10k, candDoc.cohorts.dev10k),
      comparePair('sealedPhase10Holdout2400', baseDoc.cohorts.sealedPhase10Holdout2400, candDoc.cohorts.sealedPhase10Holdout2400),
      comparePair('grid1728_altYm', baseDoc.cohorts.grid1728.altYm, candDoc.cohorts.grid1728.altYm),
      comparePair('grid1728_gender1', baseDoc.cohorts.grid1728.gender1, candDoc.cohorts.grid1728.gender1)
    ]
  };
}

// Purpose-limited non-holdout diagnostic for Phase 13D. No caller-provided rows,
// corpus-generation hooks, checkpoint reuse, or access to sealed manifests.
export async function runPhase13TetOnly({ workers = 2, expectedHead } = {}) {
  if (!Number.isInteger(workers) || workers < 1 || workers > 4) throw new Error('Tet workers must be 1..4');
  const head = gitHeadSha();
  if (!/^[a-f0-9]{40}$/.test(expectedHead ?? '') || head !== expectedHead) {
    throw new Error('Explicit expected HEAD must equal the exact current commit');
  }
  if (execFileSync('git', ['status', '--porcelain'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim()) {
    throw new Error('Tet diagnostic requires a clean checkout');
  }
  const { verifyTetArchiveAndPrepare, summarizeTetReportingGroups, sha256 } = await import('./phase13TetProtocol.mjs');
  const manifest = verifyTetArchiveAndPrepare();

  // Verify real calendar and group identity before opening any worker.
  const dateMatrix = manifest.dateMatrix.map(d => {
    const [year, month, day] = d.iso.split('-').map(Number);
    const cal = convertB3({ year, month, day });
    if (!cal?.ok || !cal?.lunar || !cal?.calendar || cal.lunar.isLeapMonth !== false) throw new Error(`Calendar/non-leap-month error: ${d.iso}`);
    const e4b = classifyTetVsLapXuanWindow({ year, month, day }, cal.lunar.lunarYear);
    return {
      iso: d.iso, isControl: d.isControl,
      lunarDate: `${cal.lunar.lunarDay}/${cal.lunar.lunarMonth}/${cal.lunar.lunarYear}`,
      canChiYear: `${cal.lunar.canName} ${cal.lunar.chiName}`,
      certainty: cal.calendar.certainty, e4bStatus: e4b?.windowStatus ?? null
    };
  });
  if (JSON.stringify(dateMatrix) !== JSON.stringify(manifest.dateMatrix)) throw new Error('Tet calendar date matrix drift');
  function verifiedGroupRows(rows, expectGroups, expectCanonicalGroups) {
    const assignments = new Map();
    const keys = new Set();
    const canonicalKeys = new Set();
    for (const row of rows) {
      const cast = normalizedChartCastOf({ name: '', ...row.input });
      if (!cast?.chart?.ok) throw new Error(`Cast error: ${row.inputId}`);
      const canonicalGroupKey = natalFactGroupKeyOf(cast);
      canonicalKeys.add(canonicalGroupKey);
      const reportingKey = `${canonicalGroupKey}|lateTy:${row.input.hour === 23 ? 1 : 0}`;
      if (row.expectedReportingKey !== undefined && row.expectedReportingKey !== reportingKey) {
        throw new Error(`Tet archived group drift: ${row.inputId}`);
      }
      if (assignments.has(row.representativeId) && assignments.get(row.representativeId) !== reportingKey) {
        throw new Error(`Tet representative grouping drift: ${row.inputId}`);
      }
      assignments.set(row.representativeId, reportingKey);
      keys.add(reportingKey);
    }
    if (keys.size !== expectGroups || assignments.size !== expectGroups || canonicalKeys.size !== expectCanonicalGroups) throw new Error('Tet distinct group census drift');
    return Object.fromEntries(assignments);
  }
  const groupAssignments = verifiedGroupRows(manifest.priority, 338, 312);
  const controlAssignments = verifiedGroupRows(manifest.controls, 52, 48);

  const releasePath = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
  const ledgerPath = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
  const release = JSON.parse(fs.readFileSync(releasePath, 'utf8'));
  const provenance = {
    head, tree: execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim(),
    releaseSha256Raw: sha256(fs.readFileSync(releasePath)),
    ledgerSha256Raw: sha256(fs.readFileSync(ledgerPath)),
    authorityV1Base: V3_DOMAIN_AUTHORITY_BASE, authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    activeAuthorityKeys: defaultV3Release.activeDecisionIds()?.length ?? 0,
    registered: release.candidates.length,
    released: release.candidates.filter(c => c.publication === 'released').length,
    withheld: release.candidates.filter(c => c.publication === 'withheld').length
  };
  const pool = new PersistentEvalPool(workers);
  const result = {};
  try {
    await pool.init();
    // Fixed shard partition: deterministic evidence across worker-count changes.
    for (const [label, rows, shards, assignments, expected] of [
      ['tet624', manifest.priority, 4, groupAssignments, { reportingGroups: 338, canonicalKeys: 312 }],
      ['tet96Controls', manifest.controls, 2, controlAssignments, { reportingGroups: 52, canonicalKeys: 48 }]
    ]) {
      const measured = await evaluateCohortSharded(pool, {
        cohortId: label, entries: rows, shardCount: shards, includePerChartRows: true, resume: false
      });
      const { outcomeBytes, palaceIndexBytes, perChartRows } = measured._raw;
      if (outcomeBytes.length !== rows.length * 14 || palaceIndexBytes.length !== rows.length * 14 ||
          perChartRows?.length !== rows.length || measured.majorOverall.error !== 0 || measured.supporting.errorSelections !== 0 ||
          outcomeBytes.some(c => c > 7) || palaceIndexBytes.some(c => c >= 12)) {
        throw new Error(`Tet diagnostic incomplete/error: ${label}`);
      }
      result[label] = {
        summary: stripRaw(measured),
        reportingGroupSummary: summarizeTetReportingGroups(rows, assignments, measured._raw, expected),
        inputIds: rows.map(r => r.inputId),
        outcomeBytesBase64: Buffer.from(outcomeBytes).toString('base64'),
        palaceIndexBytesBase64: Buffer.from(palaceIndexBytes).toString('base64'),
        perChartRows
      };
    }
  } finally { await pool.shutdown(); }
  const body = {
    schema: 'b3.phase13d-tet-only-diagnostic-draft/1',
    status: 'NON_HOLDOUT_DIAGNOSTIC_ONLY_NOT_POST13C_GATE',
    provenance, inputManifestDigest: manifest.inputManifestDigest, dateMatrix,
    majorStarOrder: MAJOR_STAR_ORDER, palaceFunctionOrder: PALACE_FUNCTION_ORDER,
    priorityReportingGroups: groupAssignments, controlReportingGroups: controlAssignments,
    ...result
  };
  return { ...body, deterministicDigest: sha256(JSON.stringify(canonicalSort(body))) };
}

export async function runPhase13Baseline({
  workers = 8,
  size50k = DEFAULT_PHASE13_CORPUS_SIZE,
  shards50k = DEFAULT_PHASE13_SHARDS,
  holdout3kSize = DEFAULT_PHASE13_HOLDOUT_SIZE,
  checkpointDir = path.join(os.tmpdir(), 'b3-phase13-eval-checkpoints'),
  resume = true,
  write = false
} = {}) {
  const startedAt = Date.now();
  const headSha = gitHeadSha();
  const v3ReleasePath = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json');
  const aiLedgerPath = path.join(REPO_ROOT, 'docs', 'knowledge', 'releases', 'v3-interpretation-units', 'ai-release-ledger.json');
  const v3ReleaseSha256Lf = sha256FileLf(v3ReleasePath);
  const aiLedgerSha256Lf = sha256FileLf(aiLedgerPath);
  const releaseDoc = JSON.parse(fs.readFileSync(v3ReleasePath, 'utf8'));
  const registeredCount = releaseDoc.candidates.length;
  const releasedCount = releaseDoc.candidates.filter((c) => c.publication === 'released').length;
  const withheldCount = releaseDoc.candidates.filter((c) => c.publication === 'withheld').length;

  const p10hEvalDoc = JSON.parse(fs.readFileSync(PHASE10H_EVAL_PATH, 'utf8'));
  const p10hTetDoc = JSON.parse(fs.readFileSync(PHASE10H_TET_PATH, 'utf8'));
  const p10HoldoutManifest = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, 'utf8'));

  const releaseProvenance = {
    v3ReleaseSha256Lf,
    aiLedgerSha256Lf,
    authorityV1Base: V3_DOMAIN_AUTHORITY_BASE,
    authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    activeAuthorityKeys: defaultV3Release.activeDecisionIds()?.length ?? 0,
    inventory: {
      registered: registeredCount,
      released: releasedCount,
      withheld: withheldCount,
      served: releasedCount - 6, // 2 allowlisted dead + 4 Rule-E CONTESTED held
      majorExplicit: 487,
      supportingExplicit: 230,
      levelC: 847,
      formation: 29
    }
  };

  console.error(`[Phase13] Generating corpora (dev10k, tet624+96, tet168, grid1728x2, p10Holdout2400, dev${size50k}, p13Holdout${holdout3kSize})...`);
  const dev10kGen = generatePhase8Corpus({ size: PHASE8_DEFAULT_SIZE, seed: PHASE8_CORPUS_SEED, splitSeed: PHASE8_SPLIT_SEED });
  const tet624Inputs = buildTet2027Inputs({ includeControls: false });
  const tet96Controls = buildTet2027Inputs({ includeControls: true }).filter((r) => r.isControl);
  const tet168Inputs = buildLegacyTet168Inputs();
  const grid1728AltYm = buildPinnedGrid1728Inputs('alt_ym');
  const grid1728Gender1 = buildPinnedGrid1728Inputs('gender_1');

  const p10Ex = collectPhase10ExcludedSets();
  const p10HoldoutGen = generatePhase9Holdout({
    size: DEFAULT_PHASE10_HOLDOUT_SIZE,
    seed: PHASE10_HOLDOUT_SEED,
    excluded: p10Ex.excludedForGenerator
  });
  if (p10HoldoutGen.manifest.digests.holdoutRowsDigest !== p10HoldoutManifest.digests.holdoutRowsDigest) {
    throw new Error('Phase 10 sealed holdout holdoutRowsDigest mismatch!');
  }

  const dev50kGen = generatePhase13Corpus50k({ size: size50k, seed: PHASE13_CORPUS_SEED, shardCount: shards50k });
  const p13Ex = collectPhase13ExcludedSets({
    phase13DevEntries: dev50kGen.entries,
    phase13DevManifest: dev50kGen.manifest
  });
  const p13HoldoutGen = generatePhase13SealedHoldout({
    size: holdout3kSize,
    seed: PHASE13_HOLDOUT_SEED,
    excluded: p13Ex
  });

  console.error(`[Phase13] Spawning persistent pool (${workers} workers; warming ONCE per worker)...`);
  const pool = new PersistentEvalPool(workers);
  const ckPrefix = v3ReleaseSha256Lf.slice(0, 16);

  let dev10kEval;
  let tet624Eval;
  let tet96Eval;
  let tet168Eval;
  let gridAltYmEval;
  let gridGender1Eval;
  let p10HoldoutEval;
  let dev50kEval;
  let p13HoldoutEval;

  try {
    await pool.init();
    console.error(`[Phase13] Workers warmed in ${((Date.now() - startedAt) / 1000).toFixed(1)}s. Evaluating cohorts...`);

    const t1 = Date.now();
    dev10kEval = await evaluateCohortSharded(pool, {
      cohortId: 'dev10k',
      entries: dev10kGen.entries,
      shardCount: Math.max(workers, 8),
      checkpointDir,
      checkpointKey: `${ckPrefix}-${dev10kGen.manifest.digests.corpusRowsDigest.slice(0, 12)}`,
      resume
    });
    console.error(`[Phase13] Cohort 1 (dev10k) done in ${((Date.now() - t1) / 1000).toFixed(1)}s`);

    const t2 = Date.now();
    tet624Eval = await evaluateCohortSharded(pool, {
      cohortId: 'tet624',
      entries: tet624Inputs,
      shardCount: Math.min(workers, 8),
      includePerChartRows: true
    });
    tet96Eval = await evaluateCohortSharded(pool, {
      cohortId: 'tet96',
      entries: tet96Controls,
      shardCount: Math.min(workers, 4)
    });
    tet168Eval = await evaluateCohortSharded(pool, {
      cohortId: 'tet168',
      entries: tet168Inputs,
      shardCount: Math.min(workers, 4)
    });
    gridAltYmEval = await evaluateCohortSharded(pool, {
      cohortId: 'grid1728-altYm',
      entries: grid1728AltYm,
      shardCount: Math.min(workers, 8)
    });
    gridGender1Eval = await evaluateCohortSharded(pool, {
      cohortId: 'grid1728-gender1',
      entries: grid1728Gender1,
      shardCount: Math.min(workers, 8)
    });
    p10HoldoutEval = await evaluateCohortSharded(pool, {
      cohortId: 'p10Holdout2400',
      entries: p10HoldoutGen.entries,
      shardCount: Math.min(workers, 8),
      checkpointDir,
      checkpointKey: `${ckPrefix}-${p10HoldoutManifest.digests.holdoutRowsDigest.slice(0, 12)}`,
      resume
    });
    console.error(`[Phase13] Cohorts 2-5 (tet624+96, tet168, grid1728x2, p10Holdout2400) done in ${((Date.now() - t2) / 1000).toFixed(1)}s`);

    const t6 = Date.now();
    dev50kEval = await evaluateCohortSharded(pool, {
      cohortId: `dev${size50k}`,
      entries: dev50kGen.entries,
      shardCount: shards50k,
      checkpointDir,
      checkpointKey: `${ckPrefix}-${dev50kGen.manifest.digests.corpusRowsDigest.slice(0, 12)}`,
      resume
    });
    console.error(`[Phase13] Cohort 6a (dev${size50k}, ${shards50k} shards) done in ${((Date.now() - t6) / 1000).toFixed(1)}s`);

    const t7 = Date.now();
    p13HoldoutEval = await evaluateCohortSharded(pool, {
      cohortId: `p13Holdout${holdout3kSize}`,
      entries: p13HoldoutGen.entries,
      shardCount: Math.max(workers, 8),
      checkpointDir,
      checkpointKey: `${ckPrefix}-${p13HoldoutGen.manifest.digests.holdoutRowsDigest.slice(0, 12)}`,
      resume
    });
    console.error(`[Phase13] Cohort 6b (sealed p13Holdout${holdout3kSize}) done in ${((Date.now() - t7) / 1000).toFixed(1)}s`);
  } finally {
    await pool.shutdown();
  }

  // Build Cohort 2 full Tet 2027 624-input / 338-group artifact
  const tetDoc = buildTet2027FullReport({
    releaseProvenance,
    priorityInputs: tet624Inputs,
    priorityEval: tet624Eval,
    controlInputs: tet96Controls,
    controlEval: tet96Eval,
    p10hTetDoc
  });

  // Build Cohort 6 50k & Sealed 3k Holdout Manifest + Baseline Summary artifact (ZERO raw holdout rows!)
  const manifest50kBody = {
    schema: PHASE13A_50K_MANIFEST_SCHEMA,
    individualHoldoutChartsExposed: false,
    releaseProvenance,
    dev50kManifest: dev50kGen.manifest,
    dev50kPhase12Baseline: stripRaw(dev50kEval),
    sealedHoldout3kManifest: p13HoldoutGen.manifest,
    sealedHoldout3kPhase12Baseline: {
      individualChartsExposed: false,
      holdoutRowsDigest: p13HoldoutGen.manifest.digests.holdoutRowsDigest,
      ...stripRaw(p13HoldoutEval)
    }
  };
  const manifest50kDigest = sha256Hex(JSON.stringify(canonicalSort(manifest50kBody)));
  const manifest50kDoc = { ...manifest50kBody, deterministicDigest: manifest50kDigest };

  // Compute Phase 10H -> Phase 12 deltas for dev10k and p10Holdout
  const p10hDevAfter = p10hEvalDoc.fixedDevCorpus10000.pairedVsPhase10A.overall.after;
  const p10hDevEmpty = p10hEvalDoc.fixedDevCorpus10000.pairedVsPhase10A.chartLevel.emptyCharts.cand;
  const dev10kDeltaVsP10H = {
    phase10hClean: p10hDevAfter.clean,
    phase12Clean: dev10kEval.majorOverall.clean_released,
    cleanDelta: dev10kEval.majorOverall.clean_released - p10hDevAfter.clean,
    phase10hExplicit: p10hDevAfter.explicit,
    phase12Explicit: dev10kEval.majorOverall.clean_explicit,
    explicitDelta: dev10kEval.majorOverall.clean_explicit - p10hDevAfter.explicit,
    phase10hDerived: p10hDevAfter.derived,
    phase12Derived: dev10kEval.majorOverall.clean_derived_rule,
    derivedDelta: dev10kEval.majorOverall.clean_derived_rule - p10hDevAfter.derived,
    phase10hFormationOnly: p10hDevAfter.formationOnly,
    phase12FormationOnly: dev10kEval.majorOverall.clean_formation_only,
    formationOnlyDelta: dev10kEval.majorOverall.clean_formation_only - p10hDevAfter.formationOnly,
    phase10hUnresolvedPeers: p10hDevAfter.unresolvedPeers,
    phase12UnresolvedPeers: dev10kEval.majorOverall.released_with_undetermined_peers,
    unresolvedPeersDelta: dev10kEval.majorOverall.released_with_undetermined_peers - p10hDevAfter.unresolvedPeers,
    phase10hNotEvaluable: p10hDevAfter.notEvaluable,
    phase12NotEvaluable: dev10kEval.majorOverall.not_evaluable,
    notEvaluableDelta: dev10kEval.majorOverall.not_evaluable - p10hDevAfter.notEvaluable,
    phase10hEmptyCharts: p10hDevEmpty,
    phase12EmptyCharts: dev10kEval.majorChartsSummary.emptyMajorCharts,
    emptyChartsDelta: dev10kEval.majorChartsSummary.emptyMajorCharts - p10hDevEmpty
  };

  const p10hHoldAfter = p10hEvalDoc.freshSealedHoldout2400.candMetrics.overall;
  const p10HoldoutDeltaVsP10H = {
    phase10hClean: p10hHoldAfter.clean_released,
    phase12Clean: p10HoldoutEval.majorOverall.clean_released,
    cleanDelta: p10HoldoutEval.majorOverall.clean_released - p10hHoldAfter.clean_released,
    phase10hExplicit: p10hHoldAfter.clean_explicit,
    phase12Explicit: p10HoldoutEval.majorOverall.clean_explicit,
    explicitDelta: p10HoldoutEval.majorOverall.clean_explicit - p10hHoldAfter.clean_explicit,
    phase10hNotEvaluable: p10hHoldAfter.not_evaluable,
    phase12NotEvaluable: p10HoldoutEval.majorOverall.not_evaluable,
    notEvaluableDelta: p10HoldoutEval.majorOverall.not_evaluable - p10hHoldAfter.not_evaluable
  };

  // Separate boundary controls & deterministic 60-chart public-envelope parity check (zero holdout inputs!)
  const separateBoundaryControlsSummary = evaluateBoundaryControls();
  const paritySubsample = [
    ...dev10kGen.entries.slice(0, 30).map((e) => ({ id: e.id, input: e.input })),
    ...tet624Inputs.filter((_, idx) => idx % 31 === 0).slice(0, 20).map((r, k) => ({ id: `TET-${k}`, input: r.input })),
    ...grid1728AltYm.filter((_, idx) => idx % 173 === 0).slice(0, 10).map((r, k) => ({ id: `GRID-${k}`, input: r.input }))
  ];
  const publicEnvelopeParityCheck = runPublicEnvelopeParityCheck(paritySubsample);
  if (!publicEnvelopeParityCheck.exactParityVerified) {
    throw new Error(`Public envelope parity check failed: ${JSON.stringify(publicEnvelopeParityCheck.mismatchSample)}`);
  }

  const baselineBody = {
    schema: PHASE13A_BASELINE_SCHEMA,
    individualHoldoutChartsExposed: false,
    releaseProvenance,
    separateBoundaryControlsSummary,
    publicEnvelopeParityCheck,
    cohorts: {
      dev10k: {
        corpusManifestSha256: dev10kGen.manifest.digests.manifestSha256,
        ...stripRaw(dev10kEval),
        deltaVsPhase10H: dev10kDeltaVsP10H
      },
      tet2027_624: {
        artifactPath: 'docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json',
        artifactDeterministicDigest: tetDoc.deterministicDigest,
        window: tetDoc.window,
        totals624: tetDoc.totals624,
        distinctNatalGroups338: {
          totalDistinctGroups: tetDoc.distinctNatalGroups338.totalDistinctGroups,
          emptyMajorGroupsCount: tetDoc.distinctNatalGroups338.emptyMajorGroupsCount,
          emptyTier1GroupsCount: tetDoc.distinctNatalGroups338.emptyTier1GroupsCount,
          weaklyCoveredTier1Le2GroupsCount: tetDoc.distinctNatalGroups338.weaklyCoveredTier1Le2GroupsCount,
          tier1MeanPalaces: tetDoc.distinctNatalGroups338.tier1MeanPalaces,
          allFourPriorityTier1Count: tetDoc.distinctNatalGroups338.allFourPriorityTier1Count,
          thanHostTier1Count: tetDoc.distinctNatalGroups338.thanHostTier1Count
        },
        byGenderInputs624: tetDoc.byGender.inputs624,
        meaningfulCoverage624: tetDoc.meaningfulCoverage624,
        deltaVsPhase10H: tetDoc.deltaVsPhase10H
      },
      tet2027_168_legacy: {
        secondaryComparisonOnly: true,
        nonCanonicalReason: 'Covers only 2027-02-06..2027-02-12 (7 days x 12 even hours x 2 genders = 168 inputs); omits pre-Tet 23-29 Chap (2027-01-30..2027-02-05), Giao Thua late-Ty, Lap Xuan E-4b, and odd hours. Retained strictly for legacy comparison with Phase 11/12 CURRENT_STATUS.md.',
        ...stripRaw(tet168Eval)
      },
      grid1728: {
        gridSpec: EXECUTED_PHASE11_TO_PHASE12_GRID1728_PROOF.gridSpec,
        altYm: stripRaw(gridAltYmEval),
        gender1: stripRaw(gridGender1Eval),
        phase11To12NonRegressionProof: EXECUTED_PHASE11_TO_PHASE12_GRID1728_PROOF
      },
      sealedPhase10Holdout2400: {
        individualChartsExposed: false,
        manifestSha256: p10HoldoutManifest.digests.manifestSha256,
        holdoutRowsDigest: p10HoldoutManifest.digests.holdoutRowsDigest,
        holdoutRowsDigestVerified: true,
        ...stripRaw(p10HoldoutEval),
        deltaVsPhase10H: p10HoldoutDeltaVsP10H
      },
      phase13Dev50kAndHoldout3k: {
        artifactPath: 'docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-50k-and-holdout-manifest.v1.json',
        artifactDeterministicDigest: manifest50kDoc.deterministicDigest,
        dev50kManifestSha256: dev50kGen.manifest.digests.manifestSha256,
        dev50kSummary: {
          charts: dev50kEval.charts,
          majorSlots: dev50kEval.majorSlots,
          outcomeVectorSha256: dev50kEval.outcomeVectorSha256,
          majorOverall: dev50kEval.majorOverall,
          majorPriority4Combined: dev50kEval.majorPriority4Combined,
          majorChartsSummary: dev50kEval.majorChartsSummary,
          meaningfulCoverage: dev50kEval.meaningfulCoverage,
          formations: dev50kEval.formations,
          supporting: dev50kEval.supporting,
          rootCauseRankings: dev50kEval.rootCauseRankings
        },
        sealedHoldout3kManifestSha256: p13HoldoutGen.manifest.digests.manifestSha256,
        sealedHoldout3kSummary: {
          individualChartsExposed: false,
          strictFiveWayZeroOverlapVerified: p13HoldoutGen.manifest.zeroOverlapProof.strictFiveWayZeroOverlapVerified,
          charts: p13HoldoutEval.charts,
          majorSlots: p13HoldoutEval.majorSlots,
          outcomeVectorSha256: p13HoldoutEval.outcomeVectorSha256,
          majorOverall: p13HoldoutEval.majorOverall,
          majorPriority4Combined: p13HoldoutEval.majorPriority4Combined,
          majorChartsSummary: p13HoldoutEval.majorChartsSummary,
          meaningfulCoverage: p13HoldoutEval.meaningfulCoverage,
          formations: p13HoldoutEval.formations,
          supporting: p13HoldoutEval.supporting
        }
      }
    }
  };

  const baselineDigest = sha256Hex(JSON.stringify(canonicalSort(baselineBody)));
  const baselineDoc = {
    ...baselineBody,
    baselineHeadSha: headSha,
    elapsedMs: Date.now() - startedAt,
    deterministicDigest: baselineDigest
  };

  const reportMd = buildMarkdownReport(baselineDoc, tetDoc, manifest50kDoc);

  if (write) {
    fs.mkdirSync(PHASE13A_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE13A_TET2027_PATH, `${JSON.stringify(tetDoc, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE13A_50K_MANIFEST_PATH, `${JSON.stringify(manifest50kDoc, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE13A_BASELINE_PATH, `${JSON.stringify(baselineDoc, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE13A_REPORT_PATH, reportMd, 'utf8');
  }

  return { baselineDoc, tetDoc, manifest50kDoc, reportMd };
}

export function verifyCommittedPhase13ABaseline() {
  const baselineRaw = fs.readFileSync(DEFAULT_PHASE13A_BASELINE_PATH, 'utf8');
  const tetRaw = fs.readFileSync(DEFAULT_PHASE13A_TET2027_PATH, 'utf8');
  const m50kRaw = fs.readFileSync(DEFAULT_PHASE13A_50K_MANIFEST_PATH, 'utf8');
  const reportRaw = fs.readFileSync(DEFAULT_PHASE13A_REPORT_PATH, 'utf8');

  for (const [name, raw] of [
    ['phase13a-baseline.v1.json', baselineRaw],
    ['phase13a-tet2027-624-baseline.v1.json', tetRaw],
    ['phase13a-50k-and-holdout-manifest.v1.json', m50kRaw],
    ['PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md', reportRaw]
  ]) {
    if (raw.includes('\r')) throw new Error(`CRLF detected in ${name}`);
    if (!raw.endsWith('\n')) throw new Error(`Missing trailing LF in ${name}`);
  }

  const baselineDoc = JSON.parse(baselineRaw);
  const tetDoc = JSON.parse(tetRaw);
  const m50kDoc = JSON.parse(m50kRaw);

  const { baselineHeadSha: _h, elapsedMs: _e, deterministicDigest: baseDig, ...baseBody } = baselineDoc;
  const recomputedBase = sha256Hex(JSON.stringify(canonicalSort(baseBody)));
  if (recomputedBase !== baseDig) {
    throw new Error(`phase13a-baseline.v1.json digest mismatch: ${recomputedBase} !== ${baseDig}`);
  }

  const { deterministicDigest: tetDig, ...tetBody } = tetDoc;
  const recomputedTet = sha256Hex(JSON.stringify(canonicalSort(tetBody)));
  if (recomputedTet !== tetDig) {
    throw new Error(`phase13a-tet2027-624-baseline.v1.json digest mismatch: ${recomputedTet} !== ${tetDig}`);
  }

  const { deterministicDigest: m50kDig, ...m50kBody } = m50kDoc;
  const recomputed50k = sha256Hex(JSON.stringify(canonicalSort(m50kBody)));
  if (recomputed50k !== m50kDig) {
    throw new Error(`phase13a-50k-and-holdout-manifest.v1.json digest mismatch: ${recomputed50k} !== ${m50kDig}`);
  }

  if (baselineDoc.cohorts.tet2027_624.artifactDeterministicDigest !== tetDig) {
    throw new Error('Cross-artifact Tet 2027 digest pointer mismatch');
  }
  if (baselineDoc.cohorts.phase13Dev50kAndHoldout3k.artifactDeterministicDigest !== m50kDig) {
    throw new Error('Cross-artifact 50k manifest digest pointer mismatch');
  }

  return {
    ok: true,
    baselineDigest: baseDig,
    tet2027Digest: tetDig,
    manifest50kDigest: m50kDig
  };
}

function parseArgs(argv) {
  const args = {
    mode: 'check',
    write: false,
    workers: 8,
    size: DEFAULT_PHASE13_CORPUS_SIZE,
    shards: DEFAULT_PHASE13_SHARDS,
    checkpointDir: path.join(os.tmpdir(), 'b3-phase13-eval-checkpoints'),
    resume: true,
    positional: []
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--mode') args.mode = argv[++i];
    else if (a === '--write') { args.write = true; if (args.mode === 'check') args.mode = 'baseline'; }
    else if (a === '--check') args.mode = 'check';
    else if (a === '--workers') args.workers = Number(argv[++i]);
    else if (a === '--size') args.size = Number(argv[++i]);
    else if (a === '--shards') args.shards = Number(argv[++i]);
    else if (a === '--checkpoint-dir') args.checkpointDir = path.resolve(argv[++i]);
    else if (a === '--no-resume') args.resume = false;
    else if (!a.startsWith('-')) args.positional.push(a);
  }
  if (!Number.isInteger(args.workers) || args.workers < 1 || args.workers > 16) {
    throw new Error(`Invalid --workers: ${args.workers}`);
  }
  if (!Number.isInteger(args.size) || args.size < 100) {
    throw new Error(`Invalid --size: ${args.size}`);
  }
  if (!Number.isInteger(args.shards) || args.shards < 1) {
    throw new Error(`Invalid --shards: ${args.shards}`);
  }
  return args;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.mode === 'compare') {
    const [basePath, candPath] = args.positional;
    if (!basePath || !candPath) {
      throw new Error('Usage: evaluatePhase13.mjs --mode compare <base.json> <cand.json>');
    }
    const baseDoc = JSON.parse(fs.readFileSync(basePath, 'utf8'));
    const candDoc = JSON.parse(fs.readFileSync(candPath, 'utf8'));
    console.log(JSON.stringify(comparePhase13Baselines(baseDoc, candDoc), null, 2));
    return;
  }
  if (args.mode === 'check' && !args.write) {
    console.log(JSON.stringify(verifyCommittedPhase13ABaseline(), null, 2));
    return;
  }
  const res = await runPhase13Baseline({
    workers: args.workers,
    size50k: args.size,
    shards50k: args.shards,
    checkpointDir: args.checkpointDir,
    resume: args.resume,
    write: args.write
  });
  console.log(JSON.stringify({
    status: 'PHASE13A_BASELINE_OK',
    baselineHeadSha: res.baselineDoc.baselineHeadSha,
    elapsedMs: res.baselineDoc.elapsedMs,
    baselineDigest: res.baselineDoc.deterministicDigest,
    tet2027Digest: res.tetDoc.deterministicDigest,
    manifest50kDigest: res.manifest50kDoc.deterministicDigest,
    dev10kClean: res.baselineDoc.cohorts.dev10k.majorOverall.clean_released,
    dev50kClean: res.manifest50kDoc.dev50kPhase12Baseline.majorOverall.clean_released,
    dev50kTier1Mean: res.manifest50kDoc.dev50kPhase12Baseline.meaningfulCoverage.tier1MeanPalacesPerChart,
    p13Holdout3kFiveWayZeroOverlap: res.manifest50kDoc.sealedHoldout3kManifest.zeroOverlapProof.strictFiveWayZeroOverlapVerified,
    publicEnvelopeParityMismatches: res.baselineDoc.publicEnvelopeParityCheck.mismatches
  }, null, 2));
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
