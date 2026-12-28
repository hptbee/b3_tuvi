// Phase 9F (P9F-01..P9F-04) & Phase 9G (P9G-01..P9G-04) frontend Vitest verification suite.
// Covers:
// - P9F-01: uniqueCitedUnitCount + shared-palace overlap disclosure + zero Theme 7 natal bleed.
// - P9F-02 & P9F-03: Two-chart same-major-host different-modifiers contrast, Mệnh–Tài–Quan journey,
//   Phu Thê–Mệnh–Phúc Đức + 4 family palaces journey with zero duplicate Tử tức.
// - P9F-04: ChartPrintSummary top-level calendarUncertain banner, printable 7-theme + 6+1 axes + VCD +
//   DV-1/DV-4 block, supportingSummary-inclusive hasBothPolarities non-netting notice, and print CSS fix.
// - P9G-01: DV-1 vs DV-4 Cục / start-age convention notes & natal baseline facts inside active decade cards.
// - P9G-02 & P9G-03: convertB3Client parity vs backend convertB3, live viewYear/viewMonth/viewDay Tết/Lập Xuân,
//   1984 UTC+7/UTC+8, view leap day <= 15 holds, "Không đổi (Nguyên cục) vs Thay đổi theo thời điểm xem",
//   and 10-surface Vietnamese hold-reason disclosure keeping decadeStem: null & WITHHELD_NON_NATAL_L10.
// - P9G-04: Live view-only hold in Layer 10 escalates Theme 7 in Layer 11 to unresolved while preserving Themes 1–6.

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChartPrintSummary from '../components/ChartPrintSummary.jsx';
import ElevenLayerReadingHub from '../components/ElevenLayerReadingHub.jsx';
import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
import { mapChart } from './chartModel.js';
import { normalizeChartReadings } from './chartReadings.js';
import { convertB3Client } from './clientB3Calendar.js';
import { contextualStarId, functionPalaceId } from './contextualInterpretations.js';
import { PRIVATE_PUBLIC_TEXT, isSafePublicText } from './publicTextGuard.js';
import {
  buildControlledSummaryModel,
  buildTemporalDisplayModel,
  majorStarsOf,
} from './readingLayers.js';
import { item } from '../test/v3PublicFixtures.js';
import { calculateTuVi } from '../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../backend/src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../../backend/src/engine/hourBranch.js';

const { convertB3, isB3LunarYearUncertain, publicCalendarBlock } = createRequire(fileURLToPath(import.meta.url))(
  '../../../backend/src/calendar/b3Calendar.js',
);

const RAW_INTERNAL_ID_RX = /\b(?:MDC-[A-Z0-9-]+|D2P-3|FD-V\d+|FD-P3-\d+|P2:[a-z_]+|P3:[a-z_]+|CLM-[A-Z0-9-]+|CSI-[A-Z0-9-]+|combo_\d+|START_AGE_CUC_VS_CUC_MINUS_1_CONVENTION|WITHHELD_NON_NATAL_L10)\b|Vương Đình Chi|Lục Bân Triệu/u;
const HAN_RX = /\p{Script=Han}/u;

function realChartFixture(birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' }) {
  const conversion = convertB3({ day: birth.day, month: birth.month, year: birth.year });
  if (!conversion.ok) throw new Error(`convertB3 failed: ${conversion.code}`);
  const lunarInfo = { ...conversion.lunar };
  const tuviInfo = calculateTuVi(
    lunarInfo.canIndex,
    lunarInfo.chiIndex,
    lunarInfo.lunarDay,
    lunarInfo.lunarMonth,
    hourBranchIndex(birth.hour),
    birth.gender,
    lunarInfo.isLeapMonth,
  );
  const normalizedChart = normalizeChart({ tuviInfo, lunarInfo, input: birth });
  return {
    birth,
    chartData: {
      lunarInfo,
      tuviInfo,
      normalizedChart,
      calendar: publicCalendarBlock(conversion),
    },
  };
}

