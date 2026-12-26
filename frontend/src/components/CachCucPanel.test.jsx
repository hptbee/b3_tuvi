import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CachCucPanel from './CachCucPanel';

const birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
const chart = { lunarInfo: { lunarDay: 23, lunarMonth: 5, lunarYear: 1990 }, tuviInfo: { menh: 1, than: 2, boxes: {
  1: { cungName: 'MỆNH', chiName: 'Tí', majorStars: ['Tử Vi'], goodStars: [], badStars: [] },
  3: { cungName: 'QUAN LỘC', chiName: 'Dần', majorStars: [], goodStars: ['Thiên Khôi'], badStars: [] },
  9: { cungName: 'TÀI BẠCH', chiName: 'Thân', majorStars: [], goodStars: ['Thiên Việt'], badStars: [] }
} } };
// Backend prose fields are withheld English placeholders and must never be rendered.
const prose = {
  description: 'Formation identity; catalog interpretation is withheld.',
  formula_text: 'Structural conditions are evaluated under the selected source profile.',
  summary: 'Interpretation withheld. This result describes a structural match only.',
  disclaimer: 'A structural match is not a prediction about a person or their life.'
};
const combination = { _id: 'same-id', name: 'Cách thử', type: 'cat_cach', catalogId: 'research_cach_thu', ...prose,
  tags: ['cat_cach', 'tham khảo'], verification_status: 'provisional', sourceProfile: 'modern-108s', formulaVersion: 's9-v1',
  gradeStatus: 'not_applicable', certainty: 'unverified',
  placements: [{ star: 'Thiên Khôi', starId: 'thien_khoi', palaces: [3] }, { star: 'Thiên Việt', starId: 'thien_viet', palaces: [9] }],
  evidence: { ruleId: 'rule-x', palaceId: 1, stars: [] } };
const expectNoProse = () => {
  for (const text of [...Object.values(prose), 'research_cach_thu', 'rule-x', '#tham khảo']) expect(document.body).not.toHaveTextContent(text);
};
const success = combinations => ({ ok: true, json: async () => ({ combinations }) });

it.each([
  [400, { error: '<h1>private validation</h1>' }, 'Thông tin gửi lên chưa hợp lệ'],
  [429, { error: { message: 'private throttle' } }, 'Bạn gửi yêu cầu quá nhanh'],
  [503, null, 'Chưa tải được thông tin']
])('uses the shared safe error for HTTP %s and recovers', async (status, body, message) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false, status,
    headers: new Headers({ 'Retry-After': '12' }), json: async () => { if (!body) throw new SyntaxError('private HTML'); return body; }
  }).mockResolvedValueOnce(success([combination])));
  const user = userEvent.setup();
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(document.body).not.toHaveTextContent(/private|\[object Object\]|<h1>/);
  await user.click(screen.getByRole('button', { name: 'Thử lại cách cục' }));
  expect(await screen.findByRole('button', { name: 'Cách thử', exact: true })).toBeVisible();
});

it('combines group and palace filters, distinguishes no matches, and keeps clearing a hidden highlight available', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination, { ...combination, catalogId: 'other', name: 'Cách khác', type: 'hung_bai_cach' }])));
  const user = userEvent.setup();
  const onHighlight = vi.fn();
  render(<CachCucPanel chartData={chart} userInfo={birth} highlightedId="research_cach_thu" onHighlight={onHighlight} />);
  const filter = await screen.findByRole('combobox', { name: 'Lọc theo nhóm' });
  await user.selectOptions(filter, 'dac_biet_cach');
  expect(screen.getByText(/Không có cách cục phù hợp bộ lọc/)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Cách thử', exact: true })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Bỏ đánh dấu cách cục', exact: true }));
  expect(onHighlight).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole('heading', { name: /Cách cục/ })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }));
  expect(filter).toHaveFocus();
  expect(screen.getByText('Đang hiển thị 2 / 2 cách cục')).toBeVisible();
  await user.selectOptions(filter, 'hung_bai_cach');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Lọc theo cung' }), '3');
  expect(screen.getByText('Đang hiển thị 1 / 2 cách cục')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Cách khác', exact: true })).toBeVisible();
});

