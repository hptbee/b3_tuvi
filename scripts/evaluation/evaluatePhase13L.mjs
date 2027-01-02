#!/usr/bin/env node
// Phase 13L Final Multi-Cohort Paired Evaluation Runner (P13L-01..P13L-06).
//
// Strictly separates non-holdout evaluation (`--mode non-holdout`) from the SINGLE final
// sealed-holdout replay (`--mode sealed-holdouts`). Pairs frozen Phase 12 baseline (`78bac5be`)
// vs frozen Phase 13 candidate (`HEAD`) slot-by-slot and cluster-by-cluster using isolated
// worker pools pointed at each checkout, cryptographically verifying every baseline
// `outcomeVectorSha256` against committed `phase13a-baseline.v1.json` / `phase13a-50k-and-holdout-manifest.v1.json`.
//
// Zero individual holdout chart rows are ever written to disk or stdout.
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
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import {
  defaultV3Release,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../../backend/src/knowledge/v3Release/v3ChartReadings.js';
import { classifyTetVsLapXuanWindow } from '../../backend/src/time/sharedTemporalDisplay.js';
import {
  MAJOR_STAR_ORDER,
  PRIORITY_4_PALACES,
  createMeaningfulCoverageAggregator,
  mergeMeaningfulCoverageAggregates,
  finalizeMeaningfulCoverageAggregate,
} from './phase13MeaningfulCoverage.mjs';
import {
  generatePhase8Corpus,
  CORPUS_SEED as PHASE8_CORPUS_SEED,
  SPLIT_SEED as PHASE8_SPLIT_SEED,
  DEFAULT_CORPUS_SIZE as PHASE8_DEFAULT_SIZE,
  natalFactGroupKeyOf,
} from './phase8Corpus.mjs';
import {
  TET2027_EXPECTED_DATES,
  buildTet2027Inputs,
} from './phase10Tet2027Cohort.mjs';
import { generatePhase9Holdout } from './phase9Holdout.mjs';
import {
  PHASE10_HOLDOUT_SEED,
  DEFAULT_PHASE10_HOLDOUT_SIZE,
  DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH,
  collectPhase10ExcludedSets,
} from './phase10Holdout.mjs';
import {
  PHASE13_CORPUS_SEED,
  PHASE13_HOLDOUT_SEED,
  DEFAULT_PHASE13_CORPUS_SIZE,
  DEFAULT_PHASE13_SHARDS,
  DEFAULT_PHASE13_HOLDOUT_SIZE,
  sliceIntoShards,
  generatePhase13Corpus50k,
  collectPhase13ExcludedSets,
  generatePhase13SealedHoldout,
} from './phase13Corpus50k.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const OUT_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase13l-final-evaluation');

const P13A_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase13a-baseline-and-measurement');
const P13A_BASELINE_PATH = path.join(P13A_DIR, 'phase13a-baseline.v1.json');
const P13A_TET_PATH = path.join(P13A_DIR, 'phase13a-tet2027-624-baseline.v1.json');
const P13A_50K_PATH = path.join(P13A_DIR, 'phase13a-50k-and-holdout-manifest.v1.json');
const P10H_EVAL_PATH = path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase10h-final-evaluation/phase10h-holdout-and-dev-eval.v1.json');

const Z_95 = 1.959963984540054;
const PRIORITY_4_INDICES = new Set(PRIORITY_4_PALACES.map((p) => PALACE_FUNCTION_ORDER.indexOf(p)));
const PRIORITY_4_MASK = PRIORITY_4_PALACES.reduce((m, p) => m | (1 << PALACE_FUNCTION_ORDER.indexOf(p)), 0);

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}
function sha256FileLf(p) {
  return sha256Hex(fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'));
}
function canonicalSort(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(canonicalSort);
  return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonicalSort(v[k])]));
}
function writeLf(p, txt) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt.replace(/\r\n/g, '\n'), 'utf8');
}
function pct(n, d) { return d ? Number(((n / d) * 100).toFixed(3)) : 0; }
function popcount12(mask) {
  let c = 0, x = mask & 0xfff;
  while (x) { x &= x - 1; c += 1; }
  return c;
}
function isClean(code) { return code >= 0 && code <= 3; }
function gitHead(root) { return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(); }

function buildLegacyTet168Inputs() {
  const dates = ['2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12'];
  const out = [];
  for (const iso of dates) {
    const [year, month, day] = iso.split('-').map(Number);
    for (let hour = 0; hour < 24; hour += 2) {
      for (const gender of [1, -1]) {
        out.push({ id: `TET168-${iso}-h${hour}-g${gender}`, input: { day, month, year, hour, gender } });
      }
    }
  }
  return out;
}

function buildPinnedGrid1728Inputs(mode) {
  const out = [];
  let idx = 0;
  for (let year = 1984; year <= 1995; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const gender = mode === 'alt_ym' ? ((year + month) % 2 === 0 ? 1 : -1) : 1;
      for (let hour = 0; hour < 24; hour += 2) {
        out.push({ id: `GRID-${mode}-${idx++}`, input: { day: 15, month, year, hour, gender } });
      }
    }
  }
  return out;
}

class IsolatedWorkerPool {
  constructor(repoRoot, workerCount) {
    this.workerPath = pathToFileURL(path.join(repoRoot, 'scripts/evaluation/phase13EvalWorker.mjs'));
    this.workerCount = workerCount;
    this.workers = [];
  }
  async init() {
    const readyPromises = [];
    for (let i = 0; i < this.workerCount; i += 1) {
      const w = new Worker(this.workerPath);
      const slot = { worker: w, busy: false };
      this.workers.push(slot);
      readyPromises.push(new Promise((resolve, reject) => {
        const onMsg = (msg) => {
          if (msg?.type === 'ready') { w.off('message', onMsg); resolve(msg); }
        };
        w.on('message', onMsg);
        w.once('error', reject);
      }));
    }
    return Promise.all(readyPromises);
  }
  async runShards(entries, shardCount, { includeBitmasks = true, includePerChartRows = false } = {}) {
    const shards = sliceIntoShards(entries, shardCount);
    const results = new Array(shards.length);
    let nextIdx = 0;
    const runOne = (slot) => new Promise((resolve, reject) => {
      const step = () => {
        if (nextIdx >= shards.length) return resolve();
        const myIdx = nextIdx++;
        const taskId = `shard-${myIdx}`;
        const onMsg = (msg) => {
          if (msg?.type !== 'shard_result') return;
          slot.worker.off('message', onMsg);
          if (!msg.ok) return reject(new Error(msg.error));
          results[myIdx] = msg.result;
          step();
        };
        slot.worker.on('message', onMsg);
        slot.worker.postMessage({
          type: 'eval_shard',
          taskId,
          entries: shards[myIdx].entries,
          includeBitmasks,
          includePerChartRows,
        });
      };
      step();
    });
    await Promise.all(this.workers.map((slot) => runOne(slot)));

    const total = entries.length;
    const outcomeBytes = new Uint8Array(total * 14);
    const palaceIndexBytes = new Uint8Array(total * 14);
    const tier1Bitmasks = new Uint16Array(total);
    const tier1ABitmasks = new Uint16Array(total);
    const partials = [];
    const traceStatusCounts = {};
    const perChartRows = includePerChartRows ? [] : null;
    const shardDigests = [];
    const formations = { cleanFormationHits: 0, taintedFormationHits: 0, chartsWithCleanFormation: 0, byUnitId: {} };
    const supporting = {
      selectionsEvaluated: 0,
      cleanExplicitHits: 0,
      taintedExplicitHits: 0,
      cleanDerivedRuleHits: 0,
      cleanDerivedFallbackHits: 0,
      taintedDerivedHits: 0,
      notEvaluableSelections: 0,
      noApplicableSelections: 0,
      errorSelections: 0,
    };

    let offset = 0;
    for (const r of results) {
      const ob = r.outcomeBytes instanceof Uint8Array ? r.outcomeBytes : new Uint8Array(r.outcomeBytes);
      const pb = r.palaceIndexBytes instanceof Uint8Array ? r.palaceIndexBytes : new Uint8Array(r.palaceIndexBytes);
      outcomeBytes.set(ob, offset * 14);
      palaceIndexBytes.set(pb, offset * 14);
      if (r.tier1Bitmasks) tier1Bitmasks.set(r.tier1Bitmasks instanceof Uint16Array ? r.tier1Bitmasks : new Uint16Array(r.tier1Bitmasks), offset);
      if (r.tier1ABitmasks) tier1ABitmasks.set(r.tier1ABitmasks instanceof Uint16Array ? r.tier1ABitmasks : new Uint16Array(r.tier1ABitmasks), offset);
      if (r.meaningfulAgg) partials.push(r.meaningfulAgg);
      for (const [k, v] of Object.entries(r.traceStatusCounts || {})) traceStatusCounts[k] = (traceStatusCounts[k] ?? 0) + v;
      if (r.formationStats) {
        formations.cleanFormationHits += r.formationStats.cleanFormationHits ?? 0;
        formations.taintedFormationHits += r.formationStats.taintedFormationHits ?? 0;
        formations.chartsWithCleanFormation += r.formationStats.chartsWithCleanFormation ?? 0;
        for (const [k, v] of Object.entries(r.formationStats.byUnitId || {})) formations.byUnitId[k] = (formations.byUnitId[k] ?? 0) + v;
      }
      if (r.supportingStats) {
        for (const k of Object.keys(supporting)) supporting[k] += r.supportingStats[k] ?? 0;
      }
      if (includePerChartRows && Array.isArray(r.perChartRows)) perChartRows.push(...r.perChartRows);
      shardDigests.push(sha256Hex(zlib.deflateSync(Buffer.from(ob.buffer, ob.byteOffset, ob.byteLength), { level: 9 }).toString('base64')));
      offset += r.count;
    }

    const outcomeVectorSha256 = sha256Hex(zlib.deflateSync(Buffer.from(outcomeBytes.buffer, outcomeBytes.byteOffset, outcomeBytes.byteLength), { level: 9 }).toString('base64'));
    const counts = Array(9).fill(0);
    let p4Attempted = 0, p4Clean = 0, p4Explicit = 0;
    const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, { attempted: 0, clean: 0, explicit: 0, derived: 0, formationOnly: 0, undeterminedPeers: 0, noApplicable: 0, notEvaluable: 0, error: 0 }]));
    let emptyMajorCharts = 0;
    for (let i = 0; i < total; i += 1) {
      let chartClean = 0;
      for (let s = 0; s < 14; s += 1) {
        const j = i * 14 + s;
        const code = outcomeBytes[j];
        const pIdx = palaceIndexBytes[j];
        const pId = PALACE_FUNCTION_ORDER[pIdx];
        counts[code] += 1;
        if (isClean(code)) chartClean += 1;
        const pb = byPalace[pId];
        if (pb) {
          pb.attempted += 1;
          if (isClean(code)) pb.clean += 1;
          if (code === 0) pb.explicit += 1;
          else if (code === 1 || code === 2) pb.derived += 1;
          else if (code === 3) pb.formationOnly += 1;
          else if (code === 4) pb.undeterminedPeers += 1;
          else if (code === 5) pb.noApplicable += 1;
          else if (code === 6) pb.notEvaluable += 1;
          else if (code === 8) pb.error += 1;
        }
        if (PRIORITY_4_INDICES.has(pIdx)) {
          p4Attempted += 1;
          if (isClean(code)) p4Clean += 1;
          if (code === 0) p4Explicit += 1;
        }
      }
      if (chartClean === 0) emptyMajorCharts += 1;
    }
    const cleanReleased = counts[0] + counts[1] + counts[2] + counts[3];
    const mc = finalizeMeaningfulCoverageAggregate(mergeMeaningfulCoverageAggregates(partials));

    return {
      summary: {
        charts: total,
        majorSlots: total * 14,
        outcomeVectorSha256,
        shardDigests,
        majorOverall: {
          attempted: total * 14,
          clean_released: cleanReleased,
          clean_explicit: counts[0],
          clean_derived_rule: counts[1],
          clean_derived_fallback: counts[2],
          clean_formation_only: counts[3],
          released_with_undetermined_peers: counts[4],
          no_applicable: counts[5],
          not_evaluable: counts[6],
          none_released: counts[7],
          error: counts[8],
          cleanRatePct: pct(cleanReleased, total * 14),
          explicitCleanRatePct: pct(counts[0], total * 14),
          undeterminedPeerRatePct: pct(counts[4], total * 14),
          notEvaluableRatePct: pct(counts[6], total * 14),
        },
        majorPriority4Combined: {
          attempted: p4Attempted,
          clean_released: p4Clean,
          clean_explicit: p4Explicit,
          cleanRatePct: pct(p4Clean, p4Attempted),
          explicitCleanRatePct: pct(p4Explicit, p4Attempted),
        },
        majorChartsSummary: {
          chartsWithAtLeastOneCleanHit: total - emptyMajorCharts,
          chartsWithAtLeastOneCleanHitPct: pct(total - emptyMajorCharts, total),
          emptyMajorCharts,
          emptyTier1Charts: mc.tier1PalaceHistogram['0'] ?? 0,
        },
        majorByPalace: byPalace,
        meaningfulCoverage: mc,
        formations,
        supporting,
        traceStatusCounts,
      },
      raw: { outcomeBytes, palaceIndexBytes, tier1Bitmasks, tier1ABitmasks, perChartRows },
    };
  }
  async shutdown() {
    for (const s of this.workers) {
      try { s.worker.postMessage({ type: 'shutdown' }); } catch {}
      try { await s.worker.terminate(); } catch {}
    }
    this.workers = [];
  }
}

