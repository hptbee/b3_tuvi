import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { solarToLunar } from '../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { UNVERIFIED_SOURCE_NOTE } from '../../tuvi/publicProvenance';
import BirthHourPage from './BirthHourPage';
import { buildLaSoHref } from './laSoHref';

const tuViChartPropsLog = [];
vi.mock('../../components/TuViChart', async (importOriginal) => {
  const actual = await importOriginal();
  const RealTuViChart = actual.default;
  return {
    ...actual,
    default: function SpyTuViChart(props) {
      tuViChartPropsLog.push(props);
      return <RealTuViChart {...props} />;
    },
  };
});

afterEach(() => {
  tuViChartPropsLog.length = 0;
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function buildApiChart(req, { calendar = { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null }, lunarPatch = {} } = {}) {
  const lunarInfo = { ...solarToLunar(req.day, req.month, req.year), ...lunarPatch };
  const tuviInfo = calculateTuVi(
    lunarInfo.canIndex,
    lunarInfo.chiIndex,
    lunarInfo.lunarDay,
    lunarInfo.lunarMonth,
    hourBranchIndex(req.hour),
    req.gender,
    lunarInfo.isLeapMonth,
  );
  const normalizedChart = normalizeChart({ tuviInfo, lunarInfo, input: { ...req, name: '' } });
  return { calendar, lunarInfo, tuviInfo, normalizedChart };
}

function mockReleasedV3Payload(starId = 'tu_vi', palaceId = 'menh') {
  const hold = { availability: 'withheld', interpretation: null, method: 'NONE' };
  const palaces = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'].map((pid) => ({
    palaceId: pid,
    readings: pid === palaceId ? [{
      schema: 'b3.v3-public-interpretations/2',
      availability: 'released',
      selection: { starId, palaceId: pid },
      undetermined: false,
      interpretations: [{
        starId,
        palace: pid,
        cohostStarIds: [],
        polarity: 'favourable',
        paragraphs: ['Đoạn luận giải mẫu.'],
        conditionVi: 'Điều kiện mẫu.',
        exclusionVi: 'Loại trừ mẫu.',
        cautionVi: 'Lưu ý mẫu.',
        sourceExplanationVi: 'Giải thích mẫu.',
        relationNoticeVi: 'Phạm vi mẫu.',
        attributionVi: 'Tài liệu mẫu',
        sourceDisclosureVi: 'Công bố mẫu.',
        applicability: 'APPLIES',
        provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE },
      }],
    }] : [],
  }));
  return { schema: 'b3.v3-public-chart-readings/2', availability: 'released', palaces, formations: { ...hold }, synthesis: { ...hold } };
}

