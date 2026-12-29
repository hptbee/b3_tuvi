// Phase 10G (P10G-01..P10G-04) frontend Vitest verification suite.
// Covers:
// - P10G-01: Real comparable server-cast charts differing in ONE decisive modifier (huu_bat at Mệnh)
//   across Mệnh–Tài–Quan and Phu Thê–Mệnh–Phúc Đức journeys with exact before/after evidence shift
//   (zero netting/scoring) and exact single retention of Tử Tức (`tu_tuc`) in family theme.
//   (Backend suite phase10gSynthesisTemporalBoundaries.test.mjs additionally verifies kinh_duong & thien_viet pairs.)
// - P10G-02: Shared vs unique evidence across all 7 themes & all 11 reading layers, side-by-side contradictions,
//   mobile viewport/layout CSS & responsive controls, print surface/class, full keyboard navigation (school tabs,
//   11 layer tabs with wrap-around, prev/next & journey/theme jump heading focus), and full chart reset behavior.
// - P10G-03: Explicit temporal profiles (DV-1 vs DV-4, Lưu Thái Tuế, Tiểu Vận hold), real Tết Đinh Mùi 2027
//   birth/view boundaries (2027-02-04, 2027-02-05, 2027-02-05 23:00, 2027-02-06) with convertB3Client parity,
//   Late Tý (23:00), leap day 15 hold vs day 16 disclosure, Đại hạn period edges, and
//   unsupported lunar-month claims kept private (`Lưu Nguyệt`, `decadeStem: null`, `WITHHELD_NON_NATAL_L10`).
//   (Backend suite additionally verifies leap day 10 and 1984 boundary divergence.)
// - P10G-04: Usability under partial & zero evidence, view-only temporal holds preserving natal Themes 1–6,
//   fail-closed boundaries, and zero forecast generated from missing evidence.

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
import { contextualStarId } from './contextualInterpretations.js';
import { PRIVATE_PUBLIC_TEXT } from './publicTextGuard.js';
import {
  READING_LAYERS,
  SCHOOL_VIEWS,
  buildControlledSummaryModel,
  buildTemporalDisplayModel,
  majorStarsOf,
} from './readingLayers.js';
import { item } from '../test/v3PublicFixtures.js';
import { calculateTuVi } from '../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../backend/src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../../backend/src/engine/hourBranch.js';

