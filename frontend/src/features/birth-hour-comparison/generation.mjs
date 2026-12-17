import { publicApiFailure } from '../../utils/publicApiFailure.js';
import { rateLimitText, STATE_TEXT } from '../../tuvi/vocabulary.js';
import { hourBranch, validateComparisonBirth } from './hours.mjs';

const CONCURRENCY = 3;
const abortError = () => new DOMException('Đã dừng lập lá số.', 'AbortError');

export function createChartGeneration({ apiBase, fetchImpl = (...args) => fetch(...args) }) {
  const endpoint = `${apiBase.replace(/\/$/, '')}/api/charts/generate`;
  const cache = new Map();
  const jobs = new Map();
  const queue = new Set();
  let active = 0;
  let rateLimitedUntil = 0;

  function settle(job, result) {
    if (jobs.get(job.key) === job) jobs.delete(job.key);
    job.resolve(result);
  }

  async function run(job) {
    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(job.payload),
        signal: job.controller.signal,
      });
      if (response.status === 429) {
        const retry = response.headers?.get?.('Retry-After');
        const seconds = /^\d+$/.test(retry ?? '') ? Number(retry) : 60;
        const delay = Number.isSafeInteger(seconds) && seconds > 0 ? seconds : 60;
        rateLimitedUntil = Math.max(rateLimitedUntil, Date.now() + delay * 1000);
      }
      const chart = await response.json().catch(() => null);
      if (!response.ok) {
        settle(job, { status: 'error', message: publicApiFailure(response, chart).message });
      } else if (!chart?.tuviInfo?.boxes || typeof chart.tuviInfo.boxes !== 'object' || Array.isArray(chart.tuviInfo.boxes)) {
        settle(job, { status: 'error', message: STATE_TEXT.temporaryError });
      } else if (!job.controller.signal.aborted) {
        // A session retains only a small set of successful casts.
        if (cache.size >= 48) cache.delete(cache.keys().next().value);
        cache.set(job.key, chart);
        settle(job, { status: 'success', chart });
      }
    } catch {
      if (!job.controller.signal.aborted) settle(job, { status: 'error', message: STATE_TEXT.networkError });
    } finally {
      active--;
      pump();
    }
  }

  function pump() {
    while (active < CONCURRENCY && queue.size > 0) {
      const job = queue.values().next().value;
      queue.delete(job);
      const seconds = Math.ceil((rateLimitedUntil - Date.now()) / 1000);
      if (seconds > 0) {
        settle(job, { status: 'error', message: rateLimitText(seconds <= 3600 ? seconds : 0) });
      } else {
        active++;
        void run(job);
      }
    }
  }

  function subscribe(scenario, birth, signal) {
    if (signal?.aborted) return Promise.reject(abortError());
    const { year, month, day, gender } = birth;
    const { hour } = hourBranch(scenario.hour);
    const payload = { year, month, day, gender, hour };
    const key = [year, month, day, gender, hour].join(':');
    if (cache.has(key)) return Promise.resolve({ status: 'success', chart: cache.get(key) });

    let job = jobs.get(key);
    if (!job) {
      let resolve;
      const promise = new Promise((finish) => { resolve = finish; });
      job = { key, payload, controller: new AbortController(), promise, resolve, subscribers: 0 };
      jobs.set(key, job);
      queue.add(job);
    }
    job.subscribers++;
    const subscribed = new Promise((resolve, reject) => {
      function cleanup() {
        signal?.removeEventListener('abort', cancel);
        job.controller.signal.removeEventListener('abort', cancel);
        job.subscribers--;
      }
      function cancel() {
        cleanup();
        reject(abortError());
        if (job.subscribers === 0 && jobs.get(key) === job) abortJob(job);
      }
      signal?.addEventListener('abort', cancel, { once: true });
      job.controller.signal.addEventListener('abort', cancel, { once: true });
      job.promise.then((result) => {
        if (!signal?.aborted && !job.controller.signal.aborted) {
          cleanup();
          resolve(result);
        }
      });
    });
    pump();
    return subscribed;
  }

  function abortJob(job) {
    jobs.delete(job.key);
    queue.delete(job);
    job.controller.abort();
    job.resolve();
  }

  return {
    async generate(birth, scenarios, { signal, onResult } = {}) {
      const issue = validateComparisonBirth(birth);
      if (issue) throw new Error(issue.message);
      if (signal?.aborted) throw abortError();
      const unique = new Map();
      for (const scenario of scenarios) {
        const branch = hourBranch(scenario?.hour);
        if (!branch) throw new Error('Giờ sinh không hợp lệ.');
        if (!unique.has(branch.id)) unique.set(branch.id, scenario);
      }
      return Promise.all([...unique.values()].map(async (scenario) => {
        const result = { scenario, ...await subscribe(scenario, birth, signal) };
        if (signal?.aborted) throw abortError();
        onResult?.(result);
        return result;
      }));
    },
    clear() {
      cache.clear();
      [...jobs.values()].forEach(abortJob);
    },
  };
}
