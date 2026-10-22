// Proposed adapter contract only. No public star-knowledge endpoint is currently
// established. The default client has no transport and cannot fetch private data.
const SCHEMA = 'b3.public-star-knowledge/1';
const MAX_BODY = 65536;
const PUBLIC_STARS = Object.freeze({
  tu_vi: 'Tử Vi', thien_co: 'Thiên Cơ', thai_duong: 'Thái Dương', vu_khuc: 'Vũ Khúc',
  thien_dong: 'Thiên Đồng', liem_trinh: 'Liêm Trinh', thien_phu: 'Thiên Phủ', thai_am: 'Thái Âm',
  tham_lang: 'Tham Lang', cu_mon: 'Cự Môn', thien_tuong: 'Thiên Tướng', thien_luong: 'Thiên Lương',
  that_sat: 'Thất Sát', pha_quan: 'Phá Quân'
});
const safeString = (value, max) => typeof value === 'string' && value.trim().length > 0
  && value.length <= max && !/[<>]/u.test(value)
  && !Array.from(value).some(char => char.codePointAt(0) < 32 && !['\t', '\n', '\r'].includes(char));
const supported = id => typeof id === 'string' && Object.hasOwn(PUBLIC_STARS, id);
const failed = () => ({ status: 'error' });
const aborted = () => new DOMException('Request cancelled', 'AbortError');

// These are public catalog identities, not a local knowledge/meaning catalog.
// Never replace a supplied unknown/conflicting ID with a same-name fallback.
export function mapPublicStarIdentity(star) {
  if (!star || typeof star !== 'object') return null;
  const name = typeof star.name === 'string' ? star.name.normalize('NFC').trim() : '';
  if (star.starId !== null && star.starId !== undefined) {
    return supported(star.starId) && name === PUBLIC_STARS[star.starId]
      ? { starId: star.starId, displayName: name } : null;
  }
  const entry = Object.entries(PUBLIC_STARS).find(([, label]) => label === name);
  return entry ? { starId: entry[0], displayName: entry[1] } : null;
}

/**
 * PROPOSAL, not an implemented server API: schema + identity + general scope +
 * explicit public publication state are mandatory. No legacy approval, claim,
 * releasePermission or absent flag can grant release. Returned records contain
 * only presentation fields and a validated release marker.
 */
export function normalizeStarKnowledge(payload, requestedStarId) {
  if (!supported(requestedStarId)) return { status: 'unsupported' };
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)
    || payload.schema !== SCHEMA || payload.starId !== requestedStarId
    || payload.displayName !== PUBLIC_STARS[requestedStarId] || payload.scope !== 'general'
    || !payload.publication || typeof payload.publication !== 'object') return failed();
  const publication = payload.publication;
  if (['withheld', 'not_found', 'unsupported'].includes(publication.state)) return { status: publication.state };
  if (publication.state !== 'released' || publication.audience !== 'public') return failed();
  const paragraphs = payload.content?.paragraphs;
  if (!Array.isArray(paragraphs) || paragraphs.length < 1 || paragraphs.length > 24
    || !paragraphs.every(value => safeString(value, 4000))
    || paragraphs.reduce((length, value) => length + value.length, 0) > 24000
    || (payload.contentVersion !== undefined && !safeString(payload.contentVersion, 80))) return failed();
  return { status: 'available', record: Object.freeze({
    starId: requestedStarId, displayName: payload.displayName, scope: 'general', publiclyReleased: true,
    paragraphs: Object.freeze([...paragraphs]),
    ...(payload.contentVersion === undefined ? {} : { contentVersion: payload.contentVersion })
  }) };
}

// Future integration must explicitly supply the reviewed endpoint. Never use the
// blocked legacy meanings routes, including encoded/case variants or query data.
function safeEndpoint(value) {
  if (typeof value !== 'string' || value.length > 500) return false;
  try {
    const url = new URL(value, 'http://adapter.invalid');
    const path = decodeURIComponent(url.pathname).replace(/\\/g, '/');
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
      && !url.search && !url.hash && !/^\/api\/meanings(?:\/|$)/i.test(path);
  } catch { return false; }
}

async function readBody(response) {
  const declared = response.headers?.get?.('content-length');
  if (declared && Number(declared) > MAX_BODY) throw new Error('Response limit');
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    const chunks = [];
    let length = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > MAX_BODY) { await reader.cancel(); throw new Error('Response limit'); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const bytes = new Uint8Array(length);
    let offset = 0;
    chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.byteLength; });
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  const text = await response.text();
  if (text.length > MAX_BODY) throw new Error('Response limit');
  return JSON.parse(text);
}

export function createStarKnowledgeClient({ fetcher, endpointForStar } = {}) {
  const cache = new Map();
  return {
    clear() { cache.clear(); },
    async load(starId, { signal } = {}) {
      if (signal?.aborted) throw aborted();
      if (!supported(starId)) return { status: 'unsupported' };
      if (typeof endpointForStar !== 'function') return { status: 'withheld' };
      if (cache.has(starId)) return cache.get(starId);
      let endpoint;
      try { endpoint = endpointForStar(starId); } catch { return failed(); }
      if (!safeEndpoint(endpoint)) return failed();
      const controller = new AbortController();
      const cancel = () => controller.abort();
      signal?.addEventListener('abort', cancel, { once: true });
      let timedOut = false;
      const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 8000);
      try {
        const response = await (fetcher || globalThis.fetch)(endpoint, {
          method: 'GET', signal: controller.signal, credentials: 'omit', cache: 'no-store', redirect: 'error',
          headers: { Accept: 'application/json' }
        });
        if (signal?.aborted) throw aborted();
        if (timedOut) return failed();
        if (response.status === 403) return { status: 'withheld' };
        if (response.status === 404) return { status: 'not_found' };
        if (!response.ok) return failed();
        const result = normalizeStarKnowledge(await readBody(response), starId);
        if (signal?.aborted) throw aborted();
        if (timedOut) return failed();
        if (result.status === 'available') cache.set(starId, Object.freeze(result));
        return result;
      } catch (error) {
        if (signal?.aborted) throw aborted();
        if (timedOut) return failed();
        return error instanceof TypeError ? { status: 'network_failure' } : failed();
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener('abort', cancel);
      }
    }
  };
}
