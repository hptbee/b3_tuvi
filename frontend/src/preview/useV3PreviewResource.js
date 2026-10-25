import { useEffect, useState } from 'react';
import { adaptV3Preview } from '../tuvi/v3Preview';

export const PREVIEW_TIMEOUT_MS = 8000;
const envelope = (selection, state, units = []) => ({ schemaVersion: 'v3-preview/1', selection, state, units });
/** Provider({selection, committed:{chart,input}, signal}) -> Promise<v3-preview/1>.
 * No default endpoint, authentication assumption, logging, caching or persistence.
 */
export default function useV3PreviewResource(selection, committed, provider) {
  const [snapshot, setSnapshot] = useState(null);
  const chartId = selection?.chartId;
  const starId = selection?.starId;
  const palaceId = selection?.palaceId;
  // The revision changes with every committed chart/input/convention change.
  const chart = committed?.chart;
  const input = committed?.input;
  useEffect(() => {
    if (!chartId || !starId || !palaceId || typeof provider !== 'function') return undefined;
    const selected = { chartId, starId, palaceId };
    const controller = new AbortController();
    let active = true;
    const publish = response => {
      if (active && !controller.signal.aborted) setSnapshot({ chartId, starId, palaceId, provider, resource: { state: 'response', response } });
    };
    const timer = setTimeout(() => {
      publish(envelope(selected, 'evaluation_failure'));
      active = false;
      controller.abort();
    }, PREVIEW_TIMEOUT_MS);
    Promise.resolve().then(() => {
      if (!active) return undefined;
      setSnapshot({ chartId, starId, palaceId, provider, resource: { state: 'loading', selection: selected } });
      return provider({ selection: selected, committed: { chart, input }, signal: controller.signal });
    }).then(response => {
      if (!active || controller.signal.aborted) return;
      // Strip unknown fields before retaining any response in component memory.
      const model = adaptV3Preview(response, selected);
      const state = ['empty', 'unresolved', 'not_evaluable', 'ready'].includes(model.state) ? 'ready' : model.state;
      publish(model.state === 'invalid_response' ? null : envelope(selected, state, model.units));
      clearTimeout(timer);
    }).catch(() => {
      publish(envelope(selected, 'evaluation_failure'));
      clearTimeout(timer);
    });
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [chartId, starId, palaceId, provider, chart, input]);
  if (!selection || typeof provider !== 'function') return undefined;
  return snapshot?.chartId === chartId && snapshot.starId === starId && snapshot.palaceId === palaceId && snapshot.provider === provider
    ? snapshot.resource : { state: 'loading', selection };
}
