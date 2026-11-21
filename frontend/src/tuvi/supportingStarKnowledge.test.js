import { describe, expect, it, vi } from 'vitest';
import { UNVERIFIED_SOURCE_NOTE } from './publicProvenance';
import {
  SUPPORTING_STARS, createStarKnowledgeClient, mapPublicStarIdentity, mapStarKnowledgeIdentity,
  mapSupportingStarIdentity, normalizeStarKnowledge, normalizeSupportingStarKnowledge
} from './starKnowledge';
import { STAR_KNOWLEDGE_ENDPOINTS } from './useStarKnowledge';

// Synthetic engineering fixtures only: placeholder prose, never research text
// and never a publication grant for any real star.
const COHORT = {
  loc_ton: 'Lộc Tồn', kinh_duong: 'Kình Dương', da_la: 'Đà La', hoa_tinh: 'Hỏa Tinh', linh_tinh: 'Linh Tinh',
  dia_khong: 'Địa Không', dia_kiep: 'Địa Kiếp', van_xuong: 'Văn Xương', van_khuc: 'Văn Khúc', thien_ma: 'Thiên Mã',
  ta_phu: 'Tả Phù', huu_bat: 'Hữu Bật', quoc_an: 'Quốc Ấn', thien_thuong: 'Thiên Thương', thien_su: 'Thiên Sứ', thien_tru: 'Thiên Trù', thien_tho: 'Thiên Thọ', dai_hao: 'Đại Hao', duong_phu: 'Đường Phù', hoa_cai: 'Hoa Cái', thieu_duong: 'Thiếu Dương', tue_pha: 'Tuế Phá', dieu_khach: 'Điếu Khách', thien_hinh: 'Thiên Hình', thien_dieu: 'Thiên Diêu', thien_hy: 'Thiên Hỷ', bac_si: 'Bác Sĩ', luc_si: 'Lực Sĩ', thanh_long: 'Thanh Long', tau_thu: 'Tấu Thư', phi_liem: 'Phi Liêm', hi_than: 'Hỉ Thần', phuc_binh: 'Phục Binh', benh_phu: 'Bệnh Phù', thien_y: 'Thiên Y', kiep_sat: 'Kiếp Sát', van_tinh: 'Văn Tinh', thien_tai: 'Thiên Tài', giai_than: 'Giải Thần', thai_tue: 'Thái Tuế', quan_phu_f9: 'Quan Phù', thieu_am: 'Thiếu Âm', tuong_quan: 'Tướng Quân', dau_quan: 'Đẩu Quân', pha_toai: 'Phá Toái', thien_quan: 'Thiên Quan', phuong_cac: 'Phượng Các', long_tri: 'Long Trì', thien_phuc: 'Thiên Phúc', thien_khong: 'Thiên Không', dao_hoa: 'Đào Hoa', luu_ha: 'Lưu Hà', thien_khoi: 'Thiên Khôi', thien_viet: 'Thiên Việt',
  tieu_hao: 'Tiểu Hao', tang_mon: 'Tang Môn', bach_ho: 'Bạch Hổ', thien_khoc: 'Thiên Khốc', thien_hu: 'Thiên Hư', tam_thai: 'Tam Thai', bat_toa: 'Bát Tọa', an_quang: 'Ân Quang', thien_quy: 'Thiên Quý', hong_loan: 'Hồng Loan', thai_phu: 'Thai Phụ', phong_cao: 'Phong Cáo', thien_giai: 'Thiên Giải', dia_giai: 'Địa Giải', thien_duc: 'Thiên Đức', nguyet_duc: 'Nguyệt Đức', co_than: 'Cô Thần', qua_tu: 'Quả Tú', thien_la: 'Thiên La', dia_vong: 'Địa Võng', tu_phu: 'Tử Phù', truc_phu: 'Trực Phù', long_duc: 'Long Đức', phuc_duc: 'Phúc Đức', quan_phu_1ee7: 'Quan Phủ'
};
const SCHEMA = 'b3.public-supporting-star-knowledge/1';
const section = (key, titleVi, count = 1) => ({ key, titleVi, paragraphs: Array.from({ length: count }, (_, index) => `Đoạn giả lập ${key} ${index + 1}.`) });
const sections = (withDisputes = true) => [
  section('overview', 'Tổng quan'), section('favourable', 'Ý nghĩa cát'), section('unfavourable', 'Ý nghĩa hung'),
  section('conditions', 'Điều kiện và tương tác'), ...(withDisputes ? [section('disputes', 'Khác biệt nguồn')] : []),
  section('limitations', 'Giới hạn')
];
const facts = () => ({
  classification: { value: 'sat_tinh', groupVi: 'Nhóm thử', disputed: false },
  aliases: ['Tên thử'],
  attributes: { element: { valuesVi: ['Kim'], disputed: true }, dipper: { value: 'bac_dau', disputed: false }, transformation: { termVi: 'Thuật ngữ giả lập', disputed: false } },
  themes: [
    { key: 'theme_good', labelVi: 'Chủ đề thuận giả lập', polarity: 'favourable', conditional: false, disputed: false },
    { key: 'theme_bad', labelVi: 'Chủ đề nghịch giả lập', polarity: 'unfavourable', conditional: true, disputed: true }
  ]
});
const withheld = (starId = 'kinh_duong') => ({ schema: SCHEMA, starId, displayName: COHORT[starId], scope: 'general',
  publication: { state: 'withheld', audience: 'public' } });