it('keeps an unknown profile identifier only in collapsed technical details', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([{ ...combination, sourceProfile: 'unknown-profile-123' }])));
  const user = userEvent.setup();
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const toggle = await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(screen.getByText('unknown-profile-123')).not.toBeVisible();
  await user.click(toggle);
  expect(screen.getByText('unknown-profile-123')).toBeVisible();
  expect(screen.getByText(/Hồ sơ nguồn: Hồ sơ chưa có tên hiển thị/)).toBeVisible();
});
afterEach(() => vi.unstubAllGlobals());

it('opens technical details with Enter and closes them with Space, never rendering backend prose', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination])));
  const user = userEvent.setup();
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const toggle = await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const detail = document.getElementById(toggle.getAttribute('aria-controls'));
  expect(detail).not.toBeVisible();
  toggle.focus();
  await user.keyboard('{Enter}');
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(detail).toBeVisible();
  expect(detail).toHaveTextContent('Hồ sơ nguồn: Hồ sơ hiện đại 108 sao · phiên bản công thức s9-v1');
  expect(detail).toHaveTextContent('Mã hồ sơ: modern-108s');
  expectNoProse();
  expect(screen.getByText('Chưa xác thực — không phải kết luận về cuộc đời')).toBeVisible();
  expect(screen.getByText('Lời luận cho cách cục này chưa được phát hành.')).toBeVisible();
  await user.keyboard(' ');
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(detail).not.toBeVisible();
  expect(toggle).toHaveFocus();
});

it('uses distinct controls for duplicate catalog IDs and separate panel instances', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination, { ...combination, name: 'Cách khác' }])));
  const user = userEvent.setup();
  render(<><CachCucPanel chartData={chart} userInfo={birth} /><CachCucPanel chartData={chart} userInfo={birth} /></>);
  const toggles = await screen.findAllByRole('button', { name: /^Cách (thử|khác)$/ });
  expect(new Set(toggles.map(button => button.getAttribute('aria-controls'))).size).toBe(4);
  await user.click(toggles[0]);
  expect(toggles[0]).toHaveAttribute('aria-expanded', 'true');
  for (const toggle of toggles.slice(1)) expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

it('retries matching with the committed chart payload and keeps the chart available', async () => {
  const fetch = vi.fn().mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'private error' }) }).mockResolvedValueOnce(success([combination]));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin. Vui lòng thử lại.');
  expect(screen.getByRole('alert')).not.toHaveTextContent('private error');
  await user.click(screen.getByRole('button', { name: 'Thử lại cách cục' }));
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(fetch).toHaveBeenCalledTimes(2);
  const first = JSON.parse(fetch.mock.calls[0][1].body);
  expect(first).toEqual({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual(first);
  expect(fetch.mock.calls.every(([url]) => url.endsWith('/api/combinations/match'))).toBe(true);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Cách cục/ })).toHaveFocus();
});

it.each([null, {}, { combinations: {} }, { combinations: [null] },
  { combinations: [{ ...combination, type: 'constructor' }] },
  { combinations: [{ ...combination, name: '' }] },
  { combinations: [{ ...combination, name: {} }] }
])('rejects malformed successful match data without crashing or claiming an empty match: %j', async body => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => body })));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin. Vui lòng thử lại.');
  expect(screen.getByRole('button', { name: 'Thử lại cách cục' })).toBeVisible();
  expect(screen.queryByText('Chưa có tổ hợp sao khớp trong phạm vi đang hỗ trợ. Điều này không đánh giá lá số tốt hay xấu.')).not.toBeInTheDocument();
});

it('restores keyboard focus to retry after another failure', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  const user = userEvent.setup();
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const retry = await screen.findByRole('button', { name: 'Thử lại cách cục' });
  await user.click(retry);
  expect(await screen.findByRole('button', { name: 'Thử lại cách cục' })).toHaveFocus();
});

