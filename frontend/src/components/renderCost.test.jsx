import { openStarFilters, openViewOptions } from '../test/uxControls';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach } from 'vitest';
import TuViWorkspace from './TuViWorkspace';
import TuViChart from './TuViChart';
import { emptyChartReadings } from '../test/chartReadingFixtures';
import { item as v3Item } from '../test/v3PublicFixtures';

// Render-count regression checks (counted PalaceBox renders, not timings).
const palaceRenders = vi.hoisted(() => ({ count: 0 }));
const knowledgeTransport = vi.hoisted(() => ({ fetcher: null }));
vi.mock('../tuvi/starKnowledge', async importOriginal => {
  const original = await importOriginal();
  return { ...original, createStarKnowledgeClient: () => knowledgeTransport.fetcher
    ? original.createStarKnowledgeClient({ fetcher: knowledgeTransport.fetcher,
      endpointForStar: id => `/synthetic-contract/${id}` })
    : original.createStarKnowledgeClient() };
});
vi.mock('./PalaceBox', async importOriginal => {
  const { default: Original } = await importOriginal();
  const { memo } = await import('react');
  const Inner = Original.type ?? Original;
  const Counted = props => { palaceRenders.count += 1; return Inner(props); };
  // Keep the production memo boundary, if any, around the counter.
  return { default: Original.$$typeof === Symbol.for('react.memo') ? memo(Counted, Original.compare) : Counted };
});

