// W5 P6D-T004: Frontend Temporal Boundary Matrix Suite (Vitest).
// Covers all 8 boundary classes across Layers 8, 9, 10 and pure temporal helpers
// (verifies DV-1/DV-4 formulas independently; backend test checks real convertB3 and major-period APIs).
// Strictly LF-only, zero local path leaks, zero internal-only runtime references.

import { describe, expect, it } from 'vitest';
import {
  buildLaiNhanModel,
  buildTemporalDisplayModel,
  buildTuHoaAndFlyingSummary,
  classifyTetVsLapXuanWindow,
  describeNatalBoundary,
  solarYearToLunarBranch,
} from './readingLayers.js';
import { mapChart } from './chartModel.js';
import { PRIVATE_PUBLIC_TEXT, isSafePublicText } from './publicTextGuard.js';
import { DIA_CHI } from '../../../backend/src/engine/constants.js';
import { hourBranchIndex } from '../../../backend/src/engine/hourBranch.js';
import { solarToLunar } from '../../../backend/src/engine/lunar.js';
import { normalizeChart } from '../../../backend/src/engine/normalizeChart.js';
import { calculateTuVi } from '../../../backend/src/engine/tuviRules.mjs';

const RAW_INTERNAL_ID_RX = /\b(?:MDC-[A-Z0-9-]+|D2P-3|FD-V\d+|FD-P3-\d+|P2:[a-z_]+|P3:[a-z_]+|CLM-[A-Z0-9-]+|CSI-[A-Z0-9-]+|combo_\d+|vn-tam-hop-default|RUNTIME_ENGINE|L10_EXTENDED_CONSENSUS_34|UNRESOLVED_OR_GATED|hoa_(?:loc|quyen|khoa|ky))\b|Vương Đình Chi|Lục Bân Triệu/u;
const HAN_RX = /[\u3400-\u9FFF\uF900-\uFAFF]/u;
const MONTH_BOUNDARY_UNCERTAIN_KEYS = new Set(['1967-07-07', '2150-06-15']);
const LUNAR_YEAR_UNCERTAIN_KEYS = new Set(['2117-02-01']);

function isoKey({ year, month, day }) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Tests readingLayers response to convertB3-matching calendar flags without importing Node-fs
// calendar/binding modules into Vitest; backend temporalBoundaryMatrix.test.mjs exercises real convertB3.
function buildFixture(birth) {
  const rawLunar = solarToLunar(birth.day, birth.month, birth.year);
  const key = isoKey(birth);
  const yrUncertain = LUNAR_YEAR_UNCERTAIN_KEYS.has(key);
  const monthUncertain = MONTH_BOUNDARY_UNCERTAIN_KEYS.has(key);
  const lunarInfo = {
    ...rawLunar,
    ...(yrUncertain ? { yearCertainty: 'UNCERTAIN' } : {}),
  };
  const calendar = (yrUncertain || monthUncertain)
    ? {
      convention: 'b3-vietnamese-utc7/v1',
      certainty: 'BOUNDARY_UNCERTAIN',
      reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
      ...(yrUncertain ? { yearCertainty: 'UNCERTAIN' } : {}),
    }
    : {
      convention: 'b3-vietnamese-utc7/v1',
      certainty: 'COMPUTED',
      reason: null,
    };
  const tuviInfo = calculateTuVi(
    lunarInfo.canIndex,
    lunarInfo.chiIndex,
    lunarInfo.lunarDay,
    lunarInfo.lunarMonth,
    hourBranchIndex(birth.hour),
    birth.gender,
    lunarInfo.isLeapMonth,
  );
  const normalizedChart = normalizeChart({ tuviInfo, lunarInfo, input: { ...birth, name: '' } });
  const chartData = {
    lunarInfo,
    tuviInfo,
    normalizedChart: normalizedChart.ok ? { ...normalizedChart, calendar } : normalizedChart,
    calendar,
    input: { ...birth, name: '' },
  };
  const chart = mapChart(chartData);
  return { birth: { ...birth, name: '' }, calendar, lunarInfo, chartData, chart, normalizedChart };
}

function collectNotices(items, ...values) {
  for (const val of values) {
    if (typeof val === 'string' && val.trim().length > 0) items.push(val);
  }
}

function wrap12(n) {
  return ((((n - 1) % 12) + 12) % 12) + 1;
}

