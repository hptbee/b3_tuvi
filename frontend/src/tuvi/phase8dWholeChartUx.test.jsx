import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import axe from 'axe-core';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ElevenLayerReadingHub from '../components/ElevenLayerReadingHub.jsx';
import ChartOverview from '../components/ChartOverview.jsx';
import PalaceDetails from '../components/PalaceDetails.jsx';
import { SupportingStarContextualPanel } from '../components/readingHub/StarPalaceLayers.jsx';
import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
import { EPISTEMIC_BADGES } from './epistemicBadges.js';
import { buildControlledSummaryModel, formationPeerDedupeKey, majorStarsOf, supportingStarsOf } from './readingLayers.js';
import { normalizeChartReadings } from './chartReadings.js';
import { mapChart } from './chartModel.js';
import { contextualStarId, functionPalaceId } from './contextualInterpretations.js';
import { PRIVATE_PUBLIC_TEXT } from './publicTextGuard.js';
import { item } from '../test/v3PublicFixtures.js';
import { calculateTuVi } from '../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../backend/src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../../backend/src/engine/hourBranch.js';

const { convertB3, publicCalendarBlock } = createRequire(fileURLToPath(import.meta.url))(
  '../../../backend/src/calendar/b3Calendar.js',
);

const AXE_OPTIONS = {
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
    'scrollable-region-focusable': { enabled: false },
    'target-size': { enabled: false },
    'css-orientation-lock': { enabled: false },
  },
};

const RAW_INTERNAL_ID_RX = /\b(?:MDC-[A-Z0-9-]+|D2P-3|FD-V\d+|FD-P3-\d+|P2:[a-z_]+|P3:[a-z_]+|CLM-[A-Z0-9-]+|CSI-[A-Z0-9-]+|combo_\d+)\b|Vương Đình Chi|Lục Bân Triệu/u;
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