it('treats an empty valid match array as an empty result, with no retry error', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([])));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  expect(await screen.findByText('Chưa có tổ hợp sao khớp trong phạm vi đang hỗ trợ. Điều này không đánh giá lá số tốt hay xấu.')).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('closes expansion for a changed chart even when the same catalog ID appears again', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination])));
  const user = userEvent.setup();
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const toggle = await screen.findByRole('button', { name: 'Cách thử', exact: true });
  await user.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  view.rerender(<CachCucPanel chartData={chart} userInfo={{ ...birth, hour: 10 }} />);
  expect(await screen.findByRole('button', { name: 'Cách thử', exact: true })).toHaveAttribute('aria-expanded', 'false');
});

it('skips matching when userInfo lacks finite numeric birth fields and never forwards name PII', async () => {
  const fetchMock = vi.fn(async () => success([combination]));
  vi.stubGlobal('fetch', fetchMock);
  const view = render(<CachCucPanel chartData={chart} userInfo={{ name: 'Private Person' }} />);
  expect(fetchMock).not.toHaveBeenCalled();

  view.rerender(<CachCucPanel chartData={chart} userInfo={{ ...birth, hour: ' ' }} />);
  expect(fetchMock).not.toHaveBeenCalled();

  view.rerender(<CachCucPanel chartData={chart} userInfo={{ ...birth, name: 'Private Person' }} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
});

it.each(['new chart', 'unmount'])('ignores a delayed match after %s and aborts it', async action => {
  let finish;
  const fetch = vi.fn().mockImplementationOnce(() => new Promise(resolve => { finish = resolve; })).mockResolvedValue(success([{ ...combination, name: 'Cách mới' }]));
  vi.stubGlobal('fetch', fetch);
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} />);
  if (action === 'new chart') {
    view.rerender(<CachCucPanel chartData={chart} userInfo={{ ...birth, hour: 10 }} />);
    await screen.findByRole('button', { name: 'Cách mới', exact: true });
  } else view.unmount();
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  await act(async () => finish(success([combination])));
  expect(screen.queryByRole('button', { name: 'Cách thử', exact: true })).not.toBeInTheDocument();
});

it('keeps category labels and rule-only wording for all three existing types', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([
    { ...combination, certainty: 'rule_match_only' },
    { ...combination, name: 'Cách đặc biệt', type: 'dac_biet_cach' },
    { ...combination, name: 'Cách hung', type: 'hung_bai_cach' }
  ])));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  for (const name of ['Cát Cách', 'Đặc Biệt Cách', 'Hung Bại Cách']) expect(screen.getByRole('heading', { name: new RegExp(name) })).toBeVisible();
  expect(screen.getByText('Chỉ khớp điều kiện sao đã khai báo')).toBeVisible();
  expect(within(screen.getByText('Tổng:', { exact: false })).getByText('3')).toBeVisible();
});

// The release boundary stays visible even while individual details are collapsed.
it('explains structural-only results before users open a card', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([{ ...combination, verification_status: 'matching_ok', interpretationReleased: false }])));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const toggle = await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText(/lời luận công khai chưa được phát hành/)).toBeVisible();
  expect(screen.getByText(/Các nhãn Cát \/ Hung/)).toBeVisible();
});

it('lists participating stars with palace names, the anchor palace and a neutral grade label', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([{ ...combination, gradeStatus: 'not_met',
    placements: [...combination.placements, { star: 'Sao lạ', palaces: [7, 99] }] }])));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const stars = await screen.findByRole('list', { name: 'Sao tham gia' });
  expect(within(stars).getAllByRole('listitem').map(item => item.textContent)).toEqual([
    'Thiên Khôi — cung QUAN LỘC (Dần)', 'Thiên Việt — cung TÀI BẠCH (Thân)', 'Sao lạ — vị trí 7'
  ]);
  expect(screen.getByText('Cung đối chiếu: MỆNH')).toBeVisible();
  expect(screen.getByText('Chưa đạt điều kiện phân hạng')).toBeVisible();
  expectNoProse();
});

