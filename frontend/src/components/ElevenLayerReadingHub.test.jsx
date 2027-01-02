import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import axe from 'axe-core';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ElevenLayerReadingHub from './ElevenLayerReadingHub';
import ReleasedV3Readings from './ReleasedV3Readings';
import { PALACE_LABELS } from './structuredAnalysisContract.js';
import { EPISTEMIC_BADGES, EPISTEMIC_BADGE_IDS, allEpistemicBadgesSafe, badgeForV3Reading } from '../tuvi/epistemicBadges.js';
import {
  CHU_MENH_BY_BRANCH_1_12,
  NHI_HOP_BY_BRANCH_1_12,
  R_SECTION_ROSTER_31,
  READING_LAYERS,
  SCHOOL_VIEWS,
  SECONDARY_CONTRACT_BOUNDED_FILTERS,
  buildControlledSummaryModel,
  buildFormationLayerModel,
  buildLaiNhanModel,
  buildLayer1TuHoaAttribution,
  buildMenhThanCucModel,
  buildPalaceInteractionSummary,
  buildStarSystemSummary,
  buildTemporalDisplayModel,
  buildTuHoaAndFlyingSummary,
  canonicalCatalogFormationIdOf,
  canonicalFormationIdOf,
  classifyTetVsLapXuanWindow,
  describeNatalBoundary,
  describePalaceTuanTriet,
  formationPeerDedupeKey,
  getPalaceGeometry,
  isCalendarBoundaryUncertain,
  isCalendarYearUncertain,
  nhiHopBranchId,
  resolveFormationLifecycle,
  solarYearToLunarBranch,
  supportingStarsOf,
  supportingToneBucket,
} from '../tuvi/readingLayers.js';
import { normalizeChartReadings } from '../tuvi/chartReadings.js';
import { contextualStarId } from '../tuvi/contextualInterpretations.js';
import { PRIVATE_PUBLIC_TEXT, isSafePublicText } from '../tuvi/publicTextGuard.js';
import { item } from '../test/v3PublicFixtures.js';
import { mapChart } from '../tuvi/chartModel.js';
// Load b3Calendar.js via native Node ESM require (Node 22) so its internal readFileSync(new URL(..., import.meta.url))
// receives a real file:// URL instead of Vitest's transformed module URL.
const { convertB3, publicCalendarBlock } = createRequire(fileURLToPath(import.meta.url))(
  '../../../backend/src/calendar/b3Calendar.js',
);
import { calculateTuVi } from '../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../backend/src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../../backend/src/engine/hourBranch.js';
import { listCatalogStars } from '../../../backend/src/engine/starCatalog.js';
import { branchIndexRelations, nhiHop } from '../../../backend/src/engine/palaceRelation.js';

const AXE_OPTIONS = {
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
    'scrollable-region-focusable': { enabled: false },
    'target-size': { enabled: false },
    'css-orientation-lock': { enabled: false },
  },
};

function realChartFixture(birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' }) {
  const conversion = convertB3({ day: birth.day, month: birth.month, year: birth.year });
  if (!conversion.ok) throw new Error(`convertB3 failed in test fixture: ${conversion.code}`);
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

function makeReleasedResource(chartData) {
  const chart = mapChart(chartData);
  const menh = chart.palaces[chart.menhId];
  const menhMajor = menh.stars.find((s) => s.category === 'chinh_tinh' || s.list === 'major');
  const firstStarId = menhMajor?.starId || 'tu_vi';

  const singleUnit = {
    ...item(),
    starId: firstStarId,
    palace: 'menh',
    cohostStarIds: [],
    polarity: 'favourable',
    paragraphs: ['SYN_CLASSICAL_MENH_READING_PARAGRAPH'],
    conditionVi: 'SYN điều kiện đơn tinh tại cung Mệnh.',
  };
  const formationPeer = {
    ...item(),
    starId: firstStarId,
    palace: 'menh',
    cohostStarIds: [],
    polarity: 'unfavourable',
    formationId: 'cach-cuc-thu-nghiem-song-song',
    formationName: 'Cách cục thử nghiệm song song',
    regime: 'formation_peer',
    peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
    paragraphs: ['SYN_FORMATION_PEER_READING_PARAGRAPH'],
    conditionVi: 'SYN điều kiện cách cục song song.',
  };
  const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
  const payload = {
    schema: 'b3.v3-public-chart-readings/2',
    availability: 'released',
    formations: { ...hold },
    synthesis: { ...hold },
    palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
      palaceId,
      readings: palaceId === 'menh'
        ? [{
          schema: 'b3.v3-public-interpretations/2',
          availability: 'released',
          selection: { starId: firstStarId, palaceId: 'menh' },
          interpretations: [singleUnit, formationPeer],
          undetermined: false,
        }]
        : [],
    })),
  };
  return normalizeChartReadings(payload);
}

const RAW_INTERNAL_ID_RX = /\b(?:MDC-[A-Z0-9-]+|D2P-3|FD-V\d+|FD-P3-\d+|P2:[a-z_]+|P3:[a-z_]+|CLM-[A-Z0-9-]+|CSI-[A-Z0-9-]+|combo_\d+)\b|Vương Đình Chi|Lục Bân Triệu/u;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Phase K — 6 Epistemic Regime Badges', () => {
  it('defines all 6 plain-Vietnamese badges cleanly with zero raw internal IDs', () => {
    expect(EPISTEMIC_BADGE_IDS).toHaveLength(6);
    expect(allEpistemicBadgesSafe()).toBe(true);
    const expectedLabels = [
      'Luận giải cổ điển trực tiếp',
      'Luận giải có điều kiện theo nguyên văn',
      'Suy dẫn có kiểm soát',
      'Phân tích cấu trúc (chưa có luận giải)',
      'Quan điểm riêng theo trường phái',
      'Chưa đủ chứng cứ / chưa xác định',
    ];
    expect(EPISTEMIC_BADGE_IDS.map((id) => EPISTEMIC_BADGES[id].label)).toEqual(expectedLabels);
    for (const id of EPISTEMIC_BADGE_IDS) {
      expect(EPISTEMIC_BADGES[id].label).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(EPISTEMIC_BADGES[id].shortDesc).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(isSafePublicText(EPISTEMIC_BADGES[id].label)).toBe(true);
    }
    expect(badgeForV3Reading({ regime: 'derived_rule' }).id).toBe('controlled_derived');
    expect(badgeForV3Reading({ regime: 'formation_peer' }).id).toBe('source_conditional');
    expect(badgeForV3Reading({ regime: 'explicit_rule' }).id).toBe('source_conditional');
    expect(badgeForV3Reading({ cohostStarIds: [], conditionVi: 'Khi tọa thủ cung Mệnh.' }).id).toBe('source_conditional');
    expect(badgeForV3Reading({ cohostStarIds: [], conditionVi: '   ' }).id).toBe('classical_direct');
    expect(badgeForV3Reading({ cohostStarIds: [] }).id).toBe('classical_direct');
  });
});

describe('Phase K — ElevenLayerReadingHub (11 layers, 3 schools, a11y, isolation)', () => {
  it('renders all 11 layer tabs & 3 school tabs, stays compact by default, and supports full keyboard navigation', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chartReadings = makeReleasedResource(chartData);
    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        formations={[{ id: 'f1', name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', palaceIds: [1, 7] }]}
      />,
    );

    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    const schoolTabs = within(schoolTablist).getAllByRole('tab');
    expect(schoolTabs).toHaveLength(3);
    expect(schoolTabs.map((t) => t.textContent)).toEqual(SCHOOL_VIEWS.map((s) => s.label));
    expect(schoolTabs[0]).toHaveAttribute('aria-selected', 'true');

    // Keyboard navigation across school tabs (ArrowRight / End / Home / ArrowLeft)
    schoolTabs[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(schoolTabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(schoolTabs[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(schoolTabs[2]).toHaveAttribute('aria-selected', 'true');
    expect(schoolTabs[2]).toHaveFocus();
    await user.keyboard('{Home}');
    expect(schoolTabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(schoolTabs[0]).toHaveFocus();

    // All 11 layer tabs present and navigable by keyboard
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    const layerTabs = within(layerTablist).getAllByRole('tab');
    expect(layerTabs).toHaveLength(11);
    expect(layerTabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 1: Lá số/ })).toBeVisible();

    // All <details> disclosures start collapsed (compact defaults)
    for (const det of container.querySelectorAll('details')) {
      expect(det).not.toHaveAttribute('open');
    }

    layerTabs[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(layerTabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 2: Mệnh–Thân–Cục/ })).toBeVisible();
    await user.keyboard('{End}');
    expect(layerTabs[10]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 11: Tổng hợp có kiểm soát/ })).toBeVisible();
    await user.keyboard('{Home}');
    expect(layerTabs[0]).toHaveAttribute('aria-selected', 'true');

    // Opening badge legend shows all 6 epistemic regime badges
    await user.click(screen.getByText('6 mức độ căn cứ'));
    const legend = container.querySelector('.hub-badge-legend');
    expect(legend).toHaveAttribute('open');
    for (const id of EPISTEMIC_BADGE_IDS) {
      expect(legend.textContent).toContain(EPISTEMIC_BADGES[id].label);
    }
  });

  it('enforces strict school isolation for Layer 9 (Lai Nhân Cung): absent in Nam Phái & Trung Châu, structural-only Dần..Hợi in Bắc Phái', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);

    // Pure model verification across all 3 school views
    const namModel = buildLaiNhanModel(chart, chartData.lunarInfo, 'nam_phai');
    const trungModel = buildLaiNhanModel(chart, chartData.lunarInfo, 'trung_chau');
    const bacModel = buildLaiNhanModel(chart, chartData.lunarInfo, 'bac_phai');
    expect(namModel.projected).toBe(false);
    expect(namModel.palaceTitle).toBeNull();
    expect(namModel.noticeVi).toBe('Không dùng trong phái này');
    expect(trungModel.projected).toBe(false);
    expect(trungModel.palaceTitle).toBeNull();
    expect(trungModel.noticeVi).toBe('Không dùng trong phái này');
    expect(bacModel.projected).toBe(true);
    expect(bacModel.branchId).toBeGreaterThanOrEqual(3);
    expect(bacModel.branchId).toBeLessThanOrEqual(12);
    expect(bacModel.tiSuuExcluded).toBe(true);
    expect(bacModel.proseAuthorized).toBe(false);

    // Interactive DOM verification
    render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Lai Nhân/ }));

    // Nam Phái (default): strictly shows 'Không dùng trong phái này', never projects Lai Nhân palace
    expect(screen.getByText('Không dùng trong phái này')).toBeVisible();
    expect(screen.queryByText('Cung Lai Nhân')).not.toBeInTheDocument();

    // Trung Châu: strictly shows 'Không dùng trong phái này', never projects Lai Nhân palace
    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    await user.click(within(schoolTablist).getByRole('tab', { name: /Trung Châu/ }));
    expect(screen.getByText('Không dùng trong phái này')).toBeVisible();
    expect(screen.queryByText('Cung Lai Nhân')).not.toBeInTheDocument();

    // Bắc Phái: shows structural Lai Nhân Cung + 1-6 & 1-9 partners with zero semantic prose
    await user.click(within(schoolTablist).getByRole('tab', { name: /Bắc Phái/ }));
    expect(screen.queryByText('Không dùng trong phái này')).not.toBeInTheDocument();
    expect(screen.getByText('Cung Lai Nhân')).toBeVisible();
    expect(screen.getByText('Quan hệ 1–6 (Nhất Lục cộng tông)')).toBeVisible();
    expect(screen.getByText('Quan hệ 1–9 (Khí số vị)')).toBeVisible();
    expect(screen.getByText(/Chỉ đánh dấu cấu trúc — chưa phát hành lời luận/)).toBeVisible();
  });

  it('traverses all 11 layers cleanly with honest epistemic disclosures, zero raw internal IDs, and zero private tokens', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: 'b3.v3-public-interpretations/2',
        availability: 'no_applicable',
        selection: { starId: 'loc_ton', palaceId: 'menh' },
        interpretations: [],
        undetermined: false,
      }),
      json: async () => ({}),
    })));
    // 1990 = Canh Ngọ (disputed stems Canh Hóa Khoa & Canh Hóa Kỵ!)
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chartReadings = makeReleasedResource(chartData);
    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        formations={[{ id: 'f1', name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', palaceIds: [1, 7] }]}
      />,
    );

    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    const layerTabs = within(layerTablist).getAllByRole('tab');

    for (let i = 0; i < READING_LAYERS.length; i += 1) {
      await user.click(layerTabs[i]);
      const panel = container.querySelector('.hub-layer-panel');
      expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
    }

    // Spot-check key layers:
    // Layer 2: non-age-30 school disclosure
    await user.click(layerTabs[1]);
    expect(container.textContent).toContain('không áp đặt mốc cứng 30 tuổi');

    // Layer 3: Chính Tinh renders released reading + collapsed Kiến thức chung
    await user.click(layerTabs[2]);
    expect(screen.getByText('SYN_CLASSICAL_MENH_READING_PARAGRAPH')).toBeVisible();
    const generalDetails = container.querySelector('details.hub-general-knowledge');
    if (generalDetails) expect(generalDetails).not.toHaveAttribute('open');

    // Layer 6: Trung Châu Tinh Hệ discloses explicitTrungChauPrintVerified: false & zero Vương/Lục prose
    await user.click(layerTabs[5]);
    expect(container.querySelector('.hub-layer-panel').textContent).toContain('chưa đối chiếu bản in Trung Châu Phái');
    expect(container.querySelector('.hub-layer-panel').textContent).not.toMatch(/Vương Đình Chi|Lục Bân Triệu/i);

    // Layer 7: Cách Cục shows released peer (without hardcoded Thành Cách when lifecycle absent) + structural match with Chưa xác định
    await user.click(layerTabs[6]);
    const layer7Panel = container.querySelector('.hub-layer-panel');
    expect(screen.getByText('Cách cục · Cách cục thử nghiệm song song')).toBeVisible();
    expect(screen.getByText('Thiên Ất Củng Mệnh')).toBeVisible();
    expect(within(layer7Panel).getAllByText('Chưa xác định').length).toBeGreaterThanOrEqual(2);
    expect(layer7Panel.querySelector('.hub-formation-peer-block .hub-lifecycle-badge')).toHaveTextContent('Chưa xác định');
    // F5/F6: no h3 nested inside an h4 section in Layer 7
    const headings7 = [...layer7Panel.querySelectorAll('h3, h4')];
    const firstH4Idx = headings7.findIndex((el) => el.tagName === 'H4');
    const lastH3Idx = headings7.map((el) => el.tagName).lastIndexOf('H3');
    expect(firstH4Idx === -1 || lastH3Idx < firstH4Idx).toBe(true);

    // Layer 8: SEC-01 structural-only Tứ Hóa (zero hardcoded classical prose, disputed slots show Chưa xác định without carrier)
    // and WS10 Issue #6: Bắc Phái Phi Tinh & Khâm Thiên blocks are strictly gated to schoolView === 'bac_phai'.
    await user.click(layerTabs[7]);
    const layer8NamText = container.querySelector('.hub-layer-panel').textContent;
    expect(layer8NamText).toContain('Chưa phát hành luận giải Tứ Hóa');
    expect(layer8NamText).toContain('Chưa đủ chứng cứ / chưa xác định');
    expect(layer8NamText).toContain('không hiển thị trong góc nhìn Nam Phái');
    expect(layer8NamText).not.toContain('12 cung (nút) · 48 cung-cạnh Tứ Hóa');
    expect(layer8NamText).not.toMatch(/Phúc Đức chi thần|Chưởng phán sinh sát|Đa quản chi thần|Toàn Thư \(Quyển 2\)/u);

    // Switch to Bắc Phái to verify Phi Tinh & Khâm Thiên blocks and unresolved disputed-edge disclosure
    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    await user.click(within(schoolTablist).getByRole('tab', { name: /Bắc Phái/ }));
    const layer8BacText = container.querySelector('.hub-layer-panel').textContent;
    expect(layer8BacText).toContain('12 cung (nút) · 48 cung-cạnh Tứ Hóa');
    expect(layer8BacText).toContain('21/40 ô có ghi nhận tư liệu Khâm Thiên; 19/40 ô giữ trạng thái chưa phân giải');
    expect(layer8BacText).not.toContain('tư liệu Khâm Thiên xác thực');
    expect(layer8BacText).toContain('giữ trạng thái Chưa xác định (dị bản thiên can)');
    expect(layer8BacText).not.toMatch(/Phúc Đức chi thần|Chưởng phán sinh sát|Đa quản chi thần|Toàn Thư \(Quyển 2\)/u);
    await user.click(within(schoolTablist).getByRole('tab', { name: /Nam Phái/ }));

    // Layer 10: Đại Vận & Lưu Niên interactive Lưu Thái Tuế selector + parallel DV without winner + held items
    await user.click(layerTabs[9]);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Địa chi năm xem (Lưu Thái Tuế)' }), 'Ngọ');
    const layer10Text = container.querySelector('.hub-layer-panel').textContent;
    expect(layer10Text).toContain('Lưu Thái Tuế (Ngọ):');
    expect(layer10Text).toContain('Đẩu Quân:');
    expect(layer10Text).toContain('Nguyệt Hạn:');
    expect(layer10Text).toContain('Tứ Hóa vận hạn');

    // Layer 11: Tổng hợp có kiểm soát — 6+1 axes, narrow Tử Tức VCD, zero polarity netting / scoring
    await user.click(layerTabs[10]);
    const layer11Text = container.querySelector('.hub-layer-panel').textContent;
    expect(layer11Text).toContain('Hình học 6+1 trục chuẩn');
    expect(layer11Text).toContain('Mệnh – Thân');
    expect(layer11Text).toContain('Tật ách (trục đơn độc +1)');
    expect(layer11Text).toContain('+1 Lớp phủ Thân');
    expect(layer11Text).toContain('Không cộng trừ cát hung, không chấm điểm số');
  });

  it('preserves pure model governance invariants (no occupancy mutation, winner null, no netting/scoring)', () => {
    const { chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const snapshot = structuredClone(chart);

    const sys = buildStarSystemSummary(chart, chart.menhId);
    expect(sys.explicitTrungChauPrintVerified).toBe(false);
    expect(sys.borrowedStarsMutateOccupancy).toBe(false);

    const tuHoa = buildTuHoaAndFlyingSummary(chart, chartData.lunarInfo, chartData.calendar);
    expect(tuHoa.available).toBe(true);
    expect(tuHoa.proseReleased).toBe(false);
    expect(tuHoa.topology.nodeCount).toBe(12);
    expect(tuHoa.topology.edgeCount).toBe(48);
    expect(tuHoa.topology.topologyOnly).toBe(true);
    expect(tuHoa.topology.proseAuthorized).toBe(false);
    expect(tuHoa.structuralSlots).toHaveLength(4);
    expect(tuHoa.structuralSlots.every((s) => s.proseReleased === false)).toBe(true);
    expect(tuHoa.khamThienUnresolvedSlots).toBe(19);
    // Disputed slots on Canh (1990) must not emit carrier star names
    const canhKhoa = tuHoa.natalSlots.find((s) => s.slotId === 'hoa_khoa');
    const canhKy = tuHoa.natalSlots.find((s) => s.slotId === 'hoa_ky');
    expect(canhKhoa.unanimous).toBe(false);
    expect(canhKhoa.carrierName).toBeNull();
    expect(canhKy.unanimous).toBe(false);
    expect(canhKy.carrierName).toBeNull();

    const temporal = buildTemporalDisplayModel(chart, 'Tí');
    expect(temporal.daiVanParallel.winner).toBeNull();
    expect(temporal.temporalProseAllowed).toBe(false);
    expect(temporal.luuThaiTue.branch).toBe('Tí');

    const summary = buildControlledSummaryModel(chart, makeReleasedResource(chartData));
    expect(summary.vcdStatus.borrowedStarsMutateOccupancy).toBe(false);
    expect(summary.axes).toHaveLength(6);
    expect(summary.traceableSummary.polarityNetting).toBe(false);
    expect(summary.traceableSummary.numericScore).toBeNull();
    expect(summary.traceableSummary.freeFormProseReleased).toBe(false);

    // Natal chart occupancy is never mutated by any layer model
    expect(chart).toEqual(snapshot);
  });

  it('passes axe-core automated WCAG accessibility checks with zero violations and preserves @media print rules', async () => {
    const { birth, chartData } = realChartFixture();
    const chartReadings = makeReleasedResource(chartData);
    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
    );
    const result = await axe.run(container, AXE_OPTIONS);
    expect(result.violations).toEqual([]);

    const css = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), 'ElevenLayerReadingHub.css'),
      'utf8',
    );
    expect(css).toMatch(/@media\s+print\s*\{/);
    expect(css).toMatch(/\.hub-school-bar[\s\S]*display:\s*none/);
  });

  it('SEC-02: never hardcodes Thành Cách when item.lifecycle is absent and honors explicit backend lifecycle objects', () => {
    const { chartData } = realChartFixture();
    const res = makeReleasedResource(chartData);
    const modelNoLifecycle = buildFormationLayerModel(res, [{ id: 'f1', name: 'Test', type: 'cat_cach', palaceIds: [1] }]);
    expect(modelNoLifecycle.releasedPeers[0].lifecycle.id).toBe('unresolved');
    expect(modelNoLifecycle.releasedPeers[0].lifecycle.label).toBe('Chưa xác định');
    expect(modelNoLifecycle.structuralMatches[0].lifecycle.id).toBe('unresolved');

    const withExplicit = buildFormationLayerModel(
      {
        status: 'available',
        palaces: [{
          palaceId: 'menh',
          readings: [{
            availability: 'released',
            interpretations: [{ regime: 'formation_peer', starId: 'tu_vi', lifecycle: { state: 'pha_cach' } }],
          }],
        }],
      },
      [{ id: 'f2', name: 'Explicit Rescue', type: 'cat_cach', palaceIds: [1], lifecycle: { state: 'cuu_giai' } }],
    );
    expect(withExplicit.releasedPeers[0].lifecycle.id).toBe('pha_cach');
    expect(withExplicit.releasedPeers[0].lifecycle.label).toBe('Phá Cách');
    expect(withExplicit.structuralMatches[0].lifecycle.id).toBe('cuu_giai');
    expect(withExplicit.structuralMatches[0].lifecycle.label).toBe('Cứu Giải');
  });

  it('F1 / SEC-03: distinguishes loading, network error, invalid_response, and absent released readings on Layer 3 & Layer 4', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const emptyAvail = {
      status: 'available',
      availability: 'no_applicable',
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({ palaceId, readings: [] })),
    };

    const view = render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={{ status: 'loading' }} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Chính Tinh/ }));
    expect(screen.getByText('Đang tải diễn giải đã phát hành...')).toBeVisible();

    view.rerender(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={{ status: 'unavailable' }} />);
    expect(screen.getByText('Không tải được diễn giải đã phát hành.')).toBeVisible();

    view.rerender(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={{ status: 'invalid_response' }} />);
    expect(screen.getByText(/dữ liệu phản hồi không hợp lệ/)).toBeVisible();

    view.rerender(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={emptyAvail} />);
    expect(screen.getByText(/Chưa có diễn giải đã phát hành cho lựa chọn này/)).toBeVisible();

    // Layer 4 (Phụ Tinh) also reflects loading / error / invalid_response distinctly
    await user.click(within(layerTablist).getByRole('tab', { name: /Phụ Tinh/ }));
    view.rerender(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={{ status: 'unavailable' }} />);
    expect(screen.getByText('Không tải được diễn giải đã phát hành.')).toBeVisible();
    view.rerender(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={{ status: 'invalid_response' }} />);
    expect(screen.getByText(/dữ liệu phản hồi không hợp lệ/)).toBeVisible();
  });

  it('does not claim classical provenance for an unevaluable supporting-star selection', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const selected = supportingStarsOf(menh).find((s) => contextualStarId(s));
    expect(selected).toBeDefined();
    const starId = contextualStarId(selected);
    const base = makeReleasedResource(chartData);
    const chartReadings = {
      ...base,
      palaces: base.palaces.map((p) => p.palaceId === 'menh' ? {
        ...p,
        readings: [...p.readings, {
          availability: 'not_evaluable',
          selection: { starId, palaceId: 'menh' },
          interpretations: [],
          undetermined: true,
        }],
      } : p),
    };

    const { container, rerender } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        selection={{ palaceId: menh.id, star: selected }}
      />,
    );
    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(tabs).getByRole('tab', { name: /Phụ Tinh/ }));
    const header = within(container.querySelector('.hub-layer-panel-header'));
    expect(header.getByText(EPISTEMIC_BADGES.unresolved.label)).toBeVisible();
    expect(header.queryByText(EPISTEMIC_BADGES.source_conditional.label)).not.toBeInTheDocument();
    expect(screen.getByText(/Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho phụ tinh này/)).toBeVisible();

    // A released reading for this exact selection still receives its real provenance label.
    const nowReleased = {
      ...chartReadings,
      palaces: chartReadings.palaces.map((p) => p.palaceId === 'menh' ? {
        ...p,
        readings: p.readings.map((r) => r.selection.starId === starId ? {
          ...r,
          availability: 'released',
          interpretations: [{ ...item(), starId, palace: 'menh', regime: 'explicit_rule', cohostStarIds: [] }],
          undetermined: false,
        } : r),
      } : p),
    };
    rerender(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={nowReleased}
        selection={{ palaceId: menh.id, star: selected }}
      />,
    );
    expect(header.getByText(EPISTEMIC_BADGES.source_conditional.label)).toBeVisible();
  });

  it('F2 & F6: reads tuviInfo.cucInfo when normalizedChart is null and guards null thanOverlay.branchName', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const legacyChartData = {
      ...chartData,
      normalizedChart: null,
      tuviInfo: {
        ...chartData.tuviInfo,
        boxes: Object.fromEntries(
          Object.entries(chartData.tuviInfo.boxes).map(([id, box]) => [id, { ...box, chiName: '' }]),
        ),
      },
    };
    const { container } = render(<ElevenLayerReadingHub chartData={legacyChartData} userInfo={birth} />);
    expect(container.querySelector('.hub-layer-panel').textContent).toContain(chartData.tuviInfo.cucInfo);

    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
    expect(container.querySelector('.hub-layer-panel').textContent).not.toContain('()');
  });

  it('F3: clears local Hub palace override when TuViChart selection prop changes', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const view = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        selection={{ palaceId: 1, star: null }}
      />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tam Phương/ }));
    const select = screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' });
    expect(select).toHaveValue('1');

    // User manually overrides palace in Hub dropdown to palace 5
    await user.selectOptions(select, '5');
    expect(select).toHaveValue('5');

    // User clicks palace 9 on TuViChart -> Hub immediately follows selection 9 instead of staying stuck on 5
    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        selection={{ palaceId: 9, star: null }}
      />,
    );
    expect(select).toHaveValue('9');
  });

  it('F4: fails closed on Layer 8 (Tứ Hóa/Phi Tinh) and Layer 9 (Lai Nhân Cung) when calendar certainty is BOUNDARY_UNCERTAIN or yearCertainty is UNCERTAIN', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const uncertainChartData = {
      ...chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
    };
    const chart = mapChart(uncertainChartData);

    // Pure model fail-closed checks (calendar certainty & lunar.yearCertainty)
    const thBoundary = buildTuHoaAndFlyingSummary(chart, uncertainChartData.lunarInfo, uncertainChartData.calendar);
    expect(thBoundary.available).toBe(false);
    expect(thBoundary.uncertainCalendar).toBe(true);
    expect(thBoundary.natalSlots).toEqual([]);
    expect(thBoundary.topology).toBeNull();
    expect(thBoundary.noticeVi).toBe('Chưa xác định do ranh giới lịch không chắc chắn');

    const thYearUnc = buildTuHoaAndFlyingSummary(chart, { ...chartData.lunarInfo, yearCertainty: 'UNCERTAIN' }, chartData.calendar);
    expect(thYearUnc.available).toBe(false);
    expect(thYearUnc.uncertainCalendar).toBe(true);

    const lnBoundary = buildLaiNhanModel(chart, uncertainChartData.lunarInfo, 'bac_phai', uncertainChartData.calendar);
    expect(lnBoundary.projected).toBe(false);
    expect(lnBoundary.uncertainCalendar).toBe(true);
    expect(lnBoundary.palaceTitle).toBeNull();
    expect(lnBoundary.noticeVi).toBe('Chưa xác định do ranh giới lịch không chắc chắn');

    // Interactive DOM fail-closed check on Layer 8 & Layer 9 (Bắc Phái)
    render(<ElevenLayerReadingHub chartData={uncertainChartData} userInfo={birth} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tứ Hóa/ }));
    expect(screen.getByText('Chưa xác định do ranh giới lịch không chắc chắn')).toBeVisible();
    expect(screen.queryByText(/12 cung \(nút\) · 48 cung-cạnh/)).not.toBeInTheDocument();

    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    await user.click(within(schoolTablist).getByRole('tab', { name: /Bắc Phái/ }));
    await user.click(within(layerTablist).getByRole('tab', { name: /Lai Nhân/ }));
    expect(screen.getByText('Chưa xác định do ranh giới lịch không chắc chắn')).toBeVisible();
    expect(screen.queryByText('Cung Lai Nhân')).not.toBeInTheDocument();
  });

  it('A008: surfaces loading and error/retry states on Layer 7 (Cách Cục) and Layer 11 (Tổng hợp) instead of masking as empty', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const retryReadings = vi.fn();

    const view = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={{ status: 'loading' }}
        formationsStatus="loading"
      />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Layer 7 loading state (both chartReadings and formationsStatus)
    await user.click(within(layerTablist).getByRole('tab', { name: /Cách Cục/ }));
    const layer7Statuses = within(view.container.querySelector('.hub-layer-panel')).getAllByRole('status');
    expect(layer7Statuses.some((el) => el.textContent.includes('Đang tải diễn giải đã phát hành'))).toBe(true);
    expect(layer7Statuses.some((el) => el.textContent.includes('Đang đối chiếu cách cục cấu trúc'))).toBe(true);
    expect(screen.queryByText('Chưa có lời luận cách cục đã phát hành áp dụng trên lá số này.')).not.toBeInTheDocument();

    // Layer 7 error states + retry callback
    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={{ status: 'unavailable', retry: retryReadings }}
        formationsStatus="error"
      />,
    );
    const layer7Alerts = within(view.container.querySelector('.hub-layer-panel')).getAllByRole('alert');
    expect(layer7Alerts.some((el) => el.textContent.includes('Không tải được diễn giải đã phát hành.'))).toBe(true);
    expect(layer7Alerts.some((el) => el.textContent.includes('Thông tin cách cục cấu trúc tạm chưa có sẵn'))).toBe(true);
    await user.click(within(view.container.querySelector('.hub-layer-panel')).getByRole('button', { name: 'Thử lại' }));
    expect(retryReadings).toHaveBeenCalledTimes(1);

    // Layer 11 loading & error states
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={{ status: 'loading' }}
      />,
    );
    expect(within(view.container.querySelector('.hub-layer-panel')).getByRole('status')).toHaveTextContent('Đang tải diễn giải đã phát hành...');
    expect(screen.queryByText(/Hiện có 0 mục diễn giải đơn lẻ/)).not.toBeInTheDocument();
    expect(screen.queryByText(/0 mục Cát/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Chưa có diễn giải phát hành tại:/)).not.toBeInTheDocument();

    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={{ status: 'error', retry: retryReadings }}
      />,
    );
    expect(within(view.container.querySelector('.hub-layer-panel')).getByRole('alert')).toHaveTextContent('Không tải được diễn giải đã phát hành.');
    expect(screen.queryByText(/0 mục Cát/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Chưa có diễn giải phát hành tại:/)).not.toBeInTheDocument();
    await user.click(within(view.container.querySelector('.hub-layer-panel')).getByRole('button', { name: 'Thử lại' }));
    expect(retryReadings).toHaveBeenCalledTimes(2);
  });

  it('A016: resets stale local palace and Lưu Thái Tuế dropdown selections when chartData changes', async () => {
    const user = userEvent.setup();
    const first = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const second = realChartFixture({ day: 20, month: 10, year: 1985, hour: 20, gender: -1, name: '' });
    const secondMenhId = String(mapChart(second.chartData).menhId);
    const nonMenhPos = secondMenhId === '5' ? '6' : '5';

    const view = render(<ElevenLayerReadingHub chartData={first.chartData} userInfo={first.birth} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Override palace dropdown on Layer 5 and year branch on Layer 10
    await user.click(within(layerTablist).getByRole('tab', { name: /Tam Phương/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' }), nonMenhPos);
    expect(screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' })).toHaveValue(nonMenhPos);

    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Địa chi năm xem (Lưu Thái Tuế)' }), 'Ngọ');
    expect(screen.getByRole('combobox', { name: 'Địa chi năm xem (Lưu Thái Tuế)' })).toHaveValue('Ngọ');

    // Regenerating chart with a new chartData resets both dropdowns
    view.rerender(<ElevenLayerReadingHub chartData={second.chartData} userInfo={second.birth} />);
    expect(screen.getByRole('combobox', { name: 'Địa chi năm xem (Lưu Thái Tuế)' })).toHaveValue('');

    await user.click(within(layerTablist).getByRole('tab', { name: /Tam Phương/ }));
    expect(screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' })).toHaveValue(secondMenhId);
  });

  it('A017: GeneralStarDisclosure uses role="alert" for error states and offers a working Thử lại button for retryable failures', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chartReadings = makeReleasedResource(chartData);
    const chart = mapChart(chartData);
    const menhMajor = chart.palaces[chart.menhId].stars.find((s) => s.category === 'chinh_tinh' || s.list === 'major');
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 500, text: async () => '' })
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => 'not-json' })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          schema: 'b3.public-star-knowledge/1',
          starId: menhMajor.starId,
          displayName: menhMajor.name,
          scope: 'general',
          publication: { audience: 'public', state: 'withheld' },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Chính Tinh/ }));

    const disclosure = document.querySelector('details.hub-general-knowledge');
    expect(disclosure).toBeTruthy();
    await user.click(within(disclosure).getByText(/Kiến thức chung về sao/));

    const alert = await within(disclosure).findByRole('alert');
    expect(alert).toHaveTextContent('Máy chủ chưa thể tải thông tin sao');
    await user.click(within(alert).getByRole('button', { name: 'Thử lại' }));

    // invalid_response also uses role="alert" (non-retryable)
    const invalidAlert = await within(disclosure).findByRole('alert');
    expect(invalidAlert).toHaveTextContent('Thông tin sao hiện chưa khả dụng.');
    expect(within(disclosure).queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();

    // Closing and reopening triggers a fresh fetch which resolves to withheld (role="status")
    await user.click(within(disclosure).getByText(/Kiến thức chung về sao/));
    await user.click(within(disclosure).getByText(/Kiến thức chung về sao/));
    const status = await within(disclosure).findByRole('status');
    expect(status).toHaveTextContent('Ý nghĩa tổng quan của sao này chưa được phát hành.');
    expect(within(disclosure).queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
  });
});

