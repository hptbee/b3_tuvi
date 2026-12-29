#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Phase 10C (`P10C-01`..`P10C-05`):
 *   - `phase10c-168-cell-post-scope008.v1.json`
 *
 * Operates strictly on the 10,000-chart fixed development corpus and Tết Đinh Mùi 2027 priority cohort.
 * NEVER touches the sealed 2,400-chart Phase 10 holdout (`SEALED_FOR_PHASE_10H_ONLY`).
 *
 * Usage:
 *   node docs/engineering/release-preparation/phase10c-predicate-operand-hardening/build-and-verify.mjs --write --workers 4
 *   node docs/engineering/release-preparation/phase10c-predicate-operand-hardening/build-and-verify.mjs --check --workers 4
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import {
  defaultV3Release,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { unitIdOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { readV3Text, V3_PATHS } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  generatePhase8Corpus,
  CORPUS_SEED as PHASE8_CORPUS_SEED,
  SPLIT_SEED as PHASE8_SPLIT_SEED,
  DEFAULT_CORPUS_SIZE as PHASE8_DEFAULT_SIZE
} from '../../../../scripts/evaluation/phase8Corpus.mjs';
import { MAJOR_STAR_ORDER } from '../../../../scripts/evaluation/evaluatePhase8.mjs';
import {
  DEFAULT_PHASE10A_DIAGNOSIS_PATH
} from '../../../../scripts/evaluation/diagnosePhase10A.mjs';
import {
  DEFAULT_TET2027_BASELINE_PATH,
  evaluateTet2027Cohort
} from '../../../../scripts/evaluation/phase10Tet2027Cohort.mjs';
import { D3_PROFILE_ORDER, D1_PROFILE_PIN, BR_CONTEST } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { dnAgree } from '../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..', '..', '..');
export const PHASE10C_SCHEMA = 'b3.phase10c-168-cell-post-scope008/1';
export const DEFAULT_PHASE10C_JSON_PATH = path.join(SCRIPT_DIR, 'phase10c-168-cell-post-scope008.v1.json');
export const PHASE9H_EVAL_PATH = path.join(
  REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase9h-final-evaluation', 'phase9h-holdout-and-dev-eval.v1.json'
);

// All 24 feasible dual-major co-host pairs across the 12-orbit Tử Vi star-placement geometry.
export const ALL_24_DUAL_MAJOR_PAIRS = Object.freeze([
  ['cu_mon', 'thai_duong'],
  ['cu_mon', 'thien_co'],
  ['cu_mon', 'thien_dong'],
  ['liem_trinh', 'pha_quan'],
  ['liem_trinh', 'tham_lang'],
  ['liem_trinh', 'that_sat'],
  ['liem_trinh', 'thien_phu'],
  ['liem_trinh', 'thien_tuong'],
  ['pha_quan', 'tu_vi'],
  ['pha_quan', 'vu_khuc'],
  ['thai_am', 'thai_duong'],
  ['thai_am', 'thien_co'],
  ['thai_am', 'thien_dong'],
  ['thai_duong', 'thien_luong'],
  ['tham_lang', 'tu_vi'],
  ['tham_lang', 'vu_khuc'],
  ['that_sat', 'tu_vi'],
  ['that_sat', 'vu_khuc'],
  ['thien_co', 'thien_luong'],
  ['thien_dong', 'thien_luong'],
  ['thien_phu', 'tu_vi'],
  ['thien_phu', 'vu_khuc'],
  ['thien_tuong', 'tu_vi'],
  ['thien_tuong', 'vu_khuc']
]);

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

function mergeCountMaps(target, src) {
  for (const [k, v] of Object.entries(src)) target[k] = (target[k] ?? 0) + v;
}

function incObj(obj, key, delta = 1) {
  obj[key] = (obj[key] ?? 0) + delta;
}

function mergeWitnessMaps(target, src) {
  for (const [k, v] of Object.entries(src)) {
    if (!target[k]) target[k] = v;
  }
}

function sortedEntries(map, limit = null) {
  const arr = Object.entries(map)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([key, count]) => ({ key, count }));
  return limit === null ? arr : arr.slice(0, limit);
}