it('tolerates wrong-typed withheld prose fields and unknown types without rendering them', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([
    { ...combination, summary: {}, disclaimer: {}, tags: ['safe', {}], description: 42, gradeStatus: 'mystery' },
    { ...combination, name: 'Cách không rõ loại', type: 'constructor' }
  ])));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(screen.queryByText('Cách không rõ loại')).not.toBeInTheDocument();
  expect(screen.getByText('Chưa có thông tin phân hạng')).toBeVisible();
  expect(document.body).not.toHaveTextContent('[object Object]');
  expect(document.body).not.toHaveTextContent('#safe');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('reports [] while loading and the mapped list once ready', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination])));
  const onFormations = vi.fn();
  render(<CachCucPanel chartData={chart} userInfo={birth} onFormations={onFormations} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(onFormations).toHaveBeenCalledTimes(2);
  expect(onFormations.mock.calls[0][0]).toEqual([]);
  expect(onFormations.mock.calls.map(([, status]) => status)).toEqual(['loading', 'ready']);
  const [formation] = onFormations.mock.calls[1][0];
  expect(formation).toMatchObject({ id: 'research_cach_thu', name: 'Cách thử', anchorPalaceId: 1, palaceIds: [1, 3, 9] });
  expect(formation).not.toHaveProperty('summary');
});

it('reports [] after a failed match', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  const onFormations = vi.fn();
  render(<CachCucPanel chartData={chart} userInfo={birth} onFormations={onFormations} />);
  await screen.findByRole('alert');
  expect(onFormations.mock.calls.map(([list]) => list)).toEqual([[], []]);
  expect(onFormations.mock.calls.map(([, status]) => status)).toEqual(['loading', 'error']);
});

it('toggles chart highlighting through the parent with aria-pressed', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination, { ...combination, name: 'Cách khác', catalogId: 'other' }])));
  const onHighlight = vi.fn();
  const user = userEvent.setup();
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} highlightedId={null} onHighlight={onHighlight} />);
  const button = await screen.findByRole('button', { name: 'Xem trên lá số: Cách thử' });
  expect(button).toHaveAttribute('aria-pressed', 'false');
  await user.click(button);
  expect(onHighlight).toHaveBeenLastCalledWith('research_cach_thu');
  view.rerender(<CachCucPanel chartData={chart} userInfo={birth} highlightedId="research_cach_thu" onHighlight={onHighlight} />);
  expect(screen.getByRole('button', { name: 'Xem trên lá số: Cách thử' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Xem trên lá số: Cách khác' })).toHaveAttribute('aria-pressed', 'false');
  await user.click(screen.getByRole('button', { name: 'Xem trên lá số: Cách thử' }));
  expect(onHighlight).toHaveBeenLastCalledWith(null);
});

it('omits the highlight control when no parent handler is given', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination])));
  render(<CachCucPanel chartData={chart} userInfo={birth} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(screen.queryByRole('button', { name: /Xem trên lá số/ })).not.toBeInTheDocument();
});

it('filters formations by palace and resets the filter for a new chart', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([
    combination,
    { ...combination, name: 'Cách khác', catalogId: 'other', evidence: null, placements: [{ star: 'Sao A', palaces: [9] }] }
  ])));
  const user = userEvent.setup();
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} />);
  const select = await screen.findByRole('combobox', { name: 'Lọc theo cung' });
  expect(within(select).getAllByRole('option').map(option => option.textContent)).toEqual(['Tất cả cung', 'MỆNH (Tí)', 'QUAN LỘC (Dần)', 'TÀI BẠCH (Thân)']);
  await user.selectOptions(select, 'QUAN LỘC (Dần)');
  expect(screen.getByRole('button', { name: 'Cách thử', exact: true })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Cách khác', exact: true })).not.toBeInTheDocument();
  expect(screen.getByText('Đang hiển thị 1 / 2 cách cục')).toBeVisible();
  await user.selectOptions(select, 'TÀI BẠCH (Thân)');
  expect(screen.getByRole('button', { name: 'Cách khác', exact: true })).toBeVisible();
  view.rerender(<CachCucPanel chartData={chart} userInfo={{ ...birth, hour: 10 }} />);
  await screen.findByRole('button', { name: 'Cách khác', exact: true });
  expect(screen.getByRole('combobox', { name: 'Lọc theo cung' })).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Cách thử', exact: true })).toBeVisible();
});