const released = (starId = 'kinh_duong') => ({ ...withheld(starId), publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' },
  contentVersion: 'supporting-stars-v1', content: { sections: sections(), facts: facts() } });
const response = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const client = fetcher => createStarKnowledgeClient({ fetcher, endpointForStar: id => `/fixture-main/${id}`,
  endpointForSupportingStar: id => `/fixture-supporting/${id}` });
const patched = mutate => { const body = structuredClone(released()); mutate(body); return body; };

it.each([{ sourceAuthentication: 'authenticated' }, { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE }])('accepts supporting V2 provenance without changing complete content %j', provenance => {
  const body = { ...released(), provenance };
  const result = normalizeSupportingStarKnowledge(body, 'kinh_duong');
  expect(result.status).toBe('available');
  expect(result.record.provenance).toEqual(provenance);
  expect(result.record.sections).toEqual(body.content.sections);
  expect(result.record.themes).toEqual(body.content.facts.themes);
});
it.each([undefined, null, {}, { sourceAuthentication: 'unverified' },
  { sourceAuthentication: 'unverified', noteVi: 'Changed' },
  { sourceAuthentication: 'authenticated', noteVi: UNVERIFIED_SOURCE_NOTE },
  { sourceAuthentication: 'authenticated', reviewer: 'PRIVATE' }])('rejects released supporting provenance %j', provenance => {
  expect(normalizeSupportingStarKnowledge({ ...released(), provenance }, 'kinh_duong')).toEqual({ status: 'invalid_response' });
});