function buildChartReadingsPayload(palaceOverrides = {}) {
  const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
  const payload = {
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
  };
  return normalizeChartReadings(payload);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Phase 8D (P8D-01 & P8D-02) — Seven-Theme Synthesis, Phu The 4-Palace Preservation & Epistemic Counts', () => {
  it('preserves all 4 scoped palaces (phu_the, tu_tuc, phu_mau, huynh_de) in tinh_cam_gia_dao without truncation or duplicate Tu Tuc (normal and VCD)', () => {
    const { chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const normalChart = mapChart(chartData);
    const summaryNormal = buildControlledSummaryModel(normalChart, buildChartReadingsPayload());
    const relNormal = summaryNormal.thematicBuckets.find((b) => b.id === 'tinh_cam_gia_dao');

    expect(relNormal).toBeDefined();
    expect(relNormal.scopeFnIds).toEqual(['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de']);
    expect(relNormal.groundedFacts).toHaveLength(4);
    expect(relNormal.groundedFacts.some((f) => f.startsWith('Phu thê:'))).toBe(true);
    expect(relNormal.groundedFacts.some((f) => f.startsWith('Tử tức:'))).toBe(true);
    expect(relNormal.groundedFacts.some((f) => f.startsWith('Phụ mẫu:'))).toBe(true);
    expect(relNormal.groundedFacts.some((f) => f.startsWith('Huynh đệ:'))).toBe(true);
    expect(relNormal.groundedFacts.filter((f) => f.includes('Tử tức'))).toHaveLength(1);

    // VCD Tử Tức chart: still 4 facts, zero duplicate Tử tức, and VCD geometry notice preserved
    const vcdTuTucChart = structuredClone(normalChart);
    const tuTucPalace = Object.values(vcdTuTucChart.palaces).find((p) => functionPalaceId(p) === 'tu_tuc');
    tuTucPalace.stars = tuTucPalace.stars.filter((s) => s.category !== 'chinh_tinh' && s.list !== 'major');
    const summaryVcd = buildControlledSummaryModel(vcdTuTucChart, buildChartReadingsPayload());
    const relVcd = summaryVcd.thematicBuckets.find((b) => b.id === 'tinh_cam_gia_dao');

    expect(relVcd.groundedFacts).toHaveLength(4);
    expect(relVcd.groundedFacts.some((f) => f.startsWith('Huynh đệ:'))).toBe(true);
    const tuTucFacts = relVcd.groundedFacts.filter((f) => f.includes('Tử tức'));
    expect(tuTucFacts).toHaveLength(1);
    expect(tuTucFacts[0]).toContain('Vô Chính Diệu');
    expect(tuTucFacts[0]).toContain('không đổi sao tọa thủ');
  });

  it('exposes per-theme epistemicCounts and truthful epistemicBadgeId without polarity netting (Phu The + Menh + Phuc Duc pilot)', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menhMajor = majorStarsOf(chart.palaces[chart.menhId])[0];
    const phuThePalace = Object.values(chart.palaces).find((p) => functionPalaceId(p) === 'phu_the');
    const phuTheMajor = majorStarsOf(phuThePalace)[0];
    const taiBachPalace = Object.values(chart.palaces).find((p) => functionPalaceId(p) === 'tai_bach');
    const taiBachMajor = majorStarsOf(taiBachPalace)[0];

    const menhStarId = contextualStarId(menhMajor) || 'tu_vi';
    const phuTheStarId = contextualStarId(phuTheMajor) || 'thien_tuong';
    const taiBachStarId = contextualStarId(taiBachMajor) || 'vu_khuc';

    // Phu The has BOTH favourable and unfavourable readings (conflicting, non-netted) + 1 mixed supporting;
    // Tai Bach has ONLY a not_evaluable reading (zero clean released readings in tai_chinh scope -> unresolved);
    // Menh has 1 favourable reading.
    const chartReadings = buildChartReadingsPayload({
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
            paragraphs: ['SYN_MENH_FAVOURABLE_READING'],
          }],
          undetermined: false,
        }],
      },
      phu_the: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: phuTheStarId, palaceId: 'phu_the' },
          interpretations: [
            {
              ...item(),
              starId: phuTheStarId,
              palace: 'phu_the',
              polarity: 'favourable',
              paragraphs: ['SYN_PHU_THE_SUPPORTING_READING'],
            },
            {
              ...item(),
              starId: phuTheStarId,
              palace: 'phu_the',
              polarity: 'unfavourable',
              paragraphs: ['SYN_PHU_THE_CONFLICTING_READING'],
            },
          ],
          undetermined: false,
        }],
        supportingSummary: {
          releasedCount: 1,
          explicitCount: 1,
          derivedCount: 0,
          favourableCount: 0,
          unfavourableCount: 0,
          mixedOrNeutralCount: 1,
          notEvaluableCount: 1,
          stars: [{ starId: 'loc_ton', releasedCount: 1, regimes: ['explicit_rule'] }],
        },
      },
      tai_bach: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'not_evaluable',
          selection: { starId: taiBachStarId, palaceId: 'tai_bach' },
          interpretations: [],
          undetermined: false,
        }],
      },
    });

    const summary = buildControlledSummaryModel(chart, chartReadings, 'nam_phai', [], chartData.calendar, chartData.lunarInfo, birth);
    const rel = summary.thematicBuckets.find((b) => b.id === 'tinh_cam_gia_dao');
    expect(rel.epistemicCounts).toEqual({ favourable: 1, unfavourable: 1, mixedOrNeutral: 1, notEvaluable: 1 });
    expect(rel.epistemicBadgeId).toBe('source_conditional');
    expect(rel.polarityNetting).toBe(false);
    expect(rel.numericScore).toBeNull();

    const finance = summary.thematicBuckets.find((b) => b.id === 'tai_chinh');
    expect(finance.epistemicCounts).toEqual({ favourable: 0, unfavourable: 0, mixedOrNeutral: 0, notEvaluable: 1 });
    expect(finance.epistemicBadgeId).toBe('unresolved');
    expect(finance.epistemicStatus).toBe('unresolved');

    const social = summary.thematicBuckets.find((b) => b.id === 'giao_tiep_xa_hoi');
    expect(social.epistemicCounts).toEqual({ favourable: 0, unfavourable: 0, mixedOrNeutral: 0, notEvaluable: 0 });
    expect(social.epistemicBadgeId).toBe('structural_analysis');

    // Theme 7 becomes unresolved when hour === 23 (hasTemporalUncertainty), even with Menh released
    const lateTySummary = buildControlledSummaryModel(
      chart,
      chartReadings,
      'nam_phai',
      [],
      chartData.calendar,
      chartData.lunarInfo,
      { ...birth, hour: 23 },
    );
    expect(lateTySummary.thematicBuckets.find((b) => b.id === 'xu_huong_van_han').epistemicBadgeId).toBe('unresolved');

    // Calendar-uncertain chart marks ALL 7 themes unresolved and hides counts
    const uncertainCal = { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' };
    const uncertainSummary = buildControlledSummaryModel(chart, chartReadings, 'nam_phai', [], uncertainCal, chartData.lunarInfo, birth);
    for (const b of uncertainSummary.thematicBuckets) {
      expect(b.epistemicBadgeId).toBe('unresolved');
      expect(b.readingsReady).toBe(false);
    }

    // Render Layer 11 and verify per-theme indicators, badges, zero netting, and 4 Phu The palaces visible
    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));

    const themeCards = [...container.querySelectorAll('.hub-theme-card')];
    expect(themeCards).toHaveLength(7);

    const relCard = themeCards.find((el) => el.textContent.includes('Tình cảm & gia đạo'));
    expect(relCard.textContent).toContain('Phu thê:');
    expect(relCard.textContent).toContain('Tử tức:');
    expect(relCard.textContent).toContain('Phụ mẫu:');
    expect(relCard.textContent).toContain('Huynh đệ:');
    expect(relCard.textContent).toContain('Cát: 1');
    expect(relCard.textContent).toContain('Hung: 1');
    expect(relCard.textContent).toContain('Trung tính/Hỗn hợp: 1');
    expect(relCard.textContent).toContain('Chưa xác định: 1');

    const finCard = themeCards.find((el) => el.textContent.includes('Tài chính'));
    expect(finCard.querySelector('[data-epistemic="unresolved"]')).toHaveTextContent(EPISTEMIC_BADGES.unresolved.label);
    expect(finCard.textContent).toContain('Chưa xác định: 1');

    expect(container.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(container.textContent).not.toMatch(HAN_RX);
    expect(container.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);
  });

  it('SEC-01 & SEC-02 (P8D-NB4): hides .hub-theme-counts and never prints Cát: 0 / 0 mục Cát on idle, loading, error, calendarUncertain, and chartWideUncertain, while escalating Layer 11 header & theme badges to unresolved', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const chartWideUncertainReadings = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'not_evaluable',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({ palaceId, readings: [] })),
    });
    const uncertainChartData = {
      ...chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
    };

    const nonReadyCases = [
      { label: 'idle', data: chartData, readings: { status: 'idle' }, expectHeaderBadge: 'structural_analysis', expectAllThemesUnresolved: false },
      { label: 'loading', data: chartData, readings: { status: 'loading' }, expectHeaderBadge: 'structural_analysis', expectAllThemesUnresolved: false },
      { label: 'error', data: chartData, readings: { status: 'error' }, expectHeaderBadge: 'unresolved', expectAllThemesUnresolved: true },
      { label: 'calendarUncertain', data: uncertainChartData, readings: buildChartReadingsPayload(), expectHeaderBadge: 'unresolved', expectAllThemesUnresolved: true },
      { label: 'chartWideUncertain', data: chartData, readings: chartWideUncertainReadings, expectHeaderBadge: 'unresolved', expectAllThemesUnresolved: true },
    ];

    for (const tc of nonReadyCases) {
      const { container, unmount } = render(
        <ElevenLayerReadingHub chartData={tc.data} userInfo={birth} chartReadings={tc.readings} />,
      );
      const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
      await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));

      const panel = container.querySelector('.hub-layer-panel');
      expect(panel.querySelectorAll('.hub-theme-counts'), `${tc.label}: .hub-theme-counts must be absent`).toHaveLength(0);
      expect(panel.textContent, `${tc.label}: must not print Cát: 0`).not.toContain('Cát: 0');
      expect(panel.textContent, `${tc.label}: must not print 0 mục Cát`).not.toContain('0 mục Cát');

      const headerBadge = panel.querySelector('.hub-layer-panel-header [data-epistemic]');
      expect(headerBadge, `${tc.label}: Layer 11 header badge`).toHaveAttribute('data-epistemic', tc.expectHeaderBadge);

      if (tc.expectAllThemesUnresolved) {
        const themeCards = [...panel.querySelectorAll('.hub-theme-card')];
        expect(themeCards).toHaveLength(7);
        for (const card of themeCards) {
          expect(card.querySelector('[data-epistemic="unresolved"]'), `${tc.label}: theme badge must be unresolved`).toBeTruthy();
        }
      }
      unmount();
    }
  });
});