function verify24DualMajorSymmetry() {
  const release = JSON.parse(readV3Text(REPO_ROOT, V3_PATHS.artifact));
  const releasedMajor = release.candidates.filter((c) => c.publication === 'released');
  const pairCoverage = [];
  for (const [a, b] of ALL_24_DUAL_MAJOR_PAIRS) {
    const aWithB = releasedMajor
      .filter((c) => c.publicContent?.starId === a && (c.publicContent?.cohostStarIds ?? []).includes(b))
      .map((c) => unitIdOf(c.candidateId))
      .sort();
    const bWithA = releasedMajor
      .filter((c) => c.publicContent?.starId === b && (c.publicContent?.cohostStarIds ?? []).includes(a))
      .map((c) => unitIdOf(c.candidateId))
      .sort();
    pairCoverage.push({
      pair: `${a}+${b}`,
      starA: a,
      starB: b,
      aWithBCount: aWithB.length,
      bWithACount: bWithA.length,
      symmetric: aWithB.length > 0 && bWithA.length > 0,
      sampleA: aWithB[0] ?? null,
      sampleB: bWithA[0] ?? null
    });
  }
  return {
    totalPairs: pairCoverage.length,
    symmetricPairs: pairCoverage.filter((p) => p.symmetric).length,
    asymmetricPairs: pairCoverage.filter((p) => !p.symmetric).map((p) => p.pair),
    pairs: pairCoverage
  };
}

function buildP10c03BoundarySummary() {
  const d3Matrix = [];
  for (const slot of TU_HOA_SLOTS) {
    const disputedStems = [];
    const unanimousStems = [];
    for (let s = 0; s < 10; s += 1) {
      const byProfile = Object.fromEntries(D3_PROFILE_ORDER.map((p) => [p, tuHoaCarrier(p, s, slot)]));
      const uniqueCarriers = [...new Set(Object.values(byProfile))].sort();
      if (uniqueCarriers.length > 1) {
        disputedStems.push({ stemIndex: s, stem: TU_HOA_STEMS[s], carriers: uniqueCarriers, byProfile });
      } else {
        unanimousStems.push({ stemIndex: s, stem: TU_HOA_STEMS[s], carrier: uniqueCarriers[0] });
      }
    }
    d3Matrix.push({ slot, disputedCount: disputedStems.length, unanimousCount: unanimousStems.length, disputedStems });
  }

  const dnHourMatrix = [];
  for (let hb = 1; hb <= 12; hb += 1) {
    const out = dnAgree({ hourBranch: hb, inputMissing: false });
    dnHourMatrix.push({ hourBranch: hb, birth: out.birth, reason: out.reason });
  }

  const liveIds = defaultV3Release.activeDecisionIds();
  if (!Array.isArray(liveIds)) {
    throw new Error('LIVE_AUTHORITY_UNAVAILABLE: defaultV3Release.activeDecisionIds() returned null');
  }
  return {
    adoptedKeysCount: liveIds.length,
    authorityV1Base: V3_DOMAIN_AUTHORITY_BASE,
    authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    d1ProfileId: D1_PROFILE_PIN.profileId,
    d1ProfileSha256: D1_PROFILE_PIN.profileContentSha256,
    brContestCellsCount: BR_CONTEST.length,
    dnAgreeHourMatrix: dnHourMatrix,
    d3FiveProfileUnanimityMatrix: d3Matrix,
    heldGroupsPreservedFailClosed: [
      'B3-ADJ-v1-016',
      'Q-BR-01a',
      'DN_BOUNDARY_OPEN',
      'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01'
    ]
  };
}

function classifyCellResidualStatus(afterNotEval, remainingSubCauses) {
  if (afterNotEval === 0) return 'ZERO_RESIDUAL_UNKNOWN';
  const keys = remainingSubCauses.map((x) => x.key);
  const hasCo1 = keys.some((k) => k.includes('CO-1'));
  const hasFormUndef = keys.some((k) => k.includes('FORMATION_UNDEFINED'));
  const hasDeferred = keys.some((k) =>
    k.includes('B3-ADJ-v1-016') || k.includes('DN_BOUNDARY_OPEN') || k.includes('QBR01A')
    || k.includes('OVERLAY_ONLY') || k.includes('BRIGHTNESS_UNAPPROVED') || k.includes('CROSS_LINE_GRADE_CONTEST')
  );
  if (hasCo1 && !hasFormUndef && !hasDeferred) return 'CO1_UNLOCKED_FOR_P10C_AUTHORING';
  if (hasFormUndef && !hasCo1 && !hasDeferred) return 'UNDEFINED_FORMATION_OR_D04_HELD';
  if (hasDeferred && !hasCo1 && !hasFormUndef) return 'DEFERRED_OR_DISPUTED_HOLD';
  return 'MIXED_RESIDUAL_HOLDS';
}

