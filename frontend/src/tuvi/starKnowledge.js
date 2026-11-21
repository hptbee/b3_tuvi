// Mounted public API contract. The view supplies the configured endpoint;
// publication and content release remain exclusively server-controlled.
import { SUPPORTING_CLASSIFICATION_TEXT, SUPPORTING_SECTION_TITLES } from './vocabulary.js';
import { normalizePublicProvenance } from './publicProvenance.js';

const SCHEMA = 'b3.public-star-knowledge/1';
const MAX_BODY = 65536;
// Supporting content may carry up to 24000 characters of Vietnamese prose plus facts.
const MAX_SUPPORTING_BODY = 131072;
const PUBLIC_STARS = Object.freeze({
  tu_vi: 'Tử Vi', thien_co: 'Thiên Cơ', thai_duong: 'Thái Dương', vu_khuc: 'Vũ Khúc',
  thien_dong: 'Thiên Đồng', liem_trinh: 'Liêm Trinh', thien_phu: 'Thiên Phủ', thai_am: 'Thái Âm',
  tham_lang: 'Tham Lang', cu_mon: 'Cự Môn', thien_tuong: 'Thiên Tướng', thien_luong: 'Thiên Lương',
  that_sat: 'Thất Sát', pha_quan: 'Phá Quân'
});
const safeString = (value, max) => typeof value === 'string' && value.trim().length > 0
  && value.length <= max && !/[<>]/u.test(value)
  && !Array.from(value).some(char => {
    const code = char.codePointAt(0);
    return (code < 32 && ![9, 10, 13].includes(code)) || code === 0x7f;
  });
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

// Supporting Star Knowledge V1 cohort: engine catalog id → catalog display
// name. The single list of supporting identities the UI may request; a later
// cohort extends it here (ta_phu, huu_bat, thien_khoi, thien_viet).
export const SUPPORTING_STARS = Object.freeze({
  loc_ton: 'Lộc Tồn', kinh_duong: 'Kình Dương', da_la: 'Đà La', hoa_tinh: 'Hỏa Tinh', linh_tinh: 'Linh Tinh',
  dia_khong: 'Địa Không', dia_kiep: 'Địa Kiếp', van_xuong: 'Văn Xương', van_khuc: 'Văn Khúc', thien_ma: 'Thiên Mã',
  ta_phu: 'Tả Phù', huu_bat: 'Hữu Bật', quoc_an: 'Quốc Ấn', thien_thuong: 'Thiên Thương', thien_su: 'Thiên Sứ', thien_tru: 'Thiên Trù', thien_tho: 'Thiên Thọ', dai_hao: 'Đại Hao', duong_phu: 'Đường Phù', hoa_cai: 'Hoa Cái', thieu_duong: 'Thiếu Dương', tue_pha: 'Tuế Phá', dieu_khach: 'Điếu Khách', thien_hinh: 'Thiên Hình', thien_dieu: 'Thiên Diêu', thien_hy: 'Thiên Hỷ', bac_si: 'Bác Sĩ', luc_si: 'Lực Sĩ', thanh_long: 'Thanh Long', tau_thu: 'Tấu Thư', phi_liem: 'Phi Liêm', hi_than: 'Hỉ Thần', phuc_binh: 'Phục Binh', benh_phu: 'Bệnh Phù', thien_y: 'Thiên Y', kiep_sat: 'Kiếp Sát', van_tinh: 'Văn Tinh', thien_tai: 'Thiên Tài', giai_than: 'Giải Thần', thai_tue: 'Thái Tuế', quan_phu_f9: 'Quan Phù', thieu_am: 'Thiếu Âm', tuong_quan: 'Tướng Quân', dau_quan: 'Đẩu Quân', pha_toai: 'Phá Toái', thien_quan: 'Thiên Quan', phuong_cac: 'Phượng Các', long_tri: 'Long Trì', thien_phuc: 'Thiên Phúc', thien_khong: 'Thiên Không', dao_hoa: 'Đào Hoa', luu_ha: 'Lưu Hà', thien_khoi: 'Thiên Khôi', thien_viet: 'Thiên Việt',
  tieu_hao: 'Tiểu Hao', tang_mon: 'Tang Môn', bach_ho: 'Bạch Hổ', thien_khoc: 'Thiên Khốc', thien_hu: 'Thiên Hư', tam_thai: 'Tam Thai', bat_toa: 'Bát Tọa', an_quang: 'Ân Quang', thien_quy: 'Thiên Quý', hong_loan: 'Hồng Loan', thai_phu: 'Thai Phụ', phong_cao: 'Phong Cáo', thien_giai: 'Thiên Giải', dia_giai: 'Địa Giải', thien_duc: 'Thiên Đức', nguyet_duc: 'Nguyệt Đức', co_than: 'Cô Thần', qua_tu: 'Quả Tú', thien_la: 'Thiên La', dia_vong: 'Địa Võng', tu_phu: 'Tử Phù', truc_phu: 'Trực Phù', long_duc: 'Long Đức', phuc_duc: 'Phúc Đức', quan_phu_1ee7: 'Quan Phủ'
});
// The two identity sets must stay disjoint by id and by name.
if (Object.keys(SUPPORTING_STARS).some(id => Object.hasOwn(PUBLIC_STARS, id))
  || Object.values(SUPPORTING_STARS).some(name => Object.values(PUBLIC_STARS).includes(name))) {
  throw new Error('Supporting and main star identities overlap');
}
const supportingSupported = id => typeof id === 'string' && Object.hasOwn(SUPPORTING_STARS, id);

