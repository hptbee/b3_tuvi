import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach } from 'vitest';
import TuViChart from './TuViChart';

const chart = () => ({ boxes: Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 0 ? 'MỆNH' : index === 1 ? 'TÀI BẠCH' : `Cung ${index + 1}`, majorStars: index === 0 ? ['Tử Vi'] : index === 1 ? ['Thiên Cơ'] : [],
  goodStars: [], badStars: [], fullCanChi: 'Giáp Tý', chiName: 'Tý', daiHan: 22, trangSinh: 'Tràng Sinh', thang: 1
}])) });
const meaning = (text, { kind = 'GENERAL_STAR_MEANING', palace = 'MỆNH', resolved = 'Mệnh', scope = kind === 'PALACE_REFERENCE_MEANING' ? 'palace_reference' : kind === 'PALACE_SPECIFIC_MEANING' ? 'star_in_palace' : 'star_general' } = {}) => ({
  text, meta: { responseSchema: 'b3.meaning-response/2', kind, entryScope: kind === 'UNAVAILABLE' ? null : scope, requestedPalace: palace, resolvedPalace: resolved, palaceSpecific: kind === 'PALACE_SPECIFIC_MEANING',
    ...Object.fromEntries(Object.entries({ verificationStatus: 'legacy_unverified', releaseChannel: 'legacy_public_reference', contentSchema: `b3.legacy-${kind === 'PALACE_REFERENCE_MEANING' ? 'palace' : 'star'}-meanings/1`, contentVersion: 1, contentOrigin: 'legacy_application_seed', expertVerified: false, sourceReview: 'not_executed' }).map(([key, value]) => [key, kind === 'UNAVAILABLE' ? null : value])) }
});
const palaceMeaning = (text, palace = 'MỆNH', resolved = 'Mệnh') => ({ items: [{ title: resolved, ...meaning(text, { kind: text === null ? 'UNAVAILABLE' : 'PALACE_REFERENCE_MEANING', palace, resolved }) }], meta: { responseSchema: 'b3.meaning-response/2', requestedPalace: palace } });
const success = body => ({ ok: true, json: async () => body });
const show = info => render(<TuViChart tuviInfo={info || chart()} lunarInfo={null} userInfo={{ hour: 8 }} />);
const star = () => screen.getByRole('button', { name: 'Tử Vi', exact: true });
const palace = () => screen.getByRole('button', { name: /^MỆNH/ });
const nativeShow = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
const nativeClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');

beforeEach(() => {
  // jsdom lacks native modal methods; browser tests verify containment and Escape.
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); this.querySelector('button')?.focus(); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
});
afterEach(() => {
  cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks();
  for (const [name, descriptor] of [['showModal', nativeShow], ['close', nativeClose]]) {
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, name, descriptor);
    else delete HTMLDialogElement.prototype[name];
  }
});

it('opens loading immediately, cancels on close and cannot reopen from its delayed result', async () => {
  let finish;
  const fetch = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); show();
  const origin = star();
  await user.click(origin);
  expect(screen.getByRole('dialog', { name: 'Sao Tử Vi' })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Đang tải thông tin');
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  expect(origin).toHaveFocus();
  await act(async () => { finish(success({ text: 'Old result' })); });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it.each([
  ['star', success({ text: { private: 'do not render' } })],
  ['star', { ok: false, json: async () => ({ error: 'Private Name 1990' }) }],
  ['palace', success({ error: 'do not map' })],
  ['palace', success([{ title: 'Mệnh', desc: {} }])],
  ['palace', { ok: true, json: async () => { throw new SyntaxError('Private JSON'); } }]
])('rejects malformed or failed %s details without crashing the chart', async (kind, response) => {
  vi.stubGlobal('fetch', vi.fn(async () => response));
  const user = userEvent.setup(); show();
  await user.click(kind === 'star' ? star() : palace());
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load this information. Please try again.');
  expect(document.body.textContent).not.toContain('Private');
  expect(screen.getByRole('button', { name: 'Thiên Cơ' })).toBeInTheDocument();
});

it('retries the same detail and keeps focus on a stable dialog heading', async () => {
  const fetch = vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce(success(meaning('Existing lookup content')));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); show();
  await user.click(star());
  await screen.findByRole('alert');
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Existing lookup content')).toBeVisible();
  expect(fetch.mock.calls[1][0]).toBe(fetch.mock.calls[0][0]);
  expect(screen.getByRole('heading', { name: 'Sao Tử Vi' })).toHaveFocus();
});

it('renders a valid palace list and handles native cancellation with focus restoration', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(palaceMeaning('Existing palace content'))));
  const user = userEvent.setup(); show();
  const origin = palace();
  await user.click(origin);
  await screen.findByText('Existing palace content');
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(origin).toHaveFocus();
});

