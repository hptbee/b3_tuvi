import { afterEach, beforeEach, it, expect, vi } from 'vitest';
import { cleanup, render, screen, within, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TuViChart from '../components/TuViChart';
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';
import { syntheticUnit } from './test/syntheticFixtures';

const names = Object.entries(CONTEXT_STAR_NAMES).slice(0, 14);
// Deliberately synthetic UI geometry, not an attainable natal chart or domain oracle.
function fixture() {
  const normalizedChart = { ok: true, menhPalaceId: '1', palaces: [1, 2].map((id, index) => ({
    id: String(id), functionLabel: index ? 'PHU THÊ' : 'MỆNH',
    stars: names.slice(index * 7, index * 7 + 7).map(([starId, name]) => ({ instanceId: `${id}:${starId}`, starId, canonicalName: name, displayName: name, list: 'major', category: 'chinh_tinh' }))
  })) };
  const boxes = Object.fromEntries([1, 2].map((id, index) => [id, { cungName: index ? 'PHU THÊ' : 'MỆNH', chiName: index ? 'Sửu' : 'Tí', majorStars: normalizedChart.palaces[index].stars.map(s => s.displayName), goodStars: [], badStars: [] }]));
  return { tuviInfo: { boxes, menh: 1 }, normalizedChart, calendar: { convention: 'synthetic-v1' } };
}
const input = { day: 10, month: 3, year: 1993, hour: 12, gender: 1 };
const output = (selection, units = []) => ({ schemaVersion: 'v3-preview/1', selection, state: 'ready', units });
function show(chart, provider) {
  return <TuViChart {...chart} userInfo={input} internalPreviewContext={{ chartData: chart, userInfo: input, provider }} />;
}
beforeEach(() => {
  vi.stubEnv('MODE', 'internal-preview');
  vi.stubGlobal('fetch', vi.fn((url, options) => {
    if (url.endsWith('/api/released-interpretations/v3')) return Promise.resolve(new Response(JSON.stringify({
      schema: 'b3.v3-public-interpretations/2', availability: 'none_released', undetermined: false,
      selection: JSON.parse(options.body).selection, interpretations: []
    })));
    return Promise.reject(new Error('unexpected request'));
  }));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
it('uses the existing star selection for all14 identities and retains public quick-view controls', async () => {
  const chart = fixture();
  const provider = vi.fn(({ selection }) => output(selection));
  const { container } = render(show(chart, provider));
  let chartId;
  for (const [starId] of names) {
    const button = container.querySelector(`[data-star-key$=":${starId}"]`);
    await userEvent.click(button);
    await waitFor(() => expect(provider.mock.calls.at(-1)?.[0].selection.starId).toBe(starId));
    const request = provider.mock.calls.at(-1)[0];
    chartId ??= request.selection.chartId;
    expect(request.selection.chartId).toBe(chartId);
    expect(request.selection.palaceId).toBe(names.findIndex(([id]) => id === starId) < 7 ? 'menh' : 'phu_the');
    expect(request.committed.input).toBe(input);
    expect(request.committed.chart).toBe(chart);
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: /Kiến thức chung về sao/ })).toBeInTheDocument();
  }
  await userEvent.click(screen.getByRole('button', { name: 'Đóng thông tin' }));
  await userEvent.click(container.querySelector('[data-star-key$=":tu_vi"]'));
  await waitFor(() => expect(provider).toHaveBeenCalledTimes(15));
  expect(provider.mock.calls.at(-1)[0].selection.chartId).toBe(chartId);
  expect(chartId).toMatch(/^v3-[0-9a-f-]{36}$/);
  // The private provider stays in process; only the separate public released-unit endpoint is fetched.
  // The 15th repeat click on :tu_vi with the same birth and selection is served from v3PublicClient cache.
  expect(fetch).toHaveBeenCalledTimes(14);
  fetch.mock.calls.forEach(([url, options], index) => {
    expect(url).toMatch(/\/api\/released-interpretations\/v3$/);
    const { selection } = provider.mock.calls[index][0];
    expect(JSON.parse(options.body)).toEqual({ input, selection: { starId: selection.starId, palaceId: selection.palaceId } });
  });
});
it('clears previous content on star/palace/committed-chart changes and ignores late responses', async () => {
  const pending = [];
  const provider = request => new Promise(resolve => pending.push({ ...request, resolve }));
  const chart = fixture();
  const view = render(show(chart, provider));
  const click = async id => userEvent.click(view.container.querySelector(`[data-star-key$=":${id}"]`));
  await click(names[0][0]);
  await waitFor(() => expect(pending).toHaveLength(1));
  await act(async () => pending[0].resolve(output(pending[0].selection, [syntheticUnit({ text: 'SYNTHETIC-FIRST-RESULT' })])));
  expect(await screen.findByText('SYNTHETIC-FIRST-RESULT')).toBeVisible();
  await click(names[1][0]);
  expect(screen.queryByText('SYNTHETIC-FIRST-RESULT')).not.toBeInTheDocument();
  await waitFor(() => expect(pending).toHaveLength(2));
  await click(names[7][0]);
  await waitFor(() => expect(pending).toHaveLength(3));
  expect(pending[1].signal.aborted).toBe(true);
  await act(async () => pending[1].resolve(output(pending[1].selection, [syntheticUnit({ text: 'SYNTHETIC-STALE' })])));
  expect(screen.queryByText('SYNTHETIC-STALE')).not.toBeInTheDocument();
  const originalRevision = pending[2].selection.chartId;
  chart.calendar.convention = 'synthetic-v2';
  view.rerender(show(chart, provider));
  await waitFor(() => expect(pending).toHaveLength(4));
  expect(pending[3].selection.chartId).not.toBe(originalRevision);
  expect(pending[2].signal.aborted).toBe(true);
  const nextChart = fixture();
  view.rerender(show(nextChart, provider));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(pending[3].signal.aborted).toBe(true);
  await click(names[0][0]);
  await waitFor(() => expect(pending).toHaveLength(5));
  expect(pending[4].selection.chartId).not.toBe(originalRevision);
});
it('shows honest unavailable state without provider; ordinary dev never invokes injected provider', async () => {
  const chart = fixture();
  const view = render(show(chart));
  await userEvent.click(view.container.querySelector('[data-star-key$=":tu_vi"]'));
  expect(await screen.findByText('Chưa có kết nối xem trước nội bộ.')).toBeVisible();
  vi.stubEnv('MODE', 'development');
  const provider = vi.fn();
  view.rerender(show(chart, provider));
  expect(screen.queryByRole('region', { name: 'Xem trước diễn giải V3 nội bộ' })).not.toBeInTheDocument();
  expect(provider).not.toHaveBeenCalled();
});
it('preserves provider source text, full clauses, disputes and separate indeterminate states', async () => {
  const units = [
    syntheticUnit({ id: 'applies' }),
    syntheticUnit({ id: 'unresolved', status: 'UNRESOLVED', text: 'SYNTHETIC unknown operand', reasons: ['Synthetic unknown operand reason'] }),
    syntheticUnit({ id: 'missing', status: 'NOT_EVALUABLE', text: 'SYNTHETIC missing input', reasons: ['Synthetic missing input reason'] }),
    syntheticUnit({ id: 'excluded', status: 'EXCLUDED', text: 'SYNTHETIC excluded', reasons: ['Synthetic matched exclusion'] }),
    ...['left', 'right'].map((id, i) => syntheticUnit({ id, status: 'CONTESTED', text: `SYNTHETIC disputed ${id}`, relationLabel: 'Synthetic unresolved dispute', relatedUnitIds: [i ? 'left' : 'right'] }))
  ];
  const provider = ({ selection }) => output(selection, units);
  const view = render(show(fixture(), provider));
  await userEvent.click(view.container.querySelector('[data-star-key$=":tu_vi"]'));
  const applies = await screen.findByRole('region', { name: 'Diễn giải áp dụng' });
  expect(applies).toHaveTextContent(units[0].text);
  for (const clause of [...units[0].conditions, ...units[0].exclusions, ...units[0].cautions]) expect(applies).toHaveTextContent(clause);
  expect(screen.getByRole('region', { name: 'Diễn giải chưa xác định' })).toHaveTextContent('SYNTHETIC unknown operand');
  expect(screen.getByRole('region', { name: 'Diễn giải không thể đánh giá' })).toHaveTextContent('SYNTHETIC missing input');
  const disputed = screen.getByRole('region', { name: 'Diễn giải còn tranh luận' });
  expect(disputed).toHaveTextContent('SYNTHETIC disputed left');
  expect(disputed).toHaveTextContent('SYNTHETIC disputed right');
  expect(disputed).toHaveTextContent('Synthetic unresolved dispute');
  expect(applies).not.toHaveTextContent('SYNTHETIC excluded');
  await userEvent.click(screen.getByText('Giải thích kỹ thuật: không áp dụng / bị loại trừ'));
  expect(screen.getByText('SYNTHETIC excluded')).toBeVisible();
});