describe('BirthHourPage secondary UX journeys (SEC-07, late-Tý, capped V3 preview)', () => {
  it('buildLaSoHref allowlists strictly {day, month, year, hour, gender} and preserves late-Tý hour=23', () => {
    const birth = { day: 15, month: 6, year: 1990, gender: 1, name: 'Nguyễn Văn A', notes: 'Bí mật riêng tư' };
    const lateTyHref = buildLaSoHref(birth, { id: 'ty', calculationHour: 0, selectedClockHours: [23] });
    expect(lateTyHref).toBe('/la-so?day=15&month=6&year=1990&hour=23&gender=1');
    const lateSpanHref = buildLaSoHref(birth, { id: 'ty', calculationHour: 0, selectedClockHours: [23, 0] });
    expect(lateSpanHref).toBe('/la-so?day=15&month=6&year=1990&hour=23&gender=1');
    const earlyTyHref = buildLaSoHref(birth, { id: 'ty', calculationHour: 0, selectedClockHours: [0, 1] });
    expect(earlyTyHref).toBe('/la-so?day=15&month=6&year=1990&hour=0&gender=1');
    const allModeTyHref = buildLaSoHref(birth, { id: 'ty', calculationHour: 0 });
    expect(allModeTyHref).toBe('/la-so?day=15&month=6&year=1990&hour=0&gender=1');
    expect(lateTyHref).not.toContain('name');
    expect(lateTyHref).not.toContain('notes');
    expect(buildLaSoHref({ day: 31, month: 2, year: 1990, gender: 1 }, { id: 'ty', calculationHour: 0 })).toBeNull();
  });

  it('strips name and free-text notes PII from /la-so CTAs and preserves hour=23 on late-Tý range', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const fetchCalls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      fetchCalls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null });
      if (String(url).endsWith('/api/charts/generate')) {
        return new Response(JSON.stringify(buildApiChart(JSON.parse(init.body))), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify(mockReleasedV3Payload()), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));

    render(
      <MemoryRouter initialEntries={['/so-sanh-gio-sinh']}>
        <BirthHourPage prefill={{ day: 15, month: 6, year: 1990, gender: 1, name: 'Nguyễn Văn A' }} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('radio', { name: 'Nhớ khoảng giờ' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Từ giờ' }), '23');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Đến hết giờ' }), '23');
    await user.click(screen.getByRole('button', { name: /Lập lá số theo giờ sinh/ }));

    const tyCard = await screen.findByRole('article', { name: 'Giờ Tý' });
    await user.click(within(tyCard).getByText('Ghi chú và lựa chọn'));
    await user.type(within(tyCard).getByRole('textbox', { name: 'Ghi chú riêng cho Giờ Tý' }), 'Ghi chú tuyệt mật');
    const cta = within(tyCard).getByRole('link', { name: 'Đọc luận giải đầy đủ Giờ Tý' });
    expect(cta).toHaveAttribute('href', '/la-so?day=15&month=6&year=1990&hour=23&gender=1');
    expect(cta.getAttribute('href')).not.toMatch(/name|notes|Nguyễn|tuyệt mật/);
    expect(JSON.stringify(fetchCalls)).not.toMatch(/Nguyễn Văn A|Ghi chú tuyệt mật/);
  });

  it('caps V3 preview fetches at <= 4 selected candidates, reuses session cache, and never fires on initial 12-card generation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const v3Calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const target = String(url);
      if (target.endsWith('/api/charts/generate')) {
        return new Response(JSON.stringify(buildApiChart(JSON.parse(init.body))), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (target.endsWith('/api/released-interpretations/v3/chart')) {
        const body = JSON.parse(init.body);
        v3Calls.push(body.input);
        return new Response(JSON.stringify(mockReleasedV3Payload()), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response('{}', { status: 404 });
    }));

    render(
      <MemoryRouter initialEntries={['/so-sanh-gio-sinh']}>
        <BirthHourPage prefill={{ day: 15, month: 6, year: 1990, gender: 1 }} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: /Lập lá số theo giờ sinh/ }));
    for (const label of ['Giờ Tý', 'Giờ Sửu', 'Giờ Dần', 'Giờ Mão', 'Giờ Thìn']) {
      await screen.findByRole('article', { name: label });
    }
    expect(v3Calls).toHaveLength(0);

    for (const label of ['Giờ Tý', 'Giờ Sửu', 'Giờ Dần', 'Giờ Mão']) {
      const card = screen.getByRole('article', { name: label });
      await user.click(within(card).getByRole('checkbox', { name: `Đối chiếu ${label}` }));
    }
    expect(within(screen.getByRole('article', { name: 'Giờ Thìn' })).getByRole('checkbox', { name: 'Đối chiếu Giờ Thìn' })).toBeDisabled();
    await vi.waitFor(() => expect(v3Calls).toHaveLength(4));
    for (const input of v3Calls) {
      expect(Object.keys(input).sort()).toEqual(['day', 'gender', 'hour', 'month', 'year']);
    }
    expect(await within(screen.getByRole('article', { name: 'Giờ Tý' })).findByText('Luận giải đã phát hành: 1 mục tại 1 cung (Mệnh).')).toBeVisible();

    // Toggling off and back on reuses cache without issuing a 5th request
    const tyCheckbox = within(screen.getByRole('article', { name: 'Giờ Tý' })).getByRole('checkbox', { name: 'Đối chiếu Giờ Tý' });
    await user.click(tyCheckbox);
    await user.click(tyCheckbox);
    expect(v3Calls).toHaveLength(4);
  });

  it('shows neutral not_evaluable and fires 0 V3 preview POSTs when calendar is BOUNDARY_UNCERTAIN or yearCertainty is UNCERTAIN', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const v3Calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const target = String(url);
      if (target.endsWith('/api/charts/generate')) {
        const req = JSON.parse(init.body);
        const uncertain = req.hour === 0
          ? { calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' } }
          : { lunarPatch: { yearCertainty: 'UNCERTAIN' } };
        return new Response(JSON.stringify(buildApiChart(req, uncertain)), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (target.endsWith('/api/released-interpretations/v3/chart')) {
        v3Calls.push(target);
      }
      return new Response('{}', { status: 404 });
    }));

    render(
      <MemoryRouter initialEntries={['/so-sanh-gio-sinh']}>
        <BirthHourPage prefill={{ day: 7, month: 7, year: 1967, gender: 1 }} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('radio', { name: 'Có vài giờ nghi ngờ' }));
    await user.click(screen.getByRole('checkbox', { name: /Tý 23:00–00:59/ }));
    await user.click(screen.getByRole('checkbox', { name: /Sửu 01:00–02:59/ }));
    await user.click(screen.getByRole('button', { name: /Lập lá số theo giờ sinh/ }));

    const tyCard = await screen.findByRole('article', { name: 'Giờ Tý' });
    const suuCard = await screen.findByRole('article', { name: 'Giờ Sửu' });
    await user.click(within(tyCard).getByRole('checkbox', { name: 'Đối chiếu Giờ Tý' }));
    await user.click(within(suuCard).getByRole('checkbox', { name: 'Đối chiếu Giờ Sửu' }));

    expect(within(tyCard).getByText(/Chưa đủ dữ liệu chắc chắn để đánh giá/)).toBeVisible();
    expect(within(suuCard).getByText(/Chưa đủ dữ liệu chắc chắn để đánh giá/)).toBeVisible();
    expect(v3Calls).toHaveLength(0);
  });

  it('does not abort/refetch already in-flight V3 previews when selecting more candidates, and retries transient failures', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const v3Calls = [];
    const aborted = [];
    const resolvers = new Map();
    let tyAttempts = 0;

    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const target = String(url);
      if (target.endsWith('/api/charts/generate')) {
        return new Response(JSON.stringify(buildApiChart(JSON.parse(init.body))), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (target.endsWith('/api/released-interpretations/v3/chart')) {
        const body = JSON.parse(init.body);
        const h = body.input.hour;
        v3Calls.push(h);
        init?.signal?.addEventListener('abort', () => aborted.push(h));
        if (h === 0) {
          tyAttempts += 1;
          if (tyAttempts === 1) {
            return new Response('{}', { status: 503 });
          }
          return new Response(JSON.stringify(mockReleasedV3Payload()), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        return new Promise((resolve) => {
          resolvers.set(h, () => resolve(new Response(JSON.stringify(mockReleasedV3Payload()), { status: 200, headers: { 'Content-Type': 'application/json' } })));
        });
      }
      return new Response('{}', { status: 404 });
    }));

    render(
      <MemoryRouter initialEntries={['/so-sanh-gio-sinh']}>
        <BirthHourPage prefill={{ day: 15, month: 6, year: 1990, gender: 1 }} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: /Lập lá số theo giờ sinh/ }));
    for (const label of ['Giờ Tý', 'Giờ Sửu', 'Giờ Dần', 'Giờ Mão']) {
      await screen.findByRole('article', { name: label });
    }

    const tyCheckbox = within(screen.getByRole('article', { name: 'Giờ Tý' })).getByRole('checkbox', { name: 'Đối chiếu Giờ Tý' });
    const suuCheckbox = within(screen.getByRole('article', { name: 'Giờ Sửu' })).getByRole('checkbox', { name: 'Đối chiếu Giờ Sửu' });
    const danCheckbox = within(screen.getByRole('article', { name: 'Giờ Dần' })).getByRole('checkbox', { name: 'Đối chiếu Giờ Dần' });
    const maoCheckbox = within(screen.getByRole('article', { name: 'Giờ Mão' })).getByRole('checkbox', { name: 'Đối chiếu Giờ Mão' });

    await user.click(suuCheckbox);
    await user.click(danCheckbox);
    // Selecting Giờ Dần while Giờ Sửu is still in flight must NOT abort or re-POST Giờ Sửu.
    await vi.waitFor(() => expect(v3Calls).toEqual([1, 3]));
    expect(aborted).toEqual([]);
    resolvers.get(1)?.();
    resolvers.get(3)?.();
    expect(await within(screen.getByRole('article', { name: 'Giờ Sửu' })).findByText('Luận giải đã phát hành: 1 mục tại 1 cung (Mệnh).')).toBeVisible();

    // Transient 503 on Giờ Tý must NOT poison the session cache and must NOT storm-retry when selecting Giờ Mão.
    await user.click(tyCheckbox);
    expect(await within(screen.getByRole('article', { name: 'Giờ Tý' })).findByText('Chưa tải được tóm tắt luận giải đã phát hành.')).toBeVisible();
    await user.click(maoCheckbox);
    await vi.waitFor(() => expect(v3Calls).toContain(5));
    expect(tyAttempts).toBe(1);
    resolvers.get(5)?.();
    await user.click(tyCheckbox);
    await user.click(tyCheckbox);
    expect(await within(screen.getByRole('article', { name: 'Giờ Tý' })).findByText('Luận giải đã phát hành: 1 mục tại 1 cung (Mệnh).')).toBeVisible();
    expect(tyAttempts).toBe(2);
  });

  // Verifies PrintableComparison parity with CandidateCard via isCalendarBoundaryUncertain
  // (note: structure.mjs also maps lunarInfo.yearCertainty === 'UNCERTAIN' into calendarCertainty).
  it('verifies PrintableComparison parity with CandidateCard via isCalendarBoundaryUncertain when lunarInfo.yearCertainty is UNCERTAIN', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const target = String(url);
      if (target.endsWith('/api/charts/generate')) {
        const req = JSON.parse(init.body);
        return new Response(
          JSON.stringify(buildApiChart(req, {
            calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null },
            lunarPatch: req.hour === 1 ? { yearCertainty: 'UNCERTAIN' } : {},
          })),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify(mockReleasedV3Payload()), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));

    const { container } = render(
      <MemoryRouter initialEntries={['/so-sanh-gio-sinh']}>
        <BirthHourPage prefill={{ day: 4, month: 2, year: 1990, gender: 1 }} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('radio', { name: 'Có vài giờ nghi ngờ' }));
    await user.click(screen.getByRole('checkbox', { name: /Tý 23:00–00:59/ }));
    await user.click(screen.getByRole('checkbox', { name: /Sửu 01:00–02:59/ }));
    await user.click(screen.getByRole('button', { name: /Lập lá số theo giờ sinh/ }));

    const tyCard = await screen.findByRole('article', { name: 'Giờ Tý' });
    const suuCard = await screen.findByRole('article', { name: 'Giờ Sửu' });
    await user.click(within(tyCard).getByRole('checkbox', { name: 'Đối chiếu Giờ Tý' }));
    await user.click(within(suuCard).getByRole('checkbox', { name: 'Đối chiếu Giờ Sửu' }));

    const printSection = container.querySelector('.bh-print');
    expect(printSection).not.toBeNull();
    const printArticles = within(printSection).getAllByRole('article');
    const suuPrintArticle = printArticles.find((el) => /Giờ Sửu/.test(el.textContent));
    expect(suuPrintArticle).toBeDefined();
    expect(within(suuPrintArticle).getByRole('note', { name: 'Quy ước lịch' })).toBeInTheDocument();
  });

  it('propagates hour=23 into inline TuViChart userInfo and CalendarNotice for leading late-Tý range [23]', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      if (String(url).endsWith('/api/charts/generate')) {
        return new Response(JSON.stringify(buildApiChart(JSON.parse(init.body))), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify(mockReleasedV3Payload()), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));

    const { container } = render(
      <MemoryRouter initialEntries={['/so-sanh-gio-sinh']}>
        <BirthHourPage prefill={{ day: 15, month: 6, year: 1990, gender: 1 }} />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('radio', { name: 'Nhớ khoảng giờ' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Từ giờ' }), '23');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Đến hết giờ' }), '23');
    await user.click(screen.getByRole('button', { name: /Lập lá số theo giờ sinh/ }));

    const tyCard = await screen.findByRole('article', { name: 'Giờ Tý' });
    await user.click(within(tyCard).getByRole('button', { name: 'Mở lá số Giờ Tý' }));

    const fullChart = await screen.findByRole('heading', { name: 'Lá số giờ Tý' });
    expect(fullChart).toBeVisible();
    const chartSection = container.querySelector('.bh-full-chart');
    expect(within(chartSection).getByRole('note', { name: 'Quy ước lịch' })).toHaveTextContent('Giờ 23:00–23:59 (Tý muộn)');
    expect(within(chartSection).getByRole('link', { name: 'Đọc luận giải đầy đủ giờ Tý' }))
      .toHaveAttribute('href', '/la-so?day=15&month=6&year=1990&hour=23&gender=1');
    await vi.waitFor(() => expect(tuViChartPropsLog.length).toBeGreaterThan(0));
    expect(tuViChartPropsLog.at(-1).userInfo).toMatchObject({ day: 15, month: 6, year: 1990, hour: 23, gender: 1 });
  });
});
