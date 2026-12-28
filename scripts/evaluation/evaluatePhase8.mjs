#!/usr/bin/env node
// Phase 8A chart-level baseline measurement, failure taxonomy & paired comparison protocol
// (P8A-01, P8A-04, P8A-05, P8A-06).
//
// Usage:
//   node scripts/evaluation/evaluatePhase8.mjs --write-baseline
//   node scripts/evaluation/evaluatePhase8.mjs --check
//   node scripts/evaluation/evaluatePhase8.mjs --compare <base.json> <candidate.json>
//   node scripts/evaluation/evaluatePhase8.mjs --workers 8 --size 10000
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { getStarById } from '../../backend/src/engine/starCatalog.js';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { unitIdOf, P3_FORMATION_UNIT_IDS, SUPPORTING_LEVELC_UNIT_IDS } from '../../backend/src/knowledge/v3Release/v3Content.js';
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
import { mapChart } from '../../frontend/src/tuvi/chartModel.js';
import {
  buildMenhThanCucModel,
  buildFormationLayerModel,
  buildTemporalDisplayModel,
  buildControlledSummaryModel
} from '../../frontend/src/tuvi/readingLayers.js';
import {
  generatePhase8Corpus,
  DEFAULT_CORPUS_SIZE,
  CORPUS_SEED,
  SPLIT_SEED,
  PRIORITY_PALACES,
  ERA_BUCKETS,
  CANONICAL_HOURS,
  CALENDAR_UNCERTAIN_CONTROLS,
  INVALID_INPUT_CONTROLS,
  RARE_WITNESSES
} from './phase8Corpus.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const PHASE8_BASELINE_SCHEMA = 'b3.phase8a-baseline/1';
export const PHASE8_OUT_DIR = path.join(REPO_ROOT, 'docs', 'engineering', 'release-preparation', 'phase8-measurement');
export const DEFAULT_MANIFEST_PATH = path.join(PHASE8_OUT_DIR, 'phase8a-corpus-manifest.v1.json');
export const DEFAULT_BASELINE_PATH = path.join(PHASE8_OUT_DIR, 'phase8a-baseline.v1.json');
export const DEFAULT_REPORT_PATH = path.join(PHASE8_OUT_DIR, 'PHASE8A_BASELINE_REPORT.md');

export const MAJOR_STAR_ORDER = Object.freeze([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
  'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
]);

const PRIORITY_PALACE_SET = new Set(PRIORITY_PALACES);

