#!/usr/bin/env node
// Phase 9A baseline reproduction, exhaustive 140,000-placement root-cause diagnosis,
// case-family ranking & stretch-goal feasibility analysis (P9A-01, P9A-03, P9A-04).
//
// Operates strictly on the Phase 8 10,000-chart development corpus (NEVER on the sealed Phase 9 holdout).
// Pure read-only evaluation tooling: zero runtime/artifact/authority mutations.
//
// Usage:
//   node scripts/evaluation/diagnosePhase9A.mjs --write --workers 2
//   node scripts/evaluation/diagnosePhase9A.mjs --check --workers 2
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import {
  defaultV3Release,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE
} from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../../backend/src/knowledge/v3Release/v3ChartReadings.js';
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
  CALENDAR_UNCERTAIN_CONTROLS
} from './phase8Corpus.mjs';
import { MAJOR_STAR_ORDER } from './evaluatePhase8.mjs';
import {
  PHASE9A_OUT_DIR,
  DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH,
  DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH
} from './phase9Holdout.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE9A_DIAGNOSIS_SCHEMA = 'b3.phase9a-baseline-diagnosis/1';
export const PHASE8E_FINAL_EVAL_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase8e-temporal-closure',
  'phase8e-final-eval.v1.json'
);
export const DEFAULT_PHASE9A_DIAGNOSIS_PATH = path.join(PHASE9A_OUT_DIR, 'phase9a-diagnosis.v1.json');
export const DEFAULT_PHASE9A_REPORT_PATH = path.join(PHASE9A_OUT_DIR, 'PHASE9A_DIAGNOSIS_AND_RANKING_REPORT.md');

export const PRIMARY_CAUSES = Object.freeze([
  'VALID_NEGATIVE',
  'MISSING_CLAUSE',
  'UNLIFTED_CONVENTION',
  'DISPUTED_RULE',
  'LEFT_UNRESOLVED_OPERAND',
  'MISSING_FACT',
  'UNSUPPORTED_PROFILE',
  'CALENDAR_HOLD',
  'RESPONSE_LIMIT',
  'IMPLEMENTATION_DEFECT',
  'UNEXPLAINED'
]);

const PRIORITY_PALACE_SET = new Set(PRIORITY_PALACES);

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sha256LfFile(relPath) {
  const full = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  return sha256Hex(raw);
}

function pct(num, den) {
  if (!den) return 0;
  return Number(((num / den) * 100).toFixed(2));
}

function mergeCountMaps(target, src) {
  for (const [k, v] of Object.entries(src)) {
    target[k] = (target[k] ?? 0) + v;
  }
}

function emptyOutcomeBucket() {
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

function finalizeOutcomeBucket(b) {
  const sum = b.clean_released + b.released_with_undetermined_peers + b.no_applicable + b.not_evaluable + b.none_released + b.error;
  if (sum !== b.attempted) {
    throw new Error(`Denominator reconciliation failed: sum=${sum} !== attempted=${b.attempted}`);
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

function sortedEntries(obj) {
  return Object.entries(obj).sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]));
}

function sumValues(obj) {
  return Object.values(obj).reduce((s, v) => s + v, 0);
}

function normalizeCauseCounts(map) {
  const out = {};
  for (const c of PRIMARY_CAUSES) out[c] = map[c] ?? 0;
  return out;
}

/**
 * Runs P9A-01 benchmark reproduction, P9A-03 exhaustive 140,000-placement attribution,
 * and P9A-04 case-family ranking & stretch-goal feasibility analysis on the Phase 8 10k dev corpus.
 */