function buildReadings(palaceOverrides = {}) {
  const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
  return normalizeChartReadings({
    schema: 'b3.v3-public-chart-readings/2',
    availability: 'released',
    formations: { ...hold },
    synthesis: { ...hold },
    palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
      palaceId,
      readings: palaceOverrides[palaceId]?.readings ?? [],
      ...(palaceOverrides[palaceId]?.supportingSummary
        ? { supportingSummary: palaceOverrides[palaceId].supportingSummary }
        : {}),
    })),
  });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Phase 9F — Reader-Facing Synthesis & Print (P9F-01..P9F-04)', () => {
  it('P9F-01: discloses uniqueCitedUnitCount & shared palaces and eliminates Theme 7 natal polarity count bleed', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menhStarId = contextualStarId(majorStarsOf(chart.palaces[chart.menhId])[0]) || 'tu_vi';

    const chartReadings = buildReadings({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: menhStarId, palaceId: 'menh' },
          interpretations: [
            { ...item(), starId: menhStarId, palace: 'menh', polarity: 'favourable', paragraphs: ['SYN_MENH_CAT'] },
            { ...item(), starId: menhStarId, palace: 'menh', polarity: 'unfavourable', paragraphs: ['SYN_MENH_HUNG'] },
          ],
          undetermined: false,
        }],
      },
      phuc_duc: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: 'thien_luong', palaceId: 'phuc_duc' },
          interpretations: [
            { ...item(), starId: 'thien_luong', palace: 'phuc_duc', polarity: 'favourable', paragraphs: ['SYN_PHUC_CAT'] },
          ],
          undetermined: false,
        }],
      },
    });

    const summary = buildControlledSummaryModel(chart, chartReadings, 'nam_phai', [], chartData.calendar, chartData.lunarInfo, birth);
    expect(summary.evidenceOverlapSummary.uniqueCitedUnitCount).toBe(3);
    expect(summary.traceableSummary.uniqueCitedUnitCount).toBe(3);
    expect(summary.evidenceOverlapSummary.totalThemeUnitReferences).toBeGreaterThan(3);
    expect(summary.evidenceOverlapSummary.sharedPalaceMap.some((s) => s.functionId === 'menh')).toBe(true);
    expect(summary.evidenceOverlapSummary.sharedPalaceMap.some((s) => s.functionId === 'phuc_duc')).toBe(true);

    // Theme 7 (xu_huong_van_han) must have ZERO natal polarity bleed from Menh/Than!
    const theme7 = summary.thematicBuckets.find((b) => b.id === 'xu_huong_van_han');
    expect(theme7.timingScope).toBe('TEMPORAL_BOUNDARY_ONLY');
    expect(theme7.epistemicCounts).toBeNull();
    expect(theme7.hasReleasedEvidence).toBe(false);
    expect(theme7.releasedStats.favourableCount).toBe(0);
    expect(theme7.releasedStats.unfavourableCount).toBe(0);
    expect(theme7.epistemicBadgeId).toBe('structural_analysis');
    expect(theme7.temporalBoundaryStatus.natalCountsBleedPrevented).toBe(true);

    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));

    const panel = container.querySelector('.hub-layer-panel');
    expect(panel.textContent).toContain('Đối chiếu chéo không đếm lặp');
    expect(panel.textContent).toContain('3 mục duy nhất');

    const themeCards = [...panel.querySelectorAll('.hub-theme-card')];
    const theme7Card = themeCards.find((el) => el.textContent.includes('Xu hướng theo vận hạn'));
    expect(theme7Card).toBeDefined();
    expect(theme7Card.querySelector('.hub-theme-counts')).toBeNull();
    expect(theme7Card.querySelector('.hub-theme-temporal-status')).not.toBeNull();
    expect(theme7Card.textContent).toContain('Lưu Thái Tuế');
    expect(theme7Card.textContent).toContain('DV-1');
    expect(theme7Card.textContent).toContain('DV-4');
    expect(theme7Card.textContent).not.toContain('Cát: 1');
    expect(theme7Card.textContent).not.toContain('Hung: 1');
  });

  it('P9F-02 & P9F-03: differentiates two charts with the SAME major host and DIFFERENT modifiers, and renders Mệnh–Tài–Quan and Phu Thê–Mệnh–Phúc Đức journeys cleanly without duplicate Tử tức', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const baseChart = mapChart(chartData);

    // Build Chart A (auspicious modifiers) vs Chart B (same major hosts, malefic modifiers + Triệt)
    const stripModifiers = (p) => {
      p.isTuan = false;
      p.isTriet = false;
      p.stars = p.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major');
    };
    const chartA = structuredClone(baseChart);
    const chartB = structuredClone(baseChart);
    for (const fnId of ['menh', 'tai_bach', 'quan_loc', 'phu_the']) {
      const pA = Object.values(chartA.palaces).find((p) => functionPalaceId(p) === fnId);
      const pB = Object.values(chartB.palaces).find((p) => functionPalaceId(p) === fnId);
      stripModifiers(pA);
      stripModifiers(pB);
      pA.stars.push(
        { key: `${fnId}-tp`, starId: 'ta_phu', name: 'Tả Phù', displayName: 'Tả Phù', category: 'phu_tinh', list: 'good' },
        { key: `${fnId}-lt`, starId: 'loc_ton', name: 'Lộc Tồn', displayName: 'Lộc Tồn', category: 'phu_tinh', list: 'good' },
      );
      pB.isTriet = true;
      pB.stars.push(
        { key: `${fnId}-kd`, starId: 'kinh_duong', name: 'Kình Dương', displayName: 'Kình Dương', category: 'phu_tinh', list: 'bad' },
        { key: `${fnId}-dk`, starId: 'dia_kiep', name: 'Địa Kiếp', displayName: 'Địa Kiếp', category: 'phu_tinh', list: 'bad' },
      );
    }

    const menhMajorId = contextualStarId(majorStarsOf(chartA.palaces[chartA.menhId])[0]) || 'tu_vi';
    const phuThePalace = Object.values(chartA.palaces).find((p) => functionPalaceId(p) === 'phu_the');
    const phuTheMajorId = contextualStarId(majorStarsOf(phuThePalace)[0]) || 'thien_tuong';
    const readings = buildReadings({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: menhMajorId, palaceId: 'menh' },
          interpretations: [{ ...item(), starId: menhMajorId, palace: 'menh', polarity: 'favourable', paragraphs: ['MENH_OK'] }],
          undetermined: false,
        }],
      },
      phu_the: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: phuTheMajorId, palaceId: 'phu_the' },
          interpretations: [
            { ...item(), starId: phuTheMajorId, palace: 'phu_the', polarity: 'favourable', paragraphs: ['PT_CAT'] },
            { ...item(), starId: phuTheMajorId, palace: 'phu_the', polarity: 'unfavourable', paragraphs: ['PT_HUNG'] },
          ],
          undetermined: false,
        }],
      },
    });

    const sumA = buildControlledSummaryModel(chartA, readings, 'nam_phai', [], chartData.calendar, chartData.lunarInfo, birth);
    const sumB = buildControlledSummaryModel(chartB, readings, 'nam_phai', [], chartData.calendar, chartData.lunarInfo, birth);

    // Same major hosts -> clearly distinct grounded facts driven by local palace modifiers
    const careerA = sumA.thematicBuckets.find((b) => b.id === 'su_nghiep_cong_viec');
    const careerB = sumB.thematicBuckets.find((b) => b.id === 'su_nghiep_cong_viec');
    expect(careerA.groundedFacts[0]).not.toBe(careerB.groundedFacts[0]);
    expect(careerA.groundedFacts[0]).toContain('Cát tinh: Tả Phù, Lộc Tồn');
    expect(careerB.groundedFacts[0]).toContain('Sát tinh: Kình Dương, Địa Kiếp');
    expect(careerB.groundedFacts[0]).toContain('Triệt');

    // Mệnh–Tài–Quan journey has 3 distinct palaces
    expect(sumA.journeys.menhTaiQuan.palaces.map((p) => p.functionId)).toEqual(['menh', 'tai_bach', 'quan_loc']);
    expect(sumA.journeys.menhTaiQuan.palaces[0].evidenceState).toBe('favourable_agreement');
    expect(sumA.journeys.menhTaiQuan.palaces[1].evidenceState).toBe('insufficient_evidence');

    // Phu Thê–Mệnh–Phúc Đức + 4 family palaces has 6 unique palaces and Tử tức strictly ONCE
    const familyFns = sumA.journeys.phuTheFamily.palaces.map((p) => p.functionId);
    expect(familyFns).toEqual(['phu_the', 'menh', 'phuc_duc', 'tu_tuc', 'phu_mau', 'huynh_de']);
    expect(familyFns.filter((id) => id === 'tu_tuc')).toHaveLength(1);
    expect(sumA.journeys.phuTheFamily.palaces[0].evidenceState).toBe('tension');
    expect(sumA.journeys.phuTheFamily.palaces[0].evidenceStateLabelVi).toContain('Cát–Hung song hành');
    expect(sumA.journeys.phuTheFamily.palaces[3].evidenceState).toBe('insufficient_evidence');

    // Render Layer 11 and test direct jump button in journey
    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={readings} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));

    const journeysSection = container.querySelector('.hub-journeys-section');
    expect(journeysSection).not.toBeNull();
    expect(journeysSection.textContent).toContain('Hành trình Mệnh – Tài Bạch – Quan Lộc');
    expect(journeysSection.textContent).toContain('Hành trình Phu Thê – Mệnh – Phúc Đức & 4 cung Gia đạo');
    expect(journeysSection.textContent).toContain('Cát–Hung song hành');
    expect(journeysSection.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(journeysSection.textContent).not.toMatch(HAN_RX);

    // Clicking journey jump button opens Layer 3 at Tài Bạch
    const jumpTaiBach = within(journeysSection).getByRole('button', { name: 'Xem cung Tài bạch' });
    await user.click(jumpTaiBach);
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 3: Chính Tinh/ })).toBeVisible();
  });

  it('P9F-04: upgrades ChartPrintSummary (calendar-uncertain banner, 7-theme + 6+1 axes + VCD + DV-1/DV-4 block, supportingSummary polarity non-netting) and fixes print CSS break-inside', () => {
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menhStarId = contextualStarId(majorStarsOf(chart.palaces[chart.menhId])[0]) || 'tu_vi';

    // Major has ONLY favourable, supportingSummary has unfavourable -> hasBothPolarities MUST trigger non-netting notice!
    const mixedResource = buildReadings({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: menhStarId, palaceId: 'menh' },
          interpretations: [{
            ...item(),
            starId: menhStarId,
            palace: 'menh',
            polarity: 'favourable',
            paragraphs: ['PRINT_MAJOR_FAV_BODY'],
          }],
          undetermined: false,
        }],
        supportingSummary: {
          releasedCount: 1,
          explicitCount: 1,
          derivedCount: 0,
          favourableCount: 0,
          unfavourableCount: 1,
          mixedOrNeutralCount: 0,
          notEvaluableCount: 0,
          stars: [{ starId: 'kinh_duong', releasedCount: 1, regimes: ['explicit_rule'] }],
        },
      },
    });

    const { container, rerender } = render(
      <ChartPrintSummary
        chart={chart}
        releasedChartResource={mixedResource}
        calendar={chartData.calendar}
        lunarInfo={chartData.lunarInfo}
        userInfo={birth}
        calendarUncertain={false}
      />,
    );
    expect(container.querySelector('.print-uncertainty-banner')).toBeNull();
    expect(container.querySelector('.print-controlled-summary')).not.toBeNull();
    expect(container.querySelector('.print-axes-summary').textContent).toContain('Tật ách (trục đơn độc +1)');
    expect(container.querySelector('.print-vcd-summary')).not.toBeNull();
    expect(container.querySelector('.print-temporal-boundary').textContent).toContain('DV-1');
    expect(container.querySelectorAll('.print-theme-item')).toHaveLength(7);
    expect(container.querySelector('.print-v3-non-netting')).not.toBeNull();
    expect(container.querySelector('button, input, select, dialog, a, details, summary')).toBeNull();
    expect(container.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(container.textContent).not.toMatch(HAN_RX);

    // Calendar-uncertain print must show top-level banner ABOVE .print-palace-inventory and withhold readings/temporal
    rerender(
      <ChartPrintSummary
        chart={chart}
        releasedChartResource={mixedResource}
        calendar={chartData.calendar}
        lunarInfo={chartData.lunarInfo}
        userInfo={birth}
        calendarUncertain
      />,
    );
    const banner = container.querySelector('.print-uncertainty-banner');
    const inventory = container.querySelector('.print-palace-inventory');
    expect(banner).not.toBeNull();
    expect(Boolean(banner.compareDocumentPosition(inventory) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(container.textContent).not.toContain('PRINT_MAJOR_FAV_BODY');
    expect(container.querySelector('.print-temporal-boundary').textContent).toContain('đang tạm giữ');

    // CSS print check: .eleven-layer-hub must NOT have break-inside: avoid
    const css = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), '../components/ElevenLayerReadingHub.css'),
      'utf8',
    );
    const printBlock = css.slice(css.indexOf('@media print'));
    expect(printBlock).toMatch(/\.eleven-layer-hub\s*\{[^}]*break-inside:\s*auto/);
    expect(printBlock).not.toMatch(/\.eleven-layer-hub\s*\{[^}]*break-inside:\s*avoid/);
  });
});