export async function runPhase10CAnalysis({ workers = 4 } = {}) {
  if (!Number.isInteger(workers) || workers < 1 || workers > 16) {
    throw new Error(`Invalid workers value: ${workers} (must be integer in 1..16)`);
  }
  const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
  const p10aDoc = JSON.parse(fs.readFileSync(DEFAULT_PHASE10A_DIAGNOSIS_PATH, 'utf8'));
  const p9hDoc = JSON.parse(fs.readFileSync(PHASE9H_EVAL_PATH, 'utf8'));
  const tetBeforeDoc = JSON.parse(fs.readFileSync(DEFAULT_TET2027_BASELINE_PATH, 'utf8'));

  const p9hBytes = zlib.inflateSync(
    Buffer.from(p10aDoc.pairedOutcomeVector.deflateBase64, 'base64'),
    { maxOutputLength: 2 * 1024 * 1024 }
  );
  const { entries } = generatePhase8Corpus({
    size: PHASE8_DEFAULT_SIZE,
    seed: PHASE8_CORPUS_SEED,
    splitSeed: PHASE8_SPLIT_SEED
  });

  const workerPath = path.join(SCRIPT_DIR, 'p10c-worker.mjs');
  const actualWorkers = Math.min(workers, Math.max(1, entries.length));
  const chunkSize = Math.ceil(entries.length / actualWorkers);
  const promises = [];
  for (let w = 0; w < actualWorkers; w += 1) {
    const start = w * chunkSize;
    const end = Math.min(entries.length, start + chunkSize);
    if (start >= end) break;
    const sliceEntries = entries.slice(start, end).map((e) => ({ id: e.id, input: e.input }));
    const p9hSliceBytes = Uint8Array.from(p9hBytes.subarray(start * 14, end * 14));
    promises.push(new Promise((resolve, reject) => {
      const worker = new Worker(workerPath, { workerData: { sliceEntries, p9hSliceBytes } });
      worker.on('message', (msg) => resolve({ start, end, ...msg }));
      worker.on('error', reject);
      worker.on('exit', (code) => { if (code !== 0) reject(new Error(`p10c-worker exit ${code}`)); });
    }));
  }
  const results = (await Promise.all(promises)).sort((a, b) => a.start - b.start);

  const totalSlots = entries.length * 14;
  const postBytes = new Uint8Array(totalSlots);
  const cellMetrics = Object.create(null);
  const cellRemainingCauses = Object.create(null);
  const cellRemainingUnits = Object.create(null);
  const cellRemainingConvs = Object.create(null);
  const p10c01Decomp = Object.create(null);
  const p10c01TaiBachAll = Object.create(null);
  const p10c01Witnesses = Object.create(null);
  const p10c02Counts = Object.create(null);
  const p10c02Transitions = Object.create(null);
  const p10c02ClauseAttribution = Object.create(null);
  const p10c02HoldPreservation = Object.create(null);
  const p10c04PeerPairs = Object.create(null);
  const p10c04PeerWitnesses = Object.create(null);
  const p10c04ResolvedPeers = Object.create(null);
  const p10c05PriorityPalaceDecomp = Object.create(null);

  for (const r of results) {
    postBytes.set(r.postBytes, r.start * 14);
    for (const [cellKey, cm] of Object.entries(r.cellMetrics)) {
      if (!cellMetrics[cellKey]) cellMetrics[cellKey] = { ...cm };
      else for (const k of Object.keys(cm)) cellMetrics[cellKey][k] += cm[k];
    }
    mergeCountMaps(cellRemainingCauses, r.cellRemainingCauses);
    mergeCountMaps(cellRemainingUnits, r.cellRemainingUnits);
    mergeCountMaps(cellRemainingConvs, r.cellRemainingConvs);
    mergeCountMaps(p10c01Decomp, r.p10c01Decomp);
    mergeCountMaps(p10c01TaiBachAll, r.p10c01TaiBachAll);
    mergeWitnessMaps(p10c01Witnesses, r.p10c01Witnesses);
    mergeCountMaps(p10c02Counts, r.p10c02Counts);
    mergeCountMaps(p10c02Transitions, r.p10c02Transitions);
    mergeCountMaps(p10c02ClauseAttribution, r.p10c02ClauseAttribution);
    mergeCountMaps(p10c02HoldPreservation, r.p10c02HoldPreservation);
    mergeCountMaps(p10c04PeerPairs, r.p10c04PeerPairs);
    mergeWitnessMaps(p10c04PeerWitnesses, r.p10c04PeerWitnesses);
    mergeCountMaps(p10c04ResolvedPeers, r.p10c04ResolvedPeers);
    mergeCountMaps(p10c05PriorityPalaceDecomp, r.p10c05PriorityPalaceDecomp);
  }

  const postDeflateB64 = zlib.deflateSync(Buffer.from(postBytes), { level: 9 }).toString('base64');
  const postOutcomeVectorSha256 = sha256Hex(postDeflateB64);

  // Build 168-cell matrix + 12-palace summary + global totals
  const overall = {
    attempted: 0,
    beforeClean: 0, beforeExplicit: 0, beforeDerived: 0, beforeFormation: 0, beforeUndetPeer: 0, beforeNoApp: 0, beforeNotEval: 0,
    afterClean: 0, afterExplicit: 0, afterDerived: 0, afterFormation: 0, afterUndetPeer: 0, afterNoApp: 0, afterNotEval: 0,
    unknownToClean: 0, unknownToExcluded: 0, unknownToDoesNotApply: 0, unknownToNoApplicableTotal: 0,
    undetPeerToClean: 0, newlyUnknown: 0, cleanLosses: 0, unknownToUndetPeer: 0
  };
  const byPalace = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    byPalace[p] = { ...overall };
  }

  const cells168 = [];
  for (const palaceId of PALACE_FUNCTION_ORDER) {
    for (const starId of MAJOR_STAR_ORDER) {
      const cellKey = `${starId}|${palaceId}`;
      const cm = cellMetrics[cellKey] ?? {
        attempted: 0,
        beforeClean: 0, beforeExplicit: 0, beforeDerived: 0, beforeFormation: 0, beforeUndetPeer: 0, beforeNoApp: 0, beforeNotEval: 0,
        afterClean: 0, afterExplicit: 0, afterDerived: 0, afterFormation: 0, afterUndetPeer: 0, afterNoApp: 0, afterNotEval: 0,
        unknownToClean: 0, unknownToExcluded: 0, unknownToDoesNotApply: 0, undetPeerToClean: 0,
        newlyUnknown: 0, cleanLosses: 0, unknownToUndetPeer: 0
      };
      const unknownToNoApplicableTotal = cm.unknownToExcluded + cm.unknownToDoesNotApply;

      for (const target of [overall, byPalace[palaceId]]) {
        for (const k of Object.keys(cm)) target[k] += cm[k];
        target.unknownToNoApplicableTotal += unknownToNoApplicableTotal;
      }

      const prefix = `${cellKey}|`;
      const remCauses = sortedEntries(
        Object.fromEntries(
          Object.entries(cellRemainingCauses)
            .filter(([k]) => k.startsWith(prefix))
            .map(([k, v]) => [k.slice(prefix.length), v])
        )
      );
      const remUnits = sortedEntries(
        Object.fromEntries(
          Object.entries(cellRemainingUnits)
            .filter(([k]) => k.startsWith(prefix))
            .map(([k, v]) => [k.slice(prefix.length), v])
        )
      );
      const remConvs = sortedEntries(
        Object.fromEntries(
          Object.entries(cellRemainingConvs)
            .filter(([k]) => k.startsWith(prefix))
            .map(([k, v]) => [k.slice(prefix.length), v])
        )
      );

      cells168.push({
        cell: cellKey,
        starId,
        palaceId,
        attempted: cm.attempted,
        before: {
          clean: cm.beforeClean,
          explicit: cm.beforeExplicit,
          derived: cm.beforeDerived,
          formation: cm.beforeFormation,
          undetPeer: cm.beforeUndetPeer,
          noApplicable: cm.beforeNoApp,
          notEvaluable: cm.beforeNotEval
        },
        after: {
          clean: cm.afterClean,
          explicit: cm.afterExplicit,
          derived: cm.afterDerived,
          formation: cm.afterFormation,
          undetPeer: cm.afterUndetPeer,
          noApplicable: cm.afterNoApp,
          notEvaluable: cm.afterNotEval
        },
        transitions: {
          unknownToClean: cm.unknownToClean,
          unknownToExcluded: cm.unknownToExcluded,
          unknownToDoesNotApply: cm.unknownToDoesNotApply,
          unknownToNoApplicableTotal,
          undetPeerToClean: cm.undetPeerToClean,
          newlyUnknown: cm.newlyUnknown,
          cleanLosses: cm.cleanLosses,
          unknownToUndetPeer: cm.unknownToUndetPeer
        },
        residualStatus: classifyCellResidualStatus(cm.afterNotEval, remCauses),
        remainingCauses: remCauses,
        remainingUnitDrivers: remUnits.slice(0, 8),
        remainingConventions: remConvs
      });
    }
  }

  // P10C-01 structured decomposition
  const buildTargetCellSummary = (cellKey) => {
    const prefix = `${cellKey}|`;
    const rows = Object.entries(p10c01Decomp)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k, count]) => {
        const [hostConfig, taxonomyBucket, primaryCause, subCause, unitId, detail] = k.slice(prefix.length).split('|');
        return { hostConfig, taxonomyBucket, primaryCause, subCause, unitId, detail, count };
      })
      .sort((a, b) => b.count - a.count || a.hostConfig.localeCompare(b.hostConfig) || a.unitId.localeCompare(b.unitId));
    const byTaxonomy = Object.create(null);
    const byHostConfig = Object.create(null);
    const byUnit = Object.create(null);
    for (const r of rows) {
      incObj(byTaxonomy, r.taxonomyBucket, r.count);
      incObj(byHostConfig, r.hostConfig, r.count);
      incObj(byUnit, `${r.unitId}|${r.subCause}`, r.count);
    }
    const cellEntry = cells168.find((c) => c.cell === cellKey);
    const witnesses = Object.fromEntries(
      Object.entries(p10c01Witnesses)
        .filter(([k]) => k.startsWith(prefix))
        .sort(([a], [b]) => a.localeCompare(b))
    );
    return {
      cell: cellKey,
      beforeNotEvaluable: cellEntry.before.notEvaluable,
      afterNotEvaluable: cellEntry.after.notEvaluable,
      afterClean: cellEntry.after.clean,
      afterNoApplicable: cellEntry.after.noApplicable,
      afterUndetPeer: cellEntry.after.undetPeer,
      reconciledResidualTotal: rows.reduce((s, r) => s + r.count, 0),
      byTaxonomy: sortedEntries(byTaxonomy),
      byHostConfig: sortedEntries(byHostConfig),
      byUnitAndSubCause: sortedEntries(byUnit),
      detailedRows: rows,
      witnesses
    };
  };

  // P10C-02 structured 3-way replay summary
  const buildPalaceReplay = (palaceId) => {
    const bucketFor = (stage) => {
      const get = (c) => p10c02Counts[`${palaceId}|${stage}|code_${c}`] ?? 0;
      const clean = get(0) + get(1) + get(2) + get(3);
      return {
        attempted: clean + get(4) + get(5) + get(6) + get(7) + get(8),
        clean,
        explicit: get(0),
        derived: get(1) + get(2),
        formation: get(3),
        undetPeer: get(4),
        noApplicable: get(5),
        notEvaluable: get(6),
        error: get(8)
      };
    };
    const oldB = bucketFor('old_pre9c');
    const p9hB = bucketFor('p9h_pre_s008');
    const postB = bucketFor('post_s008');
    const p8eRef = p9hDoc.fixedDevCorpus10000.phase8eRefMetrics.byPalace[palaceId];

    const transFor = (pair) => {
      const pfx = `${palaceId}|${pair}|`;
      return sortedEntries(
        Object.fromEntries(
          Object.entries(p10c02Transitions)
            .filter(([k]) => k.startsWith(pfx))
            .map(([k, v]) => [k.slice(pfx.length), v])
        )
      );
    };
    const cleanLossCount = (pair) => {
      const pfx = `${palaceId}|${pair}|`;
      let losses = 0;
      for (const [k, v] of Object.entries(p10c02Transitions)) {
        if (!k.startsWith(pfx)) continue;
        const [f, t] = k.slice(pfx.length).split('->').map(Number);
        if (f <= 3 && t > 3) losses += v;
      }
      return losses;
    };

    const clausePfx = `${palaceId}|`;
    const clauseRows = Object.entries(p10c02ClauseAttribution)
      .filter(([k]) => k.startsWith(clausePfx))
      .map(([k, count]) => {
        const [, unitId, p9hTransition, p9hCause, p9hSubCause, postOutcome] = k.split('|');
        return { unitId, p9hTransition, p9hCause, p9hSubCause, postOutcome, count };
      })
      .sort((a, b) => b.count - a.count || a.unitId.localeCompare(b.unitId));

    const unknownInflowByUnit = Object.create(null);
    for (const r of clauseRows) {
      if (r.p9hTransition.endsWith('->6')) {
        if (!unknownInflowByUnit[r.unitId]) {
          unknownInflowByUnit[r.unitId] = {
            unitId: r.unitId,
            p9hUnknownInflow: 0,
            settledPostS008DoesNotApply: 0,
            settledPostS008Excluded: 0,
            stayedPostS008NotEvaluable: 0,
            causes: Object.create(null)
          };
        }
        const u = unknownInflowByUnit[r.unitId];
        u.p9hUnknownInflow += r.count;
        if (r.postOutcome === 'post_no_app_does_not_apply') u.settledPostS008DoesNotApply += r.count;
        else if (r.postOutcome === 'post_no_app_excluded') u.settledPostS008Excluded += r.count;
        else if (r.postOutcome === 'post_not_evaluable') u.stayedPostS008NotEvaluable += r.count;
        incObj(u.causes, r.p9hSubCause, r.count);
      }
    }
    const perClauseUnknownInflow = Object.values(unknownInflowByUnit)
      .map((u) => ({ ...u, causes: sortedEntries(u.causes) }))
      .sort((a, b) => b.p9hUnknownInflow - a.p9hUnknownInflow || a.unitId.localeCompare(b.unitId));

    const holdPfx = `${palaceId}|`;
    const holdPreservation = sortedEntries(
      Object.fromEntries(
        Object.entries(p10c02HoldPreservation)
          .filter(([k]) => k.startsWith(holdPfx))
          .map(([k, v]) => [k.slice(holdPfx.length), v])
      )
    );

    return {
      palaceId,
      oldPre9c: oldB,
      phase8eRef: {
        clean: p8eRef.clean_released,
        explicit: p8eRef.clean_explicit,
        undetPeer: p8eRef.released_with_undetermined_peers,
        noApplicable: p8eRef.no_applicable,
        notEvaluable: p8eRef.not_evaluable
      },
      exactOldPre9cMatchesPhase8eRef:
        oldB.clean === p8eRef.clean_released
        && oldB.explicit === p8eRef.clean_explicit
        && oldB.undetPeer === p8eRef.released_with_undetermined_peers
        && oldB.noApplicable === p8eRef.no_applicable
        && oldB.notEvaluable === p8eRef.not_evaluable,
      phase9hPreScope008: p9hB,
      postScope008: postB,
      deltas: {
        oldToP9hNotEvaluable: p9hB.notEvaluable - oldB.notEvaluable,
        oldToP9hClean: p9hB.clean - oldB.clean,
        p9hToPostNotEvaluable: postB.notEvaluable - p9hB.notEvaluable,
        p9hToPostClean: postB.clean - p9hB.clean,
        oldToPostNotEvaluable: postB.notEvaluable - oldB.notEvaluable,
        oldToPostClean: postB.clean - oldB.clean
      },
      cleanLosses: {
        oldToP9h: cleanLossCount('old_to_p9h'),
        p9hToPost: cleanLossCount('p9h_to_post'),
        oldToPost: cleanLossCount('old_to_post')
      },
      transitions: {
        oldToP9h: transFor('old_to_p9h'),
        p9hToPost: transFor('p9h_to_post'),
        oldToPost: transFor('old_to_post')
      },
      perClauseUnknownInflow,
      holdPreservation
    };
  };

  // P10C-04 unresolved peers decomposition
  const allPeerRows = Object.entries(p10c04PeerPairs)
    .map(([k, count]) => {
      const [palaceId, starId, servedRaw, undetRaw, primaryCause, subCause] = k.split('|');
      return {
        palaceId,
        starId,
        servedUnitIds: servedRaw.slice('served:'.length).split('+'),
        undeterminedUnitIds: undetRaw.slice('undet:'.length).split('+'),
        primaryCause,
        subCause,
        count
      };
    })
    .sort((a, b) => b.count - a.count || a.palaceId.localeCompare(b.palaceId) || a.starId.localeCompare(b.starId));

  const peerByPalace = Object.create(null);
  const peerByCause = Object.create(null);
  for (const r of allPeerRows) {
    incObj(peerByPalace, r.palaceId, r.count);
    incObj(peerByCause, `${r.primaryCause}|${r.subCause}`, r.count);
  }
  const menhPeerRows = allPeerRows.filter((r) => r.palaceId === 'menh');
  const nonMenhPeerRows = allPeerRows.filter((r) => r.palaceId !== 'menh');

  // P10C-05 Tết 2027 post-Scope-008 live comparison
  const tetAfter = evaluateTet2027Cohort();
  const tetBeforeTop = new Map(tetBeforeDoc.topUnknownCellsByDistinctGroup.map((x) => [x.cell, x.distinctGroupsAffected]));
  const tetAfterTop = tetAfter.topUnknownCellsByDistinctGroup.map((x) => ({
    cell: x.cell,
    postS008DistinctGroups: x.distinctGroupsAffected,
    preS008DistinctGroupsInTop30: tetBeforeTop.get(x.cell) ?? null
  }));

  // P10C-05 tat_ach and huynh_de deep dives
  const buildPriorityPalaceDive = (palaceId) => {
    const pfx = `${palaceId}|`;
    const rows = Object.entries(p10c05PriorityPalaceDecomp)
      .filter(([k]) => k.startsWith(pfx))
      .map(([k, count]) => {
        const [, starId, hostConfig, taxonomyBucket, subCause, unitId] = k.split('|');
        return { starId, hostConfig, taxonomyBucket, subCause, unitId, count };
      })
      .sort((a, b) => b.count - a.count || a.starId.localeCompare(b.starId) || a.unitId.localeCompare(b.unitId));
    const byTax = Object.create(null);
    const byStar = Object.create(null);
    for (const r of rows) {
      incObj(byTax, r.taxonomyBucket, r.count);
      incObj(byStar, r.starId, r.count);
    }
    return {
      palaceId,
      summary: byPalace[palaceId],
      reconciledResidualTotal: rows.reduce((s, r) => s + r.count, 0),
      byTaxonomy: sortedEntries(byTax),
      byStar: sortedEntries(byStar),
      topDrivers: rows.slice(0, 25),
      cells: cells168.filter((c) => c.palaceId === palaceId)
    };
  };

  const liveActiveIds = defaultV3Release.activeDecisionIds();
  if (!Array.isArray(liveActiveIds)) {
    throw new Error('LIVE_AUTHORITY_UNAVAILABLE: defaultV3Release.activeDecisionIds() returned null');
  }
  const reportBody = {
    schema: PHASE10C_SCHEMA,
    sourceSha: headSha,
    authorityV1Base: V3_DOMAIN_AUTHORITY_BASE,
    authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    activeAuthorityKeysCount: liveActiveIds.length,
    releasedCount: defaultV3Release.releasedCount(),
    devCorpusOnly: true,
    sealedHoldoutTouched: false,
    governanceLocks: {
      scoring: 'NONE',
      netting: false,
      winner: null,
      claimedReleasedDelta: 0,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      expertVerified: false
    },
    frozenReferences: {
      phase10aDiagnosisFileSha256: sha256FileLf(DEFAULT_PHASE10A_DIAGNOSIS_PATH),
      phase10aOutcomeVectorSha256: p10aDoc.pairedOutcomeVector.outcomeVectorSha256,
      phase9hEvalFileSha256: sha256FileLf(PHASE9H_EVAL_PATH),
      tet2027BaselineDigest: tetBeforeDoc.deterministicDigest
    },
    postScope008Summary: {
      overall,
      postOutcomeVectorSha256,
      byPalace
    },
    p10c01TaiBachDeepDive: {
      taiBachPalaceSummary: byPalace.tai_bach,
      allTaiBachResidualByCellAndTaxonomy: sortedEntries(p10c01TaiBachAll),
      thienLuongTaiBach: buildTargetCellSummary('thien_luong|tai_bach'),
      thaiDuongTaiBach: buildTargetCellSummary('thai_duong|tai_bach'),
      thamLangTaiBach: buildTargetCellSummary('tham_lang|tai_bach')
    },
    p10c02ThreeWayReplay: {
      quan_loc: buildPalaceReplay('quan_loc'),
      phuc_duc: buildPalaceReplay('phuc_duc'),
      phu_the: buildPalaceReplay('phu_the')
    },
    p10c03VerifiedBoundaries: buildP10c03BoundarySummary(),
    p10c04UnresolvedPeersAndSymmetry: {
      beforeTotal: overall.beforeUndetPeer,
      afterTotal: overall.afterUndetPeer,
      resolvedTotal: overall.undetPeerToClean,
      menhRemaining: peerByPalace.menh ?? 0,
      nonMenhRemaining: overall.afterUndetPeer - (peerByPalace.menh ?? 0),
      byPalaceRemaining: sortedEntries(peerByPalace),
      byCauseRemaining: sortedEntries(peerByCause),
      menhDistinctPairCount: menhPeerRows.length,
      nonMenhDistinctPairCount: nonMenhPeerRows.length,
      menhAllPeerPairs: menhPeerRows,
      nonMenhAllPeerPairs: nonMenhPeerRows,
      resolvedPeerBreakdown: sortedEntries(p10c04ResolvedPeers),
      peerWitnesses: Object.fromEntries(Object.entries(p10c04PeerWitnesses).sort(([a], [b]) => a.localeCompare(b))),
      dualMajorSymmetry24: verify24DualMajorSymmetry()
    },
    p10c05PriorityDivesAndTet2027: {
      tat_ach: buildPriorityPalaceDive('tat_ach'),
      huynh_de: buildPriorityPalaceDive('huynh_de'),
      tet2027PostScope008: {
        beforeTotals624: tetBeforeDoc.totals624,
        afterTotals624: tetAfter.totals624,
        beforeDistinctGroups: tetBeforeDoc.distinctNatalGroups,
        afterDistinctGroups: tetAfter.distinctNatalGroups,
        topResidualUnknownCellsByDistinctGroup: tetAfterTop
      }
    },
    cells168
  };

  const deterministicDigest = sha256Hex(JSON.stringify(canonicalSort({ ...reportBody, sourceSha: undefined })));
  return { ...reportBody, deterministicDigest };
}