it('filters by the selected star at its physical palace while group and context clears remain independent', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([
    combination,
    { ...combination, catalogId: 'other', name: 'Cách khác', type: 'hung_bai_cach', placements: [{ star: 'Thiên Khôi', starId: 'thien_khoi', palaces: [9] }] }
  ])));
  const user = userEvent.setup();
  render(<CachCucPanel chartData={chart} userInfo={birth} selection={{ palaceId: 3, star: { starId: 'thien_khoi', name: 'Thiên Khôi' } }} />);
  const toggle = await screen.findByRole('button', { name: 'Chỉ hiện cách cục liên quan' });
  await screen.findByRole('button', { name: 'Cách khác', exact: true });
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await user.click(toggle);
  expect(screen.getByRole('button', { name: 'Cách thử', exact: true })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Cách khác', exact: true })).not.toBeInTheDocument();
  expect(screen.getByText('Đang hiển thị 1 / 2 cách cục')).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox', { name: 'Lọc theo nhóm' }), 'hung_bai_cach');
  expect(screen.getByText(/Không có cách cục phù hợp bộ lọc/)).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }));
  expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Cách thử', exact: true })).toBeVisible();
  await user.selectOptions(screen.getByRole('combobox', { name: 'Lọc theo nhóm' }), 'hung_bai_cach');
  await user.click(screen.getByRole('button', { name: 'Bỏ lọc theo lựa chọn' }));
  expect(toggle).toHaveFocus();
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('combobox', { name: 'Lọc theo nhóm' })).toHaveValue('hung_bai_cach');
  expect(screen.getByRole('button', { name: 'Cách khác', exact: true })).toBeVisible();
  expectNoProse();
});

it('updates a contextual filter for a new selected palace, resets it on a new chart and never clears highlights', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination])));
  const user = userEvent.setup();
  const onHighlight = vi.fn();
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} selection={{ palaceId: 3 }} highlightedId="research_cach_thu" onHighlight={onHighlight} />);
  const toggle = await screen.findByRole('button', { name: 'Chỉ hiện cách cục liên quan' });
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  await user.click(toggle);
  view.rerender(<CachCucPanel chartData={chart} userInfo={birth} selection={{ palaceId: 1, star: { name: 'Tử Vi' } }} highlightedId="research_cach_thu" onHighlight={onHighlight} />);
  expect(screen.queryByRole('button', { name: 'Cách thử', exact: true })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Bỏ đánh dấu cách cục' })).toBeVisible();
  expect(onHighlight).not.toHaveBeenCalled();
  view.rerender(<CachCucPanel chartData={chart} userInfo={{ ...birth, hour: 10 }} selection={{ palaceId: 1 }} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(screen.getByRole('button', { name: 'Chỉ hiện cách cục liên quan' })).toHaveAttribute('aria-pressed', 'false');
});

it('navigates to an existing formation anchor and omits unavailable targets and absent selection controls', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination, { ...combination, catalogId: 'missing', name: 'Không có cung', evidence: { palaceId: 7 } }])));
  const user = userEvent.setup();
  const onNavigateAnchor = vi.fn();
  render(<CachCucPanel chartData={chart} userInfo={birth} onNavigateAnchor={onNavigateAnchor} selection={{ palaceId: 13 }} />);
  await user.click(await screen.findByRole('button', { name: 'Đến cung đối chiếu: MỆNH' }));
  expect(onNavigateAnchor).toHaveBeenLastCalledWith(1, 'research_cach_thu');
  expect(screen.queryByRole('button', { name: 'Đến cung đối chiếu: vị trí 7' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Chỉ hiện cách cục liên quan' })).not.toBeInTheDocument();
});

it('does not refetch or emit spurious loading callbacks on referential chartData clones with matching fingerprint', async () => {
  const fetchMock = vi.fn(async () => success([combination]));
  vi.stubGlobal('fetch', fetchMock);
  const onFormations = vi.fn();
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} onFormations={onFormations} />);
  expect(await screen.findByRole('button', { name: 'Cách thử', exact: true })).toBeVisible();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fetchMock.mockClear();
  onFormations.mockClear();

  view.rerender(<CachCucPanel chartData={structuredClone(chart)} userInfo={{ ...birth, name: 'Clone' }} onFormations={onFormations} />);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(onFormations).not.toHaveBeenCalled();
});