describe('Phase 9G — Live Temporal Interpretation (P9G-01..P9G-04)', () => {
  it('P9G-02 client calendar parity: convertB3Client matches backend convertB3 across overrides, uncertain spans, 1984, E-4b, and leap months', () => {
    const dates = [
      { year: 1961, month: 5, day: 14 }, // DECIDED override
      { year: 1965, month: 2, day: 1 },  // DECIDED override
      { year: 1967, month: 7, day: 7 },  // month BOUNDARY_UNCERTAIN
      { year: 1984, month: 6, day: 15 }, // 1984 divergent span 1
      { year: 1984, month: 11, day: 25 }, // 1984 divergent span 2
      { year: 1990, month: 6, day: 15 }, // normal
      { year: 2023, month: 3, day: 31 }, // leap day 10
      { year: 2023, month: 4, day: 5 },  // leap day 15
      { year: 2023, month: 4, day: 6 },  // leap day 16
      { year: 2024, month: 2, day: 8 },  // E-4b pre-Tet post-Lap Xuan
      { year: 2054, month: 5, day: 7 },  // NOMINAL_UNDER_UNCERTAINTY override
      { year: 2117, month: 2, day: 1 },  // lunarYearUncertain
      { year: 2199, month: 12, day: 31 }, // range end
    ];
    for (const d of dates) {
      const be = convertB3(d);
      const fe = convertB3Client(d);
      expect(fe.ok, JSON.stringify(d)).toBe(be.ok);
      expect(fe.lunar, JSON.stringify(d)).toEqual(be.lunar);
      expect(fe.calendar, JSON.stringify(d)).toEqual(be.calendar);
      expect(fe.isLunarYearUncertain, JSON.stringify(d)).toBe(isB3LunarYearUncertain(d));
    }
    expect(convertB3Client({ year: 2026, month: 2, day: 30 }).ok).toBe(false);
    expect(convertB3Client({ year: 1959, month: 12, day: 31 }).ok).toBe(false);
  });

  it('P9G-01 & P9G-03: enriches DV-1/DV-4 with Cục, Cục vs Cục-1 convention note, natal baseline facts, and 10-surface Vietnamese hold disclosures', () => {
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menhStarId = contextualStarId(majorStarsOf(chart.palaces[chart.menhId])[0]) || 'tu_vi';
    const readings = buildReadings({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: menhStarId, palaceId: 'menh' },
          interpretations: [{ ...item(), starId: menhStarId, palace: 'menh', polarity: 'favourable', paragraphs: ['NATAL_OK'] }],
          undetermined: false,
        }],
      },
    });

    const model = buildTemporalDisplayModel(
      chart,
      '',
      chartData.calendar,
      chartData.lunarInfo,
      birth,
      { viewYear: 2026, viewMonth: 6, viewDay: 15, nominalAge: 37, chartReadings: readings },
    );

    expect(model.holdScope).toBe('NONE');
    expect(model.daiVanParallel.cucNumber).toBe(chartData.normalizedChart.cuc.number);
    expect(model.daiVanParallel.conventions.startAgeConventionDisputeCode).toBe('START_AGE_CUC_VS_CUC_MINUS_1_CONVENTION');
    expect(model.daiVanParallel.conventions.dv1FormulaVi).toContain('cung kế cận');
    expect(model.daiVanParallel.conventions.dv4FormulaVi).toContain('cung Mệnh');
    expect(model.daiVanParallel.activeRow).not.toBeNull();
    expect(model.daiVanParallel.activeRow.dv1Classical.decadeStem).toBeNull();
    expect(model.daiVanParallel.activeRow.dv4Modern.decadeStem).toBeNull();
    expect(model.daiVanParallel.activeRow.dv1Classical.natalBaseline.labelVi).toContain('nguyên cục');
    expect(model.daiVanParallel.activeRow.dv4Modern.natalBaseline.labelVi).toContain('nguyên cục');

    // 10 filtered surface disclosures covering all 3 reason categories, keeping decadeStem: null & WITHHELD_NON_NATAL_L10
    expect(model.filteredSurfaceDisclosures).toHaveLength(10);
    const cats = new Set(model.filteredSurfaceDisclosures.map((s) => s.category));
    expect(cats).toEqual(new Set(['SCHOOL_TABLE_DISPUTE', 'MISSING_OPERAND', 'NO_CLASSICAL_RULE']));
    for (const s of model.filteredSurfaceDisclosures) {
      expect(s.decadeStem).toBeNull();
      expect(s.tuHoaStatus).toBe('WITHHELD_NON_NATAL_L10');
      expect(isSafePublicText(s.reasonVi)).toBe(true);
      expect(s.reasonVi).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(s.reasonVi).not.toMatch(HAN_RX);
    }

    expect(model.changedVsInvariant.invariantFactsVi.length).toBeGreaterThanOrEqual(3);
    expect(model.changedVsInvariant.timeDependentFactsVi.length).toBeGreaterThanOrEqual(2);
  });

  it('P9G-02 & P9G-04: live view date (Tết/Lập Xuân, 1984 UTC+7/8, leap day 15) holds Layer 10 & Layer 11 Theme 7 while preserving Themes 1–6 intact', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1970, hour: 10, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menhStarId = contextualStarId(majorStarsOf(chart.palaces[chart.menhId])[0]) || 'tu_vi';
    const readings = buildReadings({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: menhStarId, palaceId: 'menh' },
          interpretations: [{ ...item(), starId: menhStarId, palace: 'menh', polarity: 'favourable', paragraphs: ['MENH_INTACT'] }],
          undetermined: false,
        }],
      },
    });

    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={readings} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Open Layer 10 and verify live view inputs + Không đổi vs Thay đổi block + 10-surface disclosures
    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    expect(container.querySelector('.hub-changed-vs-invariant')).not.toBeNull();
    expect(container.querySelector('.hub-filtered-surfaces')).not.toBeNull();

    // Test 3 live view-only holds: E-4b (2024-02-08), 1984 divergent (1984-06-15), view leap day 15 (2023-04-05)
    for (const tc of [
      { label: 'E-4b Tet vs Lap Xuan', y: '2024', m: '2', d: '8' },
      { label: '1984 UTC+7 vs UTC+8', y: '1984', m: '6', d: '15' },
      { label: 'view leap day 15', y: '2023', m: '4', d: '5' },
    ]) {
      await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
      const yearInput = screen.getByLabelText('Năm dương lịch cần xem');
      const monthInput = screen.getByLabelText('Tháng dương lịch xem (tuỳ chọn)');
      const dayInput = screen.getByLabelText('Ngày dương lịch xem (tuỳ chọn)');
      await user.clear(yearInput);
      await user.type(yearInput, tc.y);
      await user.clear(monthInput);
      await user.type(monthInput, tc.m);
      await user.clear(dayInput);
      await user.type(dayInput, tc.d);

      const panel10 = container.querySelector('.hub-layer-panel');
      expect(panel10.textContent, tc.label).toContain('Tọa độ Lưu Thái Tuế đang tạm giữ');
      expect(panel10.textContent, tc.label).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(panel10.textContent, tc.label).not.toMatch(HAN_RX);
      expect(panel10.textContent, tc.label).not.toMatch(PRIVATE_PUBLIC_TEXT);

      // Switch to Layer 11: Theme 7 must be unresolved (VIEW_ONLY hold) while Theme 1 (Menh) stays source_conditional!
      await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
      const panel11 = container.querySelector('.hub-layer-panel');
      const cards = [...panel11.querySelectorAll('.hub-theme-card')];
      const theme1 = cards.find((el) => el.textContent.includes('Tính cách & xu hướng hành vi'));
      const theme7 = cards.find((el) => el.textContent.includes('Xu hướng theo vận hạn'));
      expect(theme1.querySelector('[data-epistemic="source_conditional"]'), `${tc.label}: Theme 1 intact`).not.toBeNull();
      expect(theme7.querySelector('[data-epistemic="unresolved"]'), `${tc.label}: Theme 7 held`).not.toBeNull();
      expect(theme7.textContent, tc.label).toContain('tạm giữ riêng theo thời điểm xem');
    }

    // Switch back to clean view date (2026-06-15) -> Layer 10 opens with DV-1/DV-4 natal baseline & Theme 7 returns to structural_analysis
    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    const y2 = screen.getByLabelText('Năm dương lịch cần xem');
    const m2 = screen.getByLabelText('Tháng dương lịch xem (tuỳ chọn)');
    const d2 = screen.getByLabelText('Ngày dương lịch xem (tuỳ chọn)');
    await user.clear(y2);
    await user.type(y2, '2026');
    await user.clear(m2);
    await user.type(m2, '6');
    await user.clear(d2);
    await user.type(d2, '15');

    const cleanPanel10 = container.querySelector('.hub-layer-panel');
    expect(cleanPanel10.textContent).toContain('Lưu Thái Tuế (Ngọ):');
    expect(cleanPanel10.textContent).toContain('dữ kiện nguyên cục — không phải dự đoán vận hạn');
    expect(cleanPanel10.textContent).toContain('Cục so với Cục − 1');

    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
    const cleanTheme7 = [...container.querySelectorAll('.hub-theme-card')].find((el) => el.textContent.includes('Xu hướng theo vận hạn'));
    expect(cleanTheme7.querySelector('[data-epistemic="structural_analysis"]')).not.toBeNull();
  });

  it('Review hardening (F1/F-02, F2/F-01, F4/F-06, F-04, N1, N3): fail-closed invalid viewYear, natal Tứ Hóa gate, natal Cuc suppression, proto-check, pre-Tet 1960, and direct uncertain print calendar', () => {
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);

    // F2 / F-01: Out-of-range / invalid viewYear (with month/day OR year-only alongside branch/nominalAge) must fail closed
    const invalidCases = [
      { label: '1959-06-15', branch: 'Ngọ', opts: { viewYear: 1959, viewMonth: 6, viewDay: 15, nominalAge: 37 } },
      { label: '2200-02-08', branch: 'Ngọ', opts: { viewYear: 2200, viewMonth: 2, viewDay: 8, nominalAge: 37 } },
      { label: 'NaN year', branch: 'Ngọ', opts: { viewYear: Number.NaN, nominalAge: 37 } },
      { label: 'non-numeric year-only with nominalAge', branch: 'Tí', opts: { viewYear: 'abc', nominalAge: 37 } },
      { label: '2200 year-only with nominalAge', branch: 'Tí', opts: { viewYear: 2200, nominalAge: 37 } },
    ];
    for (const tc of invalidCases) {
      const m = buildTemporalDisplayModel(chart, tc.branch, chartData.calendar, chartData.lunarInfo, birth, tc.opts);
      expect(m.holdScope, tc.label).toBe('VIEW_ONLY');
      expect(m.calendarUncertainty.hasUncertainty, tc.label).toBe(true);
      expect(m.calendarUncertainty.viewHoldActive, tc.label).toBe(true);
      expect(m.calendarUncertainty.reasonCode, tc.label).toBe('INVALID_VIEW_DATE');
      expect(m.luuThaiTue, tc.label).toBeNull();
      expect(m.daiVanParallel.held, tc.label).toBe(true);
      expect(m.daiVanParallel.comparisonRows, tc.label).toEqual([]);
      expect(m.ageLookup.status, tc.label).toBe('HELD_UNCERTAIN');
    }

    // N1: Pre-Tet 1960-01-15 (lunarYear 1959, chiName 'Hợi') resolves derivedBranch cleanly from liveConv.lunar.chiName
    const preTet1960 = buildTemporalDisplayModel(
      chart,
      '',
      chartData.calendar,
      chartData.lunarInfo,
      { day: 1, month: 1, year: 1960, hour: 8, gender: 1 },
      { viewYear: 1960, viewMonth: 1, viewDay: 15 },
    );
    expect(preTet1960.solarYearContext.derivedBranch).toBe('Hợi');

    // F1 / F-02: Leap day 15, E-4b, and 1984 natal boundaries must suppress Tứ Hóa đồng thuận in Layer 11 journeys, themes & Print
    for (const natalBoundaryBirth of [
      { label: 'leap day 15', birth: { day: 5, month: 4, year: 2023, hour: 8, gender: 1, name: '' } },
      { label: 'E-4b natal', birth: { day: 8, month: 2, year: 2024, hour: 8, gender: 1, name: '' } },
      { label: '1984 divergent natal', birth: { day: 15, month: 6, year: 1984, hour: 8, gender: 1, name: '' } },
    ]) {
      const fx = realChartFixture(natalBoundaryBirth.birth);
      const fxChart = mapChart(fx.chartData);
      const sum = buildControlledSummaryModel(
        fxChart,
        buildReadings(),
        'nam_phai',
        [],
        fx.chartData.calendar,
        fx.chartData.lunarInfo,
        fx.birth,
      );
      for (const p of [...sum.journeys.menhTaiQuan.palaces, ...sum.journeys.phuTheFamily.palaces]) {
        expect(p.unanimousTuHoa, `${natalBoundaryBirth.label}:${p.functionId}`).toEqual([]);
      }
      for (const b of sum.thematicBuckets) {
        expect(b.groundedFacts.join(' '), `${natalBoundaryBirth.label}:${b.id}`).not.toContain('Tứ Hóa đồng thuận');
      }
      const { container, unmount } = render(
        <ChartPrintSummary
          chart={fxChart}
          releasedChartResource={buildReadings()}
          calendar={fx.chartData.calendar}
          lunarInfo={fx.chartData.lunarInfo}
          userInfo={fx.birth}
        />,
      );
      expect(container.textContent, `${natalBoundaryBirth.label} print`).not.toContain('Tứ Hóa đồng thuận');
      unmount();
    }

    // F4 & F-06: Late Ty (hour === 23) natal hold suppresses cucNumber/cucName in changedVsInvariant.invariantFactsVi
    // and temporalModel.holdScope === 'NATAL' propagates into buildControlledSummaryModel
    const lateTyBirth = { ...birth, hour: 23 };
    const lateTyTemporal = buildTemporalDisplayModel(chart, 'Ngọ', chartData.calendar, chartData.lunarInfo, lateTyBirth, { viewYear: 2026 });
    expect(lateTyTemporal.holdScope).toBe('NATAL');
    expect(lateTyTemporal.daiVanParallel.cucNumber).toBeNull();
    const invariantText = lateTyTemporal.changedVsInvariant.invariantFactsVi.join(' ');
    expect(invariantText).not.toContain(`Cục ${chartData.normalizedChart.cuc.number}`);
    if (chartData.normalizedChart.cuc.name) {
      expect(invariantText).not.toContain(chartData.normalizedChart.cuc.name);
    }
    expect(invariantText).toContain('đang tạm giữ');

    const propagatedNatal = buildControlledSummaryModel(
      chart,
      buildReadings(),
      'nam_phai',
      [],
      chartData.calendar,
      chartData.lunarInfo,
      birth,
      { temporalModel: { holdScope: 'NATAL', calendarUncertainty: { hasUncertainty: true } } },
    );
    expect(propagatedNatal.temporalHoldScope).toBe('NATAL');
    expect(propagatedNatal.viewOnlyTemporalHold).toBe(false);
    expect(propagatedNatal.thematicBuckets.find((b) => b.id === 'xu_huong_van_han').epistemicBadgeId).toBe('unresolved');

    // F-04: Prototype-inherited date object is rejected by convertB3Client
    const inheritedDate = Object.create({ year: 1990, month: 6, day: 15 });
    expect(convertB3Client(inheritedDate).ok).toBe(false);
    expect(convertB3Client(Object.assign(Object.create({ year: 1990 }), { month: 6, day: 15 })).ok).toBe(false);

    // N3: Direct caller passing uncertain calendar (without calendarUncertain prop) still prints .print-uncertainty-banner
    const uncertainCal = { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' };
    const { container: printContainer } = render(
      <ChartPrintSummary
        chart={chart}
        releasedChartResource={buildReadings()}
        calendar={uncertainCal}
        lunarInfo={chartData.lunarInfo}
        userInfo={birth}
      />,
    );
    expect(printContainer.querySelector('.print-uncertainty-banner')).not.toBeNull();
  });
});
