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
const failed = () => ({ status: 'invalid_response' });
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

// Proposed V1 public facts only; reconcile with the mounted contract before activation.
const DIPPERS = Object.freeze({ nam_dau: 'Nam đẩu', bac_dau: 'Bắc đẩu', nam_bac_dau: 'Nam và Bắc đẩu',
  trung_thien_nam_bac_dau: 'Trung thiên, được ghi thuộc cả Nam lẫn Bắc đẩu', unspecified: 'Không ghi' });
const PALACES = Object.freeze({ menh: 'Mệnh', phu_mau: 'Phụ Mẫu', phuc_duc: 'Phúc Đức', dien_trach: 'Điền Trạch',
  quan_loc: 'Quan Lộc', no_boc: 'Nô Bộc', thien_di: 'Thiên Di', tat_ach: 'Tật Ách', tai_bach: 'Tài Bạch',
  tu_tuc: 'Tử Tức', phu_the: 'Phu Thê', huynh_de: 'Huynh Đệ' });
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function normalizeFacts(facts) {
  if (!object(facts)) return null;
  const rows = [];
  const add = (key, label, valid, value) => {
    if (!object(facts[key]) || typeof facts[key].disputed !== 'boolean' || !valid) return false;
    rows.push(Object.freeze({ key, label, value, disputed: facts[key].disputed }));
    return true;
  };
  if (Object.hasOwn(facts, 'element')) {
    const values = facts.element?.valuesVi;
    const valid = Array.isArray(values) && values.length > 0 && values.length <= 2
      && values.every(value => ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'].includes(value))
      && new Set(values).size === values.length;
    if (!add('element', 'Ngũ hành', valid, valid ? values.join(', ') : '')) return null;
  }
  if (Object.hasOwn(facts, 'dipper')) {
    const value = facts.dipper?.value;
    if (!add('dipper', 'Nam/Bắc đẩu', typeof value === 'string' && Object.hasOwn(DIPPERS, value), typeof value === 'string' ? DIPPERS[value] : '')) return null;
  }
  if (Object.hasOwn(facts, 'transformation')) {
    const value = facts.transformation?.termVi;
    if (!add('transformation', 'Hóa khí', value === null || safeString(value, 200), value ?? 'Không ghi')) return null;
  }
  if (Object.hasOwn(facts, 'governs')) {
    const ids = facts.governs?.palaceIds;
    const other = facts.governs?.otherVi;
    const valid = Array.isArray(ids) && ids.length <= 12 && ids.every(id => typeof id === 'string' && Object.hasOwn(PALACES, id))
      && new Set(ids).size === ids.length && (other === null || safeString(other, 500));
    const value = valid ? [...ids.map(id => PALACES[id]), ...(other === null ? [] : [other])].join(', ') : '';
    if (!add('governs', 'Cung chủ', valid, value || 'Không ghi')) return null;
  }
  // Themes are part of the proposal but are not a structural attribute row.
  if (Object.hasOwn(facts, 'themes') && (!Array.isArray(facts.themes) || facts.themes.length > 12
    || !facts.themes.every(theme => object(theme) && safeString(theme.key, 80) && safeString(theme.labelVi, 300)
      && ['neutral', 'favourable', 'cautionary'].includes(theme.polarity)))) return null;
  return Object.freeze(rows);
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
    || !object(payload.publication) || payload.publication.audience !== 'public') return failed();
  const publication = payload.publication;
  if (['withheld', 'not_found', 'unsupported'].includes(publication.state)) return { status: publication.state };
  if (publication.state !== 'released') return failed();
  const paragraphs = payload.content?.paragraphs;
  if (!Array.isArray(paragraphs) || paragraphs.length < 1 || paragraphs.length > 24
    || !paragraphs.every(value => safeString(value, 4000))
    || paragraphs.reduce((length, value) => length + value.length, 0) > 24000
    || (payload.contentVersion !== undefined && !safeString(payload.contentVersion, 80))) return failed();
  const facts = payload.content.facts === undefined ? undefined : normalizeFacts(payload.content.facts);
  if (facts === null) return failed();
  return { status: 'available', record: Object.freeze({
    starId: requestedStarId, displayName: payload.displayName, scope: 'general', publiclyReleased: true,
    paragraphs: Object.freeze([...paragraphs]),
    ...(facts === undefined ? {} : { facts }),
    ...(payload.contentVersion === undefined ? {} : { contentVersion: payload.contentVersion })
  }) };
}