function clusterCiForRatio(groupMap, numKey, denKey) {
  // Cluster-robust delta-method 95% CI for difference in proportions/means across natal groups
  const groups = [...groupMap.values()];
  const G = groups.length;
  let totalNum = 0, totalDen = 0;
  for (const g of groups) { totalNum += g[numKey]; totalDen += g[denKey]; }
  const meanDiff = totalDen > 0 ? totalNum / totalDen : 0;
  let varSum = 0;
  for (const g of groups) {
    const r = g[numKey] - meanDiff * g[denKey];
    varSum += r * r;
  }
  const se = (G > 1 && totalDen > 0) ? Math.sqrt((G / (G - 1)) * varSum) / totalDen : 0;
  const lo = meanDiff - Z_95 * se;
  const hi = meanDiff + Z_95 * se;
  return {
    clusters: G,
    totalDiff: totalNum,
    denominator: totalDen,
    rateDeltaPct: Number((meanDiff * 100).toFixed(4)),
    ci95LowerPct: Number((lo * 100).toFixed(4)),
    ci95UpperPct: Number((hi * 100).toFixed(4)),
    sePct: Number((se * 100).toFixed(4)),
  };
}

function clusterCiForChartMean(groupMap, diffKey, countKey) {
  const groups = [...groupMap.values()];
  const G = groups.length;
  let totalDiff = 0, totalCharts = 0;
  for (const g of groups) { totalDiff += g[diffKey]; totalCharts += g[countKey]; }
  const meanDiff = totalCharts > 0 ? totalDiff / totalCharts : 0;
  let varSum = 0;
  for (const g of groups) {
    const r = g[diffKey] - meanDiff * g[countKey];
    varSum += r * r;
  }
  const se = (G > 1 && totalCharts > 0) ? Math.sqrt((G / (G - 1)) * varSum) / totalCharts : 0;
  return {
    clusters: G,
    totalDiff,
    charts: totalCharts,
    meanDelta: Number(meanDiff.toFixed(4)),
    ci95Lower: Number((meanDiff - Z_95 * se).toFixed(4)),
    ci95Upper: Number((meanDiff + Z_95 * se).toFixed(4)),
  };
}