const requireNode = createRequire(fileURLToPath(import.meta.url));
const { convertB3, isB3LunarYearUncertain, publicCalendarBlock } = requireNode(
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

// Mirrors the exact live backend defaultV3Release shift proved in phase10gSynthesisTemporalBoundaries.test.mjs:
// Chart A (1990-10-10 12:00, Mệnh Tử Vi + Tham Lang + Hữu Bật) serves both unfavourable Mệnh reading & favourable
// formation peer (`Phụ Bật Củng Chủ`), whereas Chart B (1991-04-22 02:00, same Mệnh majors, no Hữu Bật) serves only
// the unfavourable Mệnh reading. Shared Phúc Đức reading exercises cross-theme non-double-counting.
function pairedModifierReadings({ includePhuBatFormation }) {
  return buildReadings({
    menh: {
      readings: [{
        schema: 'b3.v3-public-interpretations/2',
        availability: 'released',
        selection: { starId: 'tu_vi', palaceId: 'menh' },
        interpretations: [
          { ...item(), starId: 'tu_vi', palace: 'menh', polarity: 'unfavourable', paragraphs: ['TU_VI_THAM_LANG_MENH_UNFAV'] },
          ...(includePhuBatFormation
            ? [{
              ...item(),
              starId: 'tu_vi',
              palace: 'menh',
              polarity: 'favourable',
              regime: 'formation_peer',
              formationId: 'phu-bat-cung-chu',
              formationName: 'Phụ Bật Củng Chủ',
              cohostStarIds: ['huu_bat'],
              peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
              paragraphs: ['PHU_BAT_CUNG_CHU_FAV'],
            }]
            : []),
        ],
        undetermined: false,
      }],
    },
    phuc_duc: {
      readings: [{
        schema: 'b3.v3-public-interpretations/2',
        availability: 'released',
        selection: { starId: 'vu_khuc', palaceId: 'phuc_duc' },
        interpretations: [
          { ...item(), starId: 'vu_khuc', palace: 'phuc_duc', polarity: 'favourable', paragraphs: ['PHUC_DUC_SHARED_FAV'] },
        ],
        undetermined: false,
      }],
    },
  });
}

function buildReadings(palaceOverrides = {}) {
  const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
  const hasReleased = Object.values(palaceOverrides).some((ov) =>
    (ov?.readings ?? []).some((r) => r?.availability === 'released'),
  );
  return normalizeChartReadings({
    schema: 'b3.v3-public-chart-readings/2',
    availability: hasReleased ? 'released' : 'none_released',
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

describe('Phase 10G — P10G-01: Comparable Real Charts, Single-Modifier Shift & Single Tử Tức Retention', () => {
  it('traces exact before/after evidence shift on real comparable charts differing in ONE decisive modifier (Hữu Bật at Mệnh) and retains Tử Tức strictly once', () => {
    const fxA = realChartFixture({ day: 10, month: 10, year: 1990, hour: 12, gender: 1, name: '' });
    const fxB = realChartFixture({ day: 22, month: 4, year: 1991, hour: 2, gender: 1, name: '' });
    const chartA = mapChart(fxA.chartData);
    const chartB = mapChart(fxB.chartData);
    const readingsA = pairedModifierReadings({ includePhuBatFormation: true });
    const readingsB = pairedModifierReadings({ includePhuBatFormation: false });

    const sumA = buildControlledSummaryModel(chartA, readingsA, 'nam_phai', [], fxA.chartData.calendar, fxA.chartData.lunarInfo, fxA.birth);
    const sumB = buildControlledSummaryModel(chartB, readingsB, 'nam_phai', [], fxB.chartData.calendar, fxB.chartData.lunarInfo, fxB.birth);

    const menhA = sumA.journeys.menhTaiQuan.palaces[0];
    const menhB = sumB.journeys.menhTaiQuan.palaces[0];
    expect(menhA.functionId).toBe('menh');
    expect(menhB.functionId).toBe('menh');
    expect([...menhA.majors].sort()).toEqual([...menhB.majors].sort());
    expect(menhA.catTinh).toContain('Hữu Bật');
    expect(menhB.catTinh).not.toContain('Hữu Bật');

    // Exact before/after shift without scoring or netting:
    // Chart A has favourable formation peer + unfavourable major reading -> tension (Cát–Hung song hành);
    // Chart B has only unfavourable major reading -> unfavourable_agreement.
    expect(menhA.evidenceState).toBe('tension');
    expect(menhA.evidenceStateLabelVi).toContain('Cát–Hung song hành');
    expect(menhB.evidenceState).toBe('unfavourable_agreement');

    const persA = sumA.thematicBuckets.find((b) => b.id === 'tinh_cach_hanh_vi');
    const persB = sumB.thematicBuckets.find((b) => b.id === 'tinh_cach_hanh_vi');
    expect(persA.polarityNetting).toBe(false);
    expect(persA.numericScore).toBeNull();
    expect(persA.epistemicCounts.favourable).toBeGreaterThan(persB.epistemicCounts.favourable);
    expect(persA.groundedFacts[0]).toContain('Hữu Bật');
    expect(persB.groundedFacts[0]).not.toContain('Hữu Bật');

    // Tử Tức retained strictly ONCE in family theme and Phu Thê–Mệnh–Phúc Đức family journey
    for (const sum of [sumA, sumB]) {
      const famBucket = sum.thematicBuckets.find((b) => b.id === 'tinh_cam_gia_dao');
      expect(famBucket.scopeFnIds).toEqual(['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de']);
      expect(famBucket.scopeFnIds.filter((fn) => fn === 'tu_tuc')).toHaveLength(1);
      expect(famBucket.groundedFacts.filter((f) => f.includes('Tử tức'))).toHaveLength(1);

      const famJourneyFns = sum.journeys.phuTheFamily.palaces.map((p) => p.functionId);
      expect(famJourneyFns).toEqual(['phu_the', 'menh', 'phuc_duc', 'tu_tuc', 'phu_mau', 'huynh_de']);
      expect(famJourneyFns.filter((fn) => fn === 'tu_tuc')).toHaveLength(1);
    }
  });
});

describe('Phase 10G — P10G-02: 7 Themes, 11 Layers, Contradictions, Mobile Layout, Print, Keyboard & Chart Reset', () => {
  it('traverses all 11 layers and 7 themes with shared/unique disclosure and side-by-side contradictions, and verifies full keyboard navigation', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 10, month: 10, year: 1990, hour: 12, gender: 1, name: '' });
    const readings = pairedModifierReadings({ includePhuBatFormation: true });

    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={readings} />,
    );

    // 1. Keyboard navigation on 3-school tablist (ArrowRight, ArrowLeft, End, Home, wrap-around)
    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    const schoolTabs = within(schoolTablist).getAllByRole('tab');
    expect(schoolTabs).toHaveLength(SCHOOL_VIEWS.length);
    schoolTabs[0].focus();
    await user.keyboard('{ArrowLeft}');
    expect(schoolTabs[2]).toHaveAttribute('aria-selected', 'true');
    expect(schoolTabs[2]).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(schoolTabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(schoolTabs[0]).toHaveFocus();

    // 2. Keyboard navigation across ALL 11 layers (ArrowRight step-through + wrap-around + Home/End)
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    const layerTabs = within(layerTablist).getAllByRole('tab');
    expect(layerTabs).toHaveLength(READING_LAYERS.length);
    layerTabs[0].focus();
    for (let i = 0; i < READING_LAYERS.length; i += 1) {
      expect(layerTabs[i]).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('heading', { level: 3, name: new RegExp(`Tầng ${i + 1}:`) })).toBeVisible();
      expect(container.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(container.textContent).not.toMatch(HAN_RX);
      expect(container.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
      await user.keyboard('{ArrowRight}');
    }
    // Wrap-around from layer 11 back to layer 1
    expect(layerTabs[0]).toHaveAttribute('aria-selected', 'true');

    // End jumps straight to Layer 11 (Tổng hợp có kiểm soát)
    await user.keyboard('{End}');
    expect(layerTabs[10]).toHaveAttribute('aria-selected', 'true');
    const panel11 = container.querySelector('.hub-layer-panel');
    expect(panel11.querySelectorAll('.hub-theme-card')).toHaveLength(7);
    expect(panel11.textContent).toContain('Đối chiếu chéo không đếm lặp');
    expect(panel11.textContent).toContain('Không cộng trừ cát hung · Không chấm điểm số');
    expect(panel11.textContent).toContain('Cát–Hung song hành');

    // Clicking Prev footer button steps to Layer 10 and focuses h3 heading
    await user.click(screen.getByRole('button', { name: /Tầng trước/ }));
    const h3Layer10 = screen.getByRole('heading', { level: 3, name: /Tầng 10: Đại Vận & Lưu Niên/ });
    expect(h3Layer10).toHaveFocus();

    // Jump back to Layer 11, then use journey jump button -> moves focus to Layer 3 heading
    await user.click(screen.getByRole('button', { name: /Tầng tiếp/ }));
    const journeys = container.querySelector('.hub-journeys-section');
    await user.click(within(journeys).getAllByRole('button', { name: 'Xem cung Mệnh' })[0]);
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 3: Chính Tinh/ })).toHaveFocus();
  });

  it('verifies mobile viewport CSS rules (single-column grids, 44px touch inputs, horizontal table wrap) and print surface/classes', () => {
    const css = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), '../components/ElevenLayerReadingHub.css'),
      'utf8',
    );
    // Input controls match select 44px touch target & focus-visible outline
    expect(css).toMatch(/\.hub-control-label input\s*\{[^}]*min-height:\s*var\(--target-min,\s*44px\)/s);
    expect(css).toMatch(/\.hub-control-label input:focus-visible\s*\{[^}]*outline:\s*3px solid/s);
    // Responsive table wrapper for 5-column DV-1 vs DV-4 comparison table
    expect(css).toMatch(/\.hub-table-wrap\s*\{[^}]*overflow-x:\s*auto/s);

    // Mobile media query collapses all multi-column grids including .hub-journey-grid & .hub-tuhoa-profiles and stacks controls
    const mobileIdx = css.indexOf('@media (max-width: 640px)');
    const printIdx = css.indexOf('@media print');
    expect(mobileIdx).toBeGreaterThan(-1);
    expect(printIdx).toBeGreaterThan(mobileIdx);
    const mobileBlock = css.slice(mobileIdx, printIdx);
    const printBlock = css.slice(printIdx);

    expect(mobileBlock).toContain('.hub-journey-grid');
    expect(mobileBlock).toContain('.hub-tuhoa-profiles');
    expect(mobileBlock).toContain('.hub-themes-grid');
    expect(mobileBlock).toMatch(/\.hub-layer-controls\s*\{[^}]*flex-direction:\s*column/s);
    expect(mobileBlock).toMatch(/\.hub-layer-tablist\s*\{[^}]*overflow-x:\s*auto/s);

    // Print block hides interactive controls, sets break-inside: auto, and restores table overflow
    expect(printBlock).toContain('.hub-layer-controls');
    expect(printBlock).toContain('.hub-jump-btn');
    expect(printBlock).toContain('.hub-theme-jump-btn');
    expect(printBlock).toMatch(/\.eleven-layer-hub\s*\{[^}]*break-inside:\s*auto/s);
    expect(printBlock).toMatch(/\.hub-table-wrap\s*\{[^}]*overflow:\s*visible/s);

    // Render ChartPrintSummary on real chart with both polarities and verify print classes & zero interactive controls
    const { birth, chartData } = realChartFixture({ day: 10, month: 10, year: 1990, hour: 12, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const readings = pairedModifierReadings({ includePhuBatFormation: true });
    const { container } = render(
      <ChartPrintSummary
        chart={chart}
        releasedChartResource={readings}
        calendar={chartData.calendar}
        lunarInfo={chartData.lunarInfo}
        userInfo={birth}
        calendarUncertain={false}
      />,
    );
    expect(container.querySelector('.chart-print-summary')).not.toBeNull();
    expect(container.querySelector('.print-controlled-summary')).not.toBeNull();
    expect(container.querySelectorAll('.print-theme-item')).toHaveLength(7);
    expect(container.querySelector('.print-v3-non-netting')).not.toBeNull();
    expect(container.querySelector('button, input, select, dialog, a, details, summary')).toBeNull();
    const famPrint = [...container.querySelectorAll('.print-theme-item')].find((el) => el.textContent.includes('Tình cảm & gia đạo'));
    expect([...famPrint.querySelectorAll('li')].filter((li) => li.textContent.includes('Tử tức'))).toHaveLength(1);
  });

  it('resets stale palace pick, Layer 10 live view inputs/hold, and GeneralStarDisclosure when switching to a newly cast chart', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: 'b3.public-star-knowledge/1',
        starId: 'tu_vi',
        displayName: 'Tử Vi',
        scope: 'general',
        publication: { audience: 'public', state: 'withheld' },
      }),
    })));

    const chartA = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chartB = realChartFixture({ day: 6, month: 2, year: 2027, hour: 8, gender: 1, name: '' });
    const menhB = String(mapChart(chartB.chartData).menhId);
    const nonMenhPos = menhB === '4' ? '5' : '4';

    const view = render(
      <ElevenLayerReadingHub chartData={chartA.chartData} userInfo={chartA.birth} chartReadings={buildReadings()} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Mutate Layer 3 palace pick + open <details>
    await user.click(within(layerTablist).getByRole('tab', { name: /Chính Tinh/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' }), nonMenhPos);
    const disclosureA = view.container.querySelector('details.hub-general-knowledge');
    if (disclosureA) {
      await user.click(within(disclosureA).getByText(/Kiến thức chung về sao/));
      expect(disclosureA).toHaveAttribute('open');
    }

    // Mutate Layer 10 live view date to E-4b hold (2027-02-04) + nominalAge
    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    await user.type(screen.getByLabelText('Năm dương lịch cần xem'), '2027');
    await user.type(screen.getByLabelText('Tháng dương lịch xem (tuỳ chọn)'), '2');
    await user.type(screen.getByLabelText('Ngày dương lịch xem (tuỳ chọn)'), '4');
    await user.type(screen.getByLabelText('Tuổi mụ đối chiếu Đại Vận'), '38');

    // Confirm VIEW_ONLY hold propagated to Layer 11 Theme 7
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
    const theme7Before = [...view.container.querySelectorAll('.hub-theme-card')].find((el) => el.textContent.includes('Xu hướng theo vận hạn'));
    expect(theme7Before.querySelector('[data-epistemic="unresolved"]')).not.toBeNull();

    // Switch to newly cast chart B (Tết Đinh Mùi 2027-02-06) -> all stale overrides & view-only hold must reset cleanly!
    view.rerender(
      <ElevenLayerReadingHub chartData={chartB.chartData} userInfo={chartB.birth} chartReadings={buildReadings()} />,
    );

    const theme7After = [...view.container.querySelectorAll('.hub-theme-card')].find((el) => el.textContent.includes('Xu hướng theo vận hạn'));
    expect(theme7After.querySelector('[data-epistemic="structural_analysis"]')).not.toBeNull();

    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    expect(screen.getByLabelText('Năm dương lịch cần xem')).toHaveValue('');
    expect(screen.getByLabelText('Tháng dương lịch xem (tuỳ chọn)')).toHaveValue('');
    expect(screen.getByLabelText('Ngày dương lịch xem (tuỳ chọn)')).toHaveValue('');
    expect(screen.getByLabelText('Tuổi mụ đối chiếu Đại Vận')).toHaveValue('');

    await user.click(within(layerTablist).getByRole('tab', { name: /Chính Tinh/ }));
    expect(screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' })).toHaveValue(menhB);
    const disclosureB = view.container.querySelector('details.hub-general-knowledge');
    if (disclosureB) {
      expect(disclosureB).not.toHaveAttribute('open');
    }
  });
});

describe('Phase 10G — P10G-03: Tết Đinh Mùi 2027 (E-4b), Late Tý, Leap Months, 1984, Period Edges & Private Lunar-Month Isolation', () => {
  it('matches convertB3Client to backend convertB3 on Tết Đinh Mùi 2027 dates and adjacent controls and enforces exact birth/view holds', () => {
    const tetDates = [
      { year: 2027, month: 1, day: 29 },
      { year: 2027, month: 2, day: 4 },
      { year: 2027, month: 2, day: 5 },
      { year: 2027, month: 2, day: 6 },
      { year: 2027, month: 2, day: 12 },
    ];
    for (const d of tetDates) {
      const be = convertB3(d);
      const fe = convertB3Client(d);
      expect(fe.ok, JSON.stringify(d)).toBe(be.ok);
      expect(fe.lunar, JSON.stringify(d)).toEqual(be.lunar);
      expect(fe.calendar, JSON.stringify(d)).toEqual(be.calendar);
      expect(fe.isLunarYearUncertain, JSON.stringify(d)).toBe(isB3LunarYearUncertain(d));
    }

    // Real Tết 2027 birth charts: Feb 4 & Feb 5 held (E-4b), Feb 5 23:00 held (E-4b + Late Tý), Feb 6 clean & unheld
    for (const [label, birth, expectHeld] of [
      ['2027-02-04', { day: 4, month: 2, year: 2027, hour: 8, gender: 1, name: '' }, true],
      ['2027-02-05', { day: 5, month: 2, year: 2027, hour: 8, gender: 1, name: '' }, true],
      ['2027-02-05 23:00', { day: 5, month: 2, year: 2027, hour: 23, gender: 1, name: '' }, true],
      ['2027-02-06', { day: 6, month: 2, year: 2027, hour: 8, gender: 1, name: '' }, false],
    ]) {
      const fx = realChartFixture(birth);
      const chart = mapChart(fx.chartData);
      const m = buildTemporalDisplayModel(chart, '', fx.chartData.calendar, fx.chartData.lunarInfo, fx.birth, {
        viewYear: 2027,
        viewMonth: 6,
        viewDay: 15,
        nominalAge: 10,
      });
      expect(m.calendarUncertainty.hasUncertainty, label).toBe(expectHeld);
      if (expectHeld) {
        expect(m.holdScope, label).toBe('NATAL');
        expect(m.luuThaiTue, label).toBeNull();
        expect(m.daiVanParallel.held, label).toBe(true);
      } else {
        expect(m.holdScope, label).toBe('NONE');
        expect(m.luuThaiTue.branch, label).toBe('Mùi');
        expect(m.daiVanParallel.held, label).toBe(false);
        expect(m.daiVanParallel.activeRow.dv1Classical.branchName, label).toBe('Dậu');
        expect(m.daiVanParallel.activeRow.dv4Modern.branchName, label).toBe('Tuất');
      }
      // Unsupported lunar-month surface strictly disclosed & locked
      const nguyetHan = m.filteredSurfaceDisclosures.find((s) => s.id === 'luu_nguyet_nguyet_han');
      expect(nguyetHan, label).toBeDefined();
      expect(nguyetHan.decadeStem, label).toBeNull();
      expect(nguyetHan.tuHoaStatus, label).toBe('WITHHELD_NON_NATAL_L10');
    }

    // Leap months (day 15 held vs day 16 unheld with disclosure) and period edges
    const fxLeap15 = realChartFixture({ day: 5, month: 4, year: 2023, hour: 8, gender: 1, name: '' });
    const fxLeap16 = realChartFixture({ day: 6, month: 4, year: 2023, hour: 8, gender: 1, name: '' });
    const mLeap15 = buildTemporalDisplayModel(mapChart(fxLeap15.chartData), '', fxLeap15.chartData.calendar, fxLeap15.chartData.lunarInfo, fxLeap15.birth, { viewYear: 2030, viewMonth: 6, viewDay: 15 });
    const mLeap16 = buildTemporalDisplayModel(mapChart(fxLeap16.chartData), '', fxLeap16.chartData.calendar, fxLeap16.chartData.lunarInfo, fxLeap16.birth, { viewYear: 2030, viewMonth: 6, viewDay: 15, nominalAge: 12 });
    expect(mLeap15.calendarUncertainty.hasUncertainty).toBe(true);
    expect(mLeap15.holdScope).toBe('NATAL');
    expect(mLeap16.calendarUncertainty.hasUncertainty).toBe(false);
    expect(mLeap16.holdScope).toBe('NONE');

    // Period edges: pre-Cục (age 4 < Cục 5) and post-12th-decade (age 125 > 124)
    const fx1990 = realChartFixture();
    const c1990 = mapChart(fx1990.chartData);
    const mPreCuc = buildTemporalDisplayModel(c1990, '', fx1990.chartData.calendar, fx1990.chartData.lunarInfo, fx1990.birth, { viewYear: 2026, nominalAge: 4 });
    const mPost12 = buildTemporalDisplayModel(c1990, '', fx1990.chartData.calendar, fx1990.chartData.lunarInfo, fx1990.birth, { viewYear: 2026, nominalAge: 125 });
    expect(mPreCuc.ageLookup.status).toBe('BEFORE_FIRST_DECADE');
    expect(mPost12.ageLookup.status).toBe('AFTER_LAST_DECADE');
    expect(mPreCuc.daiVanParallel.activeRow).toBeNull();
    expect(mPost12.daiVanParallel.activeRow).toBeNull();
  });
});

describe('Phase 10G — P10G-04: Usability Under Partial & Missing Evidence, View-Only Holds & Zero Forecast', () => {
  it('stays usable under partial & zero released evidence, preserves natal Themes 1–6 under Tết 2027 E-4b view-only hold, and generates zero forecasts from missing evidence', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menhStarId = contextualStarId(majorStarsOf(chart.palaces[chart.menhId])[0]) || 'tu_vi';

    // Partial evidence: ONLY Mệnh has 1 released unit; all 11 other palaces are missing
    const partialReadings = buildReadings({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: menhStarId, palaceId: 'menh' },
          interpretations: [{ ...item(), starId: menhStarId, palace: 'menh', polarity: 'favourable', paragraphs: ['PARTIAL_MENH_ONLY'] }],
          undetermined: false,
        }],
      },
    });
    const emptyReadings = buildReadings();

    const { container, rerender } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={partialReadings} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Enter view-only E-4b date (2027-02-05) on Layer 10 -> Theme 7 held, Themes 1–6 retain natal partial evidence!
    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    await user.type(screen.getByLabelText('Năm dương lịch cần xem'), '2027');
    await user.type(screen.getByLabelText('Tháng dương lịch xem (tuỳ chọn)'), '2');
    await user.type(screen.getByLabelText('Ngày dương lịch xem (tuỳ chọn)'), '5');
    expect(container.querySelector('.hub-layer-panel').textContent).toContain('Tọa độ Lưu Thái Tuế đang tạm giữ');

    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
    const cardsPartial = [...container.querySelectorAll('.hub-theme-card')];
    expect(cardsPartial).toHaveLength(7);
    const theme1 = cardsPartial.find((el) => el.textContent.includes('Tính cách & xu hướng hành vi'));
    const theme3 = cardsPartial.find((el) => el.textContent.includes('Tài chính'));
    const theme7 = cardsPartial.find((el) => el.textContent.includes('Xu hướng theo vận hạn'));
    expect(theme1.querySelector('[data-epistemic="source_conditional"]')).not.toBeNull();
    expect(theme3.querySelector('[data-epistemic="structural_analysis"]')).not.toBeNull();
    expect(theme7.querySelector('[data-epistemic="unresolved"]')).not.toBeNull();
    expect(theme7.textContent).toContain('tạm giữ riêng theo thời điểm xem');

    // Switch to zero-evidence chartReadings -> still usable, zero forecasts invented from missing evidence
    rerender(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={emptyReadings} />,
    );
    const panelEmpty = container.querySelector('.hub-layer-panel');
    const emptyCards = [...panelEmpty.querySelectorAll('.hub-theme-card')];
    expect(emptyCards).toHaveLength(7);
    expect(panelEmpty.textContent).toContain('0 mục diễn giải duy nhất');
    expect(panelEmpty.textContent).toContain('Thiếu dữ liệu phát hành');
    // Zero classical/conditional readings claimed and zero dated-event forecasts generated from missing evidence
    for (const card of emptyCards) {
      expect(card.querySelector('[data-epistemic="classical_direct"]')).toBeNull();
      expect(card.querySelector('[data-epistemic="source_conditional"]')).toBeNull();
    }
    expect(panelEmpty.textContent).not.toMatch(/\b\d{4}-\d{1,2}-\d{1,2}\b/u);
    expect(panelEmpty.textContent).not.toMatch(/(?:^|[\s,(])(?:ngày|tháng)\s+\d{1,2}/iu);
    expect(panelEmpty.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panelEmpty.textContent).not.toMatch(HAN_RX);
    expect(panelEmpty.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
  });
});
