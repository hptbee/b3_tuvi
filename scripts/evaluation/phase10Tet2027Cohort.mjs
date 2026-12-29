#!/usr/bin/env node
// Phase 10 Special Owner Priority Cohort — Tết Đinh Mùi 2027 (23 tháng Chạp Bính Ngọ -> 6 tháng Giêng Đinh Mùi).
// Gregorian birth-date window (Vietnam UTC+7): 2027-01-30 through 2027-02-11 inclusive (13 days × 24 hours × 2 genders = 624 inputs),
// plus separate adjacent boundary controls on 2027-01-29 and 2027-02-12 (96 inputs).
//
// Usage:
//   node scripts/evaluation/phase10Tet2027Cohort.mjs --write
//   node scripts/evaluation/phase10Tet2027Cohort.mjs --check
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { defaultV3Release, V3_DOMAIN_AUTHORITY_V2_BASE } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../../backend/src/knowledge/v3Release/v3ChartReadings.js';
import { classifyTetVsLapXuanWindow } from '../../backend/src/time/sharedTemporalDisplay.js';
import { MAJOR_STAR_ORDER } from './evaluatePhase8.mjs';
import { inputKeyOf, natalFactGroupKeyOf } from './phase8Corpus.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');

export const PHASE10A_OUT_DIR = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'release-preparation',
  'phase10a-baseline-and-tet2027'
);
export const DEFAULT_TET2027_BASELINE_PATH = path.join(
  PHASE10A_OUT_DIR,
  'phase10a-tet2027-baseline.v1.json'
);
export const TET2027_SCHEMA = 'b3.phase10-tet2027-cohort/1';

// Expected Vietnamese lunar calendar (UTC+7), cross-checked against Calendar V4 and independent reference:
// Month 12 of Bính Ngọ (2026 lunar year) is a short 29-day month (no day 30).
// Lập Xuân 2027 occurs on 2027-02-04 08:43 UTC+7 (28/12 Bính Ngọ), 2 days before Mùng 1 Tết (2027-02-06).
export const TET2027_EXPECTED_DATES = Object.freeze([
  { iso: '2027-01-30', year: 2027, month: 1, day: 30, lunarYear: 2026, lunarMonth: 12, lunarDay: 23, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-01-31', year: 2027, month: 1, day: 31, lunarYear: 2026, lunarMonth: 12, lunarDay: 24, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-02-01', year: 2027, month: 2, day: 1, lunarYear: 2026, lunarMonth: 12, lunarDay: 25, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-02-02', year: 2027, month: 2, day: 2, lunarYear: 2026, lunarMonth: 12, lunarDay: 26, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-02-03', year: 2027, month: 2, day: 3, lunarYear: 2026, lunarMonth: 12, lunarDay: 27, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-02-04', year: 2027, month: 2, day: 4, lunarYear: 2026, lunarMonth: 12, lunarDay: 28, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-02-05', year: 2027, month: 2, day: 5, lunarYear: 2026, lunarMonth: 12, lunarDay: 29, canChiYear: 'Bính Ngọ', isControl: false },
  { iso: '2027-02-06', year: 2027, month: 2, day: 6, lunarYear: 2027, lunarMonth: 1, lunarDay: 1, canChiYear: 'Đinh Mùi', isControl: false },
  { iso: '2027-02-07', year: 2027, month: 2, day: 7, lunarYear: 2027, lunarMonth: 1, lunarDay: 2, canChiYear: 'Đinh Mùi', isControl: false },
  { iso: '2027-02-08', year: 2027, month: 2, day: 8, lunarYear: 2027, lunarMonth: 1, lunarDay: 3, canChiYear: 'Đinh Mùi', isControl: false },
  { iso: '2027-02-09', year: 2027, month: 2, day: 9, lunarYear: 2027, lunarMonth: 1, lunarDay: 4, canChiYear: 'Đinh Mùi', isControl: false },
  { iso: '2027-02-10', year: 2027, month: 2, day: 10, lunarYear: 2027, lunarMonth: 1, lunarDay: 5, canChiYear: 'Đinh Mùi', isControl: false },
  { iso: '2027-02-11', year: 2027, month: 2, day: 11, lunarYear: 2027, lunarMonth: 1, lunarDay: 6, canChiYear: 'Đinh Mùi', isControl: false }
]);