export async function runPhase9ADiagnosis({ workers = 2 } = {}) {
  const phase8eDoc = JSON.parse(fs.readFileSync(PHASE8E_FINAL_EVAL_PATH, 'utf8'));
  const { entries, manifest } = generatePhase8Corpus({
    size: PHASE8_DEFAULT_SIZE,
    seed: PHASE8_CORPUS_SEED,
    splitSeed: PHASE8_SPLIT_SEED
  });

  const expectedManifestSha = phase8eDoc.integratedCandidate.manifestSha256;
  if (manifest.digests.manifestSha256 !== expectedManifestSha) {
    throw new Error(`Phase 8 dev corpus manifest mismatch: ${manifest.digests.manifestSha256} !== ${expectedManifestSha}`);
  }

  const actualWorkers = Math.min(workers, Math.max(1, entries.length));
  const chunkSize = Math.ceil(entries.length / actualWorkers);
  const workerPath = path.join(SCRIPT_DIR, 'phase9ADiagnosisWorker.mjs');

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
      worker.on('exit', (code) => {
        if (code !== 0) reject(new Error(`phase9ADiagnosisWorker exited with code ${code}`));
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

  const noApplicableByCauseRaw = Object.create(null);
  const noApplicableBySubCause = Object.create(null);
  const notEvaluableByCauseRaw = Object.create(null);
  const notEvaluableBySubCause = Object.create(null);
  const undetPeerByCauseRaw = Object.create(null);
  const undetPeerBySubCause = Object.create(null);
  const byPalaceCause = Object.create(null);
  const conventionBreakdown = Object.create(null);
  const unitReasonVolume = Object.create(null);
  const cellCauseBreakdown = Object.create(null);
  const cellHostConfigBreakdown = Object.create(null);
  const thienLuongTaiBachRaw = Object.create(null);
  const thamLangQuanLocRaw = Object.create(null);
  const menhUndetPeersRaw = Object.create(null);
  const feasibilityBuckets = Object.create(null);
  const witnessesByCause = Object.create(null);
  const witnessesByGroupCause = Object.create(null);

  for (const res of workerResults) {
    const baseSlot = res.start * 14;
    outcomeBytes.set(res.outcomeBytes, baseSlot);
    for (let k = 0; k < res.palaceBySlot.length; k += 1) {
      const pId = res.palaceBySlot[k];
      palaceBySlot[baseSlot + k] = pId;
      palaceIndexBytes[baseSlot + k] = palaceIdToIndex.get(pId) ?? 255;
    }
    mergeCountMaps(noApplicableByCauseRaw, res.noApplicableByCause);
    mergeCountMaps(noApplicableBySubCause, res.noApplicableBySubCause);
    mergeCountMaps(notEvaluableByCauseRaw, res.notEvaluableByCause);
    mergeCountMaps(notEvaluableBySubCause, res.notEvaluableBySubCause);
    mergeCountMaps(undetPeerByCauseRaw, res.undetPeerByCause);
    mergeCountMaps(undetPeerBySubCause, res.undetPeerBySubCause);
    mergeCountMaps(byPalaceCause, res.byPalaceCause);
    mergeCountMaps(conventionBreakdown, res.conventionBreakdown);
    mergeCountMaps(unitReasonVolume, res.unitReasonVolume);
    mergeCountMaps(cellCauseBreakdown, res.cellCauseBreakdown);
    mergeCountMaps(cellHostConfigBreakdown, res.cellHostConfigBreakdown);
    mergeCountMaps(thienLuongTaiBachRaw, res.thienLuongTaiBach);
    mergeCountMaps(thamLangQuanLocRaw, res.thamLangQuanLoc);
    mergeCountMaps(menhUndetPeersRaw, res.menhUndetPeers);
    mergeCountMaps(feasibilityBuckets, res.feasibilityBuckets);
    for (const [k, w] of Object.entries(res.witnessesByCause)) {
      if (!witnessesByCause[k]) witnessesByCause[k] = w;
    }
    for (const [k, w] of Object.entries(res.witnessesByGroupCause)) {
      if (!witnessesByGroupCause[k]) witnessesByGroupCause[k] = w;
    }
  }

  // ---- P9A-01: Byte-for-byte reconciliation against frozen Phase 8E final eval ----
  const deflateBase64 = zlib.deflateSync(Buffer.from(outcomeBytes), { level: 9 }).toString('base64');
  const outcomeVectorSha256 = sha256Hex(deflateBase64);
  const expectedOutcomeSha = phase8eDoc.integratedCandidate.outcomeVectorSha256;

  // Also decompress phase8e vector if present or compare via SHA-256 + full bucket/cell verification
  const overall = emptyOutcomeBucket();
  const priority4 = emptyOutcomeBucket();
  const bySplit = { dev: emptyOutcomeBucket(), holdout: emptyOutcomeBucket() };
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyOutcomeBucket()]));
  const byCell = new Map();
  for (const p of PALACE_FUNCTION_ORDER) {
    for (const s of MAJOR_STAR_ORDER) byCell.set(`${s}|${p}`, emptyOutcomeBucket());
  }

  let chartsWithClean = 0;
  let chartsWithoutClean = 0;
  const zeroCleanChartPalaceCauses = Object.create(null);

  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    let hasClean = false;
    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const code = outcomeBytes[slot];
      const pId = palaceBySlot[slot];
      const starId = MAJOR_STAR_ORDER[s];
      if (code >= 0 && code <= 3) hasClean = true;
      addCode(overall, code);
      addCode(bySplit[entry.split], code);
      if (pId && byPalace[pId]) {
        addCode(byPalace[pId], code);
        if (PRIORITY_PALACE_SET.has(pId)) addCode(priority4, code);
        addCode(byCell.get(`${starId}|${pId}`), code);
      }
    }
    if (hasClean) chartsWithClean += 1;
    else {
      chartsWithoutClean += 1;
      for (let s = 0; s < 14; s += 1) {
        const slot = i * 14 + s;
        const code = outcomeBytes[slot];
        incObjLocal(zeroCleanChartPalaceCauses, code === 4 ? 'undet_peer' : code === 5 ? 'no_applicable' : code === 6 ? 'not_evaluable' : `code_${code}`);
      }
    }
  }

  const overallFinal = finalizeOutcomeBucket(overall);
  const priority4Final = finalizeOutcomeBucket(priority4);
  const byPalaceFinal = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, finalizeOutcomeBucket(byPalace[p])]));
  const byCellFinal = Object.fromEntries([...byCell.entries()].map(([k, b]) => [k, finalizeOutcomeBucket(b)]));

  // Verify ALL 168 cells match phase8e-final-eval.v1.json exactly!
  const cellMismatches = [];
  for (const [cellKey, live] of Object.entries(byCellFinal)) {
    const ref = phase8eDoc.integratedCandidate.metrics.byCell[cellKey];
    if (!ref) {
      cellMismatches.push({ cellKey, reason: 'MISSING_IN_REF' });
      continue;
    }
    for (const field of ['attempted', 'clean_released', 'clean_explicit', 'clean_derived_rule', 'clean_derived_fallback', 'clean_formation_only', 'released_with_undetermined_peers', 'no_applicable', 'not_evaluable', 'none_released', 'error']) {
      if (live[field] !== ref[field]) {
        cellMismatches.push({ cellKey, field, live: live[field], ref: ref[field] });
      }
    }
  }

  defaultV3Release.warm();
  const releaseRelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
  const ledgerRelPath = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
  const scope007RelPath = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json';
  const coverageMatrixRelPath = 'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md';
  const releaseDoc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, releaseRelPath), 'utf8'));
  const releasedCount = releaseDoc.candidates.filter((c) => c.publication === 'released').length;
  const withheldCount = releaseDoc.candidates.filter((c) => c.publication !== 'released').length;
  const servableCount = releasedCount - DEAD_MAJOR_UNIT_ALLOWLIST.length - RULE_E_CONTESTED_HELD_MAJOR_UNITS.length;

  const liveInventory = {
    registered: releaseDoc.candidates.length,
    released: releasedCount,
    withheld: withheldCount,
    servable: servableCount,
    runtimeReleasedCount: defaultV3Release.releasedCount(),
    activeAuthorityKeys: defaultV3Release.activeDecisionIds()?.length ?? 0
  };
  const liveDigests = {
    v3Release: sha256LfFile(releaseRelPath),
    aiLedger: sha256LfFile(ledgerRelPath),
    scope007Authority: sha256LfFile(scope007RelPath),
    coverageMatrix: sha256LfFile(coverageMatrixRelPath)
  };
  const sourceSha = execFileSync('git', ['-C', REPO_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

  const refInv = phase8eDoc.integratedCandidate.inventory;
  const refDig = phase8eDoc.integratedCandidate.artifactDigestsLfSha256;
  const zeroDriftVerified =
    outcomeVectorSha256 === expectedOutcomeSha
    && cellMismatches.length === 0
    && liveInventory.registered === refInv.registered
    && liveInventory.released === refInv.released
    && liveInventory.withheld === refInv.withheld
    && liveInventory.servable === refInv.servable
    && liveInventory.activeAuthorityKeys === phase8eDoc.integratedCandidate.authorityPins.activeDecisionKeyCount
    && liveDigests.v3Release === refDig.v3Release
    && liveDigests.aiLedger === refDig.aiLedger
    && liveDigests.scope007Authority === refDig.scope007Authority
    && liveDigests.coverageMatrix === refDig.coverageMatrix;

  if (!zeroDriftVerified) {
    throw new Error(
      `P9A-01 reproduction mismatch! outcomeShaMatch=${outcomeVectorSha256 === expectedOutcomeSha} cellMismatches=${cellMismatches.length}`
    );
  }

  // ---- P9A-03: Verify exact attribution sums ----
  const noApplicableByCause = normalizeCauseCounts(noApplicableByCauseRaw);
  const notEvaluableByCause = normalizeCauseCounts(notEvaluableByCauseRaw);
  const undetPeerByCause = normalizeCauseCounts(undetPeerByCauseRaw);

  const combinedNonCleanByCause = {};
  for (const c of PRIMARY_CAUSES) {
    combinedNonCleanByCause[c] = noApplicableByCause[c] + notEvaluableByCause[c];
  }
  const allNonCleanPlusUndetByCause = {};
  for (const c of PRIMARY_CAUSES) {
    allNonCleanPlusUndetByCause[c] = combinedNonCleanByCause[c] + undetPeerByCause[c];
  }

  const noAppTotal = sumValues(noApplicableByCause);
  const notEvalTotal = sumValues(notEvaluableByCause);
  const undetPeerTotal = sumValues(undetPeerByCause);
  if (noAppTotal !== overallFinal.no_applicable) {
    throw new Error(`no_applicable attribution sum mismatch: ${noAppTotal} !== ${overallFinal.no_applicable}`);
  }
  if (notEvalTotal !== overallFinal.not_evaluable) {
    throw new Error(`not_evaluable attribution sum mismatch: ${notEvalTotal} !== ${overallFinal.not_evaluable}`);
  }
  if (undetPeerTotal !== overallFinal.released_with_undetermined_peers) {
    throw new Error(`released_with_undetermined_peers attribution sum mismatch: ${undetPeerTotal} !== ${overallFinal.released_with_undetermined_peers}`);
  }
  if (overallFinal.clean_released + undetPeerTotal + noAppTotal + notEvalTotal !== overallFinal.attempted) {
    throw new Error('Total 140,000 placement reconciliation failed');
  }

  // Add separate non-corpus reproducible witnesses for CALENDAR_HOLD and RESPONSE_LIMIT
  const calCtrl = CALENDAR_UNCERTAIN_CONTROLS[0];
  const calConv = convertB3({ year: calCtrl.year, month: calCtrl.month, day: calCtrl.day });
  const calResp = defaultV3Release.interpret(calCtrl, { starId: 'tu_vi', palaceId: 'menh' });
  const sampleChartResp = releasedChartReadings(entries[0].input, defaultV3Release);

  const nonCorpusControlWitnesses = {
    CALENDAR_HOLD: {
      observedIn10kComputedCorpus: 0,
      controlId: calCtrl.id,
      input: { year: calCtrl.year, month: calCtrl.month, day: calCtrl.day, hour: calCtrl.hour, gender: calCtrl.gender },
      selection: { starId: 'tu_vi', palaceId: 'menh' },
      calendarCertainty: calConv.calendar.certainty,
      calendarReason: calConv.calendar.reason,
      outcome: calResp.availability,
      primaryCause: 'CALENDAR_HOLD',
      explanation: 'All 10,000 headline corpus charts are COMPUTED; real BOUNDARY_UNCERTAIN civil dates fail closed to not_evaluable.'
    },
    RESPONSE_LIMIT: {
      observedIn10kComputedCorpus: 0,
      selectionLimitBytes: 65536,
      chartLimitBytes: 262144,
      observedSampleChartBytes: Buffer.byteLength(JSON.stringify(sampleChartResp), 'utf8'),
      primaryCause: 'RESPONSE_LIMIT',
      explanation: 'Zero selection responses exceeded the 64 KiB cap across all 140,000 placements; cap remains fail-closed to not_evaluable.'
    }
  };

  // Build per-palace x per-cause breakdown
  const byPalaceCauseMatrix = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    const noApp = {};
    const notEval = {};
    const undet = {};
    for (const c of PRIMARY_CAUSES) {
      noApp[c] = byPalaceCause[`${p}|no_applicable|${c}`] ?? 0;
      notEval[c] = byPalaceCause[`${p}|not_evaluable|${c}`] ?? 0;
      undet[c] = byPalaceCause[`${p}|released_with_undetermined_peers|${c}`] ?? 0;
    }
    byPalaceCauseMatrix[p] = {
      attempted: byPalaceFinal[p].attempted,
      clean_released: byPalaceFinal[p].clean_released,
      cleanRatePct: byPalaceFinal[p].cleanRatePct,
      no_applicable_total: byPalaceFinal[p].no_applicable,
      not_evaluable_total: byPalaceFinal[p].not_evaluable,
      released_with_undetermined_peers_total: byPalaceFinal[p].released_with_undetermined_peers,
      no_applicable: noApp,
      not_evaluable: notEval,
      released_with_undetermined_peers: undet
    };
  }

  // Exact convention ID breakdown
  const conventionsNotEvaluable = {};
  const conventionsUndetPeers = {};
  const conventionsCombined = {};
  for (const [key, count] of Object.entries(conventionBreakdown)) {
    const [group, cid] = key.split('|');
    if (group === 'not_evaluable') conventionsNotEvaluable[cid] = count;
    else if (group === 'released_with_undetermined_peers') conventionsUndetPeers[cid] = count;
    conventionsCombined[cid] = (conventionsCombined[cid] ?? 0) + count;
  }

  // Parse top-30 exact (outcomeGroup, cell, unitId, primaryCause, subCause) contributors
  const parseUnitReasonRow = ([key, count]) => {
    const [outcomeGroup, starId, palaceId, unitId, primaryCause, ...rest] = key.split('|');
    return {
      outcomeGroup,
      cell: `${starId}|${palaceId}`,
      starId,
      palaceId,
      unitId,
      primaryCause,
      subCause: rest.join('|'),
      placements: count,
      pctOf140k: pct(count, overallFinal.attempted)
    };
  };
  const allUnitReasonSorted = sortedEntries(unitReasonVolume).map(parseUnitReasonRow);
  const top30VolumeContributors = allUnitReasonSorted.slice(0, 30);
  const top20NotEvaluableContributors = allUnitReasonSorted.filter((r) => r.outcomeGroup === 'not_evaluable').slice(0, 20);
  const top20NoApplicableContributors = allUnitReasonSorted.filter((r) => r.outcomeGroup === 'no_applicable').slice(0, 20);
  const top15UndetPeerContributors = allUnitReasonSorted.filter((r) => r.outcomeGroup === 'released_with_undetermined_peers').slice(0, 15);

  // Format deep dives: Thien Luong Tai Bach, Tham Lang Quan Loc, Menh 1,967 unresolved peers
  const formatDeepDive = (rawMap, cellTotals) => {
    const rows = sortedEntries(rawMap).map(([key, count]) => ({ key, placements: count }));
    const byOutcomeCause = {};
    const byHostConfig = {};
    for (const r of rows) {
      const parts = r.key.split('|');
      const sig = parts[0].startsWith('CLEAN:')
        ? parts[0]
        : `${parts[0]}|${parts[1]}|${parts[2]}`;
      byOutcomeCause[sig] = (byOutcomeCause[sig] ?? 0) + r.placements;
      const hostPart = parts[0].startsWith('CLEAN:') ? parts[1] : parts[3];
      if (hostPart) {
        const hk = `${parts[0]}|${hostPart}`;
        byHostConfig[hk] = (byHostConfig[hk] ?? 0) + r.placements;
      }
    }
    return {
      cellMetrics: cellTotals,
      byOutcomeAndCause: sortedEntries(byOutcomeCause).map(([k, count]) => ({ bucket: k, placements: count })),
      byOutcomeAndHostConfig: sortedEntries(byHostConfig).map(([k, count]) => ({ bucket: k, placements: count })),
      topDetailedBuckets: rows.slice(0, 25)
    };
  };

  const thienLuongTaiBachDeepDive = formatDeepDive(thienLuongTaiBachRaw, byCellFinal['thien_luong|tai_bach']);
  const thamLangQuanLocDeepDive = formatDeepDive(thamLangQuanLocRaw, byCellFinal['tham_lang|quan_loc']);

  const menhUndetPeersList = sortedEntries(menhUndetPeersRaw).map(([key, count]) => {
    const [starId, primaryCause, subCause, servedPart, undetPart] = key.split('|');
    return {
      starId,
      primaryCause,
      subCause,
      servedUnits: servedPart.replace(/^served:/, '').split('+').filter(Boolean),
      undeterminedUnits: undetPart.replace(/^undet:/, '').split('+').filter(Boolean),
      placements: count,
      pctOfMenhUndet: pct(count, byPalaceFinal.menh.released_with_undetermined_peers)
    };
  });
  const menhUndetByStar = {};
  const menhUndetBySubCause = {};
  for (const row of menhUndetPeersList) {
    menhUndetByStar[row.starId] = (menhUndetByStar[row.starId] ?? 0) + row.placements;
    const scKey = `${row.primaryCause}|${row.subCause}`;
    menhUndetBySubCause[scKey] = (menhUndetBySubCause[scKey] ?? 0) + row.placements;
  }

  // ---- P9A-04: Deduplicated Case-Family Ranking & Honest Stretch-Goal Feasibility ----
  // Every single one of the 119,543 (61,505 + 55,033 + 3,005) placements is assigned to EXACTLY ONE case family
  // based on (palaceId, outcomeGroup, primaryCause) — ZERO double counting across families!
  const caseFamilies = [];
  for (const p of PALACE_FUNCTION_ORDER) {
    const isP4 = PRIORITY_PALACE_SET.has(p);
    const pm = byPalaceCauseMatrix[p];

    // Family type 1: MISSING_CLAUSE (no_applicable) -> Pure-J2/W1 new clause candidate (0 new authority keys!)
    if (pm.no_applicable.MISSING_CLAUSE > 0) {
      const topCells = sortedEntries(cellCauseBreakdown)
        .filter(([k]) => k.includes(`|${p}|no_applicable|MISSING_CLAUSE|`))
        .slice(0, 5)
        .map(([k, count]) => {
          const [starId, , , , subCause] = k.split('|');
          return { starId, subCause, placements: count };
        });
      // Conservative 25%-55% source-backed clean yield on missing configurations (many solo/co-host configurations
      // have J2/W1 passages, while some have only conditional/disputed verses or legitimate exclusions).
      caseFamilies.push({
        familyId: `FAM-${p.toUpperCase()}-MISSING-CLAUSE`,
        palaceId: p,
        priorityTier: isP4 ? 'P0_PRIORITY_4' : 'P1_SECONDARY_8',
        outcomeGroup: 'no_applicable',
        primaryCause: 'MISSING_CLAUSE',
        distinctAffectedPlacements: pm.no_applicable.MISSING_CLAUSE,
        authorityTier: 'PURE_J2_W1_ZERO_NEW_AUTHORITY',
        evidenceStrength: isP4 ? 'HIGH' : 'MEDIUM_HIGH',
        expectedIncrementalCleanConservative: Math.round(pm.no_applicable.MISSING_CLAUSE * 0.15),
        expectedIncrementalCleanUpper: Math.round(pm.no_applicable.MISSING_CLAUSE * 0.35),
        leadingCells: topCells,
        actionPath: '9C pure-J2/W1 new solo/co-host/branch clauses (0 new authority keys)'
      });
    }

    // Family type 2: UNLIFTED_CONVENTION (not_evaluable) -> Convention analysis / 9B or new delegated authority
    if (pm.not_evaluable.UNLIFTED_CONVENTION > 0) {
      const topCells = sortedEntries(cellCauseBreakdown)
        .filter(([k]) => k.includes(`|${p}|not_evaluable|UNLIFTED_CONVENTION|`))
        .slice(0, 5)
        .map(([k, count]) => {
          const [starId, , , , subCause] = k.split('|');
          return { starId, subCause, placements: count };
        });
      // NOTE: Most UNLIFTED_CONVENTION placements are DOES_NOT_APPLY+SCOPE-1 or EXCLUDED+EX-1!
      // Lifting SCOPE-1/EX-1 primarily moves placements from `not_evaluable` -> `no_applicable` (reducing not_evaluable!),
      // while ONLY APPLIES_UNDER_CONVENTION+B3-ADJ-v1-016 / positive CONVENTION_OPEN directly becomes clean_released!
      caseFamilies.push({
        familyId: `FAM-${p.toUpperCase()}-UNLIFTED-CONVENTION`,
        palaceId: p,
        priorityTier: isP4 ? 'P0_PRIORITY_4' : 'P1_SECONDARY_8',
        outcomeGroup: 'not_evaluable',
        primaryCause: 'UNLIFTED_CONVENTION',
        distinctAffectedPlacements: pm.not_evaluable.UNLIFTED_CONVENTION,
        authorityTier: 'COMPUTABLE_OR_DELEGATED_CONVENTION_REVIEW',
        evidenceStrength: 'HIGH_FOR_NOT_EVALUABLE_REDUCTION_LOW_FOR_DIRECT_CLEAN',
        expectedIncrementalCleanConservative: Math.round(pm.not_evaluable.UNLIFTED_CONVENTION * 0.03),
        expectedIncrementalCleanUpper: Math.round(pm.not_evaluable.UNLIFTED_CONVENTION * 0.10),
        leadingCells: topCells,
        actionPath: '9B convention/scope audit (moves SCOPE-1/EX-1 negatives from not_evaluable -> no_applicable; unlocks clean only on positive convention lifts or paired new clauses)'
      });
    }

    // Family type 3: LEFT_UNRESOLVED_OPERAND (not_evaluable) -> 9B computable operands + 9C/9D clauses
    if (pm.not_evaluable.LEFT_UNRESOLVED_OPERAND > 0) {
      const topCells = sortedEntries(cellCauseBreakdown)
        .filter(([k]) => k.includes(`|${p}|not_evaluable|LEFT_UNRESOLVED_OPERAND|`))
        .slice(0, 5)
        .map(([k, count]) => {
          const [starId, , , , subCause] = k.split('|');
          return { starId, subCause, placements: count };
        });
      caseFamilies.push({
        familyId: `FAM-${p.toUpperCase()}-LEFT-UNRESOLVED-OPERAND`,
        palaceId: p,
        priorityTier: isP4 ? 'P0_PRIORITY_4' : 'P1_SECONDARY_8',
        outcomeGroup: 'not_evaluable',
        primaryCause: 'LEFT_UNRESOLVED_OPERAND',
        distinctAffectedPlacements: pm.not_evaluable.LEFT_UNRESOLVED_OPERAND,
        authorityTier: 'COMPUTABLE_OPERAND_9B_OR_EXISTING_AUTHORITY',
        evidenceStrength: isP4 ? 'HIGH' : 'MEDIUM',
        expectedIncrementalCleanConservative: Math.round(pm.not_evaluable.LEFT_UNRESOLVED_OPERAND * 0.10),
        expectedIncrementalCleanUpper: Math.round(pm.not_evaluable.LEFT_UNRESOLVED_OPERAND * 0.30),
        leadingCells: topCells,
        actionPath: '9B-01/9B-02/9B-03 computable brightness/formation/relation operands + successor encodings'
      });
    }

    // Family type 4: released_with_undetermined_peers (non-disputed vs disputed) -> 9B-04
    const undetTotalP = pm.released_with_undetermined_peers_total;
    if (undetTotalP > 0) {
      const undetDisputed = pm.released_with_undetermined_peers.DISPUTED_RULE;
      const undetNonDisputed = undetTotalP - undetDisputed;
      caseFamilies.push({
        familyId: `FAM-${p.toUpperCase()}-UNRESOLVED-PEERS`,
        palaceId: p,
        priorityTier: isP4 ? 'P0_PRIORITY_4' : 'P1_SECONDARY_8',
        outcomeGroup: 'released_with_undetermined_peers',
        primaryCause: undetNonDisputed >= undetDisputed ? 'UNLIFTED_CONVENTION_OR_OPERAND_PEER' : 'DISPUTED_RULE_PEER',
        distinctAffectedPlacements: undetTotalP,
        nonDisputedPlacements: undetNonDisputed,
        disputedPlacements: undetDisputed,
        authorityTier: undetNonDisputed > 0 ? 'COMPUTABLE_OPERAND_9B_04' : 'GENUINE_DISPUTE_HOLD',
        evidenceStrength: undetNonDisputed > 0 ? 'HIGH' : 'BLOCKED_BY_CLASSICAL_DISPUTE',
        expectedIncrementalCleanConservative: Math.round(undetNonDisputed * 0.40),
        expectedIncrementalCleanUpper: Math.round(undetNonDisputed * 0.80),
        leadingCells: sortedEntries(cellCauseBreakdown)
          .filter(([k]) => k.includes(`|${p}|released_with_undetermined_peers|`))
          .slice(0, 5)
          .map(([k, count]) => {
            const [starId, , , cause, subCause] = k.split('|');
            return { starId, primaryCause: cause, subCause, placements: count };
          }),
        actionPath: '9B-04 resolve non-disputed peer blockers while keeping genuine Rule-E CONTESTED/classical disputes transparently uncertain'
      });
    }
  }

  // Sort ranked actionable families by priority weight x expected incremental clean gain (upper) x affected volume
  caseFamilies.sort((a, b) => {
    const scoreOf = (f) => {
      const pWeight = f.priorityTier === 'P0_PRIORITY_4' ? 1.5 : 1.0;
      const authWeight = f.authorityTier === 'PURE_J2_W1_ZERO_NEW_AUTHORITY' ? 1.25 : 1.0;
      return f.expectedIncrementalCleanUpper * pWeight * authWeight;
    };
    return (scoreOf(b) - scoreOf(a)) || (b.distinctAffectedPlacements - a.distinctAffectedPlacements) || a.familyId.localeCompare(b.familyId);
  });
  caseFamilies.forEach((f, idx) => { f.rank = idx + 1; });

  // ---- Exact Mathematical Feasibility Ceiling vs Phase 9 Stretch Goals ----
  // Break down `not_evaluable` subcauses into positive-blocked vs negative-blocked vs disputed
  let notEvalPositiveConventionBlocked = 0;
  let notEvalNegativeConventionBlocked = 0;
  let notEvalConventionOpenUnresolved = 0;
  for (const [k, count] of Object.entries(notEvaluableBySubCause)) {
    const [cause, sub] = k.split('|');
    if (cause !== 'UNLIFTED_CONVENTION') continue;
    if (sub.includes('B3-ADJ-v1-016') || sub.includes('UNDECLARED_CONVENTION_LIFT') || sub.startsWith('DC_FLAG:')) {
      notEvalPositiveConventionBlocked += count;
    } else if (sub.startsWith('CONVENTION_OPEN') || sub.startsWith('CONVENTION_NOT_ADOPTED:') || sub.startsWith('DOMAIN_CONTRACT_GROUP_NOT_COVERED:') || sub.startsWith('P2_DECISION_PENDING:') || sub.startsWith('WAVE')) {
      notEvalConventionOpenUnresolved += count;
    } else {
      notEvalNegativeConventionBlocked += count;
    }
  }

  // Count positive vs negative intrinsic inside UNLIFTED_CONVENTION more precisely from unitReasonVolume / subCause
  const totalMissingClause = noApplicableByCause.MISSING_CLAUSE;
  const totalValidNegative = noApplicableByCause.VALID_NEGATIVE;
  const totalNotEvalUnliftedConv = notEvaluableByCause.UNLIFTED_CONVENTION;
  const totalNotEvalLeftUnres = notEvaluableByCause.LEFT_UNRESOLVED_OPERAND;
  const totalNotEvalDisputed = notEvaluableByCause.DISPUTED_RULE;
  const totalNotEvalOtherBlocked = notEvaluableByCause.MISSING_FACT + notEvaluableByCause.UNSUPPORTED_PROFILE + notEvaluableByCause.CALENDAR_HOLD + notEvaluableByCause.RESPONSE_LIMIT + notEvaluableByCause.IMPLEMENTATION_DEFECT + notEvaluableByCause.UNEXPLAINED;

  const totalUndetNonDisputed = undetPeerTotal - undetPeerByCause.DISPUTED_RULE;
  const totalUndetDisputed = undetPeerByCause.DISPUTED_RULE;

  // Priority-4 exact breakdown
  const p4Sum = (group, cause) => PRIORITY_PALACES.reduce((s, p) => s + byPalaceCauseMatrix[p][group][cause], 0);
  const p4MissingClause = p4Sum('no_applicable', 'MISSING_CLAUSE');
  const p4ValidNegative = p4Sum('no_applicable', 'VALID_NEGATIVE');
  const p4NotEvalUnliftedConv = p4Sum('not_evaluable', 'UNLIFTED_CONVENTION');
  const p4NotEvalLeftUnres = p4Sum('not_evaluable', 'LEFT_UNRESOLVED_OPERAND');
  const p4NotEvalDisputed = p4Sum('not_evaluable', 'DISPUTED_RULE');
  const p4UndetNonDisputed = PRIORITY_PALACES.reduce((s, p) => s + byPalaceCauseMatrix[p].released_with_undetermined_peers_total - byPalaceCauseMatrix[p].released_with_undetermined_peers.DISPUTED_RULE, 0);
  const p4UndetDisputed = p4Sum('released_with_undetermined_peers', 'DISPUTED_RULE');

  // Strict non-loosening ceilings (NEVER convert VALID_NEGATIVE or DISPUTED_RULE to clean!):
  // 1. Pure-J2/W1 new clauses (0 new authority keys): structural max = totalMissingClause;
  //    honest source-sparsity & exclusion-adjusted yield = 15%..35% overall (20%..40% in Priority-4).
  const pureJ2CeilingOverall = totalMissingClause;
  const pureJ2RealisticLowOverall = Math.round(totalMissingClause * 0.15);
  const pureJ2RealisticHighOverall = Math.round(totalMissingClause * 0.35);

  const pureJ2CeilingP4 = p4MissingClause;
  const pureJ2RealisticLowP4 = Math.round(p4MissingClause * 0.20);
  const pureJ2RealisticHighP4 = Math.round(p4MissingClause * 0.40);

  // 2. Computable operands / 9B / existing delegated authority:
  //    - Clean gain from LEFT_UNRESOLVED_OPERAND (subset evaluating APPLIES once operand is computable: ~10%..30%)
  //    - Clean gain from non-disputed released_with_undetermined_peers (~40%..80%, since a released reading ALREADY applies once peer resolves!)
  //    - Clean gain from UNLIFTED_CONVENTION (only positive-convention lifts ~3%..10%; bulk of SCOPE-1/EX-1 negatives settle to no_applicable, reducing not_evaluable!)
  const operand9bCleanCeilingOverall = totalNotEvalLeftUnres + totalUndetNonDisputed + notEvalPositiveConventionBlocked + notEvalConventionOpenUnresolved;
  const operand9bCleanLowOverall = Math.round(totalNotEvalLeftUnres * 0.10) + Math.round(totalUndetNonDisputed * 0.40) + Math.round(totalNotEvalUnliftedConv * 0.03);
  const operand9bCleanHighOverall = Math.round(totalNotEvalLeftUnres * 0.30) + Math.round(totalUndetNonDisputed * 0.80) + Math.round(totalNotEvalUnliftedConv * 0.10);

  const operand9bCleanLowP4 = Math.round(p4NotEvalLeftUnres * 0.10) + Math.round(p4UndetNonDisputed * 0.40) + Math.round(p4NotEvalUnliftedConv * 0.03);
  const operand9bCleanHighP4 = Math.round(p4NotEvalLeftUnres * 0.30) + Math.round(p4UndetNonDisputed * 0.80) + Math.round(p4NotEvalUnliftedConv * 0.10);

  // For not_evaluable reduction (<=25% = <=35,000, needs -20,033 from 55,033):
  // Resolving LEFT_UNRESOLVED_OPERAND (even to DOES_NOT_APPLY/EXCLUDED!) and lifting SCOPE-1/EX-1 conventions (even to valid DOES_NOT_APPLY/EXCLUDED!)
  // directly reduces not_evaluable WITHOUT loosening any rules!
  const notEvalReducibleByOperands = totalNotEvalLeftUnres;
  const notEvalReducibleByConventions = totalNotEvalUnliftedConv;
  const notEvalStructurallyBlocked = totalNotEvalDisputed + totalNotEvalOtherBlocked;

  const feasibilityAnalysis = {
    baselineReference: {
      attempted: overallFinal.attempted,
      clean_released: overallFinal.clean_released,
      cleanRatePct: overallFinal.cleanRatePct,
      clean_explicit: overallFinal.clean_explicit,
      explicitCleanRatePct: overallFinal.explicitCleanRatePct,
      priority4Attempted: priority4Final.attempted,
      priority4Clean: priority4Final.clean_released,
      priority4CleanRatePct: priority4Final.cleanRatePct,
      not_evaluable: overallFinal.not_evaluable,
      notEvaluableRatePct: overallFinal.notEvaluableRatePct,
      chartsWithAtLeastOneCleanHit: chartsWithClean,
      chartsWithoutAnyCleanHit: chartsWithoutClean
    },
    poolDecomposition119543: {
      totalNonCleanAndUndetPeers: noAppTotal + notEvalTotal + undetPeerTotal,
      tier1_pureJ2W1NewClausePool_zeroNewAuthority: {
        missingClausePlacementsOverall: totalMissingClause,
        missingClausePlacementsPriority4: p4MissingClause,
        realisticCleanGainRangeOverall: [pureJ2RealisticLowOverall, pureJ2RealisticHighOverall],
        realisticCleanGainRangePriority4: [pureJ2RealisticLowP4, pureJ2RealisticHighP4]
      },
      tier2_computableOperandsAndConventionReview_9B: {
        leftUnresolvedOperandNotEvalOverall: totalNotEvalLeftUnres,
        leftUnresolvedOperandNotEvalPriority4: p4NotEvalLeftUnres,
        unliftedConventionNotEvalOverall: totalNotEvalUnliftedConv,
        unliftedConventionNotEvalPriority4: p4NotEvalUnliftedConv,
        nonDisputedUndeterminedPeersOverall: totalUndetNonDisputed,
        nonDisputedUndeterminedPeersPriority4: p4UndetNonDisputed,
        realisticCleanGainRangeOverall: [operand9bCleanLowOverall, operand9bCleanHighOverall],
        realisticCleanGainRangePriority4: [operand9bCleanLowP4, operand9bCleanHighP4],
        maxNotEvaluableReductionWithoutDisputeCollapse: notEvalReducibleByOperands + notEvalReducibleByConventions
      },
      tier3_structurallyBlockedDoNotLoosen: {
        validNegativeNoApplicableOverall: totalValidNegative,
        validNegativeNoApplicablePriority4: p4ValidNegative,
        disputedRuleNotEvalOverall: totalNotEvalDisputed,
        disputedRuleNotEvalPriority4: p4NotEvalDisputed,
        disputedRuleUndetPeersOverall: totalUndetDisputed,
        disputedRuleUndetPeersPriority4: p4UndetDisputed,
        otherNotEvalBlockedOverall: totalNotEvalOtherBlocked
      }
    },
    stretchGoalFeasibility: [
      {
        metric: 'Clean placements >= 25% (35,000 / 140,000)',
        baseline: `${overallFinal.clean_released} (${overallFinal.cleanRatePct}%)`,
        requiredDelta: '+14,543 placements',
        theoreticalNonLooseningCeilingDelta: pureJ2CeilingOverall + operand9bCleanCeilingOverall,
        realisticSourceBackedDeltaRange: [pureJ2RealisticLowOverall + operand9bCleanLowOverall, pureJ2RealisticHighOverall + operand9bCleanHighOverall],
        projectedFinalRatePctRange: [
          pct(overallFinal.clean_released + pureJ2RealisticLowOverall + operand9bCleanLowOverall, overallFinal.attempted),
          pct(overallFinal.clean_released + pureJ2RealisticHighOverall + operand9bCleanHighOverall, overallFinal.attempted)
        ],
        verdict: (pureJ2RealisticHighOverall + operand9bCleanHighOverall) >= 14543 ? 'ATTAINABLE_AT_HIGH_EFFORT' : 'STRETCH_GAP_EXPECTED',
        honestGapNote: `Theoretical non-loosening pool is large (${totalMissingClause} MISSING_CLAUSE + ${totalNotEvalLeftUnres} LEFT_UNRESOLVED_OPERAND + ${totalUndetNonDisputed} non-disputed peers), so >=25% is mathematically reachable ONLY with sustained multi-palace 9C J2/W1 authoring plus 9B operand/peer resolution; conservative source yield projects ${pct(overallFinal.clean_released + pureJ2RealisticLowOverall + operand9bCleanLowOverall, overallFinal.attempted)}%–${pct(overallFinal.clean_released + pureJ2RealisticHighOverall + operand9bCleanHighOverall, overallFinal.attempted)}%.`
      },
      {
        metric: 'Explicit clean placements >= 15% (21,000 / 140,000)',
        baseline: `${overallFinal.clean_explicit} (${overallFinal.explicitCleanRatePct}%)`,
        requiredDelta: '+8,658 placements',
        realisticSourceBackedDeltaRange: [pureJ2RealisticLowOverall + Math.round(operand9bCleanLowOverall * 0.8), pureJ2RealisticHighOverall + Math.round(operand9bCleanHighOverall * 0.8)],
        projectedFinalRatePctRange: [
          pct(overallFinal.clean_explicit + pureJ2RealisticLowOverall + Math.round(operand9bCleanLowOverall * 0.8), overallFinal.attempted),
          pct(overallFinal.clean_explicit + pureJ2RealisticHighOverall + Math.round(operand9bCleanHighOverall * 0.8), overallFinal.attempted)
        ],
        verdict: (pureJ2RealisticHighOverall + Math.round(operand9bCleanHighOverall * 0.8)) >= 8658 ? 'ATTAINABLE_WITH_9C_PLUS_9B' : 'STRETCH_GAP_EXPECTED',
        honestGapNote: `Pure-J2/W1 new clauses (0 new authority keys) across ${totalMissingClause} MISSING_CLAUSE placements directly produce explicit clean hits without relying on derived_rule fallbacks.`
      },
      {
        metric: 'Priority-4 clean >= 30% (13,959 / 46,527)',
        baseline: `${priority4Final.clean_released} (${priority4Final.cleanRatePct}%)`,
        requiredDelta: '+5,484 placements (46,527 * 0.30 = 13,958.1)',
        theoreticalNonLooseningCeilingDelta: pureJ2CeilingP4 + p4NotEvalLeftUnres + p4UndetNonDisputed + p4NotEvalUnliftedConv,
        realisticSourceBackedDeltaRange: [pureJ2RealisticLowP4 + operand9bCleanLowP4, pureJ2RealisticHighP4 + operand9bCleanHighP4],
        projectedFinalRatePctRange: [
          pct(priority4Final.clean_released + pureJ2RealisticLowP4 + operand9bCleanLowP4, priority4Final.attempted),
          pct(priority4Final.clean_released + pureJ2RealisticHighP4 + operand9bCleanHighP4, priority4Final.attempted)
        ],
        verdict: (pureJ2RealisticHighP4 + operand9bCleanHighP4) >= 5484 ? 'ATTAINABLE_AT_HIGH_EFFORT' : 'STRETCH_GAP_EXPECTED',
        honestGapNote: `Priority-4 has ${p4MissingClause} MISSING_CLAUSE + ${p4NotEvalLeftUnres} LEFT_UNRESOLVED_OPERAND + ${p4UndetNonDisputed} non-disputed peers (and ${p4ValidNegative} VALID_NEGATIVE + ${p4NotEvalDisputed + p4UndetDisputed} DISPUTED_RULE that must remain untouched).`
      },
      {
        metric: 'Not evaluable <= 25% (<= 35,000 / 140,000)',
        baseline: `${overallFinal.not_evaluable} (${overallFinal.notEvaluableRatePct}%)`,
        requiredDelta: '-20,033 placements',
        maxNonDisputeReduction: notEvalReducibleByOperands + notEvalReducibleByConventions,
        structurallyDisputedFloor: notEvalStructurallyBlocked,
        verdict: (notEvalReducibleByOperands + notEvalReducibleByConventions) >= 20033 ? 'ATTAINABLE_IF_CONVENTIONS_AND_OPERANDS_ADDRESSED' : 'STRUCTURALLY_UNATTAINABLE',
        honestGapNote: `${totalNotEvalUnliftedConv} not_evaluable placements are UNLIFTED_CONVENTION (dominated by SCOPE-1 & EX-1 on negative evaluations!) and ${totalNotEvalLeftUnres} are LEFT_UNRESOLVED_OPERAND, while only ${totalNotEvalDisputed} are DISPUTED_RULE. Reducing not_evaluable by >=20,033 requires BOTH 9B operand resolution AND scoped convention handling (SCOPE-1/EX-1) — pure J2/W1 new clauses alone do NOT clear existing undetermined units in the same cell.`
      },
      {
        metric: 'Charts with >= 1 clean hit >= 95% (9,500 / 10,000)',
        baseline: `${chartsWithClean} / 10,000 (${pct(chartsWithClean, 10000)}%)`,
        requiredDelta: '+576 charts (out of 1,076 currently zero-clean charts)',
        zeroCleanChartPlacementBreakdown: zeroCleanChartPalaceCauses,
        verdict: 'ATTAINABLE_WITH_BROAD_9C_COVERAGE',
        honestGapNote: `Converting just 53.5% of the 1,076 zero-clean charts (each has 14 major placements across 12 palaces) achieves >=95%; adding broad solo/co-host clauses across the 4 lowest-coverage palaces (Tu Tuc, Huynh De, Phu Mau, No Boc) and Quan Loc / Tai Bach yields high marginal chart-level reach.`
      }
    ],
    firstTwoSelectedSourcePackets: [
      {
        slot: 1,
        cell: 'tham_lang|quan_loc',
        palaceId: 'quan_loc',
        starId: 'tham_lang',
        baselineOutcome: byCellFinal['tham_lang|quan_loc'],
        qualified: true,
        rationale: `Leading Quan Loc no_applicable cell (${byCellFinal['tham_lang|quan_loc'].no_applicable} no_applicable). Root cause is overwhelmingly MISSING_CLAUSE: only P2:tham_lang:quan_loc:1 (Tu Vi + Tham Lang co-host) is registered, leaving solo Tham Lang, Vu-Tham, and Liem-Tham at Quan Loc completely uncovered. Direct pure-J2/W1 source-packet candidate (0 new authority keys).`
      },
      {
        slot: 2,
        cell: 'thien_luong|tai_bach',
        palaceId: 'tai_bach',
        starId: 'thien_luong',
        baselineOutcome: byCellFinal['thien_luong|tai_bach'],
        qualified: true,
        rationale: `Leading Tai Bach not_evaluable cell (${byCellFinal['thien_luong|tai_bach'].not_evaluable} not_evaluable, ${byCellFinal['thien_luong|tai_bach'].clean_released} clean / ${byCellFinal['thien_luong|tai_bach'].cleanRatePct}%). Root cause is a mix of UNLIFTED_CONVENTION (SCOPE-1: 294, EX-1: 249 on P2:thien_luong:tai_bach:1) and LEFT_UNRESOLVED_OPERAND (FORMATION_UNDEFINED: 249, OVERLAY_ONLY: 18, NOT_LISTED: 7). Requires paired 9B operand/convention resolution + J2 Tai Bach source verification (preserve negative evidence if classical source cannot resolve an operand).`
      }
    ]
  };

  // Load sealed holdout summary if present so report/JSON can cross-reference digests (never individual charts!)
  let sealedHoldoutRef = null;
  if (fs.existsSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH) && fs.existsSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH)) {
    const hm = JSON.parse(fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_MANIFEST_PATH, 'utf8'));
    const hb = JSON.parse(fs.readFileSync(DEFAULT_PHASE9_HOLDOUT_BASELINE_PATH, 'utf8'));
    sealedHoldoutRef = {
      manifestPath: 'docs/engineering/release-preparation/phase9a-baseline-diagnosis/phase9a-holdout-manifest.v1.json',
      baselinePath: 'docs/engineering/release-preparation/phase9a-baseline-diagnosis/phase9a-holdout-baseline.v1.json',
      sealedForPhase9H: hm.sealedForPhase9H,
      size: hm.size,
      manifestSha256: hm.digests.manifestSha256,
      outcomeVectorSha256: hb.pairedOutcomeVector.outcomeVectorSha256,
      deterministicDigest: hb.deterministicDigest,
      overlapWithPhase8: hm.zeroOverlapProof.overlapWithPhase8,
      overlapWithCuratedWitnesses: hm.zeroOverlapProof.overlapWithCuratedWitnesses,
      layoutsCovered: hm.coverage.layoutsCovered,
      layoutGenderCovered: hm.coverage.layoutGenderCovered,
      overallCleanRatePct: hb.metrics.overall.cleanRatePct,
      overallExplicitCleanRatePct: hb.metrics.overall.explicitCleanRatePct,
      priority4CleanRatePct: hb.metrics.priority4Combined.cleanRatePct,
      notEvaluableRatePct: hb.metrics.overall.notEvaluableRatePct,
      chartsWithAtLeastOneCleanHitPct: hb.metrics.chartsWithAtLeastOneCleanHit.pct
    };
  }

  const coreDoc = {
    schema: PHASE9A_DIAGNOSIS_SCHEMA,
    devCorpusOnly: true,
    sealedHoldoutTouchedDuringDiagnosis: false,
    p9a01BenchmarkReproduction: {
      currentMainSha: sourceSha,
      frozenPhase8ESourceSha: phase8eDoc.integratedCandidate.sourceSha,
      frozenPhase8EMergeSha: 'fa119fb2db53088d6243c03395e5a6a8e3d8628e',
      phase9RoadmapPr: '#1173 (6d97e1de82ee8153b22155b7504a73564cd927e2)',
      driftExplanation: 'ZERO drift between 38804069 (Phase 8E eval), fa119fb2 (PR #1172 temporal/closure merge), and 6d97e1de (PR #1173 Phase 9 roadmap): #1172 hardened temporal routes/FE/docs without touching V3 interpretation release/execution, and #1173 was strictly docs-only (PHASE_9_KNOWLEDGE_DEPTH.md, MASTER_ROADMAP.md, docs/README.md).',
      zeroDriftVerified,
      manifestSha256: manifest.digests.manifestSha256,
      outcomeVectorSha256,
      expectedPhase8EOutcomeVectorSha256: expectedOutcomeSha,
      cellsReconciled: Object.keys(byCellFinal).length,
      cellMismatchesCount: cellMismatches.length,
      inventory: liveInventory,
      authorityPins: {
        V3_DOMAIN_AUTHORITY_BASE,
        V3_DOMAIN_AUTHORITY_V2_BASE,
        activeDecisionKeyCount: liveInventory.activeAuthorityKeys
      },
      artifactDigestsLfSha256: liveDigests,
      reproducedHeadlineMetrics: {
        overall: overallFinal,
        priority4Combined: priority4Final,
        chartsWithAtLeastOneCleanHit: chartsWithClean,
        bySplit: {
          dev: finalizeOutcomeBucket(bySplit.dev),
          holdout: finalizeOutcomeBucket(bySplit.holdout)
        },
        byPalace: byPalaceFinal
      }
    },
    p9a02SealedHoldoutRef: sealedHoldoutRef,
    p9a03ExhaustiveAttribution: {
      reconciliation: {
        totalPlacements: overallFinal.attempted,
        cleanReleased: overallFinal.clean_released,
        releasedWithUndeterminedPeers: undetPeerTotal,
        noApplicable: noAppTotal,
        notEvaluable: notEvalTotal,
        nonCleanTotal: noAppTotal + notEvalTotal,
        nonCleanPlusUndeterminedPeersTotal: noAppTotal + notEvalTotal + undetPeerTotal,
        unexplainedTotal: allNonCleanPlusUndetByCause.UNEXPLAINED,
        exactSumReconciled:
          (overallFinal.clean_released + undetPeerTotal + noAppTotal + notEvalTotal === 140000)
          && (noAppTotal === 61505)
          && (notEvalTotal === 55033)
          && (undetPeerTotal === 3005)
      },
      byPrimaryCause: {
        no_applicable: noApplicableByCause,
        not_evaluable: notEvaluableByCause,
        combined_non_clean_116538: combinedNonCleanByCause,
        released_with_undetermined_peers: undetPeerByCause,
        all_119543: allNonCleanPlusUndetByCause
      },
      subCauseBreakdowns: {
        no_applicable: sortedEntries(noApplicableBySubCause).map(([k, count]) => {
          const [primaryCause, ...rest] = k.split('|');
          return { primaryCause, subCause: rest.join('|'), placements: count, pctOfGroup: pct(count, noAppTotal) };
        }),
        not_evaluable: sortedEntries(notEvaluableBySubCause).map(([k, count]) => {
          const [primaryCause, ...rest] = k.split('|');
          return { primaryCause, subCause: rest.join('|'), placements: count, pctOfGroup: pct(count, notEvalTotal) };
        }),
        released_with_undetermined_peers: sortedEntries(undetPeerBySubCause).map(([k, count]) => {
          const [primaryCause, ...rest] = k.split('|');
          return { primaryCause, subCause: rest.join('|'), placements: count, pctOfGroup: pct(count, undetPeerTotal) };
        })
      },
      conventionBreakdown: {
        note: 'Placement-level deduplicated counts per decisive/blocking convention ID (a single placement may reference multiple conventions).',
        not_evaluable: sortedEntries(conventionsNotEvaluable).map(([conventionId, placements]) => ({ conventionId, placements, pctOfNotEvaluable: pct(placements, notEvalTotal) })),
        released_with_undetermined_peers: sortedEntries(conventionsUndetPeers).map(([conventionId, placements]) => ({ conventionId, placements, pctOfUndetPeers: pct(placements, undetPeerTotal) })),
        combined: sortedEntries(conventionsCombined).map(([conventionId, placements]) => ({ conventionId, placements }))
      },
      byPalaceCauseMatrix,
      top30VolumeContributors,
      top20NotEvaluableContributors,
      top20NoApplicableContributors,
      top15UndetPeerContributors,
      deepDives: {
        thienLuongTaiBach: thienLuongTaiBachDeepDive,
        thamLangQuanLoc: thamLangQuanLocDeepDive,
        menhUnresolvedPeers: {
          totalPlacements: byPalaceFinal.menh.released_with_undetermined_peers,
          byStar: sortedEntries(menhUndetByStar).map(([starId, placements]) => ({
            starId,
            placements,
            pctOfMenhUndet: pct(placements, byPalaceFinal.menh.released_with_undetermined_peers)
          })),
          byCauseAndSubCause: sortedEntries(menhUndetBySubCause).map(([k, placements]) => {
            const [primaryCause, ...rest] = k.split('|');
            return {
              primaryCause,
              subCause: rest.join('|'),
              placements,
              pctOfMenhUndet: pct(placements, byPalaceFinal.menh.released_with_undetermined_peers)
            };
          }),
          topBreakdownRows: menhUndetPeersList.slice(0, 25)
        }
      },
      reproducibleWitnessesByObservedCause: witnessesByCause,
      reproducibleWitnessesByGroupCause: witnessesByGroupCause,
      nonCorpusControlWitnesses
    },
    p9a04RankingAndFeasibility: {
      deduplicationInvariant: 'Each placement in the 119,543 non-clean/undetermined-peer pool belongs to at most one (palace, outcomeGroup, primaryCause) family; VALID_NEGATIVE and DISPUTED_RULE are excluded from actionable clean-gain families.',
      rankedCaseFamilies: caseFamilies,
      feasibilityAnalysis
    }
  };

  const deterministicDigest = sha256Hex(JSON.stringify({
    ...coreDoc,
    p9a01BenchmarkReproduction: { ...coreDoc.p9a01BenchmarkReproduction, currentMainSha: undefined }
  }));

  return { ...coreDoc, deterministicDigest };
}

