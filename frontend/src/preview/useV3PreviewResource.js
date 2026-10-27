import { useEffect, useState } from 'react';
import { adaptV3Preview } from '../tuvi/v3Preview';
import { adaptChartPreview } from '../tuvi/v3ChartPreview';
import { adaptPalacePreview } from '../tuvi/v3PalacePreview';
import { adaptTemporalPreview, temporalSelectionKey } from './temporalPreview';

export const PREVIEW_TIMEOUT_MS = 8000;
const envelope = (selection, state, units = []) => selection?.kind === 'temporal' ? ({schemaVersion:'v3-temporal-preview/1',selection,state,context:null}) : ({ schemaVersion: selection?.kind === 'chart' ? 'v3-chart-preview/1' : selection?.kind === 'palace' ? 'v3-palace-preview/1' : 'v3-preview/1', selection, state, units });
/** Provider({selection, committed:{chart,input}, signal}) -> Promise<v3-preview/1>.
 * No default endpoint, authentication assumption, logging, caching or persistence.
 */
export default function useV3PreviewResource(selection, committed, provider) {
  const [snapshot, setSnapshot] = useState(null);
  const chartId = selection?.chartId;
  const periodKey = selection?.kind === 'temporal' ? temporalSelectionKey(selection) : null;
  const starId = selection?.kind === 'temporal' ? '@temporal' : selection?.kind === 'chart' ? '@chart' : selection?.kind === 'palace' ? '@palace' : selection?.starId;
  const palaceId = ['chart','temporal'].includes(selection?.kind) ? '@chart' : selection?.palaceId;
  // The revision changes with every committed chart/input/convention change.
  const chart = committed?.chart;
  const input = committed?.input;
  useEffect(() => {
    if (!chartId || !starId || !palaceId || starId === '@temporal' && !periodKey || typeof provider !== 'function') return undefined;
    const selected = starId === '@temporal' ? JSON.parse(periodKey) : starId === '@chart' ? { kind: 'chart', chartId } : starId === '@palace' ? { kind: 'palace', chartId, palaceId } : { chartId, starId, palaceId };
    const controller = new AbortController();
    let active = true;
    const publish = response => {
      if (active && !controller.signal.aborted) setSnapshot({ chartId, starId, palaceId, periodKey, provider, resource: { state: 'response', response } });
    };
    const timer = setTimeout(() => {
      publish(envelope(selected, 'evaluation_failure'));
      active = false;
      controller.abort();
    }, PREVIEW_TIMEOUT_MS);
    Promise.resolve().then(() => {
      if (!active) return undefined;
      setSnapshot({ chartId, starId, palaceId, periodKey, provider, resource: { state: 'loading', selection: selected } });
      return provider({ selection: selected, committed: { chart, input }, signal: controller.signal });
    }).then(async response => {
      if (!active || controller.signal.aborted) return;
      // Strip unknown fields before retaining any response in component memory.
      const model = starId === '@temporal' ? await adaptTemporalPreview(response, selected, {chart,input}) : starId === '@chart' ? await adaptChartPreview(response, selected) : starId === '@palace' ? adaptPalacePreview(response, selected) : adaptV3Preview(response, selected);
      const state = ['empty', 'unresolved', 'not_evaluable', 'ready'].includes(model.state) ? 'ready' : model.state;
      publish(model.state === 'invalid_response' ? null : ['@palace','@chart','@temporal'].includes(starId) && model.state === 'ready' ? model : envelope(selected, state, model.units));
      clearTimeout(timer);
    }).catch(() => {
      publish(envelope(selected, 'evaluation_failure'));
      clearTimeout(timer);
    });
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [chartId, starId, palaceId, periodKey, provider, chart, input]);
  if (!selection || selection.kind === 'temporal' && !periodKey || typeof provider !== 'function') return undefined;
  return snapshot?.chartId === chartId && snapshot.starId === starId && snapshot.palaceId === palaceId && snapshot.periodKey === periodKey && snapshot.provider === provider
    ? snapshot.resource : { state: 'loading', selection };
}
