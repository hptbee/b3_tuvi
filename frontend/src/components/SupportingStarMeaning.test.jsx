import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReleasedStarKnowledge } from './StarMeaningPanel';
import StarQuickView from './StarQuickView';
import TuViChart from './TuViChart';
import { createStarKnowledgeClient, normalizeSupportingStarKnowledge } from '../tuvi/starKnowledge';
import { UNVERIFIED_SOURCE_NOTE } from '../tuvi/publicProvenance';

// Synthetic engineering fixtures: placeholder prose and labels only. They are
// not research text, not traditional knowledge and not a release of any star.
const SCHEMA = 'b3.public-supporting-star-knowledge/1';
const star = { key: 'kd', starId: 'kinh_duong', name: 'Kình Dương', list: 'bad', category: 'phu_tinh', element: null };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí', isMenh: true, stars: [star] };
const emptyReleased = Object.freeze({ status: 'available', availability: 'none_released', palaces: Object.freeze([]) });
const TITLES = ['Tổng quan', 'Ý nghĩa cát', 'Ý nghĩa hung', 'Điều kiện và tương tác', 'Khác biệt nguồn', 'Giới hạn'];
const KEYS = ['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations'];
const envelope = (state = 'withheld', starId = 'kinh_duong', displayName = 'Kình Dương') => ({
  schema: SCHEMA, starId, displayName, scope: 'general', publication: { state, audience: 'public' } });
const released = () => ({
  ...envelope('released'), provenance: { sourceAuthentication: 'authenticated' }, contentVersion: 'supporting-stars-v1',
  content: {
    sections: KEYS.map((key, index) => ({ key, titleVi: TITLES[index], paragraphs: [`SYN_${key.toUpperCase()} đoạn giả lập.`] })),
    facts: {
      classification: { value: 'sat_tinh', groupVi: 'Nhóm giả lập', disputed: true },
      aliases: ['Tên giả lập'],
      attributes: { element: { valuesVi: ['Kim'], disputed: false } },
      themes: [
        { key: 'good_a', labelVi: 'SYN_GOOD_A', polarity: 'favourable', conditional: false, disputed: false },
        { key: 'bad_a', labelVi: 'SYN_BAD_A', polarity: 'unfavourable', conditional: true, disputed: false },
        { key: 'bad_b', labelVi: 'SYN_BAD_B', polarity: 'unfavourable', conditional: false, disputed: true },
        { key: 'neutral_a', labelVi: 'SYN_NEUTRAL_A', polarity: 'neutral', conditional: true, disputed: true }
      ]
    }
  }
});
const record = () => normalizeSupportingStarKnowledge(released(), 'kinh_duong').record;
const response = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