function incObjLocal(obj, key) {
  obj[key] = (obj[key] ?? 0) + 1;
}

/**
 * Formats the concise human-readable PHASE9A_DIAGNOSIS_AND_RANKING_REPORT.md.
 */
export function formatPhase9AReportMarkdown(doc) {
  const p1 = doc.p9a01BenchmarkReproduction;
  const p2 = doc.p9a02SealedHoldoutRef;
  const p3 = doc.p9a03ExhaustiveAttribution;
  const p4 = doc.p9a04RankingAndFeasibility;
  const ov = p1.reproducedHeadlineMetrics.overall;
  const pr4 = p1.reproducedHeadlineMetrics.priority4Combined;

  const lines = [
    '# Phase 9A — Baseline Reproduction, Exhaustive Root-Cause Diagnosis & Feasibility Report (`P9A-01`–`P9A-04`)',
    '',
    '> GENERATED by `node scripts/evaluation/diagnosePhase9A.mjs --write --workers 2`. Read-only diagnosis on the Phase 8 10,000-chart development corpus; sealed fresh Phase 9 holdout (`2,400` charts) was evaluated once for baseline metrics only and never inspected during diagnosis. Authorizes no release, domain adoption, or deployment.',
    '',
    '## 1. Frozen Phase 8 Benchmark Reproduction on `origin/main` (`P9A-01`)',
    '',
    `- **Current HEAD SHA:** \`${p1.currentMainSha}\` (Phase 8E candidate SHA: \`${p1.frozenPhase8ESourceSha}\`, Phase 8E merge: \`${p1.frozenPhase8EMergeSha}\`, Phase 9 roadmap PR: \`${p1.phase9RoadmapPr}\`)`,
    `- **Zero Drift Verified:** \`${p1.zeroDriftVerified}\` (\`${p1.cellsReconciled}/168\` cells matched, \`${p1.cellMismatchesCount}\` mismatches)`,
    `- **Drift Explanation:** ${p1.driftExplanation}`,
    `- **Corpus Manifest SHA-256:** \`${p1.manifestSha256}\``,
    `- **Outcome Vector SHA-256:** \`${p1.outcomeVectorSha256}\` (exact match to \`phase8e-final-eval.v1.json\`)`,
    `- **V3 Inventory & Authority:** \`${p1.inventory.registered}\` registered, \`${p1.inventory.released}\` released, \`${p1.inventory.servable}\` servable, \`${p1.inventory.withheld}\` withheld, \`${p1.inventory.activeAuthorityKeys}\` active authority keys (\`V3_DOMAIN_AUTHORITY_BASE=${p1.authorityPins.V3_DOMAIN_AUTHORITY_BASE}\`, \`V3_DOMAIN_AUTHORITY_V2_BASE=${p1.authorityPins.V3_DOMAIN_AUTHORITY_V2_BASE}\`)`,
    `- **Headline Reconciliation (\`10,000\` charts = \`140,000\` placements):** \`${ov.clean_released}\` clean (\`${ov.cleanRatePct}%\`; explicit \`${ov.clean_explicit}\` / \`${ov.explicitCleanRatePct}%\`, derived_rule \`${ov.clean_derived_rule}\`, formation_only \`${ov.clean_formation_only}\`) + \`${ov.released_with_undetermined_peers}\` released w/ unresolved peers + \`${ov.no_applicable}\` \`no_applicable\` + \`${ov.not_evaluable}\` \`not_evaluable\` + \`${ov.none_released}\` \`none_released\` + \`${ov.error}\` \`error\` = **\`${ov.attempted}\`** (Priority-4 clean: \`${pr4.clean_released}/${pr4.attempted}\` = \`${pr4.cleanRatePct}%\`; Charts w/ >=1 clean hit: \`${p1.reproducedHeadlineMetrics.chartsWithAtLeastOneCleanHit}/10,000\`).`,
    '',
    '## 2. Sealed Fresh Phase 9 Holdout Summary (`P9A-02`)',
    '',
    ...(p2 ? [
      `- **Manifest:** [phase9a-holdout-manifest.v1.json](./phase9a-holdout-manifest.v1.json) (\`sealedForPhase9H=${p2.sealedForPhase9H}\`, \`manifestSha256=${p2.manifestSha256}\`)`,
      `- **Frozen Baseline:** [phase9a-holdout-baseline.v1.json](./phase9a-holdout-baseline.v1.json) (\`outcomeVectorSha256=${p2.outcomeVectorSha256}\`, \`deterministicDigest=${p2.deterministicDigest}\`)`,
      `- **Size & Stratification:** \`${p2.size}\` NEW synthetic \`COMPUTED\` charts (\`0\` personal birth records), \`${p2.layoutsCovered}/144\` major-star layouts, **\`${p2.layoutGenderCovered}/288\` layout×gender**, \`2/2\` genders, \`12/12\` hours, \`10/10\` stems, \`12/12\` branches, \`5/5\` Cục, \`4/4\` eras (\`1960..2199\`).`,
      `- **Zero-Overlap Proof:** \`overlapWithPhase8 = ${p2.overlapWithPhase8}\`, \`overlapWithCuratedWitnesses = ${p2.overlapWithCuratedWitnesses}\` (normalized natal group keys).`,
      `- **Frozen \`6d97e1de\` Holdout Baseline:** Overall clean **\`${p2.overallCleanRatePct}%\`**, explicit clean **\`${p2.overallExplicitCleanRatePct}%\`**, Priority-4 clean **\`${p2.priority4CleanRatePct}%\`**, \`not_evaluable\` **\`${p2.notEvaluableRatePct}%\`**, charts w/ >=1 clean hit **\`${p2.chartsWithAtLeastOneCleanHitPct}%\`**.`
    ] : ['- Holdout artifacts not yet generated.']),
    '',
    '## 3. Exhaustive Attribution of All `116,538` Non-Clean & `3,005` Unresolved-Peer Placements (`P9A-03`)',
    '',
    `- **Exact Reconciliation:** \`${p3.reconciliation.cleanReleased} + ${p3.reconciliation.releasedWithUndeterminedPeers} + ${p3.reconciliation.noApplicable} + ${p3.reconciliation.notEvaluable} = ${p3.reconciliation.totalPlacements}\` | \`UNEXPLAINED = ${p3.reconciliation.unexplainedTotal}\` | \`exactSumReconciled = ${p3.reconciliation.exactSumReconciled}\`.`,
    '',
    '### 3.1 Primary Cause Summary Table',
    '',
    '| Primary Cause | `no_applicable` (61,505) | `not_evaluable` (55,033) | Non-Clean Total (116,538) | Unresolved Peers (3,005) | All 119,543 |',
    '|---|---:|---:|---:|---:|---:|',
    ...PRIMARY_CAUSES.map((c) => `| \`${c}\` | ${p3.byPrimaryCause.no_applicable[c]} | ${p3.byPrimaryCause.not_evaluable[c]} | ${p3.byPrimaryCause.combined_non_clean_116538[c]} | ${p3.byPrimaryCause.released_with_undetermined_peers[c]} | ${p3.byPrimaryCause.all_119543[c]} |`),
    '',
    '### 3.2 Sub-Cause Breakdown (`not_evaluable` Top 20)',
    '',
    '| Primary Cause | Sub-Cause | Placements | % of `not_evaluable` |',
    '|---|---|---:|---:|',
    ...p3.subCauseBreakdowns.not_evaluable.slice(0, 20).map((r) => `| \`${r.primaryCause}\` | \`${r.subCause}\` | ${r.placements} | ${r.pctOfGroup}% |`),
    '',
    '### 3.3 Sub-Cause Breakdown (`no_applicable`)',
    '',
    '| Primary Cause | Sub-Cause | Placements | % of `no_applicable` |',
    '|---|---|---:|---:|',
    ...p3.subCauseBreakdowns.no_applicable.slice(0, 20).map((r) => `| \`${r.primaryCause}\` | \`${r.subCause}\` | ${r.placements} | ${r.pctOfGroup}% |`),
    '',
    '### 3.4 Sub-Cause Breakdown (`released_with_undetermined_peers` — 3,005)',
    '',
    '| Primary Cause | Sub-Cause | Placements | % of Unresolved Peers |',
    '|---|---|---:|---:|',
    ...p3.subCauseBreakdowns.released_with_undetermined_peers.slice(0, 15).map((r) => `| \`${r.primaryCause}\` | \`${r.subCause}\` | ${r.placements} | ${r.pctOfGroup}% |`),
    '',
    '### 3.5 Exact Convention ID Breakdown (Placement-Deduplicated)',
    '',
    '| Convention ID | In `not_evaluable` | In Unresolved Peers | Combined Placements |',
    '|---|---:|---:|---:|',
    ...p3.conventionBreakdown.combined.map((r) => {
      const ne = p3.conventionBreakdown.not_evaluable.find((x) => x.conventionId === r.conventionId)?.placements ?? 0;
      const up = p3.conventionBreakdown.released_with_undetermined_peers.find((x) => x.conventionId === r.conventionId)?.placements ?? 0;
      return `| \`${r.conventionId}\` | ${ne} | ${up} | ${r.placements} |`;
    }),
    '',
    '### 3.6 Per-Palace × Primary Cause Matrix (All 12 Palaces)',
    '',
    '| Palace | Clean % | `no_app`: MISSING_CLAUSE | `no_app`: VALID_NEG | `not_eval`: UNLIFTED_CONV | `not_eval`: LEFT_UNRES | `not_eval`: DISPUTED | Undet Peers |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...PALACE_FUNCTION_ORDER.map((p) => {
      const row = p3.byPalaceCauseMatrix[p];
      return `| \`${p}\` | ${row.cleanRatePct}% | ${row.no_applicable.MISSING_CLAUSE} | ${row.no_applicable.VALID_NEGATIVE} | ${row.not_evaluable.UNLIFTED_CONVENTION} | ${row.not_evaluable.LEFT_UNRESOLVED_OPERAND} | ${row.not_evaluable.DISPUTED_RULE} | ${row.released_with_undetermined_peers_total} |`;
    }),
    '',
    '### 3.7 Top-30 Exact `(Outcome, Cell, Unit, Cause, Sub-Cause)` Volume Contributors',
    '',
    '| # | Outcome | Cell | Driver Unit | Primary Cause | Sub-Cause | Placements | % of 140k |',
    '|---:|---|---|---|---|---|---:|---:|',
    ...p3.top30VolumeContributors.map((r, i) => `| ${i + 1} | \`${r.outcomeGroup}\` | \`${r.cell}\` | \`${r.unitId}\` | \`${r.primaryCause}\` | \`${r.subCause}\` | ${r.placements} | ${r.pctOf140k}% |`),
    '',
    '### 3.8 Mandatory Deep Dives',
    '',
    '#### A. Thiên Lương tại Tài Bạch (`817` `not_evaluable`)',
    '',
    `- **Cell Totals:** \`attempted=${p3.deepDives.thienLuongTaiBach.cellMetrics.attempted}\`, \`clean=${p3.deepDives.thienLuongTaiBach.cellMetrics.clean_released}\`, \`no_applicable=${p3.deepDives.thienLuongTaiBach.cellMetrics.no_applicable}\`, \`not_evaluable=${p3.deepDives.thienLuongTaiBach.cellMetrics.not_evaluable}\`.`,
    '',
    '| Outcome & Cause Bucket | Placements |',
    '|---|---:|',
    ...p3.deepDives.thienLuongTaiBach.byOutcomeAndCause.map((r) => `| \`${r.bucket}\` | ${r.placements} |`),
    '',
    '#### B. Tham Lang tại Quan Lộc (`713` `no_applicable`)',
    '',
    `- **Cell Totals:** \`attempted=${p3.deepDives.thamLangQuanLoc.cellMetrics.attempted}\`, \`clean=${p3.deepDives.thamLangQuanLoc.cellMetrics.clean_released}\`, \`no_applicable=${p3.deepDives.thamLangQuanLoc.cellMetrics.no_applicable}\`, \`not_evaluable=${p3.deepDives.thamLangQuanLoc.cellMetrics.not_evaluable}\`.`,
    '',
    '| Outcome & Cause Bucket | Placements |',
    '|---|---:|',
    ...p3.deepDives.thamLangQuanLoc.byOutcomeAndCause.map((r) => `| \`${r.bucket}\` | ${r.placements} |`),
    '',
    '| Outcome & Observed Host Configuration | Placements |',
    '|---|---:|',
    ...p3.deepDives.thamLangQuanLoc.byOutcomeAndHostConfig.map((r) => `| \`${r.bucket}\` | ${r.placements} |`),
    '',
    '#### C. Mệnh `1,967` Released-with-Unresolved-Peers Breakdown',
    '',
    '| Star | Placements | % of Mệnh Unresolved Peers |',
    '|---|---:|---:|',
    ...p3.deepDives.menhUnresolvedPeers.byStar.map((r) => `| \`${r.starId}\` | ${r.placements} | ${r.pctOfMenhUndet}% |`),
    '',
    '| Primary Cause | Sub-Cause | Placements | % of Mệnh Unresolved Peers |',
    '|---|---|---:|---:|',
    ...p3.deepDives.menhUnresolvedPeers.byCauseAndSubCause.map((r) => `| \`${r.primaryCause}\` | \`${r.subCause}\` | ${r.placements} | ${r.pctOfMenhUndet}% |`),
    '',
    '## 4. Ranked Case Families & Honest Stretch-Goal Feasibility (`P9A-04`)',
    '',
    '### 4.1 Top-15 Deduplicated Actionable Case Families',
    '',
    '| Rank | Family ID | Palace | Tier | Outcome | Primary Cause | Placements | Authority Tier | Conservative Gain | Upper Gain |',
    '|---:|---|---|---|---|---|---:|---|---:|---:|',
    ...p4.rankedCaseFamilies.slice(0, 15).map((f) =>
      `| ${f.rank} | \`${f.familyId}\` | \`${f.palaceId}\` | \`${f.priorityTier}\` | \`${f.outcomeGroup}\` | \`${f.primaryCause}\` | ${f.distinctAffectedPlacements} | \`${f.authorityTier}\` | +${f.expectedIncrementalCleanConservative} | +${f.expectedIncrementalCleanUpper} |`
    ),
    '',
    '### 4.2 Honest Mathematical Feasibility vs Phase 9 Stretch Goals',
    '',
    '| Stretch Goal | Baseline | Required Delta | Verdict | Honest Assessment |',
    '|---|---|---|---|---|',
    ...p4.feasibilityAnalysis.stretchGoalFeasibility.map((g) => `| ${g.metric} | ${g.baseline} | ${g.requiredDelta} | **\`${g.verdict}\`** | ${g.honestGapNote} |`),
    '',
    '### 4.3 First Two Selected Source Packets',
    '',
    ...p4.feasibilityAnalysis.firstTwoSelectedSourcePackets.map((s) => `- **Packet ${s.slot} — \`${s.cell}\` (qualified=\`${s.qualified}\`):** ${s.rationale}`),
    '',
    `- **Diagnosis Deterministic Digest:** \`${doc.deterministicDigest}\``,
    ''
  ];

  return `${lines.join('\n')}`;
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

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const started = performance.now();
  const doc = await runPhase9ADiagnosis({ workers: args.workers });
  const elapsedMs = Math.round(performance.now() - started);

  if (args.mode === 'write') {
    fs.mkdirSync(PHASE9A_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_PHASE9A_REPORT_PATH, formatPhase9AReportMarkdown(doc), 'utf8');
    const r = doc.p9a03ExhaustiveAttribution.reconciliation;
    console.log(
      `PHASE9A_DIAGNOSIS_WRITTEN elapsedMs=${elapsedMs} zeroDrift=${doc.p9a01BenchmarkReproduction.zeroDriftVerified} unexplained=${r.unexplainedTotal} exactSum=${r.exactSumReconciled} deterministicDigest=${doc.deterministicDigest}`
    );
    return;
  }

  const existing = JSON.parse(fs.readFileSync(DEFAULT_PHASE9A_DIAGNOSIS_PATH, 'utf8'));
  const existingMd = fs.readFileSync(DEFAULT_PHASE9A_REPORT_PATH, 'utf8').replace(/\r\n/g, '\n');
  const normMd = (t) => t.replace(/^- \*\*Current HEAD SHA:\*\* `[0-9a-f]+`/m, '- **Current HEAD SHA:** `<HEAD>`');
  const digestMatch = existing.deterministicDigest === doc.deterministicDigest;
  const mdMatch = normMd(existingMd) === normMd(formatPhase9AReportMarkdown(doc));
  if (!digestMatch || !mdMatch) {
    console.error(`PHASE9A_DIAGNOSIS_CHECK_FAILED digestMatch=${digestMatch} mdMatch=${mdMatch}`);
    process.exitCode = 1;
    return;
  }
  console.log(`PHASE9A_DIAGNOSIS_CHECK_PASS elapsedMs=${elapsedMs} deterministicDigest=${doc.deterministicDigest}`);
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