describe('WS-I — Product Integration, 4-Axis Lifecycle, Palace Interactions, Temporal Holds, 7-Theme Summary & Navigation', () => {
  it('resolves backend 4-axis formation lifecycle DTOs, metadata shapes, and simultaneous Phá Cách + Cứu Giải without netting', () => {
    // Absent or all-unresolved fails closed to unresolved
    expect(resolveFormationLifecycle(null).id).toBe('unresolved');
    expect(resolveFormationLifecycle({ lifecycle: {} }).id).toBe('unresolved');
    expect(resolveFormationLifecycle({
      lifecycle: { thanhCach: 'UNRESOLVED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' },
    }).id).toBe('unresolved');

    // Legacy state/status/id shape still honored first
    expect(resolveFormationLifecycle({ lifecycle: { state: 'pha_cach' } }).id).toBe('pha_cach');
    expect(resolveFormationLifecycle({ lifecycle: { status: 'cuu_giai' } }).id).toBe('cuu_giai');

    // Pure Thanh Cach DTO
    const cleanThanh = resolveFormationLifecycle({
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' },
    });
    expect(cleanThanh.id).toBe('thanh_cach');
    expect(cleanThanh.label).toBe('Thành Cách');
    expect(cleanThanh.hasSimultaneousBreakAndRescue).toBe(false);
    expect(cleanThanh.activeAxes.map((ax) => ax.badge.id)).toEqual(['thanh_cach']);

    // WS10 Issue #5: *_HELD qualifiers stay neutral/unresolved disclosures while keeping thanhCach: SOURCE_BACKED primary
    const heldQualifiers = resolveFormationLifecycle({
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'DISPUTED_HELD', bienCach: 'UNRESOLVED', cuuGiai: 'GATED_HELD' },
    });
    expect(heldQualifiers.id).toBe('thanh_cach');
    expect(heldQualifiers.hasSimultaneousBreakAndRescue).toBe(false);
    expect(heldQualifiers.activeAxes.map((ax) => ax.badge.id)).toEqual(['thanh_cach']);
    expect(heldQualifiers.heldAxes.map((ax) => ax.axis)).toEqual(['phaCach', 'cuuGiai']);
    for (const ax of [...heldQualifiers.activeAxes, ...heldQualifiers.heldAxes]) {
      expect(ax.statusLabelVi).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(isSafePublicText(ax.statusLabelVi)).toBe(true);
      expect(isSafePublicText(ax.noteVi)).toBe(true);
    }

    // Genuine active simultaneous break (SOURCE_BACKED) + rescue (SOURCE_BACKED) preserved without netting
    const bothBreakAndRescue = resolveFormationLifecycle({
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'SOURCE_BACKED', bienCach: 'UNRESOLVED', cuuGiai: 'SOURCE_BACKED' },
    });
    expect(bothBreakAndRescue.id).toBe('pha_cach');
    expect(bothBreakAndRescue.hasSimultaneousBreakAndRescue).toBe(true);
    expect(bothBreakAndRescue.activeAxes.map((ax) => ax.badge.id)).toEqual(['thanh_cach', 'pha_cach', 'cuu_giai']);

    // Gated cuuGiai without active phaCach keeps thanhCach primary and discloses cuuGiai as held qualifier
    const gatedCuuGiai = resolveFormationLifecycle({
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'GATED_HELD' },
    });
    expect(gatedCuuGiai.id).toBe('thanh_cach');
    expect(gatedCuuGiai.heldAxes.map((ax) => ax.axis)).toEqual(['cuuGiai']);

    // Bien Cach precedence when genuinely active
    const bienCach = resolveFormationLifecycle({
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'SOURCE_BACKED', cuuGiai: 'UNRESOLVED' },
    });
    expect(bienCach.id).toBe('bien_cach');

    // Metadata nested object shape with held qualifiers keeps thanh_cach primary and exposes heldAxes
    const metaShape = resolveFormationLifecycle({
      formationLifecycleMetadata: {
        thanhCach: { status: 'SOURCE_BACKED_PRIMARY_SPAN' },
        phaCach: { status: 'QUALIFIER_Q195_DIMINISHES_NOT_HARD_BREAKER' },
        bienCach: { status: 'UNRESOLVED_NO_PRIMARY_CLAUSE' },
        cuuGiai: { status: 'PRIMARY_RECOVERY_CLAUSE_UNDEFINED_SET' },
      },
    });
    expect(metaShape.id).toBe('thanh_cach');
    expect(metaShape.hasSimultaneousBreakAndRescue).toBe(false);
    expect(metaShape.activeAxes.map((ax) => ax.badge.id)).toEqual(['thanh_cach']);
    expect(metaShape.heldAxes.map((ax) => ax.axis)).toEqual(['phaCach', 'cuuGiai']);
  });

  it('renders Layer 7 separated sections, simultaneous 4-axis lifecycle badges, and collapsed structural evidence disclosure', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const menhMajor = menh.stars.find((s) => s.category === 'chinh_tinh' || s.list === 'major');
    const starId = menhMajor?.starId || 'tu_vi';

    const peerWithBothAxes = {
      ...item(),
      starId,
      palace: 'menh',
      cohostStarIds: [],
      polarity: 'mixed',
      formationName: 'Tổ hợp đối chứng đa trục',
      regime: 'formation_peer',
      peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'DISPUTED_HELD', bienCach: 'UNRESOLVED', cuuGiai: 'GATED_HELD' },
      paragraphs: ['SYN_FORMATION_4AXIS_PARAGRAPH'],
      conditionVi: 'SYN điều kiện cách cục 4 trục.',
    };
    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const chartReadings = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === 'menh'
          ? [{
            schema: 'b3.v3-public-interpretations/2',
            availability: 'released',
            selection: { starId, palaceId: 'menh' },
            interpretations: [peerWithBothAxes],
            undetermined: false,
          }]
          : [],
      })),
    });

    const formations = [
      {
        id: 'struct_1',
        name: 'Cấu trúc đồng hiện thử nghiệm',
        type: 'dac_biet_cach',
        palaceIds: [chart.menhId],
        anchorPalaceId: chart.menhId,
        gradeStatus: 'met',
        certainty: 'rule_match_only',
        placements: [{ starId, star: menhMajor?.name || 'Tử Vi', palaces: [chart.menhId] }],
        lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'QUALIFIER_HELD', bienCach: 'UNRESOLVED', cuuGiai: 'GATED_HELD' },
      },
      {
        id: 'struct_proto_guard',
        name: 'Cấu trúc kiểm thử prototype',
        type: 'cat_cach',
        palaceIds: [chart.menhId],
        gradeStatus: 'toString',
        certainty: 'rule_match_only',
        placements: [],
      },
    ];

    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        formations={formations}
      />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Cách Cục/ }));

    const panel = container.querySelector('.hub-layer-panel');
    expect(panel.textContent).toContain('Cách cục có luận giải đã phát hành (1)');
    expect(panel.textContent).toContain('Cách cục nhận diện cấu trúc (chưa phát hành luận giải) (2)');
    // Held qualifiers (DISPUTED_HELD / QUALIFIER_HELD / GATED_HELD) keep Thành Cách primary and show neutral held disclosures
    expect(within(panel).getAllByText('Thành Cách').length).toBeGreaterThanOrEqual(2);
    expect(within(panel).getAllByText('Phá Cách: còn dị bản nguồn').length).toBeGreaterThanOrEqual(1);
    expect(within(panel).getAllByText('Phá Cách: giữ ranh giới nguồn').length).toBeGreaterThanOrEqual(1);
    expect(within(panel).getAllByText('Cứu Giải: giữ ranh giới nguồn').length).toBeGreaterThanOrEqual(2);
    expect(panel.querySelectorAll('.hub-formation-peer-block .hub-lifecycle--pha, .hub-list-row--stacked .hub-lifecycle--pha')).toHaveLength(0);
    // Layer 7 heading hierarchy: single h3 for layer title, h4 for both subsections, h5/h6 inside peer readings
    expect(panel.querySelectorAll('h3')).toHaveLength(1);
    expect([...panel.querySelectorAll('h4')].map((el) => el.textContent)).toEqual([
      'Cách cục có luận giải đã phát hành (1)',
      'Cách cục nhận diện cấu trúc (chưa phát hành luận giải) (2)',
    ]);

    // Every <details> in Layer 7 starts collapsed
    for (const det of panel.querySelectorAll('details')) {
      expect(det).not.toHaveAttribute('open');
    }

    // Expanding structural evidence disclosure shows participating stars & 4-axis breakdown + prototype-safe gradeLabel
    await user.click(within(panel).getByText('Điều kiện & đối chứng cấu trúc (Cấu trúc đồng hiện thử nghiệm)'));
    await user.click(within(panel).getByText('Điều kiện & đối chứng cấu trúc (Cấu trúc kiểm thử prototype)'));
    expect(panel.textContent).toContain('Chỉ ghi nhận đối chiếu cấu trúc sao — chưa phát hành lời luận');
    expect(panel.textContent).toContain('Chưa có thông tin phân hạng');
    expect(panel.textContent).not.toContain('function toString');
    expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);

    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);
  });

  it('supports Layer 3/4 co-hosting star quick-switch chips, palace interaction summary, and explicit vs derived badge clarity', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 3, month: 11, year: 1992, hour: 0, gender: -1, name: '' });
    const chart = mapChart(chartData);
    const snapshot = structuredClone(chart);

    const dualMajorPalace = Object.values(chart.palaces).find(
      (p) => p.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major').length >= 2,
    );
    const vcdPalace = Object.values(chart.palaces).find(
      (p) => p.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major').length === 0,
    );
    expect(dualMajorPalace).toBeDefined();
    expect(vcdPalace).toBeDefined();

    // Pure buildPalaceInteractionSummary checks (zero chart mutation, VCD invariant)
    const dualSummary = buildPalaceInteractionSummary(chart, dualMajorPalace.id);
    expect(dualSummary.hasCohostingMajors).toBe(true);
    expect(dualSummary.cohostingMajors.length).toBeGreaterThanOrEqual(2);
    expect(dualSummary.vcdBorrowing.borrowedStarsMutateOccupancy).toBe(false);
    expect(dualSummary.tamPhuongTuChinh.tamHop).toHaveLength(2);
    expect(dualSummary.tamPhuongTuChinh.doiCung).toBeTruthy();

    const vcdSummary = buildPalaceInteractionSummary(chart, vcdPalace.id);
    expect(vcdSummary.isVoChinhDieu).toBe(true);
    expect(vcdSummary.vcdBorrowing.borrowedStarsMutateOccupancy).toBe(false);
    const vcdByFn = buildPalaceInteractionSummary(chart, 'menh');
    expect(vcdByFn.isVoChinhDieu).toBe(true);
    expect(vcdByFn.vcdBorrowing.borrowedStarsMutateOccupancy).toBe(false);
    expect(chart).toEqual(snapshot);

    const dualMajors = dualMajorPalace.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major');
    const firstStar = dualMajors[0];
    const secondStar = dualMajors[1];
    const dualFnId = Object.keys(PALACE_LABELS).find(
      (id) => PALACE_LABELS[id].toLocaleUpperCase('vi') === (dualMajorPalace.functionLabel || dualMajorPalace.cungName).toLocaleUpperCase('vi'),
    );

    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const chartReadings = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === dualFnId
          ? [
            {
              schema: 'b3.v3-public-interpretations/2',
              availability: 'released',
              selection: { starId: firstStar.starId, palaceId: dualFnId },
              interpretations: [{
                ...item(),
                starId: firstStar.starId,
                palace: dualFnId,
                regime: 'explicit_rule',
                cohostStarIds: [],
                paragraphs: ['SYN_EXPLICIT_COHOST_FIRST'],
              }],
              undetermined: false,
            },
            {
              schema: 'b3.v3-public-interpretations/2',
              availability: 'released',
              selection: { starId: secondStar.starId, palaceId: dualFnId },
              interpretations: [{
                ...item(),
                starId: secondStar.starId,
                palace: dualFnId,
                regime: 'derived_rule',
                cohostStarIds: [],
                paragraphs: ['SYN_DERIVED_COHOST_SECOND'],
              }],
              undetermined: false,
            },
          ]
          : [],
      })),
    });

    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        selection={{ palaceId: dualMajorPalace.id, star: null }}
      />,
    );

    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Chính Tinh/ }));

    // Coverage pill + explicit reading active initially
    expect(container.textContent).toContain('Phủ 1/12 cung · 2 mục');
    expect(screen.getByText('SYN_EXPLICIT_COHOST_FIRST')).toBeVisible();
    const chipGroup = screen.getByRole('group', { name: new RegExp(`Chuyển nhanh chính tinh tại cung`) });
    const chips = within(chipGroup).getAllByRole('button');
    expect(chips).toHaveLength(dualMajors.length);
    expect(chips[0]).toHaveAttribute('aria-pressed', 'true');

    // Click second co-host star chip -> switches reading to derived_rule and keeps single chip control (no redundant select)
    await user.click(chips[1]);
    expect(chips[1]).toHaveAttribute('aria-pressed', 'true');
    expect(chips[0]).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('SYN_DERIVED_COHOST_SECOND')).toBeVisible();
    expect(container.querySelector('.hub-layer-panel').textContent).toContain('Suy dẫn có kiểm soát');
    expect(screen.queryByRole('combobox', { name: new RegExp(`Chọn chính tinh tại cung`) })).not.toBeInTheDocument();

    // Interaction summary card renders co-hosting & VCD/Tam Phương context without opening general knowledge
    expect(screen.getByRole('region', { name: new RegExp(`Tương tác tại cung`) })).toBeVisible();
    const generalDetails = container.querySelector('details.hub-general-knowledge');
    if (generalDetails) expect(generalDetails).not.toHaveAttribute('open');

    // Jump to Layer 4 Phụ Tinh via interaction card action
    const toSupportingBtn = screen.queryByRole('button', { name: /phụ tinh cùng cung/ });
    if (toSupportingBtn) {
      await user.click(toSupportingBtn);
      expect(screen.getByRole('heading', { level: 3, name: /Tầng 4: Phụ Tinh/ })).toHaveFocus();
      const supGroup = screen.getByRole('group', { name: new RegExp(`Chuyển nhanh phụ tinh tại cung`) });
      const supButtons = within(supGroup).getAllByRole('button');
      expect(screen.queryByRole('combobox', { name: new RegExp(`Chọn phụ tinh tại cung`) })).not.toBeInTheDocument();
      if (supButtons.length > 1) {
        await user.click(supButtons[1]);
        expect(supButtons[1]).toHaveAttribute('aria-pressed', 'true');
      }
    }

    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);
  });

  it('surfaces Layer 10 Tiểu Vận hold, calendar/hour uncertainty guard, and period distinctions', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 23, gender: 1, name: '' });
    const uncertainChartData = {
      ...chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
    };
    const chart = mapChart(uncertainChartData);

    const temporal = buildTemporalDisplayModel(
      chart,
      'Ngọ',
      uncertainChartData.calendar,
      uncertainChartData.lunarInfo,
      birth,
    );
    expect(temporal.tieuVan.held).toBe(true);
    expect(temporal.dauQuan.held).toBe(true);
    expect(temporal.nguyetHan.held).toBe(true);
    expect(temporal.tuHoaVanHan.held).toBe(true);
    expect(temporal.daiVanParallel.winner).toBeNull();
    expect(temporal.temporalProseAllowed).toBe(false);
    expect(temporal.calendarUncertainty.hasUncertainty).toBe(true);
    expect(temporal.calendarUncertainty.calendarUncertain).toBe(true);
    expect(temporal.calendarUncertainty.hourUncertain).toBe(true);
    expect(temporal.periodStatusLabels.length).toBeGreaterThanOrEqual(6);

    // Missing / null / empty birth hour must fail closed to uncertain (HOUR_UNKNOWN)
    for (const missingBirth of [
      { day: 15, month: 6, year: 1990, gender: 1 },
      { day: 15, month: 6, year: 1990, hour: null, gender: 1 },
      { day: 15, month: 6, year: 1990, hour: '', gender: 1 },
    ]) {
      const tMissing = buildTemporalDisplayModel(chart, 'Ngọ', chartData.calendar, chartData.lunarInfo, missingBirth);
      expect(tMissing.calendarUncertainty.hourUncertain).toBe(true);
      expect(tMissing.calendarUncertainty.hasUncertainty).toBe(true);
      expect(tMissing.calendarUncertainty.reasonCode).toBe('HOUR_UNKNOWN');
    }

    const { container } = render(<ElevenLayerReadingHub chartData={uncertainChartData} userInfo={birth} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));

    const panel = container.querySelector('.hub-layer-panel');
    expect(panel.textContent).toContain('Kiểm tra ranh giới lịch & giờ sinh:');
    expect(panel.textContent).toContain('Tiểu Vận — giữ trạng thái chưa mở');
    expect(panel.textContent).toContain('Phân biệt phạm vi các tầng vận hạn');
    expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);

    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);
  });

  it('renders Layer 11 knowledgeCounts, +1 Thân overlay, 7 traceable thematic buckets with jump navigation, and Prev/Next layer footer navigation', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const menhMajor = menh.stars.find((s) => s.category === 'chinh_tinh' || s.list === 'major');
    const quanLocPalace = Object.values(chart.palaces).find(
      (p) => (p.functionLabel || p.cungName || '').toLocaleUpperCase('vi').includes('QUAN LỘC'),
    );
    const quanLocMajor = quanLocPalace?.stars.find((s) => s.category === 'chinh_tinh' || s.list === 'major');

    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const chartReadings = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => {
        if (palaceId === 'menh' && menhMajor) {
          return {
            palaceId,
            readings: [{
              schema: 'b3.v3-public-interpretations/2',
              availability: 'released',
              selection: { starId: menhMajor.starId, palaceId: 'menh' },
              interpretations: [
                { ...item(), starId: menhMajor.starId, palace: 'menh', cohostStarIds: [], polarity: 'favourable', paragraphs: ['SYN_MENH_EXPLICIT'] },
                {
                  ...item(),
                  starId: menhMajor.starId,
                  palace: 'menh',
                  cohostStarIds: [],
                  polarity: 'unfavourable',
                  formationName: 'Cách cục song song',
                  regime: 'formation_peer',
                  peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
                  lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' },
                  paragraphs: ['SYN_MENH_FORMATION'],
                },
              ],
              undetermined: false,
            }],
          };
        }
        if (palaceId === 'quan_loc' && quanLocMajor) {
          return {
            palaceId,
            readings: [{
              schema: 'b3.v3-public-interpretations/2',
              availability: 'released',
              selection: { starId: quanLocMajor.starId, palaceId: 'quan_loc' },
              interpretations: [{
                ...item(),
                starId: quanLocMajor.starId,
                palace: 'quan_loc',
                regime: 'derived_rule',
                cohostStarIds: [],
                paragraphs: ['SYN_QUAN_LOC_DERIVED'],
              }],
              undetermined: false,
            }],
          };
        }
        return { palaceId, readings: [] };
      }),
    });

    const formations = [{ id: 'f_ws_i', name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', palaceIds: [chart.menhId] }];
    const summaryModel = buildControlledSummaryModel(chart, chartReadings, 'nam_phai', formations);
    expect(summaryModel.axes).toHaveLength(6);
    expect(summaryModel.knowledgeCounts).toEqual({
      explicitCount: 1,
      derivedCount: 1,
      releasedFormationCount: 1,
      structuralFormationCount: 1,
      palacesWithReadingsCount: 2,
      totalReleasedUnits: 3,
      notEvaluableCount: 0,
    });
    expect(summaryModel.analyticalOverlay.label).toBe('+1 Lớp phủ Thân');
    expect(summaryModel.thematicBuckets.map((b) => b.title)).toEqual([
      'Tính cách & xu hướng hành vi',
      'Sự nghiệp & công việc',
      'Tài chính',
      'Tình cảm & gia đạo',
      'Giao tiếp & xã hội',
      'Điểm mạnh & điểm cần lưu ý',
      'Xu hướng theo vận hạn',
    ]);
    for (const bucket of summaryModel.thematicBuckets) {
      expect(bucket.readingsReady).toBe(true);
      expect(bucket.polarityNetting).toBe(false);
      expect(bucket.numericScore).toBeNull();
      expect(bucket.targetLayerId).toBeTruthy();
      expect(bucket.targetPalaceId).toBeTruthy();
      expect(bucket.missingOrWithheldNoticeVi).toBeTruthy();
    }

    // Loading / error chartReadings must not report 0 mục Cát or Chưa có diễn giải phát hành tại
    for (const nonReadyStatus of ['loading', 'error', 'unavailable', 'invalid_response', 'idle']) {
      const pendingSummary = buildControlledSummaryModel(chart, { status: nonReadyStatus }, 'nam_phai', formations);
      expect(pendingSummary.readingsReady).toBe(false);
      expect(pendingSummary.readingsStatus).toBe(nonReadyStatus);
      for (const b of pendingSummary.thematicBuckets) {
        expect(b.readingsReady).toBe(false);
        expect(b.hasReleasedEvidence).toBe(false);
        expect(b.groundedFacts.join(' ')).not.toContain('0 mục Cát');
        expect(b.missingOrWithheldNoticeVi).not.toContain('Chưa có diễn giải phát hành tại:');
      }
    }

    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        formations={formations}
      />,
    );

    // Bottom Prev/Next navigation on Layer 1
    const footerNav = screen.getByRole('navigation', { name: 'Điều hướng giữa các tầng' });
    const prevBtn = within(footerNav).getByRole('button', { name: /Tầng trước/ });
    const nextBtn = within(footerNav).getByRole('button', { name: /Tầng tiếp/ });
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    await user.click(nextBtn);
    const h3Layer2 = screen.getByRole('heading', { level: 3, name: /Tầng 2: Mệnh–Thân–Cục/ });
    expect(h3Layer2).toBeVisible();
    expect(h3Layer2).toHaveFocus();
    expect(within(footerNav).getByRole('button', { name: /Tầng trước/ })).not.toBeDisabled();

    // Jump to Layer 11 via tablist and verify Tầng tiếp is disabled at Layer 11
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tổng hợp/ }));
    expect(within(footerNav).getByRole('button', { name: /Tầng tiếp/ })).toBeDisabled();

    const panel = container.querySelector('.hub-layer-panel');
    expect(panel.textContent).toContain('7 nhóm chủ đề đối chiếu toàn lá số');
    expect(panel.textContent).toContain('Không cộng trừ cát hung · Không chấm điểm số');
    expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
    for (const det of panel.querySelectorAll('details')) {
      expect(det).not.toHaveAttribute('open');
    }

    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);

    // Click jump button for Sự nghiệp & công việc -> opens Chính Tinh at Quan Lộc & moves focus to heading
    const careerJumpBtn = within(panel).getByRole('button', { name: /Mở Chính Tinh · cung Quan lộc/i });
    await user.click(careerJumpBtn);
    const h3Layer3 = screen.getByRole('heading', { level: 3, name: /Tầng 3: Chính Tinh/ });
    expect(h3Layer3).toHaveFocus();
    if (quanLocPalace) {
      expect(screen.getByRole('combobox', { name: 'Cung đang đối chiếu (11 tầng)' })).toHaveValue(String(quanLocPalace.id));
    }
    if (quanLocMajor) {
      expect(screen.getByText('SYN_QUAN_LOC_DERIVED')).toBeVisible();
    }
  });

  it('Phase 5B: Layer 10 suppresses luuThaiTue & daiVan decades on uncertainty, fixes classicalLabel, surfaces 1984/leapDay15/E-4b, and Layer 11 preserves tat_ach without menh fallback', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 4, month: 2, year: 1984, hour: 8, gender: 1, name: '' });
    const uncertainBirth = { ...birth, hour: 23 };
    const uncertainChartData = {
      ...chartData,
      lunarInfo: { ...chartData.lunarInfo, isLeapMonth: true, lunarDay: 15, solarYear: 1984 },
      calendar: {
        convention: 'b3-vietnamese-utc7/v1',
        certainty: 'BOUNDARY_UNCERTAIN',
        reason: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT',
        has1984Utc7VsUtc8Disclosure: true,
        e4bDivergence: true,
      },
    };
    const chartUncertain = mapChart(uncertainChartData);
    const temporalHeld = buildTemporalDisplayModel(
      chartUncertain,
      'Ngọ',
      uncertainChartData.calendar,
      uncertainChartData.lunarInfo,
      uncertainBirth,
    );
    expect(temporalHeld.calendarUncertainty.hasUncertainty).toBe(true);
    expect(temporalHeld.calendarUncertainty.held).toBe(true);
    expect(temporalHeld.luuThaiTue).toBeNull();
    expect(temporalHeld.daiVanParallel.held).toBe(true);
    expect(temporalHeld.daiVanParallel.decades).toEqual([]);
    expect(temporalHeld.daiVanParallel.classicalLabel).toContain('cung kế cận');
    expect(temporalHeld.daiVanParallel.classicalLabel).not.toContain('khởi từ số Cục tại cung Mệnh');
    expect(temporalHeld.calendarUncertainty.has1984Utc7VsUtc8).toBe(false);
    expect(temporalHeld.calendarUncertainty.hasLeapDay15).toBe(true);
    expect(temporalHeld.calendarUncertainty.hasE4bBoundary).toBe(true);
    expect(temporalHeld.calendarUncertainty.boundaryDisclosures).toHaveLength(3);

    // Clear (non-uncertain) 1990 chart verifies normal Layer 10 classicalLabel & Layer 11 SYNTH-AX-01..07 alignment
    const clean = realChartFixture();
    const cleanChart = mapChart(clean.chartData);
    const temporalClean = buildTemporalDisplayModel(cleanChart, 'Tí', clean.chartData.calendar, clean.chartData.lunarInfo, clean.birth);
    expect(temporalClean.luuThaiTue?.branch).toBe('Tí');
    expect(temporalClean.daiVanParallel.held).toBe(false);
    expect(temporalClean.daiVanParallel.decades.length).toBeGreaterThan(0);
    expect(temporalClean.daiVanParallel.classicalLabel).toContain('cung kế cận');
    expect(temporalClean.daiVanParallel.classicalLabel).not.toContain('khởi từ số Cục tại cung Mệnh');

    const summaryClean = buildControlledSummaryModel(cleanChart, makeReleasedResource(clean.chartData));
    expect(summaryClean.axes.map((a) => a.contractAxisId)).toEqual([
      'SYNTH-AX-01', 'SYNTH-AX-02', 'SYNTH-AX-03', 'SYNTH-AX-04', 'SYNTH-AX-05', 'SYNTH-AX-06',
    ]);
    expect(summaryClean.standaloneTatAchAxis.contractAxisId).toBe('SYNTH-AX-07');
    expect(summaryClean.axes6Plus1).toHaveLength(7);
    expect(summaryClean.tatAchAxisPreserved).toBe(true);
    const strengthBucket = summaryClean.thematicBuckets.find((b) => b.backendThemeId === 'strengths_vulnerabilities');
    expect(strengthBucket.contractAxisIds).toContain('SYNTH-AX-07');
    expect(strengthBucket.axisIds).toContain('tat_ach');
    const temporalBucket = summaryClean.thematicBuckets.find((b) => b.backendThemeId === 'life_period_tendencies');
    expect(temporalBucket.timingScope).toBe('TEMPORAL_BOUNDARY_ONLY');

    // Missing target palace in chart must yield targetPalaceId: null (NO silent menhId fallback)
    const partialChart = structuredClone(cleanChart);
    const qlPos = summaryClean.thematicBuckets.find((b) => b.backendThemeId === 'career_development')?.targetPalaceId;
    if (qlPos) delete partialChart.palaces[qlPos];
    const partialSummary = buildControlledSummaryModel(partialChart, makeReleasedResource(clean.chartData));
    const careerPartial = partialSummary.thematicBuckets.find((b) => b.backendThemeId === 'career_development');
    expect(careerPartial.targetPalaceId).toBeNull();

    // Render Layer 10 on uncertain 1984 + leapDay15 + E-4b chart and confirm notices render with zero internal IDs
    const { container } = render(
      <ElevenLayerReadingHub chartData={uncertainChartData} userInfo={uncertainBirth} />,
    );
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Vận Hạn/ }));
    const panel = container.querySelector('.hub-layer-panel');
    expect(panel.textContent).toContain('Lưu ý lịch năm 1984 (UTC+7 so với UTC+8)');
    expect(panel.textContent).toContain('Lưu ý ngày 15 tháng nhuận âm lịch');
    expect(panel.textContent).toContain('Lưu ý ranh giới Tết Âm lịch và tiết Lập Xuân');
    expect(panel.textContent).not.toContain('(E-4b)');
    expect(panel.textContent).toContain('Tọa độ Lưu Thái Tuế đang tạm giữ');
    expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
  });

  it('WS7/WS8: enforces leap-first-half hold, ageRange labeling, Menh VCD disclosure, lunarInfo uncertainty, and cohost fallback', async () => {
    const user = userEvent.setup();
    const clean = realChartFixture();
    const cleanChart = mapChart(clean.chartData);

    // 1. Leap first-half (day 10 <= 15) must hold Lưu Thái Tuế and Đại Vận decades; clean chart emits ageRange/modernRange (not classicalRange)
    const cleanTemporal = buildTemporalDisplayModel(cleanChart, 'Tí', clean.chartData.calendar, clean.chartData.lunarInfo, clean.birth);
    expect(cleanTemporal.daiVanParallel.decades[0].ageRange).toMatch(/^\d+–\d+$/);
    expect(cleanTemporal.daiVanParallel.decades[0].modernRange).toBe(cleanTemporal.daiVanParallel.decades[0].ageRange);
    expect(cleanTemporal.daiVanParallel.decades[0].classicalRange).toBeUndefined();

    const leapDay10Temporal = buildTemporalDisplayModel(
      cleanChart,
      'Tí',
      clean.chartData.calendar,
      { ...clean.chartData.lunarInfo, isLeapMonth: true, lunarDay: 10 },
      clean.birth,
    );
    expect(leapDay10Temporal.calendarUncertainty.hasUncertainty).toBe(true);
    expect(leapDay10Temporal.calendarUncertainty.hasLeapDay15).toBe(false);
    expect(leapDay10Temporal.calendarUncertainty.reasonCode).toBe('LEAP_MONTH_DAY_LE_15_HOLD');
    expect(leapDay10Temporal.luuThaiTue).toBeNull();
    expect(leapDay10Temporal.daiVanParallel.decades).toEqual([]);

    // 2. buildControlledSummaryModel suppresses firstDaiHanAge on uncertain hour/leap-first-half and reports Menh VCD cleanly
    const uncertainHourSummary = buildControlledSummaryModel(
      cleanChart,
      makeReleasedResource(clean.chartData),
      'nam_phai',
      [],
      clean.chartData.calendar,
      clean.chartData.lunarInfo,
      { ...clean.birth, hour: 23 },
    );
    const uncertainTemporalBucket = uncertainHourSummary.thematicBuckets.find((b) => b.backendThemeId === 'life_period_tendencies');
    const uncertainFactsText = uncertainTemporalBucket.groundedFacts.join(' ');
    expect(uncertainFactsText).toContain('đang tạm giữ');
    expect(uncertainFactsText).not.toMatch(/khởi từ \d+ tuổi/);

    const vcdChart = structuredClone(cleanChart);
    const menhPalace = vcdChart.palaces[vcdChart.menhId];
    menhPalace.stars = menhPalace.stars.filter((s) => s.category !== 'chinh_tinh');
    const vcdSummary = buildControlledSummaryModel(vcdChart, makeReleasedResource(clean.chartData));
    expect(vcdSummary.vcdStatus.menhIsVcd).toBe(true);
    expect(vcdSummary.vcdStatus.borrowedStarsMutateOccupancy).toBe(false);

    // 3. Hub honors lunarInfo.yearCertainty === 'UNCERTAIN' on Layer 1 & Layer 10 badge and renders Menh VCD notice in Layer 11
    const vcdTuviInfo = structuredClone(clean.chartData.tuviInfo);
    if (vcdTuviInfo.boxes?.[cleanChart.menhId]) {
      vcdTuviInfo.boxes[cleanChart.menhId].majorStars = [];
    }
    const vcdNormChart = structuredClone(clean.chartData.normalizedChart);
    vcdNormChart.palaces = vcdNormChart.palaces.map((p) => (
      p.functionId === 'menh'
        ? { ...p, stars: p.stars.filter((s) => s.category !== 'chinh_tinh' && s.list !== 'major') }
        : p
    ));
    const lunarUncertainData = {
      ...clean.chartData,
      lunarInfo: { ...clean.chartData.lunarInfo, yearCertainty: 'UNCERTAIN' },
      tuviInfo: vcdTuviInfo,
      normalizedChart: vcdNormChart,
    };
    const { container } = render(
      <ElevenLayerReadingHub chartData={lunarUncertainData} userInfo={clean.birth} />,
    );
    const tablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    const vanHanTab = within(tablist).getByRole('tab', { name: /Vận Hạn/ });
    await user.click(vanHanTab);
    const vanHanPanelText = container.querySelector('.hub-layer-panel').textContent;
    expect(vanHanPanelText).toContain('Chưa đủ chứng cứ / chưa xác định');
    expect(vanHanPanelText).toContain('Tọa độ Lưu Thái Tuế đang tạm giữ');
    await user.click(within(tablist).getByRole('tab', { name: /Tổng hợp/ }));
    expect(container.querySelector('.hub-layer-panel').textContent).toContain('Cung Mệnh hiện Vô Chính Diệu');

    // 4. ReleasedV3Readings safely filters unknown cohostStarIds without rendering "undefined"
    const { container: v3Container } = render(
      <ReleasedV3Readings
        starName="Tử Vi"
        palaceName="Mệnh"
        interpretations={[
          {
            starId: 'tu_vi',
            palace: 'menh',
            regime: 'explicit_rule',
            polarity: 'favourable',
            cohostStarIds: ['unknown_star_x', 'thien_phu'],
            paragraphs: ['Diễn giải mẫu.'],
            conditionVi: 'Điều kiện mẫu.',
            exclusionVi: 'Không.',
            cautionVi: 'Không.',
            attributionVi: 'Tử Vi Đẩu Số Toàn Thư',
            sourceDisclosureVi: 'Nguồn cổ thư.',
            relationNoticeVi: 'Theo nguyên tắc.',
            sourceExplanationVi: 'Giải thích.',
            provenance: { noteVi: 'Nguồn cổ thư.' },
          },
        ]}
      />,
    );
    expect(v3Container.textContent).not.toContain('undefined');
    expect(v3Container.textContent).toContain('Thiên Phủ');
  });

  it('WS10 #1/#2/#4/#6: integrates supportingSummary without double-counting, updates Layer 4 header badge after single-star fetch, falls back on formation_peer-only batch entries, and allows COMPUTED charts with empty major batch', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 22, month: 9, year: 1980, hour: 12, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const huuBat = supportingStarsOf(menh).find((s) => contextualStarId(s) === 'huu_bat');
    expect(huuBat).toBeDefined();

    const derivedReading = {
      ...item(),
      starId: 'huu_bat',
      palace: 'menh',
      regime: 'derived_rule',
      polarity: 'mixed',
      cohostStarIds: [],
      paragraphs: ['SYN_HUU_BAT_DERIVED_INDIVIDUAL'],
    };
    const peerReading = {
      ...item(),
      starId: 'huu_bat',
      palace: 'menh',
      regime: 'formation_peer',
      formationId: 'phu-bat-cung-chu',
      formationName: 'Phụ Bật Củng Chủ',
      peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
      lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' },
      polarity: 'favourable',
      cohostStarIds: ['tu_vi'],
      paragraphs: ['SYN_PHU_BAT_CUNG_CHU_PEER'],
    };
    const tuViPeer = {
      ...peerReading,
      starId: 'tu_vi',
      cohostStarIds: ['huu_bat'],
    };

    // Mock single-star /api/released-interpretations/v3 returning BOTH derived_rule + formation_peer
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: 'b3.v3-public-interpretations/2',
        availability: 'released',
        selection: { starId: 'huu_bat', palaceId: 'menh' },
        interpretations: [derivedReading, peerReading],
        undetermined: false,
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    // Defense-in-depth batch where huu_bat has ONLY formation_peer in readings + supportingSummary covers huu_bat + other supporting star
    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const batchPayload = {
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === 'menh'
          ? [
            {
              schema: 'b3.v3-public-interpretations/2',
              availability: 'released',
              selection: { starId: 'tu_vi', palaceId: 'menh' },
              interpretations: [tuViPeer],
              undetermined: false,
            },
            {
              schema: 'b3.v3-public-interpretations/2',
              availability: 'released',
              selection: { starId: 'huu_bat', palaceId: 'menh' },
              interpretations: [peerReading],
              undetermined: false,
            },
          ]
          : [],
        supportingSummary: palaceId === 'menh'
          ? {
            releasedCount: 2,
            explicitCount: 1,
            derivedCount: 1,
            favourableCount: 1,
            unfavourableCount: 0,
            mixedOrNeutralCount: 1,
            notEvaluableCount: 0,
            stars: [
              { starId: 'huu_bat', releasedCount: 1, regimes: ['derived_rule'] },
              { starId: 'ta_phu', releasedCount: 1, regimes: ['explicit_rule'] },
            ],
          }
          : {
            releasedCount: 0,
            explicitCount: 0,
            derivedCount: 0,
            favourableCount: 0,
            unfavourableCount: 0,
            mixedOrNeutralCount: 0,
            notEvaluableCount: 0,
            stars: [],
          },
      })),
    };
    const chartReadings = normalizeChartReadings(batchPayload);
    expect(chartReadings.status).toBe('available');

    // Summary counts: 1 deduplicated formation + 2 supporting (1 explicit, 1 derived) = 3 total, ZERO double-counting!
    const summary = buildControlledSummaryModel(chart, chartReadings);
    expect(summary.knowledgeCounts.releasedFormationCount).toBe(1);
    expect(summary.knowledgeCounts.totalReleasedUnits).toBe(3);
    expect(summary.coverageBreakdown.major.total).toBe(0);
    expect(summary.coverageBreakdown.supporting.total).toBe(2);
    expect(summary.coverageBreakdown.supporting.explicit).toBe(1);
    expect(summary.coverageBreakdown.supporting.derived).toBe(1);
    expect(summary.provenanceSummary.attributions.length).toBeGreaterThanOrEqual(1);

    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        selection={{ palaceId: menh.id, star: huuBat }}
        formations={[{ id: 'f_pbcc', catalogId: 'phu_bat_cung_chu', name: 'Phụ Bật Củng Chủ', type: 'cat_cach', palaceIds: [menh.id], sourceProfile: 'tan-bien', formulaVersion: 'v2' }]}
      />,
    );

    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(tabs).getByRole('tab', { name: /Phụ Tinh/ }));

    // Defense-in-depth fallback fetches huu_bat@menh and displays BOTH derived_rule AND formation_peer
    expect(await screen.findByText('SYN_HUU_BAT_DERIVED_INDIVIDUAL')).toBeVisible();
    expect(screen.getByText('Cách cục · Phụ Bật Củng Chủ')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Layer 4 header badge updates to controlled_derived + source_conditional (NOT stuck on unresolved!) + Cách cục song song pill
    const header = within(container.querySelector('.hub-layer-panel-header'));
    expect(header.getByText(EPISTEMIC_BADGES.controlled_derived.label)).toBeVisible();
    expect(header.getByText('Cách cục song song')).toBeVisible();
    expect(header.queryByText(EPISTEMIC_BADGES.unresolved.label)).not.toBeInTheDocument();

    // Disjoint 3-way partition: derived + formation does NOT falsely say "Gồm cả luận giải theo sách cổ và suy dẫn"
    expect(container.querySelector('.hub-regime-note').textContent).toContain('Gồm suy dẫn có kiểm soát và cách cục hiển thị song song');

    // Layer 7 deduplicates Phụ Bật Củng Chủ across tu_vi + huu_bat, marks structural match interpretationReleased: true, and displays sourceProfile + formulaVersion
    await user.click(within(tabs).getByRole('tab', { name: /Cách Cục/ }));
    const layer7 = container.querySelector('.hub-layer-panel');
    expect(layer7.textContent).toContain('Cách cục có luận giải đã phát hành (1)');
    expect(layer7.textContent).toContain('Đã có lời luận song song phía trên');
    expect(layer7.textContent).not.toContain('chưa phát hành lời luận cho cách cục này');
    await user.click(within(layer7).getByText('Điều kiện & đối chứng cấu trúc (Phụ Bật Củng Chủ)'));
    expect(layer7.textContent).toContain('Tử Vi Đẩu Số Tân Biên');
    expect(layer7.textContent).toContain('phiên bản công thức v2');

    // Layer 11 shows major vs supporting distinction & provenance attribution
    await user.click(within(tabs).getByRole('tab', { name: /Tổng hợp/ }));
    const layer11 = container.querySelector('.hub-layer-panel');
    expect(layer11.textContent).toContain('Phụ tinh');
    expect(layer11.textContent).toContain('Nguồn trích dẫn:');
  });

  it('WS10 #6: fails closed on any non-COMPUTED calendar certainty, gates Layers 1-4, reconciles temporal boundary notice, and excludes disputed Phi Tinh edges', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1984, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);

    // 1. W11-1 TEMP-PARITY-03 (F1): 1984 divergent span (1984-06-15) fails closed, while non-divergent 1984 (1984-03-15) keeps disclosure without holding
    const temp1984 = buildTemporalDisplayModel(chart, 'Tí', chartData.calendar, chartData.lunarInfo, birth);
    expect(temp1984.calendarUncertainty.has1984Utc7VsUtc8).toBe(true);
    expect(temp1984.calendarUncertainty.hasUncertainty).toBe(true);
    expect(temp1984.calendarUncertainty.held).toBe(true);
    expect(temp1984.luuThaiTue).toBeNull();
    expect(temp1984.daiVanParallel.held).toBe(true);
    expect(temp1984.calendarUncertainty.boundaryDisclosures.length).toBeGreaterThanOrEqual(1);
    expect(temp1984.calendarUncertainty.noticeVi).not.toContain('nằm ngoài vùng ranh giới bất định');
    expect(temp1984.calendarUncertainty.noticeVi).toContain('1984');

    const nonDiv1984 = realChartFixture({ day: 15, month: 3, year: 1984, hour: 8, gender: 1, name: '' });
    const tempNonDiv1984 = buildTemporalDisplayModel(mapChart(nonDiv1984.chartData), 'Tí', nonDiv1984.chartData.calendar, nonDiv1984.chartData.lunarInfo, nonDiv1984.birth);
    expect(tempNonDiv1984.calendarUncertainty.has1984Utc7VsUtc8).toBe(false);
    expect(tempNonDiv1984.calendarUncertainty.hasUncertainty).toBe(false);
    expect(tempNonDiv1984.calendarUncertainty.held).toBe(false);
    expect(tempNonDiv1984.luuThaiTue).not.toBeNull();
    expect(tempNonDiv1984.calendarUncertainty.boundaryDisclosures.some((x) => x.id === 'year_1984_utc7_utc8')).toBe(true);

    // W11-1 TEMP-PARITY-01: viewConv leapDay15 fails closed
    const clean1990 = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const clean1990Chart = mapChart(clean1990.chartData);
    const tempViewLeap15 = buildTemporalDisplayModel(
      clean1990Chart,
      'Mão',
      clean1990.chartData.calendar,
      clean1990.chartData.lunarInfo,
      clean1990.birth,
      { viewYear: 2023, viewConv: { lunar: { isLeapMonth: true, lunarDay: 15 } } },
    );
    expect(tempViewLeap15.calendarUncertainty.hasUncertainty).toBe(true);
    expect(tempViewLeap15.calendarUncertainty.held).toBe(true);
    expect(tempViewLeap15.calendarUncertainty.hasViewLeapDay15).toBe(true);
    expect(tempViewLeap15.luuThaiTue).toBeNull();
    expect(tempViewLeap15.daiVanParallel.held).toBe(true);
    expect(tempViewLeap15.calendarUncertainty.boundaryDisclosures.some((d) => d.id === 'view_leap_day_15')).toBe(true);

    // W11-1 TEMP-PARITY-01 (calendar.leapMonthStatus shape from sharedTemporalDisplay.js)
    const tempViewLeapStatus = buildTemporalDisplayModel(
      clean1990Chart,
      'Mão',
      { ...clean1990.chartData.calendar, leapMonthStatus: { viewIsLeapMonth: true, viewLunarDay: 15 } },
      clean1990.chartData.lunarInfo,
      clean1990.birth,
      { viewYear: 2023 },
    );
    expect(tempViewLeapStatus.calendarUncertainty.hasUncertainty).toBe(true);
    expect(tempViewLeapStatus.calendarUncertainty.hasViewLeapDay15).toBe(true);
    expect(tempViewLeapStatus.luuThaiTue).toBeNull();

    // W11-1 TEMP-PARITY-02: e4bTetVsLapXuan fails closed
    const e4bFx = realChartFixture({ day: 8, month: 2, year: 2024, hour: 8, gender: 1, name: '' });
    const tempE4b = buildTemporalDisplayModel(mapChart(e4bFx.chartData), 'Thìn', e4bFx.chartData.calendar, e4bFx.chartData.lunarInfo, e4bFx.birth);
    expect(tempE4b.calendarUncertainty.hasE4bBoundary).toBe(true);
    expect(tempE4b.calendarUncertainty.hasUncertainty).toBe(true);
    expect(tempE4b.calendarUncertainty.held).toBe(true);
    expect(tempE4b.luuThaiTue).toBeNull();
    expect(tempE4b.daiVanParallel.held).toBe(true);

    // 2. Phi Tinh topology excludes the 6 DISPUTED_STEM_SLOTS and reports unresolvedEdges
    const tuHoa = buildTuHoaAndFlyingSummary(chart, chartData.lunarInfo, chartData.calendar);
    expect(tuHoa.topology.unresolvedEdges).toBeGreaterThan(0);
    expect(tuHoa.topology.resolvedEdges + tuHoa.topology.unresolvedEdges).toBe(48);

    // 3. Any non-COMPUTED calendar.certainty (e.g. 'UNKNOWN') fails closed and gates Layers 1-4 badges to unresolved
    const unknownCalData = {
      ...chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'UNKNOWN', reason: 'UNSPECIFIED' },
    };
    const { container } = render(
      <ElevenLayerReadingHub chartData={unknownCalData} userInfo={birth} chartReadings={makeReleasedResource(chartData)} />,
    );
    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    // Layer 1
    expect(within(container.querySelector('.hub-layer-panel-header')).getByText(EPISTEMIC_BADGES.unresolved.label)).toBeVisible();
    // Layer 2
    await user.click(within(tabs).getByRole('tab', { name: /Mệnh–Thân–Cục/ }));
    expect(within(container.querySelector('.hub-layer-panel-header')).getByText(EPISTEMIC_BADGES.unresolved.label)).toBeVisible();
    // Layer 3
    await user.click(within(tabs).getByRole('tab', { name: /Chính Tinh/ }));
    expect(within(container.querySelector('.hub-layer-panel-header')).getByText(EPISTEMIC_BADGES.unresolved.label)).toBeVisible();
    expect(screen.queryByText('SYN_CLASSICAL_MENH_READING_PARAGRAPH')).not.toBeInTheDocument();
  });

  it('WS10 #6: COMPUTED chart with chart-wide not_evaluable empty major batch still permits Layer 4 supporting-star single-star fallback', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 10, month: 3, year: 1985, hour: 16, gender: -1, name: '' });
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const supStar = supportingStarsOf(menh).find((s) => contextualStarId(s));
    const starId = contextualStarId(supStar);

    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: 'b3.v3-public-interpretations/2',
        availability: 'released',
        selection: { starId, palaceId: 'menh' },
        interpretations: [{ ...item(), starId, palace: 'menh', cohostStarIds: [], paragraphs: ['SYN_COMPUTED_SUPPORTING_FALLBACK_OK'] }],
        undetermined: false,
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const emptyNotEvalBatch = {
      status: 'available',
      availability: 'not_evaluable',
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({ palaceId, readings: [] })),
    };
    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={emptyNotEvalBatch}
        selection={{ palaceId: menh.id, star: supStar }}
      />,
    );
    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(tabs).getByRole('tab', { name: /Phụ Tinh/ }));
    expect(await screen.findByText('SYN_COMPUTED_SUPPORTING_FALLBACK_OK')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const header = within(container.querySelector('.hub-layer-panel-header'));
    expect(header.getByText(EPISTEMIC_BADGES.source_conditional.label)).toBeVisible();
  });

  it('WS10 F2/F4/F5/F6 & SEC-02: gates Layer 7 loading/unavailable copy, sums coverage pill with formations, preserves peer on fallback HTTP 500, cleans Layer 8/11 text, and gates uncertain charts across Layers 7 & 11', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 22, month: 9, year: 1980, hour: 12, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const huuBat = supportingStarsOf(menh).find((s) => contextualStarId(s) === 'huu_bat');
    const peerReading = {
      ...item(),
      starId: 'huu_bat',
      palace: 'menh',
      regime: 'formation_peer',
      formationId: 'phu-bat-cung-chu',
      formationName: 'Phụ Bật Củng Chủ',
      peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
      attributionVi: 'Nguồn: Tử Vi Đẩu Số Toàn Thư',
      paragraphs: ['SYN_PEER_KEPT_ON_500'],
    };
    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const peerOnlyResource = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === 'menh'
          ? [{
            schema: 'b3.v3-public-interpretations/2',
            availability: 'released',
            selection: { starId: 'huu_bat', palaceId: 'menh' },
            interpretations: [peerReading],
            undetermined: false,
          }]
          : [],
        supportingSummary: palaceId === 'menh'
          ? {
            releasedCount: 1,
            explicitCount: 0,
            derivedCount: 1,
            favourableCount: 0,
            unfavourableCount: 0,
            mixedOrNeutralCount: 1,
            notEvaluableCount: 0,
            stars: [{ starId: 'huu_bat', releasedCount: 1, regimes: ['derived_rule'] }],
          }
          : {
            releasedCount: 0,
            explicitCount: 0,
            derivedCount: 0,
            favourableCount: 0,
            unfavourableCount: 0,
            mixedOrNeutralCount: 0,
            notEvaluableCount: 0,
            stars: [],
          },
      })),
    });

    // F5: HTTP 500 on supporting single-star fallback preserves formation_peer + header badge + retry alert
    const fetchMock = vi.fn(async () => ({ ok: false, status: 500, text: async () => '' }));
    vi.stubGlobal('fetch', fetchMock);

    const view = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={peerOnlyResource}
        selection={{ palaceId: menh.id, star: huuBat }}
        formations={[{ id: 'f1', name: 'Phụ Bật Củng Chủ', type: 'cat_cach', palaceIds: [menh.id] }]}
      />,
    );
    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // F4: coverage pill includes formations count so parts sum to totalReleasedUnits (0 chính tinh · 1 phụ tinh · 1 cách cục = 2 mục)
    expect(view.container.querySelector('.hub-coverage-pill').textContent).toContain('2 mục (0 chính tinh · 1 phụ tinh · 1 cách cục)');

    // F5: Layer 4 keeps formation_peer visible alongside partial-error retry alert & preserves header badge
    await user.click(within(tabs).getByRole('tab', { name: /Phụ Tinh/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Một phần diễn giải đơn tinh chưa tải được');
    expect(screen.getByText('Cách cục · Phụ Bật Củng Chủ')).toBeVisible();
    const layer4Header = within(view.container.querySelector('.hub-layer-panel-header'));
    expect(layer4Header.getByText(EPISTEMIC_BADGES.source_conditional.label)).toBeVisible();
    expect(layer4Header.getByText('Cách cục song song')).toBeVisible();

    // F6: Layer 8 lead text does not mention Phi Tinh when schoolView is nam_phai
    await user.click(within(tabs).getByRole('tab', { name: /Tứ Hóa/ }));
    expect(view.container.querySelector('.hub-lead').textContent).not.toContain('Phi Tinh');

    // F6: Layer 11 strips leading "Nguồn: " from provenanceSummary attributions
    await user.click(within(tabs).getByRole('tab', { name: /Tổng hợp/ }));
    const provText = view.container.querySelector('.hub-provenance-summary').textContent;
    expect(provText).toContain('Nguồn trích dẫn: Tử Vi Đẩu Số Toàn Thư');
    expect(provText).not.toContain('Nguồn trích dẫn: Nguồn:');

    // F2: Layer 7 loading/unavailable states suppress "(chưa phát hành luận giải)" heading suffix and per-card withheld footer
    await user.click(within(tabs).getByRole('tab', { name: /Cách Cục/ }));
    view.rerender(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={{ status: 'loading' }}
        formations={[{ id: 'f1', name: 'Phụ Bật Củng Chủ', type: 'cat_cach', palaceIds: [menh.id] }]}
      />,
    );
    const layer7 = view.container.querySelector('.hub-layer-panel');
    expect(layer7.textContent).not.toContain('(chưa phát hành luận giải)');
    await user.click(within(layer7).getByText('Điều kiện & đối chứng cấu trúc (Phụ Bật Củng Chủ)'));
    expect(layer7.textContent).toContain('Đang tải trạng thái phát hành lời luận');
    expect(layer7.textContent).not.toContain('chưa phát hành lời luận cho cách cục này');

    // SEC-02: Uncertain calendar suppresses stale batch readings across Layer 7, global coverage pill, and Layer 11
    const uncertainData = {
      ...chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'BOUNDARY' },
    };
    view.rerender(
      <ElevenLayerReadingHub
        chartData={uncertainData}
        userInfo={birth}
        chartReadings={peerOnlyResource}
        formations={[{ id: 'f1', name: 'Phụ Bật Củng Chủ', type: 'cat_cach', palaceIds: [menh.id] }]}
      />,
    );
    expect(view.container.querySelector('.hub-coverage-pill')).toBeNull();
    expect(layer7.textContent).not.toContain('Cách cục · Phụ Bật Củng Chủ');
    expect(layer7.textContent).toContain('Ranh giới ngày âm lịch chưa chắc chắn');

    await user.click(within(tabs).getByRole('tab', { name: /Tổng hợp/ }));
    const layer11 = view.container.querySelector('.hub-layer-panel');
    expect(layer11.textContent).toContain('tạm giữ thống kê diễn giải đã phát hành ở trạng thái chưa xác định');
    expect(layer11.querySelector('.hub-provenance-summary')).toBeNull();
  });

  it('S9 quality regressions: preserves starKey on Layer 3/4 chart jump, adds Layer 7 anchor jumps, omits palace suffix on chart-wide Layer 11 jumps, and enforces 320px select reflow CSS', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 3, month: 11, year: 1992, hour: 0, gender: -1, name: '' });
    const chart = mapChart(chartData);
    const dualMajorPalace = Object.values(chart.palaces).find(
      (p) => p.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major').length >= 2
        && supportingStarsOf(p).length >= 2,
    );
    expect(dualMajorPalace).toBeDefined();
    const majors = dualMajorPalace.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major');
    const supportings = supportingStarsOf(dualMajorPalace);
    const onNavigateAnchor = vi.fn();

    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        schema: 'b3.v3-public-interpretations/2',
        availability: 'no_applicable',
        selection: { starId: contextualStarId(supportings[1]) || 'loc_ton', palaceId: 'menh' },
        interpretations: [],
        undetermined: false,
      }),
    })));

    const chartReadings = makeReleasedResource(chartData);
    const formations = [
      { id: 'f_peer', catalogId: 'cach_cuc_thu_nghiem_song_song', name: 'Cách cục thử nghiệm song song', type: 'cat_cach', palaceIds: [chart.menhId], anchorPalaceId: chart.menhId },
      { id: 'f_struct', name: 'Thiên Ất Củng Mệnh', type: 'cat_cach', palaceIds: [dualMajorPalace.id], anchorPalaceId: dualMajorPalace.id },
    ];
    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        formations={formations}
        selection={{ palaceId: dualMajorPalace.id, star: null }}
        onNavigateAnchor={onNavigateAnchor}
      />,
    );

    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });

    // Layer 3: select 2nd major star and click "Mở cung ... trên lá số" -> passes starKey
    await user.click(within(tabs).getByRole('tab', { name: /Chính Tinh/ }));
    const majorChips = within(screen.getByRole('group', { name: /Chuyển nhanh chính tinh/ })).getAllByRole('button');
    await user.click(majorChips[1]);
    await user.click(screen.getByRole('button', { name: /Mở cung .* trên lá số/ }));
    expect(onNavigateAnchor).toHaveBeenLastCalledWith(dualMajorPalace.id, null, majors[1].key);

    // Layer 4: select 2nd supporting star and click "Mở cung ... trên lá số" -> passes starKey
    await user.click(within(tabs).getByRole('tab', { name: /Phụ Tinh/ }));
    const supChips = within(screen.getByRole('group', { name: /Chuyển nhanh phụ tinh/ })).getAllByRole('button');
    await user.click(supChips[1]);
    await user.click(screen.getByRole('button', { name: /Mở cung .* trên lá số/ }));
    expect(onNavigateAnchor).toHaveBeenLastCalledWith(dualMajorPalace.id, null, supportings[1].key);

    // Layer 7: released formation peers and structural matches both offer anchor jump buttons
    await user.click(within(tabs).getByRole('tab', { name: /Cách Cục/ }));
    const layer7 = container.querySelector('.hub-layer-panel');
    const peerJump = within(layer7).getAllByRole('button', { name: /Cách cục thử nghiệm song song/ })[0];
    await user.click(peerJump);
    expect(onNavigateAnchor).toHaveBeenLastCalledWith(chart.menhId, 'f_peer');
    const structJump = within(layer7).getByRole('button', { name: /Thiên Ất Củng Mệnh/ });
    await user.click(structJump);
    expect(onNavigateAnchor).toHaveBeenLastCalledWith(dualMajorPalace.id, 'f_struct');

    // Layer 11: chart-wide target layers omit "· cung ..." while palace-scoped layers keep it
    await user.click(within(tabs).getByRole('tab', { name: /Tổng hợp/ }));
    const layer11 = container.querySelector('.hub-layer-panel');
    expect(within(layer11).getByRole('button', { name: 'Mở Mệnh–Thân–Cục' })).toBeVisible();
    expect(within(layer11).getByRole('button', { name: 'Mở Cách Cục' })).toBeVisible();
    expect(within(layer11).getByRole('button', { name: 'Mở Vận Hạn' })).toBeVisible();
    expect(within(layer11).getByRole('button', { name: /Mở Chính Tinh · cung Quan lộc/i })).toBeVisible();

    // 320px mobile reflow CSS checks
    const css = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), 'ElevenLayerReadingHub.css'),
      'utf8',
    );
    expect(css).toMatch(/\.hub-control-label\s*\{[^}]*max-width:\s*100%[^}]*min-width:\s*0/s);
    expect(css).toMatch(/\.hub-control-label select\s*\{[^}]*width:\s*100%[^}]*max-width:\s*100%[^}]*min-width:\s*0/s);

    // S2: isCalendarYearUncertain detects normalizedChart.lunar.yearCertainty while keeping minimal null-calendar charts safe
    expect(isCalendarYearUncertain({ normalizedChart: { lunar: { yearCertainty: 'UNCERTAIN' } } })).toBe(true);
    expect(isCalendarYearUncertain({ normalizedChart: { ok: true, palaces: [] } })).toBe(false);
  });

  it('P6C-T003: activates D-6 brightness suffixes, fixes supporting taxonomy & tu_hoa exclusion, and distinguishes no_applicable vs none_released', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture();
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const menhMajors = menh.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major');
    expect(menhMajors.length).toBeGreaterThanOrEqual(1);

    // 1. Pure supportingStarsOf excludes chinh_tinh, tu_hoa, and marker
    const syntheticPalace = {
      id: menh.id,
      cungName: menh.cungName,
      functionLabel: menh.functionLabel,
      branchName: menh.branchName,
      stars: [
        { key: 'm1', starId: 'tu_vi', name: 'Tử Vi', category: 'chinh_tinh', list: 'major', brightness: 'M', brightnessLabel: 'Miếu' },
        { key: 'th1', starId: 'hoa_loc', name: 'Hóa Lộc', category: 'tu_hoa', list: 'good', brightness: 'M', brightnessLabel: 'Miếu' },
        { key: 'mk1', starId: 'tuan', name: 'Tuần', category: 'marker', list: 'minor', brightness: null, brightnessLabel: null },
        { key: 'tq1', starId: 'tuong_quan', name: 'Tướng Quân', category: 'phu_tinh', list: 'good', brightness: null, brightnessLabel: null },
        { key: 'qp1', starId: 'quan_phu_f9', name: 'Quan Phù', category: 'phu_tinh', list: 'good', brightness: null, brightnessLabel: null },
        { key: 'tp1', starId: 'ta_phu', name: 'Tả Phù', category: 'phu_tinh', list: 'good', brightness: null, brightnessLabel: null },
      ],
    };
    const filteredSup = supportingStarsOf(syntheticPalace);
    expect(filteredSup.map((s) => s.starId)).toEqual(['tuong_quan', 'quan_phu_f9', 'ta_phu']);

    // 2. buildPalaceInteractionSummary classifies tuong_quan -> adverse, quan_phu_f9 -> other, ta_phu -> beneficial (disjoint) and preserves brightness
    const syntheticChart = { ...chart, palaces: { ...chart.palaces, [menh.id]: syntheticPalace } };
    const interaction = buildPalaceInteractionSummary(syntheticChart, menh.id);
    expect(interaction.majors[0].brightness).toBe('M');
    expect(interaction.supportingStars.beneficial.map((s) => s.starId)).toEqual(['ta_phu']);
    expect(interaction.supportingStars.adverse.map((s) => s.starId)).toEqual(['tuong_quan']);
    expect(interaction.supportingStars.other.map((s) => s.starId)).toEqual(['quan_phu_f9']);
    // P6C-2: starId takes precedence over name when present; legacy stars without starId fall back to exact name
    expect(supportingToneBucket({ starId: 'ta_phu', name: 'Tướng Quân', list: 'good' })).toBe('beneficial');
    expect(supportingToneBucket({ starId: null, name: 'Tướng Quân', list: 'good' })).toBe('adverse');
    expect(supportingToneBucket({ starId: null, name: 'Quan Phù', list: 'good' })).toBe('other');

    // 3. Layer 3 distinguishes no_applicable vs none_released and routes brightness through D-6 provenance
    const firstMajor = menhMajors[0];
    const secondMajor = menhMajors[1] || null;
    const readings = {
      status: 'available',
      availability: 'released',
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === 'menh'
          ? [
            {
              availability: 'no_applicable',
              selection: { starId: firstMajor.starId, palaceId: 'menh' },
              interpretations: [],
              undetermined: false,
            },
            ...(secondMajor ? [{
              availability: 'none_released',
              selection: { starId: secondMajor.starId, palaceId: 'menh' },
              interpretations: [],
              undetermined: false,
            }] : []),
          ]
          : [],
      })),
    };

    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={readings}
        selection={{ palaceId: menh.id, star: null }}
      />,
    );
    const tabs = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(tabs).getByRole('tab', { name: /Chính Tinh/ }));
    const layer3 = container.querySelector('.hub-layer-panel');
    const majorChips = within(screen.getByRole('group', { name: /Chuyển nhanh chính tinh/ })).getAllByRole('button');
    expect(majorChips[0].textContent).toContain('Không khớp điều kiện');
    if (firstMajor.brightnessLabel) {
      expect(majorChips[0].textContent).toContain('theo Tân Biên');
      expect(majorChips[0].textContent).not.toContain('((');
    }
    expect(layer3.textContent).toContain('Các luận giải đã phát hành cho lựa chọn này không khớp điều kiện trên lá số đang xem');
    if (secondMajor) {
      expect(majorChips[1].textContent).toContain('Chưa phát hành');
      await user.click(majorChips[1]);
      expect(layer3.textContent).toContain('Chưa có diễn giải đã phát hành cho lựa chọn này');
    }

    // 4. Layer 4 supporting star panel also shows no_applicable copy when batch entry has availability: 'no_applicable'
    const supStar = supportingStarsOf(menh).find((s) => contextualStarId(s));
    const supStarId = contextualStarId(supStar);
    const supReadings = {
      status: 'available',
      availability: 'released',
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === 'menh'
          ? [{
            availability: 'no_applicable',
            selection: { starId: supStarId, palaceId: 'menh' },
            interpretations: [],
            undetermined: false,
          }]
          : [],
      })),
    };
    cleanup();
    render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={supReadings}
        selection={{ palaceId: menh.id, star: supStar }}
      />,
    );
    await user.click(within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getByRole('tab', { name: /Phụ Tinh/ }));
    expect(screen.getByText(/Các luận giải đã phát hành cho lựa chọn này không khớp điều kiện trên lá số đang xem/)).toBeVisible();

    // 5. Real normalizeChartReadings payload (omitted stars under availability: 'none_released') + real single-star fetch
    //    via useV3PublicInterpretations returning 'no_applicable' vs 'none_released' end-to-end on Layer 4
    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const noneReleasedBatch = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'none_released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({ palaceId, readings: [] })),
    });
    expect(noneReleasedBatch.status).toBe('available');

    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          schema: 'b3.v3-public-interpretations/2',
          availability: 'no_applicable',
          selection: { starId: supStarId, palaceId: 'menh' },
          interpretations: [],
          undetermined: false,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          schema: 'b3.v3-public-interpretations/2',
          availability: 'none_released',
          selection: { starId: supStarId, palaceId: 'menh' },
          interpretations: [],
          undetermined: false,
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    cleanup();
    const { rerender: rerenderSingle } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={noneReleasedBatch}
        selection={{ palaceId: menh.id, star: supStar }}
      />,
    );
    await user.click(within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getByRole('tab', { name: /Phụ Tinh/ }));
    expect(await screen.findByText(/Các luận giải đã phát hành cho lựa chọn này không khớp điều kiện trên lá số đang xem/)).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Changing birth hour triggers a fresh single-star fetch returning none_released -> truthful "Chưa có diễn giải đã phát hành"
    rerenderSingle(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={{ ...birth, hour: 10 }}
        chartReadings={noneReleasedBatch}
        selection={{ palaceId: menh.id, star: supStar }}
      />,
    );
    expect(await screen.findByText(/Chưa có diễn giải đã phát hành cho lựa chọn này/)).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('P6C-T004: enforces Layer 6 SECONDARY_CONTRACT_BOUNDED_FILTERS (454/86) and Layer 11 D5-1A (31-star R_SECTION + Tuần/Triệt) parity', async () => {
    const user = userEvent.setup();

    // AC1: exact parity with backend SECONDARY_CONTRACT_BOUNDED_FILTERS (454 applicable / 86 unresolved unmatched)
    const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
    const sharedTinhHeData = JSON.parse(readFileSync(resolve(repoRoot, 'backend/src/knowledge/semantics/starSystems60/sharedTinhHeData.json'), 'utf8'));
    const runtimeSrc = readFileSync(resolve(repoRoot, 'backend/src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js'), 'utf8');
    const filterBlockMatch = /export const SECONDARY_CONTRACT_BOUNDED_FILTERS = deepFreeze\((\{[\s\S]*?\})\);/.exec(runtimeSrc);
    expect(filterBlockMatch).not.toBeNull();
    const parseArrayFromBlock = (key) => {
      const m = new RegExp(`${key}:\\s*\\[([^\\]]+)\\]`).exec(filterBlockMatch[1]);
      return m ? [...m[1].matchAll(/'([^']+)'/g)].map((hit) => hit[1]) : null;
    };
    expect(SECONDARY_CONTRACT_BOUNDED_FILTERS).toEqual({
      tu_tuc: parseArrayFromBlock('tu_tuc'),
      dien_trach: parseArrayFromBlock('dien_trach'),
      tat_ach: parseArrayFromBlock('tat_ach'),
    });
    let secondaryMatchCount = 0;
    let secondaryUnmatchCount = 0;
    for (const filterArr of Object.values(SECONDARY_CONTRACT_BOUNDED_FILTERS)) {
      const filterSet = new Set(filterArr);
      const matches = sharedTinhHeData.systems.filter((s) => s.definingStars.some((st) => filterSet.has(st))).length;
      secondaryMatchCount += matches;
      secondaryUnmatchCount += 60 - matches;
    }
    expect(360 + secondaryMatchCount).toBe(454);
    expect(secondaryUnmatchCount).toBe(86);

    const makeSinglePalaceChart = (functionLabel, starIds, flags = {}) => ({
      palaces: {
        1: {
          id: 1,
          functionLabel,
          branchName: 'Tí',
          isMenh: functionLabel === 'MỆNH',
          isThan: Boolean(flags.isThan),
          isTuan: Boolean(flags.isTuan),
          isTriet: Boolean(flags.isTriet),
          stars: starIds.map((id, idx) => ({
            key: `s${idx}`,
            starId: id,
            name: id === 'tu_vi' ? 'Tử Vi'
              : id === 'thai_duong' ? 'Thái Dương'
                : id === 'thien_phu' ? 'Thiên Phủ'
                  : id === 'thien_dong' ? 'Thiên Đồng'
                    : id === 'vu_khuc' ? 'Vũ Khúc'
                      : id === 'liem_trinh' ? 'Liêm Trinh'
                        : id === 'hoa_ky' ? 'Hóa Kỵ'
                          : id === 'thien_hinh' ? 'Thiên Hình'
                            : id === 'dao_hoa' ? 'Đào Hoa' : id,
            category: ['tu_vi', 'thai_duong', 'thien_phu', 'thien_dong', 'vu_khuc', 'liem_trinh'].includes(id)
              ? 'chinh_tinh'
              : id === 'hoa_ky' ? 'tu_hoa' : 'phu_tinh',
            list: ['tu_vi', 'thai_duong', 'thien_phu', 'thien_dong', 'vu_khuc', 'liem_trinh'].includes(id) ? 'major' : 'good',
          })),
        },
        7: {
          id: 7,
          functionLabel: 'ĐIỀN TRẠCH',
          branchName: 'Ngọ',
          isMenh: false,
          isThan: false,
          isTuan: Boolean(flags.oppTuan),
          isTriet: Boolean(flags.oppTriet),
          stars: [{
            key: 'opp1',
            starId: 'thien_phu',
            name: 'Thiên Phủ',
            category: 'chinh_tinh',
            list: 'major',
          }],
        },
      },
      menhId: null,
      thanId: null,
    });

    // Unmatched secondary cells stay unresolved
    const tuTucUnmatched = buildStarSystemSummary(makeSinglePalaceChart('TỬ TỨC', ['tu_vi']), 1);
    expect(tuTucUnmatched.isSecondaryContractBounded).toBe(true);
    expect(tuTucUnmatched.secondaryApplicable).toBe(false);
    expect(tuTucUnmatched.isSecondaryUnmatched).toBe(true);
    expect(tuTucUnmatched.regimeDBApplicable).toBe(false);
    expect(tuTucUnmatched.regimeDBBadge).toBe('unresolved');
    expect(tuTucUnmatched.regimeDBStatusVi).toContain('chưa nằm trong tập sao có biến thể tinh hệ');

    const dienUnmatched = buildStarSystemSummary(makeSinglePalaceChart('ĐIỀN TRẠCH', ['thai_duong']), 1);
    expect(dienUnmatched.regimeDBBadge).toBe('unresolved');
    const tatUnmatched = buildStarSystemSummary(makeSinglePalaceChart('TẬT ÁCH', ['thien_phu']), 1);
    expect(tatUnmatched.regimeDBBadge).toBe('unresolved');

    // Matched secondary cells stay controlled_derived
    const tuTucMatched = buildStarSystemSummary(makeSinglePalaceChart('TỬ TỨC', ['thien_dong']), 1);
    expect(tuTucMatched.secondaryApplicable).toBe(true);
    expect(tuTucMatched.secondaryMatchedStarIds).toEqual(['thien_dong']);
    expect(tuTucMatched.regimeDBApplicable).toBe(true);
    expect(tuTucMatched.regimeDBBadge).toBe('controlled_derived');

    const dienMatched = buildStarSystemSummary(makeSinglePalaceChart('ĐIỀN TRẠCH', ['vu_khuc']), 1);
    expect(dienMatched.regimeDBBadge).toBe('controlled_derived');
    const tatMatched = buildStarSystemSummary(makeSinglePalaceChart('TẬT ÁCH', ['liem_trinh']), 1);
    expect(tatMatched.regimeDBBadge).toBe('controlled_derived');

    // P6C-4: isThan: true on a secondary bounded palace must NOT bypass SECONDARY_CONTRACT_BOUNDED_FILTERS
    const tuTucThanUnmatched = buildStarSystemSummary(makeSinglePalaceChart('TỬ TỨC', ['tu_vi'], { isThan: true }), 1);
    expect(tuTucThanUnmatched.isPrioritized).toBe(false);
    expect(tuTucThanUnmatched.isSecondaryUnmatched).toBe(true);
    expect(tuTucThanUnmatched.regimeDBApplicable).toBe(false);
    expect(tuTucThanUnmatched.regimeDBBadge).toBe('unresolved');

    // AC2: exact 31-star R_SECTION roster (14 chinh_tinh IDs + 17 D5-1A modifiers; backend parity verified in phaseFSharedVcdD5.test.mjs)
    const expectedExtraIds = [
      'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la',
      'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'thien_khoi', 'thien_viet',
      'thien_hinh', 'dai_hao', 'tieu_hao', 'hoa_ky',
    ];
    const backendMainIds = listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
    expect(backendMainIds).toHaveLength(14);
    expect(R_SECTION_ROSTER_31).toHaveLength(31);
    expect(R_SECTION_ROSTER_31.slice(0, 14)).toEqual(backendMainIds);
    expect(R_SECTION_ROSTER_31.slice(14)).toEqual(expectedExtraIds);
    expect(new Set(R_SECTION_ROSTER_31).size).toBe(31);

    // P6C-1: legacy unmapped star (starId: null) on tu_tuc or opposite palace fails closed to INSUFFICIENT_FACTS
    const unmappedChart = makeSinglePalaceChart('TỬ TỨC', []);
    unmappedChart.palaces[1].stars = [{ key: 'leg1', starId: null, name: 'Đào Hoa', category: 'phu_tinh', list: 'good' }];
    const unmappedTarget = buildControlledSummaryModel(unmappedChart, { status: 'idle' });
    expect(unmappedTarget.vcdStatus.d5Trigger).toBe('UNRESOLVED');
    expect(unmappedTarget.vcdStatus.d5Status).toBe('UNRESOLVED');
    expect(unmappedTarget.vcdStatus.d5Reason).toBe('INSUFFICIENT_FACTS');
    expect(unmappedTarget.vcdStatus.rSectionEmpty).toBeNull();

    const unmappedOppChart = makeSinglePalaceChart('TỬ TỨC', ['dao_hoa']);
    unmappedOppChart.palaces[7].stars = [{ key: 'leg-opp', starId: null, name: 'Đào Hoa', category: 'phu_tinh', list: 'good' }];
    const unmappedOpp = buildControlledSummaryModel(unmappedOppChart, { status: 'idle' });
    expect(unmappedOpp.vcdStatus.d5Trigger).toBe('UNRESOLVED');
    expect(unmappedOpp.vcdStatus.d5Status).toBe('UNRESOLVED');
    expect(unmappedOpp.vcdStatus.d5Reason).toBe('INSUFFICIENT_FACTS');

    // 1. VCD major-empty but R_SECTION occupied (hoa_ky) -> NOT_APPLICABLE / R_SECTION_OCCUPIED
    const rOccupied = buildControlledSummaryModel(makeSinglePalaceChart('TỬ TỨC', ['hoa_ky']), { status: 'idle' });
    expect(rOccupied.vcdStatus.tuTucIsVcd).toBe(true);
    expect(rOccupied.vcdStatus.rSectionRosterCount).toBe(31);
    expect(rOccupied.vcdStatus.rSectionEmpty).toBe(false);
    expect(rOccupied.vcdStatus.rSectionStarIds).toEqual(['hoa_ky']);
    expect(rOccupied.vcdStatus.d5Status).toBe('NOT_APPLICABLE');
    expect(rOccupied.vcdStatus.d5Reason).toBe('R_SECTION_OCCUPIED');

    // 2. Empty of all 31 R_SECTION stars (dao_hoa is outside R_SECTION) + Tuần on target -> UNRESOLVED
    const targetTuan = buildControlledSummaryModel(makeSinglePalaceChart('TỬ TỨC', ['dao_hoa'], { isTuan: true }), { status: 'idle' });
    expect(targetTuan.vcdStatus.rSectionEmpty).toBe(true);
    expect(targetTuan.vcdStatus.targetHasTuanTriet).toBe(true);
    expect(targetTuan.vcdStatus.d5Status).toBe('UNRESOLVED');
    expect(targetTuan.vcdStatus.d5Reason).toBe('TUAN_TRIET_UNCERTAINTY');

    // 3. Empty of all 31 R_SECTION stars + Triệt on opposite palace -> UNRESOLVED
    const oppTriet = buildControlledSummaryModel(makeSinglePalaceChart('TỬ TỨC', ['dao_hoa'], { oppTriet: true }), { status: 'idle' });
    expect(oppTriet.vcdStatus.rSectionEmpty).toBe(true);
    expect(oppTriet.vcdStatus.oppositeHasTuanTriet).toBe(true);
    expect(oppTriet.vcdStatus.d5Status).toBe('UNRESOLVED');
    expect(oppTriet.vcdStatus.d5Reason).toBe('TUAN_TRIET_UNCERTAINTY');

    // 4. Empty of all 31 R_SECTION stars + no Tuần/Triệt either side -> BORROWING_CONTEXT_ONLY (no occupancy mutation)
    const borrowingOnly = buildControlledSummaryModel(makeSinglePalaceChart('TỬ TỨC', ['dao_hoa']), { status: 'idle' });
    expect(borrowingOnly.vcdStatus.rSectionEmpty).toBe(true);
    expect(borrowingOnly.vcdStatus.d5Status).toBe('BORROWING_CONTEXT_ONLY');
    expect(borrowingOnly.vcdStatus.d5Reason).toBeNull();
    expect(borrowingOnly.vcdStatus.borrowedStarsMutateOccupancy).toBe(false);

    // 5. Render Layer 11 UI for R_SECTION_OCCUPIED case and confirm clean Vietnamese copy without raw internal IDs
    const { birth, chartData } = realChartFixture();
    const modded = structuredClone(chartData);
    const tuTucBoxEntry = Object.entries(modded.tuviInfo.boxes).find(([, b]) => String(b.cungName).includes('TỬ TỨC'));
    if (tuTucBoxEntry) {
      const [ttId, box] = tuTucBoxEntry;
      box.majorStars = [];
      box.goodStars = ['Hóa Kỵ'];
      box.badStars = [];
      box.minorStars = [];
      if (modded.normalizedChart?.palaces) {
        modded.normalizedChart.palaces = modded.normalizedChart.palaces.map((p) => (
          Number(p.id) === Number(ttId)
            ? {
              ...p,
              stars: [{
                instanceId: 'hk-tt',
                starId: 'hoa_ky',
                canonicalName: 'Hóa Kỵ',
                displayName: 'Hóa Kỵ',
                list: 'good',
                category: 'tu_hoa',
                brightness: null,
                element: null,
                association: null,
              }],
            }
            : p
        ));
      }
    }
    const { container } = render(
      <ElevenLayerReadingHub chartData={modded} userInfo={birth} chartReadings={{ status: 'idle' }} />,
    );
    await user.click(within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getByRole('tab', { name: /Tổng hợp/ }));
    const panelText = container.querySelector('.hub-layer-panel').textContent;
    expect(panelText).toContain('tập 31 sao xét cung trống');
    expect(panelText).toContain('Hóa Kỵ');
    expect(panelText).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panelText).not.toMatch(PRIVATE_PUBLIC_TEXT);
  });

  it('P6D-T001: SC-04 describeNatalBoundary parity across hour=23, Leap-15, Leap 10/20, and month-boundary truthful copy', async () => {
    const user = userEvent.setup();

    // 1. Late-Tý 23:00 (2023-01-21) fails closed on Layers 8, 9, and 10
    const lateTyFixture = realChartFixture({ day: 21, month: 1, year: 2023, hour: 23, gender: 1, name: '' });
    const lateTyChart = mapChart(lateTyFixture.chartData);
    const lateTyBoundary = describeNatalBoundary(lateTyFixture.chartData.calendar, lateTyFixture.chartData.lunarInfo, lateTyFixture.birth);
    expect(lateTyBoundary.isLateTy23).toBe(true);
    expect(lateTyBoundary.isHourUncertain).toBe(true);
    expect(lateTyBoundary.isCalendarBoundaryUncertain).toBe(false);
    expect(lateTyBoundary.leapZone).toBe('none');

    const thLateTy = buildTuHoaAndFlyingSummary(lateTyChart, lateTyFixture.chartData.lunarInfo, lateTyFixture.chartData.calendar, lateTyFixture.birth);
    expect(thLateTy.available).toBe(false);
    expect(thLateTy.uncertainCalendar).toBe(true);
    expect(thLateTy.noticeVi).toBe('Chưa xác định do giờ sinh nằm tại ranh giới canh giờ hoặc chưa rõ');
    expect(thLateTy.leadNoticeVi).toContain('Tý muộn (23:00–23:59)');
    expect(thLateTy.leadNoticeVi).not.toContain('năm âm lịch');

    const lnLateTy = buildLaiNhanModel(lateTyChart, lateTyFixture.chartData.lunarInfo, 'bac_phai', lateTyFixture.chartData.calendar, lateTyFixture.birth);
    expect(lnLateTy.projected).toBe(false);
    expect(lnLateTy.uncertainCalendar).toBe(true);
    expect(lnLateTy.noticeVi).toBe('Chưa xác định do giờ sinh nằm tại ranh giới canh giờ hoặc chưa rõ');
    expect(lnLateTy.detailVi).toContain('Tý muộn (23:00–23:59)');

    // 2. Leap Day 15 (2023-04-05) fails closed on Layers 8, 9, and 10; Leap Day 10 & 20 stay open on Layers 8 & 9
    const leap15Fixture = realChartFixture({ day: 5, month: 4, year: 2023, hour: 8, gender: 1, name: '' });
    const leap15Chart = mapChart(leap15Fixture.chartData);
    const b15 = describeNatalBoundary(leap15Fixture.chartData.calendar, leap15Fixture.chartData.lunarInfo, leap15Fixture.birth);
    expect(b15.leapZone).toBe('day_15');
    const thLeap15 = buildTuHoaAndFlyingSummary(leap15Chart, leap15Fixture.chartData.lunarInfo, leap15Fixture.chartData.calendar, leap15Fixture.birth);
    expect(thLeap15.available).toBe(false);
    expect(thLeap15.noticeVi).toBe('Chưa xác định do ngày 15 tháng nhuận có bất đồng quy ước giữa các phái');
    const lnLeap15 = buildLaiNhanModel(leap15Chart, leap15Fixture.chartData.lunarInfo, 'bac_phai', leap15Fixture.chartData.calendar, leap15Fixture.birth);
    expect(lnLeap15.projected).toBe(false);
    expect(lnLeap15.noticeVi).toBe('Chưa xác định do ngày 15 tháng nhuận có bất đồng quy ước giữa các phái');
    expect(buildTemporalDisplayModel(leap15Chart, 'Tí', leap15Fixture.chartData.calendar, leap15Fixture.chartData.lunarInfo, leap15Fixture.birth).calendarUncertainty.reasonCode).toBe('LEAP_MONTH_DAY15_SPLIT_CONFLICT');

    const leap10Fixture = realChartFixture({ day: 31, month: 3, year: 2023, hour: 8, gender: 1, name: '' });
    const leap10Chart = mapChart(leap10Fixture.chartData);
    expect(describeNatalBoundary(leap10Fixture.chartData.calendar, leap10Fixture.chartData.lunarInfo, leap10Fixture.birth).leapZone).toBe('days_1_14');
    expect(buildTuHoaAndFlyingSummary(leap10Chart, leap10Fixture.chartData.lunarInfo, leap10Fixture.chartData.calendar, leap10Fixture.birth).available).toBe(true);
    expect(buildLaiNhanModel(leap10Chart, leap10Fixture.chartData.lunarInfo, 'bac_phai', leap10Fixture.chartData.calendar, leap10Fixture.birth).projected).toBe(true);
    expect(buildTemporalDisplayModel(leap10Chart, 'Tí', leap10Fixture.chartData.calendar, leap10Fixture.chartData.lunarInfo, leap10Fixture.birth).calendarUncertainty.reasonCode).toBe('LEAP_MONTH_DAY_LE_15_HOLD');

    const leap20Fixture = realChartFixture({ day: 10, month: 4, year: 2023, hour: 8, gender: 1, name: '' });
    const leap20Chart = mapChart(leap20Fixture.chartData);
    expect(describeNatalBoundary(leap20Fixture.chartData.calendar, leap20Fixture.chartData.lunarInfo, leap20Fixture.birth).leapZone).toBe('days_16_30');
    expect(buildTuHoaAndFlyingSummary(leap20Chart, leap20Fixture.chartData.lunarInfo, leap20Fixture.chartData.calendar, leap20Fixture.birth).available).toBe(true);
    expect(buildLaiNhanModel(leap20Chart, leap20Fixture.chartData.lunarInfo, 'bac_phai', leap20Fixture.chartData.calendar, leap20Fixture.birth).projected).toBe(true);

    // 3. 1984 divergent span vs non-divergent span
    expect(describeNatalBoundary({ certainty: 'COMPUTED' }, {}, { year: 1984, month: 6, day: 15, hour: 8 }).is1984Divergent).toBe(true);
    expect(describeNatalBoundary({ certainty: 'COMPUTED' }, {}, { year: 1984, month: 12, day: 1, hour: 8 }).is1984Divergent).toBe(true);
    expect(describeNatalBoundary({ certainty: 'COMPUTED' }, {}, { year: 1984, month: 3, day: 15, hour: 8 }).is1984Divergent).toBe(false);
    expect(describeNatalBoundary({ certainty: 'COMPUTED' }, {}, { year: 1984, month: 3, day: 15, hour: 8 }).has1984YearDisclosure).toBe(true);

    // 4. Month boundary (1967-07-07) renders truthful non-year-specific copy on Layers 8 and 9
    const rawMonthFixture = realChartFixture({ day: 7, month: 7, year: 1967, hour: 8, gender: 1, name: '' });
    const monthFixture = {
      ...rawMonthFixture,
      chartData: {
        ...rawMonthFixture.chartData,
        calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
      },
    };
    const monthChart = mapChart(monthFixture.chartData);
    const monthBoundary = describeNatalBoundary(monthFixture.chartData.calendar, monthFixture.chartData.lunarInfo, monthFixture.birth);
    expect(monthBoundary.isCalendarBoundaryUncertain).toBe(true);
    expect(monthBoundary.isLunarYearUncertain).toBe(false);
    expect(monthBoundary.isMonthBoundaryUncertain).toBe(true);
    expect(isCalendarBoundaryUncertain(monthFixture.chartData)).toBe(true);

    const thMonth = buildTuHoaAndFlyingSummary(monthChart, monthFixture.chartData.lunarInfo, monthFixture.chartData.calendar, monthFixture.birth);
    expect(thMonth.leadNoticeVi).toContain('ranh giới chuyển tháng âm lịch');
    expect(thMonth.leadNoticeVi).not.toContain('năm âm lịch');

    const lnMonth = buildLaiNhanModel(monthChart, monthFixture.chartData.lunarInfo, 'bac_phai', monthFixture.chartData.calendar, monthFixture.birth);
    expect(lnMonth.detailVi).toContain('ranh giới chuyển tháng âm lịch');
    expect(lnMonth.detailVi).not.toContain('năm âm lịch');

    const { container } = render(<ElevenLayerReadingHub chartData={monthFixture.chartData} userInfo={monthFixture.birth} />);
    const layerTablist = screen.getByRole('tablist', { name: '11 tầng đọc lá số' });
    await user.click(within(layerTablist).getByRole('tab', { name: /Tứ Hóa/ }));
    const layer8Text = container.querySelector('.hub-layer-panel').textContent;
    expect(layer8Text).toContain('ranh giới chuyển tháng âm lịch');
    expect(layer8Text).not.toContain('năm âm lịch chưa chắc chắn');

    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    await user.click(within(schoolTablist).getByRole('tab', { name: /Bắc Phái/ }));
    await user.click(within(layerTablist).getByRole('tab', { name: /Lai Nhân/ }));
    const layer9Text = container.querySelector('.hub-layer-panel').textContent;
    expect(layer9Text).toContain('ranh giới chuyển tháng âm lịch');
    expect(layer9Text).not.toContain('năm âm lịch');
  });

  it('P6D-T003: Layer 10 solar year, nominal age lookup, DV-1 vs DV-4 parallel table, fail-closed direction, E-4b 3-branch parity, reset, and axe', async () => {
    const user = userEvent.setup();

    // 1. 3-branch classifyTetVsLapXuanWindow parity + null/invalid safety
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 4 }, 2025)).toMatchObject({
      windowStatus: 'APPROXIMATE_SOLAR_TERM_WINDOW',
      divergesOrUncertain: true,
      tetYearRelativeToCivil: 'PRE_TET',
    });
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 10 }, 2025)).toMatchObject({
      windowStatus: 'PRE_TET_POST_LAP_XUAN',
      divergesOrUncertain: true,
      tetYearRelativeToCivil: 'PRE_TET',
    });
    expect(classifyTetVsLapXuanWindow({ year: 2023, month: 1, day: 25 }, 2023)).toMatchObject({
      windowStatus: 'POST_TET_PRE_LAP_XUAN',
      divergesOrUncertain: true,
      tetYearRelativeToCivil: 'POST_TET',
    });
    expect(classifyTetVsLapXuanWindow({ year: 1990, month: 6, day: 15 }, 1990)).toMatchObject({
      windowStatus: 'NO_TET_LAP_XUAN_DIVERGENCE',
      divergesOrUncertain: false,
      tetYearRelativeToCivil: 'POST_TET',
    });
    expect(classifyTetVsLapXuanWindow(null, null)).toMatchObject({
      windowStatus: 'NO_TET_LAP_XUAN_DIVERGENCE',
      divergesOrUncertain: false,
    });

    // Tailored E-4b DOM notices in Layer 10 without "(E-4b)" or raw Han chars
    const preTetFixture = realChartFixture({ day: 10, month: 2, year: 2026, hour: 8, gender: 1, name: '' });
    const preTetView = render(<ElevenLayerReadingHub chartData={preTetFixture.chartData} userInfo={preTetFixture.birth} />);
    await user.click(within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getByRole('tab', { name: /Vận Hạn/ }));
    const preTetPanel = preTetView.container.querySelector('.hub-layer-panel');
    expect(preTetPanel.textContent).toContain('Lưu ý ranh giới Tết Âm lịch và tiết Lập Xuân');
    expect(preTetPanel.textContent).toContain('sau tiết Lập Xuân nhưng trước giao thừa Tết Âm lịch');
    expect(preTetPanel.textContent).not.toContain('(E-4b)');
    expect(preTetPanel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(preTetPanel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
    preTetView.unmount();

    const postTetFixture = realChartFixture({ day: 25, month: 1, year: 2023, hour: 8, gender: 1, name: '' });
    const postTetView = render(<ElevenLayerReadingHub chartData={postTetFixture.chartData} userInfo={postTetFixture.birth} />);
    await user.click(within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getByRole('tab', { name: /Vận Hạn/ }));
    const postTetPanel = postTetView.container.querySelector('.hub-layer-panel');
    expect(postTetPanel.textContent).toContain('Lưu ý ranh giới Tết Âm lịch và tiết Lập Xuân');
    expect(postTetPanel.textContent).toContain('sau giao thừa Tết Âm lịch nhưng trước tiết Lập Xuân');
    expect(postTetPanel.textContent).not.toContain('(E-4b)');
    postTetView.unmount();

    // 2. solarYearToLunarBranch bounds & YEAR_BRANCHES spelling
    expect(solarYearToLunarBranch(1984)).toBe('Tí');
    expect(solarYearToLunarBranch(2026)).toBe('Ngọ');
    expect(solarYearToLunarBranch(1960)).toBe('Tí');
    expect(solarYearToLunarBranch(2199)).toBe('Hợi');
    expect(solarYearToLunarBranch(1959)).toBeNull();
    expect(solarYearToLunarBranch(2200)).toBeNull();
    expect(solarYearToLunarBranch(2026.5)).toBeNull();
    expect(solarYearToLunarBranch('2026')).toBeNull();

    // 3. Clockwise 1990-06-15 gender: 1 (Canh Ngọ Dương Nam -> direction +1, DV-1 starts at Phụ Mẫu, DV-4 starts at Mệnh)
    const cwFixture = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const cwChart = mapChart(cwFixture.chartData);
    const cwModel = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { viewYear: '2026' });
    expect(cwModel.daiVanParallel.direction).toBe(1);
    expect(cwModel.daiVanParallel.directionStatus).toBe('CONSISTENT');
    expect(cwModel.daiVanParallel.adoption).toBe('NOT_ADOPTED');
    expect(cwModel.daiVanParallel.winner).toBeNull();
    expect(cwModel.daiVanParallel.comparisonRows).toHaveLength(12);
    expect(cwModel.daiVanParallel.comparisonRows[0].dv1Classical.title).toMatch(/Phụ mẫu/i);
    expect(cwModel.daiVanParallel.comparisonRows[0].dv1Classical.adoption).toBe('NOT_ADOPTED');
    expect(cwModel.daiVanParallel.comparisonRows[0].dv1Classical.winner).toBeNull();
    expect(cwModel.daiVanParallel.comparisonRows[0].dv4Modern.title).toMatch(/Mệnh/i);
    expect(cwModel.daiVanParallel.comparisonRows[0].dv4Modern.adoption).toBe('NOT_ADOPTED');
    expect(cwModel.daiVanParallel.comparisonRows[0].dv4Modern.winner).toBeNull();
    expect(cwModel.daiVanParallel.decades[0].classicalRange).toBeUndefined();
    expect(cwModel.daiVanParallel.decades[0].modernRange).toBe(cwModel.daiVanParallel.decades[0].ageRange);
    expect(cwModel.solarYearContext.viewYear).toBe(2026);
    expect(cwModel.solarYearContext.derivedBranch).toBe('Ngọ');
    expect(cwModel.solarYearContext.derivedNominalAge).toBe(37);
    expect(cwModel.solarYearContext.preTetNoteVi).not.toMatch(/năm\s+\d{4}/);
    expect(cwModel.luuThaiTue?.branch).toBe('Ngọ');
    expect(cwModel.ageLookup.status).toBe('IN_DECADE');
    expect(cwModel.daiVanParallel.comparisonRows.filter((r) => r.isActive)).toHaveLength(1);

    // 4. Counter-clockwise Dương Nữ 1990-06-15 gender: -1 (Canh Ngọ Dương Nữ -> direction -1, DV-1 starts at Huynh Đệ, DV-4 starts at Mệnh)
    const ccwFixture = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: -1, name: '' });
    const ccwChart = mapChart(ccwFixture.chartData);
    const ccwModel = buildTemporalDisplayModel(ccwChart, '', ccwFixture.chartData.calendar, ccwFixture.chartData.lunarInfo, ccwFixture.birth);
    expect(ccwModel.daiVanParallel.direction).toBe(-1);
    expect(ccwModel.daiVanParallel.directionStatus).toBe('CONSISTENT');
    expect(ccwModel.daiVanParallel.comparisonRows[0].dv1Classical.title).toMatch(/Huynh đệ/i);
    expect(ccwModel.daiVanParallel.comparisonRows[0].dv4Modern.title).toMatch(/Mệnh/i);

    // 5. Fail-closed direction mismatch & missing gender
    const mismatchModel = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, { ...cwFixture.birth, gender: -1 });
    expect(mismatchModel.daiVanParallel.direction).toBeNull();
    expect(mismatchModel.daiVanParallel.directionStatus).toBe('DIRECTION_MISMATCH');
    expect(mismatchModel.daiVanParallel.comparisonRows).toEqual([]);
    expect(mismatchModel.ageLookup.status).toBe('HELD_UNCERTAIN');

    const missingGenderModel = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, { ...cwFixture.birth, gender: undefined });
    expect(missingGenderModel.daiVanParallel.direction).toBeNull();
    expect(missingGenderModel.daiVanParallel.directionStatus).toBe('MISSING_DIRECTION_DATA');
    expect(missingGenderModel.ageLookup.status).toBe('HELD_UNCERTAIN');

    // 6. Age lookup edge cases: BEFORE_FIRST_DECADE, AFTER_LAST_DECADE, BEFORE_BIRTH_YEAR, INVALID_AGE, invalidViewYearInput, branchOverridden
    const preCuc = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { nominalAge: '1' });
    expect(preCuc.ageLookup.status).toBe('BEFORE_FIRST_DECADE');
    expect(preCuc.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');

    const post12th = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { nominalAge: '140' });
    expect(post12th.ageLookup.status).toBe('AFTER_LAST_DECADE');
    expect(post12th.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');

    const beforeBirth = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { viewYear: '1980' });
    expect(beforeBirth.ageLookup.status).toBe('BEFORE_BIRTH_YEAR');
    expect(beforeBirth.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');

    const invalidAge = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { nominalAge: 'abc' });
    expect(invalidAge.ageLookup.status).toBe('INVALID_AGE');

    const invalidYear = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { viewYear: '1950' });
    expect(invalidYear.solarYearContext.invalidViewYearInput).toBe(true);
    expect(invalidYear.solarYearContext.viewYear).toBeNull();
    expect(invalidYear.solarYearContext.derivedBranch).toBeNull();

    const overridden = buildTemporalDisplayModel(cwChart, 'Tí', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { viewYear: '2026' });
    expect(overridden.solarYearContext.derivedBranch).toBe('Ngọ');
    expect(overridden.solarYearContext.branchOverridden).toBe(true);
    expect(overridden.luuThaiTue?.branch).toBe('Tí');

    // 7. Uncertain boundary chart (1967-07-07) fails closed to HELD_UNCERTAIN
    const rawMonth = realChartFixture({ day: 7, month: 7, year: 1967, hour: 8, gender: 1, name: '' });
    const uncertainMonthData = {
      ...rawMonth.chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
    };
    const uncertainModel = buildTemporalDisplayModel(mapChart(uncertainMonthData), '', uncertainMonthData.calendar, uncertainMonthData.lunarInfo, rawMonth.birth, { viewYear: '2026', nominalAge: '30' });
    expect(uncertainModel.ageLookup.status).toBe('HELD_UNCERTAIN');
    expect(uncertainModel.daiVanParallel.held).toBe(true);
    expect(uncertainModel.daiVanParallel.comparisonRows).toEqual([]);
    expect(uncertainModel.luuThaiTue).toBeNull();

    // 8. Interactive DOM test: year 2026 -> Ngọ + active row, branch override, chart-scoped reset, held items, public text guards & axe-core
    const { container, rerender } = render(
      <ElevenLayerReadingHub chartData={cwFixture.chartData} userInfo={cwFixture.birth} />,
    );
    await user.click(within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getByRole('tab', { name: /Vận Hạn/ }));
    const panel = container.querySelector('.hub-layer-panel');

    const yearInput = within(panel).getByLabelText('Năm dương lịch cần xem');
    const ageInput = within(panel).getByLabelText('Tuổi mụ đối chiếu Đại Vận');
    const branchSelect = within(panel).getByRole('combobox', { name: 'Địa chi năm xem (Lưu Thái Tuế)' });

    await user.type(yearInput, '2026');
    expect(panel.textContent).toContain('Lưu Thái Tuế (Ngọ)');
    expect(panel.textContent).toContain('chưa phê duyệt làm chuẩn duy nhất');

    const table = within(panel).getByRole('table');
    const bodyRows = within(within(table).getAllByRole('rowgroup')[1]).getAllByRole('row');
    expect(bodyRows).toHaveLength(12);
    const activeRows = bodyRows.filter((row) => row.getAttribute('aria-current') === 'true');
    expect(activeRows).toHaveLength(1);
    expect(activeRows[0].textContent).toContain('Đang đối chiếu');

    // Held items remain explicitly held
    expect(panel.textContent).toContain('Tiểu Vận');
    expect(panel.textContent).toContain('Đẩu Quân');
    expect(panel.textContent).toContain('Nguyệt Hạn');

    // Hygiene checks & axe-core on Layer 10 with controls + 12-row DV-1/DV-4 table
    expect(panel.textContent).not.toContain('(E-4b)');
    expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
    const axeRes = await axe.run(container, AXE_OPTIONS);
    expect(axeRes.violations).toEqual([]);

    // Explicit branch override notice
    await user.selectOptions(branchSelect, 'Tí');
    expect(panel.textContent).toContain('Lưu Thái Tuế (Tí)');
    expect(panel.textContent).toContain('Đang dùng địa chi tự chọn (Tí)');

    // Pre-Cục age input shows "ngoài bảng Đại hạn"
    await user.type(ageInput, '1');
    expect(panel.textContent).toContain('ngoài bảng Đại hạn');

    // Reset button clears overrides
    await user.click(within(panel).getByRole('button', { name: 'Đặt lại đối chiếu năm / tuổi' }));
    expect(yearInput).toHaveValue('');
    expect(ageInput).toHaveValue('');
    expect(branchSelect).toHaveValue('');

    // Re-enter year and verify chart-scoped reset when chartData prop changes
    await user.type(yearInput, '2026');
    expect(yearInput).toHaveValue('2026');
    const nextFixture = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: -1, name: '' });
    rerender(<ElevenLayerReadingHub chartData={nextFixture.chartData} userInfo={nextFixture.birth} />);
    expect(within(panel).getByLabelText('Năm dương lịch cần xem')).toHaveValue('');
    expect(within(panel).getByLabelText('Tuổi mụ đối chiếu Đại Vận')).toHaveValue('');
    expect(within(panel).getByRole('combobox', { name: 'Địa chi năm xem (Lưu Thái Tuế)' })).toHaveValue('');

    // 9. Review follow-ups: rawAgeFromViewYear > 150, Feb 2/3/5/6 + lunarYear null, Feb 30, full-12 gridDir check, invalid strings, explicit age override, aria-describedby, no duplicate directionNoticeVi
    const oldAgeModel = buildTemporalDisplayModel(
      cwChart,
      '',
      cwFixture.chartData.calendar,
      { ...cwFixture.chartData.lunarInfo, lunarYear: 1850 },
      { ...cwFixture.birth, year: 1850 },
      { viewYear: '2026' },
    );
    expect(oldAgeModel.ageLookup.status).toBe('AFTER_LAST_DECADE');
    expect(oldAgeModel.ageLookup.nominalAge).toBe(177);
    expect(oldAgeModel.ageLookup.noticeVi).toContain('ngoài bảng Đại hạn');

    // Feb 2/3/5/6 boundaries & lunarYear null on Feb 4 vs Feb 10 + invalid Feb 30
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 2 }, 2026).windowStatus).toBe('POST_TET_PRE_LAP_XUAN');
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 3 }, 2025).windowStatus).toBe('APPROXIMATE_SOLAR_TERM_WINDOW');
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 5 }, 2025).windowStatus).toBe('APPROXIMATE_SOLAR_TERM_WINDOW');
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 6 }, 2025).windowStatus).toBe('PRE_TET_POST_LAP_XUAN');
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 4 }, null).windowStatus).toBe('APPROXIMATE_SOLAR_TERM_WINDOW');
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 10 }, null).windowStatus).toBe('NO_TET_LAP_XUAN_DIVERGENCE');
    expect(classifyTetVsLapXuanWindow({ year: 2026, month: 2, day: 30 }, 2026).windowStatus).toBe('NO_TET_LAP_XUAN_DIVERGENCE');

    // Scrambled k=5 palace daiHan fails closed across full-12 sequence check
    const scrambledChart = structuredClone(cwChart);
    const k5Pos = ((scrambledChart.menhId - 1 + 5) % 12) + 1;
    scrambledChart.palaces[k5Pos].daiHan = 999;
    const scrambledModel = buildTemporalDisplayModel(scrambledChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth);
    expect(scrambledModel.daiVanParallel.direction).toBeNull();
    expect(scrambledModel.daiVanParallel.directionStatus).toBe('MISSING_DIRECTION_DATA');
    expect(scrambledModel.daiVanParallel.comparisonRows).toEqual([]);
    expect(scrambledModel.periodStatusLabels.find((row) => row.id === 'dai_van')?.held).toBe(true);
    expect(scrambledModel.periodStatusLabels.find((row) => row.id === 'dai_van')?.statusLabel).not.toContain('đối chiếu song song 2 quy ước');

    // Invalid strict-int strings & explicit nominalAge overriding derivedNominalAge
    for (const badAge of ['30.5', '-5', '0', '151', '1e2', '+5']) {
      expect(buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { nominalAge: badAge }).ageLookup.status).toBe('INVALID_AGE');
    }
    const overrideAgeModel = buildTemporalDisplayModel(cwChart, '', cwFixture.chartData.calendar, cwFixture.chartData.lunarInfo, cwFixture.birth, { viewYear: '2026', nominalAge: '25' });
    expect(overrideAgeModel.solarYearContext.derivedNominalAge).toBe(37);
    expect(overrideAgeModel.ageLookup.nominalAge).toBe(25);
    expect(overrideAgeModel.ageLookup.status).toBe('IN_DECADE');

    // Uncertain chart keeps branchOverridden false and does not leak derived branch into select placeholder
    const uncertainOverride = buildTemporalDisplayModel(mapChart(uncertainMonthData), 'Tí', uncertainMonthData.calendar, uncertainMonthData.lunarInfo, rawMonth.birth, { viewYear: '2026' });
    expect(uncertainOverride.solarYearContext.branchOverridden).toBe(false);

    // Invalid year/age aria-invalid + aria-describedby linkage in DOM
    await user.type(yearInput, '1950');
    expect(yearInput).toHaveAttribute('aria-invalid', 'true');
    const yearErrId = yearInput.getAttribute('aria-describedby');
    expect(yearErrId).toBeTruthy();
    expect(document.getElementById(yearErrId)?.textContent).toContain('1960 đến 2199');

    await user.type(ageInput, '1e2');
    expect(ageInput).toHaveAttribute('aria-invalid', 'true');
    const ageErrId = ageInput.getAttribute('aria-describedby');
    expect(ageErrId).toBeTruthy();
    expect(document.getElementById(ageErrId)?.textContent).toContain('1 đến 150');

    // Missing direction renders directionNoticeVi once outside collapsed details (no duplicate adjacent box)
    const missingGenderView = render(<ElevenLayerReadingHub chartData={cwFixture.chartData} userInfo={{ ...cwFixture.birth, gender: undefined }} />);
    await user.click(within(missingGenderView.container.querySelector('.hub-layer-tablist')).getByRole('tab', { name: /Vận Hạn/ }));
    const mgPanel = missingGenderView.container.querySelector('.hub-layer-panel');
    const outsideDetails = [...mgPanel.querySelectorAll('p.hub-neutral-box')].filter((el) => !el.closest('details'));
    const matchingNotice = outsideDetails.filter((el) => el.textContent.includes('Chưa đủ dữ liệu thiên can năm sinh'));
    expect(matchingNotice).toHaveLength(1);
    expect(mgPanel.querySelector('details p.hub-neutral-box')?.textContent).toContain('Chưa đủ dữ liệu thiên can năm sinh');
    missingGenderView.unmount();
  });
});

