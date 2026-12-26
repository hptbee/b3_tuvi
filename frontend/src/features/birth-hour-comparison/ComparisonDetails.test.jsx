import { StrictMode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import ComparisonDetails from './ComparisonDetails';
import { PALACE_FUNCTIONS } from './structure.mjs';

afterEach(() => vi.unstubAllGlobals());

const tuVi = { starId: 'tu_vi', canonicalName: 'Tử Vi', category: 'chinh_tinh' };
const phu = { starId: 'dia_khong', canonicalName: 'Địa Không', category: 'phu_tinh' };

function candidate(id, label, offset, partial = false) {
  const palaces = PALACE_FUNCTIONS.map((palace, index) => ({
    functionId: palace.id, branchId: (index + offset) % 12 + 1,
    isTuan: index === 0, isTriet: index === 1,
    stars: index === 0 ? [tuVi, ...(partial ? [] : [phu])] : [],
  }));
  if (partial) delete palaces[2].stars;
  return { id, label, chart: { normalizedChart: {
    ok: true, palaces, menhPalaceId: palaces[0].branchId, thanPalaceId: palaces[1].branchId,
  } } };
}

const candidates = [candidate('dan', 'Giờ Dần', 0), candidate('mao', 'Giờ Mão', 1, true)];

it('supports keyboard tabs and filters palace rows by branch or function', async () => {
  const user = userEvent.setup();
  render(<StrictMode><ComparisonDetails candidates={candidates} /></StrictMode>);
  const start = screen.getByRole('tab', { name: 'Tổng quan' });
  start.focus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab', { name: 'Mệnh và Thân' })).toHaveFocus();
  expect(screen.getByRole('table', { name: 'Sao, Tuần và Triệt tại Mệnh và Thân' })).toBeVisible();
  await user.keyboard('{ArrowRight}');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Xếp theo' }), 'branch');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Chọn địa chi' }), '1');
  const table = screen.getByRole('table', { name: 'Đối chiếu 12 cung' });
  expect(within(table).getAllByRole('row')).toHaveLength(2);
  expect(within(table).getByRole('rowheader', { name: /^Tý/ })).toBeVisible();
});

it('searches Vietnamese star names without diacritics and distinguishes unknown from absence', async () => {
  const user = userEvent.setup();
  render(<ComparisonDetails candidates={candidates} />);
  await user.click(screen.getByRole('tab', { name: 'Vị trí sao' }));
  const search = screen.getByRole('searchbox', { name: 'Tìm tên sao' });
  await user.type(search, 'tu vi');
  const table = screen.getByRole('table', { name: 'Đối chiếu vị trí sao' });
  expect(within(table).getByRole('rowheader', { name: /^Tử Vi/ })).toBeVisible();
  expect(within(table).queryByRole('rowheader', { name: /^Địa Không/ })).not.toBeInTheDocument();
  await user.clear(search);
  await user.type(search, 'dia khong');
  expect(within(table).getByRole('cell', { name: 'Chưa có dữ liệu' })).toBeVisible();
  expect(within(table).queryByRole('cell', { name: 'Không xuất hiện' })).not.toBeInTheDocument();
});

it('displays aligned calendarCertainty labels for YEAR_UNCERTAIN, BOUNDARY_UNCERTAIN, and COMPUTED and suppresses V3 POST for uncertain comparison charts', async () => {
  const user = userEvent.setup();
  const withChart = (id, label, offset, calendar, lunarInfo) => {
    const base = candidate(id, label, offset);
    const boxes = Object.fromEntries(base.chart.normalizedChart.palaces.map((p) => [
      p.branchId,
      {
        cungName: PALACE_FUNCTIONS.find((f) => f.id === p.functionId).label.toUpperCase(),
        majorStars: p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.canonicalName),
        goodStars: [],
        badStars: p.stars.filter((s) => s.category !== 'chinh_tinh').map((s) => s.canonicalName),
      },
    ]));
    return {
      ...base,
      scenario: { range: '03:00–04:59' },
      birth: { day: 7, month: 7, year: 1967, hour: 3, gender: 1 },
      chart: {
        ...base.chart,
        calendar,
        lunarInfo,
        tuviInfo: { menh: base.chart.normalizedChart.menhPalaceId, than: base.chart.normalizedChart.thanPalaceId, boxes },
      },
    };
  };
  const uncertainCandidates = [
    withChart('dan', 'Giờ Dần', 0, { certainty: 'COMPUTED', convention: 'b3-vietnamese-utc7/v1' }, { yearCertainty: 'UNCERTAIN' }),
    withChart('mao', 'Giờ Mão', 1, { certainty: 'BOUNDARY_UNCERTAIN', convention: 'b3-vietnamese-utc7/v1', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }, {}),
    withChart('thin', 'Giờ Thìn', 2, { certainty: 'COMPUTED', convention: 'b3-vietnamese-utc7/v1' }, {}),
  ];

  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  render(<ComparisonDetails candidates={uncertainCandidates} />);

  const overviewTable = screen.getByRole('table', { name: 'Tổng quan cấu trúc' });
  expect(within(overviewTable).getByText('Năm âm lịch chưa chắc chắn')).toBeVisible();
  expect(within(overviewTable).getByText('Sát ranh giới lịch')).toBeVisible();
  expect(within(overviewTable).getByText('Đã tính')).toBeVisible();

  await user.click(screen.getByRole('tab', { name: 'Lá số đối chiếu' }));
  await user.click(screen.getByRole('button', { name: 'Tử Vi', exact: true }));
  expect(await screen.findByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
});
