import { openStarFilters, openViewOptions } from '../test/uxControls';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import TuViChart from './TuViChart';
import StarMeaningDisclosure from './StarMeaningDisclosure';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';

// Synthetic chart and public-contract content; not a domain or publication oracle.
const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 0 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`,
  majorStars: index === 0 ? ['Tử Vi (M)'] : [], goodStars: [], badStars: []
}]));
const info = { menh: 1, boxes };
const star = { key: 'tu_vi', starId: 'tu_vi', name: 'Tử Vi', list: 'major', brightness: 'M', brightnessLabel: 'Miếu' };
const palace = { id: 1, cungName: 'MỆNH', stars: [star] };
const chart = { palaces: { 1: palace } };
const released = {
  schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
  publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' },
  content: { paragraphs: ['Đoạn văn tổng quan giả lập chỉ dùng để kiểm thử.', 'Đoạn thứ hai giữ nguyên cấu trúc.'] }
};
const response = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); this.querySelector('button')?.focus(); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (!url.endsWith('/api/stars/tu_vi')) throw new Error(`Unexpected endpoint ${url}`);
    return response({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general', publication: { state: 'withheld', audience: 'public' } });
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
// General star knowledge is an optional reference inside the star inspector, loaded only when opened.
const openGeneral = (user, panel) => user.click(within(panel).getByRole('button', { name: /Kiến thức chung về sao/ }));

it('opens from a chart star while preserving selected star, formation and independently applied time context', async () => {
  const user = userEvent.setup();
  const props = { tuviInfo: info, formation: { id: 'fixture', name: 'Cấu trúc thử', palaceIds: [1] } };
  const view = render(<TuViChart {...props} />);
  await user.click(screen.getByRole('button', { name: 'Tử Vi (M)', exact: true }));
  const selection = view.container.querySelector('.palace-box.is-selected');
  view.rerender(<TuViChart {...props} timeFocus={{ id: 'dai_han_modern', palaceId: 7, label: 'Đại hạn', detail: 'mẫu' }} />);
  const panel = screen.getByRole('dialog', { name: 'Tử Vi' });
  expect(within(panel).getByRole('heading', { name: 'Tử Vi' })).toHaveFocus();
  expect(fetch).not.toHaveBeenCalled();
  await openGeneral(user, panel);
  expect(await within(panel).findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(view.container.querySelector('.palace-box.is-selected')).toBe(selection);
  expect(selection).toHaveClass('is-formation');
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused');
  await user.click(within(panel).getByRole('button', { name: 'Đóng thông tin' }));
  expect(screen.getByRole('button', { name: 'Tử Vi (M)', exact: true })).toHaveFocus();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toMatch(/\/api\/stars\/tu_vi$/);
});

it('uses existing search and consumes Escape in expanded reading before closing the single inspector', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => response(released)));
  const user = userEvent.setup();
  render(<TuViChart tuviInfo={info} />);
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  await user.type(await screen.findByRole('searchbox', { name: 'Tìm tên sao' }), 'tu vi');
  const result = screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH' });
  await user.click(result);
  const panel = screen.getByRole('dialog', { name: 'Tử Vi' });
  await openGeneral(user, panel);
  expect(await within(panel).findByText(released.content.paragraphs[1])).toBeVisible();
  fireEvent.keyDown(within(panel).getByRole('button', { name: /Kiến thức chung về sao/ }), { key: 'Escape' });
  expect(screen.getByRole('dialog')).toBeVisible();
  expect(within(panel).getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveFocus();
  expect(within(panel).queryByText(released.content.paragraphs[1])).toBeNull();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(result).toHaveFocus();
});

it('opens one inspector in continuous reading and removes stale knowledge on another selection', async () => {
  const user = userEvent.setup();
  const view = render(<TuViChart tuviInfo={info} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục' }));
  const reading = screen.getByRole('region', { name: 'Đọc cấu trúc lá số' });
  await user.click(within(reading).getByRole('button', { name: 'Tử Vi', exact: true }));
  const panel = screen.getByRole('dialog', { name: 'Tử Vi' });
  await openGeneral(user, panel);
  expect(await within(panel).findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Cung đang xem' }), '2');
  expect(screen.queryByRole('region', { name: 'Thông tin nhanh sao Tử Vi' })).toBeNull();
  expect(screen.queryByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeNull();
  expect(view.container.querySelector('.chart-mode-reading')).not.toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toMatch(/\/api\/stars\/tu_vi$/);
});

it('renders only validated released paragraphs and reuses their view-local cache after closing', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn(async () => response(released));
  const client = createStarKnowledgeClient({ fetcher, endpointForStar: id => `/api/public-star-fixture/${id}` });
  render(<StarMeaningDisclosure star={star} palace={palace} chart={chart} client={client} />);
  const action = screen.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi', exact: true });
  await user.click(action);
  expect(await screen.findByText(released.content.paragraphs[0])).toBeVisible();
  expect(screen.getByText(released.content.paragraphs[1])).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Luận giải cá nhân' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Đóng ý nghĩa sao' }));
  await user.click(action);
  expect(await screen.findByText(released.content.paragraphs[0])).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('keeps structural data visible through network failure, retry and forbidden poisoned content', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn().mockRejectedValueOnce(new TypeError('PRIVATE_NETWORK'))
    .mockResolvedValueOnce(response({ ...released, content: { paragraphs: ['PRIVATE_UNRELEASED'] } }, 403));
  const client = createStarKnowledgeClient({ fetcher, endpointForStar: id => `/api/public-star-fixture/${id}` });
  render(<StarMeaningDisclosure star={star} palace={palace} chart={chart} client={client} />);
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi', exact: true }));
  const retry = await screen.findByRole('button', { name: /Thử lại/ });
  expect(screen.getByText(/Miếu/)).toBeVisible();
  await user.click(retry);
  expect(await screen.findByText('Ý nghĩa tổng quan của sao này chưa được phát hành.')).toBeVisible();
  expect(document.body.textContent).not.toMatch(/PRIVATE_NETWORK|PRIVATE_UNRELEASED/);
});

it('ignores late results across A to B to A selection, including a transport that ignores cancellation', async () => {
  const user = userEvent.setup();
  const pending = [];
  const client = { load: vi.fn((starId, { signal }) => new Promise(resolve => pending.push({ starId, signal, resolve }))) };
  const second = { ...star, key: 'thien_co', starId: 'thien_co', name: 'Thiên Cơ' };
  const view = render(<StarMeaningDisclosure star={star} palace={palace} chart={chart} client={client} />);
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi', exact: true }));
  view.rerender(<StarMeaningDisclosure star={second} palace={palace} chart={chart} client={client} />);
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Thiên Cơ', exact: true }));
  view.rerender(<StarMeaningDisclosure star={star} palace={palace} chart={chart} client={client} />);
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi', exact: true }));
  expect(pending.map(item => item.starId)).toEqual(['tu_vi', 'thien_co', 'tu_vi']);
  expect(pending.slice(0, 2).every(item => item.signal.aborted)).toBe(true);
  const result = text => ({ status: 'available', record: { starId: 'tu_vi', displayName: 'Tử Vi',
    scope: 'general', publiclyReleased: true, provenance: { sourceAuthentication: 'authenticated' }, paragraphs: [text] } });
  await act(async () => { pending[2].resolve(result('CURRENT_SYNTHETIC')); });
  expect(screen.getByText('CURRENT_SYNTHETIC')).toBeVisible();
  await act(async () => {
    pending[1].resolve({ ...result('STALE_B'), record: { ...result('STALE_B').record, starId: 'thien_co', displayName: 'Thiên Cơ' } });
    pending[0].resolve(result('STALE_A'));
  });
  expect(screen.getByText('CURRENT_SYNTHETIC')).toBeVisible();
  expect(document.body.textContent).not.toMatch(/STALE_A|STALE_B/);
});


it('opens knowledge directly from the chart-scoped directory without clearing formation or independent time state', async () => {
  const user = userEvent.setup();
  const onClearTimeFocus = vi.fn();
  const props = { tuviInfo: info, onClearTimeFocus,
    formation: { id: 'fixture', name: 'Cấu trúc thử', palaceIds: [1] },
    timeFocus: { id: 'dai_han_modern', palaceId: 7, label: 'Đại hạn', detail: 'mẫu' } };
  const view = render(<TuViChart {...props} />);
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  expect(view.container.querySelector('.palace-box.is-selected')).toBeNull();
  const source = screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH', exact: true });
  await user.click(source);
  const panel = screen.getByRole('dialog', { name: 'Tử Vi' });
  expect(within(panel).getByRole('heading', { name: 'Tử Vi' })).toHaveFocus();
  await openGeneral(user, panel);
  expect(await within(panel).findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(view.container.querySelector('[data-position="1"]')).toHaveClass('is-selected', 'is-formation');
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused');
  expect(onClearTimeFocus).not.toHaveBeenCalled();
  await user.click(within(panel).getByRole('button', { name: 'Đóng thông tin' }));
  expect(source).toHaveFocus();
  expect(view.container.querySelector('[data-position="7"]')).toHaveClass('is-time-focused');
  expect(onClearTimeFocus).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toMatch(/\/api\/stars\/tu_vi$/);
});

it('uses the same direct knowledge action inline and discards it when changing charts', async () => {
  const user = userEvent.setup();
  const view = render(<TuViChart tuviInfo={info} />);
  await openViewOptions(user);
  await user.click(screen.getByRole('button', { name: 'Đọc liên tục' }));
  await user.click(screen.getByText('Tìm sao', { selector: 'summary' }));
  await openStarFilters(user);
  await user.click(screen.getByRole('button', { name: 'Danh mục chính tinh' }));
  await user.click(screen.getByRole('button', { name: 'Xem sao Tử Vi tại cung MỆNH', exact: true }));
  expect(screen.getByRole('region', { name: 'Đọc cấu trúc lá số' })).toBeVisible();
  const panel = screen.getByRole('dialog', { name: 'Tử Vi' });
  expect(within(panel).getByRole('heading', { name: 'Tử Vi' })).toHaveFocus();
  await openGeneral(user, panel);
  expect(await within(panel).findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  view.rerender(<TuViChart tuviInfo={{ ...info, boxes: { 2: { cungName: 'CUNG MỚI', majorStars: [], goodStars: [], badStars: [] } } }} />);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.queryByRole('region', { name: 'Thông tin nhanh sao Tử Vi' })).toBeNull();
  expect(view.container.querySelector('.is-selected')).toBeNull();
  expect(screen.getByRole('button', { name: 'Tất cả sao' })).toHaveAttribute('aria-pressed', 'true');
});