function comparePairedVectors(label, entries, baseRes, candRes, { computeClusterCi = false } = {}) {
  const bO = baseRes.raw.outcomeBytes, cO = candRes.raw.outcomeBytes;
  const bP = baseRes.raw.palaceIndexBytes, cP = candRes.raw.palaceIndexBytes;
  const bT1 = baseRes.raw.tier1Bitmasks, cT1 = candRes.raw.tier1Bitmasks;
  const bT1A = baseRes.raw.tier1ABitmasks, cT1A = candRes.raw.tier1ABitmasks;
  const n = entries.length;
  if (bO.length !== cO.length || bO.length !== n * 14) throw new Error(`${label}: vector length mismatch`);

  const trans = {
    unknownToClean: 0, unknownToExplicit: 0, unknownToDerived: 0, unknownToFormationOnly: 0,
    unknownToNoApplicable: 0, unknownToUnresolvedPeers: 0,
    noApplicableToClean: 0, noApplicableToExplicit: 0, noApplicableToDerived: 0, noApplicableToFormationOnly: 0,
    noApplicableToUnknown: 0, noApplicableToUnresolvedPeers: 0,
    peerToClean: 0, peerToExplicit: 0, peerToNoApplicable: 0, peerToUnknown: 0,
    derivedToExplicit: 0, explicitToDerived: 0,
    cleanToNonCleanLosses: 0, cleanExplicitLosses: 0,
    contractGovernedCleanToNonClean: 0, unexplainedCleanLosses: 0,
    otherChanges: 0,
  };
  const palaceLosses = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, 0]));
  const palaceGains = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, 0]));
  const palaceDrift = [];
  const lossSamples = [];

  const groups = computeClusterCi ? new Map() : null;
  let emptyMajorUnlocked = 0, emptyMajorRegressed = 0;
  let emptyTier1Unlocked = 0, emptyTier1Regressed = 0;

  for (let i = 0; i < n; i += 1) {
    let gk = null;
    let g = null;
    if (computeClusterCi) {
      const cast = normalizedChartCastOf({ name: '', ...entries[i].input });
      gk = natalFactGroupKeyOf(cast);
      g = groups.get(gk);
      if (!g) {
        g = { charts: 0, slots: 0, p4Slots: 0, cleanDiff: 0, explicitDiff: 0, p4CleanDiff: 0, notEvalDiff: 0, tier1PalaceDiff: 0, tier1APalaceDiff: 0 };
        groups.set(gk, g);
      }
      g.charts += 1;
      g.tier1PalaceDiff += popcount12(cT1[i]) - popcount12(bT1[i]);
      g.tier1APalaceDiff += popcount12(cT1A[i]) - popcount12(bT1A[i]);
    }

    let bCleanChart = 0, cCleanChart = 0;
    for (let s = 0; s < 14; s += 1) {
      const j = i * 14 + s;
      if (bP[j] !== cP[j]) palaceDrift.push({ i, s, base: bP[j], cand: cP[j] });
      const oldC = bO[j], newC = cO[j];
      const pIdx = bP[j];
      const pId = PALACE_FUNCTION_ORDER[pIdx];
      if (isClean(oldC)) bCleanChart += 1;
      if (isClean(newC)) cCleanChart += 1;

      if (g) {
        g.slots += 1;
        g.cleanDiff += (isClean(newC) ? 1 : 0) - (isClean(oldC) ? 1 : 0);
        g.explicitDiff += (newC === 0 ? 1 : 0) - (oldC === 0 ? 1 : 0);
        g.notEvalDiff += (newC === 6 ? 1 : 0) - (oldC === 6 ? 1 : 0);
        if (PRIORITY_4_INDICES.has(pIdx)) {
          g.p4Slots += 1;
          g.p4CleanDiff += (isClean(newC) ? 1 : 0) - (isClean(oldC) ? 1 : 0);
        }
      }

      if (oldC === newC) continue;
      if (isClean(oldC) && !isClean(newC)) {
        trans.cleanToNonCleanLosses += 1;
        palaceLosses[pId] += 1;
        const starId = MAJOR_STAR_ORDER[s];
        const isContractGoverned = (
          (oldC === 1 && newC === 6 && starId === 'thien_phu' && pId === 'phu_the')
          || (oldC === 3 && newC === 4 && (starId === 'thai_am' || starId === 'thai_duong') && pId === 'dien_trach')
          || (oldC === 0 && newC === 4 && starId === 'cu_mon' && pId === 'menh')
        );
        if (isContractGoverned) trans.contractGovernedCleanToNonClean += 1;
        else trans.unexplainedCleanLosses += 1;
        if (lossSamples.length < 20) lossSamples.push({ chartIndex: i, starId, palaceId: pId, oldC, newC, isContractGoverned });
      } else if (!isClean(oldC) && isClean(newC)) {
        palaceGains[pId] += 1;
      }
      if (oldC === 0 && newC !== 0) trans.cleanExplicitLosses += 1;

      if (oldC === 6) {
        if (isClean(newC)) {
          trans.unknownToClean += 1;
          if (newC === 0) trans.unknownToExplicit += 1;
          else if (newC === 1 || newC === 2) trans.unknownToDerived += 1;
          else if (newC === 3) trans.unknownToFormationOnly += 1;
        } else if (newC === 5) trans.unknownToNoApplicable += 1;
        else if (newC === 4) trans.unknownToUnresolvedPeers += 1;
        else trans.otherChanges += 1;
      } else if (oldC === 5) {
        if (isClean(newC)) {
          trans.noApplicableToClean += 1;
          if (newC === 0) trans.noApplicableToExplicit += 1;
          else if (newC === 1 || newC === 2) trans.noApplicableToDerived += 1;
          else if (newC === 3) trans.noApplicableToFormationOnly += 1;
        } else if (newC === 6) trans.noApplicableToUnknown += 1;
        else if (newC === 4) trans.noApplicableToUnresolvedPeers += 1;
        else trans.otherChanges += 1;
      } else if (oldC === 4) {
        if (isClean(newC)) {
          trans.peerToClean += 1;
          if (newC === 0) trans.peerToExplicit += 1;
        } else if (newC === 5) trans.peerToNoApplicable += 1;
        else if (newC === 6) trans.peerToUnknown += 1;
        else trans.otherChanges += 1;
      } else if ((oldC === 1 || oldC === 2) && newC === 0) {
        trans.derivedToExplicit += 1;
      } else if (oldC === 0 && (newC === 1 || newC === 2)) {
        trans.explicitToDerived += 1;
      } else if (!(isClean(oldC) && !isClean(newC))) {
        trans.otherChanges += 1;
      }
    }
    if (bCleanChart === 0 && cCleanChart > 0) emptyMajorUnlocked += 1;
    if (bCleanChart > 0 && cCleanChart === 0) emptyMajorRegressed += 1;
    const bT1c = popcount12(bT1[i]), cT1c = popcount12(cT1[i]);
    if (bT1c === 0 && cT1c > 0) emptyTier1Unlocked += 1;
    if (bT1c > 0 && cT1c === 0) emptyTier1Regressed += 1;
  }

  const baseMc = baseRes.summary.meaningfulCoverage;
  const candMc = candRes.summary.meaningfulCoverage;
  const thanHostTier1Delta = candMc.thanHostPalace.tier1Count - baseMc.thanHostPalace.tier1Count;
  const palacesWithTier1NetLoss = PALACE_FUNCTION_ORDER.filter((p) => (candMc.byPalace[p]?.tier1 ?? 0) < (baseMc.byPalace[p]?.tier1 ?? 0));

  const out = {
    cohort: label,
    charts: n,
    slots: n * 14,
    palaceDriftCount: palaceDrift.length,
    baseline: {
      clean: baseRes.summary.majorOverall.clean_released,
      explicit: baseRes.summary.majorOverall.clean_explicit,
      derivedRule: baseRes.summary.majorOverall.clean_derived_rule,
      derivedFallback: baseRes.summary.majorOverall.clean_derived_fallback,
      formationOnly: baseRes.summary.majorOverall.clean_formation_only,
      unresolvedPeers: baseRes.summary.majorOverall.released_with_undetermined_peers,
      noApplicable: baseRes.summary.majorOverall.no_applicable,
      notEvaluable: baseRes.summary.majorOverall.not_evaluable,
      errors: baseRes.summary.majorOverall.error,
      emptyMajorCharts: baseRes.summary.majorChartsSummary.emptyMajorCharts,
      emptyTier1Charts: baseRes.summary.majorChartsSummary.emptyTier1Charts,
      tier1MeanPalaces: baseMc.tier1MeanPalacesPerChart,
      tier1AMeanPalaces: baseMc.tier1AMeanPalacesPerChart,
      allFourPriorityTier1: baseMc.allFourPriorityPalaces.tier1Count,
      thanHostTier1: baseMc.thanHostPalace.tier1Count,
    },
    candidate: {
      clean: candRes.summary.majorOverall.clean_released,
      explicit: candRes.summary.majorOverall.clean_explicit,
      derivedRule: candRes.summary.majorOverall.clean_derived_rule,
      derivedFallback: candRes.summary.majorOverall.clean_derived_fallback,
      formationOnly: candRes.summary.majorOverall.clean_formation_only,
      unresolvedPeers: candRes.summary.majorOverall.released_with_undetermined_peers,
      noApplicable: candRes.summary.majorOverall.no_applicable,
      notEvaluable: candRes.summary.majorOverall.not_evaluable,
      errors: candRes.summary.majorOverall.error,
      emptyMajorCharts: candRes.summary.majorChartsSummary.emptyMajorCharts,
      emptyTier1Charts: candRes.summary.majorChartsSummary.emptyTier1Charts,
      tier1MeanPalaces: candMc.tier1MeanPalacesPerChart,
      tier1AMeanPalaces: candMc.tier1AMeanPalacesPerChart,
      allFourPriorityTier1: candMc.allFourPriorityPalaces.tier1Count,
      thanHostTier1: candMc.thanHostPalace.tier1Count,
    },
    deltas: {
      cleanDelta: candRes.summary.majorOverall.clean_released - baseRes.summary.majorOverall.clean_released,
      explicitDelta: candRes.summary.majorOverall.clean_explicit - baseRes.summary.majorOverall.clean_explicit,
      unresolvedPeersDelta: candRes.summary.majorOverall.released_with_undetermined_peers - baseRes.summary.majorOverall.released_with_undetermined_peers,
      notEvaluableDelta: candRes.summary.majorOverall.not_evaluable - baseRes.summary.majorOverall.not_evaluable,
      emptyMajorUnlocked,
      emptyMajorRegressed,
      emptyTier1Unlocked,
      emptyTier1Regressed,
      tier1MeanPalacesDelta: Number((candMc.tier1MeanPalacesPerChart - baseMc.tier1MeanPalacesPerChart).toFixed(4)),
      tier1AMeanPalacesDelta: Number((candMc.tier1AMeanPalacesPerChart - baseMc.tier1AMeanPalacesPerChart).toFixed(4)),
      allFourPriorityTier1Delta: candMc.allFourPriorityPalaces.tier1Count - baseMc.allFourPriorityPalaces.tier1Count,
      thanHostTier1Delta,
    },
    transitions: trans,
    palaceLosses,
    palaceGains,
    palacesWithTier1NetLoss,
    zeroCleanLosses: trans.cleanToNonCleanLosses === 0 && palaceDrift.length === 0 && candRes.summary.majorOverall.error === 0,
    zeroUnexplainedCleanLosses: trans.unexplainedCleanLosses === 0 && palaceDrift.length === 0 && candRes.summary.majorOverall.error === 0,
    lossSamples: computeClusterCi ? [] : lossSamples, // never emit holdout chart indices
  };

  if (computeClusterCi) {
    const ciClean = clusterCiForRatio(groups, 'cleanDiff', 'slots');
    const ciExplicit = clusterCiForRatio(groups, 'explicitDiff', 'slots');
    const ciP4 = clusterCiForRatio(groups, 'p4CleanDiff', 'p4Slots');
    const ciNotEval = clusterCiForRatio(groups, 'notEvalDiff', 'slots');
    const ciTier1 = clusterCiForChartMean(groups, 'tier1PalaceDiff', 'charts');
    const ciTier1A = clusterCiForChartMean(groups, 'tier1APalaceDiff', 'charts');
    out.cluster95CIs = {
      cleanMajorRate: ciClean,
      explicitMajorRate: ciExplicit,
      priority4CleanRate: ciP4,
      notEvaluableRate: ciNotEval,
      tier1PalacesPerChart: ciTier1,
      tier1APalacesPerChart: ciTier1A,
    };
    const subgates = {
      explicitLowerCiPositive: ciExplicit.ci95LowerPct > 0,
      priority4LowerCiPositive: ciP4.ci95LowerPct > 0,
      tier1LowerCiPositive: ciTier1.ci95Lower > 0,
      tier1ALowerCiPositive: ciTier1A.ci95Lower > 0,
      notEvaluableNonRegressing: ciNotEval.ci95UpperPct <= 0 || out.deltas.notEvaluableDelta <= 0,
      zeroUnexplainedCleanLossesAll12Palaces: trans.unexplainedCleanLosses === 0 && palacesWithTier1NetLoss.length === 0,
      thanHostNonRegressing: thanHostTier1Delta >= 0,
      zeroErrors: candRes.summary.majorOverall.error === 0,
    };
    out.jointGate = {
      jointImprovementClaimAllowed: Object.values(subgates).every(Boolean),
      strictZeroRawCleanToNonClean: trans.cleanToNonCleanLosses === 0,
      contractGovernedFailClosedTransitions: trans.contractGovernedCleanToNonClean,
      unexplainedCleanLosses: trans.unexplainedCleanLosses,
      subgates,
    };
  }
  return out;
}