describe('supporting star identity', () => {
  it('exports exactly the registered cohort with catalog display names', () => {
    expect(SUPPORTING_STARS).toEqual(COHORT);
    expect(Object.isFrozen(SUPPORTING_STARS)).toBe(true);
  });
  it.each(Object.entries(COHORT))('maps %s only by exact id and name', (starId, name) => {
    expect(mapSupportingStarIdentity({ starId, name })).toEqual({ starId, displayName: name });
    expect(mapStarKnowledgeIdentity({ starId, name: ` ${name.normalize('NFD')} ` })).toEqual({ starId, displayName: name, set: 'supporting' });
    // No name-only fallback, and never into the main set.
    expect(mapSupportingStarIdentity({ starId: null, name })).toBeNull();
    expect(mapStarKnowledgeIdentity({ name })).toBeNull();
    expect(mapPublicStarIdentity({ starId, name })).toBeNull();
  });
  it('keeps main stars unchanged and never maps an id across the sets', () => {
    expect(mapStarKnowledgeIdentity({ starId: 'tu_vi', name: 'Tử Vi' })).toEqual({ starId: 'tu_vi', displayName: 'Tử Vi', set: 'main' });
    expect(mapStarKnowledgeIdentity({ starId: null, name: 'Tử Vi' })).toEqual({ starId: 'tu_vi', displayName: 'Tử Vi', set: 'main' });
    expect(mapStarKnowledgeIdentity({ starId: 'tu_vi', name: 'Lộc Tồn' })).toBeNull();
    expect(mapStarKnowledgeIdentity({ starId: 'loc_ton', name: 'Tử Vi' })).toBeNull();
    expect(mapSupportingStarIdentity({ starId: 'tu_vi', name: 'Tử Vi' })).toBeNull();
  });
  it.each([
    null, 'loc_ton', {}, { starId: 'thien_khong', name: 'Địa Không' }, { starId: 'ta_phu', name: 'Tả Phụ' },
    { starId: 'khong_co_sao', name: 'Quan Phủ' }, { starId: 'hoa_loc', name: 'Hóa Lộc' },
    // The registered Quan Phù/Quan Phủ pair never cross-maps by the sibling's name.
    { starId: 'quan_phu_1ee7', name: 'Quan Phù' }, { starId: 'quan_phu_f9', name: 'Quan Phủ' },
    // Alias or confusable names in chart data are not identity.
    { starId: 'dia_khong', name: 'Thiên Không' }, { starId: 'hoa_tinh', name: 'Hóa Tinh' },
    { starId: 'hoa_tinh', name: 'Linh Tinh' }, { starId: 'van_xuong', name: 'Văn Khúc' }, { starId: 'LOC_TON', name: 'Lộc Tồn' },
    { starId: '__proto__', name: 'Lộc Tồn' }, { starId: 'constructor', name: 'Lộc Tồn' }
  ])('rejects unknown, deferred, alias or mismatched identity %j', star => {
    expect(mapStarKnowledgeIdentity(star)).toBeNull();
  });
});