describe('Phase 8D (P8D-03) — Canonical formationPeerDedupeKey & GeneralStarDisclosure Chart-Switch Reset', () => {
  it('deduplicates identical formation peers regardless of key/cohost order while preserving contrary polarity peers', async () => {
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menhPalace = chart.palaces[chart.menhId];
    const supStar = supportingStarsOf(menhPalace).find((s) => contextualStarId(s));
    expect(supStar).toBeDefined();
    const starId = contextualStarId(supStar);

    // Batch returns two formation peers for the same formationId with OPPOSITE polarities (favourable & unfavourable)
    const batchPeerFav = {
      ...item(),
      starId,
      palace: 'menh',
      cohostStarIds: ['ta_phu', 'huu_bat'],
      polarity: 'favourable',
      regime: 'formation_peer',
      formationId: 'test-dual-polarity-form',
      formationName: 'Cách cục song cực thử nghiệm',
      peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
      paragraphs: ['SYN_PEER_FAV_BODY'],
    };
    const batchPeerAdv = {
      ...item(),
      starId,
      palace: 'menh',
      cohostStarIds: ['ta_phu', 'huu_bat'],
      polarity: 'unfavourable',
      regime: 'formation_peer',
      formationId: 'test-dual-polarity-form',
      formationName: 'Cách cục song cực thử nghiệm',
      peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
      paragraphs: ['SYN_PEER_ADV_BODY'],
    };

    // Single endpoint returns individual supporting reading PLUS a reordered duplicate of batchPeerFav
    const baseItem = item();
    const singleDuplicatePeerFav = {
      formationName: 'Cách cục song cực thử nghiệm',
      formationId: 'test-dual-polarity-form',
      regime: 'formation_peer',
      polarity: 'favourable',
      cohostStarIds: ['huu_bat', 'ta_phu'], // different array order would defeat naive JSON.stringify!
      palace: 'menh',
      starId,
      paragraphs: ['SYN_PEER_FAV_BODY'],
      conditionVi: baseItem.conditionVi,
      exclusionVi: baseItem.exclusionVi,
      cautionVi: baseItem.cautionVi,
      sourceExplanationVi: baseItem.sourceExplanationVi,
      relationNoticeVi: baseItem.relationNoticeVi,
      attributionVi: baseItem.attributionVi,
      sourceDisclosureVi: baseItem.sourceDisclosureVi,
      applicability: 'APPLIES',
      provenance: baseItem.provenance,
      peerPolicy: { polarityRead: false, suppression: false, netting: false, precedence: 'NONE' },
    };
    const singleIndividual = {
      ...item(),
      starId,
      palace: 'menh',
      cohostStarIds: [],
      polarity: 'neutral',
      paragraphs: ['SYN_SUPPORTING_INDIVIDUAL_BODY'],
    };

    expect(formationPeerDedupeKey('menh', batchPeerFav)).toBe(formationPeerDedupeKey('menh', singleDuplicatePeerFav));
    expect(formationPeerDedupeKey('menh', batchPeerFav)).not.toBe(formationPeerDedupeKey('menh', batchPeerAdv));

    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: 'b3.v3-public-interpretations/2',
        availability: 'released',
        selection: { starId, palaceId: 'menh' },
        interpretations: [singleIndividual, singleDuplicatePeerFav],
        undetermined: false,
      }),
    })));

    const chartReadings = buildChartReadingsPayload({
      menh: {
        readings: [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId, palaceId: 'menh' },
          interpretations: [batchPeerFav, batchPeerAdv],
          undetermined: false,
        }],
      },
    });

    const committedChart = {
      ...chart,
      calendar: chartData.calendar,
      lunarInfo: chartData.lunarInfo,
      normalizedChart: chartData.normalizedChart,
    };

    render(
      <SupportingStarContextualPanel
        star={supStar}
        palace={menhPalace}
        committedChart={committedChart}
        committedBirth={birth}
        chartReadings={chartReadings}
        lunarInfo={chartData.lunarInfo}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('SYN_SUPPORTING_INDIVIDUAL_BODY')).toBeVisible();
    });
    // Reordered duplicate of favourable peer must appear ONCE (deduplicated via canonical formationPeerDedupeKey)
    expect(screen.getAllByText('SYN_PEER_FAV_BODY')).toHaveLength(1);
    // Contrary unfavourable peer must remain visible alongside favourable peer (never hidden/netted)
    expect(screen.getAllByText('SYN_PEER_ADV_BODY')).toHaveLength(1);
  });

  it('resets GeneralStarDisclosure <details open> cleanly when switching to a newly cast chart (Layer 3 & Layer 4)', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async (url) => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: String(url).includes('/supporting-stars/')
          ? 'b3.public-supporting-star-knowledge/1'
          : 'b3.public-star-knowledge/1',
        starId: 'tu_vi',
        displayName: 'Tử Vi',
        scope: 'general',
        publication: { audience: 'public', state: 'withheld' },
      }),
    })));

    const chartA = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    // Chart B has DIFFERENT birth input, but we keep the same palace position & star key to prove chart identity resets <details>
    const chartB = {
      birth: { day: 20, month: 10, year: 1985, hour: 10, gender: -1, name: '' },
      chartData: structuredClone(chartA.chartData),
    };

    const view = render(
      <ElevenLayerReadingHub
        chartData={chartA.chartData}
        userInfo={chartA.birth}
        chartReadings={buildChartReadingsPayload()}
      />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Layer 3 (Chính Tinh): open disclosure on Chart A, then switch to Chart B -> must close!
    await user.click(within(layerTablist).getByRole('tab', { name: /Chính Tinh/ }));
    const majDisclosureA = view.container.querySelector('details.hub-general-knowledge');
    expect(majDisclosureA).toBeTruthy();
    expect(majDisclosureA).not.toHaveAttribute('open');
    await user.click(within(majDisclosureA).getByText(/Kiến thức chung về sao/));
    expect(majDisclosureA).toHaveAttribute('open');

    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartB.chartData}
        userInfo={chartB.birth}
        chartReadings={buildChartReadingsPayload()}
      />,
    );
    const majDisclosureB = view.container.querySelector('details.hub-general-knowledge');
    expect(majDisclosureB).toBeTruthy();
    expect(majDisclosureB).not.toHaveAttribute('open');

    // Layer 4 (Phụ Tinh): open disclosure on Chart B, then switch back to Chart A -> must close!
    await user.click(within(layerTablist).getByRole('tab', { name: /Phụ Tinh/ }));
    const supDisclosureB = view.container.querySelector('details.hub-general-knowledge');
    expect(supDisclosureB).toBeTruthy();
    await user.click(within(supDisclosureB).getByText(/Kiến thức chung về sao/));
    expect(supDisclosureB).toHaveAttribute('open');

    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartA.chartData}
        userInfo={chartA.birth}
        chartReadings={buildChartReadingsPayload()}
      />,
    );
    const supDisclosureA = view.container.querySelector('details.hub-general-knowledge');
    expect(supDisclosureA).toBeTruthy();
    expect(supDisclosureA).not.toHaveAttribute('open');
  });
});