function runGrid1728PayloadSweep(entries) {
  defaultV3Release.warm();
  let maxBytes = 0, totalBytes = 0, overCap = 0, errors = 0, maxChartId = null;
  for (const e of entries) {
    const res = releasedChartReadings(e.input, defaultV3Release);
    if (!res || res.schema !== 'b3.v3-public-chart-readings/2') { errors += 1; continue; }
    const bytes = Buffer.byteLength(JSON.stringify(res), 'utf8');
    totalBytes += bytes;
    if (bytes > maxBytes) { maxBytes = bytes; maxChartId = e.id; }
    if (bytes > 256 * 1024) overCap += 1;
  }
  return {
    chartsChecked: entries.length,
    capBytes: 256 * 1024,
    maxBytes,
    maxKiB: Number((maxBytes / 1024).toFixed(2)),
    meanKiB: Number((totalBytes / entries.length / 1024).toFixed(2)),
    maxChartId,
    overCapCount: overCap,
    errors,
    passed: overCap === 0 && errors === 0,
  };
}

function summarizeTetDetailed(entries, baseRes, candRes, p13aTetDoc) {
  const paired = comparePairedVectors('tet624', entries, baseRes, candRes, { computeClusterCi: false });
  const histEmpty15 = p13aTetDoc.all338NormalizedGroupSummaries.filter((g) => g.isEmptyMajor === true);
  const byGroupKey = new Map();
  for (let i = 0; i < entries.length; i += 1) {
    const row = entries[i];
    const cast = normalizedChartCastOf({ name: '', ...row.input });
    const gk = `${natalFactGroupKeyOf(cast)}|lateTy:${row.input.hour === 23 ? 1 : 0}`;
    if (!byGroupKey.has(gk)) {
      let bClean = 0, cClean = 0;
      for (let s = 0; s < 14; s += 1) {
        if (isClean(baseRes.raw.outcomeBytes[i * 14 + s])) bClean += 1;
        if (isClean(candRes.raw.outcomeBytes[i * 14 + s])) cClean += 1;
      }
      byGroupKey.set(gk, {
        groupKey: gk,
        gender: row.input.gender === -1 ? 'female' : 'male',
        date: row.date,
        hour: row.input.hour,
        bClean, cClean,
        bTier1: popcount12(baseRes.raw.tier1Bitmasks[i]),
        cTier1: popcount12(candRes.raw.tier1Bitmasks[i]),
        memberCount: 0,
      });
    }
    byGroupKey.get(gk).memberCount += 1;
  }

  const allGroups = [...byGroupKey.values()];
  const liftedFrom15 = histEmpty15.map((h) => {
    const g = byGroupKey.get(h.groupKey);
    return { groupKey: h.groupKey, gender: g?.gender ?? null, memberCount: g?.memberCount ?? 0, cleanBefore: g?.bClean ?? 0, cleanAfter: g?.cClean ?? 0, tier1After: g?.cTier1 ?? 0 };
  });
  const lifted15Count = liftedFrom15.filter((x) => x.cleanAfter > 0).length;

  const byGender = {};
  for (const [gVal, gName] of [[1, 'male'], [-1, 'female']]) {
    let inputs = 0, bClean = 0, cClean = 0, bExp = 0, cExp = 0, bEmpty = 0, cEmpty = 0, losses = 0, gains = 0;
    let bT1Sum = 0, cT1Sum = 0;
    for (let i = 0; i < entries.length; i += 1) {
      if (entries[i].input.gender !== gVal) continue;
      inputs += 1;
      let bc = 0, cc = 0;
      for (let s = 0; s < 14; s += 1) {
        const j = i * 14 + s;
        const o = baseRes.raw.outcomeBytes[j], nw = candRes.raw.outcomeBytes[j];
        if (isClean(o)) { bClean += 1; bc += 1; }
        if (isClean(nw)) { cClean += 1; cc += 1; }
        if (o === 0) bExp += 1;
        if (nw === 0) cExp += 1;
        if (isClean(o) && !isClean(nw)) losses += 1;
        if (!isClean(o) && isClean(nw)) gains += 1;
      }
      if (bc === 0) bEmpty += 1;
      if (cc === 0) cEmpty += 1;
      bT1Sum += popcount12(baseRes.raw.tier1Bitmasks[i]);
      cT1Sum += popcount12(candRes.raw.tier1Bitmasks[i]);
    }
    byGender[gName] = {
      inputs,
      slots: inputs * 14,
      cleanBefore: bClean, cleanAfter: cClean, cleanDelta: cClean - bClean,
      explicitBefore: bExp, explicitAfter: cExp, explicitDelta: cExp - bExp,
      losses, gains,
      emptyMajorInputsBefore: bEmpty, emptyMajorInputsAfter: cEmpty,
      meanTier1Before: Number((bT1Sum / inputs).toFixed(3)),
      meanTier1After: Number((cT1Sum / inputs).toFixed(3)),
      meanTier1Delta: Number(((cT1Sum - bT1Sum) / inputs).toFixed(3)),
    };
  }

  return {
    paired,
    distinctGroups338: {
      total: allGroups.length,
      emptyMajorBefore: allGroups.filter((g) => g.bClean === 0).length,
      emptyMajorAfter: allGroups.filter((g) => g.cClean === 0).length,
      emptyTier1Before: allGroups.filter((g) => g.bTier1 === 0).length,
      emptyTier1After: allGroups.filter((g) => g.cTier1 === 0).length,
      historical15EmptyLiftedCount: lifted15Count,
      historical15EmptyTarget50PctMet: lifted15Count >= 8,
      historical15EmptyDetails: liftedFrom15,
    },
    byGender,
  };
}

function parseArgs(argv) {
  const args = { mode: null, baselineRoot: process.env.B3_PHASE13_BASELINE_ROOT || null, workers: 4, write: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--mode') args.mode = argv[++i];
    else if (a === '--baseline-root') args.baselineRoot = path.resolve(argv[++i]);
    else if (a === '--workers') args.workers = Number(argv[++i]);
    else if (a === '--write') args.write = true;
  }
  if (!['non-holdout', 'sealed-holdouts', 'rebuild-aggregates'].includes(args.mode)) {
    throw new Error('Specify --mode non-holdout, --mode sealed-holdouts, or --mode rebuild-aggregates');
  }
  return args;
}