export async function main(argv = process.argv.slice(2)) {
  const mode = argv.includes('--write') ? 'write' : 'check';
  const workersIdx = argv.indexOf('--workers');
  const workers = workersIdx >= 0 ? Number(argv[workersIdx + 1]) : 4;
  if (!Number.isInteger(workers) || workers < 1 || workers > 16) {
    throw new Error(`Invalid --workers value: ${argv[workersIdx + 1]}`);
  }
  const report = await runPhase10CAnalysis({ workers });
  if (mode === 'write') {
    fs.mkdirSync(SCRIPT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_PHASE10C_JSON_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  } else {
    const committed = JSON.parse(fs.readFileSync(DEFAULT_PHASE10C_JSON_PATH, 'utf8'));
    if (committed.deterministicDigest !== report.deterministicDigest) {
      throw new Error(`Phase 10C artifact drift: committed=${committed.deterministicDigest} live=${report.deterministicDigest}`);
    }
  }
  console.log(JSON.stringify({
    status: 'PHASE10C_ANALYSIS_OK',
    mode,
    deterministicDigest: report.deterministicDigest,
    overall: report.postScope008Summary.overall,
    postOutcomeVectorSha256: report.postScope008Summary.postOutcomeVectorSha256,
    p10c01Residuals: {
      thien_luong: report.p10c01TaiBachDeepDive.thienLuongTaiBach.afterNotEvaluable,
      thai_duong: report.p10c01TaiBachDeepDive.thaiDuongTaiBach.afterNotEvaluable,
      tham_lang: report.p10c01TaiBachDeepDive.thamLangTaiBach.afterNotEvaluable
    },
    p10c02ReplayExactMatches: {
      quan_loc: report.p10c02ThreeWayReplay.quan_loc.exactOldPre9cMatchesPhase8eRef,
      phuc_duc: report.p10c02ThreeWayReplay.phuc_duc.exactOldPre9cMatchesPhase8eRef,
      phu_the: report.p10c02ThreeWayReplay.phu_the.exactOldPre9cMatchesPhase8eRef
    },
    p10c04Symmetry: `${report.p10c04UnresolvedPeersAndSymmetry.dualMajorSymmetry24.symmetricPairs}/${report.p10c04UnresolvedPeersAndSymmetry.dualMajorSymmetry24.totalPairs}`,
    cells168Count: report.cells168.length
  }, null, 2));
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
