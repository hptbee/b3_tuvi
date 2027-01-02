// E-04 keyboard gate, gaps only. Already covered elsewhere (do not duplicate):
// - skip link + header nav reachable from a guidance page: pcAcceptance.test.jsx
// - chart skip link target focus: components/ChartScroll.test.jsx
// - disclosure Enter/Space: components/CachCucPanel.test.jsx; palace/star controls: PalaceBox.test.jsx
// - modal dialog open/close/Escape/focus: components/TuViChart.test.jsx; print control by keyboard: e2e/chart.spec.js
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
vi.mock('./tuvi/useContextualInterpretations', () => ({ default: () => ({}) }));
vi.mock('./tuvi/useChartReadings', () => ({ default: () => ({status:'available',availability:'none_released',palaces:[]}) }));

vi.mock('./components/TuViChart', () => ({ default: () => <div data-testid="rendered-chart" /> }));
vi.mock('./components/CachCucPanel', () => ({ default: () => null }));
vi.mock('./components/StructuredAnalysis', () => ({ default: () => null }));
vi.mock('./components/ChartActions', () => ({ default: () => null }));

beforeEach(() => vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ lunarInfo: {}, tuviInfo: {} }) })));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const start = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('keyboard: app shell', () => {
  it('updates the page title on navigation and history without exposing birth details', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    function Navigation() {
      const navigate = useNavigate();
      return <><button onClick={() => navigate('/than-so-hoc')}>Numbers route</button>
        <button onClick={() => navigate('/la-so?name=Private&day=15&month=6&year=1990&hour=8&gender=1')}>Chart route</button>
        <button onClick={() => navigate(-1)}>History back</button><App /></>;
    }
    render(<MemoryRouter initialEntries={['/kien-thuc']}><Navigation /></MemoryRouter>);
    // Router transitions can keep the old page rendered while a lazy destination
    // imports. Require the destination itself to mount before checking its exact title.
    const expectRoute = async (name, title) => {
      expect(await screen.findByRole('heading', { level: 1, name }, { timeout: 3000 })).toBeVisible();
      expect(document.title).toBe(title);
    };
    try {
      await expectRoute('Hiểu cách đọc kết quả', 'Hiểu cách đọc kết quả · Chiêm nghiệm');
      await user.click(screen.getByRole('button', { name: 'Numbers route' }));
      await expectRoute(/Những con số/, 'Thần số học · Chiêm nghiệm');
      await user.click(screen.getByRole('button', { name: 'Chart route' }));
      await expectRoute('Lá số của bạn', 'Lá số Tử Vi · Chiêm nghiệm');
      expect(document.title).not.toMatch(/Private|1990/);
      await user.click(screen.getByRole('button', { name: 'History back' }));
      await expectRoute(/Những con số/, 'Thần số học · Chiêm nghiệm');
      await user.click(screen.getByRole('button', { name: 'History back' }));
      await expectRoute('Hiểu cách đọc kết quả', 'Hiểu cách đọc kết quả · Chiêm nghiệm');
    } finally {
      scrollTo.mockRestore();
    }
  });

  it.each([
    ['/', 'Chiêm nghiệm'],
    ['/luan-giai', 'Trạng thái luận giải · Chiêm nghiệm'],
    ['/tai-lieu', 'Nguồn để đối chiếu · Chiêm nghiệm'],
    ['/TAI-LIEU/', 'Nguồn để đối chiếu · Chiêm nghiệm'],
    ['/LA-SO/', 'Lá số Tử Vi · Chiêm nghiệm'],
    ['/%6Ca%2Dso', 'Lá số Tử Vi · Chiêm nghiệm'],
    ['/than-so-hoc/', 'Thần số học · Chiêm nghiệm'],
    ['/lien-he', 'Góp ý cho dự án · Chiêm nghiệm'],
    ['/unknown-secret', 'Trang chưa có nội dung · Chiêm nghiệm'],
  ])('sets the title for %s', async (path, title) => {
    start(path);
    await screen.findByRole('heading', { level: 1 });
    expect(document.title).toBe(title);
  });

  it.each(['/LA-SO/', '/%6Ca-so', '/la%2Dso'])('handles equivalent chart route %s securely', async path => {
    start(`${path}?day=15&month=6&year=1990&hour=8&gender=1`);
    await screen.findByTestId('rendered-chart');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  });

  it.each(['/THAN-SO-HOC/', '/%74han-so-hoc'])('keeps the numerology theme on %s', async path => {
    const numbers = start(path);
    await screen.findByRole('heading', { level: 1 });
    expect(numbers.container.querySelector('.app-container')).toHaveClass('theme-numbers');
  });

  it('treats an invalidly encoded path as unavailable without requesting a chart', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    start('/la%2Dso%ZZ?day=15&month=6&year=1990&hour=8&gender=1');
    expect(document.title).toBe('Trang chưa có nội dung · Chiêm nghiệm');
    expect(screen.getByRole('heading', { name: 'Trang chưa có nội dung' })).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    warn.mockRestore();
  });
  it('Tab order starts at the skip link, then brand, then the four section links in reading order, then the CTA', async () => {
    const user = userEvent.setup();
    start('/kien-thuc');
    const expected = [
      'Đến nội dung chính', 'Chiêm nghiệm', 'Tử Vi', 'Thần Số Học', 'Kiến thức', 'Tài liệu', 'Lập lá số'
    ];
    const seen = [];
    for (let i = 0; i < expected.length; i += 1) {
      await user.tab();
      seen.push(document.activeElement.textContent.replace(/^✧/, '').replace(/\s*→\s*$/, '').trim());
    }
    expect(seen).toEqual(expected);
  });

  it.each([
    ['/', true, false],
    ['/la-so', false, true],
    ['/la-so?day=15&month=6&year=1990&hour=8&gender=1', false, true],
    ['/than-so-hoc', false, false]
  ])('identifies the actual current page on %s', async (path, homeCurrent, chartCurrent) => {
    start(path);
    if (path.includes('?day=')) await screen.findByTestId('rendered-chart');
    const header = screen.getByRole('banner');
    const home = within(header).getByRole('link', { name: 'Tử Vi', exact: true });
    const chart = within(header).getByRole('link', { name: 'Lập lá số', exact: true });
    if (homeCurrent) expect(home).toHaveAttribute('aria-current', 'page');
    else expect(home).not.toHaveAttribute('aria-current');
    if (chartCurrent) expect(chart).toHaveAttribute('aria-current', 'page');
    else expect(chart).not.toHaveAttribute('aria-current');
  });
  it('the skip link target is the focusable-by-fragment main landmark', async () => {
    start('/tai-lieu');
    await screen.findByRole('heading', { level: 1 });
    const skip = screen.getAllByRole('link', { name: 'Đến nội dung chính' })[0];
    expect(skip).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });

  it('submits the birth form with Enter from a field, without a pointer', async () => {
    const user = userEvent.setup();
    start('/la-so');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Ngày' }), { target: { value: '15' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Tháng' }), { target: { value: '6' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Năm' }), { target: { value: '1990' } });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Giờ sinh' }), '8');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Giới tính' }), '1');
    screen.getByRole('spinbutton', { name: 'Năm' }).focus();
    await user.keyboard('{Enter}');
    await screen.findByTestId('rendered-chart');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
  });

  it('Enter on an invalid date shows the alert and requests nothing', async () => {
    const user = userEvent.setup();
    start('/la-so');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Ngày' }), { target: { value: '31' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Tháng' }), { target: { value: '2' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Năm' }), { target: { value: '2000' } });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Giờ sinh' }), '8');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Giới tính' }), '1');
    screen.getByRole('spinbutton', { name: 'Năm' }).focus();
    await user.keyboard('{Enter}');
    expect(within(document.body).getByRole('alert')).toHaveFocus();
    expect(within(document.body).getByRole('alert')).toHaveTextContent('Ngày sinh không tồn tại');
    expect(fetch).not.toHaveBeenCalled();
  });
});
