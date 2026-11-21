import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStarKnowledgeClient, mapPublicStarIdentity, normalizeStarKnowledge } from './starKnowledge';
import { UNVERIFIED_SOURCE_NOTE } from './publicProvenance';

// Synthetic transport/permission fixtures only, never traditional star content.
const released = () => ({ schema: 'b3.public-star-knowledge/1', starId: 'tu_vi', displayName: 'Tử Vi',
  scope: 'general', publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' },
  content: { paragraphs: ['Đoạn kiểm thử tổng quan thứ nhất.', 'Đoạn kiểm thử thứ hai.'] }, contentVersion: 'test-v1' });
const response = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(body) });
const client = fetcher => createStarKnowledgeClient({ fetcher, endpointForStar: id => `/fixture-public-star/${id}` });
afterEach(() => vi.useRealTimers());

describe('public identity', () => {
  it('maps all 14 public IDs and supports legacy chart names without a supplied ID', () => {
    const identities = { tu_vi: 'Tử Vi', thien_co: 'Thiên Cơ', thai_duong: 'Thái Dương', vu_khuc: 'Vũ Khúc',
      thien_dong: 'Thiên Đồng', liem_trinh: 'Liêm Trinh', thien_phu: 'Thiên Phủ', thai_am: 'Thái Âm',
      tham_lang: 'Tham Lang', cu_mon: 'Cự Môn', thien_tuong: 'Thiên Tướng', thien_luong: 'Thiên Lương',
      that_sat: 'Thất Sát', pha_quan: 'Phá Quân' };
    Object.entries(identities).forEach(([starId, name]) => {
      expect(mapPublicStarIdentity({ starId, name })).toEqual({ starId, displayName: name });
      expect(mapPublicStarIdentity({ starId: null, name })).toEqual({ starId, displayName: name });
    });
  });
  it.each([null, {}, { name: 'Văn Xương' }, { starId: 'not_public', name: 'Tử Vi' },
    { starId: 'thien_co', name: 'Tử Vi' }, { starId: '', name: 'Tử Vi' }])('rejects unsupported or conflicting identity %j', star => {
    expect(mapPublicStarIdentity(star)).toBeNull();
  });
});

