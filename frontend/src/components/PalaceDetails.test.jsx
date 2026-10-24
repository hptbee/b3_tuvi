import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PalaceDetails from './PalaceDetails';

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

it('leads from the star list to its existing disclosure while keeping palace interpretation separate', async () => {
  const user = userEvent.setup();
  const onSelectStar = vi.fn();
  const props = { chart, palaceId: 1, analysis, formations: [], onSelectStar };
  const view = render(<PalaceDetails {...props} />);
  expect(screen.getByText('Chọn một chính tinh hoặc phụ tinh để xem ý nghĩa tổng quan.')).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Xem ý nghĩa sao/ })).not.toBeInTheDocument();
  const interpretation = screen.getByRole('heading', { name: 'Luận giải cung' }).parentElement;
  expect(interpretation).toHaveTextContent('Luận giải tổng hợp cho cung này chưa được phát hành.');
  const starButton = screen.getByRole('button', { name: 'Tử Vi', exact: true });
  await user.click(starButton);
  expect(onSelectStar).toHaveBeenLastCalledWith(1, 'a');
  view.rerender(<PalaceDetails {...props} starKey="a" />);
  const disclosure = screen.getByRole('button', { name: 'Xem ý nghĩa sao Tử Vi' });
  expect(starButton).toHaveAttribute('aria-pressed', 'true');
  expect(starButton).toHaveFocus();
  expect(screen.queryByText('Chọn một chính tinh hoặc phụ tinh để xem ý nghĩa tổng quan.')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Sao trong cung' }).compareDocumentPosition(disclosure) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(disclosure.compareDocumentPosition(screen.getByRole('heading', { name: 'Quan hệ cung' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(interpretation).toHaveTextContent('Luận giải tổng hợp cho cung này chưa được phát hành.');
});

it('keeps auxiliary-star selection structural and reports unsupported coverage through the existing disclosure', async () => {
  const user = userEvent.setup();
  // Outside the supporting cohort: unsupported without any request.
  const auxiliary = { key: 'aux', starId: 'thien_khoc', name: 'Thiên Khốc', list: 'bad' };
  const auxiliaryChart = { palaces: { 1: { ...chart.palaces[1], stars: [auxiliary] } } };
  const onSelectStar = vi.fn();
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  const props = { chart: auxiliaryChart, palaceId: 1, analysis, formations: [], onSelectStar };
  const view = render(<PalaceDetails {...props} />);
  expect(screen.queryByText('Chọn một chính tinh hoặc phụ tinh để xem ý nghĩa tổng quan.')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Thiên Khốc', exact: true }));
  expect(onSelectStar).toHaveBeenLastCalledWith(1, 'aux');
  view.rerender(<PalaceDetails {...props} starKey="aux" />);
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Thiên Khốc' }));
  expect(screen.getByRole('heading', { name: 'Luận giải cung' }).parentElement)
    .toHaveTextContent('Luận giải tổng hợp cho cung này chưa được phát hành.');
  expect(screen.getByText('Thư viện ý nghĩa tổng quan chưa hỗ trợ sao này.')).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
});

it('offers the same knowledge action for a supporting cohort star through its own public route', async () => {
  const user = userEvent.setup();
  const supporting = { key: 'aux', starId: 'van_xuong', name: 'Văn Xương', list: 'good', category: 'phu_tinh' };
  const supportingChart = { palaces: { 1: { ...chart.palaces[1], stars: [supporting] } } };
  const fetcher = vi.fn(async () => new Response(JSON.stringify({ schema: 'b3.public-supporting-star-knowledge/1',
    starId: 'van_xuong', displayName: 'Văn Xương', scope: 'general', publication: { state: 'withheld', audience: 'public' } })));
  vi.stubGlobal('fetch', fetcher);
  render(<PalaceDetails chart={supportingChart} palaceId={1} starKey="aux" analysis={analysis} formations={[]} onSelectStar={vi.fn()} />);
  await user.click(screen.getByRole('button', { name: 'Xem ý nghĩa sao Văn Xương', exact: true }));
  const panel = screen.getByRole('region', { name: 'Ý nghĩa sao Văn Xương' });
  expect(await within(panel).findByText('Ý nghĩa tổng quan của sao này chưa được phát hành.')).toBeVisible();
  expect(within(panel).getByText('Phụ tinh')).toBeVisible();
  expect(panel.querySelector('h3')).toHaveFocus();
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0][0]).toMatch(/\/api\/supporting-stars\/van_xuong$/);
});
