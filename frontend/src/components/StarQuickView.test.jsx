import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';
import { UNVERIFIED_SOURCE_NOTE } from '../tuvi/publicProvenance';

const star = { key: '1:tv', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', brightness: 'M', brightnessLabel: 'Miếu', element: 'Thổ' };
const other = { ...star, key: '1:co', starId: 'thien_co', name: 'Thiên Cơ' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí' };
const envelope = (state = 'released', paragraphs = ['SYN first paragraph; only under its stated condition.', 'SYN second paragraph and limits.'], selected = star) => ({
  schema: 'b3.public-star-knowledge/1', starId: selected.starId, displayName: selected.name, scope: 'general',
  publication: { state, audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs }
});
const response = (body, status = 200) => new Response(JSON.stringify(body), { status });
const setupClient = fetcher => createStarKnowledgeClient({ fetcher, endpointForStar: id => `/synthetic/${id}`, endpointForSupportingStar: id => `/synthetic-supporting/${id}` });

it('shows the exact unverified disclosure once in preview and full reading, then clears it on star switch', async () => {
  const user = userEvent.setup();
  const client = setupClient(async () => response({ ...envelope(), provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE } }));
  const view = render(<StarQuickView star={star} palace={palace} client={client} />);
  expect(await screen.findByText(UNVERIFIED_SOURCE_NOTE)).toBeVisible();
  expect(screen.getAllByText(UNVERIFIED_SOURCE_NOTE)).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /Đọc chi tiết/ }));
  expect(screen.getAllByText(UNVERIFIED_SOURCE_NOTE)).toHaveLength(1);
  envelope().content.paragraphs.forEach(text => expect(screen.getByText(text)).toBeVisible());
  view.rerender(<StarQuickView star={other} palace={palace} client={client} />);
  expect(screen.queryByText(UNVERIFIED_SOURCE_NOTE)).not.toBeInTheDocument();
});

it('fetches immediately and keeps an exact released paragraph compact until full reading is requested', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn(async () => response(envelope()));
  const { container } = render(<StarQuickView star={star} palace={palace} client={setupClient(fetcher)} />);
  expect(await screen.findByText(envelope().content.paragraphs[0])).toBeVisible();
  expect(fetcher.mock.calls[0][0]).toBe('/synthetic/tu_vi');
  expect(container.querySelector('.star-quick-preview').textContent).toBe(envelope().content.paragraphs[0]);
  expect(screen.queryByText(envelope().content.paragraphs[1])).not.toBeInTheDocument();
  expect(screen.getByText(/Kiến thức chung về sao. Đọc đầy đủ điều kiện/)).toBeVisible();
  expect(screen.getByText('Miếu (M)')).toBeVisible();
  expect(screen.getByText('Thổ')).toBeVisible();
  await user.click(screen.getByRole('button', { name: /Đọc chi tiết/ }));
  envelope().content.paragraphs.forEach(paragraph => expect(screen.getByText(paragraph).textContent).toBe(paragraph));
  expect(container.querySelectorAll('.star-quick-preview')).toHaveLength(0);
});

it('preserves a long qualifying paragraph whole rather than clipping a preview', async () => {
  const paragraph = 'SYN long paragraph. '.repeat(60) + 'SYN essential final limitation.';
  const user = userEvent.setup();
  render(<StarQuickView star={star} palace={palace} client={setupClient(async () => response(envelope('released', [paragraph])))} />);
  expect(await screen.findByText('Đã có nội dung. Mở phần chi tiết để đọc trọn vẹn.')).toBeVisible();
  expect(screen.queryByText(paragraph)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Đọc chi tiết/ }));
  expect(screen.getByText(paragraph).textContent).toBe(paragraph);
});

it.each([
  ['withheld', () => envelope('withheld'), 'Nội dung ý nghĩa sao này đang được hoàn thiện.'],
  ['wrong identity', () => envelope('released', ['SYN PRIVATE'], other), 'Thông tin sao tạm chưa khả dụng.'],
  ['malformed prose', () => envelope('released', [null]), 'Thông tin sao tạm chưa khả dụng.'],
  ['non-public', () => ({ ...envelope(), publication: { state: 'released', audience: 'private' } }), 'Thông tin sao tạm chưa khả dụng.']
])('fails closed for %s without fabricated reading', async (_, body, message) => {
  render(<StarQuickView star={star} palace={palace} client={setupClient(async () => response(body()))} />);
  expect(await screen.findByText(message)).toBeVisible();
  expect(document.body.textContent).not.toContain('SYN');
  expect(screen.queryByRole('button', { name: /Đọc chi tiết|Thử lại/ })).not.toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/Luận giải cá nhân|Quan hệ cung/);
});

it('does not request an unsupported star', async () => {
  const fetcher = vi.fn();
  render(<StarQuickView star={{ key: 'unknown', name: 'Unknown', starId: 'unknown' }} palace={palace} client={setupClient(fetcher)} />);
  expect(screen.getByRole('status')).toHaveTextContent('Sao này chưa có trong thư viện ý nghĩa.');
  await act(async () => {});
  expect(fetcher).not.toHaveBeenCalled();
});

it('aborts old requests and never exposes their late result after selection changes', async () => {
  let finish;
  const fetcher = vi.fn(url => url.endsWith('tu_vi') ? new Promise(resolve => { finish = resolve; }) : Promise.resolve(response(envelope('withheld', [], other))));
  const client = setupClient(fetcher);
  const { rerender } = render(<StarQuickView star={star} palace={palace} client={client} />);
  await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
  const signal = fetcher.mock.calls[0][1].signal;
  rerender(<StarQuickView star={other} palace={palace} client={client} />);
  expect(screen.getByRole('status')).toHaveTextContent('Đang tải ý nghĩa sao');
  expect(signal.aborted).toBe(true);
  await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.');
  await act(async () => finish(response(envelope())));
  expect(document.body.textContent).not.toContain('SYN');
});

