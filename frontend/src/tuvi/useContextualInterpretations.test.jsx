import { StrictMode } from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import useContextualInterpretations, { contextualStatus, retryContextual } from './useContextualInterpretations';
import { birthFixture, contextualItem, contextualPayload } from '../test/contextualFixtures';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const response = body => new Response(JSON.stringify(body));

it('fetches once in Strict Mode and ignores equivalent props or view changes', async () => {
  const fetcher = vi.fn(async () => response(contextualPayload(contextualItem())));
  vi.stubGlobal('fetch', fetcher);
  const store = vi.spyOn(Storage.prototype, 'setItem');
  const log = vi.spyOn(console, 'log');
  const chart = {};
  const view = renderHook(({ birth }) => useContextualInterpretations(chart, birth), { initialProps: { birth: { ...birthFixture,
    chart: { private: true }, releasePermission: true } }, wrapper: StrictMode });
  await waitFor(() => expect(view.result.current.menh).toHaveLength(1));
  view.rerender({ birth: { ...birthFixture } });
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual(birthFixture);
  expect(store).not.toHaveBeenCalled(); expect(log).not.toHaveBeenCalled();
});
it('invalidates A synchronously for B, aborts A, and rejects A even if its transport ignores cancellation', async () => {
  const pending = [];
  vi.stubGlobal('fetch', vi.fn((_, init) => new Promise(resolve => pending.push({ resolve, signal: init.signal }))));
  const view = renderHook(({ chart, birth }) => useContextualInterpretations(chart, birth), { initialProps: { chart: {}, birth: birthFixture } });
  view.rerender({ chart: {}, birth: { ...birthFixture, hour: 0 } });
  expect(view.result.current).toEqual({});
  await act(async () => {});
  expect(pending[0].signal.aborted).toBe(true);
  await act(async () => pending[1].resolve(response(contextualPayload(contextualItem({ conditionVi: 'Chart B condition' })))));
  expect(view.result.current.menh[0].conditionVi).toBe('Chart B condition');
  await act(async () => pending[0].resolve(response(contextualPayload(contextualItem({ conditionVi: 'STALE A' })))));
  expect(view.result.current.menh[0].conditionVi).toBe('Chart B condition');
});
it('hides old readings while the next chart loads and when birth validation fails', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => response(contextualPayload(contextualItem()))));
  const view = renderHook(({ chart, birth }) => useContextualInterpretations(chart, birth), { initialProps: { chart: {}, birth: birthFixture } });
  await waitFor(() => expect(view.result.current.menh).toHaveLength(1));
  view.rerender({ chart: {}, birth: { ...birthFixture, hour: '' } });
  expect(view.result.current).toEqual({});
  expect(fetch).toHaveBeenCalledTimes(1);
});
it('never retries a failure automatically, but recovers cleanly on explicit retry', async () => {
  let signal;
  const fetcher = vi.fn()
    .mockImplementationOnce(async (_, init) => { signal = init.signal; return new Response('{}', { status: 429 }); })
    .mockImplementationOnce(async () => response(contextualPayload(contextualItem({ conditionVi: 'Recovered' }))));
  vi.stubGlobal('fetch', fetcher);
  const chart = {};
  const view = renderHook(() => useContextualInterpretations(chart, birthFixture));
  await act(async () => {});
  expect(view.result.current).toEqual({});
  expect(contextualStatus(view.result.current)).toBe('error');
  expect(fetcher).toHaveBeenCalledTimes(1);
  const retry = retryContextual(view.result.current);
  expect(typeof retry).toBe('function');
  await act(async () => { retry(); });
  await waitFor(() => expect(view.result.current.menh?.[0]?.conditionVi).toBe('Recovered'));
  expect(fetcher).toHaveBeenCalledTimes(2);
  view.unmount(); await act(async () => {});
  expect(signal.aborted).toBe(false); // Completed transport needs no cancellation.
});

it('cancels an in-flight request on a real unmount', async () => {
  let signal;
  vi.stubGlobal('fetch', vi.fn((_, init) => { signal = init.signal; return new Promise(() => {}); }));
  const chart = {};
  const view = renderHook(() => useContextualInterpretations(chart, birthFixture));
  view.unmount(); await act(async () => {});
  expect(signal.aborted).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
});