describe('W5 P6E-T002 — Layer 1 disputed Tứ Hóa attribution, Layer 8 21/40 copy, and canonical formationId joins', () => {
  const INTERNAL_LEAK_RX = /\b(?:vn-tam-hop-default|RUNTIME_ENGINE|L10_EXTENDED_CONSENSUS_34|hoa_khoa|hoa_quyen|hoa_ky|hoa_loc|UNRESOLVED_OR_GATED)\b|\(E-4b\)|[\u4e00-\u9fff]/u;

  it('discloses disputed natal Tứ Hóa slots honestly on Layer 1 under all school tabs, notes unanimous stems, and fails closed on uncertain calendar', async () => {
    const user = userEvent.setup();
    const cases = [
      { birth: { day: 15, month: 6, year: 1988, hour: 8, gender: 1, name: '' }, stem: 'Mậu', expected: ['Hóa Khoa', 'Hữu Bật', 'Thái Dương'], expectedBadges: 2 },
      { birth: { day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' }, stem: 'Canh', expected: ['Hóa Khoa', 'Thái Âm', 'Thiên Đồng', 'Thiên Phủ', 'Hóa Kỵ', 'Thiên Tướng'], expectedBadges: 3 },
      { birth: { day: 15, month: 6, year: 1991, hour: 8, gender: 1, name: '' }, stem: 'Tân', expected: ['Hóa Quyền', 'Thái Dương', 'Thiên Lương'], expectedBadges: 2 },
      { birth: { day: 15, month: 6, year: 1992, hour: 8, gender: 1, name: '' }, stem: 'Nhâm', expected: ['Hóa Khoa', 'Tả Phù', 'Thiên Phủ'], expectedBadges: 2 },
      { birth: { day: 15, month: 6, year: 1993, hour: 8, gender: 1, name: '' }, stem: 'Quý', expected: ['Hóa Khoa', 'Thái Âm', 'Thái Dương'], expectedBadges: 2 },
    ];

    for (const c of cases) {
      const { birth, chartData } = realChartFixture(c.birth);
      const view = render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} />);
      const layer1Text = view.container.querySelector('.hub-layer-panel').textContent;
      expect(layer1Text).toContain('bảng an sao mặc định của hệ thống');
      expect(layer1Text).toContain('Nam Phái Toàn Thư');
      expect(layer1Text).toContain(`Can ${c.stem}`);
      for (const token of c.expected) {
        expect(layer1Text).toContain(token);
      }
      expect(layer1Text).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(layer1Text).not.toMatch(PRIVATE_PUBLIC_TEXT);
      expect(layer1Text).not.toMatch(INTERNAL_LEAK_RX);
      expect(within(view.container.querySelector('[aria-label="Lưu ý bảng Tứ Hóa trên lá số"]')).getAllByText('Chưa đủ chứng cứ / chưa xác định')).toHaveLength(c.expectedBadges);

      const schoolTablist = within(view.container).getByRole('tablist', { name: 'Trường phái đang xem:' });
      await user.click(within(schoolTablist).getByRole('tab', { name: /Trung Châu/ }));
      expect(view.container.querySelector('.hub-layer-panel').textContent).toContain('bảng an sao mặc định của hệ thống');
      await user.click(within(schoolTablist).getByRole('tab', { name: /Bắc Phái/ }));
      expect(view.container.querySelector('.hub-layer-panel').textContent).toContain('bảng an sao mặc định của hệ thống');
      view.unmount();

      const model = buildLayer1TuHoaAttribution(mapChart(chartData), chartData.lunarInfo, 'nam_phai', chartData.calendar, birth);
      expect(model.hasDisputedSlots).toBe(true);
      expect(model.winner).toBeNull();
      expect(model.disputedSlots.every((s) => s.winner === null && s.badgeId === 'unresolved')).toBe(true);
    }

    // Unanimous stem (Giáp — 1984-06-15 -> note: check stemName explicitly via 1994)
    const giap = realChartFixture({ day: 15, month: 6, year: 1994, hour: 8, gender: 1, name: '' });
    expect(giap.chartData.lunarInfo.canName).toBe('Giáp');
    const giapView = render(<ElevenLayerReadingHub chartData={giap.chartData} userInfo={giap.birth} />);
    const giapText = giapView.container.querySelector('.hub-layer-panel').textContent;
    expect(giapText).toContain('chỉ cấu trúc, chưa mở lời luận');
    expect(giapText).toContain('Giáp');
    expect(giapView.container.querySelector('[aria-label="Lưu ý bảng Tứ Hóa trên lá số"]')).toBeNull();
    expect(giapText).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(giapText).not.toMatch(PRIVATE_PUBLIC_TEXT);
    expect(giapText).not.toMatch(INTERNAL_LEAK_RX);
    giapView.unmount();

    // Uncertain calendar fail-closed (1967-07-07 with boundary-uncertain calendar)
    const unc = realChartFixture({ day: 7, month: 7, year: 1967, hour: 8, gender: 1, name: '' });
    const uncChartData = {
      ...unc.chartData,
      calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'LUNAR_MONTH_BOUNDARY_UNCERTAIN' },
    };
    const uncModel = buildLayer1TuHoaAttribution(mapChart(uncChartData), uncChartData.lunarInfo, 'nam_phai', uncChartData.calendar, unc.birth);
    expect(uncModel.available).toBe(false);
    expect(uncModel.uncertainCalendar).toBe(true);
    expect(uncModel.stemName).toBeNull();
    expect(uncModel.disputedSlots).toEqual([]);
    const uncView = render(<ElevenLayerReadingHub chartData={uncChartData} userInfo={unc.birth} />);
    const uncText = uncView.container.querySelector('.hub-layer-panel').textContent;
    expect(uncText).not.toContain(`Can ${unc.chartData.lunarInfo.canName}`);
    expect(uncText).not.toMatch(INTERNAL_LEAK_RX);
    uncView.unmount();

    // P6E-4: yearCertainty UNCERTAIN only on normalizedChart.lunar must still hide Layer 1 Can <stem>
    const normUnc = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const normUncChartData = {
      ...normUnc.chartData,
      normalizedChart: {
        ...normUnc.chartData.normalizedChart,
        lunar: { ...normUnc.chartData.normalizedChart.lunar, yearCertainty: 'UNCERTAIN' },
      },
    };
    const normUncView = render(<ElevenLayerReadingHub chartData={normUncChartData} userInfo={normUnc.birth} />);
    const normUncText = normUncView.container.querySelector('.hub-layer-panel').textContent;
    expect(normUncText).not.toContain('Can Canh');
    expect(normUncText).not.toContain('Thái Âm');
    normUncView.unmount();

    // leapZone === 'day_15' (1990-07-07) and late Tý hour === 23 fail closed on buildLayer1TuHoaAttribution
    const leap15 = realChartFixture({ day: 7, month: 7, year: 1990, hour: 8, gender: 1, name: '' });
    const leap15Model = buildLayer1TuHoaAttribution(mapChart(leap15.chartData), leap15.chartData.lunarInfo, 'nam_phai', leap15.chartData.calendar, leap15.birth);
    expect(leap15Model.available).toBe(false);
    expect(leap15Model.uncertainCalendar).toBe(true);
    expect(leap15Model.stemName).toBeNull();
    expect(leap15Model.disputedSlots).toEqual([]);

    const lateTy = realChartFixture({ day: 15, month: 6, year: 1990, hour: 23, gender: 1, name: '' });
    const lateTyModel = buildLayer1TuHoaAttribution(mapChart(lateTy.chartData), lateTy.chartData.lunarInfo, 'nam_phai', lateTy.chartData.calendar, lateTy.birth);
    expect(lateTyModel.available).toBe(false);
    expect(lateTyModel.uncertainCalendar).toBe(true);
    expect(lateTyModel.stemName).toBeNull();
    expect(lateTyModel.disputedSlots).toEqual([]);
  });

  it('reports Khâm Thiên 21/40 attested vs 19/40 unresolved cleanly on Layer 8 under Bắc Phái without internal tokens', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const model = buildTuHoaAndFlyingSummary(mapChart(chartData), chartData.lunarInfo, chartData.calendar, birth);
    expect(model.khamThienAttestedSlots).toBe(21);
    expect(model.khamThienUnresolvedSlots).toBe(19);
    expect(model.khamThienTotalSlots).toBe(40);

    const { container } = render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} />);
    const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
    const schoolTablist = screen.getByRole('tablist', { name: 'Trường phái đang xem:' });
    await user.click(layerTabs[7]);
    await user.click(within(schoolTablist).getByRole('tab', { name: /Bắc Phái/ }));
    const layer8Text = container.querySelector('.hub-layer-panel').textContent;
    expect(layer8Text).toContain('21/40 ô có ghi nhận tư liệu Khâm Thiên; 19/40 ô giữ trạng thái chưa phân giải');
    expect(layer8Text).not.toContain('tư liệu Khâm Thiên xác thực');
    expect(layer8Text).not.toContain('34/40');
    expect(layer8Text).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(layer8Text).not.toMatch(PRIVATE_PUBLIC_TEXT);
    expect(layer8Text).not.toMatch(INTERNAL_LEAK_RX);
  });

  it('joins Layer 7 formations strictly by canonical formationId and rejects same-name spoof without matching ID', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const menh = chart.palaces[chart.menhId];
    const menhMajor = menh.stars.find((s) => s.category === 'chinh_tinh' || s.list === 'major');
    const starId = menhMajor?.starId || 'tu_vi';

    expect(canonicalFormationIdOf('cu-nhat-dong-cung')).toBe('cu-nhat-dong-cung');
    expect(canonicalFormationIdOf('Cu_Nhat')).toBeNull();
    expect(canonicalFormationIdOf('a'.repeat(65))).toBeNull();
    expect(canonicalFormationIdOf('__proto__')).toBeNull();
    expect(canonicalFormationIdOf('prototype')).toBeNull();
    expect(canonicalFormationIdOf('constructor')).toBeNull();
    expect(canonicalFormationIdOf('tostring')).toBeNull();
    expect(canonicalFormationIdOf('valueof')).toBeNull();
    expect(canonicalFormationIdOf('hasownproperty')).toBeNull();
    expect(canonicalCatalogFormationIdOf({ catalogId: 'cu_nhat_dong_cung', name: 'Ignored' })).toBe('cu-nhat-dong-cung');
    expect(canonicalCatalogFormationIdOf({ catalogId: 'a'.repeat(65) })).toBeNull();
    expect(canonicalCatalogFormationIdOf({ catalogId: 'constructor' })).toBeNull();
    expect(canonicalCatalogFormationIdOf({ catalogId: 'toString' })).toBeNull();
    expect(canonicalCatalogFormationIdOf(Object.create({ catalogId: 'inherited_id' }))).toBeNull();
    expect(canonicalCatalogFormationIdOf({ name: 'Cự Nhật Đồng Cung' })).toBeNull();
    expect(formationPeerDedupeKey('menh', { formationId: 'cu-nhat-dong-cung', formationName: 'Cự Nhật' })).toBe(JSON.stringify(['menh', 'id', 'cu-nhat-dong-cung']));
    expect(formationPeerDedupeKey('menh', { formationName: '  Cự Nhật Cách  ' })).toBe(JSON.stringify(['menh', 'legacyExact', '  Cự Nhật Cách  ']));
    expect(formationPeerDedupeKey('menh', {}, 'tu_vi:0')).toBe(JSON.stringify(['menh', 'item', 'tu_vi:0']));

    const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
    const chartReadings = normalizeChartReadings({
      schema: 'b3.v3-public-chart-readings/2',
      availability: 'released',
      formations: { ...hold },
      synthesis: { ...hold },
      palaces: Object.keys(PALACE_LABELS).map((palaceId) => ({
        palaceId,
        readings: palaceId === 'menh'
          ? [{
            schema: 'b3.v3-public-interpretations/2',
            availability: 'released',
            selection: { starId, palaceId: 'menh' },
            interpretations: [{
              ...item(),
              starId,
              palace: 'menh',
              cohostStarIds: [],
              regime: 'formation_peer',
              formationId: 'cu-nhat-dong-cung',
              formationName: 'Cự Nhật Đồng Cung',
              peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
              paragraphs: ['SYN_CU_NHAT_PEER'],
            }],
            undetermined: false,
          }]
          : [],
      })),
    });

    const formations = [
      { id: 'f_real', catalogId: 'cu_nhat_dong_cung', name: 'Cự Nhật Đồng Cung', type: 'cat_cach', palaceIds: [chart.menhId], anchorPalaceId: chart.menhId },
      { id: 'f_spoof', catalogId: 'spoof_other', name: 'Cự Nhật Đồng Cung', type: 'cat_cach', palaceIds: [chart.menhId], anchorPalaceId: chart.menhId },
    ];
    const model = buildFormationLayerModel(chartReadings, formations, chartData.calendar, chartData.lunarInfo);
    expect(model.structuralMatches.find((m) => m.id === 'f_real').interpretationReleased).toBe(true);
    expect(model.structuralMatches.find((m) => m.id === 'f_spoof').interpretationReleased).toBe(false);

    const onNavigateAnchor = vi.fn();
    const { container } = render(
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={birth}
        chartReadings={chartReadings}
        formations={formations}
        onNavigateAnchor={onNavigateAnchor}
      />,
    );
    const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
    await user.click(layerTabs[6]);
    const layer7Text = container.querySelector('.hub-layer-panel').textContent;
    expect(within(container.querySelector('.hub-layer-panel')).getAllByText('Đã có lời luận song song phía trên')).toHaveLength(1);
    expect(layer7Text).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(layer7Text).not.toMatch(PRIVATE_PUBLIC_TEXT);
    expect(layer7Text).not.toMatch(INTERNAL_LEAK_RX);
    await user.click(within(container.querySelector('.hub-formation-peer-block')).getByRole('button', { name: /Mở cung/ }));
    expect(onNavigateAnchor).toHaveBeenCalledWith(chart.menhId, 'f_real');
  });
});