it('ignores an older selection after a new one has completed', async () => {
  let finish;
  const fetch = vi.fn().mockImplementationOnce(() => new Promise(resolve => { finish = resolve; })).mockResolvedValueOnce(success(meaning('Latest result', { palace: 'TÀI BẠCH', resolved: 'Tài Bạch' })));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); show();
  await user.click(star());
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  await user.click(screen.getByRole('button', { name: 'Thiên Cơ' }));
  await screen.findByText('Latest result');
  await act(async () => { finish(success({ text: 'Stale result' })); });
  expect(screen.getByRole('dialog', { name: 'Sao Thiên Cơ' })).toBeVisible();
  expect(screen.queryByText('Stale result')).not.toBeInTheDocument();
});

it('aborts and hides details when the committed chart changes or the component unmounts', async () => {
  let finish;
  const fetch = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  const view = show();
  await user.click(star());
  view.rerender(<TuViChart tuviInfo={chart()} lunarInfo={null} userInfo={{ hour: 10 }} />);
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  await act(async () => { finish(success({ text: 'Earlier chart' })); });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(star());
  view.unmount();
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
  await act(async () => { finish(success({ text: 'After unmount' })); });
});

it.each([['star', meaning(null, { kind: 'UNAVAILABLE' })], ['palace', palaceMeaning(null)]])('explains empty %s lookup content', async (kind, body) => {
  vi.stubGlobal('fetch', vi.fn(async () => success(body)));
  const user = userEvent.setup(); show();
  await user.click(kind === 'star' ? star() : palace());
  expect(await screen.findByText('Chưa có nội dung tra cứu phù hợp trong tài liệu tham khảo hiện có.')).toBeVisible();
});

it('preserves traditional palace geometry and offers a single reusable focused view', async () => {
  const user = userEvent.setup();
  const { container } = show();
  expect([...container.querySelectorAll('[data-position]')].map(node => Number(node.dataset.position)))
    .toEqual([6, 7, 8, 9, 5, 10, 4, 11, 3, 2, 1, 12]);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '1');
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo' }));
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' })).toHaveValue('12');
  await user.click(screen.getByRole('button', { name: 'Cung tiếp theo' }));
  expect(screen.getByRole('combobox', { name: 'Cung đang xem' })).toHaveValue('6');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Cung đang xem' }), '2');
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '2');
  await user.click(screen.getByRole('button', { name: 'Toàn bộ 12 cung' }));
  expect(container.querySelectorAll('.palace-box')).toHaveLength(12);
  expect(container.querySelector('.chart-focused')).toBeNull();
});

it('defaults small screens to focused reading and restores background scrolling after close', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('fetch', vi.fn(async () => success(meaning('General historical reference'))));
  const user = userEvent.setup();
  const { container } = show();
  expect(screen.getByRole('button', { name: 'Đọc từng cung' })).toHaveAttribute('aria-pressed', 'true');
  document.body.style.overflow = 'auto';
  await user.click(star());
  expect(document.body.style.overflow).toBe('hidden');
  expect(container.querySelector('[data-position="1"]')).toHaveClass('is-selected');
  expect(screen.getByText(/Thông tin tra cứu chung/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(document.body.style.overflow).toBe('auto');
  document.body.style.overflow = '';
});

it('starts with the natal Mệnh even when it is also labeled Thân', async () => {
  const info = chart();
  info.menh = 7;
  info.boxes[7].cungName = 'MỆNH / THÂN';
  const user = userEvent.setup();
  const { container } = show(info);
  await user.click(screen.getByRole('button', { name: 'Đọc từng cung' }));
  expect(container.querySelector('.chart-focused .is-focused')).toHaveAttribute('data-position', '7');
});

it('labels general reference honestly, uses V2 and leaves its text unchanged', async () => {
  const text = 'Nội dung sao nguyên gốc.';
  const fetch = vi.fn(async () => success(meaning(text)));
  vi.stubGlobal('fetch', fetch); const user = userEvent.setup(); show(); await user.click(star());
  expect(await screen.findByRole('heading', { name: 'Ý nghĩa chung của sao' })).toBeVisible();
  expect(screen.getByText(/không dành riêng cho cung đang chọn/)).toBeVisible();
  expect(screen.getByText(text)).toBeVisible();
  expect(screen.getByText('Nội dung tham khảo — chưa được xác minh nguồn độc lập')).toBeVisible();
  expect(screen.queryByText(/^Tại cung/)).not.toBeInTheDocument();
  expect(fetch.mock.calls[0][0]).toContain('/api/meanings/v2/star/');
});

it('uses a palace heading only for explicitly scoped legacy content', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(meaning('Nội dung cung.', { kind: 'PALACE_SPECIFIC_MEANING' }))));
  const user = userEvent.setup(); show(); await user.click(star());
  expect(await screen.findByRole('heading', { name: 'Ý nghĩa sao tại cung Mệnh' })).toBeVisible();
  expect(screen.queryByText(/không dành riêng/)).not.toBeInTheDocument();
});