describe('Phase 8D (P8D-05 & P8D-06) — Overview, Palace Details & Hub Accessibility + Vietnamese Clarity', () => {
  it('renders ChartOverview and PalaceDetails cleanly across normal and VCD states with zero axe violations and zero private tokens', async () => {
    const { chartData } = realChartFixture({ day: 5, month: 3, year: 1970, hour: 0, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menhId = chart.menhId;
    const onFocus = vi.fn();

    const { container } = render(
      <div>
        <ChartOverview
          palaces={chart.palaces}
          focusPosition={menhId}
          onFocus={onFocus}
          overlaysByPalace={{}}
          formationPalaces={new Set([menhId])}
          roles={{}}
          anchorName="Mệnh"
        />
        <PalaceDetails
          chart={chart}
          palaceId={menhId}
          starKey={null}
          analysis={null}
          analysisStatus="withheld"
          formations={[]}
          formationsStatus="ready"
          contextualByPalace={{}}
        />
      </div>,
    );

    expect(screen.getByRole('group', { name: 'Sơ đồ 12 cung' })).toBeVisible();
    // VCD Mệnh discloses zero borrowed occupancy honestly in Vietnamese
    expect(container.textContent).toContain('Cung Vô Chính Diệu');
    expect(container.textContent).toContain('không tự mượn chính tinh đối cung');
    expect(container.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(container.textContent).not.toMatch(HAN_RX);
    expect(container.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);

    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);
  });
});
