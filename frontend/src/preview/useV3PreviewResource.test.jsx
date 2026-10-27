import { afterEach, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import useV3PreviewResource, { PREVIEW_TIMEOUT_MS } from './useV3PreviewResource';
const initial = { chartId: 'opaque', starId: 'thien_phu', palaceId: 'menh' };
const committed = { chart: {}, input: { day: 10, month: 3, year: 1993, hour: 12, gender: 1 } };
const response = (selection, state = 'ready') => ({ schemaVersion: 'v3-preview/1', selection, state, units: [] });
afterEach(() => vi.useRealTimers());
it('is unavailable without a provider and never guesses an endpoint', () => {
  const fetcher = vi.spyOn(globalThis, 'fetch');
  const { result } = renderHook(() => useV3PreviewResource(initial, committed));
  expect(result.current).toBeUndefined();
  expect(fetcher).not.toHaveBeenCalled();
  fetcher.mockRestore();
});
it('aborts and ignores late star, palace and chart responses', async () => {
  const pending = [];
  const provider = vi.fn(request => new Promise(resolve => pending.push({ ...request, resolve })));
  const view = renderHook(({ selection }) => useV3PreviewResource(selection, committed, provider), { initialProps: { selection: initial } });
  await waitFor(() => expect(pending).toHaveLength(1));
  const selections = [{ ...initial, starId: 'tu_vi' }, { ...initial, palaceId: 'phu_the' }, { ...initial, chartId: 'next-revision' }];
  for (const selection of selections) {
    const previous = pending.at(-1);
    view.rerender({ selection });
    expect(view.result.current.state).toBe('loading');
    await waitFor(() => expect(pending.at(-1).selection).toEqual(selection));
    expect(previous.signal.aborted).toBe(true);
    await act(async () => previous.resolve(response(previous.selection, 'withheld')));
    expect(view.result.current.state).toBe('loading');
  }
  await act(async () => pending.at(-1).resolve(response(selections.at(-1))));
  expect(view.result.current.response.state).toBe('ready');
  view.unmount();
  expect(pending.at(-1).signal.aborted).toBe(true);
});
it.each(['chartId', 'starId', 'palaceId'])('rejects mismatched %s', async field => {
  const provider = () => response({ ...initial, [field]: 'wrong' });
  const { result } = renderHook(() => useV3PreviewResource(initial, committed, provider));
  await waitFor(() => expect(result.current.state).toBe('response'));
  expect(result.current.response).toBeNull();
});
it('reports provider failure without exposing private diagnostics', async () => {
  const provider = () => Promise.reject(new Error('private diagnostics'));
  const { result } = renderHook(() => useV3PreviewResource(initial, committed, provider));
  await waitFor(() => expect(result.current.response?.state).toBe('evaluation_failure'));
  expect(JSON.stringify(result.current)).not.toContain('private diagnostics');
});
it('times out and aborts a hanging provider', async () => {
  vi.useFakeTimers();
  let signal;
  const provider = request => { signal = request.signal; return new Promise(() => {}); };
  const { result } = renderHook(() => useV3PreviewResource(initial, committed, provider));
  await act(async () => {});
  await act(async () => vi.advanceTimersByTime(PREVIEW_TIMEOUT_MS));
  expect(signal.aborted).toBe(true);
  expect(result.current.response.state).toBe('evaluation_failure');
});

it('palace protocol aborts and hides late cross-palace and cross-chart responses without adding a star operand',async()=>{
  const pending=[],provider=vi.fn(request=>new Promise(resolve=>pending.push({...request,resolve})));
  const initialPalace={kind:'palace',chartId:'chart-A',palaceId:'menh'};
  const view=renderHook(({selection})=>useV3PreviewResource(selection,committed,provider),{initialProps:{selection:initialPalace}});
  await waitFor(()=>expect(pending).toHaveLength(1));
  for(const selection of [{...initialPalace,palaceId:'phu_the'},{...initialPalace,chartId:'chart-B'}]){
    const old=pending.at(-1);view.rerender({selection});
    await waitFor(()=>expect(pending.at(-1).selection).toEqual(selection));
    expect(pending.at(-1).selection).not.toHaveProperty('starId');expect(old.signal.aborted).toBe(true);
    await act(async()=>old.resolve({schemaVersion:'v3-palace-preview/1',selection:old.selection,state:'ready'}));
    expect(view.result.current.state).toBe('loading');
  }
  view.unmount();expect(pending.at(-1).signal.aborted).toBe(true);
});

it('chart protocol has no fabricated palace/star and ignores late responses across chart and protocol changes',async()=>{
 const pending=[],provider=vi.fn(request=>new Promise(resolve=>pending.push({...request,resolve})));
 const selected={kind:'chart',chartId:'chart-A'};
 const view=renderHook(({selection})=>useV3PreviewResource(selection,committed,provider),{initialProps:{selection:selected}});
 await waitFor(()=>expect(pending).toHaveLength(1));expect(pending[0].selection).toEqual(selected);
 for(const selection of [{kind:'palace',chartId:'chart-A',palaceId:'menh'},{kind:'chart',chartId:'chart-B'}]){
  const old=pending.at(-1);view.rerender({selection});await waitFor(()=>expect(pending.at(-1).selection).toEqual(selection));
  expect(old.signal.aborted).toBe(true);await act(async()=>old.resolve({schemaVersion:'v3-chart-preview/1',selection:old.selection,state:'ready'}));
  expect(view.result.current.state).toBe('loading');
 }
 expect(pending.at(-1).selection).not.toHaveProperty('palaceId');expect(pending.at(-1).selection).not.toHaveProperty('starId');
 view.unmount();expect(pending.at(-1).signal.aborted).toBe(true);
});