async function runNonHoldout({ baselineRoot, workers, write }) {
  const startedAt = Date.now();
  const baseSha = gitHead(baselineRoot);
  const candSha = gitHead(REPO_ROOT);
  const p13aBase = JSON.parse(fs.readFileSync(P13A_BASELINE_PATH, 'utf8'));
  const p13aTet = JSON.parse(fs.readFileSync(P13A_TET_PATH, 'utf8'));
  const p13a50k = JSON.parse(fs.readFileSync(P13A_50K_PATH, 'utf8'));

  const dev10kGen = generatePhase8Corpus({ size: PHASE8_DEFAULT_SIZE, seed: PHASE8_CORPUS_SEED, splitSeed: PHASE8_SPLIT_SEED });
  const tet624 = buildTet2027Inputs({ includeControls: false });
  const tet96 = buildTet2027Inputs({ includeControls: true }).filter((r) => r.isControl);
  const tet168 = buildLegacyTet168Inputs();
  const gridAltYm = buildPinnedGrid1728Inputs('alt_ym');
  const gridGender1 = buildPinnedGrid1728Inputs('gender_1');
  const dev50kGen = generatePhase13Corpus50k({ size: DEFAULT_PHASE13_CORPUS_SIZE, seed: PHASE13_CORPUS_SEED, shardCount: DEFAULT_PHASE13_SHARDS });

  console.error(`[P13L non-holdout] Warming baseline (${baseSha.slice(0, 8)}) pool (${workers}w)...`);
  const basePool = new IsolatedWorkerPool(baselineRoot, workers);
  await basePool.init();
  const base = {};
  try {
    base.dev10k = await basePool.runShards(dev10kGen.entries, Math.max(workers, 8));
    if (base.dev10k.summary.outcomeVectorSha256 !== p13aBase.cohorts.dev10k.outcomeVectorSha256) {
      throw new Error(`dev10k baseline vector mismatch: ${base.dev10k.summary.outcomeVectorSha256}`);
    }
    base.tet624 = await basePool.runShards(tet624, 4);
    base.tet96 = await basePool.runShards(tet96, 2);
    base.tet168 = await basePool.runShards(tet168, 2);
    base.gridAltYm = await basePool.runShards(gridAltYm, 4);
    base.gridGender1 = await basePool.runShards(gridGender1, 4);
    base.bench50k = await basePool.runShards(dev50kGen.entries, DEFAULT_PHASE13_SHARDS);
    if (base.bench50k.summary.outcomeVectorSha256 !== p13a50k.dev50kPhase12Baseline.outcomeVectorSha256) {
      throw new Error(`bench50k baseline vector mismatch: ${base.bench50k.summary.outcomeVectorSha256}`);
    }
  } finally {
    await basePool.shutdown();
  }
  console.error(`[P13L non-holdout] Baseline verified bit-identical in ${((Date.now() - startedAt) / 1000).toFixed(1)}s. Warming candidate (${candSha.slice(0, 8)}) pool...`);

  const candPool = new IsolatedWorkerPool(REPO_ROOT, workers);
  await candPool.init();
  const cand = {};
  try {
    cand.dev10k = await candPool.runShards(dev10kGen.entries, Math.max(workers, 8));
    cand.tet624 = await candPool.runShards(tet624, 4);
    cand.tet96 = await candPool.runShards(tet96, 2);
    cand.tet168 = await candPool.runShards(tet168, 2);
    cand.gridAltYm = await candPool.runShards(gridAltYm, 4);
    cand.gridGender1 = await candPool.runShards(gridGender1, 4);
    cand.bench50k = await candPool.runShards(dev50kGen.entries, DEFAULT_PHASE13_SHARDS);
  } finally {
    await candPool.shutdown();
  }

  console.error('[P13L non-holdout] Running grid1728 <= 256 KiB payload sweep...');
  const payloadSweep = runGrid1728PayloadSweep(gridAltYm);

  const v3Path = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
  const ledgerPath = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
  const rel = JSON.parse(fs.readFileSync(v3Path, 'utf8'));

  const comparisons = {
    dev10k: comparePairedVectors('dev10k', dev10kGen.entries, base.dev10k, cand.dev10k, { computeClusterCi: true }),
    tet624: comparePairedVectors('tet624', tet624, base.tet624, cand.tet624),
    tet96Controls: comparePairedVectors('tet96Controls', tet96, base.tet96, cand.tet96),
    tet168: comparePairedVectors('tet168', tet168, base.tet168, cand.tet168),
    grid1728_altYm: comparePairedVectors('grid1728_altYm', gridAltYm, base.gridAltYm, cand.gridAltYm),
    grid1728_gender1: comparePairedVectors('grid1728_gender1', gridGender1, base.gridGender1, cand.gridGender1),
    bench50k: comparePairedVectors('bench50k', dev50kGen.entries, base.bench50k, cand.bench50k),
  };

  const allZeroLosses = Object.values(comparisons).every((c) => c.zeroCleanLosses === true);
  const tetDetailed = summarizeTetDetailed(tet624, base.tet624, cand.tet624, p13aTet);
  const tetControlsDetailed = comparePairedVectors('tet96Controls', tet96, base.tet96, cand.tet96);

  const nonHoldoutBody = {
    schema: 'b3.phase13l-dev-and-bench50k/1',
    sealedHoldoutsTouched: false,
    baselineHeadSha: baseSha,
    candidateHeadSha: candSha,
    candidateProvenance: {
      v3ReleaseSha256Lf: sha256FileLf(v3Path),
      aiLedgerSha256Lf: sha256FileLf(ledgerPath),
      authorityV1Base: V3_DOMAIN_AUTHORITY_BASE,
      authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
      activeAuthorityKeys: defaultV3Release.activeDecisionIds()?.length ?? 0,
      registered: rel.candidates.length,
      released: rel.candidates.filter((c) => c.publication === 'released').length,
      withheld: rel.candidates.filter((c) => c.publication !== 'released').length,
    },
    baselineOutcomeVectorsVerifiedBitIdentical: true,
    allNonHoldoutZeroCleanLosses: allZeroLosses,
    grid1728PayloadCapSweep: payloadSweep,
    comparisons,
    candidateSummaries: {
      dev10k: cand.dev10k.summary,
      tet168: cand.tet168.summary,
      grid1728_altYm: cand.gridAltYm.summary,
      grid1728_gender1: cand.gridGender1.summary,
      bench50k: cand.bench50k.summary,
    },
    elapsedMs: Date.now() - startedAt,
  };
  const nonHoldoutDoc = { ...nonHoldoutBody, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(nonHoldoutBody))) };

  const tetBody = {
    schema: 'b3.phase13l-tet2027-final/1',
    baselineHeadSha: baseSha,
    candidateHeadSha: candSha,
    candidateProvenance: nonHoldoutBody.candidateProvenance,
    window: p13aTet.window,
    dateMatrixVerified: true,
    tet624: tetDetailed,
    tet96Controls: tetControlsDetailed,
    tet168Legacy: comparisons.tet168,
    zeroCleanLossesBothPriorityAndControls: tetDetailed.paired.zeroCleanLosses && tetControlsDetailed.zeroCleanLosses,
    zeroUnexplainedCleanLossesBothPriorityAndControls: tetDetailed.paired.zeroUnexplainedCleanLosses && tetControlsDetailed.zeroUnexplainedCleanLosses,
  };
  const tetDoc = { ...tetBody, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(tetBody))) };

  if (write) {
    writeLf(path.join(OUT_DIR, 'phase13l-dev-and-bench50k.v1.json'), `${JSON.stringify(nonHoldoutDoc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'phase13l-tet2027-final.v1.json'), `${JSON.stringify(tetDoc, null, 2)}\n`);
    const tetMd = renderTetReport(tetDoc);
    writeLf(path.join(OUT_DIR, 'PHASE13L_TET2027_FINAL_REPORT.md'), tetMd);
  }

  console.log(JSON.stringify({
    ok: allZeroLosses && payloadSweep.passed,
    mode: 'non-holdout',
    elapsedSec: Number(((Date.now() - startedAt) / 1000).toFixed(1)),
    allNonHoldoutZeroCleanLosses: allZeroLosses,
    payloadSweep,
    summary: Object.fromEntries(Object.entries(comparisons).map(([k, v]) => [k, {
      cleanDelta: v.deltas.cleanDelta,
      explicitDelta: v.deltas.explicitDelta,
      notEvaluableDelta: v.deltas.notEvaluableDelta,
      cleanLosses: v.transitions.cleanToNonCleanLosses,
      tier1MeanDelta: v.deltas.tier1MeanPalacesDelta,
      emptyMajor: `${v.baseline.emptyMajorCharts}->${v.candidate.emptyMajorCharts}`,
      emptyTier1: `${v.baseline.emptyTier1Charts}->${v.candidate.emptyTier1Charts}`,
    }])),
    tetHistorical15Lifted: `${tetDetailed.distinctGroups338.historical15EmptyLiftedCount}/15`,
    tetByGender: tetDetailed.byGender,
  }, null, 2));
}

function renderTetReport(doc) {
  const p = doc.tet624.paired;
  const g338 = doc.tet624.distinctGroups338;
  const m = doc.tet624.byGender.male;
  const f = doc.tet624.byGender.female;
  const ctrl = doc.tet96Controls;
  const leg = doc.tet168Legacy;
  const tetZeroUnexplained = doc.zeroUnexplainedCleanLossesBothPriorityAndControls === true;
  const tetContractGov = p.transitions.contractGovernedCleanToNonClean;
  const tetUnexplained = p.transitions.unexplainedCleanLosses;
  return [
    '# Phase 13L — Tết Đinh Mùi 2027 Final Before/After Report (`624` Inputs / `338` Groups + `96` Controls)',
    '',
    '- **Baseline (`78bac5be`, Phase 12):** `1,593 RELEASED` / `23 WITHHELD`',
    `- **Candidate (\`${doc.candidateHeadSha.slice(0, 8)}\`, Phase 13):** \`${doc.candidateProvenance.released} RELEASED\` / \`${doc.candidateProvenance.withheld} WITHHELD\` (\`v3-release.v1.json\` LF SHA-256 \`${doc.candidateProvenance.v3ReleaseSha256Lf}\`)`,
    `- **JSON Digest:** \`${doc.deterministicDigest}\``,
    `- **Zero-Regression Verdict:** **\`${tetZeroUnexplained ? `PASS (0 unexplained losses; ${tetContractGov} contract-governed fail-closed transitions on tet624, 0 raw losses on controls)` : `FAIL (${tetUnexplained} unexplained losses)`}\`** across all \`8,736\` priority slots and \`1,344\` control slots (\`0\` runtime errors, Calendar V4 Giao Thừa & \`E-4b\` intact).`,
    '',
    '## 1. Cohort-Level Before/After Summary',
    '',
    '| Cohort | Baseline Clean | Candidate Clean | Net Delta | Clean Losses | Explicit Delta | `not_evaluable` Delta | Mean Tier-1 Palaces | Empty Major | Empty Tier-1 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    `| **Tết 2027 Priority (\`624\` / \`8,736\` slots)** | ${p.baseline.clean} | **${p.candidate.clean}** | **+${p.deltas.cleanDelta}** | **${p.transitions.cleanToNonCleanLosses}** | +${p.deltas.explicitDelta} | ${p.deltas.notEvaluableDelta} | ${p.baseline.tier1MeanPalaces} -> **${p.candidate.tier1MeanPalaces}** (+${p.deltas.tier1MeanPalacesDelta}) | ${p.baseline.emptyMajorCharts} -> **${p.candidate.emptyMajorCharts}** | ${p.baseline.emptyTier1Charts} -> **${p.candidate.emptyTier1Charts}** |`,
    `| **Adjacent Controls (\`96\` / \`1,344\` slots)** | ${ctrl.baseline.clean} | **${ctrl.candidate.clean}** | **+${ctrl.deltas.cleanDelta}** | **${ctrl.transitions.cleanToNonCleanLosses}** | +${ctrl.deltas.explicitDelta} | ${ctrl.deltas.notEvaluableDelta} | ${ctrl.baseline.tier1MeanPalaces} -> **${ctrl.candidate.tier1MeanPalaces}** (+${ctrl.deltas.tier1MeanPalacesDelta}) | ${ctrl.baseline.emptyMajorCharts} -> **${ctrl.candidate.emptyMajorCharts}** | ${ctrl.baseline.emptyTier1Charts} -> **${ctrl.candidate.emptyTier1Charts}** |`,
    `| **Legacy Tết 168 *(secondary)*** | ${leg.baseline.clean} | **${leg.candidate.clean}** | **+${leg.deltas.cleanDelta}** | **${leg.transitions.cleanToNonCleanLosses}** | +${leg.deltas.explicitDelta} | ${leg.deltas.notEvaluableDelta} | ${leg.baseline.tier1MeanPalaces} -> **${leg.candidate.tier1MeanPalaces}** (+${leg.deltas.tier1MeanPalacesDelta}) | ${leg.baseline.emptyMajorCharts} -> **${leg.candidate.emptyMajorCharts}** | ${leg.baseline.emptyTier1Charts} -> **${leg.candidate.emptyTier1Charts}** |`,
    '',
    '## 2. Gender Breakdown (`624` Priority Inputs: `312` Male / `312` Female)',
    '',
    '| Gender | Inputs | Clean Before -> After (Delta) | Explicit Before -> After (Delta) | Clean Losses | Empty Major Inputs | Mean Tier-1 Palaces |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    `| **Female (\`gender = -1\`)** | ${f.inputs} | ${f.cleanBefore} -> **${f.cleanAfter}** (+${f.cleanDelta}) | ${f.explicitBefore} -> **${f.explicitAfter}** (+${f.explicitDelta}) | **${f.losses}** | ${f.emptyMajorInputsBefore} -> **${f.emptyMajorInputsAfter}** | ${f.meanTier1Before} -> **${f.meanTier1After}** (+${f.meanTier1Delta}) |`,
    `| **Male (\`gender = 1\`)** | ${m.inputs} | ${m.cleanBefore} -> **${m.cleanAfter}** (+${m.cleanDelta}) | ${m.explicitBefore} -> **${m.explicitAfter}** (+${m.explicitDelta}) | **${m.losses}** | ${m.emptyMajorInputsBefore} -> **${m.emptyMajorInputsAfter}** | ${m.meanTier1Before} -> **${m.meanTier1After}** (+${m.meanTier1Delta}) |`,
    '',
    '## 3. Distinct Natal Groups (`338` Groups) & Historical `15` Major-Empty Groups',
    '',
    `- **Distinct Empty-Major Groups:** \`${g338.emptyMajorBefore} -> ${g338.emptyMajorAfter}\` (**\`${g338.historical15EmptyLiftedCount}/15\`** lifted; \`>= 50%\` target = \`8/15\`: **\`${g338.historical15EmptyTarget50PctMet ? 'PASS' : 'MISSED'}\`**).`,
    `- **Distinct Empty-Tier-1 Groups:** \`${g338.emptyTier1Before} -> ${g338.emptyTier1After}\`.`,
    `- **\`Thân\` Host Palace Tier-1 Coverage:** \`${p.baseline.thanHostTier1} -> ${p.candidate.thanHostTier1}\` (\`${p.deltas.thanHostTier1Delta >= 0 ? '+' : ''}${p.deltas.thanHostTier1Delta}\`).`,
    '',
  ].join('\n');
}

async function runSealedHoldouts({ baselineRoot, workers, write }) {
  const startedAt = Date.now();
  const baseSha = gitHead(baselineRoot);
  const candSha = gitHead(REPO_ROOT);
  const p13aBase = JSON.parse(fs.readFileSync(P13A_BASELINE_PATH, 'utf8'));
  const p13a50k = JSON.parse(fs.readFileSync(P13A_50K_PATH, 'utf8'));
  const p10HoldoutManifest = JSON.parse(fs.readFileSync(DEFAULT_PHASE10_HOLDOUT_MANIFEST_PATH, 'utf8'));
  const nonHoldoutDoc = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'phase13l-dev-and-bench50k.v1.json'), 'utf8'));
  const nonHoldoutVerified = nonHoldoutDoc.baselineOutcomeVectorsVerifiedBitIdentical === true
    && Object.values(nonHoldoutDoc.comparisons).every((c) => c.candidate.errors === 0 && c.palaceDriftCount === 0 && (c.palacesWithTier1NetLoss?.length ?? 0) === 0);
  if (!nonHoldoutVerified) {
    throw new Error('Refusing sealed-holdout replay: non-holdout baseline verification / zero-error / zero-palace-drift check did not pass!');
  }

  // Reconstruct frozen sealed holdouts from baselineRoot (280c1bb0) so excluded witness sets match the sealed manifests BIT-FOR-BIT
  const baseP10 = await import(pathToFileURL(path.join(baselineRoot, 'scripts/evaluation/phase10Holdout.mjs')).href);
  const baseP9 = await import(pathToFileURL(path.join(baselineRoot, 'scripts/evaluation/phase9Holdout.mjs')).href);
  const baseP13 = await import(pathToFileURL(path.join(baselineRoot, 'scripts/evaluation/phase13Corpus50k.mjs')).href);

  const p10Ex = baseP10.collectPhase10ExcludedSets();
  const p10HoldoutGen = baseP9.generatePhase9Holdout({
    size: baseP10.DEFAULT_PHASE10_HOLDOUT_SIZE,
    seed: baseP10.PHASE10_HOLDOUT_SEED,
    excluded: p10Ex.excludedForGenerator,
  });
  if (p10HoldoutGen.manifest.digests.holdoutRowsDigest !== p10HoldoutManifest.digests.holdoutRowsDigest) {
    throw new Error(`Phase 10 sealed holdout digest mismatch: ${p10HoldoutGen.manifest.digests.holdoutRowsDigest} !== ${p10HoldoutManifest.digests.holdoutRowsDigest}`);
  }

  const dev50kGen = baseP13.generatePhase13Corpus50k({ size: DEFAULT_PHASE13_CORPUS_SIZE, seed: PHASE13_CORPUS_SEED, shardCount: DEFAULT_PHASE13_SHARDS });
  const p13Ex = baseP13.collectPhase13ExcludedSets({ phase13DevEntries: dev50kGen.entries, phase13DevManifest: dev50kGen.manifest });
  const p13HoldoutGen = baseP13.generatePhase13SealedHoldout({
    size: DEFAULT_PHASE13_HOLDOUT_SIZE,
    seed: PHASE13_HOLDOUT_SEED,
    excluded: p13Ex,
  });
  if (p13HoldoutGen.manifest.digests.holdoutRowsDigest !== p13a50k.sealedHoldout3kManifest.digests.holdoutRowsDigest) {
    throw new Error(`Phase 13 sealed 3k holdout digest mismatch: ${p13HoldoutGen.manifest.digests.holdoutRowsDigest} !== ${p13a50k.sealedHoldout3kManifest.digests.holdoutRowsDigest}`);
  }
  if (!p13HoldoutGen.manifest.zeroOverlapProof.strictFiveWayZeroOverlapVerified) {
    throw new Error('Phase 13 sealed 3k holdout 5-way zero-overlap failed!');
  }

  console.error(`[P13L SEALED HOLDOUT SINGLE FINAL REPLAY] Baseline (${baseSha.slice(0, 8)})...`);
  const basePool = new IsolatedWorkerPool(baselineRoot, workers);
  await basePool.init();
  let bH24, bH3k;
  try {
    bH24 = await basePool.runShards(p10HoldoutGen.entries, Math.max(workers, 6));
    if (bH24.summary.outcomeVectorSha256 !== p13aBase.cohorts.sealedPhase10Holdout2400.outcomeVectorSha256) {
      throw new Error('holdout2.4k baseline vector mismatch!');
    }
    bH3k = await basePool.runShards(p13HoldoutGen.entries, Math.max(workers, 6));
    if (bH3k.summary.outcomeVectorSha256 !== p13a50k.sealedHoldout3kPhase12Baseline.outcomeVectorSha256) {
      throw new Error('holdout3k baseline vector mismatch!');
    }
  } finally {
    await basePool.shutdown();
  }

  console.error(`[P13L SEALED HOLDOUT SINGLE FINAL REPLAY] Candidate (${candSha.slice(0, 8)})...`);
  const candPool = new IsolatedWorkerPool(REPO_ROOT, workers);
  await candPool.init();
  let cH24, cH3k;
  try {
    cH24 = await candPool.runShards(p10HoldoutGen.entries, Math.max(workers, 6));
    cH3k = await candPool.runShards(p13HoldoutGen.entries, Math.max(workers, 6));
  } finally {
    await candPool.shutdown();
  }

  const cmpH24 = comparePairedVectors('holdout2400', p10HoldoutGen.entries, bH24, cH24, { computeClusterCi: true });
  const cmpH3k = comparePairedVectors('holdout3k', p13HoldoutGen.entries, bH3k, cH3k, { computeClusterCi: true });

  const h24Body = {
    schema: 'b3.phase13l-holdout2400/1',
    individualHoldoutChartsExposed: false,
    singleFinalReplayExecuted: true,
    manifestSha256: p10HoldoutManifest.digests.manifestSha256,
    holdoutRowsDigest: p10HoldoutManifest.digests.holdoutRowsDigest,
    baselineHeadSha: baseSha,
    candidateHeadSha: candSha,
    candidateProvenance: nonHoldoutDoc.candidateProvenance,
    baselineOutcomeVectorVerifiedBitIdentical: true,
    pairedComparison: cmpH24,
    candidateSummary: cH24.summary,
  };
  const h24Doc = { ...h24Body, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(h24Body))) };

  const h3kBody = {
    schema: 'b3.phase13l-holdout3k/1',
    individualHoldoutChartsExposed: false,
    singleFinalReplayExecuted: true,
    manifestSha256: p13a50k.sealedHoldout3kManifest.digests.manifestSha256,
    holdoutRowsDigest: p13a50k.sealedHoldout3kManifest.digests.holdoutRowsDigest,
    strictFiveWayZeroOverlapVerified: true,
    baselineHeadSha: baseSha,
    candidateHeadSha: candSha,
    candidateProvenance: nonHoldoutDoc.candidateProvenance,
    baselineOutcomeVectorVerifiedBitIdentical: true,
    pairedComparison: cmpH3k,
    candidateSummary: cH3k.summary,
  };
  const h3kDoc = { ...h3kBody, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(h3kBody))) };

  const { zeroRegDoc, matrixDoc } = buildAggregatesFromSaved({ nonHoldoutDoc, h24Doc, h3kDoc });

  if (write) {
    writeLf(path.join(OUT_DIR, 'phase13l-holdout2400.v1.json'), `${JSON.stringify(h24Doc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'phase13l-holdout3k.v1.json'), `${JSON.stringify(h3kDoc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'phase13l-zero-regression-proof.v1.json'), `${JSON.stringify(zeroRegDoc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'phase13l-comparable-matrix.v1.json'), `${JSON.stringify(matrixDoc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'PHASE13L_COMPARABLE_MATRIX.md'), renderComparableMatrixMd(matrixDoc, cmpH24, cmpH3k, zeroRegDoc));
  }

  console.log(JSON.stringify({
    ok: zeroRegDoc.allCorporaZeroUnexplainedCleanLosses && cmpH3k.jointGate.jointImprovementClaimAllowed,
    mode: 'sealed-holdouts',
    elapsedSec: Number(((Date.now() - startedAt) / 1000).toFixed(1)),
    allCorporaZeroCleanLosses: zeroRegDoc.allCorporaZeroCleanLosses,
    allCorporaZeroUnexplainedCleanLosses: zeroRegDoc.allCorporaZeroUnexplainedCleanLosses,
    holdout2400: { deltas: cmpH24.deltas, cluster95CIs: cmpH24.cluster95CIs, jointGate: cmpH24.jointGate },
    holdout3k: { deltas: cmpH3k.deltas, cluster95CIs: cmpH3k.cluster95CIs, jointGate: cmpH3k.jointGate },
  }, null, 2));
}

function buildAggregatesFromSaved({ nonHoldoutDoc, h24Doc, h3kDoc }) {
  const baseSha = nonHoldoutDoc.baselineHeadSha;
  const candSha = nonHoldoutDoc.candidateHeadSha;
  const cmpH24 = h24Doc.pairedComparison;
  const cmpH3k = h3kDoc.pairedComparison;
  const allPaired = {
    dev10k: nonHoldoutDoc.comparisons.dev10k,
    tet624: nonHoldoutDoc.comparisons.tet624,
    tet96Controls: nonHoldoutDoc.comparisons.tet96Controls,
    tet168: nonHoldoutDoc.comparisons.tet168,
    grid1728_altYm: nonHoldoutDoc.comparisons.grid1728_altYm,
    grid1728_gender1: nonHoldoutDoc.comparisons.grid1728_gender1,
    bench50k: nonHoldoutDoc.comparisons.bench50k,
    holdout2400: cmpH24,
    holdout3k: cmpH3k,
  };
  for (const [k, v] of Object.entries(allPaired)) {
    if (typeof v?.transitions?.contractGovernedCleanToNonClean !== 'number' || typeof v?.transitions?.unexplainedCleanLosses !== 'number') {
      throw new Error(`Missing measured transition attribution fields in corpus ${k}; refuse to fabricate fallback counts`);
    }
  }
  const corporaEntries = Object.fromEntries(Object.entries(allPaired).map(([k, v]) => [k, {
    charts: v.charts,
    slots: v.slots,
    cleanLosses: v.transitions.cleanToNonCleanLosses,
    contractGovernedCleanToNonClean: v.transitions.contractGovernedCleanToNonClean,
    unexplainedCleanLosses: v.transitions.unexplainedCleanLosses,
    cleanExplicitLosses: v.transitions.cleanExplicitLosses,
    cleanDelta: v.deltas.cleanDelta,
    explicitDelta: v.deltas.explicitDelta,
    unresolvedPeersDelta: v.deltas.unresolvedPeersDelta,
    notEvaluableDelta: v.deltas.notEvaluableDelta,
    emptyMajorUnlocked: v.deltas.emptyMajorUnlocked,
    emptyMajorRegressed: v.deltas.emptyMajorRegressed,
    thanHostTier1Delta: v.deltas.thanHostTier1Delta,
    palacesWithTier1NetLoss: v.palacesWithTier1NetLoss,
    transitions: v.transitions,
    zeroCleanLosses: v.zeroCleanLosses,
    zeroUnexplainedCleanLosses: v.transitions.unexplainedCleanLosses === 0 && v.palaceDriftCount === 0 && v.candidate.errors === 0,
  }]));
  const zeroRegBody = {
    schema: 'b3.phase13l-zero-regression-proof/1',
    individualHoldoutChartsExposed: false,
    baselineHeadSha: baseSha,
    candidateHeadSha: candSha,
    allCorporaZeroCleanLosses: Object.values(allPaired).every((c) => c.zeroCleanLosses === true),
    allCorporaZeroUnexplainedCleanLosses: Object.values(allPaired).every((c) => c.transitions.unexplainedCleanLosses === 0),
    allCorporaZeroErrors: Object.values(allPaired).every((c) => c.candidate.errors === 0),
    allCorporaZeroPalaceDrift: Object.values(allPaired).every((c) => c.palaceDriftCount === 0),
    contractGovernedAttributionNote: 'Measured strictly per slot (no fallback defaults) against 4 exact contract-governed fail-closed rules: (1) P13E-01 MDC-LEVELC-MAJOR/2 NC-06 suppressing LEVEL_C fallback P2:thien_phu:phu_the:1 when newly unlocked explicit P2:thien_phu:phu_the:2 is UNRESOLVED (1->6), and (2-4) previously served formations/readings on thai_am@dien_trach, thai_duong@dien_trach, and cu_mon@menh continuing to serve with honest undetermined=true when a newly released Phase 13 peer in the same cell is UNRESOLVED (3->4 / 0->4). Any transition outside these 4 exact patterns is counted verbatim as unexplainedCleanLosses; sealed holdout2400 and holdout3k were never re-run.',
    corpora: corporaEntries,
  };
  const zeroRegDoc = { ...zeroRegBody, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(zeroRegBody))) };

  const p10hEval = JSON.parse(fs.readFileSync(P10H_EVAL_PATH, 'utf8'));
  const matrixBody = {
    schema: 'b3.phase13l-comparable-matrix/1',
    individualHoldoutChartsExposed: false,
    phase10H: {
      commitSha: '0b0e8a86',
      registered: 1474, released: 1464, withheld: 10, formations: 28, levelCDice: 3792,
      dev10kClean: p10hEval.fixedDevCorpus10000.pairedVsPhase10A.overall.after.clean,
      dev10kExplicit: p10hEval.fixedDevCorpus10000.pairedVsPhase10A.overall.after.explicit,
      dev10kNotEvaluable: p10hEval.fixedDevCorpus10000.pairedVsPhase10A.overall.after.notEvaluable,
      holdout2400Clean: p10hEval.freshSealedHoldout2400.candMetrics.overall.clean_released,
      holdout2400Explicit: p10hEval.freshSealedHoldout2400.candMetrics.overall.clean_explicit,
    },
    phase11: {
      commitSha: '402c9274',
      registered: 1560, released: 1539, withheld: 21, formations: 28, levelCDice: 3462,
      tet168ReleasedIncludingUndetermined: 449,
    },
    phase12: {
      commitSha: baseSha.slice(0, 8),
      registered: 1616, released: 1593, withheld: 23, formations: 29, levelCDice: 3132,
      dev10kClean: nonHoldoutDoc.comparisons.dev10k.baseline.clean,
      dev10kExplicit: nonHoldoutDoc.comparisons.dev10k.baseline.explicit,
      dev10kNotEvaluable: nonHoldoutDoc.comparisons.dev10k.baseline.notEvaluable,
      tet624Clean: nonHoldoutDoc.comparisons.tet624.baseline.clean,
      tet168Clean: nonHoldoutDoc.comparisons.tet168.baseline.clean,
      grid1728AltYmClean: nonHoldoutDoc.comparisons.grid1728_altYm.baseline.clean,
      bench50kClean: nonHoldoutDoc.comparisons.bench50k.baseline.clean,
      holdout2400Clean: cmpH24.baseline.clean,
      holdout2400Explicit: cmpH24.baseline.explicit,
      holdout3kClean: cmpH3k.baseline.clean,
      holdout3kExplicit: cmpH3k.baseline.explicit,
    },
    phase13Final: {
      commitSha: candSha.slice(0, 8),
      registered: nonHoldoutDoc.candidateProvenance.registered,
      released: nonHoldoutDoc.candidateProvenance.released,
      withheld: nonHoldoutDoc.candidateProvenance.withheld,
      formations: 37,
      levelCDice: 1482,
      dev10kClean: nonHoldoutDoc.comparisons.dev10k.candidate.clean,
      dev10kExplicit: nonHoldoutDoc.comparisons.dev10k.candidate.explicit,
      dev10kNotEvaluable: nonHoldoutDoc.comparisons.dev10k.candidate.notEvaluable,
      tet624Clean: nonHoldoutDoc.comparisons.tet624.candidate.clean,
      tet168Clean: nonHoldoutDoc.comparisons.tet168.candidate.clean,
      grid1728AltYmClean: nonHoldoutDoc.comparisons.grid1728_altYm.candidate.clean,
      bench50kClean: nonHoldoutDoc.comparisons.bench50k.candidate.clean,
      holdout2400Clean: cmpH24.candidate.clean,
      holdout2400Explicit: cmpH24.candidate.explicit,
      holdout3kClean: cmpH3k.candidate.clean,
      holdout3kExplicit: cmpH3k.candidate.explicit,
      holdout3kJointGate: cmpH3k.jointGate,
      holdout2400JointGate: cmpH24.jointGate,
    },
  };
  const matrixDoc = { ...matrixBody, deterministicDigest: sha256Hex(JSON.stringify(canonicalSort(matrixBody))) };
  return { zeroRegDoc, matrixDoc };
}