it('WS10 #3: marks structural matches strictly by canonical formationId matching a released formation_peer and rejects same-name spoof without matching ID', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([
    { ...combination, name: 'Phụ Bật Củng Chủ', catalogId: 'phu_bat_cung_chu' },
    { ...combination, name: 'Phụ Bật Củng Chủ', catalogId: 'unrel' },
    { ...combination, name: 'Cách chưa phát hành', catalogId: 'chua_phat_hanh' },
  ])));
  const releasedChartResource = {
    status: 'available',
    palaces: [{
      palaceId: 'menh',
      readings: [{
        availability: 'released',
        interpretations: [{
          regime: 'formation_peer',
          formationId: 'phu-bat-cung-chu',
          formationName: 'Phụ Bật Củng Chủ',
        }],
      }],
    }],
  };
  render(<CachCucPanel chartData={chart} userInfo={birth} releasedChartResource={releasedChartResource} />);
  await screen.findAllByRole('button', { name: 'Phụ Bật Củng Chủ', exact: true });
  expect(screen.getAllByText(/Cách cục này đã có lời luận song song phát hành/)).toHaveLength(1);
  expect(screen.getAllByText('Lời luận cho cách cục này chưa được phát hành.')).toHaveLength(2);
});

it('P6E-T002 negative controls: rejects released formation_peer without formationId and prototype-name catalogId', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([
    { ...combination, name: 'Phụ Bật Củng Chủ', catalogId: 'phu_bat_cung_chu' },
    { ...combination, name: 'Prototype Constructor', catalogId: 'constructor' },
    { ...combination, name: 'Prototype ToString', catalogId: 'toString' },
  ])));
  const releasedChartResource = {
    status: 'available',
    palaces: [{
      palaceId: 'menh',
      readings: [{
        availability: 'released',
        interpretations: [
          { regime: 'formation_peer', formationName: 'Phụ Bật Củng Chủ' },
          { regime: 'formation_peer', formationId: 'constructor', formationName: 'Prototype Constructor' },
          { regime: 'formation_peer', formationId: 'tostring', formationName: 'Prototype ToString' },
        ],
      }],
    }],
  };
  render(<CachCucPanel chartData={chart} userInfo={birth} releasedChartResource={releasedChartResource} />);
  await screen.findByRole('button', { name: 'Phụ Bật Củng Chủ', exact: true });
  expect(screen.queryByText(/Cách cục này đã có lời luận song song phát hành/)).not.toBeInTheDocument();
  expect(screen.getAllByText('Lời luận cho cách cục này chưa được phát hành.')).toHaveLength(3);
});

it('WS10 F1: renders neutral loading/unavailable wording when releasedChartResource is not available and scopes non-overlapping available banner accurately', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => success([combination])));
  const view = render(<CachCucPanel chartData={chart} userInfo={birth} releasedChartResource={{ status: 'loading' }} />);
  await screen.findByRole('button', { name: 'Cách thử', exact: true });
  expect(screen.getByText(/đang kiểm tra trạng thái phát hành lời luận/)).toBeVisible();
  expect(screen.getByText('Đang kiểm tra trạng thái phát hành lời luận cho cách cục này.')).toBeVisible();
  expect(screen.queryByText(/Lời luận cho cách cục này chưa được phát hành/)).not.toBeInTheDocument();

  view.rerender(<CachCucPanel chartData={chart} userInfo={birth} releasedChartResource={{ status: 'unavailable' }} />);
  expect(screen.getByText(/hiện chưa tải được trạng thái phát hành lời luận của lá số/)).toBeVisible();
  expect(screen.getByText('Chưa tải được trạng thái phát hành lời luận cho cách cục này.')).toBeVisible();
  expect(screen.queryByText(/Lời luận cho cách cục này chưa được phát hành/)).not.toBeInTheDocument();

  view.rerender(<CachCucPanel chartData={chart} userInfo={birth} releasedChartResource={{ status: 'available', palaces: [] }} />);
  expect(screen.getByText(/hiện chưa có lời luận công khai phát hành cho các cách cục cấu trúc liệt kê bên dưới/)).toBeVisible();
  expect(screen.getByText('Lời luận cho cách cục này chưa được phát hành.')).toBeVisible();
});
