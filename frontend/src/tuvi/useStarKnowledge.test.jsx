import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import useStarKnowledge from './useStarKnowledge';
const starA = { starId: 'tu_vi', name: 'Tử Vi' };
const starB = { starId: 'thien_co', name: 'Thiên Cơ' };
const pendingClient = () => {
  const pending = [];
  return { pending, load: vi.fn((starId, { signal }) => new Promise(resolve => pending.push({ starId, signal, resolve }))) };
};
const flush = async () => act(async () => {});
const settle = async (request, status = 'withheld') => act(async () => request.resolve({ status }));
it('isolates a completed A visit from A → B → A and ignores late B results', async () => {
  const client = pendingClient();
  const view = renderHook(({ star }) => useStarKnowledge(star, true, client), { initialProps: { star: starA } });
  await flush(); await settle(client.pending[0], 'available');
  view.rerender({ star: starB }); await flush();
  view.rerender({ star: starA }); await flush();
  expect(view.result.current.knowledge.status).toBe('loading');
  await settle(client.pending[1], 'not_found');
  expect(view.result.current.knowledge.status).toBe('loading');
  await settle(client.pending[2]);
  expect(view.result.current.knowledge.status).toBe('withheld');
});
it('clears completed content across close/reopen and client replacement', async () => {
  const client = pendingClient();
  const view = renderHook(({ enabled, api }) => useStarKnowledge(starA, enabled, api), { initialProps: { enabled: true, api: client } });
  await flush(); await settle(client.pending[0], 'available');
  view.rerender({ enabled: false, api: client });
  expect(view.result.current.knowledge.status).toBe('loading');
  view.rerender({ enabled: true, api: client }); await flush();
  expect(view.result.current.knowledge.status).toBe('loading');
  expect(client.pending[0].signal.aborted).toBe(true);
  await settle(client.pending[1], 'available');
  const replacement = pendingClient();
  view.rerender({ enabled: true, api: replacement }); await flush();
  expect(view.result.current.knowledge.status).toBe('loading');
  await settle(replacement.pending[0]);
  expect(view.result.current.knowledge.status).toBe('withheld');
});
it('aborts unmount, handles rejection safely and retries a fresh request', async () => {
  const api = { load: vi.fn().mockRejectedValueOnce(new Error('PRIVATE')) };
  const view = renderHook(() => useStarKnowledge(starA, true, api));
  await flush(); expect(view.result.current.knowledge).toEqual({ status: 'network_failure' });
  view.unmount(); expect(api.load.mock.calls[0][1].signal.aborted).toBe(true);
  const client = pendingClient();
  const retryView = renderHook(() => useStarKnowledge(starA, true, client));
  await flush(); await settle(client.pending[0], 'server_error');
  act(() => retryView.result.current.retry()); await flush();
  expect(retryView.result.current.knowledge.status).toBe('loading');
  expect(client.pending[0].signal.aborted).toBe(true);
  await settle(client.pending[1]);
  expect(retryView.result.current.knowledge.status).toBe('withheld');
});
it('never loads disabled or unsupported identities', async () => {
  const client = pendingClient();
  const view = renderHook(({ star, enabled }) => useStarKnowledge(star, enabled, client), { initialProps: { star: starA, enabled: false } });
  await flush(); view.rerender({ star: { name: 'Văn Xương' }, enabled: true });
  expect(view.result.current.knowledge.status).toBe('unsupported');
  expect(client.load).not.toHaveBeenCalled();
});

it('connects the default view client to the configured public detail endpoint', async () => {
  const fetcher = vi.fn().mockResolvedValue({ status: 200, ok: true, text: async () => JSON.stringify({
    schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
    publication: { audience: 'public', state: 'withheld' }
  }) });
  vi.stubGlobal('fetch', fetcher);
  const view = renderHook(() => useStarKnowledge(starA, true));
  try {
    await flush();
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe(`${(await import('../apiBase')).API_BASE}/api/stars/tu_vi`);
    expect(options).toMatchObject({ method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'error' });
    expect(view.result.current.knowledge).toEqual({ status: 'withheld' });
  } finally { view.unmount(); vi.unstubAllGlobals(); }
});
