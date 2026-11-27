import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach } from 'vitest';
import TuViWorkspace from './TuViWorkspace';
import { downloadChartJson } from '../chartExport';
import {emptyChartReadings} from '../test/chartReadingFixtures';

vi.mock('../chartExport', () => ({ downloadChartJson: vi.fn() }));

// Synthetic placements and structural responses, without any publication grant.
const makeChart = () => ({ lunarInfo: null, tuviInfo: { menh: 1, boxes: Object.fromEntries(
  Array.from({ length: 12 }, (_, index) => [index + 1, {
    cungName: index === 0 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`,
    fullCanChi: 'Giáp Tý', majorStars: index === 0 ? ['Tử Vi'] : [],
    goodStars: [], badStars: [], daiHan: 6, trangSinh: 'Thai', thang: 1
  }])) } });
const userInfo = { day: 15, month: 6, year: 1990, hour: 9, gender: 1 };
const response = body => ({ ok: true, status: 200, text: async () => JSON.stringify(body), json: async () => body });
const analysis = { ok: true, statements: [{ statementId: 'palace:menh', palaceId: '1', functionId: 'menh', claimIds: [], prose: null,
  availabilityStatus: 'insufficient_evidence', relations: { tamHop: [5, 9], xungChieu: 7, giap: [12, 2] }, stars: [] }], time: { capabilities: {} } };
const originalShow = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (url.endsWith('/api/released-interpretations/v3/chart')) return response(emptyChartReadings());
    if (url.endsWith('/api/combinations/match')) return response({ count: 0, combinations: [] });
    if (url.endsWith('/api/interpretations/analyze')) return response(analysis);
    if (url.endsWith('/api/stars/tu_vi')) return response({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi',
      displayName: 'Tử Vi', scope: 'general', publication: { audience: 'public', state: 'withheld' },
      content: { paragraphs: ['SECRET_UNRELEASED_TEST_CONTENT'] } });
    throw new Error(`Unexpected request: ${url}`);
  }));
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
});
afterEach(() => {
  cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.clearAllMocks();
  for (const [name, descriptor] of [['showModal', originalShow], ['close', originalClose]]) {
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, name, descriptor);
    else delete HTMLDialogElement.prototype[name];
  }
});
const show = () => render(<TuViWorkspace chartData={makeChart()} userInfo={userInfo} />);

it('keeps twelve traditional palaces central while advanced panels fetch behind a closed disclosure', async () => {
  const { container } = show();
  expect(container.querySelector('.chart-mode-traditional')).toBeInTheDocument();
  expect(container.querySelectorAll('.palace-box')).toHaveLength(12);
  const advanced = screen.getByText('Khám phá thêm', { selector: 'summary' }).closest('details');
  expect(advanced).not.toHaveAttribute('open');
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
  expect(fetch.mock.calls.map(([url]) => url).sort()).toEqual(expect.arrayContaining([
    expect.stringMatching(/\/api\/combinations\/match$/), expect.stringMatching(/\/api\/interpretations\/analyze$/), expect.stringMatching(/\/api\/released-interpretations\/v3\/chart$/)
  ]));
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: /^MỆNH/ }));
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByText('Xung chiếu').nextSibling).toHaveTextContent('CUNG 7');
  expect(container.querySelector('[data-position="7"]')).toHaveClass('rel-xung-chieu');
  // Reusing fetched relations must not require opening the advanced tools.
  expect(advanced).not.toHaveAttribute('open');
  expect(fetch).toHaveBeenCalledTimes(3);
  await user.click(within(dialog).getByRole('button', { name: 'Đóng thông tin' }));
  await user.click(within(advanced).getByText('Khám phá thêm', { selector: 'summary' }));
  expect(within(advanced).getByRole('heading', { name: 'Đối chiếu vị trí' })).toBeVisible();
  expect(within(advanced).queryByRole('group', { name: 'Chọn cung để xem cấu trúc' })).not.toBeInTheDocument();
  expect(within(advanced).getByRole('combobox', { name: 'Chi năm xem', exact: true })).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(3);
  expect(fetch.mock.calls.filter(([url])=>url.endsWith('/api/released-interpretations/v3/chart'))).toHaveLength(1);
});

it('preserves mobile direct palace navigation without opening the optional view chooser', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const user = userEvent.setup();
  const { container } = show();
  const chooser = screen.getByText('Cách xem lá số', { selector: 'summary' }).closest('details');
  expect(chooser).not.toHaveAttribute('open');
  expect(container.querySelector('.chart-focused')).toBeInTheDocument();
  const palaceSelect = screen.getByRole('combobox', { name: 'Cung đang xem' });
  const initial = palaceSelect.value;
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo' }));
  expect(palaceSelect.value).not.toBe(initial);
  await user.click(screen.getByRole('button', { name: 'Cung trước' }));
  expect(palaceSelect).toHaveValue(initial);
  expect(chooser).not.toHaveAttribute('open');
});

it('keeps the star inspector one direct action from palace selection, general knowledge on request, and fails closed on withheld content', async () => {
  const user = userEvent.setup();
  const { container } = show();
  const origin = screen.getByRole('button', { name: 'Tử Vi' });
  await user.click(origin);
  const dialog = screen.getByRole('dialog', { name: 'Tử Vi' });
  expect(dialog).not.toHaveAttribute('aria-modal', 'true');
  const heading = within(dialog).getByRole('heading', { name: 'Tử Vi' });
  expect(heading).toHaveFocus();
  expect(fireEvent.keyDown(heading, { key: 'Tab', code: 'Tab' })).toBe(true);
  expect(fetch.mock.calls.filter(([url]) => url.endsWith('/api/stars/tu_vi'))).toHaveLength(0);
  await user.click(within(dialog).getByRole('button', { name: /Kiến thức chung về sao/ }));
  expect(await within(dialog).findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  heading.focus();
  expect(document.body).not.toHaveTextContent('SECRET_UNRELEASED_TEST_CONTENT');
  expect(container.querySelector('[data-position="1"]')).toHaveClass('is-selected');
  expect(document.body.style.overflow).not.toBe('hidden');
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(origin).toHaveFocus();
  expect(fetch.mock.calls.filter(([url]) => url.endsWith('/api/stars/tu_vi'))).toHaveLength(1);
});

it('keeps print and JSON direct chart actions with their original labels, handlers and chart payload', async () => {
  const user = userEvent.setup();
  const chartData = makeChart();
  const print = vi.spyOn(window, 'print').mockImplementation(() => {});
  const { container } = render(<TuViWorkspace chartData={chartData} userInfo={userInfo} />);
  const chartView = container.querySelector('.chart-view');
  const actions = chartView.querySelector('.chart-actions');
  expect(actions).toBeInTheDocument();
  expect(chartView.querySelector('.chart-scroll').compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(actions.compareDocumentPosition(chartView.querySelector('.evidence-panel')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(actions.closest('details, dialog')).toBeNull();
  const printButton = within(actions).getByRole('button', { name: 'In lá số', exact: true });
  const jsonButton = within(actions).getByRole('button', { name: 'Tải JSON', exact: true });
  expect([...actions.querySelectorAll('button')]).toEqual([printButton, jsonButton]);
  for (const button of [printButton, jsonButton]) {
    expect(button).toBeVisible();
    expect(button).toHaveClass('secondary-button');
  }
  await user.click(printButton);
  expect(print).toHaveBeenCalledOnce();
  await user.click(jsonButton);
  expect(downloadChartJson).toHaveBeenCalledOnce();
  expect(downloadChartJson).toHaveBeenCalledWith(chartData);
});