export const TET2027_ADJACENT_CONTROL_DATES = Object.freeze([
  { iso: '2027-01-29', year: 2027, month: 1, day: 29, lunarYear: 2026, lunarMonth: 12, lunarDay: 22, canChiYear: 'Bính Ngọ', isControl: true },
  { iso: '2027-02-12', year: 2027, month: 2, day: 12, lunarYear: 2027, lunarMonth: 1, lunarDay: 7, canChiYear: 'Đinh Mùi', isControl: true }
]);

export const HOUR_BRANCH_ORDER = Object.freeze([
  'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'
]);

const PRIORITY_PALACES = new Set(['menh', 'tai_bach', 'quan_loc', 'phu_the']);

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

function pct(n, d) {
  return d ? Number(((n / d) * 100).toFixed(2)) : 0;
}

function hourBranchIndex(hour) {
  if (hour === 23 || hour === 0) return 0; // Tí
  return Math.floor((hour + 1) / 2) % 12;
}

function gitHeadSha() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
}

export function buildTet2027Inputs({ includeControls = false } = {}) {
  const dates = includeControls
    ? [...TET2027_ADJACENT_CONTROL_DATES.slice(0, 1), ...TET2027_EXPECTED_DATES, ...TET2027_ADJACENT_CONTROL_DATES.slice(1)]
    : TET2027_EXPECTED_DATES;
  const rows = [];
  for (const d of dates) {
    for (let hour = 0; hour <= 23; hour += 1) {
      for (const gender of [1, -1]) {
        rows.push({
          iso: d.iso,
          isControl: d.isControl,
          input: { year: d.year, month: d.month, day: d.day, hour, gender },
          hourBranchIdx: hourBranchIndex(hour),
          hourBranchName: HOUR_BRANCH_ORDER[hourBranchIndex(hour)],
          isLateTy: hour === 23,
          isEarlyTy: hour === 0
        });
      }
    }
  }
  return rows;
}

export function tet2027ExclusionSets() {
  const inputKeys = new Set();
  const groupKeys = new Set();
  for (const row of buildTet2027Inputs({ includeControls: true })) {
    inputKeys.add(inputKeyOf(row.input));
    const cast = normalizedChartCastOf({ name: '', ...row.input });
    if (cast?.chart?.ok) {
      groupKeys.add(natalFactGroupKeyOf(cast));
    }
  }
  return { inputKeys, groupKeys };
}