describe('W6 P6E-T003 — Enrich Layers 2–5 (Mệnh–Thân–Cục, Nhị hợp, Tuần/Triệt)', () => {
  const LAYER_INTERNAL_TOKEN_RX = /\b(?:D5-S2|INV3|INV11|nhiHop|chuMenhBy|menhChi|yearChi|cucKhacMenh)\b|\(E-4b\)|[\u4e00-\u9fff]/u;

  it('maintains 12/12 nhiHop parity with backend palaceRelation.js and distinguishes it from Bắc Phái 1–6', () => {
    expect(Object.keys(NHI_HOP_BY_BRANCH_1_12)).toHaveLength(12);
    for (let b = 1; b <= 12; b += 1) {
      expect(nhiHopBranchId(b)).toBe(nhiHop(b));
      expect(nhiHopBranchId(b)).toBe(branchIndexRelations(b).nhiHop);
    }
    for (const invalid of [0, 13, -1, 1.5, null, undefined, NaN, 'abc']) {
      expect(nhiHopBranchId(invalid)).toBeNull();
    }

    const { chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const snapshot = structuredClone(chart);
    const menhGeo = getPalaceGeometry(chart, chart.menhId);
    expect(menhGeo.nhiHop.position).toBe(12); // Dần (3) <-> Hợi (12)
    expect(menhGeo.nhiHop.functionId).not.toBe('tat_ach'); // Bắc Phái 1-6 partner of Mệnh is Tật ách
    expect(menhGeo.nhiHopNoteVi).toContain('Nhất Lục cộng tông');
    expect(menhGeo.self.tuanTriet).toBeDefined();
    expect(menhGeo.nhiHop.tuanTriet).toBeDefined();
    expect(menhGeo.xungChieu.tuanTriet).toBeDefined();
    expect(menhGeo.tamHop.every((p) => Boolean(p.tuanTriet))).toBe(true);
    expect(menhGeo.giap.every((p) => Boolean(p.tuanTriet))).toBe(true);

    // Prefers valid server analysis.relations[pos].nhiHop; falls back on invalid
    const customAnalysis = { relations: { [chart.menhId]: { tamHop: [7, 11], xungChieu: 9, giap: [2, 4], nhiHop: 6 } } };
    expect(getPalaceGeometry(chart, chart.menhId, customAnalysis).nhiHop.position).toBe(6);
    const badAnalysis = { relations: { [chart.menhId]: { tamHop: [7, 11], xungChieu: 9, giap: [2, 4], nhiHop: 99 } } };
    expect(getPalaceGeometry(chart, chart.menhId, badAnalysis).nhiHop.position).toBe(12);
    expect(chart).toEqual(snapshot);
  });

  it('renders Layer 2 structural foundations, Mệnh Chủ school variant disclosure, and fails closed across uncertain boundaries', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const model = buildMenhThanCucModel(chartData, chart, birth);

    expect(model.held).toBe(false);
    expect(model.banMenh).toBe('Lộ Bàng Thổ');
    expect(model.cucLabel).toBe('Thổ ngũ cục');
    expect(model.menhCucRelation).toBe('Mệnh Cục bình hòa');
    expect(model.amDuongLabel).toBe('Dương Nam');
    expect(model.thuanLyLabel).toBe('Âm Dương thuận lý');
    expect(model.chuMenh).toBe('Phá Quân');
    expect(model.chuThan).toBe('Linh Tinh');
    expect(model.chuMenhByYearChi).toBe('Phá Quân');
    expect(model.chuMenhByMenhChi).toBe('Lộc Tồn');
    expect(model.chuMenhHasSchoolVariant).toBe(true);
    expect(model.chuMenhVariantNoteVi).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(model.chuMenhVariantNoteVi).not.toMatch(PRIVATE_PUBLIC_TEXT);
    expect(model.chuMenhVariantNoteVi).not.toMatch(LAYER_INTERNAL_TOKEN_RX);
    expect(model.scoring).toBe('NONE');
    expect(model.netting).toBe(false);
    expect(model.numericScore).toBeNull();
    expect(model.winner).toBeNull();
    expect(CHU_MENH_BY_BRANCH_1_12[7]).toBe('Phá Quân');
    expect(CHU_MENH_BY_BRANCH_1_12[3]).toBe('Lộc Tồn');

    const { container, unmount } = render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} />);
    const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
    await user.click(layerTabs[1]);
    const layer2 = container.querySelector('.hub-layer-panel');
    const text = layer2.textContent;
    for (const expected of [
      'Lộ Bàng Thổ',
      'Thổ ngũ cục',
      'Mệnh Cục bình hòa',
      'Dương Nam',
      'Âm Dương thuận lý',
      'Phá Quân',
      'Lộc Tồn',
      'Linh Tinh',
      'thuộc tính cấp lá số',
      'không phải sao tọa thủ',
    ]) {
      expect(text.toLowerCase()).toContain(expected.toLowerCase());
    }
    expect(text).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(text).not.toMatch(PRIVATE_PUBLIC_TEXT);
    expect(text).not.toMatch(LAYER_INTERNAL_TOKEN_RX);
    unmount();

    // yearChi === menhChi (1990-06-15 hour 0: lunarMonth 5, hourBranch 1 => Mệnh at 7 = Ngọ, yearChi = 7 = Ngọ)
    const sameFixture = realChartFixture({ day: 15, month: 6, year: 1990, hour: 0, gender: 1, name: '' });
    const sameChart = mapChart(sameFixture.chartData);
    expect(sameChart.menhId).toBe(sameFixture.chartData.lunarInfo.chiIndex);
    const sameModel = buildMenhThanCucModel(sameFixture.chartData, sameChart, sameFixture.birth);
    expect(sameModel.held).toBe(false);
    expect(sameModel.chuMenhHasSchoolVariant).toBe(false);
    expect(sameModel.chuMenhVariantNoteVi).toBeNull();

    // Held boundary scenarios: month boundary, lunar-year boundary, leap day 15, late-Tý hour 23
    const rawMonth = realChartFixture({ day: 7, month: 7, year: 1967, hour: 8, gender: 1, name: '' });
    const rawYear = realChartFixture({ day: 1, month: 2, year: 2117, hour: 8, gender: 1, name: '' });
    const leap15 = realChartFixture({ day: 7, month: 7, year: 1990, hour: 8, gender: 1, name: '' });
    const lateTy = realChartFixture({ day: 15, month: 6, year: 1990, hour: 23, gender: 1, name: '' });

    const heldCases = [
      {
        label: 'month boundary',
        birth: rawMonth.birth,
        chartData: {
          ...rawMonth.chartData,
          calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
        },
        expectNotice: /ranh giới chuyển tháng âm lịch/,
      },
      {
        label: 'lunar-year boundary',
        birth: rawYear.birth,
        chartData: {
          ...rawYear.chartData,
          lunarInfo: { ...rawYear.chartData.lunarInfo, yearCertainty: 'UNCERTAIN' },
          calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' },
        },
        expectNotice: /ranh giới năm âm lịch/,
      },
      {
        label: 'leap day 15',
        birth: leap15.birth,
        chartData: leap15.chartData,
        expectNotice: /ngày 15 tháng nhuận/,
      },
      {
        label: 'late-Tý hour 23',
        birth: lateTy.birth,
        chartData: lateTy.chartData,
        expectNotice: /Tý muộn \(23:00–23:59\)/,
      },
    ];

    for (const tc of heldCases) {
      const tcChart = mapChart(tc.chartData);
      const tcModel = buildMenhThanCucModel(tc.chartData, tcChart, tc.birth);
      expect(tcModel.held, tc.label).toBe(true);
      expect(tcModel.uncertainCalendar, tc.label).toBe(true);
      expect(tcModel.holdNoticeVi, tc.label).toMatch(tc.expectNotice);
      expect(tcModel.banMenh, tc.label).toBeNull();
      expect(tcModel.cucLabel, tc.label).toBeNull();
      expect(tcModel.menhCucRelation, tc.label).toBeNull();
      expect(tcModel.chuMenh, tc.label).toBeNull();
      expect(tcModel.chuThan, tc.label).toBeNull();
      expect(tcModel.canChiYear, tc.label).toBeNull();

      const view = render(<ElevenLayerReadingHub chartData={tc.chartData} userInfo={tc.birth} />);
      const tabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
      await user.click(tabs[1]);
      const panel = view.container.querySelector('.hub-layer-panel');
      expect(within(panel.querySelector('.hub-layer-panel-header')).getByText(EPISTEMIC_BADGES.unresolved.label)).toBeVisible();
      expect(panel.querySelector('.hub-uncertainty-guard')).toHaveTextContent(tc.expectNotice);
      const withheldValues = [
        tc.chartData.normalizedChart?.banMenh,
        tc.chartData.normalizedChart?.cuc?.name,
        tc.chartData.normalizedChart?.cucKhacMenh,
        tc.chartData.normalizedChart?.amDuong,
        tc.chartData.normalizedChart?.thuanLy,
        tc.chartData.normalizedChart?.chuMenh,
        tc.chartData.normalizedChart?.chuThan,
        tc.chartData.lunarInfo?.canName && tc.chartData.lunarInfo?.chiName
          ? `${tc.chartData.lunarInfo.canName} ${tc.chartData.lunarInfo.chiName}`
          : null,
      ].filter(Boolean);
      for (const secret of withheldValues) {
        expect(panel.textContent, `${tc.label} must withhold ${secret}`).not.toContain(secret);
      }
      expect(panel.textContent, tc.label).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(panel.textContent, tc.label).not.toMatch(PRIVATE_PUBLIC_TEXT);
      expect(panel.textContent, tc.label).not.toMatch(LAYER_INTERNAL_TOKEN_RX);

      // Held state also withholds Tuần/Triệt marker pills & structural_analysis badge across Layers 3–5
      for (const layerIdx of [2, 3, 4]) {
        await user.click(tabs[layerIdx]);
        const layerPanel = view.container.querySelector('.hub-layer-panel');
        expect(layerPanel.textContent, `${tc.label} layer ${layerIdx + 1}`).toContain('Tạm giữ dấu Tuần / Triệt');
        expect(layerPanel.textContent, `${tc.label} layer ${layerIdx + 1}`).not.toContain('An Tuần');
        expect(layerPanel.textContent, `${tc.label} layer ${layerIdx + 1}`).not.toContain('An Triệt');
        expect(layerPanel.textContent, `${tc.label} layer ${layerIdx + 1}`).not.toContain('[Tuần]');
        expect(layerPanel.textContent, `${tc.label} layer ${layerIdx + 1}`).not.toContain('[Triệt]');
      }
      view.unmount();
    }

    // Partial DTO with day_15 only on normalizedChart.lunar (no top-level lunarInfo) still fails closed
    const partialDay15 = {
      ...leap15.chartData,
      lunarInfo: undefined,
      normalizedChart: {
        ...leap15.chartData.normalizedChart,
        lunar: { ...leap15.chartData.normalizedChart.lunar, isLeapMonth: true, lunarDay: 15 },
      },
    };
    const partialDay15Model = buildMenhThanCucModel(partialDay15, mapChart(partialDay15), leap15.birth);
    expect(partialDay15Model.held).toBe(true);
    expect(partialDay15Model.holdNoticeVi).toMatch(/ngày 15 tháng nhuận/);
  });

  it('surfaces Tuần/Triệt structural markers and Nhị hợp across Layers 3, 4, and 5 without polarity inversion or VCD unlocking', async () => {
    const user = userEvent.setup();
    expect(describePalaceTuanTriet({ isTuan: true, isTriet: false })).toMatchObject({
      isTuan: true,
      isTriet: false,
      hasMarker: true,
      markers: ['Tuần'],
      summaryLabelVi: 'An Tuần',
      universalPolarityInversion: false,
      unlocksVcdBorrowing: false,
      badgeId: 'structural_analysis',
    });
    expect(describePalaceTuanTriet({ isTuan: false, isTriet: true })).toMatchObject({
      isTuan: false,
      isTriet: true,
      hasMarker: true,
      markers: ['Triệt'],
      summaryLabelVi: 'An Triệt',
      universalPolarityInversion: false,
      unlocksVcdBorrowing: false,
    });
    expect(describePalaceTuanTriet({ isTuan: false, isTriet: false, stars: [] })).toMatchObject({
      hasMarker: false,
      markers: [],
      summaryLabelVi: 'Không an Tuần / Triệt',
    });
    expect(describePalaceTuanTriet({ isTuan: true, isTriet: true })).toMatchObject({
      hasMarker: true,
      markers: ['Tuần', 'Triệt'],
      summaryLabelVi: 'An đồng thời Tuần và Triệt',
      universalPolarityInversion: false,
      unlocksVcdBorrowing: false,
    });
    expect(describePalaceTuanTriet({ stars: [{ name: 'Tuần' }, { name: 'Triệt' }] }).markers).toEqual(['Tuần', 'Triệt']);
    // Contradictory starId overrides display name fallback
    expect(describePalaceTuanTriet({ stars: [{ starId: 'ta_phu', name: 'Tuần' }] })).toMatchObject({
      isTuan: false,
      isTriet: false,
      hasMarker: false,
      markers: [],
    });
    expect(describePalaceTuanTriet({ stars: [{ starId: 'kinh_duong', name: 'Triệt' }] })).toMatchObject({
      isTuan: false,
      isTriet: false,
      hasMarker: false,
      markers: [],
    });
    expect(describePalaceTuanTriet({ stars: [{ starId: null, name: 'Tuần' }] }).isTuan).toBe(true);

    // Synthetic dual Tuần+Triệt at Mệnh + non-mutating interaction summary
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const baseChart = mapChart(chartData);
    const menhId = baseChart.menhId;
    const dualChartData = structuredClone(chartData);
    dualChartData.tuviInfo.boxes[menhId].isTuan = true;
    dualChartData.tuviInfo.boxes[menhId].isTriet = true;
    const dualChart = mapChart(dualChartData);
    const snapshot = structuredClone(dualChart);
    const interaction = buildPalaceInteractionSummary(dualChart, menhId);
    expect(interaction.tuanTriet.summaryLabelVi).toBe('An đồng thời Tuần và Triệt');
    expect(interaction.tamPhuongTuChinh.nhiHop.position).toBe(12);
    expect(interaction.epistemicBadges.tuanTriet).toBe('structural_analysis');
    expect(interaction.epistemicBadges.nhiHop).toBe('structural_analysis');
    expect(dualChart).toEqual(snapshot);

    const { container } = render(<ElevenLayerReadingHub chartData={dualChartData} userInfo={birth} />);
    const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');

    // Layer 3 (with mounted Tuần/Triệt marker bar + role="group" + axe)
    await user.click(layerTabs[2]);
    const layer3 = container.querySelector('.hub-layer-panel');
    expect(layer3.querySelector('[role="group"][aria-label^="Dấu hiệu cấu trúc tại cung"]')).toBeInTheDocument();
    expect(layer3.textContent).toContain('An đồng thời Tuần và Triệt');
    expect(layer3.textContent).toContain('không tự động đảo ngược cát hung phổ quát');
    expect(layer3.textContent).toContain('giữ khóa chưa mở');
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);

    // Layer 4 (with mounted Tuần/Triệt marker bar + role="group" + axe)
    await user.click(layerTabs[3]);
    const layer4 = container.querySelector('.hub-layer-panel');
    expect(layer4.querySelector('[role="group"][aria-label^="Dấu hiệu cấu trúc tại cung"]')).toBeInTheDocument();
    expect(layer4.textContent).toContain('An Tuần');
    expect(layer4.textContent).toContain('An Triệt');
    expect(layer4.textContent).toContain('không tự động đảo ngược cát hung phổ quát');
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);

    // Layer 5 (+ axe)
    await user.click(layerTabs[4]);
    const layer5 = container.querySelector('.hub-layer-panel');
    expect(layer5.textContent).toContain('Nhị hợp (Lục hợp địa chi)');
    expect(layer5.textContent).toContain('Nhất Lục cộng tông');
    expect(layer5.textContent).toContain('Tuần / Triệt tại bản cung & khung chiếu');
    expect(layer5.textContent).toContain('An đồng thời Tuần và Triệt');
    expect(layer5.textContent).toContain('không tự động đảo ngược cát hung phổ quát');
    expect(layer5.textContent).toContain('giữ khóa chưa mở');
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);
  });

  it('passes public text hygiene and axe-core checks with zero violations across Layers 2, 3, 4, and 5', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chartReadings = makeReleasedResource(chartData);
    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
    );
    const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
    for (const idx of [1, 2, 3, 4]) {
      await user.click(layerTabs[idx]);
      const panelText = container.querySelector('.hub-layer-panel').textContent;
      expect(panelText).not.toMatch(RAW_INTERNAL_ID_RX);
      expect(panelText).not.toMatch(PRIVATE_PUBLIC_TEXT);
      expect(panelText).not.toMatch(LAYER_INTERNAL_TOKEN_RX);
      const result = await axe.run(container, AXE_OPTIONS);
      expect(result.violations, `Layer ${idx + 1} axe violations`).toEqual([]);
    }
  });

  it('scrolls the active layer tab into view on layer changes (not on mount) and survives missing scrollIntoView', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const originalScroll = HTMLElement.prototype.scrollIntoView;
    const scrollSpy = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, writable: true, value: scrollSpy });
    try {
      render(<ElevenLayerReadingHub chartData={chartData} userInfo={birth} />);
      expect(scrollSpy).not.toHaveBeenCalled();

      const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
      await user.click(layerTabs[2]);
      expect(scrollSpy).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });

      scrollSpy.mockClear();
      layerTabs[2].focus();
      await user.keyboard('{ArrowRight}');
      expect(scrollSpy).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });

      // Missing scrollIntoView (jsdom default) must never throw
      delete HTMLElement.prototype.scrollIntoView;
      await expect(user.click(layerTabs[4])).resolves.not.toThrow();
      expect(layerTabs[4]).toHaveAttribute('aria-selected', 'true');
    } finally {
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, writable: true, value: originalScroll });
    }
  });

  it('Wave 8 (A-21 / P7B-T003C): converts fixtures via convertB3 and keeps 11-layer / 3-school navigation parity after split', async () => {
    const user = userEvent.setup();
    // A-21 witness: 1961-05-14 is lunar 1/4/1961 under UTC+7 convertB3 (not legacy 30/3)
    const a21 = realChartFixture({ day: 14, month: 5, year: 1961, hour: 8, gender: 1, name: '' });
    expect(a21.chartData.lunarInfo.lunarDay).toBe(1);
    expect(a21.chartData.lunarInfo.lunarMonth).toBe(4);
    expect(a21.chartData.calendar.certainty).toBe('COMPUTED');

    // Boundary witness: 1967-07-07 natively returns BOUNDARY_UNCERTAIN from convertB3
    const boundary = realChartFixture({ day: 7, month: 7, year: 1967, hour: 8, gender: 1, name: '' });
    expect(boundary.chartData.calendar.certainty).toBe('BOUNDARY_UNCERTAIN');
    expect(isCalendarBoundaryUncertain(boundary.chartData)).toBe(true);

    // Split parity across all 3 school tabs and all 11 layer tabs with ARIA, focus, scroll dedupe, and OD-UX-01
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chartReadings = makeReleasedResource(chartData);
    const originalScroll = HTMLElement.prototype.scrollIntoView;
    const scrollSpy = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, writable: true, value: scrollSpy });
    try {
      const { container } = render(
        <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
      );
      const schoolTabs = within(screen.getByRole('tablist', { name: 'Trường phái đang xem:' })).getAllByRole('tab');
      const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
      expect(schoolTabs).toHaveLength(SCHOOL_VIEWS.length);
      expect(layerTabs).toHaveLength(READING_LAYERS.length);

      // Keyboard navigation on layer tablist moves focus and triggers scrollIntoView exactly once (not doubled)
      layerTabs[0].focus();
      await user.keyboard('{ArrowRight}');
      expect(layerTabs[1]).toHaveAttribute('aria-selected', 'true');
      expect(layerTabs[1]).toHaveFocus();
      expect(scrollSpy).toHaveBeenCalledTimes(1);
      expect(scrollSpy).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });

      // All 11 layers render their expected heading, linked aria-controls/aria-labelledby, and clean text
      for (let i = 0; i < layerTabs.length; i += 1) {
        await user.click(layerTabs[i]);
        const tab = layerTabs[i];
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        expect(panel).not.toBeNull();
        expect(panel).toHaveAttribute('aria-labelledby', tab.id);
        expect(within(panel).getByRole('heading', { level: 3 }).textContent).toContain(`Tầng ${i + 1}:`);
        if (i === 2) {
          const generalDetails = panel.querySelector('details.hub-general-knowledge');
          expect(generalDetails).not.toBeNull();
          expect(generalDetails).not.toHaveAttribute('open');
        }
        expect(panel.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
        expect(panel.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
      }

      // School tabs switch aria-controls/aria-labelledby and project Lai Nhân Cung coordinates ONLY in Bắc Phái
      await user.click(layerTabs[8]);
      for (const sTab of schoolTabs) {
        await user.click(sTab);
        const sPanelId = sTab.getAttribute('aria-controls');
        const sPanel = sPanelId ? document.getElementById(sPanelId) : null;
        expect(sPanel).not.toBeNull();
        expect(sPanel).toHaveAttribute('aria-labelledby', sTab.id);
        const text = container.querySelector('.hub-layer-panel').textContent;
        if (sTab.textContent.includes('Bắc Phái')) {
          expect(text).toContain('Cung Lai Nhân');
          expect(text).toContain('Nhất Lục cộng tông');
          expect(text).toContain('Khí số vị');
        } else {
          expect(text).not.toContain('Cung Lai Nhân');
          expect(text).not.toContain('Nhất Lục cộng tông');
          expect(text).not.toContain('Khí số vị');
        }
      }
    } finally {
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, writable: true, value: originalScroll });
    }
  });

  // Keep real axe-core checks under the unchanged per-test deadline. Replay
  // the original keyboard and ordered layer transitions from a fresh identical
  // chart for each contiguous sweep, so later layers are audited in the same
  // navigation state, not a reduced component or isolated DOM fragment.
  it.each([[1, 3], [4, 6], [7, 9], [10, 11]])(
    'Wave 8 (A-21 / P7B-T003C): axe parity for layers %i–%i after split',
    async (first, last) => {
      const user = userEvent.setup();
      const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
      const chartReadings = makeReleasedResource(chartData);
      const { container } = render(
        <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
      );
      const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');
      expect(layerTabs).toHaveLength(11);
      layerTabs[0].focus();
      await user.keyboard('{ArrowRight}');
      expect(layerTabs[1]).toHaveAttribute('aria-selected', 'true');
      expect(layerTabs[1]).toHaveFocus();
      for (let i = 0; i < last; i += 1) {
        await user.click(layerTabs[i]);
        if (i + 1 < first) continue;
        const tab = layerTabs[i];
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        expect(tab).toHaveAttribute('aria-selected', 'true');
        expect(panel).not.toBeNull();
        expect(panel).toHaveAttribute('aria-labelledby', tab.id);
        expect(within(panel).getByRole('heading', { level: 3 }).textContent).toContain(`Tầng ${i + 1}:`);
        const result = await axe.run(container, AXE_OPTIONS);
        expect(result.violations, `Layer ${i + 1} axe violations`).toEqual([]);
      }
    },
  );

  it('Phase 13H/13K: surfaces Layer 2 Mệnh/Thân jumps, Layer 5 clickable Nhất Lục 1–6 / Khí số vị 1–9 geometry & evidence pills, and 6 cross-palace journeys in Layer 11 with zero axe violations', async () => {
    const user = userEvent.setup();
    const { birth, chartData } = realChartFixture({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, name: '' });
    const chart = mapChart(chartData);
    const baseReadings = makeReleasedResource(chartData);
    const chartReadings = {
      ...baseReadings,
      palaces: baseReadings.palaces.map((p) => (
        p.palaceId === 'menh'
          ? {
            ...p,
            supportingSummary: {
              releasedCount: 1,
              explicitCount: 1,
              derivedCount: 0,
              favourableCount: 1,
              unfavourableCount: 0,
              mixedOrNeutralCount: 0,
              notEvaluableCount: 0,
              stars: [{ starId: 'loc_ton', releasedCount: 1, regimes: ['explicit_rule'] }],
              explicitStars: [{ starId: 'loc_ton', releasedCount: 1, polarities: ['favourable'] }],
            },
            readings: [
              ...p.readings,
              {
                selection: { starId: 'ta_phu', palaceId: 'menh' },
                availability: 'released',
                undetermined: false,
                interpretations: [{
                  starId: 'ta_phu',
                  palace: 'menh',
                  regime: 'formation_peer',
                  formationId: 'combo-36',
                  formationName: 'Tả Hữu Đồng Cung',
                  polarity: 'favourable',
                  paragraphs: ['Cách cục kiểm thử trên trục Mệnh.'],
                  conditionVi: 'Điều kiện cách cục kiểm thử.',
                  exclusionVi: 'Loại trừ kiểm thử.',
                  cautionVi: 'Lưu ý kiểm thử.',
                  attributionVi: 'Tử Vi Đẩu Số Tân Biên',
                  sourceDisclosureVi: 'Nguồn sách cổ kiểm thử.',
                  provenance: { noteVi: 'Nguồn sách cổ kiểm thử.' },
                  applicability: 'APPLIES',
                }],
              },
            ],
          }
          : p
      )),
    };

    const { container } = render(
      <ElevenLayerReadingHub chartData={chartData} userInfo={birth} chartReadings={chartReadings} />,
    );
    const layerTabs = within(screen.getByRole('tablist', { name: '11 tầng đọc lá số' })).getAllByRole('tab');

    // Layer 2: direct Mệnh & Thân Layer 3 jumps (preserving non-age-30 guard)
    await user.click(layerTabs[1]);
    const menhJumpBtn = screen.getByRole('button', { name: /Đọc cung Mệnh \(Tầng 3\)/ });
    expect(menhJumpBtn).toBeVisible();
    await user.click(menhJumpBtn);
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 3: Chính Tinh/ })).toBeVisible();

    // Layer 5: clickable Nhất Lục 1–6 & Khí số vị 1–9 rows + released-evidence status pills
    await user.click(layerTabs[4]);
    const layer5 = container.querySelector('.hub-layer-panel');
    expect(layer5.textContent).toContain('Nhất Lục 1–6 (Nhất Lục cộng tông)');
    expect(layer5.textContent).toContain('Khí số vị 1–9');
    expect(layer5.querySelectorAll('.hub-geo-jump-chip').length).toBeGreaterThanOrEqual(8);
    expect(layer5.querySelectorAll('.hub-evidence-pill').length).toBeGreaterThanOrEqual(8);
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);

    // Click a Layer 5 jump chip -> navigates to Layer 3
    const nhatLucBtn = within(layer5).getByRole('button', { name: /Nhất Lục 1–6 chiều đi/ });
    await user.click(nhatLucBtn);
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 3: Chính Tinh/ })).toBeVisible();

    // Layer 11: all 6 cross-palace journeys + Nhất Lục 1–6 / Khí số vị 1–9 links + Journey 2 formation pill + Layer 7 jump
    const summary = buildControlledSummaryModel(chart, chartReadings, 'nam_phai', [], chartData.calendar, chartData.lunarInfo, birth);
    expect(summary.journeys.crossPalaceList).toHaveLength(6);
    expect(summary.journeys.crossPalaceList.map((j) => j.id)).toEqual([
      'menh_than',
      'menh_tai_quan_thien_di',
      'phu_the_phuc_duc',
      'tai_bach_dien_trach',
      'quan_loc_thien_di',
      'tu_tuc_phuc_duc',
    ]);
    for (const j of summary.journeys.crossPalaceList) {
      expect(j.scoring).toBe('NONE');
      expect(j.netting).toBe(false);
      expect(j.winner).toBeNull();
      expect(j.palaces.filter((p) => p.functionId === 'tu_tuc').length).toBeLessThanOrEqual(1);
    }
    expect(summary.journeys.tuTucPhucDuc.palaces.filter((p) => p.functionId === 'tu_tuc')).toHaveLength(1);
    expect(summary.crossPalaceStructuralLinks.nhatLuc16Pairs.map((p) => `${p.fromFunctionId}:${p.toFunctionId}`)).toEqual([
      'tai_bach:dien_trach',
      'phuc_duc:tu_tuc',
      'menh:tat_ach',
    ]);
    expect(summary.crossPalaceStructuralLinks.khiSoVi19Pairs.map((p) => `${p.fromFunctionId}:${p.toFunctionId}`)).toEqual([
      'phu_the:phuc_duc',
      'menh:quan_loc',
    ]);

    await user.click(layerTabs[10]);
    const layer11 = container.querySelector('.hub-layer-panel');
    expect(layer11.textContent).toContain('Liên hệ hình học Nhất Lục 1–6 & Khí số vị 1–9');
    expect(layer11.textContent).toContain('Hành trình Mệnh – Thân');
    expect(layer11.textContent).toContain('Hành trình Mệnh – Tài Bạch – Quan Lộc – Thiên Di');
    expect(layer11.textContent).toContain('Hành trình Phu Thê – Phúc Đức');
    expect(layer11.textContent).toContain('Hành trình Tài Bạch – Điền Trạch');
    expect(layer11.textContent).toContain('Hành trình Quan Lộc – Thiên Di');
    expect(layer11.textContent).toContain('Hành trình Tử Tức – Phúc Đức');
    expect(layer11.textContent).toContain('Tả Hữu Đồng Cung');
    expect(layer11.textContent).not.toMatch(RAW_INTERNAL_ID_RX);
    expect(layer11.textContent).not.toMatch(PRIVATE_PUBLIC_TEXT);
    expect((await axe.run(container, AXE_OPTIONS)).violations).toEqual([]);

    // Jump from Journey 2 formation bar to Layer 7
    const toLayer7 = within(layer11).getByRole('button', { name: 'Mở Tầng 7: Cách cục' });
    await user.click(toLayer7);
    expect(screen.getByRole('heading', { level: 3, name: /Tầng 7: Cách Cục/ })).toBeVisible();
  });
});
