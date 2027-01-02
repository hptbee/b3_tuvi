import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/TuViChart', () => ({ default: ({ userInfo, lunarInfo }) => <div data-testid="rendered-chart" data-marker={lunarInfo?.marker}>{userInfo.name} {userInfo.day}/{userInfo.month}/{userInfo.year}</div> }));
vi.mock('./components/CachCucPanel', () => ({ default: () => null }));
vi.mock('./components/StructuredAnalysis', () => ({ default: () => null }));
vi.mock('./components/ChartActions', () => ({ default: () => null }));
// Birth-form transport is isolated here; contextual lifecycle and payload joins
// are exercised by the dedicated hook/workspace and browser integration tests.
vi.mock('./tuvi/useContextualInterpretations', () => ({ default: () => ({}) }));
vi.mock('./tuvi/useChartReadings', () => ({ default: () => ({status:'available',availability:'none_released',palaces:[]}) }));

function start(path = '/la-so') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
function fillBirthOptions() {
  fireEvent.change(screen.getByRole('combobox', { name: 'Giờ sinh' }), { target: { value: '1' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Giới tính' }), { target: { value: '1' } });
}
function fillDate(day, month, year) {
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Ngày' }), { target: { value: day } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Tháng' }), { target: { value: month } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Năm' }), { target: { value: year } });
}
beforeEach(() => { vi.spyOn(window, 'scrollTo').mockImplementation(() => {}); vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) })); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('birth input and result flow', () => {
  it.each(['/', '/la-so'])('starts with empty birth fields and rejects an untouched submission on %s', async path => {
    start(path);
    for (const field of ['Ngày', 'Tháng', 'Năm']) expect(screen.getByRole('spinbutton', { name: field })).toHaveValue(null);
    for (const field of ['Giờ sinh', 'Giới tính']) expect(screen.getByRole('combobox', { name: field })).toHaveValue('');
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng nhập hoặc chọn ngày sinh');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('preserves explicit hour and gender without auto-casting a partial link', () => {
    start('/la-so?name=An&hour=0&gender=-1');
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveValue(null);
    expect(screen.getByRole('combobox', { name: 'Giờ sinh' })).toHaveValue('0');
    expect(screen.getByRole('combobox', { name: 'Giới tính' })).toHaveValue('-1');
    expect(screen.getByRole('textbox', { name: /Họ và tên/ })).toHaveValue('An');
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([[31, 2, 2000, 'Ngày'], [29, 2, 1900, 'Năm'], [31, 4, 1990, 'Ngày'], [1, 1, 1199, 'Năm'], [1, 1, 2200, 'Năm']])('rejects invalid Gregorian input %s/%s/%s before requesting', async (day, month, year, invalidField) => {
    start();
    fillDate(day, month, year);
    fillBirthOptions();
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveFocus();
    for (const field of ['Ngày', 'Tháng', 'Năm']) {
      expect(screen.getByRole('spinbutton', { name: field })).toHaveAttribute('aria-describedby',
        field === invalidField ? 'birth-date-hint birth-validation' : 'birth-date-hint');
    }
    expect(screen.getByRole('textbox', { name: /Họ và tên/ })).not.toHaveAttribute('aria-describedby');
  });
  it.each([
    ['Giờ sinh', 'birth-hour-hint', 'Giới tính', 'birth-gender-hint'],
    ['Giới tính', 'birth-gender-hint', 'Giờ sinh', 'birth-hour-hint']
  ])('associates a missing %s error only with that field', async (missing, hint, other, otherHint) => {
    start();
    fillDate(1, 1, 1990);
    if (missing === 'Giới tính') fireEvent.change(screen.getByRole('combobox', { name: 'Giờ sinh' }), { target: { value: '1' } });
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(screen.getByRole('alert')).toHaveFocus();
    expect(screen.getByRole('combobox', { name: missing })).toHaveAttribute('aria-describedby', `${hint} birth-validation`);
    expect(screen.getByRole('combobox', { name: other })).toHaveAttribute('aria-describedby', otherHint);
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveAttribute('aria-describedby', 'birth-date-hint');
    expect(screen.getByRole('textbox', { name: /Họ và tên/ })).not.toHaveAttribute('aria-describedby');
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([[1, 1, 1960], [29, 2, 2000], [29, 2, 1960], [31, 12, 2199]])('accepts supported Gregorian boundaries %s/%s/%s unchanged', async (day, month, year) => {
    start();
    fillDate(day, month, year);
    fillBirthOptions();
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    // The first successful submission mounts the real lazy workspace before
    // its existing chart test double can render. Settle that import, not a
    // preloaded workspace or a longer query deadline.
    await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
    await act(async () => { await vi.dynamicImportSettled(); });
    const chartResults = within(screen.getByRole('region', { name: 'Kết quả lá số' }));
    expect(chartResults.queryByText('Đang tải…', { selector: 'p[role="status"]' })).not.toBeInTheDocument();
    await chartResults.findByTestId('rendered-chart');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ day, month, year, hour: 1, gender: 1 });
  });
  it('labels Gregorian-only input, keeps lunar/leap input unavailable and allows explicit correction', async () => {
    start('/la-so?day=31&month=1&year=1960&hour=23&gender=-1&calendar=lunar&isLeapMonth=true');
    expect(await screen.findByRole('alert')).toHaveTextContent('Liên kết có tùy chọn lịch chưa được hỗ trợ');
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Lịch nhập: Dương lịch' })).toBeVisible();
    expect(screen.getByText('Phạm vi ngày dương lịch: 01/01/1960 – 31/12/2199.')).toBeVisible();
    await userEvent.click(screen.getByText('Tôi chỉ biết ngày âm lịch hoặc tháng nhuận?'));
    expect(screen.getByText(/Chưa hỗ trợ nhập ngày âm lịch hay chọn tháng nhuận/)).toBeVisible();
    expect(screen.queryByRole('combobox', { name: /lịch|nhuận/i })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    await screen.findByTestId('rendered-chart');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ name: '', day: 31, month: 1, year: 1960, hour: 23, gender: -1 });
  });
  it.each(['day=1&month=1&year=1990', 'day=1&month=1&year=1990&hour=0'])('requires confirmation of an incomplete legacy link: %s', async query => {
    start(`/la-so?${query}`);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Liên kết thiếu/);
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    await screen.findByTestId('rendered-chart');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ day: 1, month: 1, year: 1990, hour: query.includes('hour=0') ? 0 : 1, gender: 1 });
  });
  it('rejects the lower date boundary, marks only its field and retains the entered values', async () => {
    start(); fillDate(31, 12, 1959); fillBirthOptions();
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ngày sinh nằm ngoài phạm vi hỗ trợ');
    expect(screen.getByRole('spinbutton', { name: 'Năm' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('spinbutton', { name: 'Tháng' })).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveValue(31);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('clears only the draft, focuses the form, and distinguishes missing input from invalid dates', async () => {
    start('/la-so?day=31&month=1&year=1960&hour=23&gender=-1');
    await screen.findByTestId('rendered-chart');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    await userEvent.click(screen.getByRole('button', { name: 'Xóa bản nhập' }));
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveFocus();
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveValue(null);
    expect(screen.getByRole('combobox', { name: 'Giờ sinh' })).toHaveValue('');
    expect(screen.getByRole('combobox', { name: 'Giới tính' })).toHaveValue('');
    expect(screen.getByRole('status')).toHaveTextContent('Đã xóa bản nhập');
    expect(screen.getByTestId('rendered-chart')).toHaveTextContent('31/1/1960');
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng nhập hoặc chọn ngày sinh');
    expect(screen.getByRole('alert')).toHaveFocus();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('keeps edits made during a failed request and corrects them without resubmitting stale birth data', async () => {
    let fail;
    fetch.mockImplementationOnce(() => new Promise(resolve => { fail = resolve; }));
    start('/la-so?name=An&day=31&month=1&year=1960&hour=23&gender=-1');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    fillDate(1, 2, 1960);
    fail({ ok: false, status: 503, json: async () => ({ error: '<html>PRIVATE</html>' }) });
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin');
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveValue(1);
    expect(screen.getByRole('spinbutton', { name: 'Tháng' })).toHaveValue(2);
    expect(screen.getByRole('combobox', { name: 'Giờ sinh' })).toHaveValue('23');
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    await screen.findByTestId('rendered-chart');
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ name: 'An', day: 1, month: 2, year: 1960, hour: 23, gender: -1 });
    expect(document.body).not.toHaveTextContent('PRIVATE');
  });
  it.each(['day=31&month=2&year=2000', 'day=1&month=1&year=1990&hour=24', 'day=1&month=1&year=1990&gender=0', 'day=1.5&month=1&year=1990'])('rejects invalid shared-link metadata: %s', async query => {
    start(`/la-so?${query}&hour=1&gender=1`);
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa thể lập lá số');
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.queryByTestId('rendered-chart')).not.toBeInTheDocument();
  });
  it('focuses a successful result once, collapses editing, and keeps chart tied to submitted data', async () => {
    start('/la-so?day=29&month=2&year=2000&name=An&hour=23&gender=-1');
    const heading = await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
    await waitFor(() => expect(heading).toHaveFocus());
    const details = screen.getByText('Chỉnh sửa thông tin').closest('details');
    expect(details).not.toHaveAttribute('open');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    expect(details).toHaveAttribute('open');
    const name = screen.getByRole('textbox', { name: /Họ và tên/ });
    await userEvent.clear(name);
    await userEvent.type(name, 'Bình');
    expect(name).toHaveFocus();
    expect(screen.getByTestId('rendered-chart')).toHaveTextContent('An 29/2/2000');
    expect(fetch).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    await waitFor(() => expect(screen.getByTestId('rendered-chart')).toHaveTextContent('Bình 29/2/2000'));
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toMatchObject({ hour: 23, gender: -1, name: 'Bình' });
    expect(screen.getByRole('heading', { name: 'Lá số đã sẵn sàng' })).toHaveFocus();
  });
  it('opens birth details when navigating back to the form from a ready chart', async () => {
    start('/la-so?day=29&month=2&year=2000&name=An&hour=23&gender=-1');
    await screen.findByTestId('rendered-chart');
    const details = screen.getByText('Chỉnh sửa thông tin').closest('details');
    expect(details).not.toHaveAttribute('open');
    const link = screen.getByRole('link', { name: 'Thông tin sinh' });
    expect(link).toHaveAttribute('href', '#birth-details');
    link.focus();
    await userEvent.keyboard('{Enter}');
    expect(details).toHaveAttribute('open');
    expect(screen.getByRole('textbox', { name: /Họ và tên/ })).toHaveValue('An');
    expect(screen.getByTestId('rendered-chart')).toHaveTextContent('An 29/2/2000');
  });
  it.each([['success', 'birth-details'], ['error', 'birth-details'], ['success', 'birth%2Ddetails'], ['error', 'birth%2Ddetails']])('preserves a birth-details deep link when loading ends in %s (%s)', async (outcome, hash) => {
    let finish;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = vi.fn();
    try {
      start(`/la-so?name=An&day=1&month=1&year=1990&hour=1&gender=1#${hash}`);
      finish(outcome === 'success'
        ? { ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) }
        : { ok: false, status: 503, json: async () => ({}) });
      if (outcome === 'success') await screen.findByTestId('rendered-chart');
      else await screen.findByRole('alert');
      expect(screen.getByRole('textbox', { name: /Họ và tên/ })).toHaveValue('An');
      expect(document.querySelector('#birth-details details')).toHaveAttribute('open');
      expect(document.activeElement).toBe(document.body);
    } finally { Element.prototype.scrollIntoView = original; }
  });
  it('focuses a refreshed result after explicit same-query submission from birth details', async () => {
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = vi.fn();
    try {
      start('/la-so?name=An&day=1&month=1&year=1990&hour=1&gender=1#birth-details');
      await screen.findByTestId('rendered-chart');
      await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
      await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
      await waitFor(() => expect(screen.getByRole('heading', { name: 'Lá số đã sẵn sàng' })).toHaveFocus());
      expect(document.querySelector('#birth-details details')).not.toHaveAttribute('open');
      await userEvent.click(screen.getByRole('link', { name: 'Thông tin sinh' }));
      expect(document.querySelector('#birth-details details')).toHaveAttribute('open');
    } finally { Element.prototype.scrollIntoView = original; }
  });
  it('keeps in-flight edits separate from the submitted result before a second request', async () => {
    let finishFirst;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finishFirst = resolve; }));
    start('/la-so?day=1&month=1&year=1990&hour=1&gender=1');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    fillDate(2, 1, 1990);
    expect(screen.getByRole('button', { name: /Đang lập lá số/ })).toBeDisabled();
    finishFirst({ ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) });
    await screen.findByTestId('rendered-chart');
    expect(screen.getByTestId('rendered-chart')).toHaveTextContent('1/1/1990');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveValue(2);
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    await waitFor(() => expect(screen.getByTestId('rendered-chart')).toHaveTextContent('2/1/1990'));
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  });
  it.each(['success', 'error'])('preserves the active birth field and draft when a pending request ends in %s', async outcome => {
    let finish;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    start('/la-so?name=An&day=1&month=1&year=1990&hour=1&gender=1');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    const name = screen.getByRole('textbox', { name: /Họ và tên/ });
    await userEvent.click(name);
    await userEvent.type(name, ' Bình');
    expect(name).toHaveFocus();
    finish(outcome === 'success'
      ? { ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) }
      : { ok: false, status: 503, json: async () => ({}) });
    if (outcome === 'success') await screen.findByTestId('rendered-chart');
    else await screen.findByRole('alert');
    expect(name).toBeVisible();
    expect(name).toHaveValue('An Bình');
    expect(name).toHaveFocus();
  });
  it.each(['success', 'error'])('keeps a user-opened form open when the pending request ends in %s', async outcome => {
    let finish;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    start('/la-so?day=1&month=1&year=1990&hour=1&gender=1');
    const details = document.querySelector('#birth-details > details');
    expect(details).not.toHaveAttribute('open');
    await userEvent.click(screen.getByText('Chỉnh sửa thông tin'));
    expect(details).toHaveAttribute('open');
    screen.getByRole('link', { name: /Về trang bắt đầu/ }).focus();
    finish(outcome === 'success'
      ? { ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) }
      : { ok: false, status: 503, json: async () => ({}) });
    if (outcome === 'success') await screen.findByTestId('rendered-chart');
    else await screen.findByRole('alert');
    expect(details).toHaveAttribute('open');
    expect(screen.getByRole('link', { name: /Về trang bắt đầu/ })).toHaveFocus();
  });
  it.each(['success', 'error'])('does not steal navigation focus when a pending request ends in %s', async outcome => {
    let finish;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    start('/la-so?day=1&month=1&year=1990&hour=1&gender=1');
    const navigation = screen.getByRole('link', { name: /Về trang bắt đầu/ });
    navigation.focus();
    finish(outcome === 'success'
      ? { ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) }
      : { ok: false, status: 503, json: async () => ({}) });
    if (outcome === 'success') await screen.findByTestId('rendered-chart');
    else await screen.findByRole('alert');
    expect(navigation).toHaveFocus();
  });
  it('shows the latest committed summary and ignores old responses across A→B→A', async () => {
    const pending = [];
    fetch.mockImplementation(() => new Promise(resolve => pending.push(resolve)));
    function NavigateCharts() {
      const navigate = useNavigate();
      return <><button onClick={() => navigate('/la-so?day=1&month=1&year=1990&hour=1&gender=1')}>Chart A</button><button onClick={() => navigate('/la-so?day=2&month=1&year=1990&hour=1&gender=1')}>Chart B</button><App /></>;
    }
    render(<MemoryRouter initialEntries={['/la-so?day=1&month=1&year=1990&hour=1&gender=1']}><NavigateCharts /></MemoryRouter>);
    await waitFor(() => expect(pending).toHaveLength(1));
    await userEvent.click(screen.getByRole('button', { name: 'Chart B' }));
    await waitFor(() => expect(pending).toHaveLength(2));
    expect(document.querySelector('#birth-details > details > summary')).toHaveTextContent('2/1/1990');
    await userEvent.click(screen.getByRole('button', { name: 'Chart A' }));
    await waitFor(() => expect(pending).toHaveLength(3));
    expect(document.querySelector('#birth-details > details > summary')).toHaveTextContent('1/1/1990');
    await act(async () => {
      pending[1]({ ok: true, json: async () => ({ lunarInfo: { marker: 'old-B' }, tuviInfo: {} }) });
      pending[0]({ ok: true, json: async () => ({ lunarInfo: { marker: 'old-A' }, tuviInfo: {} }) });
    });
    expect(screen.queryByTestId('rendered-chart')).not.toBeInTheDocument();
    await act(async () => {
      pending[2]({ ok: true, json: async () => ({ lunarInfo: { marker: 'fresh-A' }, tuviInfo: {} }) });
    });
    expect(await screen.findByTestId('rendered-chart')).toHaveTextContent('1/1/1990');
    expect(screen.getByTestId('rendered-chart')).toHaveAttribute('data-marker', 'fresh-A');
  });
  it('keeps loading/error/retry recoverable without retaining a previous chart', async () => {
    fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Service unavailable' }) });
    start('/la-so?day=1&month=1&year=1990&hour=1&gender=1');
    // Server error text is never echoed; the page shows local wording.
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin. Vui lòng thử lại.');
    expect(document.body.textContent).not.toContain('Service unavailable');
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await screen.findByTestId('rendered-chart');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['validation details with unsafe HTML', { ok: false, status: 400, json: async () => ({ error: 'Bad', details: ['<img src=x onerror=PRIVATE>'] }) }, 'Thông tin gửi lên chưa hợp lệ', 'PRIVATE'],
    ['a rate limit', { ok: false, status: 429, headers: { get: () => '30' }, json: async () => ({ error: 'Too many' }) }, 'Vui lòng chờ 30 giây', 'Too many'],
    ['a rate limit object', { ok: false, status: 429, headers: { get: () => '9' }, json: async () => ({ error: { code: 'RATE_LIMITED', message: 'PRIVATE' } }) }, 'Vui lòng chờ 9 giây', 'PRIVATE'],
    ['a non-JSON rate limit', { ok: false, status: 429, json: async () => { throw new SyntaxError('PRIVATE HTML'); } }, 'Vui lòng chờ một lát', 'PRIVATE'],
    ['a non-JSON gateway page', { ok: false, status: 502, json: async () => { throw new SyntaxError('Unexpected token <'); } }, 'Chưa tải được thông tin', 'Unexpected token'],
    ['an English server error', { ok: false, status: 500, json: async () => ({ error: 'Internal Server Error', details: 'x' }) }, 'Chưa tải được thông tin', 'Internal Server Error']
  ])('explains %s in Vietnamese without raw server text', async (_, response, shown, hidden) => {
    fetch.mockResolvedValueOnce(response);
    start('/la-so?day=1&month=1&year=1990&hour=1&gender=1');
    expect(await screen.findByRole('alert')).toHaveTextContent(shown);
    expect(document.body.textContent).not.toContain(hidden);
  });

  it('clears stale request errors when navigating to /la-so without query params and isolates validation errors per route', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({ error: 'down' }) });
    const user = userEvent.setup();
    start('/la-so?day=1&month=1&year=1990&hour=1&gender=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa thể lập lá số');
    await user.click(screen.getByRole('link', { name: 'Lập lá số' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bắt đầu với thông tin sinh' })).toBeVisible();

    fillDate(31, 2, 2000);
    await user.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(screen.getByRole('alert')).toBeVisible();
    await user.click(screen.getByRole('link', { name: 'Tử Vi' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});


describe('page navigation focus', () => {
  function NavigationProbe() {
    const navigate = useNavigate();
    return <><button onClick={() => navigate(-1)}>Test back</button><button onClick={() => navigate('/tai-lieu#sources')}>Test hash destination</button><button onClick={() => navigate('/la-so#chart-results')}>Test chart fragment</button><button onClick={() => navigate('?view=other')}>Test query</button></>;
  }
  it('focuses and scrolls to the new page on a push, while Back, query and hash navigation retain their own behavior', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<MemoryRouter initialEntries={['/kien-thuc']}><NavigationProbe /><App /></MemoryRouter>);
    try {
      expect(await screen.findByRole('heading', { name: 'Hiểu cách đọc kết quả' })).not.toHaveFocus();
      await userEvent.click(screen.getByRole('link', { name: /Xem nguồn để đối chiếu/ }));
      expect(await screen.findByRole('heading', { name: 'Nguồn để đối chiếu' })).toHaveFocus();
      expect(scroll).toHaveBeenCalledTimes(1);
      await userEvent.click(screen.getByRole('button', { name: 'Test query' }));
      expect(scroll).toHaveBeenCalledTimes(1);
      await userEvent.click(screen.getByRole('button', { name: 'Test back' }));
      await userEvent.click(screen.getByRole('button', { name: 'Test back' }));
      expect(await screen.findByRole('heading', { name: 'Hiểu cách đọc kết quả' })).toBeVisible();
      expect(scroll).toHaveBeenCalledTimes(1);
      await userEvent.click(screen.getByRole('button', { name: 'Test hash destination' }));
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(await screen.findByRole('heading', { name: 'Nguồn để đối chiếu' })).not.toHaveFocus();
    } finally { scroll.mockRestore(); }
  });
  it('scrolls an initial chart fragment after the route mounts without moving focus', () => {
    const scrollIntoView = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      start('/la-so#chart-results');
      expect(scrollIntoView).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(document.body);
    } finally { Element.prototype.scrollIntoView = original; }
  });
  it('scrolls to a pushed fragment but does not interfere with query or Back', async () => {
    const scrollIntoView = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      render(<MemoryRouter initialEntries={['/kien-thuc']}><NavigationProbe /><App /></MemoryRouter>);
      await screen.findByRole('heading', { name: 'Hiểu cách đọc kết quả' });
      await userEvent.click(screen.getByRole('button', { name: 'Test chart fragment' }));
      expect(scrollIntoView).toHaveBeenCalledOnce();
      await userEvent.click(screen.getByRole('button', { name: 'Test query' }));
      expect(scrollIntoView).toHaveBeenCalledOnce();
      await userEvent.click(screen.getByRole('button', { name: 'Test back' }));
      expect(scrollIntoView).toHaveBeenCalledOnce();
      expect(screen.getByRole('heading', { name: 'Lá số của bạn' })).toBeVisible();
    } finally { Element.prototype.scrollIntoView = original; }
  });
  it('focuses a ready chart after navigation if the user remains on its heading', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    let resolve;
    fetch.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
    try {
      start('/'); fillDate(1, 1, 1990); fillBirthOptions();
      await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
      expect(screen.getByRole('heading', { name: 'Lá số của bạn' })).toHaveFocus();
      // The result heading is committed before the passive request-focus
      // effect. Resolve the deferred response in act and wait for that effect,
      // not merely for the element to exist.
      await act(async () => { resolve({ ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) }); });
      const ready = await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
      await waitFor(() => expect(ready).toHaveFocus());
    } finally { scroll.mockRestore(); }
  });
  it('does not steal focus if the user navigates elsewhere before the chart arrives', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    let resolve;
    fetch.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
    try {
      start('/'); fillDate(1, 1, 1990); fillBirthOptions();
      await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
      const nav = screen.getByRole('link', { name: 'Kiến thức' });
      nav.focus();
      // Flush the same request-focus effect before checking the no-steal case.
      await act(async () => { resolve({ ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) }); });
      await screen.findByRole('heading', { name: 'Lá số đã sẵn sàng' });
      expect(nav).toHaveFocus();
    } finally { scroll.mockRestore(); }
  });

  it('shows UTC+7 conversion hint, non-live late-Tý (23:00) hint, and leap-month disclosure in BirthForm', async () => {
    const user = userEvent.setup();
    start('/');
    expect(screen.getByText(/nếu sinh ở múi giờ khác, hãy quy đổi ngày và giờ dương lịch sang UTC\+7/)).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Giờ sinh'), '23');
    const hint = screen.getByText(/Lưu ý giờ Tý muộn \(23:00–23:59\)/);
    expect(hint).toBeVisible();
    expect(hint).not.toHaveAttribute('role', 'status');
    expect(hint).not.toHaveAttribute('role', 'alert');
    expect(screen.getByText(/Với tháng nhuận âm lịch, ngày 1–14 giữ tháng gốc, ngày 16–30 tính theo tháng kế tiếp và ngày 15/)).toBeInTheDocument();
  });

});