function collectClass8FrontendNotices() {
  const notices = [];
  const sampleCases = [
    { birth: { year: 2023, month: 1, day: 21, hour: 23, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 2023, month: 3, day: 31, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 2023, month: 4, day: 5, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 1990, month: 7, day: 7, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 1984, month: 5, day: 30, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 1990, month: 2, day: 4, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 2024, month: 2, day: 8, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 2023, month: 1, day: 25, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
    { birth: { year: 1967, month: 7, day: 7, hour: 10, gender: 1 }, viewOptions: { viewYear: 2160 } },
    { birth: { year: 2117, month: 2, day: 1, hour: 10, gender: 1 }, viewOptions: { viewYear: 2120 } },
    { birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, viewOptions: { nominalAge: 1 } },
    { birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, viewOptions: { nominalAge: 150 } },
    { birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, viewOptions: { viewYear: 1983 } },
    { birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, viewOptions: { viewYear: 2144 } },
    { birth: { year: 1990, month: 6, day: 15, hour: 10, gender: 1 }, viewOptions: { viewYear: 2026 } },
  ];
  for (const { birth, viewOptions } of sampleCases) {
    const fx = buildFixture(birth);
    const l8 = buildTuHoaAndFlyingSummary(fx.chart, fx.lunarInfo, fx.calendar, fx.birth);
    const l9 = buildLaiNhanModel(fx.chart, fx.lunarInfo, 'bac_phai', fx.calendar, fx.birth);
    const l10 = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, viewOptions);
    collectNotices(
      notices,
      l8.noticeVi,
      l8.leadNoticeVi,
      l9.noticeVi,
      l9.detailVi,
      l10.calendarUncertainty.noticeVi,
      l10.ageLookup.noticeVi,
      l10.daiVanParallel.holdNoticeVi,
      ...l10.calendarUncertainty.boundaryDisclosures.map((d) => d.noticeVi),
    );
  }
  return notices;
}

describe('W5 P6D-T004 Frontend Temporal Boundary Matrix', () => {
  it('Class 1: 23:00 Late-Ty fails closed across describeNatalBoundary and Layers 8/9/10 while hour 10 passes', () => {
    const late = buildFixture({ year: 2023, month: 1, day: 21, hour: 23, gender: 1 });
    const ctrl = buildFixture({ year: 2023, month: 1, day: 21, hour: 10, gender: 1 });

    const bLate = describeNatalBoundary(late.chartData, late.lunarInfo, late.birth);
    expect(bLate.isLateTy23).toBe(true);
    expect(bLate.isHourUncertain).toBe(true);

    const l8Late = buildTuHoaAndFlyingSummary(late.chart, late.lunarInfo, late.calendar, late.birth);
    expect(l8Late.available).toBe(false);
    expect(l8Late.uncertainCalendar).toBe(true);

    const l9Late = buildLaiNhanModel(late.chart, late.lunarInfo, 'bac_phai', late.calendar, late.birth);
    expect(l9Late.projected).toBe(false);
    expect(l9Late.uncertainCalendar).toBe(true);

    const l10Late = buildTemporalDisplayModel(late.chart, 'Ngọ', late.calendar, late.lunarInfo, late.birth, { viewYear: 2026 });
    expect(l10Late.calendarUncertainty.hasUncertainty).toBe(true);
    expect(l10Late.luuThaiTue).toBeNull();
    expect(l10Late.daiVanParallel.comparisonRows).toEqual([]);
    expect(l10Late.ageLookup.status).toBe('HELD_UNCERTAIN');

    const bCtrl = describeNatalBoundary(ctrl.chartData, ctrl.lunarInfo, ctrl.birth);
    expect(bCtrl.isLateTy23).toBe(false);
    expect(bCtrl.isHourUncertain).toBe(false);
    expect(buildTuHoaAndFlyingSummary(ctrl.chart, ctrl.lunarInfo, ctrl.calendar, ctrl.birth).available).toBe(true);
    expect(buildLaiNhanModel(ctrl.chart, ctrl.lunarInfo, 'bac_phai', ctrl.calendar, ctrl.birth).projected).toBe(true);
    const l10Ctrl = buildTemporalDisplayModel(ctrl.chart, 'Ngọ', ctrl.calendar, ctrl.lunarInfo, ctrl.birth, { viewYear: 2026 });
    expect(l10Ctrl.calendarUncertainty.hasUncertainty).toBe(false);
    expect(l10Ctrl.luuThaiTue).not.toBeNull();
    expect(l10Ctrl.daiVanParallel.comparisonRows).toHaveLength(12);
  });

  it('Class 2: leap month 4 zones (none, days_1_14, day_15, days_16_30) + 1990 leap 5 day 15', () => {
    const cases = [
      { birth: { year: 2023, month: 3, day: 10, hour: 10, gender: 1 }, zone: 'none' },
      { birth: { year: 2023, month: 3, day: 31, hour: 10, gender: 1 }, zone: 'days_1_14' },
      { birth: { year: 2023, month: 4, day: 5, hour: 10, gender: 1 }, zone: 'day_15' },
      { birth: { year: 2023, month: 4, day: 10, hour: 10, gender: 1 }, zone: 'days_16_30' },
      { birth: { year: 1990, month: 7, day: 7, hour: 10, gender: 1 }, zone: 'day_15' },
    ];

    for (const c of cases) {
      const fx = buildFixture(c.birth);
      const bd = describeNatalBoundary(fx.chartData, fx.lunarInfo, fx.birth);
      expect(bd.leapZone).toBe(c.zone);

      const l8 = buildTuHoaAndFlyingSummary(fx.chart, fx.lunarInfo, fx.calendar, fx.birth);
      const l9 = buildLaiNhanModel(fx.chart, fx.lunarInfo, 'bac_phai', fx.calendar, fx.birth);
      const l10 = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: 2026 });

      if (c.zone === 'day_15') {
        expect(l8.available).toBe(false);
        expect(l8.uncertainCalendar).toBe(true);
        expect(l9.projected).toBe(false);
        expect(l9.uncertainCalendar).toBe(true);
        expect(l10.calendarUncertainty.hasUncertainty).toBe(true);
        expect(l10.calendarUncertainty.hasLeapDay15).toBe(true);
        expect(l10.luuThaiTue).toBeNull();
        expect(l10.daiVanParallel.comparisonRows).toEqual([]);
        expect(l10.calendarUncertainty.boundaryDisclosures.some((d) => d.id === 'leap_day_15')).toBe(true);
      } else if (c.zone === 'days_1_14') {
        expect(l8.available).toBe(true);
        expect(l9.projected).toBe(true);
        expect(l10.calendarUncertainty.hasUncertainty).toBe(true);
        expect(l10.luuThaiTue).toBeNull();
        expect(l10.daiVanParallel.comparisonRows).toEqual([]);
      } else {
        expect(l8.available).toBe(true);
        expect(l9.projected).toBe(true);
        expect(l10.calendarUncertainty.hasUncertainty).toBe(false);
        expect(l10.luuThaiTue).not.toBeNull();
        expect(l10.daiVanParallel.comparisonRows).toHaveLength(12);
      }
    }
  });

  it('Class 3: 1984 UTC+7 vs UTC+8 divergence matches all 10 boundary dates + full 366-day scan (69 in / 297 out)', () => {
    const boundaryDates = [
      { year: 1984, month: 2, day: 29, divergent: false, in1984: true },
      { year: 1984, month: 3, day: 15, divergent: false, in1984: true },
      { year: 1984, month: 5, day: 29, divergent: false, in1984: true },
      { year: 1984, month: 5, day: 30, divergent: true, in1984: true },
      { year: 1984, month: 6, day: 28, divergent: true, in1984: true },
      { year: 1984, month: 6, day: 29, divergent: false, in1984: true },
      { year: 1984, month: 11, day: 22, divergent: false, in1984: true },
      { year: 1984, month: 11, day: 23, divergent: true, in1984: true },
      { year: 1984, month: 12, day: 31, divergent: true, in1984: true },
      { year: 1985, month: 1, day: 1, divergent: false, in1984: false },
    ];

    for (const d of boundaryDates) {
      const fx = buildFixture({ year: d.year, month: d.month, day: d.day, hour: 10, gender: 1 });
      const bd = describeNatalBoundary(fx.chartData, fx.lunarInfo, fx.birth);
      expect(bd.is1984Divergent).toBe(d.divergent);
      expect(bd.has1984YearDisclosure).toBe(d.in1984);

      const l10 = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: 2026 });
      expect(l10.calendarUncertainty.has1984Utc7VsUtc8).toBe(d.divergent);
      expect(l10.calendarUncertainty.hasUncertainty).toBe(d.divergent);
      expect(l10.calendarUncertainty.boundaryDisclosures.some((x) => x.id === 'year_1984_utc7_utc8')).toBe(d.in1984);
    }

    let total = 0;
    let divergent = 0;
    let nonDivergent = 0;
    for (let dt = new Date(Date.UTC(1984, 0, 1)); dt.getUTCFullYear() === 1984; dt.setUTCDate(dt.getUTCDate() + 1)) {
      const year = dt.getUTCFullYear();
      const month = dt.getUTCMonth() + 1;
      const day = dt.getUTCDate();
      total += 1;
      const bd = describeNatalBoundary({ certainty: 'COMPUTED' }, { lunarYear: 1984 }, { year, month, day, hour: 10 });
      expect(bd.has1984YearDisclosure).toBe(true);
      if (bd.is1984Divergent) divergent += 1;
      else nonDivergent += 1;
    }
    expect(total).toBe(366);
    expect(divergent).toBe(69);
    expect(nonDivergent).toBe(297);
  });

  it('Class 4: E-4b Tet vs Lap Xuan 4-status window & Layer 10 disclosures', () => {
    const cases = [
      { date: { year: 1990, month: 2, day: 2 }, status: 'POST_TET_PRE_LAP_XUAN', divergent: true },
      { date: { year: 1990, month: 2, day: 3 }, status: 'APPROXIMATE_SOLAR_TERM_WINDOW', divergent: true },
      { date: { year: 1990, month: 2, day: 4 }, status: 'APPROXIMATE_SOLAR_TERM_WINDOW', divergent: true },
      { date: { year: 1990, month: 2, day: 5 }, status: 'APPROXIMATE_SOLAR_TERM_WINDOW', divergent: true },
      { date: { year: 1990, month: 2, day: 6 }, status: 'NO_TET_LAP_XUAN_DIVERGENCE', divergent: false },
      { date: { year: 2024, month: 2, day: 8 }, status: 'PRE_TET_POST_LAP_XUAN', divergent: true },
      { date: { year: 2023, month: 1, day: 25 }, status: 'POST_TET_PRE_LAP_XUAN', divergent: true },
      { date: { year: 1990, month: 6, day: 15 }, status: 'NO_TET_LAP_XUAN_DIVERGENCE', divergent: false },
    ];

    for (const c of cases) {
      const fx = buildFixture({ ...c.date, hour: 10, gender: 1 });
      const cls = classifyTetVsLapXuanWindow(c.date, fx.lunarInfo.lunarYear);
      expect(cls.windowStatus).toBe(c.status);
      expect(cls.divergesOrUncertain).toBe(c.divergent);

      const bd = describeNatalBoundary(fx.chartData, fx.lunarInfo, fx.birth);
      expect(bd.e4bWindow).toBe(c.divergent);
      expect(bd.e4bWindowStatus).toBe(c.status);

      const l10 = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: 2026 });
      expect(l10.calendarUncertainty.hasE4bBoundary).toBe(c.divergent);
      expect(l10.calendarUncertainty.e4bWindowStatus).toBe(c.status);
      expect(l10.calendarUncertainty.boundaryDisclosures.some((d) => d.id === 'e4b_tet_lap_xuan')).toBe(c.divergent);
    }
  });

  it('Class 5: month-level BOUNDARY_UNCERTAIN (1967-07-07, 2150-06-15) keeps truthful month-boundary copy', () => {
    for (const date of [
      { year: 1967, month: 7, day: 7 },
      { year: 2150, month: 6, day: 15 },
    ]) {
      const fx = buildFixture({ ...date, hour: 10, gender: 1 });
      const bd = describeNatalBoundary(fx.chartData, fx.lunarInfo, fx.birth);
      expect(bd.certainty).toBe('BOUNDARY_UNCERTAIN');
      expect(bd.isLunarYearUncertain).toBe(false);
      expect(bd.isMonthBoundaryUncertain).toBe(true);

      const l8 = buildTuHoaAndFlyingSummary(fx.chart, fx.lunarInfo, fx.calendar, fx.birth);
      const l9 = buildLaiNhanModel(fx.chart, fx.lunarInfo, 'bac_phai', fx.calendar, fx.birth);
      const l10 = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: 2160 });

      expect(l8.available).toBe(false);
      expect(l8.leadNoticeVi).toContain('tháng âm lịch');
      expect(l8.leadNoticeVi).not.toContain('năm âm lịch chưa chắc chắn');

      expect(l9.projected).toBe(false);
      expect(l9.detailVi).toContain('tháng âm lịch');
      expect(l9.detailVi).not.toContain('năm âm lịch không chắc chắn');

      expect(l10.calendarUncertainty.hasUncertainty).toBe(true);
      expect(l10.luuThaiTue).toBeNull();
      expect(l10.daiVanParallel.comparisonRows).toEqual([]);
      expect(l10.calendarUncertainty.noticeVi).toContain('tháng âm lịch');
    }
  });

  it('Class 6: lunar-year BOUNDARY_UNCERTAIN (2117-02-01) distinguishes from Class 5 vs COMPUTED 2150-07-15 & 2199-12-31', () => {
    const yr = buildFixture({ year: 2117, month: 2, day: 1, hour: 10, gender: 1 });
    const bd = describeNatalBoundary(yr.chartData, yr.lunarInfo, yr.birth);
    expect(bd.certainty).toBe('BOUNDARY_UNCERTAIN');
    expect(bd.isLunarYearUncertain).toBe(true);
    expect(bd.isMonthBoundaryUncertain).toBe(false);

    const l8 = buildTuHoaAndFlyingSummary(yr.chart, yr.lunarInfo, yr.calendar, yr.birth);
    const l9 = buildLaiNhanModel(yr.chart, yr.lunarInfo, 'bac_phai', yr.calendar, yr.birth);
    const l10 = buildTemporalDisplayModel(yr.chart, 'Ngọ', yr.calendar, yr.lunarInfo, yr.birth, { viewYear: 2120 });

    expect(l8.available).toBe(false);
    expect(l8.leadNoticeVi).toContain('năm âm lịch chưa chắc chắn');
    expect(l9.projected).toBe(false);
    expect(l9.detailVi).toContain('năm âm lịch không chắc chắn');
    expect(l10.calendarUncertainty.hasUncertainty).toBe(true);
    expect(l10.luuThaiTue).toBeNull();

    for (const date of [
      { year: 2150, month: 7, day: 15 },
      { year: 2199, month: 12, day: 31 },
    ]) {
      const fx = buildFixture({ ...date, hour: 10, gender: 1 });
      const bCtrl = describeNatalBoundary(fx.chartData, fx.lunarInfo, fx.birth);
      expect(bCtrl.certainty).toBe('COMPUTED');
      expect(bCtrl.isCalendarBoundaryUncertain).toBe(false);
      expect(buildTuHoaAndFlyingSummary(fx.chart, fx.lunarInfo, fx.calendar, fx.birth).available).toBe(true);
      expect(buildLaiNhanModel(fx.chart, fx.lunarInfo, 'bac_phai', fx.calendar, fx.birth).projected).toBe(true);
      const l10Ctrl = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: date.year });
      expect(l10Ctrl.calendarUncertainty.hasUncertainty).toBe(false);
      expect(l10Ctrl.luuThaiTue).not.toBeNull();
    }

    expect(solarYearToLunarBranch(1959)).toBeNull();
    expect(solarYearToLunarBranch(1960)).toBe('Tí');
    expect(solarYearToLunarBranch(2199)).toBe('Hợi');
    expect(solarYearToLunarBranch(2200)).toBeNull();
  });

  it('Class 7: pre-Cuc, decade boundaries, post-12th, viewYear < birthYear, rawAge > 150 & 4-quadrant DV-1/DV-4 parity', () => {
    const quadrants = [
      { label: 'Dương Nam', birth: { year: 1994, month: 6, day: 15, hour: 10, gender: 1 }, expectedDir: 1 },
      { label: 'Âm Nam', birth: { year: 1985, month: 6, day: 15, hour: 10, gender: 1 }, expectedDir: -1 },
      { label: 'Dương Nữ', birth: { year: 1994, month: 6, day: 15, hour: 10, gender: -1 }, expectedDir: -1 },
      { label: 'Âm Nữ', birth: { year: 1985, month: 6, day: 15, hour: 10, gender: -1 }, expectedDir: 1 },
    ];

    for (const q of quadrants) {
      const fx = buildFixture(q.birth);
      const first = fx.chart.palaces[fx.chart.menhId].daiHan;

      // Pre-Cuc
      for (const age of [1, first - 1]) {
        const m = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { nominalAge: age });
        expect(m.ageLookup.status).toBe('BEFORE_FIRST_DECADE');
        expect(m.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');
      }

      // Exact decade boundaries + BE DV-1/DV-4 parity
      for (const [age, expectedK] of [[first, 0], [first + 9, 0], [first + 10, 1], [first + 119, 11]]) {
        const m = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { nominalAge: age });
        expect(m.daiVanParallel.direction).toBe(q.expectedDir);
        expect(m.ageLookup.status).toBe('IN_DECADE');
        expect(m.ageLookup.activePeriodIndex).toBe(expectedK);
        const row = m.daiVanParallel.comparisonRows[expectedK];
        expect(row.isActive).toBe(true);

        const dv1ExpectedPos = wrap12(fx.chart.menhId + q.expectedDir * (expectedK + 1));
        const dv4ExpectedPos = wrap12(fx.chart.menhId + q.expectedDir * expectedK);
        expect(row.dv1Classical.position).toBe(dv1ExpectedPos);
        expect(row.dv4Modern.position).toBe(dv4ExpectedPos);
        expect(row.dv1Classical.branchName).toBe(DIA_CHI[dv1ExpectedPos]);
        expect(row.dv4Modern.branchName).toBe(DIA_CHI[dv4ExpectedPos]);
        expect(row.dv1Classical.adoption).toBe('NOT_ADOPTED');
        expect(row.dv4Modern.adoption).toBe('NOT_ADOPTED');
        expect(row.dv1Classical.winner).toBeNull();
        expect(row.dv4Modern.winner).toBeNull();
      }

      // Post-12th decade via explicit nominalAge
      for (const age of [first + 120, 150]) {
        const m = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { nominalAge: age });
        expect(m.ageLookup.status).toBe('AFTER_LAST_DECADE');
        expect(m.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');
      }

      // viewYear < birthYear
      const before = buildTemporalDisplayModel(fx.chart, 'Tí', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: q.birth.year - 1 });
      expect(before.ageLookup.status).toBe('BEFORE_BIRTH_YEAR');
      expect(before.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');

      // rawAgeFromViewYear > 150
      const farFuture = buildTemporalDisplayModel(fx.chart, 'Tí', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: q.birth.year + 160 });
      expect(farFuture.ageLookup.status).toBe('AFTER_LAST_DECADE');
      expect(farFuture.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');
    }
  });

  it('Class 8: anti-prediction copy hygiene & held sub-system invariants across standalone notices', () => {
    const notices = collectClass8FrontendNotices();
    expect(notices.length).toBeGreaterThanOrEqual(20);
    for (const notice of notices) {
      expect(notice).not.toContain('(E-4b)');
      expect(notice).not.toMatch(HAN_RX);
      expect(notice).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(notice).not.toMatch(PRIVATE_PUBLIC_TEXT);
      expect(isSafePublicText(notice)).toBe(true);
    }

    const fx = buildFixture({ year: 1990, month: 6, day: 15, hour: 10, gender: 1 });
    const l10 = buildTemporalDisplayModel(fx.chart, 'Ngọ', fx.calendar, fx.lunarInfo, fx.birth, { viewYear: 2026 });
    expect(l10.daiVanParallel.adoption).toBe('NOT_ADOPTED');
    expect(l10.daiVanParallel.winner).toBeNull();
    expect(l10.temporalProseAllowed).toBe(false);
    expect(l10.tieuVan.held).toBe(true);
    expect(l10.dauQuan.held).toBe(true);
    expect(l10.nguyetHan.held).toBe(true);
    expect(l10.tuHoaVanHan.held).toBe(true);
    expect(l10.heldItems.map((h) => h.name)).toEqual([
      'Tiểu Vận',
      'Đẩu Quân',
      'Nguyệt Hạn',
      'Tứ Hóa vận hạn (Đại Vận / Lưu Niên / Tiểu Hạn)',
    ]);
  });
});