// Exact catalog id + exact display name only. There is no name-only fallback:
// chart labels and aliases (e.g. legacy seed groups) are never identity.
export function mapSupportingStarIdentity(star) {
  if (!star || typeof star !== 'object' || !supportingSupported(star.starId)) return null;
  const name = typeof star.name === 'string' ? star.name.normalize('NFC').trim() : '';
  return name === SUPPORTING_STARS[star.starId] ? { starId: star.starId, displayName: name } : null;
}

// Which knowledge set (if any) a chart star belongs to. Main stars keep their
// existing identity rules; a supporting identity never maps into the main set.
export function mapStarKnowledgeIdentity(star) {
  const main = mapPublicStarIdentity(star);
  if (main) return { ...main, set: 'main' };
  const supporting = mapSupportingStarIdentity(star);
  return supporting ? { ...supporting, set: 'supporting' } : null;
}

// Validated public facts from the mounted V2 library contract.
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
  // Themes are part of the public contract (validated and preserved on major records).
  let themes;
  if (Object.hasOwn(facts, 'themes')) {
    if (!Array.isArray(facts.themes) || facts.themes.length > 12
      || !facts.themes.every(theme => object(theme) && safeString(theme.key, 80) && safeString(theme.labelVi, 300)
        && ['neutral', 'favourable', 'cautionary'].includes(theme.polarity) && typeof theme.disputed === 'boolean')
      || new Set(facts.themes.map(theme => theme.key)).size !== facts.themes.length) return null;
    themes = Object.freeze(facts.themes.map(({ key, labelVi, polarity, disputed }) =>
      Object.freeze({ key, labelVi, polarity, disputed })));
  }
  return { rows: Object.freeze(rows), themes };
}

