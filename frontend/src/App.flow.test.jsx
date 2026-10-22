import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/TuViChart', () => ({ default: ({ userInfo }) => <div data-testid="rendered-chart">{userInfo.name} {userInfo.day}/{userInfo.month}/{userInfo.year}</div> }));
vi.mock('./components/CachCucPanel', () => ({ default: () => null }));
vi.mock('./components/StructuredAnalysis', () => ({ default: () => null }));
vi.mock('./components/ChartActions', () => ({ default: () => null }));

function start(path = '/la-so') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
function fillDate(day, month, year) {
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Ngày' }), { target: { value: day } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Tháng' }), { target: { value: month } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Năm' }), { target: { value: year } });
}
beforeEach(() => vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) })));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('birth input and result flow', () => {
  it.each([[31, 2, 2000], [29, 2, 1900], [31, 4, 1990], [1, 1, 1199], [1, 1, 2200]])('rejects invalid Gregorian input %s/%s/%s before requesting', async (day, month, year) => {
    start();
    fillDate(day, month, year);
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveFocus();
    expect(screen.getByRole('spinbutton', { name: 'Ngày' })).toHaveAttribute('aria-describedby', 'birth-date-hint birth-validation');
  });
  it.each([[29, 2, 2000], [29, 2, 1200], [31, 12, 2199]])('accepts supported Gregorian boundaries %s/%s/%s unchanged', async (day, month, year) => {
    start();
    fillDate(day, month, year);
    await userEvent.click(screen.getByRole('button', { name: /Lập Lá Số/ }));
    await screen.findByTestId('rendered-chart');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ day, month, year, hour: 1, gender: 1 });
  });
  it.each(['day=31&month=2&year=2000', 'day=1&month=1&year=1990&hour=24', 'day=1&month=1&year=1990&gender=0', 'day=1.5&month=1&year=1990'])('rejects invalid shared-link metadata: %s', async query => {
    start(`/la-so?${query}`);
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
  it('keeps in-flight edits separate from the submitted result before a second request', async () => {
    let finishFirst;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finishFirst = resolve; }));
    start('/la-so?day=1&month=1&year=1990');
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
  it('keeps loading/error/retry recoverable without retaining a previous chart', async () => {
    fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Service unavailable' }) });
    start('/la-so?day=1&month=1&year=1990');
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
    start('/la-so?day=1&month=1&year=1990');
    expect(await screen.findByRole('alert')).toHaveTextContent(shown);
    expect(document.body.textContent).not.toContain(hidden);
  });
});