function classifySingleInput(row) {
  const { input } = row;
  const cal = convertB3({ year: input.year, month: input.month, day: input.day });
  const e4b = classifyTetVsLapXuanWindow({ year: input.year, month: input.month, day: input.day }, cal?.lunar?.lunarYear);
  const cast = normalizedChartCastOf({ name: '', ...input });
  const batch = releasedChartReadings(input);

  const canonicalGroupKey = cast?.chart?.ok ? natalFactGroupKeyOf(cast) : null;
  const groupKey = canonicalGroupKey
    ? `${canonicalGroupKey}|lateTy:${row.isLateTy ? 1 : 0}`
    : `ERR|${row.iso}|h${input.hour}|g${input.gender}`;

  let clean = 0;
  let cleanExplicit = 0;
  let cleanDerived = 0;
  let cleanFormationOnly = 0;
  let unresolvedPeers = 0;
  let noApplicable = 0;
  let notEvaluable = 0;
  let errors = 0;
  let priority4Clean = 0;
  const cleanPalaces = new Set();
  const byPalace = {};
  const emptyPalaces = [];

  for (const p of PALACE_FUNCTION_ORDER) {
    byPalace[p] = { attempted: 0, clean: 0, explicit: 0, unresolvedPeers: 0, noApplicable: 0, notEvaluable: 0 };
  }

  // Evaluate every occupied major-star placement (14 per COMPUTED chart)
  const majorPlacementOutcomes = [];
  if (cast?.chart?.ok && cal?.ok && cal?.calendar?.certainty === 'COMPUTED') {
    const prepared = defaultV3Release.prepareCast(cast);
    for (const starId of MAJOR_STAR_ORDER) {
      const loc = cast.chart.byStarId?.[starId]?.[0];
      if (!loc) continue;
      const palace = cast.chart.palaces.find((p) => p.id === loc.palaceId);
      const palaceId = palace?.functionId;
      if (!palaceId || !byPalace[palaceId]) continue;

      byPalace[palaceId].attempted += 1;
      let outcome = 'error';
      try {
        const res = prepared
          ? defaultV3Release.interpretCast(cast, cal.calendar.certainty, { starId, palaceId }, prepared)
          : defaultV3Release.interpret(input, { starId, palaceId });
        if (res.availability === 'released') {
          if (res.undetermined) {
            unresolvedPeers += 1;
            byPalace[palaceId].unresolvedPeers += 1;
            outcome = 'released_with_undetermined_peers';
          } else {
            clean += 1;
            byPalace[palaceId].clean += 1;
            cleanPalaces.add(palaceId);
            if (PRIORITY_PALACES.has(palaceId)) priority4Clean += 1;
            const items = res.interpretations ?? [];
            const hasExplicit = items.some((it) => !it.regime || it.regime === 'explicit_rule');
            const hasDerived = items.some((it) => it.regime === 'derived_rule' || it.regime === 'derived_fallback');
            if (hasExplicit) {
              cleanExplicit += 1;
              byPalace[palaceId].explicit += 1;
              outcome = 'clean_explicit';
            } else if (hasDerived) {
              cleanDerived += 1;
              outcome = 'clean_derived_rule';
            } else {
              cleanFormationOnly += 1;
              outcome = 'clean_formation_only';
            }
          }
        } else if (res.availability === 'no_applicable') {
          noApplicable += 1;
          byPalace[palaceId].noApplicable += 1;
          outcome = 'no_applicable';
        } else if (res.availability === 'not_evaluable') {
          notEvaluable += 1;
          byPalace[palaceId].notEvaluable += 1;
          outcome = 'not_evaluable';
        } else {
          errors += 1;
          outcome = 'error';
        }
      } catch {
        errors += 1;
        outcome = 'error';
      }
      majorPlacementOutcomes.push({ starId, palaceId, outcome });
    }
  } else {
    errors += 1;
  }

  for (const p of PALACE_FUNCTION_ORDER) {
    if (byPalace[p].attempted > 0 && byPalace[p].clean === 0) emptyPalaces.push(p);
  }

  return {
    iso: row.iso,
    isControl: row.isControl,
    input,
    hourBranchIdx: row.hourBranchIdx,
    hourBranchName: row.hourBranchName,
    isLateTy: row.isLateTy,
    isEarlyTy: row.isEarlyTy,
    lunar: cal?.lunar ?? null,
    canChiYear: cal?.lunar ? `${cal.lunar.canName} ${cal.lunar.chiName}` : null,
    calendarCertainty: cal?.calendar?.certainty ?? null,
    e4bStatus: e4b?.windowStatus ?? null,
    batchAvailability: batch?.availability ?? null,
    groupKey,
    canonicalGroupKey,
    counts: {
      attempted: majorPlacementOutcomes.length,
      clean,
      cleanExplicit,
      cleanDerived,
      cleanFormationOnly,
      priority4Clean,
      unresolvedPeers,
      noApplicable,
      notEvaluable,
      errors,
      cleanPalaceCount: cleanPalaces.size,
      isEmptyChart: clean === 0
    },
    byPalace,
    majorPlacementOutcomes
  };
}