/**
 * Mounted public API: schema + identity + general scope +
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
  const provenance = normalizePublicProvenance(payload.provenance);
  if (!provenance) return failed();
  const paragraphs = payload.content?.paragraphs;
  if (!Array.isArray(paragraphs) || paragraphs.length < 1 || paragraphs.length > 24
    || !paragraphs.every(value => safeString(value, 4000))
    || paragraphs.reduce((length, value) => length + value.length, 0) > 24000
    || (payload.contentVersion !== undefined && !safeString(payload.contentVersion, 80))) return failed();
  const facts = payload.content.facts === undefined ? undefined : normalizeFacts(payload.content.facts);
  if (facts === null) return failed();
  return { status: 'available', record: Object.freeze({
    starId: requestedStarId, displayName: payload.displayName, scope: 'general', publiclyReleased: true,
    paragraphs: Object.freeze([...paragraphs]), provenance,
    ...(facts === undefined ? {} : { facts: facts.rows }),
    ...(facts?.themes ? { themes: facts.themes } : {}),
    ...(payload.contentVersion === undefined ? {} : { contentVersion: payload.contentVersion })
  }) };
}

// Supporting Star Knowledge V1 public contract (`/api/supporting-stars/:id`).
// Every level is a closed shape: an unknown key, a wrong title, a bad order or
// an unsafe string rejects the whole payload (invalid_response, nothing shown).
const SUPPORTING_SCHEMA = 'b3.public-supporting-star-knowledge/1';
const SUPPORTING_VERSION = 'supporting-stars-v1';
const SECTION_ORDER = Object.freeze(['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations']);
const OPTIONAL_SECTIONS = Object.freeze(['disputes']);
const POLARITIES = Object.freeze(['favourable', 'unfavourable', 'neutral']);
// The server's safe-text rule (tab and line breaks allowed, other C0 and DEL
// rejected), additionally rejecting C1 controls.
const strictString = (value, max) => typeof value === 'string' && value.trim().length > 0
  && value.length <= max && !/[<>]/u.test(value)
  && !Array.from(value).some(char => {
    const code = char.codePointAt(0);
    return (code < 32 && ![9, 10, 13].includes(code)) || (code >= 0x7f && code <= 0x9f);
  });
const THEME_KEY = /^[a-z][a-z0-9_]{2,40}$/u;
const exactKeys = (value, required, optional = []) => object(value)
  && required.every(key => Object.hasOwn(value, key))
  && Object.keys(value).every(key => required.includes(key) || optional.includes(key));

function normalizeSections(sections) {
  if (!Array.isArray(sections)) return null;
  const keys = sections.map(section => section?.key);
  const expected = SECTION_ORDER.filter(key => !OPTIONAL_SECTIONS.includes(key) || keys.includes(key));
  if (keys.length !== expected.length || !keys.every((key, index) => key === expected[index])) return null;
  let total = 0;
  const result = [];
  for (const section of sections) {
    if (!exactKeys(section, ['key', 'titleVi', 'paragraphs']) || section.titleVi !== SUPPORTING_SECTION_TITLES[section.key]) return null;
    const { paragraphs } = section;
    if (!Array.isArray(paragraphs) || paragraphs.length < 1 || paragraphs.length > 8
      || !paragraphs.every(value => strictString(value, 4000))) return null;
    total += paragraphs.reduce((length, value) => length + value.length, 0);
    if (total > 24000) return null;
    result.push(Object.freeze({ key: section.key, titleVi: section.titleVi, paragraphs: Object.freeze([...paragraphs]) }));
  }
  return Object.freeze(result);
}

function normalizeSupportingFacts(facts) {
  if (!exactKeys(facts, ['classification', 'aliases', 'attributes', 'themes'])) return null;
  const { classification } = facts;
  if (!exactKeys(classification, ['value', 'groupVi', 'disputed'])
    || !Object.hasOwn(SUPPORTING_CLASSIFICATION_TEXT, classification.value)
    || !(classification.groupVi === null || strictString(classification.groupVi, 80))
    || typeof classification.disputed !== 'boolean') return null;

  const { aliases } = facts;
  if (!Array.isArray(aliases) || aliases.length > 8 || !aliases.every(alias => strictString(alias, 40))) return null;

  // Present keys only: an absent attribute is never guessed or shown.
  const attributes = [];
  const source = facts.attributes;
  if (!exactKeys(source, [], ['element', 'dipper', 'transformation'])) return null;
  const add = (key, label, fields, valid, value) => {
    if (!exactKeys(source[key], [...fields, 'disputed']) || typeof source[key].disputed !== 'boolean' || !valid) return false;
    attributes.push(Object.freeze({ key, label, value, disputed: source[key].disputed }));
    return true;
  };
  if (Object.hasOwn(source, 'element')) {
    const values = source.element?.valuesVi;
    const valid = Array.isArray(values) && values.length > 0 && values.length <= 4
      && values.every(value => strictString(value, 20));
    if (!add('element', 'Ngũ hành', ['valuesVi'], valid, valid ? values.join(', ') : '')) return null;
  }
  if (Object.hasOwn(source, 'dipper')) {
    const value = source.dipper?.value;
    const valid = typeof value === 'string' && Object.hasOwn(DIPPERS, value);
    if (!add('dipper', 'Nam/Bắc đẩu', ['value'], valid, valid ? DIPPERS[value] : '')) return null;
  }
  if (Object.hasOwn(source, 'transformation')) {
    const value = source.transformation?.termVi;
    if (!add('transformation', 'Hóa khí', ['termVi'], strictString(value, 80), value)) return null;
  }

  const { themes } = facts;
  if (!Array.isArray(themes) || themes.length < 1 || themes.length > 16
    || !themes.every(theme => exactKeys(theme, ['key', 'labelVi', 'polarity', 'conditional', 'disputed'])
      && typeof theme.key === 'string' && THEME_KEY.test(theme.key) && strictString(theme.labelVi, 200)
      && POLARITIES.includes(theme.polarity) && typeof theme.conditional === 'boolean' && typeof theme.disputed === 'boolean')
    || new Set(themes.map(theme => theme.key)).size !== themes.length) return null;

  return {
    classification: Object.freeze({ value: classification.value, label: SUPPORTING_CLASSIFICATION_TEXT[classification.value],
      groupVi: classification.groupVi, disputed: classification.disputed }),
    aliases: Object.freeze([...aliases]),
    attributes: Object.freeze(attributes),
    themes: Object.freeze(themes.map(({ key, labelVi, polarity, conditional, disputed }) =>
      Object.freeze({ key, labelVi, polarity, conditional, disputed })))
  };
}

/**
 * Supporting-star envelope: the same publication rules as the main adapter
 * (schema + exact identity + general scope + public audience; withheld and the
 * other non-release states drop any content) with a closed released shape.
 * Only released, fully valid content becomes `available`.
 */