const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 1 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`, fullCanChi: 'X', daiHan: 6, trangSinh: 'Thai', thang: 1,
  majorStars: ['Tử Vi'], goodStars: ['Thiên Khôi', 'Văn Xương'], badStars: ['Kình Dương']
}]));
const chartData = { lunarInfo: { lunarDay: 1, lunarMonth: 1, lunarYear: 1990, canName: 'Canh', chiName: 'Ngọ' }, tuviInfo: { menh: 2, than: 12, boxes }, normalizedChart: null };
const userInfo = { name: '', day: 15, month: 6, year: 1990, hour: 9, gender: 1 };

it('loads chart-scoped released V3 readings without rerendering any palace cell', async () => {
  let finish;
  const fetchSpy = vi.fn(url => url.endsWith('/api/released-interpretations/v3/chart')
    ? new Promise(resolve => { finish = resolve; }) : new Promise(() => {}));
  vi.stubGlobal('fetch', fetchSpy);
  const view = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  const before = palaceRenders.count;
  const cells = [...view.container.querySelectorAll('.palace-box')];
  const v3Chart = emptyChartReadings();
  v3Chart.availability = 'released';
  v3Chart.palaces[0].readings.push({
    schema: 'b3.v3-public-interpretations/2',
    availability: 'released',
    selection: { starId: 'tu_vi', palaceId: 'menh' },
    interpretations: [{
      ...v3Item(),
      starId: 'tu_vi',
      palace: 'menh',
      cohostStarIds: [],
      conditionVi: 'Điều kiện kiểm thử phải có đủ.',
    }],
    undetermined: false,
  });
  await waitFor(() => expect(typeof finish).toBe('function'));
  await act(async () => finish(new Response(JSON.stringify(v3Chart))));
  expect(fetchSpy.mock.calls.some(([url]) => url.endsWith('/api/contextual-interpretations'))).toBe(false);
  expect(palaceRenders.count - before).toBe(0);
  expect([...view.container.querySelectorAll('.palace-box')]).toEqual(cells);
  expect(await within(screen.getByRole('region', { name: 'Diễn giải theo cung' })).findByText('Điều kiện kiểm thử phải có đủ.')).toBeVisible();
});

beforeEach(() => {
  palaceRenders.count = 0;
  knowledgeTransport.fetcher = null;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('does not re-render the chart workspace when an unrelated parent state changes (e.g. typing in the birth form)', () => {
  // App re-renders with the same committed chart while the user types in the form.
  const view = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  const initial = palaceRenders.count;
  for (let index = 0; index < 10; index += 1) view.rerender(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  console.info(`[render-cost] palace renders for 10 unrelated parent updates: ${palaceRenders.count - initial}`);
  expect(palaceRenders.count - initial).toBe(0);
});

it('re-renders only the palaces whose display changes when one palace is selected', async () => {
  const user = userEvent.setup();
  render(<TuViChart tuviInfo={chartData.tuviInfo} lunarInfo={chartData.lunarInfo} userInfo={userInfo} />);
  const initial = palaceRenders.count;
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  const delta = palaceRenders.count - initial;
  console.info(`[render-cost] palace renders after selecting one palace: ${delta}`);
  // Without relations only the selected palace changes.
  expect(delta).toBe(1);
});

it('keeps star-search edits local to the finder without re-rendering any palace', async () => {
  const user = userEvent.setup();
  render(<TuViChart tuviInfo={chartData.tuviInfo} lunarInfo={chartData.lunarInfo} userInfo={userInfo} />);
  const initial = palaceRenders.count;
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  await user.type(await screen.findByRole('searchbox', { name: 'Tìm tên sao' }), 'thien khoi');
  expect(palaceRenders.count - initial).toBe(0);
  expect(screen.getAllByRole('button', { name: /^Xem sao Thiên Khôi tại cung/ })).toHaveLength(12);
});

it('reuses one chart and bounded palace renders across continuous reading entry and exit', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViChart tuviInfo={chartData.tuviInfo} lunarInfo={chartData.lunarInfo} userInfo={userInfo} />);
  const chart = container.querySelector('.tuvi-chart');
  const firstPalace = container.querySelector('.palace-box');
  const beforeEntry = palaceRenders.count;
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục', exact: true }));
  // Entry selects the existing Mệnh; it must not remount all twelve palaces.
  expect(palaceRenders.count - beforeEntry).toBeLessThanOrEqual(1);
  expect(screen.getByRole('region', { name: 'Đọc cấu trúc lá số' })).toBeInTheDocument();
  expect(container.querySelectorAll('.palace-details')).toHaveLength(1);
  const beforeExit = palaceRenders.count;
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Toàn bộ 12 cung', exact: true }));
  expect(palaceRenders.count - beforeExit).toBe(0);
  expect(container.querySelector('.tuvi-chart')).toBe(chart);
  expect(container.querySelector('.palace-box')).toBe(firstPalace);
  expect(container.querySelectorAll('.tuvi-chart')).toHaveLength(1);
  expect(container.querySelectorAll('.palace-box')).toHaveLength(12);
  expect(container.querySelectorAll('.palace-details')).toHaveLength(0);
});

it('propagates formation changes only to the participating palaces', () => {
  const props = { tuviInfo: chartData.tuviInfo, lunarInfo: chartData.lunarInfo, userInfo };
  const view = render(<TuViChart {...props} />);
  const initial = palaceRenders.count;
  const formation = { id: 'synthetic', name: 'Tổ hợp thử', palaceIds: [2, 8], placements: [{ star: 'Thiên Khôi', palaces: [2, 8] }] };
  view.rerender(<TuViChart {...props} formation={formation} />);
  expect(palaceRenders.count - initial).toBe(2);
  const highlighted = palaceRenders.count;
  view.rerender(<TuViChart {...props} formation={formation} />);
  expect(palaceRenders.count - highlighted).toBe(0);
  view.rerender(<TuViChart {...props} formation={null} />);
  expect(palaceRenders.count - highlighted).toBe(2);
});

it('opens and closes star knowledge without re-rendering any of the twelve palaces', async () => {
  const user = userEvent.setup();
  const { container } = render(<TuViChart tuviInfo={chartData.tuviInfo} />);
  await user.click(container.querySelector('[data-position="2"] .major-star'));
  const before = palaceRenders.count;
  expect(screen.getByRole('dialog', { name: 'Tử Vi' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(palaceRenders.count - before).toBe(0);
  expect(container.querySelectorAll('.tuvi-chart')).toHaveLength(1);
  expect(container.querySelectorAll('.palace-box')).toHaveLength(12);
});


it('keeps browsing local and changes only the selected palace for direct directory knowledge', async () => {
  const user = userEvent.setup();
  render(<TuViChart tuviInfo={chartData.tuviInfo} />);
  const before = palaceRenders.count;
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  await user.type(screen.getByRole('searchbox', { name: 'Tìm tên sao' }), 'tu vi');
  expect(palaceRenders.count - before).toBe(0);
  await user.click(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH', exact: true }));
  expect(palaceRenders.count - before).toBe(1);
  const after = palaceRenders.count;
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(palaceRenders.count - after).toBe(0);
});


it('updates calendar presentation without re-rendering palaces or replacing their chart nodes', () => {
  const computed = { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null };
  const view = render(<TuViChart tuviInfo={chartData.tuviInfo} lunarInfo={chartData.lunarInfo} userInfo={userInfo} calendar={computed} />);
  const palace = view.container.querySelector('.palace-box');
  const before = palaceRenders.count;
  view.rerender(<TuViChart tuviInfo={chartData.tuviInfo} lunarInfo={chartData.lunarInfo} userInfo={userInfo}
    calendar={{ ...computed, certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }} />);
  expect(palaceRenders.count - before).toBe(0);
  expect(view.container.querySelector('.palace-box')).toBe(palace);
  expect(view.container.querySelector('.center-info .calendar-notice')).toHaveAttribute('data-calendar-status', 'uncertain');
});


it('loads released knowledge inside the detail boundary without rerendering any palace', async () => {
  const user = userEvent.setup();
  let finish;
  knowledgeTransport.fetcher = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  const { container } = render(<TuViChart tuviInfo={chartData.tuviInfo} />);
  const chart = container.querySelector('.tuvi-chart');
  const palaceNodes = [...container.querySelectorAll('.palace-box')];
  await user.click(container.querySelector('[data-position="2"] .major-star'));
  const before = palaceRenders.count;
  await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
  expect(await screen.findByText('Đang tải ý nghĩa sao…')).toBeVisible();
  expect(palaceRenders.count - before).toBe(0);
  // Synthetic engineering fixture, never a real interpretation or release grant.
  await act(async () => finish(new Response(JSON.stringify({
    schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi',
    scope: 'general', publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' },
    content: { paragraphs: ['Đoạn kiểm thử ranh giới kết xuất.'] }
  }))));
  expect(await screen.findByText('Đoạn kiểm thử ranh giới kết xuất.')).toBeVisible();
  expect(palaceRenders.count - before).toBe(0);
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(palaceRenders.count - before).toBe(0);
  expect(container.querySelector('.tuvi-chart')).toBe(chart);
  expect([...container.querySelectorAll('.palace-box')]).toEqual(palaceNodes);
  console.info('[render-cost] knowledge open / async success / close: 0 palace renders');
});