describe('proposed public contract', () => {
  it.each([{ sourceAuthentication: 'authenticated' }, { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE }])('preserves valid V2 provenance %j', provenance => {
    const body = { ...released(), provenance };
    const result = normalizeStarKnowledge(body, 'tu_vi');
    expect(result.status).toBe('available');
    expect(result.record.provenance).toEqual(provenance);
    expect(result.record.paragraphs).toEqual(body.content.paragraphs);
  });
  it.each([undefined, null, {}, { sourceAuthentication: 'unverified' }, { sourceAuthentication: 'unverified', noteVi: 'Changed' },
    { sourceAuthentication: 'authenticated', rights: 'PRIVATE' }])('rejects released provenance %j', provenance => {
    expect(normalizeStarKnowledge({ ...released(), provenance }, 'tu_vi')).toEqual({ status: 'invalid_response' });
  });
  it('normalizes explicit released general content and strips all private fields', () => {
    const body = { ...released(), claimIds: ['PRIVATE'], releasePermission: 'PRIVATE', sourceRef: 'PRIVATE',
      personalized: 'PRIVATE', semanticProfile: 'PRIVATE' };
    const result = normalizeStarKnowledge(body, 'tu_vi');
    expect(result).toEqual({ status: 'available', record: {
      starId: 'tu_vi', displayName: 'Tử Vi', scope: 'general', publiclyReleased: true, provenance: { sourceAuthentication: 'authenticated' },
      paragraphs: body.content.paragraphs, contentVersion: 'test-v1' } });
    expect(JSON.stringify(result)).not.toContain('PRIVATE');
    expect(Object.isFrozen(result.record)).toBe(true);
    expect(Object.isFrozen(result.record.paragraphs)).toBe(true);
  });
  it.each(['withheld', 'not_found', 'unsupported'])('drops forbidden text for %s even with spoofed approval flags', state => {
    expect(normalizeStarKnowledge({ ...released(), publication: { state, audience: 'public' },
      releasePermission: true, publicInterpretationReleased: true, approved: true }, 'tu_vi')).toEqual({ status: state });
  });
  it.each([
    ['missing schema', { schema: undefined }], ['wrong schema', { schema: 'legacy/1' }],
    ['wrong ID', { starId: 'thien_co' }], ['wrong name', { displayName: 'Thiên Cơ' }],
    ['missing scope', { scope: undefined }], ['personalized scope', { scope: 'personalized' }],
    ['missing publication', { publication: undefined }], ['approval object', { publication: { approved: true } }],
    ['unreleased', { publication: { state: 'provisional', audience: 'public' } }],
    ['missing audience', { publication: { state: 'released' } }],
    ['private audience', { publication: { state: 'released', audience: 'internal' } }],
    ['empty content', { content: { paragraphs: [] } }], ['empty paragraph', { content: { paragraphs: ['  '] } }],
    ['nontext', { content: { paragraphs: [42] } }], ['HTML', { content: { paragraphs: ['<p>PRIVATE</p>'] } }],
    ['Markdown link', { content: { paragraphs: ['Xem [liên kết](x)'] } }],
    ['Markdown emphasis', { content: { paragraphs: ['**nhấn mạnh**'] } }],
    ['backtick', { content: { paragraphs: ['mã `x`'] } }],
    ['internal CSI id', { content: { paragraphs: ['Theo CSI-D-056 trong hồ sơ.'] } }],
    ['unadopted MDC contract', { content: { paragraphs: ['Chờ MDC-SUPCTX/1 duyệt.'] } }],
    ['review path token', { content: { paragraphs: ['Xem ai-reviews để biết thêm.'] } }],
    ['control character', { content: { paragraphs: ['test\u0000'] } }],
    ['DEL control character', { content: { paragraphs: ['test\u007f'] } }],
    ['bidi format char', { content: { paragraphs: ['test\u200b'] } }],
    ['oversized paragraph', { content: { paragraphs: ['x'.repeat(4001)] } }],
    ['oversized total', { content: { paragraphs: Array(7).fill('x'.repeat(4000)) } }],
    ['too many paragraphs', { content: { paragraphs: Array(25).fill('test') } }],
    ['bad version', { contentVersion: {} }], ['long version', { contentVersion: 'x'.repeat(81) }]
  ])('fails closed: %s', (_, patch) => {
    expect(normalizeStarKnowledge({ ...released(), ...patch }, 'tu_vi')).toEqual({ status: 'invalid_response' });
  });
  it.each([null, [], 'text', false])('rejects malformed envelope %j', body => {
    expect(normalizeStarKnowledge(body, 'tu_vi')).toEqual({ status: 'invalid_response' });
  });
  it('permits optional version absence but never unsupported identities', () => {
    const body = released(); delete body.contentVersion;
    expect(normalizeStarKnowledge(body, 'tu_vi').record).not.toHaveProperty('contentVersion');
    expect(normalizeStarKnowledge(body, 'van_xuong')).toEqual({ status: 'unsupported' });
  });
});

