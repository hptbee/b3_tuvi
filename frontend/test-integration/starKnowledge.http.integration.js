// @vitest-environment node
import { createServer } from 'node:http';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
// Native loading keeps node:sqlite and top-level await out of Vite 5 transformation.
const here = path.dirname(fileURLToPath(import.meta.url));
const loadApp = createRequire(import.meta.url)('../../backend/test/fixtures/loadApp.cjs');
let createApp;
let createStarReleaseRuntime;
beforeAll(async () => {
  ({ createApp } = await loadApp());
  ({ createStarReleaseRuntime } = await import(pathToFileURL(path.resolve(here, '../../backend/src/knowledge/stars/starReleaseV2.js')).href));
}, 60000);
import { createStarKnowledgeClient } from '../src/tuvi/starKnowledge';

const ids = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'];
const servers = [];
async function listen(handler) {
  const server = createServer(handler);
  servers.push(server);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}
const clientAt = (base, path = id => `/api/stars/${id}`) => createStarKnowledgeClient({
  fetcher: globalThis.fetch, endpointForStar: id => `${base}${path(id)}`
});
afterEach(async () => {
  await Promise.all(servers.splice(0).map(server => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
    server.closeAllConnections();
  })));
});

describe('real HTTP mounted Star Knowledge API', () => {
  it('serves all 14 released major stars cleanly through the production app, with no internal digests', async () => {
    const base = await listen(createApp());
    const response = await fetch(`${base}/api/stars/`);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    const index = await response.json();
    expect(index.schema).toBe('b3.public-star-index/1');
    expect(index.stars.map(star => star.starId).sort()).toEqual([...ids].sort());
    expect(index.stars.every(star => star.publication?.state === 'released')).toBe(true);
    const client = clientAt(base);
    for (const id of ids) {
      const raw = await fetch(`${base}/api/stars/${id}`);
      expect(raw.status).toBe(200);
      const body = await raw.json();
      expect(body.publication).toEqual({ state: 'released', audience: 'public' });
      expect(body).not.toHaveProperty('contentDigest');
      expect(body.content?.paragraphs?.length).toBeGreaterThan(0);
      const loaded = await client.load(id);
      expect(loaded.status).toBe('available');
      expect(loaded.record.starId).toBe(id);
    }
  });
  it('keeps every identity withheld with no content through a fail-closed empty release runtime', async () => {
    const base = await listen(createApp({ starRelease: createStarReleaseRuntime(null) }));
    const client = clientAt(base);
    for (const id of ids) {
      const raw = await fetch(`${base}/api/stars/${id}`);
      expect(raw.status).toBe(200);
      const body = await raw.json();
      expect(body.publication).toEqual({ state: 'withheld', audience: 'public' });
      expect(body).not.toHaveProperty('content');
      expect(body).not.toHaveProperty('contentDigest');
      expect(await client.load(id)).toEqual({ status: 'withheld' });
    }
  });
  it('maps a real mounted 404, without allowing an unsupported identity onto the network', async () => {
    const base = await listen(createApp());
    expect(await clientAt(base, () => '/api/stars/unknown').load('tu_vi')).toEqual({ status: 'not_found' });
    expect(await clientAt(base).load('unknown')).toEqual({ status: 'unsupported' });
  });
  it('maps the actual shared API limiter to rate_limited', async () => {
    const base = await listen(createApp({ publicRateLimit: { limit: 1 } }));
    const client = clientAt(base);
    expect((await client.load('tu_vi')).status).toBe('available');
    expect(await client.load('thien_co')).toEqual({ status: 'rate_limited' });
  });
});

// Failure injection is confined to this ephemeral HTTP server, never publication artifacts.
describe('real HTTP transport failures', () => {
  it.each([[503, '{}', 'server_error'], [200, '{broken', 'invalid_response'],
    [200, '{"schema":"wrong"}', 'invalid_response']])('fails closed for status %s and body %s', async (status, body, expected) => {
    const base = await listen((req, res) => { res.writeHead(status); res.end(body); });
    expect(await clientAt(base).load('tu_vi')).toEqual({ status: expected });
  });
  it('deduplicates in-flight HTTP, isolates cancellation, and retries an uncached server error', async () => {
    let requests = 0;
    let arrived;
    const arrival = new Promise(resolve => { arrived = resolve; });
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const base = await listen(async (req, res) => {
      requests += 1;
      arrived();
      await gate;
      res.writeHead(requests === 1 ? 503 : 404);
      res.end('{}');
    });
    const client = clientAt(base);
    const controller = new AbortController();
    const cancelled = client.load('tu_vi', { signal: controller.signal });
    const survivor = client.load('tu_vi');
    const rejection = expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
    await arrival;
    controller.abort();
    await rejection;
    release();
    expect(await survivor).toEqual({ status: 'server_error' });
    expect(requests).toBe(1);
    expect(await client.load('tu_vi')).toEqual({ status: 'not_found' });
    expect(requests).toBe(2);
  });
});