function sha256LfFile(relPath) {
  const full = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

function sha256Text(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function pct(num, den) {
  if (!den) return 0;
  return Number(((num / den) * 100).toFixed(2));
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

/**
 * Parses the 72 historical 0/12 empirical cells from COVERAGE_MATRIX.md.
 */
export function parseHistoricalZeroHitCells(coverageMatrixPath = path.join(REPO_ROOT, 'docs', 'planning', 'chinhtinh-campaign', 'COVERAGE_MATRIX.md')) {
  const text = fs.readFileSync(coverageMatrixPath, 'utf8');
  const rows = [];
  const lineRe = /^\|\s*([a-z_]+)\s*\|\s*([a-z_]+)\s*\|\s*12\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*([0-9.]+)%\s*\|$/gm;
  for (const m of text.matchAll(lineRe)) {
    rows.push({
      palaceId: m[1],
      starId: m[2],
      cellKey: `${m[2]}|${m[1]}`,
      historicalApplies: Number(m[3]),
      historicalNoApplicable: Number(m[4]),
      historicalNotEvaluable: Number(m[5])
    });
  }
  return {
    totalCells: rows.length,
    zeroHitCells: rows.filter((r) => r.historicalApplies === 0)
  };
}

/**
 * Finds all supporting-star (starId|palaceId) cells that have BOTH an explicit released unit
 * and a Level-C derived released unit (the 39 MDC-LEVELC/2 fallback-eligible cells).
 */
export function detectFallbackEligibleSupportingCells(releaseDoc) {
  const levelCSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
  const formationSet = new Set(P3_FORMATION_UNIT_IDS);
  const cellFlags = new Map();

  for (const cand of releaseDoc.candidates ?? []) {
    if (cand.publication !== 'released') continue;
    const unitId = unitIdOf(cand.candidateId);
    if (formationSet.has(unitId)) continue;
    const pc = cand.publicContent;
    if (!pc?.starId || !pc?.palace) continue;
    if (getStarById(pc.starId)?.category === 'chinh_tinh') continue;
    const isDerived = levelCSet.has(unitId);
    const key = `${pc.starId}|${pc.palace}`;
    const entry = cellFlags.get(key) ?? { explicit: false, derived: false };
    if (isDerived) entry.derived = true;
    else entry.explicit = true;
    cellFlags.set(key, entry);
  }

  return [...cellFlags.entries()]
    .filter(([, f]) => f.explicit && f.derived)
    .map(([k]) => k)
    .sort();
}

/**
 * P8A-01: Freeze baseline metadata and trace one real ENGINE_CAST chart end-to-end
 * through HTTP routes (/api/charts/generate, /api/released-interpretations/v3,
 * /api/released-interpretations/v3/chart, /api/v3/structural-synthesis) and frontend readingLayers.js.
 */
export async function runEndToEndJourneyTrace() {
  const { createApp } = await import('../../backend/src/app.js');
  defaultV3Release.warm();
  const app = createApp({ v3Release: defaultV3Release });

  // Representative real COMPUTED chart with released major readings, supporting readings & P3 formation
  const journeyInput = { year: 1988, month: 8, day: 8, hour: 8, gender: 1 };
  const conv = convertB3({ year: journeyInput.year, month: journeyInput.month, day: journeyInput.day });
  const cast = normalizedChartCastOf({ name: '', ...journeyInput });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const postJson = async (routePath, payload) => {
    const res = await fetch(`${baseUrl}${routePath}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    return { status: res.status, bytes: Buffer.byteLength(text, 'utf8'), body: JSON.parse(text) };
  };

  try {
    const genRes = await postJson('/api/charts/generate', journeyInput);
    const menhPalace = cast.chart.palaces.find((p) => p.functionId === 'menh');
    const firstMajor = menhPalace?.stars.find((s) => s.category === 'chinh_tinh')
      ?? cast.chart.palaces.flatMap((p) => p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => ({ ...s, palaceId: p.functionId })))[0];
    const selectedPalaceId = menhPalace?.stars.some((s) => s.starId === firstMajor.starId) ? 'menh' : firstMajor.palaceId;
    const selection = { starId: firstMajor.starId, palaceId: selectedPalaceId };

    const selectRes = await postJson('/api/released-interpretations/v3', { input: journeyInput, selection });
    const chartRes = await postJson('/api/released-interpretations/v3/chart', { input: journeyInput });
    const synthRes = await postJson('/api/v3/structural-synthesis', {
      birth: journeyInput,
      view: { year: 2026, month: 6, day: 15 }
    });

    // Frontend readingLayers.js trace (real mapChart + status-wrapped chartReadings)
    const mappedChart = mapChart(genRes.body);
    const wrappedChartReadings = { status: 'available', ...chartRes.body };
    const menhThanModel = buildMenhThanCucModel(genRes.body, mappedChart, journeyInput);
    const formationModel = buildFormationLayerModel(wrappedChartReadings, [], genRes.body.calendar, genRes.body.lunarInfo);
    const temporalModel = buildTemporalDisplayModel(
      mappedChart,
      'Ngọ',
      genRes.body.calendar,
      genRes.body.lunarInfo,
      journeyInput,
      { viewYear: 2026 }
    );
    const controlledSummary = buildControlledSummaryModel(
      mappedChart,
      wrappedChartReadings,
      'nam_phai',
      [],
      genRes.body.calendar,
      genRes.body.lunarInfo,
      journeyInput
    );

    const renderedMajorReadings = (chartRes.body.palaces ?? []).reduce((sum, p) => sum + (p.readings?.length ?? 0), 0);
    const renderedSupportingStars = (chartRes.body.palaces ?? []).reduce((sum, p) => sum + (p.supportingSummary?.stars?.length ?? 0), 0);

    return {
      input: journeyInput,
      calendar: conv.calendar,
      lunar: conv.lunar,
      selectedStarPalace: selection,
      http: {
        generate: { status: genRes.status, bytes: genRes.bytes, ok: genRes.status === 200 && Boolean(genRes.body.normalizedChart?.ok) },
        selectV3: {
          status: selectRes.status,
          bytes: selectRes.bytes,
          schema: selectRes.body.schema,
          availability: selectRes.body.availability,
          undetermined: selectRes.body.undetermined,
          interpretationCount: selectRes.body.interpretations?.length ?? 0
        },
        chartV3: {
          status: chartRes.status,
          bytes: chartRes.bytes,
          schema: chartRes.body.schema,
          availability: chartRes.body.availability,
          palaceCount: chartRes.body.palaces?.length ?? 0,
          renderedMajorReadings,
          renderedSupportingStars,
          formationsAvailability: chartRes.body.formations?.availability ?? null,
          synthesisAvailability: chartRes.body.synthesis?.availability ?? null
        },
        structuralSynthesis: {
          status: synthRes.status,
          bytes: synthRes.bytes,
          schema: synthRes.body.schema,
          availability: synthRes.body.availability,
          held: synthRes.body.held,
          holdReasons: synthRes.body.holdReasons,
          d4ThemeCount: synthRes.body.d4Summary?.sevenThemes?.themes?.length ?? 0,
          d5Publication: synthRes.body.d5Menh?.publication ?? null,
          d7DecadeStem: synthRes.body.d7Temporal?.decadeStem ?? null
        }
      },
      frontendReadingLayers: {
        menhThanCucReady: Boolean(menhThanModel && !menhThanModel.held && menhThanModel.cucLabel),
        formationPeersCount: formationModel?.releasedPeers?.length ?? 0,
        temporalLayerReady: Boolean(temporalModel && temporalModel.luuThaiTue),
        controlledSummaryThemesCount: controlledSummary?.thematicBuckets?.length ?? 0
      }
    };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

/**
 * P8A-05: Reproduce one concrete example per observed failure cause across all 7 categories.
 * Strictly private diagnostics (never exposed in public responses).
 */
export function buildFailureTaxonomyExamples({ entries, outcomeBytes, palaceBySlot, traceStatusCounts }) {
  defaultV3Release.warm();
  const examples = {};

  // 1. missing_evidence: dual-major asymmetric pair or derived-only major cell where explicit clause is absent
  // Find first clean_derived_rule (code 1) in corpus
  for (let i = 0; i < entries.length; i += 1) {
    for (let s = 0; s < 14; s += 1) {
      if (outcomeBytes[i * 14 + s] === 1) {
        examples.missing_evidence = {
          cause: 'missing_evidence',
          corpusId: entries[i].id,
          input: entries[i].input,
          selection: { starId: MAJOR_STAR_ORDER[s], palaceId: palaceBySlot[i * 14 + s] },
          observedOutcome: 'clean_released_derived_rule',
          explanation: 'No explicit classical clause matches or exists for this major cell; served via Level-C major derived_rule fallback (MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01).'
        };
        break;
      }
    }
    if (examples.missing_evidence) break;
  }

  // 2. condition_mismatch: no_applicable (code 5) where authorized units exist in cell but predicates evaluate DOES_NOT_APPLY / EXCLUDED
  for (let i = 0; i < entries.length; i += 1) {
    for (let s = 0; s < 14; s += 1) {
      if (outcomeBytes[i * 14 + s] === 5 && PRIORITY_PALACE_SET.has(palaceBySlot[i * 14 + s])) {
        examples.condition_mismatch = {
          cause: 'condition_mismatch',
          corpusId: entries[i].id,
          input: entries[i].input,
          selection: { starId: MAJOR_STAR_ORDER[s], palaceId: palaceBySlot[i * 14 + s] },
          observedOutcome: 'no_applicable',
          explanation: 'Authorized explicit unit(s) exist for this priority-palace cell, but chart conditions evaluate convention-free DOES_NOT_APPLY or EXCLUDED (e.g. co-host/brightness/supporting prerequisite unmet).'
        };
        break;
      }
    }
    if (examples.condition_mismatch) break;
  }

  // 3. unknown_operand: not_evaluable (code 6) on Tai Bach (historically dominated by unresolved operands)
  for (let i = 0; i < entries.length; i += 1) {
    for (let s = 0; s < 14; s += 1) {
      if (outcomeBytes[i * 14 + s] === 6 && palaceBySlot[i * 14 + s] === 'tai_bach') {
        const cast = normalizedChartCastOf({ name: '', ...entries[i].input });
        const identified = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', {
          starId: MAJOR_STAR_ORDER[s],
          palaceId: 'tai_bach'
        });
        examples.unknown_operand = {
          cause: 'unknown_operand',
          corpusId: entries[i].id,
          input: entries[i].input,
          selection: { starId: MAJOR_STAR_ORDER[s], palaceId: 'tai_bach' },
          observedOutcome: 'not_evaluable',
          undeterminedUnits: identified.undetermined.map((u) => u.unitId),
          explanation: 'Unit evaluates UNRESOLVED/NOT_EVALUABLE due to an unsupported/leftUnresolved predicate operand or unlifted convention on this chart.'
        };
        break;
      }
    }
    if (examples.unknown_operand) break;
  }

  // 4. disputed_rule: Rule-E CONTESTED peer (e.g. Pha Quan at Menh :25..:28 or released_with_undetermined_peers code 4)
  for (let i = 0; i < entries.length; i += 1) {
    const sIdx = MAJOR_STAR_ORDER.indexOf('pha_quan');
    if (palaceBySlot[i * 14 + sIdx] === 'menh') {
      const cast = normalizedChartCastOf({ name: '', ...entries[i].input });
      const identified = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', {
        starId: 'pha_quan',
        palaceId: 'menh'
      });
      const hasContestedPhaQuan = identified.undetermined.some((u) => /^P2M3:pha_quan:menh:2[5-8]$/.test(u.unitId));
      if (hasContestedPhaQuan) {
        examples.disputed_rule = {
          cause: 'disputed_rule',
          corpusId: entries[i].id,
          input: entries[i].input,
          selection: { starId: 'pha_quan', palaceId: 'menh' },
          observedOutcome: identified.response.availability,
          undeterminedFlag: identified.response.undetermined,
          undeterminedUnits: identified.undetermined.map((u) => u.unitId),
          explanation: 'Rule-E CONTESTED collision between positive OD-PP-1 r2 Phá Quân × Mệnh unit and opposing same-chapter J2 LIVE_PEER verse; held in undetermined pending typed CONTESTED disclosure contract.'
        };
        break;
      }
    }
  }

  // 5. calendar_hold: real BOUNDARY_UNCERTAIN control date
  const calCtrl = CALENDAR_UNCERTAIN_CONTROLS[0];
  const calConv = convertB3({ year: calCtrl.year, month: calCtrl.month, day: calCtrl.day });
  const calResp = defaultV3Release.interpret(calCtrl, { starId: 'tu_vi', palaceId: 'menh' });
  const calChartResp = releasedChartReadings(calCtrl, defaultV3Release);
  examples.calendar_hold = {
    cause: 'calendar_hold',
    controlId: calCtrl.id,
    input: { year: calCtrl.year, month: calCtrl.month, day: calCtrl.day, hour: calCtrl.hour, gender: calCtrl.gender },
    calendarCertainty: calConv.calendar.certainty,
    calendarReason: calConv.calendar.reason,
    selectionAvailability: calResp.availability,
    chartAvailability: calChartResp.availability,
    explanation: 'Civil date falls in a B3 BOUNDARY_UNCERTAIN span; V3 selection /2 and chart /2 fail closed to not_evaluable.'
  };

  // 6. response_limit: verify route caps (8 KiB request, 64 KiB selection, 256 KiB chart)
  const sampleChartResp = releasedChartReadings(entries[0].input, defaultV3Release);
  const sampleChartBytes = Buffer.byteLength(JSON.stringify(sampleChartResp), 'utf8');
  const observedBudgetExceeded = traceStatusCounts?.get?.('RESPONSE_BUDGET_EXCEEDED') ?? 0;
  examples.response_limit = {
    cause: 'response_limit',
    caps: { requestBytes: 8192, selectionResponseBytes: 65536, chartResponseBytes: 262144, temporalSurfaceBytes: 131072 },
    observedSampleChartBytes: sampleChartBytes,
    observedBudgetExceededIn10kCorpus: observedBudgetExceeded,
    explanation: `Observed ${observedBudgetExceeded} selection budget exceedances across the 10,000-chart corpus; response_limit fails closed to not_evaluable (RESPONSE_BUDGET_EXCEEDED) without truncating prose when exceeded.`
  };

  // 7. ui_omission: chart /2 groups non-chinh_tinh into supportingSummary counts (no inline paragraphs) and withholds chart-level formations/synthesis; UI requires explicit star click or /api/v3/structural-synthesis
  const samplePalaces = sampleChartResp.palaces ?? [];
  const totalSupportingInSummary = samplePalaces.reduce((s, p) => s + (p.supportingSummary?.releasedCount ?? 0), 0);
  examples.ui_omission = {
    cause: 'ui_omission',
    corpusId: entries[0].id,
    input: entries[0].input,
    chartRouteFormations: sampleChartResp.formations?.availability ?? null,
    chartRouteSynthesis: sampleChartResp.synthesis?.availability ?? null,
    supportingSummaryReleasedCount: totalSupportingInSummary,
    explanation: 'POST /api/released-interpretations/v3/chart intentionally withholds chart-level formations/synthesis and summarizes supporting stars via counts/regimes only; UI renders supporting prose on demand via selection /2 and structural geometry via /api/v3/structural-synthesis.'
  };

  return examples;
}

/**
 * Runs separate calendar-uncertain and invalid-input control verification.
 */
export function evaluateSeparateControls() {
  defaultV3Release.warm();

  const calendarUncertainResults = CALENDAR_UNCERTAIN_CONTROLS.map((ctrl) => {
    const conv = convertB3({ year: ctrl.year, month: ctrl.month, day: ctrl.day });
    const sel = defaultV3Release.interpret(ctrl, { starId: 'tu_vi', palaceId: 'menh' });
    const chart = releasedChartReadings(ctrl, defaultV3Release);
    return {
      id: ctrl.id,
      date: `${ctrl.year}-${String(ctrl.month).padStart(2, '0')}-${String(ctrl.day).padStart(2, '0')}`,
      certainty: conv.ok ? conv.calendar.certainty : 'ERROR',
      reason: conv.ok ? conv.calendar.reason : conv.code,
      selectionAvailability: sel.availability,
      chartAvailability: chart.availability,
      failClosedOk: conv.ok && conv.calendar.certainty === 'BOUNDARY_UNCERTAIN' && sel.availability === 'not_evaluable' && chart.availability === 'not_evaluable'
    };
  });

  const invalidInputResults = INVALID_INPUT_CONTROLS.map((ctrl) => {
    const parsed = validateChartInput(ctrl.input);
    const codeMatch = ctrl.expectedCode === null ? !parsed.code : parsed.code === ctrl.expectedCode;
    return {
      id: ctrl.id,
      rejected: !parsed.ok,
      code: parsed.code ?? null,
      expectedCode: ctrl.expectedCode,
      ok: !parsed.ok && codeMatch
    };
  });

  const rareWitnessResults = RARE_WITNESSES.map((w) => {
    const conv = convertB3({ year: w.year, month: w.month, day: w.day });
    const cast = normalizedChartCastOf({ name: '', year: w.year, month: w.month, day: w.day, hour: w.hour, gender: w.gender });
    const chartResp = releasedChartReadings(w, defaultV3Release);
    return {
      id: w.id,
      note: w.note,
      certainty: conv.ok ? conv.calendar.certainty : 'ERROR',
      castOk: Boolean(cast?.chart?.ok),
      chartAvailability: chartResp.availability,
      renderedReadings: (chartResp.palaces ?? []).reduce((s, p) => s + (p.readings?.length ?? 0), 0)
    };
  });

  return {
    calendarUncertain: {
      total: calendarUncertainResults.length,
      allFailClosed: calendarUncertainResults.every((r) => r.failClosedOk),
      items: calendarUncertainResults
    },
    invalidInputs: {
      total: invalidInputResults.length,
      allRejectedAsExpected: invalidInputResults.every((r) => r.ok),
      items: invalidInputResults
    },
    rareWitnesses: {
      total: rareWitnessResults.length,
      items: rareWitnessResults
    }
  };
}

/**
 * Paired comparison of two Phase 8 evaluation runs on identical corpus inputs (P8A-06).
 * Computes exact placement-level transitions, percentage-point deltas, chart-grouped 95% CIs,
 * and evaluates the Phase 8 proposed success gate.
 */
export function comparePhase8Runs(baseDoc, candidateDoc, { entries = null, splitFilter = null } = {}) {
  if (baseDoc.corpus.manifestSha256 !== candidateDoc.corpus.manifestSha256) {
    throw new Error(`Corpus manifest mismatch: base=${baseDoc.corpus.manifestSha256} vs candidate=${candidateDoc.corpus.manifestSha256}`);
  }
  const MAX_INFLATE_BYTES = 2 * 1024 * 1024;
  const baseBytes = zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  const candBytes = zlib.inflateSync(Buffer.from(candidateDoc.pairedOutcomeVector.deflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES });
  if (baseBytes.length !== candBytes.length) {
    throw new Error(`Outcome vector length mismatch: ${baseBytes.length} !== ${candBytes.length}`);
  }
  const chartCount = baseBytes.length / 14;
  if (!Number.isInteger(chartCount)) {
    throw new Error(`Outcome vector length ${baseBytes.length} is not divisible by 14`);
  }

  const corpusEntries = splitFilter
    ? (entries ?? generatePhase8Corpus({
      size: baseDoc.corpus.size,
      seed: baseDoc.corpus.seed,
      splitSeed: baseDoc.corpus.splitSeed
    }).entries)
    : entries;

  const palaceBySlot = baseDoc.pairedOutcomeVector.palaceIndexDeflateBase64
    ? zlib.inflateSync(Buffer.from(baseDoc.pairedOutcomeVector.palaceIndexDeflateBase64, 'base64'), { maxOutputLength: MAX_INFLATE_BYTES })
    : null;
  if (!palaceBySlot || palaceBySlot.length !== baseBytes.length) {
    throw new Error('Missing or invalid palaceIndexDeflateBase64 in baseDoc');
  }

  // Primary clean hit: non-empty released response with undetermined=false (codes 0..3).
  // Separately track explicit-only clean hits (code 0) so derived_rule/fallback gains never masquerade as explicit hits.
  const isClean = (c) => c >= 0 && c <= 3;
  const isExplicitClean = (c) => c === 0;

  const mkGroup = () => ({
    attempted: 0,
    baseClean: 0,
    candClean: 0,
    baseExplicitClean: 0,
    candExplicitClean: 0,
    gains: 0,
    losses: 0,
    explicitGains: 0,
    explicitLosses: 0,
    unchangedClean: 0,
    unchangedNonClean: 0,
    baseErrors: 0,
    candErrors: 0,
    chartDiffs: []
  });

  const overall = mkGroup();
  const priority4 = mkGroup();
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, mkGroup()]));

  for (let i = 0; i < chartCount; i += 1) {
    if (splitFilter && corpusEntries[i].split !== splitFilter) continue;
    let chartOverallDiff = 0;
    let chartP4Diff = 0;
    let chartP4Attempted = 0;
    const chartPalaceDiff = new Int8Array(12);
    const chartPalaceAttempted = new Uint8Array(12);

    for (let s = 0; s < 14; s += 1) {
      const slot = i * 14 + s;
      const b = baseBytes[slot];
      const c = candBytes[slot];
      const pIdx = palaceBySlot[slot];
      const pId = pIdx < PALACE_FUNCTION_ORDER.length ? PALACE_FUNCTION_ORDER[pIdx] : null;
      const bClean = isClean(b) ? 1 : 0;
      const cClean = isClean(c) ? 1 : 0;
      const diff = cClean - bClean;
      const bExp = isExplicitClean(b) ? 1 : 0;
      const cExp = isExplicitClean(c) ? 1 : 0;
      const expDiff = cExp - bExp;

      const record = (g) => {
        g.attempted += 1;
        g.baseClean += bClean;
        g.candClean += cClean;
        g.baseExplicitClean += bExp;
        g.candExplicitClean += cExp;
        if (diff === 1) g.gains += 1;
        else if (diff === -1) g.losses += 1;
        else if (bClean === 1) g.unchangedClean += 1;
        else g.unchangedNonClean += 1;
        if (expDiff === 1) g.explicitGains += 1;
        else if (expDiff === -1) g.explicitLosses += 1;
        if (b === 8) g.baseErrors += 1;
        if (c === 8) g.candErrors += 1;
      };

      record(overall);
      chartOverallDiff += diff;
      if (pId) {
        record(byPalace[pId]);
        chartPalaceDiff[pIdx] += diff;
        chartPalaceAttempted[pIdx] += 1;
        if (PRIORITY_PALACE_SET.has(pId)) {
          record(priority4);
          chartP4Diff += diff;
          chartP4Attempted += 1;
        }
      }
    }

    overall.chartDiffs.push({ diff: chartOverallDiff, m: 14 });
    if (chartP4Attempted > 0) priority4.chartDiffs.push({ diff: chartP4Diff, m: chartP4Attempted });
    for (let pIdx = 0; pIdx < 12; pIdx += 1) {
      if (chartPalaceAttempted[pIdx] > 0) {
        byPalace[PALACE_FUNCTION_ORDER[pIdx]].chartDiffs.push({
          diff: chartPalaceDiff[pIdx],
          m: chartPalaceAttempted[pIdx]
        });
      }
    }
  }

  // Ratio estimator cluster-robust variance across charts for delta_pp = 100 * sum(d_i) / sum(m_i)
  const summarizeGroup = (g) => {
    const n = g.chartDiffs.length;
    const baseRate = g.attempted ? g.baseClean / g.attempted : 0;
    const candRate = g.attempted ? g.candClean / g.attempted : 0;
    const delta = candRate - baseRate;
    let se = 0;
    if (n > 1 && g.attempted > 0) {
      const mBar = g.attempted / n;
      let sumSq = 0;
      for (const { diff, m } of g.chartDiffs) {
        const resid = diff - delta * m;
        sumSq += resid * resid;
      }
      const varDelta = (n / ((n - 1) * (n * mBar) * (n * mBar))) * sumSq;
      se = Math.sqrt(Math.max(0, varDelta));
    }
    const deltaPp = Number((delta * 100).toFixed(3));
    const sePp = Number((se * 100).toFixed(3));
    const explicitDeltaPp = g.attempted
      ? Number((((g.candExplicitClean - g.baseExplicitClean) / g.attempted) * 100).toFixed(3))
      : 0;
    return {
      attempted: g.attempted,
      chartsIncluded: n,
      baseClean: g.baseClean,
      candClean: g.candClean,
      baseExplicitClean: g.baseExplicitClean,
      candExplicitClean: g.candExplicitClean,
      baseRatePct: pct(g.baseClean, g.attempted),
      candRatePct: pct(g.candClean, g.attempted),
      gains: g.gains,
      losses: g.losses,
      netGain: g.gains - g.losses,
      explicitGains: g.explicitGains,
      explicitLosses: g.explicitLosses,
      explicitDeltaPp,
      unchangedClean: g.unchangedClean,
      unchangedNonClean: g.unchangedNonClean,
      deltaPp,
      clusterSePp: sePp,
      ci95LowPp: Number(((delta - 1.96 * se) * 100).toFixed(3)),
      ci95HighPp: Number(((delta + 1.96 * se) * 100).toFixed(3)),
      baseErrors: g.baseErrors,
      candErrors: g.candErrors
    };
  };

  const overallSummary = summarizeGroup(overall);
  const priority4Summary = summarizeGroup(priority4);
  const palaceSummaries = Object.fromEntries(
    PALACE_FUNCTION_ORDER.map((p) => [p, summarizeGroup(byPalace[p])])
  );

  const palacesWithNetLoss = PALACE_FUNCTION_ORDER.filter((p) => palaceSummaries[p].netGain < 0);
  const palacesWithAnyLoss = PALACE_FUNCTION_ORDER.filter((p) => palaceSummaries[p].losses > 0);
  const errorsIncreased = overallSummary.candErrors > overallSummary.baseErrors;
  const gatePass =
    priority4Summary.netGain > 0 &&
    priority4Summary.ci95LowPp > 0 &&
    palacesWithAnyLoss.length === 0 &&
    !errorsIncreased;

  let verdict = 'INCONCLUSIVE';
  if (gatePass) verdict = 'PASS';
  else if (palacesWithAnyLoss.length > 0 || errorsIncreased || priority4Summary.netGain < 0) verdict = 'REGRESSION';
  else if (priority4Summary.netGain === 0) verdict = 'NO_CHANGE';

  return {
    splitFilter: splitFilter ?? 'all',
    manifestSha256: baseDoc.corpus.manifestSha256,
    overall: overallSummary,
    priority4Combined: priority4Summary,
    byPalace: palaceSummaries,
    proposedSuccessGate: {
      priority4PositiveNetGain: priority4Summary.netGain > 0,
      priority4Ci95StrictlyPositive: priority4Summary.ci95LowPp > 0,
      palacesWithNetLoss,
      palacesWithAnyLoss,
      errorsIncreased,
      verdict
    }
  };
}

/**
 * Evaluates the full corpus across worker threads and produces the complete Phase 8A baseline document.
 */
export async function runPhase8Baseline({
  size = DEFAULT_CORPUS_SIZE,
  seed = CORPUS_SEED,
  splitSeed = SPLIT_SEED,
  workers = Math.min(8, Math.max(1, Math.floor(os.cpus().length / 2))),
  includeJourneyTrace = true
} = {}) {
  const { entries, manifest } = generatePhase8Corpus({ size, seed, splitSeed });

  const releaseRelPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
  const ledgerRelPath = 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
  const scope007RelPath = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json';
  const coverageMatrixRelPath = 'docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md';

  const releaseDoc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, releaseRelPath), 'utf8'));
  const fallbackEligibleCellKeys = detectFallbackEligibleSupportingCells(releaseDoc);

  // Fan out slices across workers in deterministic index order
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

  const undeterminedUnitCounts = new Map();
  const traceStatusCounts = new Map();
  const servedUnitHitCounts = new Map();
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

  for (const res of workerResults) {
    const baseSlot = res.start * 14;
    outcomeBytes.set(res.outcomeBytes, baseSlot);
    for (let k = 0; k < res.palaceBySlot.length; k += 1) {
      const pId = res.palaceBySlot[k];
      palaceBySlot[baseSlot + k] = pId;
      palaceIndexBytes[baseSlot + k] = palaceIdToIndex.get(pId) ?? 255;
    }
    for (const [u, c] of Object.entries(res.undeterminedUnitCounts)) {
      undeterminedUnitCounts.set(u, (undeterminedUnitCounts.get(u) ?? 0) + c);
    }
    for (const [ts, c] of Object.entries(res.traceStatusCounts)) {
      traceStatusCounts.set(ts, (traceStatusCounts.get(ts) ?? 0) + c);
    }
    for (const [u, c] of Object.entries(res.servedUnitHitCounts)) {
      servedUnitHitCounts.set(u, (servedUnitHitCounts.get(u) ?? 0) + c);
    }
    for (const key of ['attempts', 'explicitClean', 'derivedFallbackClean', 'derivedRuleClean', 'formationOnlyClean', 'releasedUndetermined', 'noApplicable', 'notEvaluable', 'noneReleased', 'error']) {
      supportingFallback[key] += res.supportingFallbackStats[key];
    }
  }
  const supSum = supportingFallback.explicitClean + supportingFallback.derivedFallbackClean + supportingFallback.derivedRuleClean + supportingFallback.formationOnlyClean + supportingFallback.releasedUndetermined + supportingFallback.noApplicable + supportingFallback.notEvaluable + supportingFallback.noneReleased + supportingFallback.error;
  if (supSum !== supportingFallback.attempts) {
    throw new Error(`Supporting fallback denominator mismatch: sum=${supSum} !== attempts=${supportingFallback.attempts}`);
  }

  // Aggregate buckets
  const overall = emptyBucket();
  const priority4 = emptyBucket();
  const bySplit = { dev: emptyBucket(), holdout: emptyBucket() };
  const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyBucket()]));
  const byPalaceDev = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyBucket()]));
  const byPalaceHoldout = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, emptyBucket()]));
  const byStar = Object.fromEntries(MAJOR_STAR_ORDER.map((s) => [s, emptyBucket()]));
  const byGender = { '1': emptyBucket(), '-1': emptyBucket() };
  const byHour = Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), emptyBucket()]));
  const byEra = Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, emptyBucket()]));
  const byCell = new Map();
  for (const p of PALACE_FUNCTION_ORDER) {
    for (const s of MAJOR_STAR_ORDER) {
      byCell.set(`${s}|${p}`, emptyBucket());
    }
  }

  let chartsWithAtLeastOneCleanHit = 0;
  let devChartsWithAtLeastOneCleanHit = 0;
  let holdoutChartsWithAtLeastOneCleanHit = 0;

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
      addCode(bySplit[entry.split], code);
      addCode(byStar[starId], code);
      addCode(byGender[String(entry.input.gender)], code);
      addCode(byHour[String(entry.input.hour)], code);
      addCode(byEra[entry.era], code);
      if (pId && byPalace[pId]) {
        addCode(byPalace[pId], code);
        if (entry.split === 'dev') addCode(byPalaceDev[pId], code);
        else addCode(byPalaceHoldout[pId], code);
        if (PRIORITY_PALACE_SET.has(pId)) addCode(priority4, code);
        addCode(byCell.get(`${starId}|${pId}`), code);
      }
    }
    if (chartHasClean) {
      chartsWithAtLeastOneCleanHit += 1;
      if (entry.split === 'dev') devChartsWithAtLeastOneCleanHit += 1;
      else holdoutChartsWithAtLeastOneCleanHit += 1;
    }
  }

  const finalizedCells = Object.fromEntries(
    [...byCell.entries()].map(([k, b]) => [k, finalizeBucket(b)])
  );

  // Reconcile the 72 historical zero-hit cells from COVERAGE_MATRIX.md
  const historical = parseHistoricalZeroHitCells();
  const historicalZeroHitReconciliation = historical.zeroHitCells.map((row) => {
    const live = finalizedCells[row.cellKey];
    return {
      palaceId: row.palaceId,
      starId: row.starId,
      historicalApplies144: row.historicalApplies,
      historicalNoApplicable144: row.historicalNoApplicable,
      historicalNotEvaluable144: row.historicalNotEvaluable,
      corpusAttempted: live.attempted,
      corpusCleanReleased: live.clean_released,
      corpusCleanRatePct: live.cleanRatePct,
      corpusReleasedUndetermined: live.released_with_undetermined_peers,
      corpusNoApplicable: live.no_applicable,
      corpusNotEvaluable: live.not_evaluable,
      statusChange: live.clean_released > 0 ? 'NOW_NON_ZERO_CLEAN' : (live.released_with_undetermined_peers > 0 ? 'UNDETERMINED_ONLY' : 'STILL_ZERO_CLEAN')
    };
  });

  const historicalZeroSummary = {
    historicalZeroHitCount: historicalZeroHitReconciliation.length,
    nowNonZeroClean: historicalZeroHitReconciliation.filter((r) => r.statusChange === 'NOW_NON_ZERO_CLEAN').length,
    undeterminedOnly: historicalZeroHitReconciliation.filter((r) => r.statusChange === 'UNDETERMINED_ONLY').length,
    stillZeroClean: historicalZeroHitReconciliation.filter((r) => r.statusChange === 'STILL_ZERO_CLEAN').length
  };

  // Top undetermined units overall and per priority palace
  const topUndeterminedUnits = [...undeterminedUnitCounts.entries()]
    .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))
    .slice(0, 25)
    .map(([unitId, count]) => ({ unitId, count }));

  // Frozen priority ranking & pre-edit per-palace targets (P8A-06)
  const palaceFinal = Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, finalizeBucket(byPalace[p])]));
  const priorityRanking = [
    {
      rank: 1,
      cohortId: 'P8B-COHORT-TAI-BACH',
      taskId: 'P8B-02',
      palaceId: 'tai_bach',
      affectedNotEvaluable: palaceFinal.tai_bach.not_evaluable,
      affectedNoApplicable: palaceFinal.tai_bach.no_applicable,
      baselineCleanRatePct: palaceFinal.tai_bach.cleanRatePct,
      readerImpact: 'HIGH (Priority Palace #2: wealth/financial decisions)',
      evidenceReadiness: 'High — J2 Tai Bach clauses already indexed; diagnose top unknown operands vs missing clauses first'
    },
    {
      rank: 2,
      cohortId: 'P8B-COHORT-QUAN-LOC',
      taskId: 'P8B-03',
      palaceId: 'quan_loc',
      affectedNotEvaluable: palaceFinal.quan_loc.not_evaluable,
      affectedNoApplicable: palaceFinal.quan_loc.no_applicable,
      baselineCleanRatePct: palaceFinal.quan_loc.cleanRatePct,
      readerImpact: 'HIGH (Priority Palace #3: career/vocation)',
      evidenceReadiness: 'High — separate valid negative results from missing J2 Quan Loc solo/co-host clauses'
    },
    {
      rank: 3,
      cohortId: 'P8B-COHORT-PHU-THE',
      taskId: 'P8B-04',
      palaceId: 'phu_the',
      affectedNotEvaluable: palaceFinal.phu_the.not_evaluable,
      affectedNoApplicable: palaceFinal.phu_the.no_applicable,
      baselineCleanRatePct: palaceFinal.phu_the.cleanRatePct,
      readerImpact: 'HIGH (Priority Palace #4: marriage/partnership + Wave 8D pilot)',
      evidenceReadiness: 'High — Wave 13 pure-J2 additions landed; audit reciprocal co-hosts & Menh/Phuc Duc interactions'
    },
    {
      rank: 4,
      cohortId: 'P8B-COHORT-MENH',
      taskId: 'P8B-01',
      palaceId: 'menh',
      affectedNotEvaluable: palaceFinal.menh.not_evaluable,
      affectedNoApplicable: palaceFinal.menh.no_applicable,
      baselineCleanRatePct: palaceFinal.menh.cleanRatePct,
      readerImpact: 'HIGH (Priority Palace #1: core identity)',
      evidenceReadiness: 'High — 5 non-symmetric dual-major pairs + 2 dead major units (thai_duong:02a, that_sat:02) + 4 Rule-E CONTESTED Pha Quan units'
    },
    {
      rank: 5,
      cohortId: 'P8C-COHORT-FORMATIONS',
      taskId: 'P8C-01..P8C-05',
      palaceId: 'chart_wide',
      affectedNotEvaluable: 0,
      affectedNoApplicable: 0,
      baselineCleanRatePct: null,
      readerImpact: 'HIGH (22 registered P3 formations, lifecycle transitions, Tu Hoa / Tuan-Triet interactions)',
      evidenceReadiness: 'High — all 22 registered units & 86+ lifecycle specs already on main'
    },
    {
      rank: 6,
      cohortId: 'P8B-COHORT-SECONDARY-8',
      taskId: 'P8B-05',
      palaceId: 'tu_tuc,huynh_de,no_boc,phu_mau,phuc_duc,dien_trach,thien_di,tat_ach',
      affectedNotEvaluable: ['tu_tuc', 'huynh_de', 'no_boc', 'phu_mau', 'phuc_duc', 'dien_trach', 'thien_di', 'tat_ach'].reduce((s, p) => s + palaceFinal[p].not_evaluable, 0),
      affectedNoApplicable: ['tu_tuc', 'huynh_de', 'no_boc', 'phu_mau', 'phuc_duc', 'dien_trach', 'thien_di', 'tat_ach'].reduce((s, p) => s + palaceFinal[p].no_applicable, 0),
      baselineCleanRatePct: null,
      readerImpact: 'MEDIUM-HIGH (Tu Tuc and Huynh De lowest baseline clean rates)',
      evidenceReadiness: 'Medium — triage ranked gaps, Cu Mon Tu Tuc & Loc Ton Dien Trach holds'
    }
  ];

  const sourceSha = execFileSync('git', ['-C', REPO_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const journeyTrace = includeJourneyTrace ? await runEndToEndJourneyTrace() : null;
  const failureTaxonomy = buildFailureTaxonomyExamples({ entries, outcomeBytes, palaceBySlot, traceStatusCounts });
  const separateControls = evaluateSeparateControls();

  const deflateBase64 = zlib.deflateSync(Buffer.from(outcomeBytes), { level: 9 }).toString('base64');
  const palaceIndexDeflateBase64 = zlib.deflateSync(Buffer.from(palaceIndexBytes), { level: 9 }).toString('base64');
  const outcomeVectorSha256 = sha256Text(deflateBase64);

  const liveV3Sha = sha256LfFile(releaseRelPath);
  const liveLedgerSha = sha256LfFile(ledgerRelPath);
  const planV3Sha = '2af76b79e7bc19d9cba648cf08896d5609eaa2d0eedcbb7afdada0e48f4aa3e2';
  const planLedgerSha = '269851831c40b9e730b110567501318500d05f885ecc3613966d7e646589448a';
  const artifactDriftSincePlanSha = (liveV3Sha === planV3Sha && liveLedgerSha === planLedgerSha)
    ? 'NONE (v3-release.v1.json and ai-release-ledger.json digests identical to 537806fc baseline)'
    : `CHANGED (v3Release=${liveV3Sha.slice(0, 12)}, aiLedger=${liveLedgerSha.slice(0, 12)})`;
  const releasedCount = releaseDoc.candidates.filter((c) => c.publication === 'released').length;
  const withheldCount = releaseDoc.candidates.filter((c) => c.publication !== 'released').length;
  const servableCount = releasedCount - DEAD_MAJOR_UNIT_ALLOWLIST.length - RULE_E_CONTESTED_HELD_MAJOR_UNITS.length;

  const baselineCore = {
    schema: PHASE8_BASELINE_SCHEMA,
    baseline: {
      sourceSha,
      startingPlanSha: '537806fc60800eb61a31fe71bc0b76ee848c1236',
      artifactDriftSincePlanSha,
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
      existingCoverageChecks: {
        empiricalMatrix144: { totalPlacements: 2016, applied: 308, noApplicable: 916, notEvaluable: 792, zeroHitCells: 72 },
        wave13Reachability: { layouts: 144, sampledCharts: 1536, releasedEvaluations: 353, clean: 311, undetermined: 42, symmetricDualMajorPairs: '19/24' }
      },
      artifactDigestsLfSha256: {
        v3Release: liveV3Sha,
        aiLedger: liveLedgerSha,
        scope007Authority: sha256LfFile(scope007RelPath),
        coverageMatrix: sha256LfFile(coverageMatrixRelPath)
      },
      releaseSchemaVersion: releaseDoc.schema,
      policyVersion: releaseDoc.policy ?? null
    },
    corpus: {
      seed,
      splitSeed,
      size,
      manifestSha256: manifest.digests.manifestSha256,
      devCharts: manifest.splitIntegrity.devCharts,
      holdoutCharts: manifest.splitIntegrity.holdoutCharts,
      overlappingGroupCount: manifest.splitIntegrity.overlappingGroupCount
    },
    metrics: {
      overall: finalizeBucket(overall),
      priority4Combined: finalizeBucket(priority4),
      chartsWithAtLeastOneCleanHit: {
        all: chartsWithAtLeastOneCleanHit,
        allPct: pct(chartsWithAtLeastOneCleanHit, entries.length),
        dev: devChartsWithAtLeastOneCleanHit,
        devPct: pct(devChartsWithAtLeastOneCleanHit, manifest.splitIntegrity.devCharts),
        holdout: holdoutChartsWithAtLeastOneCleanHit,
        holdoutPct: pct(holdoutChartsWithAtLeastOneCleanHit, manifest.splitIntegrity.holdoutCharts)
      },
      supportingDerivedFallback: {
        ...supportingFallback,
        explicitCleanRatePct: pct(supportingFallback.explicitClean, supportingFallback.attempts),
        derivedFallbackRatePct: pct(supportingFallback.derivedFallbackClean, supportingFallback.attempts)
      },
      bySplit: {
        dev: finalizeBucket(bySplit.dev),
        holdout: finalizeBucket(bySplit.holdout)
      },
      byPalace: palaceFinal,
      byPalaceDev: Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, finalizeBucket(byPalaceDev[p])])),
      byPalaceHoldout: Object.fromEntries(PALACE_FUNCTION_ORDER.map((p) => [p, finalizeBucket(byPalaceHoldout[p])])),
      byStar: Object.fromEntries(MAJOR_STAR_ORDER.map((s) => [s, finalizeBucket(byStar[s])])),
      byGender: {
        '1': finalizeBucket(byGender['1']),
        '-1': finalizeBucket(byGender['-1'])
      },
      byHour: Object.fromEntries(CANONICAL_HOURS.map((h) => [String(h), finalizeBucket(byHour[String(h)])])),
      byEra: Object.fromEntries(ERA_BUCKETS.map((e) => [e.id, finalizeBucket(byEra[e.id])])),
      byCell: finalizedCells
    },
    historicalZeroHitSummary: historicalZeroSummary,
    historicalZeroHitCells: historicalZeroHitReconciliation,
    diagnosticsPrivate: {
      traceStatusCounts: Object.fromEntries([...traceStatusCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
      uniqueServedUnitIdsHitCount: servedUnitHitCounts.size,
      topServedUnits: [...servedUnitHitCounts.entries()].sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0])).slice(0, 15).map(([unitId, count]) => ({ unitId, count })),
      topUndeterminedUnits,
      failureTaxonomy
    },
    separateControls,
    endToEndJourneyTrace: journeyTrace,
    comparisonProtocol: {
      holdoutReservedForIntegratedEvaluation: true,
      priorityPalaces: [...PRIORITY_PALACES],
      preEditPerPalaceTargets: Object.fromEntries(
        PALACE_FUNCTION_ORDER.map((p) => [
          p,
          {
            baselineCleanRatePct: palaceFinal[p].cleanRatePct,
            targetRule: PRIORITY_PALACE_SET.has(p)
              ? 'positive_paired_gain_no_regression'
              : 'non_regression_zero_unexplained_loss'
          }
        ])
      ),
      proposedSuccessGate: {
        priority4CombinedPositivePairedCleanHitChange: true,
        zeroUnexplainedLossInAnyPalace: true,
        zeroNewUnauthorizedOutput: true,
        zeroNewlyHiddenErrors: true
      },
      firstBoundedCases: {
        wave8B: ['P8B-01 (Menh 5 non-symmetric dual-major pairs + 2 dead major units)', 'P8B-02 (Tai Bach top unknown operands in 113/168 historical not-evaluable placements)'],
        wave8C: ['P8C-01 (22 registered P3 formation 4-stage source/detector/presentation/release inventory)', 'P8C-02 (Thanh/Pha/Bien/Cuu Giai single-condition near-miss & unknown witnesses)']
      },
      priorityRanking,
      exactRerunSteps: [
        'node scripts/evaluation/evaluatePhase8.mjs --check',
        'node scripts/release/check-v3-reachability.mjs --check',
        'node scripts/release/check-v3-prose-hygiene.mjs --strict',
        'node backend/scripts/buildV3Release.mjs --check'
      ]
    },
    pairedOutcomeVector: {
      encoding: 'zlib-deflate-base64-uint8',
      slots: totalSlots,
      outcomeVectorSha256,
      deflateBase64,
      palaceIndexDeflateBase64
    }
  };

  const deterministicDigest = sha256Text(JSON.stringify({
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
 * Formats the concise human-readable PHASE8A_BASELINE_REPORT.md.
 */
export function formatBaselineMarkdown(manifest, baselineDoc) {
  const b = baselineDoc.baseline;
  const m = baselineDoc.metrics;
  const lines = [
    '# Phase 8A — Frozen Chart-Level Baseline Report (`P8A-01`–`P8A-06`)',
    '',
    '> GENERATED by `node scripts/evaluation/evaluatePhase8.mjs --write-baseline`. Read-only measurement artifact; authorizes no new release, domain adoption, or deployment.',
    '',
    '## 1. Frozen Baseline Snapshot (`P8A-01`)',
    '',
    `- **Source SHA:** \`${b.sourceSha}\``,
    `- **Starting Plan Checkpoint:** \`${b.startingPlanSha}\` (${b.artifactDriftSincePlanSha})`,
    `- **V3 Inventory:** \`${b.inventory.registered}\` registered, \`${b.inventory.released}\` released, \`${b.inventory.withheld}\` withheld, \`${b.inventory.servable}\` servable (\`${b.inventory.allowlistedDeadMajor.length}\` allowlisted dead + \`${b.inventory.ruleEContestedHeldMajor.length}\` Rule-E CONTESTED-held), \`${b.inventory.runtimeReleasedCount}\` runtime-authorized`,
    `- **Release Schema / Policy:** \`${b.releaseSchemaVersion}\` / \`${b.policyVersion}\``,
    `- **Existing Coverage Checks:** Empirical 144-layout matrix (\`${b.existingCoverageChecks.empiricalMatrix144.applied}/${b.existingCoverageChecks.empiricalMatrix144.totalPlacements}\` applied, \`${b.existingCoverageChecks.empiricalMatrix144.zeroHitCells}\` zero-hit cells); Wave 13 reachability (\`${b.existingCoverageChecks.wave13Reachability.clean}\` clean + \`${b.existingCoverageChecks.wave13Reachability.undetermined}\` undetermined / \`${b.existingCoverageChecks.wave13Reachability.releasedEvaluations}\` released across \`${b.existingCoverageChecks.wave13Reachability.sampledCharts}\` charts, \`${b.existingCoverageChecks.wave13Reachability.symmetricDualMajorPairs}\` symmetric dual-major pairs)`,
    `- **Authority Pins:** \`V3_DOMAIN_AUTHORITY_BASE=${b.authorityPins.V3_DOMAIN_AUTHORITY_BASE}\`, \`V3_DOMAIN_AUTHORITY_V2_BASE=${b.authorityPins.V3_DOMAIN_AUTHORITY_V2_BASE}\` (\`${b.authorityPins.activeDecisionKeyCount}\` active keys)`,
    `- **Artifact LF SHA-256:**`,
    `  - \`v3-release.v1.json\`: \`${b.artifactDigestsLfSha256.v3Release}\``,
    `  - \`ai-release-ledger.json\`: \`${b.artifactDigestsLfSha256.aiLedger}\``,
    `  - \`AUTHORITY_V2.scope-007.json\`: \`${b.artifactDigestsLfSha256.scope007Authority}\``,
    `  - \`COVERAGE_MATRIX.md\`: \`${b.artifactDigestsLfSha256.coverageMatrix}\``,
    `- **Baseline Deterministic Digest:** \`${baselineDoc.deterministicDigest}\``,
    '',
    '## 2. Corpus & Grouped 80/20 Split (`P8A-02`, `P8A-03`)',
    '',
    `- **Generator:** \`${manifest.generator}\` (seed \`${manifest.seed}\`, splitSeed \`${manifest.splitSeed}\`)`,
    `- **Manifest SHA-256:** \`${manifest.digests.manifestSha256}\``,
    `- **Size:** \`${manifest.size}\` unique synthetic \`COMPUTED\` charts (\`0\` personal birth records; \`${manifest.samplingDiagnostics.skippedUncertainDates}\` uncertain dates excluded from headline corpus)`,
    `- **Grouped Split:** \`dev=${manifest.splitIntegrity.devCharts}\` (\`${manifest.splitIntegrity.devPct}%\`, \`${manifest.splitIntegrity.devGroups}\` groups) | \`holdout=${manifest.splitIntegrity.holdoutCharts}\` (\`${manifest.splitIntegrity.holdoutPct}%\`, \`${manifest.splitIntegrity.holdoutGroups}\` groups) | **Overlap = \`${manifest.splitIntegrity.overlappingGroupCount}\`**`,
    `- **Strata Covered:** \`${manifest.coverage.gendersCovered}/2\` genders, \`${manifest.coverage.hoursCovered}/12\` hours, \`${manifest.coverage.stemsCovered}/10\` stems, \`${manifest.coverage.branchesCovered}/12\` branches, \`${manifest.coverage.cucsCovered}/5\` Cục, \`${manifest.coverage.layoutsCovered}/144\` layouts (\`dev=${manifest.splitStrata.dev.layoutsCovered}/144\`, \`holdout=${manifest.splitStrata.holdout.layoutsCovered}/144\`), \`${manifest.coverage.layoutGenderCovered}/288\` layout×gender, \`${manifest.coverage.validJiaziCovered}/60\` valid Jiazi (\`${manifest.missingIntersections.impossibleStemBranchParityPairs}\` opposite-parity impossible), \`${manifest.coverage.jiaziCucCovered}/300\` Jiazi×Cục. **Scale to 50,000 needed: \`${manifest.missingIntersections.scalingTo50kNeeded}\`**.`,
    '',
    '## 3. Headline Chart-Level Outcomes (`P8A-04`)',
    '',
    '| Scope | Attempted | Clean Released | Clean Explicit | Clean Derived Rule | Clean Formation Only | Released w/ Undetermined | No Applicable | Not Evaluable | Error | Clean % |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    `| **Overall (10,000 charts)** | ${m.overall.attempted} | ${m.overall.clean_released} | ${m.overall.clean_explicit} | ${m.overall.clean_derived_rule} | ${m.overall.clean_formation_only} | ${m.overall.released_with_undetermined_peers} | ${m.overall.no_applicable} | ${m.overall.not_evaluable} | ${m.overall.error} | **${m.overall.cleanRatePct}%** |`,
    `| **Priority 4 Palaces Combined** | ${m.priority4Combined.attempted} | ${m.priority4Combined.clean_released} | ${m.priority4Combined.clean_explicit} | ${m.priority4Combined.clean_derived_rule} | ${m.priority4Combined.clean_formation_only} | ${m.priority4Combined.released_with_undetermined_peers} | ${m.priority4Combined.no_applicable} | ${m.priority4Combined.not_evaluable} | ${m.priority4Combined.error} | **${m.priority4Combined.cleanRatePct}%** |`,
    `| Dev split (${manifest.splitIntegrity.devCharts} charts) | ${m.bySplit.dev.attempted} | ${m.bySplit.dev.clean_released} | ${m.bySplit.dev.clean_explicit} | ${m.bySplit.dev.clean_derived_rule} | ${m.bySplit.dev.clean_formation_only} | ${m.bySplit.dev.released_with_undetermined_peers} | ${m.bySplit.dev.no_applicable} | ${m.bySplit.dev.not_evaluable} | ${m.bySplit.dev.error} | ${m.bySplit.dev.cleanRatePct}% |`,
    `| Holdout split (${manifest.splitIntegrity.holdoutCharts} charts) | ${m.bySplit.holdout.attempted} | ${m.bySplit.holdout.clean_released} | ${m.bySplit.holdout.clean_explicit} | ${m.bySplit.holdout.clean_derived_rule} | ${m.bySplit.holdout.clean_formation_only} | ${m.bySplit.holdout.released_with_undetermined_peers} | ${m.bySplit.holdout.no_applicable} | ${m.bySplit.holdout.not_evaluable} | ${m.bySplit.holdout.error} | ${m.bySplit.holdout.cleanRatePct}% |`,
    '',
    `- **Charts with ≥ 1 Clean Hit:** \`${m.chartsWithAtLeastOneCleanHit.all} / ${manifest.size}\` (**${m.chartsWithAtLeastOneCleanHit.allPct}%**; dev \`${m.chartsWithAtLeastOneCleanHit.devPct}%\`, holdout \`${m.chartsWithAtLeastOneCleanHit.holdoutPct}%\`)`,
    `- **Supporting-Star \`MDC-LEVELC/2\` Fallback Rate (${m.supportingDerivedFallback.eligibleCellCount} eligible cells, ${m.supportingDerivedFallback.attempts} occupied attempts):** explicit clean \`${m.supportingDerivedFallback.explicitClean}\` (\`${m.supportingDerivedFallback.explicitCleanRatePct}%\`), \`derived_fallback\` \`${m.supportingDerivedFallback.derivedFallbackClean}\` (**${m.supportingDerivedFallback.derivedFallbackRatePct}%**), \`derived_rule\` \`${m.supportingDerivedFallback.derivedRuleClean}\`, \`formation_only\` \`${m.supportingDerivedFallback.formationOnlyClean}\`, \`released_undetermined\` \`${m.supportingDerivedFallback.releasedUndetermined}\`, \`no_applicable\` \`${m.supportingDerivedFallback.noApplicable}\`, \`not_evaluable\` \`${m.supportingDerivedFallback.notEvaluable}\`, \`none_released\` \`${m.supportingDerivedFallback.noneReleased}\`, \`error\` \`${m.supportingDerivedFallback.error}\`.`,
    '',
    '### Per-Palace Baseline (All 12 Palaces)',
    '',
    '| Palace | Priority | Attempted | Clean | Explicit | Derived Rule | w/ Undet | No App | Not Eval | Clean % | Dev % | Holdout % |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...PALACE_FUNCTION_ORDER.map((p) => {
      const r = m.byPalace[p];
      const d = m.byPalaceDev[p];
      const h = m.byPalaceHoldout[p];
      return `| \`${p}\` | ${PRIORITY_PALACE_SET.has(p) ? '**P0**' : 'P1'} | ${r.attempted} | ${r.clean_released} | ${r.clean_explicit} | ${r.clean_derived_rule} | ${r.released_with_undetermined_peers} | ${r.no_applicable} | ${r.not_evaluable} | **${r.cleanRatePct}%** | ${d.cleanRatePct}% | ${h.cleanRatePct}% |`;
    }),
    '',
    '### Per-Star, Gender & Era Summary',
    '',
    '| Star | Attempted | Clean | Clean % | No App % | Not Eval % |',
    '|---|---:|---:|---:|---:|---:|',
    ...MAJOR_STAR_ORDER.map((s) => {
      const r = m.byStar[s];
      return `| \`${s}\` | ${r.attempted} | ${r.clean_released} | ${r.cleanRatePct}% | ${r.noApplicableRatePct}% | ${r.notEvaluableRatePct}% |`;
    }),
    '',
    `- **Gender:** Male (\`1\`): \`${m.byGender['1'].cleanRatePct}%\` clean (\`${m.byGender['1'].clean_released}/${m.byGender['1'].attempted}\`); Female (\`-1\`): \`${m.byGender['-1'].cleanRatePct}%\` clean (\`${m.byGender['-1'].clean_released}/${m.byGender['-1'].attempted}\`).`,
    `- **Hours (12 canonical branches):** ${CANONICAL_HOURS.map((h) => `\`${String(h).padStart(2, '0')}h\`: \`${m.byHour[String(h)].cleanRatePct}%\``).join(' · ')}.`,
    `- **Eras:** ${ERA_BUCKETS.map((e) => `\`${e.id}\`: \`${m.byEra[e.id].cleanRatePct}%\``).join(' · ')}.`,
    '',
    '## 4. Historical 72 Zero-Hit Cells Reconciliation',
    '',
    `- **Total historical 0/12 cells (Jan–Feb 1960 male-only 144-layout matrix):** \`${baselineDoc.historicalZeroHitSummary.historicalZeroHitCount}\``,
    `- **Now non-zero clean on 10,000-chart stratified corpus:** \`${baselineDoc.historicalZeroHitSummary.nowNonZeroClean}\``,
    `- **Undetermined-only:** \`${baselineDoc.historicalZeroHitSummary.undeterminedOnly}\``,
    `- **Still zero clean hits on 10,000 charts:** \`${baselineDoc.historicalZeroHitSummary.stillZeroClean}\``,
    '',
    '| Palace | Star | Attempted | Clean | Clean % | w/ Undet | No App | Not Eval | Status |',
    '|---|---|---:|---:|---:|---:|---:|---:|---|',
    ...baselineDoc.historicalZeroHitCells.map((r) =>
      `| \`${r.palaceId}\` | \`${r.starId}\` | ${r.corpusAttempted} | ${r.corpusCleanReleased} | ${r.corpusCleanRatePct}% | ${r.corpusReleasedUndetermined} | ${r.corpusNoApplicable} | ${r.corpusNotEvaluable} | \`${r.statusChange}\` |`
    ),
    '',
    '## 5. Separate Controls & End-to-End Journey (`P8A-01`, `P8A-02`)',
    '',
    `- **Calendar Uncertain Controls:** \`${baselineDoc.separateControls.calendarUncertain.total}\` tested, \`allFailClosed=${baselineDoc.separateControls.calendarUncertain.allFailClosed}\``,
    `- **Invalid Input Controls:** \`${baselineDoc.separateControls.invalidInputs.total}\` tested, \`allRejectedAsExpected=${baselineDoc.separateControls.invalidInputs.allRejectedAsExpected}\``,
    `- **Rare Witnesses (outside headline rates):** \`${baselineDoc.separateControls.rareWitnesses.total}\` verified`,
    ...(baselineDoc.endToEndJourneyTrace ? [
      `- **Traced Journey (\`1988-08-08 08:00 G=1\`):** \`/api/charts/generate\` \`${baselineDoc.endToEndJourneyTrace.http.generate.status}\`, \`/api/released-interpretations/v3\` \`${baselineDoc.endToEndJourneyTrace.http.selectV3.status}\` (\`${baselineDoc.endToEndJourneyTrace.http.selectV3.availability}\`, \`${baselineDoc.endToEndJourneyTrace.http.selectV3.interpretationCount}\` items), \`/api/released-interpretations/v3/chart\` \`${baselineDoc.endToEndJourneyTrace.http.chartV3.status}\` (\`${baselineDoc.endToEndJourneyTrace.http.chartV3.renderedMajorReadings}\` readings, \`${baselineDoc.endToEndJourneyTrace.http.chartV3.renderedSupportingStars}\` supporting stars), \`/api/v3/structural-synthesis\` \`${baselineDoc.endToEndJourneyTrace.http.structuralSynthesis.status}\` (\`${baselineDoc.endToEndJourneyTrace.http.structuralSynthesis.availability}\`, \`d4Themes=${baselineDoc.endToEndJourneyTrace.http.structuralSynthesis.d4ThemeCount}\`), frontend \`readingLayers.js\` (\`menhThanCucReady=${baselineDoc.endToEndJourneyTrace.frontendReadingLayers.menhThanCucReady}\`, \`formationPeers=${baselineDoc.endToEndJourneyTrace.frontendReadingLayers.formationPeersCount}\`, \`temporalReady=${baselineDoc.endToEndJourneyTrace.frontendReadingLayers.temporalLayerReady}\`, \`themes=${baselineDoc.endToEndJourneyTrace.frontendReadingLayers.controlledSummaryThemesCount}\`).`
    ] : []),
    '',
    '## 6. Private Failure Taxonomy (`P8A-05`) & Priority Ranking (`P8A-06`)',
    '',
    ...Object.values(baselineDoc.diagnosticsPrivate.failureTaxonomy).map((ex) =>
      `- **\`${ex.cause}\`:** ${ex.explanation}`
    ),
    '',
    '### Priority Backlog Ranking (`P8A-06`)',
    '',
    '| Rank | Cohort ID | Task | Scope | Baseline Clean % | Not Eval | No App |',
    '|---:|---|---|---|---:|---:|---:|',
    ...baselineDoc.comparisonProtocol.priorityRanking.map((r) =>
      `| ${r.rank} | \`${r.cohortId}\` | \`${r.taskId}\` | \`${r.palaceId}\` | ${r.baselineCleanRatePct === null ? 'n/a' : `${r.baselineCleanRatePct}%`} | ${r.affectedNotEvaluable} | ${r.affectedNoApplicable} |`
    ),
    '',
    '### Exact Rerun Commands',
    '',
    '```bash',
    ...baselineDoc.comparisonProtocol.exactRerunSteps,
    '```',
    ''
  ];
  return lines.join('\n');
}

