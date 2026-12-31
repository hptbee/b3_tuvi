import { openViewOptions } from './test/uxControls';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import App from './App';
import StructuredAnalysis from './components/StructuredAnalysis';
import { BIRTH_RANGE_ERROR } from './tuvi/birthInput';

// Synthetic API presentation fixtures, not an astronomical/calendar oracle.
const uncertain = { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', locator: 'PRIVATE_CALENDAR_LOCATOR' };
const computed = { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null };
const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 0 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: 'Tí',
  majorStars: index === 0 ? ['Tử Vi'] : [], goodStars: [], badStars: []
}]));
const chart = calendar => ({ lunarInfo: { lunarDay: 1, lunarMonth: 6, lunarYear: 1967, isLeapMonth: false }, tuviInfo: { menh: 1, boxes }, calendar });
const json = body => ({ ok: true, status: 200, json: async () => body });
const start = () => render(<MemoryRouter initialEntries={['/la-so?day=7&month=7&year=1967&hour=23&gender=1&name=CommittedCalendar']}><App /></MemoryRouter>);
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async url => url.endsWith('/api/charts/generate') ? json(chart(uncertain))
    : url.endsWith('/api/combinations/match') ? json({ combinations: [] })
      : json({ statements: [], time: { capabilities: {} }, calendar: computed })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('keeps committed uncertainty in chart and reading while drafts and analysis cannot replace it', async () => {
  const user = userEvent.setup();
  const view = start();
  await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
  // The real chart workspace is lazy-loaded after the chart response.
  await act(async () => { await vi.dynamicImportSettled(); });
  const chartResults = within(screen.getByRole('region', { name: 'Kết quả lá số' }));
  expect(chartResults.queryByText('Đang tải…', { selector: 'p[role="status"]' })).not.toBeInTheDocument();
  await chartResults.findByRole('heading', { name: 'Không gian đọc lá số theo 11 tầng' });
  expect(view.container.querySelector('.birth-calendar-summary')).toBeNull();
  const notice = view.container.querySelector('.chart-view > .calendar-notice');
  const center = view.container.querySelector('.center-info .calendar-notice');
  for (const node of [notice, center]) expect(node).toHaveAttribute('data-calendar-status', 'uncertain');
  expect(view.container.querySelectorAll('.calendar-notice')).toHaveLength(2);
  expect(notice).toHaveTextContent('Ngày âm lịch này nằm gần thời điểm chuyển tháng.');
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục' }));
  expect(notice).toBeVisible();
  expect(screen.getByRole('region', { name: 'Đọc cấu trúc lá số' })).toBeVisible();
  await user.click(screen.getByText('Chỉnh sửa thông tin'));
  await user.clear(screen.getByRole('textbox', { name: /Họ và tên/ }));
  await user.type(screen.getByRole('textbox', { name: /Họ và tên/ }), 'UnsentCalendarDraft');
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Năm' }), { target: { value: '1990' } });
  expect(view.container.querySelector('.chart-person-name')).toHaveTextContent('CommittedCalendar');
  expect(notice).toHaveAttribute('data-calendar-status', 'uncertain');
  expect(fetch.mock.calls.filter(([url]) => url.endsWith('/api/charts/generate'))).toHaveLength(1);
  expect(view.container.textContent).not.toContain('PRIVATE_CALENDAR_LOCATOR');
});

it('replaces all chart metadata only when a new submitted chart succeeds', async () => {
  const user = userEvent.setup();
  const view = start();
  await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
  const original = fetch.getMockImplementation();
  fetch.mockImplementation((url, init) => url.endsWith('/api/charts/generate') ? Promise.resolve(json(chart(computed))) : original(url, init));
  await user.click(screen.getByText('Chỉnh sửa thông tin'));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Ngày' }), { target: { value: '8' } });
  await user.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
  await waitFor(() => expect(view.container.querySelector('.chart-view > .calendar-notice')).toHaveAttribute('data-calendar-status', 'computed'));
  expect(view.container.querySelector('.birth-calendar-summary')).toBeNull();
  expect(view.container.querySelector('.center-info .calendar-notice')).toHaveAttribute('data-calendar-status', 'computed');
});

it.each([['DATE_OUT_OF_SUPPORTED_RANGE', true], ['ANOTHER_VALIDATION_ERROR', false]])('maps chart HTTP400 code %s without exposing advisory server text', async (code, ranged) => {
  fetch.mockResolvedValue({ ok: false, status: 400, json: async () => ({ code, error: 'PRIVATE_SERVER_ERROR', details: ['PRIVATE_DETAIL'] }) });
  start();
  const error = await screen.findByRole('alert');
  expect(error).toHaveTextContent(ranged ? BIRTH_RANGE_ERROR : 'Thông tin gửi lên chưa hợp lệ');
  expect(document.body.textContent).not.toMatch(/PRIVATE_SERVER_ERROR|PRIVATE_DETAIL/);
});

it('uses the same exact range code for analysis while preserving its existing error view', async () => {
  fetch.mockResolvedValue({ ok: false, status: 400, json: async () => ({ code: 'DATE_OUT_OF_SUPPORTED_RANGE', error: 'PRIVATE_ANALYSIS' }) });
  render(<StructuredAnalysis userInfo={{ day: 7, month: 7, year: 1967, hour: 23, gender: 1 }} />);
  const error = await screen.findByRole('alert');
  expect(error).toHaveTextContent(BIRTH_RANGE_ERROR);
  expect(screen.getByRole('button', { name: /Tải lại cấu trúc cung/ })).toBeEnabled();
  expect(document.body.textContent).not.toContain('PRIVATE_ANALYSIS');
});