it.each([
  ['escalated verification', data => { data.meta.verificationStatus = 'verified'; }],
  ['claimed expert review', data => { data.meta.expertVerified = true; }],
  ['research channel', data => { data.meta.releaseChannel = 'research'; }],
  ['wrong selected palace', data => { data.meta.requestedPalace = 'TÀI BẠCH'; }],
  ['wrong resolved palace', data => { data.meta.resolvedPalace = 'Tài Bạch'; }],
  ['inconsistent scope', data => { data.meta.palaceSpecific = true; }],
  ['future content version', data => { data.meta.contentVersion = 2; }],
  ['extra research field', data => { data.research = 'Secret'; }],
  ['oversized text', data => { data.text = 'x'.repeat(50_001); }]
])('rejects %s rather than presenting an approval or falling back to V1', async (_, mutate) => {
  const data = meaning('Should not appear'); mutate(data);
  const fetch = vi.fn(async () => success(data)); vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); show(); await user.click(star());
  expect(await screen.findByRole('alert')).toBeVisible();
  expect(screen.queryByText('Should not appear')).not.toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('preserves function palace then Thân reference order', async () => {
  const info = chart(); info.boxes[1].cungName = 'MỆNH / THÂN';
  const items = [palaceMeaning('Mệnh reference').items[0], palaceMeaning('Thân reference', 'THÂN', 'Thân').items[0]].map(item => ({ ...item, meta: { ...item.meta, requestedPalace: 'MỆNH / THÂN' } }));
  vi.stubGlobal('fetch', vi.fn(async () => success({ items, meta: { responseSchema: 'b3.meaning-response/2', requestedPalace: 'MỆNH / THÂN' } })));
  const user = userEvent.setup(); show(info); await user.click(palace());
  expect(await screen.findByRole('heading', { name: 'Thông tin tham khảo về cung' })).toBeVisible();
  expect(screen.getAllByRole('heading', { level: 4 }).map(node => node.textContent)).toEqual(['Mệnh', 'Thân']);
});

it('does not assign verification metadata to unavailable content', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success(meaning(null, { kind: 'UNAVAILABLE' }))));
  const user = userEvent.setup(); show(); await user.click(star());
  expect(await screen.findByText(/Chưa có nội dung tra cứu phù hợp/)).toBeVisible();
  expect(screen.queryByText('Nội dung tham khảo — chưa được xác minh nguồn độc lập')).not.toBeInTheDocument();
});

it('rejects reversed combined palace items instead of mislabeling their scope', async () => {
  const info = chart(); info.boxes[1].cungName = 'MỆNH / THÂN';
  const items = [palaceMeaning('Thân reference', 'THÂN', 'Thân').items[0], palaceMeaning('Mệnh reference').items[0]].map(item => ({ ...item, meta: { ...item.meta, requestedPalace: 'MỆNH / THÂN' } }));
  vi.stubGlobal('fetch', vi.fn(async () => success({ items, meta: { responseSchema: 'b3.meaning-response/2', requestedPalace: 'MỆNH / THÂN' } })));
  const user = userEvent.setup(); show(info); await user.click(palace());
  expect(await screen.findByRole('alert')).toBeVisible();
  expect(screen.queryByText('Thân reference')).not.toBeInTheDocument();
});

it('accepts normalized Vietnamese context without changing original text', async () => {
  const info = chart(); info.boxes[1].cungName = '  MỆNH  '.normalize('NFD');
  const original = 'Văn bản tiếng Việt: Ă Â Ê Ô Ơ Ư Đ.';
  vi.stubGlobal('fetch', vi.fn(async () => success(meaning(original))));
  const user = userEvent.setup(); show(info); await user.click(star());
  expect(await screen.findByText(original)).toBeVisible();
});


it.each(['star', 'palace'])('shows deliberate withholding for %s without retry or raw server text', async kind => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 403, json: async () => ({ code: 'INTERPRETATION_WITHHELD', error: 'PRIVATE-CLAIM-DO-NOT-SHOW' }) })));
  const user = userEvent.setup(); show();
  const origin = kind === 'star' ? star() : palace();
  await user.click(origin);
  expect(await screen.findByRole('heading', { name: 'Interpretation not available' })).toBeVisible();
  expect(screen.getByText(/You can still explore the chart/)).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
  expect(document.body.textContent).not.toContain('PRIVATE-CLAIM');
  await user.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  expect(origin).toHaveFocus();
});

it('shows a bounded quota hint and permits an explicit retry without exposing raw errors', async () => {
  const fetch = vi.fn().mockResolvedValueOnce({ ok: false, status: 429, headers: { get: () => '12' }, json: async () => ({ error: 'PRIVATE' }) }).mockResolvedValueOnce(success(meaning('Retained reference contract')));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); show(); await user.click(star());
  expect(await screen.findByRole('alert')).toHaveTextContent('Please wait 12 seconds');
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Retained reference contract')).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(2);
});
