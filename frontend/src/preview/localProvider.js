// Only the explicit local inspector import graph includes this provider. No credentials or research assets.
import { adaptV3Preview } from '../tuvi/v3Preview.js';
const canonical = value => value && typeof value === 'object' ? Array.isArray(value) ? value.map(canonical)
  : Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
export async function createPreviewRequest({ selection, committed }) {
  const chart = committed?.chart?.normalizedChart;
  if (!chart?.ok || committed.chart.calendar?.convention !== 'b3-vietnamese-utc7/v1') throw new Error('Missing committed chart');
  const { calendar: _calendar, ...chartCore } = chart;
  const normalized = { ...chartCore, input: { ...chart.input, name: '' } };
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(canonical(normalized))));
  return { selection, input: Object.fromEntries(['day', 'month', 'year', 'hour', 'gender'].map(key => [key, committed.input[key]])),
    chartDigest: [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join(''),
    profile: { engineVersion: 'b3-normalized-natal-v1', schoolId: chart.schoolId, calendarConvention: committed.chart.calendar.convention,
      brightnessProfile: null, tuHoaTable: 'RUNTIME_ENGINE', chuMenhBy: 'yearChi' } };
}
export async function fetchLocalPreview({ selection, committed, signal }) {
  const request = await createPreviewRequest({ selection, committed });
  if (signal?.aborted) throw new Error('Cancelled');
  const response = await fetch('/__internal/v3-preview', { method: 'POST', headers: { 'content-type': 'application/json', 'x-b3-v3-preview': '1' },
    credentials: 'same-origin', cache: 'no-store', body: JSON.stringify(request), signal });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) throw new Error('Evaluation failed');
  const reader = response.body.getReader(), parts = [];
  let bytes = 0;
  while (true) { const { done, value } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > 256 * 1024) { await reader.cancel(); throw new Error('Response limit'); } parts.push(value); }
  const data = JSON.parse(await new Blob(parts).text());
  return data;
}

export default async function localProvider(args) {
  const data = await fetchLocalPreview(args);
  if (adaptV3Preview(data, args.selection).state === 'invalid_response') throw new Error('Invalid preview response');
  return data;
}
