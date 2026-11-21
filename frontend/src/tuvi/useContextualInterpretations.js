import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_BIRTH_INPUT, validateBirthInput } from './birthInput';
import { loadContextualInterpretations } from './contextualClient';

// Distinct empty results so a consumer can tell loading and failure from "nothing released" (contextualStatus).
const LOADING = Object.freeze({});
const NONE = Object.freeze({});
const STATUS = new WeakMap([[LOADING, 'loading']]);
const RETRY = new WeakMap();

/** 'loading' | 'error' | 'ready' for a value returned by the hook; any other map (e.g. a static default) is 'ready'. */
export function contextualStatus(byPalace) {
  return STATUS.get(byPalace) || 'ready';
}

/** Retry callback registered for a failed result returned by useContextualInterpretations, if any. */
export function retryContextual(byPalace) {
  return RETRY.get(byPalace);
}

/** One memory-only resource for the committed chart, shared by all its views. */
export default function useContextualInterpretations(chart, birth) {
  const active = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [snapshot, setSnapshot] = useState(null);
  const retry = useCallback(() => {
    setSnapshot(null);
    setAttempt(count => count + 1);
  }, []);
  const body = validateBirthInput(birth || {}) ? null
    : JSON.stringify(Object.fromEntries(Object.keys(DEFAULT_BIRTH_INPUT).map(key => [key, birth[key]])));
  useEffect(() => {
    if (!body || !chart) { active.current = null; return undefined; }
    let entry = active.current;
    if (!entry || entry.chart !== chart || entry.body !== body || entry.attempt !== attempt || entry.controller.signal.aborted) {
      entry = { chart, body, attempt, controller: new AbortController(), users: 0 };
      entry.promise = loadContextualInterpretations(JSON.parse(body), { signal: entry.controller.signal });
      active.current = entry;
    }
    entry.users += 1;
    let subscribed = true;
    entry.promise.then(result => {
      if (subscribed && active.current === entry) setSnapshot({ chart, body, attempt, result });
    });
    return () => {
      subscribed = false;
      entry.users -= 1;
      // Strict Mode's setup/cleanup/setup reuses the in-flight request. A real
      // unmount or replaced chart aborts after the last subscriber leaves.
      queueMicrotask(() => { if (!entry.users) entry.controller.abort(); });
    };
  }, [chart, body, attempt]);
  const result = snapshot?.chart === chart && snapshot.body === body && snapshot.attempt === attempt ? snapshot.result : null;
  return useMemo(() => {
    // Without a committed chart and valid birth input no request is made: nothing can apply.
    if (!body || !chart) return NONE;
    if (!result) return LOADING;
    if (result.status !== 'available') {
      const failed = Object.freeze({});
      STATUS.set(failed, 'error');
      RETRY.set(failed, retry);
      return failed;
    }
    const grouped = {};
    for (const item of result.interpretations) (grouped[item.palace] ||= []).push(item);
    return Object.freeze(Object.fromEntries(Object.entries(grouped).map(([id, items]) => [id, Object.freeze(items)])));
  }, [result, body, chart, retry]);
}