it('shows unverified supporting provenance once and preserves favourable, adverse, conditional and disputed text', () => {
  const body = { ...released(), provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE } };
  render(<ReleasedStarKnowledge star={star} knowledge={normalizeSupportingStarKnowledge(body, 'kinh_duong')} />);
  expect(screen.getAllByText(UNVERIFIED_SOURCE_NOTE)).toHaveLength(1);
  for (const section of body.content.sections) for (const paragraph of section.paragraphs) expect(screen.getByText(paragraph)).toBeVisible();
  expect(screen.getByText('SYN_BAD_A (có điều kiện)')).toBeVisible();
  expect(screen.getByText('SYN_BAD_B (các nguồn ghi khác nhau)')).toBeVisible();
});

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value() { this.setAttribute('open', ''); this.querySelector('button')?.focus(); } },
    close: { configurable: true, value() { this.removeAttribute('open'); } }
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('shows only chart structure and the concise withheld message for a withheld supporting star', async () => {
  const user = userEvent.setup();
  render(<StarQuickView star={star} palace={palace} client={{ load: vi.fn(async () => ({ status: 'withheld' })) }} releasedChartResource={emptyReleased} />);
  expect(screen.getByText(/Phụ tinh/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
  expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(document.body.textContent).not.toMatch(/Sát tinh|Phân loại theo nguồn|Chủ đề/);
});

it('renders every released section, both polarities and the dispute/condition labels as text', () => {
  const { container } = render(<ReleasedStarKnowledge star={star} knowledge={{ status: 'available', record: record() }} />);
  expect(screen.getByText('Kiến thức chung về sao theo truyền thống, không phải nhận định về người có lá số này.')).toBeVisible();
  expect(screen.getByText(/^Sát tinh · Nhóm giả lập/)).toBeVisible();
  expect(screen.getByText('Các nguồn ghi khác nhau')).toBeVisible();
  expect(screen.getByText('Kim')).toBeVisible();
  expect(screen.getByText('Tên giả lập')).toBeVisible();
  expect([...container.querySelectorAll('h5')].map(node => node.textContent)).toEqual([...TITLES, 'Chủ đề theo nguồn']);
  KEYS.forEach(key => expect(within(screen.getByRole('region', { name: TITLES[KEYS.indexOf(key)] }))
    .getByText(`SYN_${key.toUpperCase()} đoạn giả lập.`)).toBeVisible());
  const favourable = screen.getByRole('list', { name: 'Chủ đề cát' });
  const unfavourable = screen.getByRole('list', { name: 'Chủ đề hung' });
  const neutral = screen.getByRole('list', { name: 'Chủ đề trung tính' });
  expect(within(favourable).getAllByRole('listitem').map(item => item.textContent)).toEqual(['SYN_GOOD_A']);
  expect(within(unfavourable).getAllByRole('listitem').map(item => item.textContent))
    .toEqual(['SYN_BAD_A (có điều kiện)', 'SYN_BAD_B (các nguồn ghi khác nhau)']);
  expect(within(neutral).getByRole('listitem')).toHaveTextContent('SYN_NEUTRAL_A (có điều kiện; các nguồn ghi khác nhau)');
  expect(container.querySelector('[data-polarity="favourable"]')).not.toBe(container.querySelector('[data-polarity="unfavourable"]'));
});

it('renders markup-like normalized text as escaped text, never HTML', () => {
  const value = record();
  const unsafe = { ...value, sections: value.sections.map((section, index) => index === 0
    ? { ...section, paragraphs: ['<img src=x onerror=alert(1)>'] } : section) };
  const { container } = render(<ReleasedStarKnowledge star={star} knowledge={{ status: 'available', record: unsafe }} />);
  expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeVisible();
  expect(container.querySelector('img')).toBeNull();
});

it.each([
  ['a main-star record', () => ({ starId: 'kinh_duong', displayName: 'Kình Dương', scope: 'general', publiclyReleased: true, provenance: { sourceAuthentication: 'authenticated' }, paragraphs: ['SYN_LEAK'] })],
  ['another supporting star', () => ({ ...record(), starId: 'da_la', displayName: 'Đà La' })],
  ['an unreleased record', () => ({ ...record(), publiclyReleased: false })],
  ['a renamed section', () => ({ ...record(), sections: record().sections.map(section => ({ ...section, titleVi: 'SYN_LEAK' })) })],
  ['an unknown polarity', () => ({ ...record(), themes: [{ ...record().themes[0], polarity: 'cautionary' }] })]
])('fails closed on %s', (_, value) => {
  const { container } = render(<ReleasedStarKnowledge star={star} knowledge={{ status: 'available', record: value() }} />);
  expect(container).toBeEmptyDOMElement();
  expect(document.body.textContent).not.toMatch(/SYN_/);
});

it('never renders a supporting record for a main star', () => {
  const main = { key: 'tv', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh' };
  const { container } = render(<ReleasedStarKnowledge star={main} knowledge={{ status: 'available', record: { ...record(), starId: 'tu_vi', displayName: 'Tử Vi' } }} />);
  expect(container).toBeEmptyDOMElement();
  expect(document.body.textContent).not.toMatch(/SYN_/);
});

it('requests the supporting route through StarQuickView and fails closed on an invalid body', async () => {
  const user = userEvent.setup();
  const body = released();
  body.content.facts.themes[0].polarity = 'cautionary';
  const fetcher = vi.fn(async () => response(body));
  const client = createStarKnowledgeClient({ fetcher, endpointForStar: id => `/fixture-main/${id}`,
    endpointForSupportingStar: id => `/fixture-supporting/${id}` });
  render(<StarQuickView star={star} palace={palace} client={client} releasedChartResource={emptyReleased} />);
  await user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));
  expect(await screen.findByText('Thông tin sao tạm chưa khả dụng.')).toBeVisible();
  expect(fetcher.mock.calls.map(call => call[0])).toEqual(['/fixture-supporting/kinh_duong']);
  expect(document.body.textContent).not.toMatch(/SYN_/);
});

it('renders released synthetic content through StarQuickView and reuses the view-local cache', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn(async () => response(released()));
  const client = createStarKnowledgeClient({ fetcher, endpointForSupportingStar: id => `/fixture-supporting/${id}` });
  render(<StarQuickView star={star} palace={palace} client={client} releasedChartResource={emptyReleased} />);
  const action = screen.getByRole('button', { name: /Kiến thức chung về sao/ });
  await user.click(action);
  expect(await screen.findByText('SYN_UNFAVOURABLE đoạn giả lập.')).toBeInTheDocument();
  await user.click(action);
  await user.click(action);
  expect(await screen.findByText('SYN_OVERVIEW đoạn giả lập.')).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(1);
});

