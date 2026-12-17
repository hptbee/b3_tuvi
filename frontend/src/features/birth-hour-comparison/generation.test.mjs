import { expect, it, vi } from 'vitest';
import { BIRTH_HOURS } from './hours.mjs';
import { createChartGeneration } from './generation.mjs';

const birth = { day: 12, month: 3, year: 1990, gender: 1, name: 'private', notes: 'private' };
const chart = { tuviInfo: { boxes: { 1: {} } } };
const json = (payload = chart) => ({ ok: true, json: async () => payload });
const service = (fetchImpl) => createChartGeneration({ apiBase: 'http://localhost:5000/', fetchImpl });
const tick = async () => { for (let index = 0; index < 10; index++) await Promise.resolve(); };

it('limits active work, deduplicates and retains successful results across requests', async () => {
  const complete = new Map();
  const request = vi.fn((url, { body }) => new Promise((resolve) => {
    expect(url).toBe('http://localhost:5000/api/charts/generate');
    const { hour, ...rest } = JSON.parse(body);
    expect(rest).toEqual({ year: 1990, month: 3, day: 12, gender: 1 });
    complete.set(hour, () => { complete.delete(hour); resolve(json()); });
  }));
  const generator = service(request);
  const received = [];
  const first = generator.generate(birth, BIRTH_HOURS.slice(0, 5), { onResult: ({ scenario }) => received.push(scenario.id) });
  const second = generator.generate(birth, [BIRTH_HOURS[0], BIRTH_HOURS[5]]);
  expect(request).toHaveBeenCalledTimes(3);
  complete.get(3)();
  await tick();
  expect(received).toEqual(['dan']);
  expect(complete.size).toBe(3);
  while (complete.size) {
    [...complete.values()].forEach((finish) => finish());
    await tick();
  }
  expect((await first).map(({ scenario }) => scenario.id)).toEqual(BIRTH_HOURS.slice(0, 5).map(({ id }) => id));
  await second;
  await generator.generate(birth, BIRTH_HOURS.slice(0, 6));
  expect(request).toHaveBeenCalledTimes(6);
  generator.clear();
  const restarted = generator.generate(birth, [BIRTH_HOURS[0]]);
  complete.get(0)();
  await restarted;
  expect(request).toHaveBeenCalledTimes(7);
});

it('preserves a success while retrying a failed candidate and handles a malformed response', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(json())
    .mockResolvedValueOnce(json(null))
    .mockRejectedValueOnce(new Error('private network details'))
    .mockResolvedValueOnce(json());
  const generator = service(request);
  const results = await generator.generate(birth, BIRTH_HOURS.slice(0, 3));
  expect(results.map(({ status }) => status)).toEqual(['success', 'error', 'error']);
  expect(results[2].message).not.toContain('private');
  expect((await generator.generate(birth, [BIRTH_HOURS[1]]))[0].status).toBe('success');
  await generator.generate(birth, BIRTH_HOURS.slice(0, 2));
  expect(request).toHaveBeenCalledTimes(4);
});

it('aborts orphaned in-flight work, suppresses stale callbacks and preserves another subscriber', async () => {
  const complete = [];
  const request = vi.fn((url, { signal }) => new Promise((resolve, reject) => {
    complete.push({ resolve, signal });
    signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), { once: true });
  }));
  const generator = service(request);
  const controller = new AbortController();
  const stale = vi.fn();
  const pending = generator.generate(birth, BIRTH_HOURS.slice(0, 6), { signal: controller.signal, onResult: stale });
  const active = generator.generate(birth, [BIRTH_HOURS[0]]);
  controller.abort();
  await expect(pending).rejects.toHaveProperty('name', 'AbortError');
  expect(complete[0].signal.aborted).toBe(false);
  expect(complete.slice(1).every(({ signal }) => signal.aborted)).toBe(true);
  complete[0].resolve(json());
  await active;
  expect(stale).not.toHaveBeenCalled();
  expect(request).toHaveBeenCalledTimes(3);
  const restarted = generator.generate({ ...birth, gender: -1 }, [BIRTH_HOURS[0]]);
  complete[3].resolve(json());
  await restarted;
  expect(request).toHaveBeenCalledTimes(4);
});

it('stops queued network requests after rate limiting and respects Retry-After', async () => {
  const request = vi.fn().mockResolvedValue({
    ok: false, status: 429, headers: { get: () => '20' }, json: async () => ({}),
  });
  const generator = service(request);
  const result = await generator.generate(birth, BIRTH_HOURS);
  expect(result).toHaveLength(12);
  expect(result.every(({ status, message }) => status === 'error' && message.includes('giây'))).toBe(true);
  expect(request).toHaveBeenCalledTimes(3);
  await generator.generate(birth, [BIRTH_HOURS[11]]);
  expect(request).toHaveBeenCalledTimes(3);
});