describe('supporting envelope normalization', () => {
  it('maps released content into a frozen supporting record with fixed-order sections', () => {
    const result = normalizeSupportingStarKnowledge(released(), 'kinh_duong');
    expect(result.status).toBe('available');
    const { record } = result;
    expect(Object.isFrozen(record)).toBe(true);
    expect(record).toMatchObject({ kind: 'supporting', starId: 'kinh_duong', displayName: 'Kình Dương', scope: 'general',
      publiclyReleased: true, provenance: { sourceAuthentication: 'authenticated' }, contentVersion: 'supporting-stars-v1', aliases: ['Tên thử'],
      classification: { value: 'sat_tinh', label: 'Sát tinh', groupVi: 'Nhóm thử', disputed: false } });
    expect(record.sections.map(item => item.titleVi)).toEqual(['Tổng quan', 'Ý nghĩa cát', 'Ý nghĩa hung', 'Điều kiện và tương tác', 'Khác biệt nguồn', 'Giới hạn']);
    expect(record.attributes).toEqual([
      { key: 'element', label: 'Ngũ hành', value: 'Kim', disputed: true },
      { key: 'dipper', label: 'Nam/Bắc đẩu', value: 'Bắc đẩu', disputed: false },
      { key: 'transformation', label: 'Hóa khí', value: 'Thuật ngữ giả lập', disputed: false }
    ]);
    expect(record.themes.map(theme => theme.polarity)).toEqual(['favourable', 'unfavourable']);
    expect(record).not.toHaveProperty('paragraphs');
  });
  it('accepts the optional parts being empty and keeps line breaks as text', () => {
    const body = patched(value => {
      value.content.sections = sections(false); value.content.facts.aliases = []; value.content.facts.attributes = {};
      value.content.sections[0].paragraphs = ['Dòng một\nDòng hai'];
    });
    const { record } = normalizeSupportingStarKnowledge(body, 'kinh_duong');
    expect(record.sections).toHaveLength(5);
    expect(record.sections[0].paragraphs).toEqual(['Dòng một\nDòng hai']);
    expect(record.aliases).toEqual([]);
    expect(record.attributes).toEqual([]);
  });
  it.each(['withheld', 'not_found', 'unsupported'])('drops poisoned content for %s', state => {
    const body = { ...released(), publication: { state, audience: 'public' } };
    expect(normalizeSupportingStarKnowledge(body, 'kinh_duong')).toEqual({ status: state });
    expect(normalizeSupportingStarKnowledge(withheld('thien_ma'), 'thien_ma')).toEqual({ status: 'withheld' });
  });
  it('returns unsupported without inspecting the body for ids outside the cohort, including main ids', () => {
    expect(normalizeSupportingStarKnowledge(released(), 'tu_vi')).toEqual({ status: 'unsupported' });
    expect(normalizeSupportingStarKnowledge(released(), 'khong_co_sao')).toEqual({ status: 'unsupported' });
  });
  it('keeps main and supporting adapters from accepting each other’s envelope', () => {
    expect(normalizeStarKnowledge(released(), 'kinh_duong')).toEqual({ status: 'unsupported' });
    const main = { schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general',
      publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs: ['Đoạn giả lập.'] } };
    expect(normalizeStarKnowledge(main, 'tu_vi').status).toBe('available');
    expect(normalizeSupportingStarKnowledge({ ...released(), schema: main.schema }, 'kinh_duong')).toEqual({ status: 'invalid_response' });
  });

  const tooMany = (length, item) => Array.from({ length }, (_, index) => item(index));
  it.each([
    ['malformed body', () => null], ['array body', () => []],
    ['wrong schema', body => { body.schema = 'b3.public-star-knowledge/1'; }],
    ['wrong star', body => { body.starId = 'da_la'; }],
    ['wrong display name', body => { body.displayName = 'Kinh Duong'; }],
    ['personalized scope', body => { body.scope = 'personalized'; }],
    ['private audience', body => { body.publication.audience = 'private'; }],
    ['unknown state', body => { body.publication.state = 'approved'; }],
    ['unknown publication key', body => { body.publication.releasePermission = true; }],
    ['unknown envelope key', body => { body.approved = true; }],
    ['missing version', body => { delete body.contentVersion; }],
    ['other version', body => { body.contentVersion = 'star-library-v2'; }],
    ['main-star paragraphs', body => { body.content = { paragraphs: ['Đoạn giả lập.'] }; }],
    ['unknown content key', body => { body.content.paragraphs = ['Đoạn giả lập.']; }],
    ['missing required section', body => { body.content.sections.splice(2, 1); }],
    ['sections out of order', body => { [body.content.sections[1], body.content.sections[2]] = [body.content.sections[2], body.content.sections[1]]; }],
    ['duplicate section', body => { body.content.sections.splice(1, 0, section('overview', 'Tổng quan')); }],
    ['unknown section key', body => { body.content.sections.splice(5, 0, section('personal', 'Cá nhân')); }],
    ['payload title differs', body => { body.content.sections[2].titleVi = 'Ý nghĩa xấu'; }],
    ['extra section field', body => { body.content.sections[0].html = '<b>x</b>'; }],
    ['empty section', body => { body.content.sections[0].paragraphs = []; }],
    ['nine paragraphs', body => { body.content.sections[0] = section('overview', 'Tổng quan', 9); }],
    ['blank paragraph', body => { body.content.sections[0].paragraphs = ['  ']; }],
    ['markup', body => { body.content.sections[0].paragraphs = ['<script>alert(1)</script>']; }],
    ['Markdown emphasis', body => { body.content.sections[0].paragraphs = ['**nhấn mạnh**']; }],
    ['Markdown link', body => { body.content.sections[0].paragraphs = ['Xem [nguồn](x)']; }],
    ['backtick', body => { body.content.sections[0].paragraphs = ['mã `x`']; }],
    ['internal CSI id', body => { body.content.sections[0].paragraphs = ['Theo CSI-D-056.']; }],
    ['supporting P2S token', body => { body.content.sections[0].paragraphs = ['Mã P2S:foo:bar:1.']; }],
    ['review path token', body => { body.content.sections[0].paragraphs = ['Xem ai-reviews.']; }],
    ['control character', body => { body.content.sections[0].paragraphs = ['Dòng\u0007 lỗi']; }],
    ['DEL character', body => { body.content.sections[0].paragraphs = ['Dòng\u007f lỗi']; }],
    ['C1 control character', body => { body.content.sections[0].paragraphs = ['Dòng\u0085 lỗi']; }],
    ['zero-width format char', body => { body.content.sections[0].paragraphs = ['Dòng\u200b lỗi']; }],
    ['paragraph over 4000', body => { body.content.sections[0].paragraphs = ['a'.repeat(4001)]; }],
    ['total over 24000', body => { body.content.sections.forEach(item => { item.paragraphs = tooMany(2, () => 'a'.repeat(2001)); }); }],
    ['missing facts', body => { delete body.content.facts; }],
    ['unknown fact key', body => { body.content.facts.governs = { palaceIds: [], otherVi: null, disputed: false }; }],
    ['unknown classification', body => { body.content.facts.classification.value = 'hung_tinh'; }],
    ['classification without dispute flag', body => { delete body.content.facts.classification.disputed; }],
    ['classification extra key', body => { body.content.facts.classification.confidence = 'MEDIUM'; }],
    ['unknown attribute', body => { body.content.facts.attributes.brightness = { value: 'M', disputed: false }; }],
    ['attribute extra key', body => { body.content.facts.attributes.element.evidence = []; }],
    ['missing aliases', body => { delete body.content.facts.aliases; }],
    ['missing attributes', body => { delete body.content.facts.attributes; }],
    ['element over 20 characters', body => { body.content.facts.attributes.element.valuesVi = ['a'.repeat(21)]; }],
    ['five element values', body => { body.content.facts.attributes.element.valuesVi = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ']; }],
    ['empty element values', body => { body.content.facts.attributes.element.valuesVi = []; }],
    ['null transformation term', body => { body.content.facts.attributes.transformation.termVi = null; }],
    ['transformation over 80', body => { body.content.facts.attributes.transformation.termVi = 'a'.repeat(81); }],
    ['theme key not a token', body => { body.content.facts.themes[0].key = 'Bad Key'; }],
    ['invalid dipper', body => { body.content.facts.attributes.dipper.value = 'tay_dau'; }],
    ['attribute without dispute flag', body => { delete body.content.facts.attributes.dipper.disputed; }],
    ['no themes', body => { body.content.facts.themes = []; }],
    ['seventeen themes', body => { body.content.facts.themes = tooMany(17, index => ({ ...facts().themes[0], key: `key_${index}` })); }],
    ['unknown polarity', body => { body.content.facts.themes[1].polarity = 'cautionary'; }],
    ['softened flag type', body => { body.content.facts.themes[1].conditional = 'yes'; }],
    ['missing disputed flag', body => { delete body.content.facts.themes[1].disputed; }],
    ['theme extra key', body => { body.content.facts.themes[0].evidence = []; }],
    ['duplicate theme key', body => { body.content.facts.themes[1].key = 'theme_good'; }],
    ['theme label over 200', body => { body.content.facts.themes[0].labelVi = 'a'.repeat(201); }],
    ['nine aliases', body => { body.content.facts.aliases = tooMany(9, index => `Tên ${index}`); }],
    ['alias over 40', body => { body.content.facts.aliases = ['a'.repeat(41)]; }],
    ['alias markup', body => { body.content.facts.aliases = ['<i>x</i>']; }]
  ])('fails closed: %s', (_, mutate) => {
    const body = structuredClone(released());
    const result = mutate(body);
    expect(normalizeSupportingStarKnowledge(result === undefined ? body : result, 'kinh_duong')).toEqual({ status: 'invalid_response' });
  });
});

describe('supporting transport', () => {
  it('configures one public route per set and never the legacy meanings route', () => {
    expect(STAR_KNOWLEDGE_ENDPOINTS.endpointForStar('tu_vi')).toMatch(/\/api\/stars\/tu_vi$/);
    expect(STAR_KNOWLEDGE_ENDPOINTS.endpointForSupportingStar('loc_ton')).toMatch(/\/api\/supporting-stars\/loc_ton$/);
    expect(Object.values(STAR_KNOWLEDGE_ENDPOINTS).map(endpoint => endpoint('x')).join(' ')).not.toMatch(/meanings|\?/);
  });
  it('requests each set from its own endpoint with the shared request options', async () => {
    const fetcher = vi.fn(async url => response(url.includes('supporting') ? released() : withheld()));
    const api = client(fetcher);
    expect((await api.load('kinh_duong')).status).toBe('available');
    await api.load('tu_vi');
    expect(fetcher.mock.calls.map(call => call[0])).toEqual(['/fixture-supporting/kinh_duong', '/fixture-main/tu_vi']);
    expect(fetcher.mock.calls[0][1]).toEqual(expect.objectContaining({ method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'error' }));
  });
  it('treats unknown, deferred and unconfigured supporting ids as unsupported without a request', async () => {
    const fetcher = vi.fn();
    const api = client(fetcher);
    for (const id of ['khong_co_sao', 'hoa_loc', 'annual_thien_khong', 'Loc_Ton', '__proto__', '']) expect(await api.load(id)).toEqual({ status: 'unsupported' });
    expect(await createStarKnowledgeClient({ fetcher, endpointForStar: () => '/fixture-main' }).load('loc_ton')).toEqual({ status: 'unsupported' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('rejects a supporting endpoint that points at the legacy meanings route', async () => {
    const fetcher = vi.fn();
    const api = createStarKnowledgeClient({ fetcher, endpointForSupportingStar: id => `/api/meanings/${id}` });
    expect(await api.load('loc_ton')).toEqual({ status: 'invalid_response' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([[403, 'withheld'], [404, 'not_found'], [429, 'rate_limited'], [500, 'server_error'], [503, 'server_error'], [400, 'invalid_response']])(
    'maps HTTP %s like the main adapter', async (status, expected) => {
      expect(await client(vi.fn(async () => response(released(), status))).load('kinh_duong')).toEqual({ status: expected });
    });
  it('maps transport failure, an invalid body and an oversized body', async () => {
    expect(await client(vi.fn().mockRejectedValue(new TypeError('offline'))).load('da_la')).toEqual({ status: 'network_failure' });
    expect(await client(vi.fn(async () => new Response('{not json'))).load('da_la')).toEqual({ status: 'invalid_response' });
    const huge = new Response('x', { headers: { 'content-length': String(131073) } });
    expect(await client(vi.fn(async () => huge)).load('da_la')).toEqual({ status: 'invalid_response' });
  });
  it('caches only a released record, by its own id', async () => {
    const fetcher = vi.fn(async url => response(url.endsWith('thien_ma') ? withheld('thien_ma') : released()));
    const api = client(fetcher);
    const first = await api.load('kinh_duong');
    expect(await api.load('kinh_duong')).toBe(first);
    await api.load('thien_ma'); await api.load('thien_ma');
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});
