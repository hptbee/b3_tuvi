import { cleanup, fireEvent, render as rtlRender, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PalaceDetails from './PalaceDetails';

// Advanced-content unit cases explicitly expand the optional group.
function render(element) {
  const view = rtlRender(element);
  fireEvent.click(screen.getByText('Liên hệ và vị trí', { selector: 'summary' }));
  return view;
}

const a = { key: 'a', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', tuHoa: null };
const b = { key: 'b', starId: 'thien_phu', name: 'Thiên Phủ', list: 'major', category: 'chinh_tinh', tuHoa: null };
const chart = { palaces: Object.fromEntries([1, 2, 5, 7, 9, 12].map(id => [id, { id, functionLabel: `Cung ${id}`, branchName: `Chi ${id}`, stars: id === 1 ? [a, b] : [], isMenh: id === 1, isThan: id === 7 }])) };
const analysis = { relations: { 1: { tamHop: [5, 9], xungChieu: 7, giap: [12, 2] } }, overlays: [] };
const formations = [
  { id: 'exact', name: 'Cách khớp sao', palaceIds: [1, 5], anchorPalaceId: 5, placements: [{ starId: 'tu_vi', star: 'Tử Vi', palaces: [1] }], prose: 'PRIVATE' },
  { id: 'other', name: 'Cách sao khác', palaceIds: [1], placements: [{ starId: 'thien_phu', star: 'Thiên Phủ', palaces: [1] }] },
  { id: 'different-id', name: 'Sai định danh', palaceIds: [1], placements: [{ starId: 'wrong', star: 'Tử Vi', palaces: [1] }] },
  { id: 'different-palace', name: 'Sao ở cung khác', palaceIds: [1, 5], anchorPalaceId: 1, placements: [{ starId: 'tu_vi', star: 'Tử Vi', palaces: [5] }] }
];
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('navigates to public related palaces without deriving or offering absent palace targets', async () => {
  const user = userEvent.setup(); const onNavigate = vi.fn();
  render(<PalaceDetails chart={chart} palaceId={1} analysis={analysis} analysisStatus="ready" formations={[]} onNavigate={onNavigate} />);
  await user.click(screen.getByRole('button', { name: 'Đi đến cung Cung 7 — Xung chiếu' }));
  expect(onNavigate).toHaveBeenLastCalledWith(7);
  await user.click(screen.getByRole('button', { name: 'Đi đến cung Cung 5 — Tam hợp' }));
  expect(onNavigate).toHaveBeenLastCalledWith(5);
  expect(screen.getAllByRole('button', { name: /^Đi đến cung/ })).toHaveLength(5);
  await user.click(screen.getByText('Thông tin cung', { selector: 'summary' }));
  expect(screen.getByText('Cung Mệnh')).toBeVisible();
});

it('selects a star instance and narrows formations to its actual physical placement', async () => {
  const user = userEvent.setup(); const onSelectStar = vi.fn();
  const view = render(<PalaceDetails chart={chart} palaceId={1} analysis={analysis} formations={formations} onSelectStar={onSelectStar} />);
  await user.click(screen.getByRole('button', { name: 'Tử Vi', exact: true }));
  expect(onSelectStar).toHaveBeenLastCalledWith(1, 'a');
  view.rerender(<PalaceDetails chart={chart} palaceId={1} starKey="a" analysis={analysis} formations={formations} onSelectStar={onSelectStar} />);
  expect(screen.getByRole('button', { name: 'Tử Vi', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Cách khớp sao')).toBeVisible();
  for (const absent of ['Cách sao khác', 'Sai định danh', 'Sao ở cung khác', 'PRIVATE']) expect(screen.queryByText(absent)).not.toBeInTheDocument();
  expect(screen.getByText(/Luận giải tổng hợp cho cung này chưa được phát hành/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Bỏ chọn sao', exact: true }));
  expect(onSelectStar).toHaveBeenLastCalledWith(1, null);
  expect(screen.getByRole('button', { name: 'Tử Vi', exact: true })).toHaveFocus();
  // Selection remains controlled; only the requested star key changes upstream.
  expect(screen.getByRole('button', { name: 'Tử Vi', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

it('highlights and independently clears a formation, and navigates to a mapped anchor', async () => {
  const user = userEvent.setup(); const onHighlightFormation = vi.fn(); const onNavigate = vi.fn();
  const props = { chart, palaceId: 1, starKey: 'a', analysis, formations, onHighlightFormation, onNavigate };
  const view = render(<PalaceDetails {...props} />);
  const mark = screen.getByRole('button', { name: 'Đánh dấu cách cục Cách khớp sao' });
  await user.click(mark); expect(onHighlightFormation).toHaveBeenLastCalledWith('exact');
  view.rerender(<PalaceDetails {...props} highlightedFormationId="exact" />);
  expect(mark).toHaveAttribute('aria-pressed', 'true');
  await user.click(mark); expect(onHighlightFormation).toHaveBeenLastCalledWith(null);
  await user.click(screen.getByRole('button', { name: 'Đi đến cung đối chiếu của Cách khớp sao' }));
  expect(onNavigate).toHaveBeenLastCalledWith(5);
});

it('keeps read-only relation text and a precise empty selected-star state', () => {
  const view = render(<PalaceDetails chart={chart} palaceId={1} analysis={analysis} formations={formations} />);
  expect(screen.getByText('Xung chiếu').nextElementSibling).toHaveTextContent('Cung 7 (Chi 7)');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  view.rerender(<PalaceDetails chart={chart} palaceId={1} starKey="b" analysis={analysis} formations={[]} />);
  expect(screen.getByText('Không có cách cục đã khớp liên quan đến sao này tại cung đang xem.')).toBeVisible();
  expect(within(screen.getByRole('heading', { name: 'Luận giải cung' }).parentElement).getByText(/chưa được phát hành/)).toBeVisible();
});

it('describes a selected-star empty result without denying other formations in the same palace', () => {
  const otherStarFormation = [formations[1]];
  const view = render(<PalaceDetails chart={chart} palaceId={1} starKey="a" analysis={analysis} formations={otherStarFormation} />);
  expect(screen.getByText('Không có cách cục đã khớp liên quan đến sao này tại cung đang xem.')).toBeVisible();
  expect(screen.queryByText('Không có cách cục đã khớp liên quan đến cung này.')).not.toBeInTheDocument();
  expect(screen.queryByText('Cách sao khác')).not.toBeInTheDocument();
  view.rerender(<PalaceDetails chart={chart} palaceId={1} analysis={analysis} formations={otherStarFormation} />);
  expect(screen.getByText('Cách sao khác')).toBeVisible();
  expect(screen.queryByText('Không có cách cục đã khớp liên quan đến sao này tại cung đang xem.')).not.toBeInTheDocument();
});

it.each([
  ['tu_vi', 'Tử Vi', 'major'],
  ['thien_khoc', 'Thiên Khốc', 'bad'],
  ['van_xuong', 'Văn Xương', 'good']
])('delegates %s directly to the shared selection owner without fetching or nesting a meaning panel', async (starId, name, list) => {
  const user = userEvent.setup();
  const selected = { key: 'instance', starId, name, list };
  const selectedChart = { palaces: { 1: { ...chart.palaces[1], stars: [selected] } } };
  const onSelectStar = vi.fn();
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  const view = render(<PalaceDetails chart={selectedChart} palaceId={1} analysis={analysis} formations={[]} onSelectStar={onSelectStar} />);
  const button = screen.getByRole('button', { name, exact: true });
  await user.click(button);
  expect(onSelectStar).toHaveBeenLastCalledWith(1, 'instance');
  expect(button).toHaveFocus();
  expect(view.container.querySelector('.star-meaning-panel, .star-quick-view')).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
  expect(screen.getByRole('heading', { name: 'Luận giải cung' }).parentElement)
    .toHaveTextContent('Luận giải tổng hợp cho cung này chưa được phát hành.');
});

it('keeps relationships optional in the initial overview', () => {
  const view = rtlRender(<PalaceDetails chart={chart} palaceId={1} analysis={analysis} formations={formations} />);
  expect(view.container.querySelector('.palace-relationships')).not.toHaveAttribute('open');
  expect(screen.getByRole('heading', { name: 'Sao trong cung' })).toBeVisible();
});

it('only attributes Tứ Hóa in hoaBySource when samePalace is true', () => {
  const tuVi = { key: 'tv', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', tuHoa: null };
  const distantHoa = { key: 'hl', starId: 'hoa_loc', name: 'Hóa Lộc', list: 'good', tuHoa: { label: 'Hóa Lộc', sourceStarId: 'tu_vi', sourceName: 'Tử Vi', samePalace: false } };
  const view = rtlRender(<PalaceDetails chart={{ palaces: { 1: { id: 1, functionLabel: 'MỆNH', branchName: 'Tí', stars: [tuVi, distantHoa] } } }} palaceId={1} formations={[]} />);
  expect(screen.queryByText(/mang Hóa Lộc/)).not.toBeInTheDocument();

  const localHoa = { ...distantHoa, tuHoa: { ...distantHoa.tuHoa, samePalace: true } };
  view.rerender(<PalaceDetails chart={{ palaces: { 1: { id: 1, functionLabel: 'MỆNH', branchName: 'Tí', stars: [tuVi, localHoa] } } }} palaceId={1} formations={[]} />);
  expect(screen.getByText(/mang Hóa Lộc/)).toBeVisible();
});

it('P6C-T004: renders truthful VCD copy and invokes onReadPalace with canonical function palace ID', async () => {
  const user = userEvent.setup();
  const onReadPalace = vi.fn();
  const emptyChart = { palaces: { 4: { id: 4, functionLabel: 'QUAN LỘC', branchName: 'Mão', stars: [] } } };
  rtlRender(<PalaceDetails chart={emptyChart} palaceId={4} formations={[]} onReadPalace={onReadPalace} />);
  expect(screen.getByText('Không có sao tọa thủ tại cung này.')).toBeVisible();
  expect(screen.getByText(/Cung Vô Chính Diệu.*không tự mượn chính tinh đối cung/i)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Xem diễn giải cung QUAN LỘC' }));
  expect(onReadPalace).toHaveBeenLastCalledWith('quan_loc');
});
