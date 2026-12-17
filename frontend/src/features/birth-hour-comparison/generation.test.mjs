import { expect, it, vi } from 'vitest';
import { BIRTH_HOURS } from './hours.mjs';
import { createChartGeneration } from './generation.mjs';
import { PALACE_FUNCTIONS } from './structure.mjs';

const birth = { day: 12, month: 3, year: 1990, gender: 1, name: 'private', notes: 'private' };
const chart = input => ({
  lunarInfo: {},
  tuviInfo: { menh: 1, than: 2, boxes: Object.fromEntries(PALACE_FUNCTIONS.map((_, index) => [index + 1, {}])) },
  normalizedChart: {
    ok: true, input, menhPalaceId: '1', thanPalaceId: '2',
    palaces: PALACE_FUNCTIONS.map(({ id }, index) => ({ functionId: id, branchId: index + 1, stars: [] })),
  },
});
const json = payload => ({ ok: true, json: async () => payload });
const success = (_, { body }) => json(chart(JSON.parse(body)));
const service = (fetchImpl) => createChartGeneration({ apiBase: 'http://localhost:5000/', fetchImpl });
const tick = async () => { for (let index = 0; index < 10; index++) await Promise.resolve(); };

it('limits active work, deduplicates and retains successful results across requests', async () => {
  const complete = new Map();
  const request = vi.fn((url, options) => new Promise((resolve) => {
    expect(url).toBe('http://localhost:5000/api/charts/generate');
    const { hour, ...rest } = JSON.parse(options.body);
    expect(rest).toEqual({ year: 1990, month: 3, day: 12, gender: 1 });
    complete.set(hour, () => { complete.delete(hour); resolve(success(url, options)); });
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
    .mockImplementationOnce(success)
    .mockResolvedValueOnce(json(null))
    .mockRejectedValueOnce(new Error('private network details'))
    .mockImplementationOnce(success);
  const generator = service(request);
  const results = await generator.generate(birth, BIRTH_HOURS.slice(0, 3));
  expect(results.map(({ status }) => status)).toEqual(['success', 'error', 'error']);
  expect(results[2].message).not.toContain('private');
  expect((await generator.generate(birth, [BIRTH_HOURS[1]]))[0].status).toBe('success');
  await generator.generate(birth, BIRTH_HOURS.slice(0, 2));
  expect(request).toHaveBeenCalledTimes(4);
});

it.each([
  ['missing normalized chart', value => { value.normalizedChart = null; }],
  ['incorrect clock hour', value => { value.normalizedChart.input.hour = 0; }],
  ['incorrect civil date', value => { value.normalizedChart.input.day++; }],
  ['incomplete normalized palace set', value => { value.normalizedChart.palaces.pop(); }],
])('rejects %s before caching and allows retry', async (_, damage) => {
  const request = vi.fn().mockImplementationOnce((url, options) => {
    const value = chart(JSON.parse(options.body));
    damage(value);
    return json(value);
  }).mockImplementation(success);
  const generator = service(request);
  const targets = [BIRTH_HOURS[11]];
  expect((await generator.generate(birth, targets))[0].status).toBe('error');
  expect((await generator.generate(birth, targets))[0].status).toBe('success');
  expect((await generator.generate(birth, targets))[0].status).toBe('success');
  expect(request).toHaveBeenCalledTimes(2);
});

it('aborts orphaned in-flight work, suppresses stale callbacks and preserves another subscriber', async () => {
  const complete = [];
  const request = vi.fn((url, options) => new Promise((resolve, reject) => {
    const { signal } = options;
    complete.push({ resolve: () => resolve(success(url, options)), signal });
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
  complete[0].resolve();
  await active;
  expect(stale).not.toHaveBeenCalled();
  expect(request).toHaveBeenCalledTimes(3);
  const restarted = generator.generate({ ...birth, gender: -1 }, [BIRTH_HOURS[0]]);
  complete[3].resolve();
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