function parseArgs(argv) {
  const args = { mode: 'check', workers: Math.min(8, Math.max(1, Math.floor(os.cpus().length / 2))), size: DEFAULT_CORPUS_SIZE, compareBase: null, compareCand: null, split: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--write-baseline') args.mode = 'write';
    else if (a === '--check') args.mode = 'check';
    else if (a === '--compare') {
      args.mode = 'compare';
      args.compareBase = argv[++i];
      args.compareCand = argv[++i];
    } else if (a === '--workers') args.workers = Number(argv[++i]);
    else if (a === '--size') args.size = Number(argv[++i]);
    else if (a === '--split') args.split = argv[++i];
  }
  return args;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (!Number.isInteger(args.workers) || args.workers < 1) {
    throw new Error(`Invalid --workers value: ${args.workers} (must be integer >= 1)`);
  }
  if (!Number.isInteger(args.size) || args.size < 1) {
    throw new Error(`Invalid --size value: ${args.size} (must be integer >= 1)`);
  }

  if (args.mode === 'compare') {
    const baseDoc = JSON.parse(fs.readFileSync(args.compareBase, 'utf8'));
    const candDoc = JSON.parse(fs.readFileSync(args.compareCand, 'utf8'));
    const diff = comparePhase8Runs(baseDoc, candDoc, { splitFilter: args.split });
    console.log(JSON.stringify(diff, null, 2));
    return;
  }

  const started = performance.now();
  const { manifest, baselineDoc } = await runPhase8Baseline({ size: args.size, workers: args.workers });
  const elapsedMs = Math.round(performance.now() - started);

  if (args.mode === 'write') {
    fs.mkdirSync(PHASE8_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_BASELINE_PATH, `${JSON.stringify(baselineDoc, null, 2)}\n`, 'utf8');
    fs.writeFileSync(DEFAULT_REPORT_PATH, formatBaselineMarkdown(manifest, baselineDoc), 'utf8');
    console.log(`PHASE8A_BASELINE_WRITTEN elapsedMs=${elapsedMs} manifestSha256=${manifest.digests.manifestSha256} deterministicDigest=${baselineDoc.deterministicDigest} overallClean=${baselineDoc.metrics.overall.cleanRatePct}% priority4Clean=${baselineDoc.metrics.priority4Combined.cleanRatePct}%`);
    return;
  }

  // --check mode: verify against committed frozen artifacts (including Markdown report normalized for sourceSha)
  const existingManifest = JSON.parse(fs.readFileSync(DEFAULT_MANIFEST_PATH, 'utf8'));
  const existingBaseline = JSON.parse(fs.readFileSync(DEFAULT_BASELINE_PATH, 'utf8'));
  const existingReport = fs.readFileSync(DEFAULT_REPORT_PATH, 'utf8').replace(/\r\n/g, '\n');
  const normalizeReport = (txt) => txt.replace(/^- \*\*Source SHA:\*\* `[0-9a-f]+`$/m, '- **Source SHA:** `<HEAD>`');
  const manifestMatch = existingManifest.digests.manifestSha256 === manifest.digests.manifestSha256;
  const vectorMatch = existingBaseline.pairedOutcomeVector.outcomeVectorSha256 === baselineDoc.pairedOutcomeVector.outcomeVectorSha256;
  const digestMatch = existingBaseline.deterministicDigest === baselineDoc.deterministicDigest;
  const reportMatch = normalizeReport(existingReport) === normalizeReport(formatBaselineMarkdown(manifest, baselineDoc));
  if (!manifestMatch || !vectorMatch || !digestMatch || !reportMatch) {
    console.error(`PHASE8A_CHECK_FAILED manifestMatch=${manifestMatch} vectorMatch=${vectorMatch} digestMatch=${digestMatch} reportMatch=${reportMatch}`);
    process.exitCode = 1;
    return;
  }
  console.log(`PHASE8A_CHECK_PASS elapsedMs=${elapsedMs} manifestSha256=${manifest.digests.manifestSha256} outcomeVectorSha256=${baselineDoc.pairedOutcomeVector.outcomeVectorSha256} deterministicDigest=${baselineDoc.deterministicDigest}`);
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