// Future integration must explicitly supply the reviewed endpoint. Never use the
// blocked legacy meanings routes, including encoded/case variants or query data.
function safeEndpoint(value) {
  if (typeof value !== 'string' || value.length > 500) return false;
  try {
    const url = new URL(value, 'http://adapter.invalid');
    const path = new URL(decodeURIComponent(url.pathname).replace(/\\/g, '/').replace(/\/{2,}/g, '/'), 'http://adapter.invalid').pathname;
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
  if (new TextEncoder().encode(text).byteLength > MAX_BODY) throw new Error('Response limit');
  return JSON.parse(text);
}

export function createStarKnowledgeClient({ fetcher, endpointForStar } = {}) {
  // At most 14 canonical identities, scoped to this view. No persistent storage.
  const cache = new Map();
  const pending = new Map();
  let generation = 0;
  async function request(starId, entry, endpoint) {
    let timedOut = false;
    let timeout;
    const deadline = new Promise(resolve => {
      timeout = setTimeout(() => {
        timedOut = true;
        entry.controller.abort();
        resolve({ status: 'network_failure' });
      }, 8000);
    });
    const operation = (async () => {
      let response;
      try {
        response = await (fetcher || globalThis.fetch)(endpoint, {
          method: 'GET', signal: entry.controller.signal, credentials: 'omit', cache: 'no-store', redirect: 'error',
          headers: { Accept: 'application/json' }
        });
      } catch {
        return { status: 'network_failure' };
      }
      if (entry.controller.signal.aborted) return { status: 'network_failure' };
      if (response.status === 403) return { status: 'withheld' };
      if (response.status === 404) return { status: 'not_found' };
      if (response.status === 429) return { status: 'rate_limited' };
      if (response.status >= 500 && response.status <= 599) return { status: 'server_error' };
      if (!response.ok) return failed();
      try { return normalizeStarKnowledge(await readBody(response), starId); }
      catch { return failed(); }
    })();
    try {
      const result = await Promise.race([operation, deadline]);
      if (!timedOut && !entry.controller.signal.aborted && entry.generation === generation
        && result.status === 'available') cache.set(starId, Object.freeze(result));
      return result;
    } finally {
      clearTimeout(timeout);
      if (pending.get(starId) === entry) pending.delete(starId);
    }
  }
  return {
    clear() { generation += 1; cache.clear(); },
    async load(starId, { signal } = {}) {
      if (signal?.aborted) throw aborted();
      if (!supported(starId)) return { status: 'unsupported' };
      if (typeof endpointForStar !== 'function') return { status: 'withheld' };
      if (cache.has(starId)) return cache.get(starId);
      let entry = pending.get(starId);
      if (!entry) {
        let endpoint;
        try { endpoint = endpointForStar(starId); } catch { return failed(); }
        if (!safeEndpoint(endpoint)) return failed();
        entry = { controller: new AbortController(), users: 0, generation };
        pending.set(starId, entry);
        entry.promise = request(starId, entry, endpoint);
      }
      entry.users += 1;
      return new Promise((resolve, reject) => {
        let settled = false;
        const finish = (callback, value) => {
          if (settled) return;
          settled = true;
          signal?.removeEventListener('abort', cancel);
          entry.users -= 1;
          callback(value);
        };
        const cancel = () => {
          finish(reject, aborted());
          if (!entry.users) {
            entry.controller.abort();
            if (pending.get(starId) === entry) pending.delete(starId);
          }
        };
        signal?.addEventListener('abort', cancel, { once: true });
        entry.promise.then(value => finish(resolve, value), error => finish(reject, error));
      });
    }
  };
}