// Chart with a normalized supporting star; an alias-like label on a mismatched id stays unsupported.
const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, {
  cungName: index === 0 ? 'MỆNH' : `CUNG ${index + 1}`, chiName: `Chi ${index + 1}`,
  majorStars: index === 0 ? ['Tử Vi (M)'] : [], goodStars: [], badStars: index === 0 ? ['Kình Dương', 'Hóa Tinh'] : []
}]));
const normalizedChart = { ok: true, palaces: [{ id: '1', stars: [
  { instanceId: 'tv', starId: 'tu_vi', canonicalName: 'Tử Vi', displayName: 'Tử Vi (M)', list: 'major', category: 'chinh_tinh', brightness: 'M' },
  { instanceId: 'kd', starId: 'kinh_duong', canonicalName: 'Kình Dương', displayName: 'Kình Dương', list: 'bad', category: 'phu_tinh' },
  { instanceId: 'alias', starId: 'hoa_tinh', canonicalName: 'Hóa Tinh', displayName: 'Hóa Tinh', list: 'bad', category: 'phu_tinh' }
] }] };

it('opens supporting knowledge directly with Escape and focus order preserved', async () => {
  const user = userEvent.setup();
  vi.stubGlobal('fetch', vi.fn(async url => {
    if (!url.endsWith('/api/supporting-stars/kinh_duong')) throw new Error(`Unexpected endpoint ${url}`);
    return response(envelope());
  }));
  const view = render(<TuViChart tuviInfo={{ menh: 1, boxes }} normalizedChart={normalizedChart} />);
  const chartStar = view.container.querySelector('[data-position="1"] .minor-star');
  await user.click(chartStar);
  const selection = view.container.querySelector('.palace-box.is-selected');
  const panel = screen.getByRole('dialog', { name: 'Kình Dương' });
  expect(panel.querySelector('h2')).toHaveFocus();
  expect(fetch).not.toHaveBeenCalled();
  await user.click(within(panel).getByRole('button', { name: /Kiến thức chung về sao/ }));
  expect(await within(panel).findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  expect(view.container.querySelector('.palace-box.is-selected')).toBe(selection);
  panel.querySelector('h2').focus();
  fireEvent.keyDown(panel.querySelector('h2'), { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(chartStar).toHaveFocus();
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('does not name-match an alias-like chart label into another star and sends no request', async () => {
  const user = userEvent.setup();
  vi.stubGlobal('fetch', vi.fn());
  const view = render(<TuViChart tuviInfo={{ menh: 1, boxes }} normalizedChart={normalizedChart} />);
  await user.click(view.container.querySelectorAll('[data-position="1"] .minor-star')[1]);
  expect(within(screen.getByRole('dialog', { name: 'Hóa Tinh' })).queryByRole('button', { name: /Kiến thức chung về sao/ })).not.toBeInTheDocument();
  expect(screen.getByRole('dialog', { name: 'Hóa Tinh' })).toHaveTextContent('Sao này chưa có trong thư viện ý nghĩa.');
  expect(fetch).not.toHaveBeenCalled();
});

it('keeps main stars on the main route in the same chart', async () => {
  const user = userEvent.setup();
  vi.stubGlobal('fetch', vi.fn(async () => response({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi',
    scope: 'general', publication: { state: 'withheld', audience: 'public' } })));
  const view = render(<TuViChart tuviInfo={{ menh: 1, boxes }} normalizedChart={normalizedChart} />);
  await user.click(view.container.querySelector('[data-position="1"] .major-star'));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Kiến thức chung về sao/ }));
  expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(fetch.mock.calls.map(call => call[0])).toEqual([expect.stringMatching(/\/api\/stars\/tu_vi$/)]);
});
