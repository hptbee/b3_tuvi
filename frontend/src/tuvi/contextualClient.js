import { API_BASE } from '../apiBase.js';
import { normalizeContextualInterpretations } from './contextualInterpretations.js';

// 200 items * 24000 UTF-16 units, plus JSON and provenance, fits this bounded
// UTF-8 body. This supports the documented maximum without unbounded streaming.
const MAX_BODY = 16 * 1024 * 1024;
export async function readPublicJson(response, maxBody = MAX_BODY) {
  if (Number(response.headers?.get?.('content-length')) > maxBody) throw new Error('Response limit');
  if (!response.body?.getReader) {
    const text = await response.text();
    if (new TextEncoder().encode(text).byteLength > maxBody) throw new Error('Response limit');
    return JSON.parse(text);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBody) { await reader.cancel(); throw new Error('Response limit'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function loadContextualInterpretations(input, { signal, fetcher = globalThis.fetch } = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) controller.abort();
  let timer;
  let stop;
  const cancelled = new Promise(resolve => {
    stop = () => resolve({ status: 'unavailable' });
    controller.signal.addEventListener('abort', stop, { once: true });
  });
  const deadline = new Promise(resolve => { timer = setTimeout(() => { controller.abort(); resolve({ status: 'unavailable' }); }, 8000); });
  const request = (async () => {
    if (controller.signal.aborted) return { status: 'unavailable' };
    try {
      const response = await fetcher(`${API_BASE}/api/contextual-interpretations`, {
        method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error', signal: controller.signal,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(input)
      });
      if (!response.ok || controller.signal.aborted) return { status: 'unavailable' };
      return normalizeContextualInterpretations(await readPublicJson(response));
    } catch { return { status: 'unavailable' }; }
  })();
  try { return await Promise.race([request, deadline, cancelled]); }
  finally { clearTimeout(timer); controller.signal.removeEventListener('abort', stop); signal?.removeEventListener('abort', abort); }
}
