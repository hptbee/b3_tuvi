import { publicApiFailure } from '../../utils/publicApiFailure.js';
import { CATEGORY_LABELS } from '../../tuvi/chartModel.js';
import { CONTEXT_STAR_NAMES } from '../../tuvi/publicStarIdentities.js';
import { rateLimitText, STATE_TEXT } from '../../tuvi/vocabulary.js';
import { hourBranch, validateComparisonBirth } from './hours.mjs';
import { normalizeComparisonChart } from './structure.mjs';

const CONCURRENCY = 3;
const MAJOR_STAR_COUNT = 14;
const STAR_LISTS = [
  ['major', 'majorStars'], ['good', 'goodStars'], ['bad', 'badStars'], ['minor', 'minorStars'],
];
const abortError = () => new DOMException('Đã dừng lập lá số.', 'AbortError');
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function matchesStarInventory(palaces, boxes) {
  const seen = new Set();
  let majorCount = 0;
  for (const { branchId, stars } of palaces) {
    const box = boxes[branchId];
    if (!isRecord(box)) return false;
    const byList = new Map(STAR_LISTS.map(([list]) => [list, []]));
    for (const star of stars) {
      const list = byList.get(star.list);
      if (!list || typeof star.displayName !== 'string' || !star.displayName.trim()
        || !Object.hasOwn(CONTEXT_STAR_NAMES, star.starId) || star.canonicalName !== CONTEXT_STAR_NAMES[star.starId]
        || !Object.hasOwn(CATEGORY_LABELS, star.category)
        || (star.list === 'major') !== (star.category === 'chinh_tinh')
        || seen.has(star.starId)) return false;
      seen.add(star.starId);
      list.push(star.displayName);
    }
    for (const [list, field] of STAR_LISTS) {
      // The public engine omits minorStars when no separate minor list is emitted.
      const legacy = list === 'minor' && !Object.hasOwn(box, field) ? [] : box[field];
      const names = byList.get(list);
      if (!Array.isArray(legacy) || legacy.length !== names.length
        || !legacy.every(name => typeof name === 'string' && name.trim())) return false;
      const sortedLegacy = [...legacy].sort();
      if (!names.sort().every((name, index) => name === sortedLegacy[index])) return false;
    }
    majorCount += byList.get('major').length;
  }
  return majorCount === MAJOR_STAR_COUNT;
}

function validateChartResponse(chart, payload) {
  const input = chart?.normalizedChart?.input;
  const boxes = chart?.tuviInfo?.boxes;
  if (!isRecord(input) || !Object.entries(payload).every(([key, value]) => input[key] === value)
    || !isRecord(boxes) || !isRecord(chart.lunarInfo)) return null;
  const normalized = normalizeComparisonChart(chart);
  if (!normalized.complete || !normalized.starsComplete
    || normalized.facts.menhBranch === null || normalized.facts.thanBranch === null
    || normalized.facts.menhBranch !== chart.tuviInfo.menh || normalized.facts.thanBranch !== chart.tuviInfo.than
    || !matchesStarInventory(chart.normalizedChart.palaces, boxes)) return null;
  return normalized;
}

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
      } else if (!job.controller.signal.aborted) {
        const normalized = validateChartResponse(chart, job.payload);
        if (!normalized) {
          settle(job, { status: 'error', message: STATE_TEXT.temporaryError });
          return;
        }
        const result = { status: 'success', chart, normalized };
        // A session retains only a small set of successful casts.
        if (cache.size >= 48) cache.delete(cache.keys().next().value);
        cache.set(job.key, result);
        settle(job, result);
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
    const hour = scenario.calculationHour;
    const payload = { year, month, day, gender, hour };
    const key = [year, month, day, gender, hour].join(':');
    if (cache.has(key)) return Promise.resolve(cache.get(key));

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
        const branch = hourBranch(scenario?.calculationHour);
        if (!branch || branch.id !== scenario.id || branch.calculationHour !== scenario.calculationHour) {
          throw new Error('Giờ sinh không hợp lệ.');
        }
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