export function normalizeSupportingStarKnowledge(payload, requestedStarId) {
  if (!supportingSupported(requestedStarId)) return { status: 'unsupported' };
  if (!exactKeys(payload, ['schema', 'starId', 'displayName', 'scope', 'publication'], ['content', 'contentVersion', 'provenance'])
    || payload.schema !== SUPPORTING_SCHEMA || payload.starId !== requestedStarId
    || payload.displayName !== SUPPORTING_STARS[requestedStarId] || payload.scope !== 'general'
    || !exactKeys(payload.publication, ['state', 'audience']) || payload.publication.audience !== 'public') return failed();
  const { state } = payload.publication;
  if (['withheld', 'not_found', 'unsupported'].includes(state)) return { status: state };
  if (state !== 'released' || payload.contentVersion !== SUPPORTING_VERSION
    || !exactKeys(payload.content, ['sections', 'facts'])) return failed();
  const provenance = normalizePublicProvenance(payload.provenance);
  if (!provenance) return failed();
  const sections = normalizeSections(payload.content.sections);
  const facts = sections && normalizeSupportingFacts(payload.content.facts);
  if (!sections || !facts) return failed();
  return { status: 'available', record: Object.freeze({
    kind: 'supporting', starId: requestedStarId, displayName: payload.displayName, scope: 'general', publiclyReleased: true,
    sections, ...facts, contentVersion: SUPPORTING_VERSION, provenance
  }) };
}

// Integration explicitly supplies the mounted public endpoint. Never use the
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

async function readBody(response, limit = MAX_BODY) {
  const declared = response.headers?.get?.('content-length');
  if (declared && Number(declared) > limit) throw new Error('Response limit');
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    const chunks = [];
    let length = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > limit) { await reader.cancel(); throw new Error('Response limit'); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const bytes = new Uint8Array(length);
    let offset = 0;
    chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.byteLength; });
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  const text = await response.text();
  if (new TextEncoder().encode(text).byteLength > limit) throw new Error('Response limit');
  return JSON.parse(text);
}

// The id alone selects the set: main ids use `endpointForStar` and the main
// adapter, supporting ids use `endpointForSupportingStar` and the supporting
// adapter. The sets are disjoint, so a cache entry can never cross them.
export function createStarKnowledgeClient({ fetcher, endpointForStar, endpointForSupportingStar } = {}) {
  // At most the 14 main plus the supporting cohort identities, scoped to this
  // view. No persistent storage.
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
      try {
        return supported(starId) ? normalizeStarKnowledge(await readBody(response), starId)
          : normalizeSupportingStarKnowledge(await readBody(response, MAX_SUPPORTING_BODY), starId);
      }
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
      const main = supported(starId);
      if (!main && !supportingSupported(starId)) return { status: 'unsupported' };
      const endpointFor = main ? endpointForStar : endpointForSupportingStar;
      // An unconfigured main endpoint keeps the historical withheld default; a
      // client without a supporting endpoint does not support that set at all.
      if (typeof endpointFor !== 'function') return { status: main ? 'withheld' : 'unsupported' };
      if (cache.has(starId)) return cache.get(starId);
      let entry = pending.get(starId);
      if (!entry) {
        let endpoint;
        try { endpoint = endpointFor(starId); } catch { return failed(); }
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