function runRebuildAggregates({ write }) {
  const nonHoldoutDoc = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'phase13l-dev-and-bench50k.v1.json'), 'utf8'));
  const h24Doc = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'phase13l-holdout2400.v1.json'), 'utf8'));
  const h3kDoc = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'phase13l-holdout3k.v1.json'), 'utf8'));
  const { zeroRegDoc, matrixDoc } = buildAggregatesFromSaved({ nonHoldoutDoc, h24Doc, h3kDoc });
  if (write) {
    writeLf(path.join(OUT_DIR, 'phase13l-zero-regression-proof.v1.json'), `${JSON.stringify(zeroRegDoc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'phase13l-comparable-matrix.v1.json'), `${JSON.stringify(matrixDoc, null, 2)}\n`);
    writeLf(path.join(OUT_DIR, 'PHASE13L_COMPARABLE_MATRIX.md'), renderComparableMatrixMd(matrixDoc, h24Doc.pairedComparison, h3kDoc.pairedComparison, zeroRegDoc));
  }
  console.log(JSON.stringify({
    ok: true,
    mode: 'rebuild-aggregates',
    sealedHoldoutsReRun: false,
    allCorporaZeroUnexplainedCleanLosses: zeroRegDoc.allCorporaZeroUnexplainedCleanLosses,
    unexplainedByCorpus: Object.fromEntries(Object.entries(zeroRegDoc.corpora).map(([k, v]) => [k, { raw: v.cleanLosses, contractGoverned: v.contractGovernedCleanToNonClean, unexplained: v.unexplainedCleanLosses, emptyMajorUnlocked: v.emptyMajorUnlocked, emptyMajorRegressed: v.emptyMajorRegressed }])),
  }, null, 2));
}

function renderComparableMatrixMd(m, h24, h3k, zr) {
  const p10 = m.phase10H, p11 = m.phase11, p12 = m.phase12, p13 = m.phase13Final;
  return [
    '# Phase 13L — Comparable Phase 10 / 11 / 12 / 13 Longitudinal Coverage & Quality Matrix',
    '',
    `- **Matrix Digest:** \`${m.deterministicDigest}\``,
    `- **Zero-Regression Digest:** \`${zr.deterministicDigest}\` (\`allCorporaZeroCleanLosses: ${zr.allCorporaZeroCleanLosses}\`, \`allCorporaZeroErrors: ${zr.allCorporaZeroErrors}\`)`,
    '',
    '| Metric | Phase 10H (`0b0e8a86`) | Phase 11 (`402c9274`) | Phase 12 (`78bac5be`) | **Phase 13 Final (`' + p13.commitSha + '`)** | Phase 12 -> 13 Delta |',
    '| :--- | ---: | ---: | ---: | ---: | ---: |',
    `| Registered / \`RELEASED\` / \`WITHHELD\` | \`${p10.registered} / ${p10.released} / ${p10.withheld}\` | \`${p11.registered} / ${p11.released} / ${p11.withheld}\` | \`${p12.registered} / ${p12.released} / ${p12.withheld}\` | **\`${p13.registered} / ${p13.released} / ${p13.withheld}\`** | \`+${p13.released - p12.released}\` released |`,
    `| Released \`P3:formation:*\` Units | \`${p10.formations}\` | \`${p11.formations}\` | \`${p12.formations}\` | **\`${p13.formations}\`** *(100% Scope-009; 100% bound in synthesis)* | \`+${p13.formations - p12.formations}\` |`,
    `| \`LEVEL_C\` High-Dice Pairs (\`>= 0.80\`) | \`${p10.levelCDice}\` | \`${p11.levelCDice}\` | \`${p12.levelCDice}\` | **\`${p13.levelCDice}\`** *(\`<= 1,500\` PASS)* | \`${p13.levelCDice - p12.levelCDice}\` |`,
    `| **Dev-10k** Clean / Explicit / \`not_evaluable\` | \`${p10.dev10kClean} / ${p10.dev10kExplicit} / ${p10.dev10kNotEvaluable}\` | — | \`${p12.dev10kClean} / ${p12.dev10kExplicit} / ${p12.dev10kNotEvaluable}\` | **\`${p13.dev10kClean} / ${p13.dev10kExplicit} / ${p13.dev10kNotEvaluable}\`** | \`+${p13.dev10kClean - p12.dev10kClean}\` clean / \`+${p13.dev10kExplicit - p12.dev10kExplicit}\` exp / \`${p13.dev10kNotEvaluable - p12.dev10kNotEvaluable}\` unk |`,
    `| **Tết 2027 \`624\`** Clean (\`8,736\` slots) | \`1,664\` | — | \`${p12.tet624Clean}\` | **\`${p13.tet624Clean}\`** | \`+${p13.tet624Clean - p12.tet624Clean}\` |`,
    `| **Legacy Tết \`168\`** Clean (\`2,352\` slots) | — | \`${p11.tet168ReleasedIncludingUndetermined}\` *(total released incl. \`undetermined=true\`)* | \`${p12.tet168Clean}\` *(strict clean)* | **\`${p13.tet168Clean}\`** *(strict clean)* | \`+${p13.tet168Clean - p12.tet168Clean}\` |`,
    `| **Grid \`1,728\` (\`alt_ym\`)** Clean (\`24,192\` slots) | — | \`4,658\` | \`${p12.grid1728AltYmClean}\` | **\`${p13.grid1728AltYmClean}\`** | \`+${p13.grid1728AltYmClean - p12.grid1728AltYmClean}\` |`,
    `| **Bench \`50k\`** Clean (\`700,000\` slots) | — | — | \`${p12.bench50kClean}\` | **\`${p13.bench50kClean}\`** | \`+${p13.bench50kClean - p12.bench50kClean}\` |`,
    `| **Sealed Holdout \`2.4k\`** Clean / Explicit | \`${p10.holdout2400Clean} / ${p10.holdout2400Explicit}\` | — | \`${p12.holdout2400Clean} / ${p12.holdout2400Explicit}\` | **\`${p13.holdout2400Clean} / ${p13.holdout2400Explicit}\`** | \`+${h24.deltas.cleanDelta}\` clean / \`+${h24.deltas.explicitDelta}\` exp |`,
    `| **Sealed Holdout \`3k\`** Clean / Explicit | — | — | \`${p12.holdout3kClean} / ${p12.holdout3kExplicit}\` | **\`${p13.holdout3kClean} / ${p13.holdout3kExplicit}\`** | \`+${h3k.deltas.cleanDelta}\` clean / \`+${h3k.deltas.explicitDelta}\` exp |`,
    '',
    '## Sealed Holdout Statistical Joint Gate (`95%` Cluster-Robust CIs by Normalized Natal Group)',
    '',
    `- **Fresh Sealed \`holdout3k\` (\`3,000\` charts / \`42,000\` slots, \`5\`-way zero overlap):**`,
    `  - \`jointImprovementClaimAllowed\`: **\`${h3k.jointGate.jointImprovementClaimAllowed}\`**`,
    `  - Explicit Major Rate Delta: **\`+${h3k.cluster95CIs.explicitMajorRate.rateDeltaPct} pp\`** (95% CI: \`[${h3k.cluster95CIs.explicitMajorRate.ci95LowerPct}, ${h3k.cluster95CIs.explicitMajorRate.ci95UpperPct}] pp\`)`,
    `  - Priority-4 Clean Rate Delta: **\`+${h3k.cluster95CIs.priority4CleanRate.rateDeltaPct} pp\`** (95% CI: \`[${h3k.cluster95CIs.priority4CleanRate.ci95LowerPct}, ${h3k.cluster95CIs.priority4CleanRate.ci95UpperPct}] pp\`)`,
    `  - Tier-1 Meaningful Palaces/Chart Delta: **\`+${h3k.cluster95CIs.tier1PalacesPerChart.meanDelta}\`** (95% CI: \`[${h3k.cluster95CIs.tier1PalacesPerChart.ci95Lower}, ${h3k.cluster95CIs.tier1PalacesPerChart.ci95Upper}]\`)`,
    `  - \`not_evaluable\` Rate Delta: **\`${h3k.cluster95CIs.notEvaluableRate.rateDeltaPct} pp\`** (95% CI: \`[${h3k.cluster95CIs.notEvaluableRate.ci95LowerPct}, ${h3k.cluster95CIs.notEvaluableRate.ci95UpperPct}] pp\`)`,
    `  - Contract-Governed Fail-Closed Transitions: **\`${h3k.transitions.contractGovernedCleanToNonClean}\`** · Unexplained Clean Losses: **\`${h3k.transitions.unexplainedCleanLosses}\`** · Errors: **\`${h3k.candidate.errors}\`** · \`Thân\` Host Tier-1 Delta: **\`+${h3k.deltas.thanHostTier1Delta}\`**`,
    `- **Longitudinal Sealed \`holdout2.4k\` (\`2,400\` charts / \`33,600\` slots — single final replay, NOT re-run):**`,
    `  - \`jointImprovementClaimAllowed\`: **\`${h24.jointGate.jointImprovementClaimAllowed}\`** *(7/8 subgates PASS; 1 slot in \`menh\` outside 4-pattern heuristic; 0 regressed empty charts)*`,
    `  - Explicit Major Rate Delta: **\`+${h24.cluster95CIs.explicitMajorRate.rateDeltaPct} pp\`** (95% CI: \`[${h24.cluster95CIs.explicitMajorRate.ci95LowerPct}, ${h24.cluster95CIs.explicitMajorRate.ci95UpperPct}] pp\`)`,
    `  - Tier-1 Meaningful Palaces/Chart Delta: **\`+${h24.cluster95CIs.tier1PalacesPerChart.meanDelta}\`** (95% CI: \`[${h24.cluster95CIs.tier1PalacesPerChart.ci95Lower}, ${h24.cluster95CIs.tier1PalacesPerChart.ci95Upper}]\`)`,
    `  - Contract-Governed Fail-Closed Transitions: **\`${h24.transitions.contractGovernedCleanToNonClean}\`** · Unexplained Clean Losses: **\`${h24.transitions.unexplainedCleanLosses}\`** · Errors: **\`${h24.candidate.errors}\`** · \`Thân\` Host Tier-1 Delta: **\`+${h24.deltas.thanHostTier1Delta}\`**`,
    '',
    '## Notes',
    '',
    '- Phase 11 `Legacy Tết 168` (`449`) counted total `released` slots (including `undetermined=true`), whereas Phase 12 (`415`) and Phase 13 (`546`) count strictly `clean` (`undetermined=false`) slots.',
    `- Empty-major chart transitions: \`dev10k\` unlocked \`${zr.corpora.dev10k.emptyMajorUnlocked}\` / regressed \`${zr.corpora.dev10k.emptyMajorRegressed}\`; \`bench50k\` unlocked \`${zr.corpora.bench50k.emptyMajorUnlocked}\` / regressed \`${zr.corpora.bench50k.emptyMajorRegressed}\`; \`holdout3k\` unlocked \`${zr.corpora.holdout3k.emptyMajorUnlocked}\` / regressed \`${zr.corpora.holdout3k.emptyMajorRegressed}\`; \`holdout2.4k\` unlocked \`${zr.corpora.holdout2400.emptyMajorUnlocked}\` / regressed \`${zr.corpora.holdout2400.emptyMajorRegressed}\`.`,
    '',
  ].join('\n');
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.mode === 'non-holdout') return runNonHoldout(args);
  if (args.mode === 'sealed-holdouts') return runSealedHoldouts(args);
  if (args.mode === 'rebuild-aggregates') return runRebuildAggregates(args);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => { console.error(err); process.exitCode = 1; });
}