it('resets expansion synchronously for the same public star in another palace and reuses validated cache', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn(async () => response(envelope()));
  const client = setupClient(fetcher);
  const { rerender } = render(<StarQuickView star={star} palace={palace} client={client} />);
  await user.click(await screen.findByRole('button', { name: /Đọc chi tiết/ }));
  expect(screen.getByText(envelope().content.paragraphs[1])).toBeVisible();
  rerender(<StarQuickView star={{ ...star, key: '2:tv' }} palace={{ ...palace, id: 2 }} client={client} />);
  expect(screen.queryByText(envelope().content.paragraphs[1])).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Đọc chi tiết/ })).toHaveAttribute('aria-expanded', 'false');
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('collapses full reading with Escape before propagating the next Escape to the inspector', async () => {
  const user = userEvent.setup();
  const parent = vi.fn();
  render(<div onKeyDown={parent}><StarQuickView star={star} palace={palace} client={setupClient(async () => response(envelope()))} /></div>);
  await user.click(await screen.findByRole('button', { name: /Đọc chi tiết/ }));
  await user.keyboard('{Escape}');
  expect(parent).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: /Đọc chi tiết/ })).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(parent).toHaveBeenCalledTimes(1);
});

it.each([429, 500])('retries HTTP %s while preserving keyboard focus', async status => {
  const user = userEvent.setup();
  const fetcher = vi.fn().mockResolvedValueOnce(response({}, status)).mockResolvedValueOnce(response(envelope('withheld')));
  render(<StarQuickView star={star} palace={palace} client={setupClient(fetcher)} />);
  await user.click(await screen.findByRole('button', { name: 'Thử lại' }));
  expect(screen.getByRole('heading', { name: 'Ý nghĩa' })).toHaveFocus();
  expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it('keeps all supporting sections and qualified negative themes available in full reading', async () => {
  const keys = ['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations'];
  const titles = ['Tổng quan', 'Ý nghĩa cát', 'Ý nghĩa hung', 'Điều kiện và tương tác', 'Khác biệt nguồn', 'Giới hạn'];
  const supporting = { ...star, key: '1:kd', starId: 'kinh_duong', name: 'Kình Dương', category: 'phu_tinh', list: 'bad' };
  const body = { schema: 'b3.public-supporting-star-knowledge/1', starId: 'kinh_duong', displayName: 'Kình Dương', scope: 'general', publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, contentVersion: 'supporting-stars-v1', content: {
    sections: keys.map((key, index) => ({ key, titleVi: titles[index], paragraphs: [`SYN_${key} exact paragraph.`] })),
    facts: { classification: { value: 'sat_tinh', groupVi: null, disputed: true }, aliases: [], attributes: {}, themes: [{ key: 'negative', labelVi: 'SYN negative theme', polarity: 'unfavourable', conditional: true, disputed: true }] }
  } };
  const user = userEvent.setup();
  render(<StarQuickView star={supporting} palace={palace} client={setupClient(async () => response(body))} />);
  expect(await screen.findByText('SYN_overview exact paragraph.')).toBeVisible();
  expect(screen.queryByText('SYN_unfavourable exact paragraph.')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Đọc chi tiết/ }));
  keys.forEach(key => {
    const paragraph = screen.getByText(`SYN_${key} exact paragraph.`);
    const section = paragraph.closest('details');
    expect(section).not.toBeNull();
    fireEvent.click(section.querySelector('summary'));
    section.open = true;
    expect(paragraph).toBeVisible();
  });
  const theme = screen.getByText(/SYN negative theme/);
  theme.closest('details').open = true;
  expect(theme).toBeVisible();
  expect(theme).toHaveTextContent('SYN negative theme (có điều kiện; các nguồn ghi khác nhau)');
});


it('shows only matched structural links on demand and preserves highlight toggles and Tứ Hóa facts', async () => {
  const user = userEvent.setup();
  const highlight = vi.fn();
  const formations = [
    { id: 'match', name: 'SYN matched structure', placements: [{ starId: 'tu_vi', palaces: [1] }] },
    { id: 'other', name: 'SYN other structure', placements: [{ starId: 'thien_co', palaces: [1] }] }
  ];
  const client = setupClient(async () => response(envelope('withheld')));
  const props = { star, palace: { ...palace, stars: [{ name: 'Hóa Khoa', tuHoa: { sourceStarId: 'tu_vi', samePalace: true } }] }, client, formations, onHighlightFormation: highlight };
  const { rerender } = render(<StarQuickView {...props} />);
  expect(screen.getByText('Mang Hóa Khoa (cùng cung)')).toBeVisible();
  expect(screen.queryByText('SYN other structure')).not.toBeInTheDocument();
  const summary = screen.getByText('Liên hệ trên lá số');
  expect(summary.closest('details')).not.toHaveAttribute('open');
  await user.click(summary);
  await user.click(screen.getByRole('button', { name: 'Đánh dấu cách cục SYN matched structure' }));
  expect(highlight).toHaveBeenLastCalledWith('match');
  rerender(<StarQuickView {...props} highlightedFormationId="match" />);
  await user.click(screen.getByRole('button', { name: 'Đánh dấu cách cục SYN matched structure' }));
  expect(highlight).toHaveBeenLastCalledWith(null);
});
