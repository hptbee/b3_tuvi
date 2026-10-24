import { expect, it, vi } from 'vitest';
import { loadContextualInterpretations } from './contextualClient';
import { birthFixture, contextualItem, contextualPayload } from '../test/contextualFixtures';

it('uses POST body only, configured API, safe request options and the real public response shape', async () => {
  const fetcher = vi.fn(async () => new Response(JSON.stringify(contextualPayload(contextualItem()))));
  expect((await loadContextualInterpretations(birthFixture, { fetcher })).status).toBe('available');
  expect(fetcher).toHaveBeenCalledTimes(1);
  const [url, init] = fetcher.mock.calls[0];
  expect(url).toMatch(/\/api\/contextual-interpretations$/);
  expect(url).not.toContain('?');
  expect(init).toMatchObject({ method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error' });
  expect(JSON.parse(init.body)).toEqual(birthFixture);
});
it.each([400, 404, 429, 500, 503])('fails quietly on HTTP %i without retrying', async status => {
  const fetcher = vi.fn(async () => new Response('PRIVATE_INTERNAL_ERROR', { status }));
  expect(await loadContextualInterpretations(birthFixture, { fetcher })).toEqual({ status: 'unavailable' });
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it('rejects malformed JSON, declared oversized bodies and network failures', async () => {
  for (const fetcher of [async () => new Response('{'), async () => new Response('{}', { headers: { 'Content-Length': String(17 * 1024 * 1024) } }), async () => { throw Error('PRIVATE'); }]) {
    expect(['invalid_response', 'unavailable']).toContain((await loadContextualInterpretations(birthFixture, { fetcher })).status);
  }
});
it('cancels an oversized streamed body even without Content-Length', async () => {
  const response = new Response(new Uint8Array(16 * 1024 * 1024 + 1));
  const reader = response.body.getReader();
  const cancel = vi.spyOn(reader, 'cancel');
  const fetcher = async () => ({ ok: true, headers: new Headers(), body: { getReader: () => reader } });
  expect(await loadContextualInterpretations(birthFixture, { fetcher })).toEqual({ status: 'unavailable' });
  expect(cancel).toHaveBeenCalledTimes(1);
});
it('does not start a request when cancelled and enforces the request deadline', async () => {
  const fetcher = vi.fn(() => new Promise(() => {}));
  const controller = new AbortController(); controller.abort();
  expect(await loadContextualInterpretations(birthFixture, { fetcher, signal: controller.signal })).toEqual({ status: 'unavailable' });
  expect(fetcher).not.toHaveBeenCalled();
  vi.useFakeTimers();
  try {
    const pending = loadContextualInterpretations(birthFixture, { fetcher });
    await vi.advanceTimersByTimeAsync(8000);
    expect(await pending).toEqual({ status: 'unavailable' });
    expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true);
  } finally { vi.useRealTimers(); }
});