describe('disabled-by-default transport and future injected integration', () => {
  it('never calls a fetcher in the production-default configuration', async () => {
    const fetcher = vi.fn(); const api = createStarKnowledgeClient({ fetcher });
    expect(await api.load('tu_vi')).toEqual({ status: 'withheld' });
    expect(await api.load('van_xuong')).toEqual({ status: 'unsupported' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('caches only validated released records and clear removes the view-local cache', async () => {
    const fetcher = vi.fn(async () => response(released())); const api = client(fetcher);
    const first = await api.load('tu_vi');
    expect(await api.load('tu_vi')).toBe(first);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith('/fixture-public-star/tu_vi', expect.objectContaining({
      method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'error', headers: { Accept: 'application/json' } }));
    api.clear(); await api.load('tu_vi'); expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it.each([[403, 'withheld'], [404, 'not_found'], [500, 'server_error']])('maps HTTP %s without reading or caching body', async (status, expected) => {
    const text = vi.fn(async () => JSON.stringify(released()));
    const fetcher = vi.fn(async () => ({ ok: false, status, text })); const api = client(fetcher);
    expect(await api.load('tu_vi')).toEqual({ status: expected });
    await api.load('tu_vi'); expect(fetcher).toHaveBeenCalledTimes(2); expect(text).not.toHaveBeenCalled();
  });
  it('does not cache an unreleased 200 response', async () => {
    const fetcher = vi.fn(async () => response({ ...released(), publication: { state: 'withheld', audience: 'public' } }));
    const api = client(fetcher); expect(await api.load('tu_vi')).toEqual({ status: 'withheld' });
    await api.load('tu_vi'); expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it('fails closed if endpoint configuration throws', async () => {
    const fetcher = vi.fn();
    const api = createStarKnowledgeClient({ fetcher, endpointForStar: () => { throw new Error('PRIVATE'); } });
    expect(await api.load('tu_vi')).toEqual({ status: 'invalid_response' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each(['/api/meanings/star/TửVi', '/API/MEANINGS/v2/star/tu_vi', '/api/%6deanings/star/tu_vi',
    'javascript:alert(1)', '/fixture-public-star/tu_vi?birth=PRIVATE', 'https://user:pass@example.org/star', '/bad%zz'])('rejects unsafe endpoint %s', async endpoint => {
    const fetcher = vi.fn(); const api = createStarKnowledgeClient({ fetcher, endpointForStar: () => endpoint });
    expect(await api.load('tu_vi')).toEqual({ status: 'invalid_response' }); expect(fetcher).not.toHaveBeenCalled();
  });
  it('distinguishes network failure, malformed JSON and oversized responses', async () => {
    expect(await client(async () => { throw new TypeError('PRIVATE'); }).load('tu_vi')).toEqual({ status: 'network_failure' });
    expect(await client(async () => ({ ok: true, status: 200, text: async () => 'PRIVATE' })).load('tu_vi')).toEqual({ status: 'invalid_response' });
    expect(await client(async () => ({ ok: true, status: 200, text: async () => 'x'.repeat(65537) })).load('tu_vi')).toEqual({ status: 'invalid_response' });
    expect(await client(async () => ({ ok: true, status: 200, headers: { get: () => '65537' } })).load('tu_vi')).toEqual({ status: 'invalid_response' });
  });
  it('honors cancellation before and during the request without caching a late success', async () => {
    const controller = new AbortController(); controller.abort();
    const fetcher = vi.fn(async () => response(released())); const api = client(fetcher);
    await expect(api.load('tu_vi', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetcher).not.toHaveBeenCalled();
    const active = new AbortController(); let finish;
    const pendingFetch = vi.fn(() => new Promise(resolve => { finish = resolve; })); const pendingApi = client(pendingFetch);
    const pending = pendingApi.load('tu_vi', { signal: active.signal }); active.abort(); finish(response(released()));
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    pendingFetch.mockResolvedValueOnce(response(released())); await pendingApi.load('tu_vi'); expect(pendingFetch).toHaveBeenCalledTimes(2);
  });
  it('bounds the network request lifetime', async () => {
    vi.useFakeTimers();
    const api = client((_, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(new DOMException('', 'AbortError')))));
    const pending = api.load('tu_vi'); await vi.advanceTimersByTimeAsync(8000);
    expect(await pending).toEqual({ status: 'network_failure' });
  });
  it('reads streamed JSON with a byte bound and cancels oversized streams', async () => {
    const bytes = new TextEncoder().encode(JSON.stringify(released()));
    const reader = { read: vi.fn().mockResolvedValueOnce({ done: false, value: bytes }).mockResolvedValueOnce({ done: true }), releaseLock: vi.fn(), cancel: vi.fn() };
    const api = client(async () => ({ ok: true, status: 200, body: { getReader: () => reader } }));
    expect((await api.load('tu_vi')).status).toBe('available'); expect(reader.releaseLock).toHaveBeenCalled();
    reader.read.mockResolvedValueOnce({ done: false, value: new Uint8Array(65537) });
    api.clear(); expect(await api.load('tu_vi')).toEqual({ status: 'invalid_response' }); expect(reader.cancel).toHaveBeenCalled();
  });
});