export function evaluateTet2027Cohort() {
  // 1. Verify all 15 dates (13 priority + 2 adjacent controls) against Calendar V4
  const dateMatrix = [];
  for (const d of [...TET2027_ADJACENT_CONTROL_DATES.slice(0, 1), ...TET2027_EXPECTED_DATES, ...TET2027_ADJACENT_CONTROL_DATES.slice(1)]) {
    const cal = convertB3({ year: d.year, month: d.month, day: d.day });
    const e4b = classifyTetVsLapXuanWindow({ year: d.year, month: d.month, day: d.day }, cal?.lunar?.lunarYear);
    const lunarMatch = Boolean(
      cal?.ok
      && cal?.calendar?.certainty === 'COMPUTED'
      && cal?.lunar
      && cal.lunar.lunarYear === d.lunarYear
      && cal.lunar.lunarMonth === d.lunarMonth
      && cal.lunar.lunarDay === d.lunarDay
      && cal.lunar.isLeapMonth === false
    );
    if (!lunarMatch) {
      throw new Error(`Calendar V4 mismatch on ${d.iso}: expected COMPUTED ${d.lunarDay}/${d.lunarMonth}/${d.lunarYear}, got ${JSON.stringify({ ok: cal?.ok, certainty: cal?.calendar?.certainty, lunar: cal?.lunar })}`);
    }
    const calCanChiYear = `${cal.lunar.canName} ${cal.lunar.chiName}`;
    dateMatrix.push({
      iso: d.iso,
      isControl: d.isControl,
      lunarDate: `${cal.lunar.lunarDay}/${cal.lunar.lunarMonth}/${cal.lunar.lunarYear}`,
      canChiYear: calCanChiYear,
      certainty: cal.calendar.certainty,
      e4bStatus: e4b?.windowStatus ?? null,
      e4bNote: e4b?.divergesOrUncertain ? 'Lập Xuân 2027-02-04 08:43 UTC+7 precedes Mùng 1 Tết 2027-02-06 (E-4b approximate solar-term boundary window)' : null
    });
  }

  // 2. Evaluate all 624 priority inputs + 96 adjacent controls
  const priorityRows = buildTet2027Inputs({ includeControls: false }).map(classifySingleInput);
  const controlRows = buildTet2027Inputs({ includeControls: true }).filter((r) => r.isControl).map(classifySingleInput);

  // 3. Deduplicate by natal group (preserving early-Tý vs late-Tý separately!)
  const distinctGroups = new Map();
  for (const r of priorityRows) {
    if (!distinctGroups.has(r.groupKey)) {
      distinctGroups.set(r.groupKey, {
        groupKey: r.groupKey,
        canonicalGroupKey: r.canonicalGroupKey,
        representativeIso: r.iso,
        hour: r.input.hour,
        hourBranchName: r.hourBranchName,
        isLateTy: r.isLateTy,
        gender: r.input.gender,
        e4bStatus: r.e4bStatus,
        batchAvailability: r.batchAvailability,
        counts: r.counts,
        memberCount: 0
      });
    }
    distinctGroups.get(r.groupKey).memberCount += 1;
  }

  const groupList = [...distinctGroups.values()];
  const totalDistinctGroups = groupList.length;
  const emptyDistinctGroups = groupList.filter((g) => g.counts.isEmptyChart).length;
  const target30PctGroups = Math.ceil(totalDistinctGroups * 0.3);
  const stretch50PctGroups = Math.ceil(totalDistinctGroups * 0.5);

  // 4. Per-date breakdown (13 days) + midnight/late-Tý boundary audit (2027-02-05 22:00..2027-02-06 01:00)
  const byDate = {};
  for (const d of TET2027_EXPECTED_DATES) {
    const dayRows = priorityRows.filter((r) => r.iso === d.iso);
    const dayGroups = new Map();
    for (const r of dayRows) if (!dayGroups.has(r.groupKey)) dayGroups.set(r.groupKey, r);
    const lateTyRows = dayRows.filter((r) => r.isLateTy);
    const earlyTyRows = dayRows.filter((r) => r.isEarlyTy);
    byDate[d.iso] = {
      lunarDate: `${d.lunarDay}/${d.lunarMonth}/${d.lunarYear}`,
      canChiYear: d.canChiYear,
      e4bStatus: dayRows[0]?.e4bStatus ?? null,
      inputs: dayRows.length,
      distinctGroups: dayGroups.size,
      totalCleanPlacements: dayRows.reduce((s, r) => s + r.counts.clean, 0),
      totalExplicitClean: dayRows.reduce((s, r) => s + r.counts.cleanExplicit, 0),
      totalUnresolvedPeers: dayRows.reduce((s, r) => s + r.counts.unresolvedPeers, 0),
      totalNoApplicable: dayRows.reduce((s, r) => s + r.counts.noApplicable, 0),
      totalNotEvaluable: dayRows.reduce((s, r) => s + r.counts.notEvaluable, 0),
      emptyInputs: dayRows.filter((r) => r.counts.isEmptyChart).length,
      lateTyBatchAvailability: [...new Set(lateTyRows.map((r) => r.batchAvailability))],
      earlyTyBatchAvailability: [...new Set(earlyTyRows.map((r) => r.batchAvailability))],
      errors: dayRows.reduce((s, r) => s + r.counts.errors, 0)
    };
  }

  // 5. Aggregate totals across 624 inputs & per palace
  const totals624 = {
    inputs: priorityRows.length,
    attemptedMajorPlacements: priorityRows.reduce((s, r) => s + r.counts.attempted, 0),
    clean: priorityRows.reduce((s, r) => s + r.counts.clean, 0),
    cleanExplicit: priorityRows.reduce((s, r) => s + r.counts.cleanExplicit, 0),
    cleanDerived: priorityRows.reduce((s, r) => s + r.counts.cleanDerived, 0),
    cleanFormationOnly: priorityRows.reduce((s, r) => s + r.counts.cleanFormationOnly, 0),
    priority4Clean: priorityRows.reduce((s, r) => s + r.counts.priority4Clean, 0),
    unresolvedPeers: priorityRows.reduce((s, r) => s + r.counts.unresolvedPeers, 0),
    noApplicable: priorityRows.reduce((s, r) => s + r.counts.noApplicable, 0),
    notEvaluable: priorityRows.reduce((s, r) => s + r.counts.notEvaluable, 0),
    errors: priorityRows.reduce((s, r) => s + r.counts.errors, 0),
    emptyInputs: priorityRows.filter((r) => r.counts.isEmptyChart).length,
    nonEmptyInputs: priorityRows.filter((r) => !r.counts.isEmptyChart).length,
    lateTyInputs: priorityRows.filter((r) => r.isLateTy).length,
    lateTyNotEvaluableInputs: priorityRows.filter((r) => r.isLateTy && r.batchAvailability === 'not_evaluable').length
  };
  totals624.cleanRatePct = pct(totals624.clean, totals624.attemptedMajorPlacements);
  totals624.explicitCleanRatePct = pct(totals624.cleanExplicit, totals624.attemptedMajorPlacements);
  totals624.notEvaluableRatePct = pct(totals624.notEvaluable, totals624.attemptedMajorPlacements);

  const byPalace624 = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    const att = priorityRows.reduce((s, r) => s + r.byPalace[p].attempted, 0);
    const cl = priorityRows.reduce((s, r) => s + r.byPalace[p].clean, 0);
    const ex = priorityRows.reduce((s, r) => s + r.byPalace[p].explicit, 0);
    const up = priorityRows.reduce((s, r) => s + r.byPalace[p].unresolvedPeers, 0);
    const na = priorityRows.reduce((s, r) => s + r.byPalace[p].noApplicable, 0);
    const ne = priorityRows.reduce((s, r) => s + r.byPalace[p].notEvaluable, 0);
    byPalace624[p] = {
      attempted: att,
      clean: cl,
      cleanRatePct: pct(cl, att),
      explicit: ex,
      unresolvedPeers: up,
      noApplicable: na,
      notEvaluable: ne,
      notEvaluableRatePct: pct(ne, att)
    };
  }

  // Top unknown (starId|palaceId) cells in the Tết 2027 cohort (distinct natal groups!)
  const unknownCellGroups = new Map();
  for (const r of priorityRows) {
    for (const o of r.majorPlacementOutcomes) {
      if (o.outcome === 'not_evaluable') {
        const key = `${o.starId}|${o.palaceId}`;
        if (!unknownCellGroups.has(key)) unknownCellGroups.set(key, new Set());
        unknownCellGroups.get(key).add(r.groupKey);
      }
    }
  }
  const topUnknownCellsByDistinctGroup = [...unknownCellGroups.entries()]
    .map(([cell, s]) => ({ cell, distinctGroupsAffected: s.size }))
    .sort((a, b) => b.distinctGroupsAffected - a.distinctGroupsAffected || a.cell.localeCompare(b.cell))
    .slice(0, 30);

  const giaoThuaAudit = priorityRows
    .filter((r) => (r.iso === '2027-02-05' && (r.input.hour === 22 || r.input.hour === 23))
      || (r.iso === '2027-02-06' && (r.input.hour === 0 || r.input.hour === 1)))
    .map((r) => ({
      iso: r.iso,
      hour: r.input.hour,
      gender: r.input.gender,
      lunar: r.lunar ? `${r.lunar.lunarDay}/${r.lunar.lunarMonth}/${r.lunar.lunarYear}` : null,
      canChiYear: r.canChiYear,
      calendarCertainty: r.calendarCertainty,
      e4bStatus: r.e4bStatus,
      batchAvailability: r.batchAvailability,
      clean: r.counts.clean,
      notEvaluable: r.counts.notEvaluable
    }));

  const reportBody = {
    schema: TET2027_SCHEMA,
    sourceSha: gitHeadSha(),
    authorityV2Base: V3_DOMAIN_AUTHORITY_V2_BASE,
    releasedCount: defaultV3Release.releasedCount(),
    window: {
      lunarInclusive: '23/12 Bính Ngọ -> 06/01 Đinh Mùi',
      gregorianInclusiveUtc7: '2027-01-30 -> 2027-02-11',
      days: 13,
      hoursPerDay: 24,
      genders: 2,
      totalInputs: 624,
      adjacentControls: ['2027-01-29', '2027-02-12'],
      lapXuan2027Utc7: '2027-02-04T08:43:00+07:00'
    },
    dateMatrix,
    totals624,
    distinctNatalGroups: {
      totalDistinctGroups,
      emptyDistinctGroups,
      nonEmptyDistinctGroups: totalDistinctGroups - emptyDistinctGroups,
      target30PctMinGroups: target30PctGroups,
      stretch50PctMinGroups: stretch50PctGroups
    },
    byPalace624,
    byDate,
    giaoThuaAudit,
    topUnknownCellsByDistinctGroup,
    adjacentControlsSummary: {
      inputs: controlRows.length,
      clean: controlRows.reduce((s, r) => s + r.counts.clean, 0),
      notEvaluable: controlRows.reduce((s, r) => s + r.counts.notEvaluable, 0),
      errors: controlRows.reduce((s, r) => s + r.counts.errors, 0)
    },
    perGroupSummary: groupList.map((g) => ({
      groupKey: g.groupKey,
      representativeIso: g.representativeIso,
      hour: g.hour,
      hourBranchName: g.hourBranchName,
      isLateTy: g.isLateTy,
      gender: g.gender,
      e4bStatus: g.e4bStatus,
      batchAvailability: g.batchAvailability,
      clean: g.counts.clean,
      cleanExplicit: g.counts.cleanExplicit,
      unresolvedPeers: g.counts.unresolvedPeers,
      notEvaluable: g.counts.notEvaluable,
      cleanPalaceCount: g.counts.cleanPalaceCount,
      isEmptyChart: g.counts.isEmptyChart
    }))
  };

  const deterministicDigest = sha256Hex(JSON.stringify(canonicalSort({ ...reportBody, sourceSha: undefined })));
  return { ...reportBody, deterministicDigest };
}

export function main(argv = process.argv.slice(2)) {
  const mode = argv.includes('--write') ? 'write' : 'check';
  const report = evaluateTet2027Cohort();
  if (mode === 'write') {
    fs.mkdirSync(PHASE10A_OUT_DIR, { recursive: true });
    fs.writeFileSync(DEFAULT_TET2027_BASELINE_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  } else {
    const committed = JSON.parse(fs.readFileSync(DEFAULT_TET2027_BASELINE_PATH, 'utf8'));
    if (committed.deterministicDigest !== report.deterministicDigest) {
      throw new Error(`Tết 2027 baseline drift: committed=${committed.deterministicDigest} live=${report.deterministicDigest}`);
    }
  }
  console.log(JSON.stringify({
    status: 'TET2027_BASELINE_OK',
    deterministicDigest: report.deterministicDigest,
    totals624: report.totals624,
    distinctNatalGroups: report.distinctNatalGroups,
    giaoThuaCount: report.giaoThuaAudit.length,
    topUnknown5: report.topUnknownCellsByDistinctGroup.slice(0, 10)
  }, null, 2));
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) main();
