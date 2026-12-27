import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import * as contextualResource from '../tuvi/useContextualInterpretations';
import { item as v3Item } from '../test/v3PublicFixtures';
import { createStarKnowledgeClient } from '../tuvi/starKnowledge';
import { UNVERIFIED_SOURCE_NOTE } from '../tuvi/publicProvenance';
import { contextualForStar, normalizeContextualInterpretations } from '../tuvi/contextualInterpretations';
import { contextualItem, contextualPayload, provenanceNote } from '../test/contextualFixtures';

const star = { key: '1:tv', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh', brightness: 'M', brightnessLabel: 'Miếu', element: 'Thổ' };
const other = { ...star, key: '1:co', starId: 'thien_co', name: 'Thiên Cơ' };
const palace = { id: 1, cungName: 'MỆNH', branchName: 'Tí' };
const quanLoc = { id: 9, functionLabel: 'QUAN LỘC', cungName: 'QUAN LỘC', branchName: 'Thân' };
const envelope = (state = 'released', paragraphs = ['SYN first paragraph; only under its stated condition.', 'SYN second paragraph and limits.'], selected = star) => ({
  schema: 'b3.public-star-knowledge/1', starId: selected.starId, displayName: selected.name, scope: 'general',
  publication: { state, audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs }
});
const response = (body, status = 200) => new Response(JSON.stringify(body), { status });
const setupClient = fetcher => createStarKnowledgeClient({ fetcher, endpointForStar: id => `/synthetic/${id}`, endpointForSupportingStar: id => `/synthetic-supporting/${id}` });
const openGeneral = user => user.click(screen.getByRole('button', { name: /Kiến thức chung về sao/ }));

// The chart-scoped contextual resource exactly as useContextualInterpretations groups it (by function palace).
function grouped(...items) {
  const normalized = normalizeContextualInterpretations(contextualPayload(...items));
  const byPalace = {};
  for (const item of normalized.interpretations) (byPalace[item.palace] ||= []).push(item);
  return byPalace;
}
const MENH_ONLY = 'SYN Mệnh-only reading of Tử Vi.';
const QUAN_LOC_FAV = 'SYN Quan Lộc favourable reading.';
const QUAN_LOC_ADVERSE = 'SYN Quan Lộc adverse reading kept whole.';
const COMPLETE_CAUTION = 'SYN đối cách bất lợi: giữ nguyên, không rút gọn.';
const contextual = grouped(
  contextualItem({ palace: 'menh', paragraphs: [MENH_ONLY], conditionVi: 'SYN Mệnh condition.' }),
  contextualItem({ palace: 'quan_loc', polarity: 'favourable', paragraphs: [QUAN_LOC_FAV], conditionVi: 'SYN Quan Lộc condition one.', cautionVi: COMPLETE_CAUTION }),
  contextualItem({ palace: 'quan_loc', polarity: 'unfavourable', paragraphs: [QUAN_LOC_ADVERSE, 'SYN second adverse paragraph.'], conditionVi: 'SYN Quan Lộc condition two, with its exclusion.', cautionVi: null }),
  contextualItem({ starId: 'thien_co', palace: 'quan_loc', paragraphs: ['SYN Thiên Cơ Quan Lộc reading.'], conditionVi: 'SYN Thiên Cơ condition.' })
);
const noFetch = () => setupClient(vi.fn(() => { throw Error('general knowledge must not load by default'); }));

describe('context-first reading', () => {
  it('Tử Vi at Quan Lộc shows only its Quan Lộc readings, in server order, with complete conditions and cautions', () => {
    const view = render(<StarQuickView star={star} palace={quanLoc} contextualByPalace={contextual} client={noFetch()} />);
    expect(screen.getByRole('heading', { name: 'Tử Vi tại cung QUAN LỘC' })).toBeVisible();
    expect(screen.queryByText(MENH_ONLY)).not.toBeInTheDocument();
    expect(screen.queryByText('SYN Mệnh condition.')).not.toBeInTheDocument();
    expect(screen.queryByText('SYN Thiên Cơ Quan Lộc reading.')).not.toBeInTheDocument();
    const text = view.container.textContent;
    expect(text.indexOf(QUAN_LOC_FAV)).toBeLessThan(text.indexOf(QUAN_LOC_ADVERSE));
    expect([...view.container.querySelectorAll('.contextual-reading h4')].map(node => node.textContent)).toEqual(['Cát', 'Hung'], 'the section title already names the star');
    for (const value of [QUAN_LOC_FAV, QUAN_LOC_ADVERSE, 'SYN second adverse paragraph.', 'SYN Quan Lộc condition one.', 'SYN Quan Lộc condition two, with its exclusion.', COMPLETE_CAUTION]) {
      expect(screen.getByText(value).textContent).toBe(value);
      expect(screen.getByText(value)).toBeVisible();
    }
    const caution = screen.getByText(COMPLETE_CAUTION);
    expect(caution.closest('details')).toBeNull();
    expect(screen.getAllByText(provenanceNote)).toHaveLength(1);
    // Chart properties stay first.
    expect(text.indexOf('Miếu (M)')).toBeLessThan(text.indexOf(QUAN_LOC_FAV));
  });

  it('switching palace switches the readings; switching star never leaks the previous star', () => {
    const { rerender } = render(<StarQuickView star={star} palace={palace} contextualByPalace={contextual} client={noFetch()} />);
    expect(screen.getByText(MENH_ONLY)).toBeVisible();
    rerender(<StarQuickView star={{ ...star, key: '9:tv' }} palace={quanLoc} contextualByPalace={contextual} client={noFetch()} />);
    expect(screen.queryByText(MENH_ONLY)).not.toBeInTheDocument();
    expect(screen.getByText(QUAN_LOC_FAV)).toBeVisible();
    rerender(<StarQuickView star={{ ...other, key: '9:co' }} palace={quanLoc} contextualByPalace={contextual} client={noFetch()} />);
    expect(screen.getByText('SYN Thiên Cơ Quan Lộc reading.')).toBeVisible();
    expect(document.body.textContent).not.toMatch(/SYN Quan Lộc|SYN Mệnh/);
    expect(screen.getByRole('heading', { name: 'Thiên Cơ tại cung QUAN LỘC' })).toBeVisible();
  });

  it.each([
    ['none_released (no grouped readings)', {}],
    ['readings only for other palaces and stars', grouped(contextualItem({ palace: 'menh' }), contextualItem({ starId: 'thien_co', palace: 'quan_loc' }))]
  ])('%s: a neutral unavailable message, chart facts kept, nothing substituted', async (_, byPalace) => {
    const user = userEvent.setup();
    const fetcher = vi.fn(async () => response(envelope()));
    render(<StarQuickView star={star} palace={quanLoc} contextualByPalace={byPalace} client={setupClient(fetcher)} />);
    expect(screen.getByRole('status')).toHaveTextContent('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
    expect(screen.getByText('Miếu (M) · theo Tân Biên')).toBeVisible();
    expect(document.body.textContent).not.toMatch(/SYN|Đoạn diễn giải kiểm thử|Điều kiện áp dụng/);
    await act(async () => {});
    expect(fetcher).not.toHaveBeenCalled();
    await openGeneral(user);
    expect(await screen.findByText(envelope().content.paragraphs[0])).toBeVisible();
    // General prose stays in its labelled reference section, never in the contextual slot.
    expect(screen.getByText(envelope().content.paragraphs[0]).closest('.star-quick-general')).not.toBeNull();
    expect(screen.getByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).toBeVisible();
  });

  it('matches by identity only: catalog starId (or exact catalog name for a legacy star) and function palace id', () => {
    expect(contextualForStar(contextual, quanLoc, { ...star, starId: null }).map(item => item.paragraphs[0])).toEqual([QUAN_LOC_FAV, QUAN_LOC_ADVERSE]);
    expect(contextualForStar(contextual, quanLoc, { ...star, starId: 'thien_co' })).toEqual([], 'a starId whose catalog name disagrees');
    expect(contextualForStar(contextual, quanLoc, { ...star, starId: null, name: 'Tử Vi tinh' })).toEqual([], 'no fuzzy name matching');
    expect(contextualForStar(contextual, quanLoc, { ...star, starId: 'unknown' })).toEqual([]);
    // A legacy label of a non-main star is never identity (same rule as supporting-star knowledge).
    const legacyKinhDuong = grouped(contextualItem({ starId: 'kinh_duong', palace: 'quan_loc' }));
    expect(contextualForStar(legacyKinhDuong, quanLoc, { key: 'x', starId: null, name: 'Kình Dương' })).toEqual([]);
    expect(contextualForStar(legacyKinhDuong, quanLoc, { key: 'x', starId: 'kinh_duong', name: 'Kình Dương' })).toHaveLength(1);
    expect(contextualForStar(contextual, { id: 9, cungName: 'KHÔNG RÕ' }, star)).toEqual([]);
    expect(contextualForStar(contextual, { id: 9, functionLabel: 'Quan Lộc' }, star).map(item => item.paragraphs[0])).toEqual([QUAN_LOC_FAV, QUAN_LOC_ADVERSE]);
    // A stray item filed under the wrong palace key is not shown.
    expect(contextualForStar({ quan_loc: [...contextual.menh] }, quanLoc, star)).toEqual([]);
  });
});

describe('general knowledge (optional reference)', () => {
  it('is hidden and not requested by default, then loads on demand with its disclosure, and resets on star switch', async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn(async () => response({ ...envelope(), provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE } }));
    const client = setupClient(fetcher);
    const view = render(<StarQuickView star={star} palace={palace} client={client} />);
    const toggle = screen.getByRole('button', { name: /Kiến thức chung về sao/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await act(async () => {});
    expect(fetcher).not.toHaveBeenCalled();
    expect(document.body.textContent).not.toContain('SYN');
    await openGeneral(user);
    expect(await screen.findByText(UNVERIFIED_SOURCE_NOTE)).toBeVisible();
    expect(screen.getAllByText(UNVERIFIED_SOURCE_NOTE)).toHaveLength(1);
    envelope().content.paragraphs.forEach(text => expect(screen.getByText(text).textContent).toBe(text));
    expect(fetcher.mock.calls[0][0]).toBe('/synthetic/tu_vi');
    view.rerender(<StarQuickView star={other} palace={palace} client={client} />);
    expect(screen.queryByText(UNVERIFIED_SOURCE_NOTE)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain('SYN');
    expect(screen.getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveAttribute('aria-expanded', 'false');
  });

  it.each([
    ['withheld', () => envelope('withheld'), 'Nội dung ý nghĩa sao này đang được hoàn thiện.'],
    ['wrong identity', () => envelope('released', ['SYN PRIVATE'], other), 'Thông tin sao tạm chưa khả dụng.'],
    ['malformed prose', () => envelope('released', [null]), 'Thông tin sao tạm chưa khả dụng.'],
    ['non-public', () => ({ ...envelope(), publication: { state: 'released', audience: 'private' } }), 'Thông tin sao tạm chưa khả dụng.']
  ])('fails closed for %s without fabricated reading', async (_, body, message) => {
    const user = userEvent.setup();
    render(<StarQuickView star={star} palace={palace} client={setupClient(async () => response(body()))} />);
    await openGeneral(user);
    expect(await screen.findByText(message)).toBeVisible();
    expect(document.body.textContent).not.toContain('SYN');
    expect(screen.queryByRole('button', { name: /Thử lại/ })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Luận giải cá nhân|Quan hệ cung/);
  });

  it('does not request an unsupported star and offers no general-knowledge toggle for it', async () => {
    const fetcher = vi.fn();
    render(<StarQuickView star={{ key: 'unknown', name: 'Unknown', starId: 'unknown' }} palace={palace} client={setupClient(fetcher)} />);
    expect(screen.getByText('Sao này chưa có trong thư viện ý nghĩa.')).toBeVisible();
    expect(screen.queryByRole('button', { name: /Kiến thức chung về sao/ })).not.toBeInTheDocument();
    await act(async () => {});
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('aborts old requests and never exposes their late result after selection changes', async () => {
    const user = userEvent.setup();
    let finish;
    const fetcher = vi.fn(url => url.endsWith('tu_vi') ? new Promise(resolve => { finish = resolve; }) : Promise.resolve(response(envelope('withheld', [], other))));
    const client = setupClient(fetcher);
    const { rerender } = render(<StarQuickView star={star} palace={palace} client={client} />);
    await openGeneral(user);
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    const signal = fetcher.mock.calls[0][1].signal;
    rerender(<StarQuickView star={other} palace={palace} client={client} />);
    expect(signal.aborted).toBe(true);
    await openGeneral(user);
    await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.');
    await act(async () => finish(response(envelope())));
    expect(document.body.textContent).not.toContain('SYN');
  });

  it('collapses for the same star in another palace and reuses the validated cache', async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn(async () => response(envelope()));
    const client = setupClient(fetcher);
    const { rerender } = render(<StarQuickView star={star} palace={palace} client={client} />);
    await openGeneral(user);
    expect(await screen.findByText(envelope().content.paragraphs[1])).toBeVisible();
    rerender(<StarQuickView star={{ ...star, key: '2:tv' }} palace={{ ...palace, id: 2 }} client={client} />);
    expect(screen.queryByText(envelope().content.paragraphs[1])).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveAttribute('aria-expanded', 'false');
    await openGeneral(user);
    expect(await screen.findByText(envelope().content.paragraphs[1])).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('collapses with Escape before propagating the next Escape to the inspector', async () => {
    const user = userEvent.setup();
    const parent = vi.fn();
    render(<div onKeyDown={parent}><StarQuickView star={star} palace={palace} client={setupClient(async () => response(envelope()))} /></div>);
    await openGeneral(user);
    await screen.findByText(envelope().content.paragraphs[0]);
    await user.keyboard('{Escape}');
    expect(parent).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveFocus();
    expect(screen.queryByText(envelope().content.paragraphs[0])).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(parent).toHaveBeenCalledTimes(1);
  });

  it.each([429, 500])('retries HTTP %s while preserving keyboard focus', async status => {
    const user = userEvent.setup();
    const fetcher = vi.fn().mockResolvedValueOnce(response({}, status)).mockResolvedValueOnce(response(envelope('withheld')));
    render(<StarQuickView star={star} palace={palace} client={setupClient(fetcher)} />);
    await openGeneral(user);
    await user.click(await screen.findByRole('button', { name: 'Thử lại' }));
    expect(screen.getByRole('heading', { name: /Kiến thức chung về sao/ })).toHaveFocus();
    expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('keeps all supporting sections and qualified negative themes available', async () => {
    const keys = ['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations'];
    const titles = ['Tổng quan', 'Ý nghĩa cát', 'Ý nghĩa hung', 'Điều kiện và tương tác', 'Khác biệt nguồn', 'Giới hạn'];
    const supporting = { ...star, key: '1:kd', starId: 'kinh_duong', name: 'Kình Dương', category: 'phu_tinh', list: 'bad' };
    const body = { schema: 'b3.public-supporting-star-knowledge/1', starId: 'kinh_duong', displayName: 'Kình Dương', scope: 'general', publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, contentVersion: 'supporting-stars-v1', content: {
      sections: keys.map((key, index) => ({ key, titleVi: titles[index], paragraphs: [`SYN_${key} exact paragraph.`] })),
      facts: { classification: { value: 'sat_tinh', groupVi: null, disputed: true }, aliases: [], attributes: {}, themes: [{ key: 'negative', labelVi: 'SYN negative theme', polarity: 'unfavourable', conditional: true, disputed: true }] }
    } };
    const user = userEvent.setup();
    render(<StarQuickView star={supporting} palace={palace} client={setupClient(async () => response(body))} />);
    expect(screen.queryByText('SYN_overview exact paragraph.')).not.toBeInTheDocument();
    await openGeneral(user);
    await screen.findByText('SYN_overview exact paragraph.');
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
});

it('shows only matched structural links on demand and preserves highlight toggles and Tứ Hóa facts', async () => {
  const user = userEvent.setup();
  const highlight = vi.fn();
  const formations = [
    { id: 'match', name: 'SYN matched structure', placements: [{ starId: 'tu_vi', palaces: [1] }] },
    { id: 'other', name: 'SYN other structure', placements: [{ starId: 'thien_co', palaces: [1] }] }
  ];
  const props = { star, palace: { ...palace, stars: [{ name: 'Hóa Khoa', tuHoa: { sourceStarId: 'tu_vi', samePalace: true } }] }, client: noFetch(), formations, onHighlightFormation: highlight };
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

it('omits aria-controls on the general-knowledge toggle while collapsed and binds it when expanded', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi',
    publication: { state: 'withheld', reviewStatus: 'unreviewed' }, content: null
  }), { status: 200 })));
  const user = userEvent.setup();
  render(<StarQuickView star={{ key: 'a', starId: 'tu_vi', name: 'Tử Vi', list: 'major', category: 'chinh_tinh' }}
    palace={{ id: 1, functionLabel: 'MỆNH', branchName: 'Tí' }} />);
  const toggle = screen.getByRole('button', { name: /Kiến thức chung về sao/ });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).not.toHaveAttribute('aria-controls');

  await user.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const controlsId = toggle.getAttribute('aria-controls');
  expect(controlsId).toBeTruthy();
  expect(document.getElementById(controlsId)).toBeInTheDocument();
});


describe('partial contextual availability', () => {
  const v3Reading = () => ({ status: 'available', availability: 'released', palaces: [{ palaceId: 'menh', readings: [{
    selection: { starId: 'tu_vi', palaceId: 'menh' }, availability: 'released',
    interpretations: [{ ...v3Item(), starId: 'tu_vi', palace: 'menh', cohostStarIds: [], paragraphs: ['SYN V3 matched reading'] }]
  }] }] });
  it.each([true, false])('moves retry focus only when the user remains at the waiting heading (stay: %s)', async stay => {
    const user = userEvent.setup(), retry = vi.fn(), client = noFetch();
    const view = render(<StarQuickView star={star} palace={palace} client={client} contextualByPalace={{}} releasedChartResource={{ status: 'unavailable', retry }} />);
    await user.click(screen.getByRole('button', { name: 'Thử lại' }));
    const waitingHeading = screen.getByRole('heading', { name: 'Tử Vi tại cung MỆNH' });
    expect(waitingHeading).toHaveFocus();
    const otherControl = screen.getByRole('button', { name: /Kiến thức chung về sao/ });
    if (!stay) otherControl.focus();
    view.rerender(<StarQuickView star={star} palace={palace} client={client} contextualByPalace={{}} releasedChartResource={v3Reading()} />);
    if (stay) expect(screen.getByRole('heading', { name: 'Tử Vi tại cung MỆNH' })).toHaveFocus();
    else expect(otherControl).toHaveFocus();
  });
  it('keeps a legacy reading visible and retries only the failed V3 source', async () => {
    const user = userEvent.setup(), retry = vi.fn();
    render(<StarQuickView star={star} palace={palace} client={noFetch()} contextualByPalace={contextual} releasedChartResource={{ status: 'unavailable', retry }} />);
    expect(screen.getByText(MENH_ONLY)).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Một phần diễn giải chưa tải được');
    await user.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: 'Tử Vi tại cung MỆNH' })).toHaveFocus();
    expect(screen.getByRole('button', { name: /Kiến thức chung về sao/ })).toHaveAttribute('aria-expanded', 'false');
  });
  it('keeps a V3 reading visible and retries only the failed legacy source', async () => {
    const user = userEvent.setup(), retry = vi.fn(), byPalace = {};
    const statusSpy = vi.spyOn(contextualResource, 'contextualStatus').mockReturnValue('error');
    const retrySpy = vi.spyOn(contextualResource, 'retryContextual').mockReturnValue(retry);
    try {
      render(<StarQuickView star={star} palace={palace} client={noFetch()} contextualByPalace={byPalace} releasedChartResource={v3Reading()} />);
      expect(screen.getByText('SYN V3 matched reading')).toBeVisible();
      expect(screen.getByRole('alert')).toHaveTextContent('Một phần diễn giải chưa tải được');
      await user.click(screen.getByRole('button', { name: 'Thử lại' }));
      expect(retry).toHaveBeenCalledOnce();
      expect(screen.getByRole('heading', { name: 'Tử Vi tại cung MỆNH' })).toHaveFocus();
    } finally { statusSpy.mockRestore(); retrySpy.mockRestore(); }
  });
  it('shows V3 uncertainty and a retryable legacy error when neither source has a reading', async () => {
    const user = userEvent.setup(), retry = vi.fn();
    const statusSpy = vi.spyOn(contextualResource, 'contextualStatus').mockReturnValue('error');
    const retrySpy = vi.spyOn(contextualResource, 'retryContextual').mockReturnValue(retry);
    try {
      render(<StarQuickView star={star} palace={palace} client={noFetch()} contextualByPalace={{}}
        releasedChartResource={{ status: 'available', availability: 'not_evaluable', palaces: [] }} />);
      expect(screen.getByRole('alert')).toHaveTextContent('Chưa tải được diễn giải theo sách cổ');
      expect(screen.getByRole('status')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn');
      expect(screen.queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Thử lại' }));
      expect(retry).toHaveBeenCalledOnce();
      expect(screen.getByRole('heading', { name: 'Tử Vi tại cung MỆNH' })).toHaveFocus();
    } finally { statusSpy.mockRestore(); retrySpy.mockRestore(); }
  });
  it('does not hide uncertainty when the other source also fails', () => {
    const statusSpy = vi.spyOn(contextualResource, 'contextualStatus').mockReturnValue('error');
    try {
      render(<StarQuickView star={star} palace={palace} client={noFetch()} contextualByPalace={contextual}
        releasedChartResource={{ status: 'available', availability: 'not_evaluable', palaces: [] }} />);
      expect(screen.getByText(MENH_ONLY)).toBeVisible();
      expect(screen.getByRole('alert')).toHaveTextContent('Một phần diễn giải chưa tải được');
      expect(screen.getByRole('status')).toHaveTextContent('Một số diễn giải chưa đủ dữ liệu chắc chắn');
    } finally { statusSpy.mockRestore(); }
  });
  it.each([
    [{ status: 'loading' }, 'Đang tải thêm diễn giải theo sách cổ…'],
    [{ status: 'available', availability: 'not_evaluable', palaces: [] }, 'Một số diễn giải chưa đủ dữ liệu chắc chắn để xác định áp dụng.']
  ])('shows a partial status alongside an available reading', (resource, message) => {
    render(<StarQuickView star={star} palace={palace} client={noFetch()} contextualByPalace={contextual} releasedChartResource={resource} />);
    expect(screen.getByText(MENH_ONLY)).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(message);
    expect(screen.queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
  });
  it('suppresses contextual V3 requests on a BOUNDARY_UNCERTAIN committed chart via isCalendarBoundaryUncertain', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      const staleBatch = {
        status: 'available',
        availability: 'released',
        palaces: [{
          palaceId: 'menh',
          readings: [{
            selection: { starId: 'tu_vi', palaceId: 'menh' },
            availability: 'released',
            interpretations: [v3Item()],
          }],
        }],
      };
      render(
        <StarQuickView
          star={star}
          palace={palace}
          client={noFetch()}
          committedBirth={{ day: 7, month: 7, year: 1967, hour: 8, gender: 1 }}
          committedChart={{ calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }, lunarInfo: {} }}
          releasedChartResource={staleBatch}
        />,
      );
      expect(screen.getByRole('status')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally { fetchSpy.mockRestore(); }
  });
  it('fails closed when committedChart.lunarInfo.yearCertainty is UNCERTAIN even if calendar.certainty is COMPUTED', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      const staleBatch = {
        status: 'available',
        availability: 'released',
        palaces: [{
          palaceId: 'menh',
          readings: [{
            selection: { starId: 'tu_vi', palaceId: 'menh' },
            availability: 'released',
            interpretations: [v3Item()],
          }],
        }],
      };
      render(
        <StarQuickView
          star={star}
          palace={palace}
          client={noFetch()}
          committedBirth={{ day: 4, month: 2, year: 1990, hour: 8, gender: 1 }}
          committedChart={{
            calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null },
            lunarInfo: { yearCertainty: 'UNCERTAIN' },
          }}
          releasedChartResource={staleBatch}
        />,
      );
      expect(screen.getByRole('status')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn');
      expect(screen.queryByText(v3Item().paragraphs[0])).not.toBeInTheDocument();
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally { fetchSpy.mockRestore(); }
  });
  it('does not trigger a single-star /v3 fallback fetch for a supporting star on a top-level not_evaluable empty batch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      const supporting = { key: '1:kd', starId: 'kinh_duong', name: 'Kình Dương', category: 'phu_tinh', list: 'bad' };
      render(
        <StarQuickView
          star={supporting}
          palace={palace}
          client={noFetch()}
          committedBirth={{ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }}
          committedChart={{
            calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null },
            lunarInfo: { yearCertainty: 'COMPUTED' },
          }}
          releasedChartResource={{ status: 'available', availability: 'not_evaluable', palaces: [] }}
        />,
      );
      await act(async () => {});
      expect(screen.getByRole('status')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally { fetchSpy.mockRestore(); }
  });
  it('does not trigger a single-star /v3 fallback fetch for a supporting star on a real 12-empty-palace not_evaluable batch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      const supporting = { key: '1:kd', starId: 'kinh_duong', name: 'Kình Dương', category: 'phu_tinh', list: 'bad' };
      const palaceIds = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
      const emptyTwelvePalaces = palaceIds.map(palaceId => ({
        palaceId,
        readings: [],
        supportingSummary: {
          releasedCount: 0, explicitCount: 0, derivedCount: 0,
          favourableCount: 0, unfavourableCount: 0, mixedOrNeutralCount: 0,
          notEvaluableCount: 0, stars: [],
        },
      }));
      render(
        <StarQuickView
          star={supporting}
          palace={palace}
          client={noFetch()}
          committedBirth={{ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }}
          committedChart={{
            calendar: { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null },
            lunarInfo: { yearCertainty: 'COMPUTED' },
          }}
          releasedChartResource={{ status: 'available', availability: 'not_evaluable', palaces: emptyTwelvePalaces }}
        />,
      );
      await act(async () => {});
      expect(screen.getByRole('status')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally { fetchSpy.mockRestore(); }
  });
});
