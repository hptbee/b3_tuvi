import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStarKnowledgeClient, normalizeStarKnowledge } from './starKnowledge';
// Synthetic proposal fixtures only; these never grant release.
const identities = { tu_vi: 'Tử Vi', thien_co: 'Thiên Cơ', thai_duong: 'Thái Dương', vu_khuc: 'Vũ Khúc',
  thien_dong: 'Thiên Đồng', liem_trinh: 'Liêm Trinh', thien_phu: 'Thiên Phủ', thai_am: 'Thái Âm',
  tham_lang: 'Tham Lang', cu_mon: 'Cự Môn', thien_tuong: 'Thiên Tướng', thien_luong: 'Thiên Lương',
  that_sat: 'Thất Sát', pha_quan: 'Phá Quân' };
const released = (starId = 'tu_vi') => ({ schema: 'b3.public-star-knowledge/1', starId, displayName: identities[starId],
  scope: 'general', publication: { state: 'released', audience: 'public' }, provenance: { sourceAuthentication: 'authenticated' }, content: { paragraphs: ['Nội dung kiểm thử.'] } });
const response = body => ({ status: 200, ok: true, text: async () => JSON.stringify(body) });
const client = fetcher => createStarKnowledgeClient({ fetcher, endpointForStar: id => `/fixture/${id}` });
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
afterEach(() => vi.useRealTimers());

describe('public proposal transport concurrency', () => {
  it.each(Object.entries(identities))('validates %s released and withheld identities', id => {
    expect(normalizeStarKnowledge(released(id), id).status).toBe('available');
    const body = released(id); body.publication.state = 'withheld';
    expect(normalizeStarKnowledge(body, id)).toEqual({ status: 'withheld' });
  });
  it('shares a fetch with independent consumer cancellation', async () => {
    const task = deferred(); const fetcher = vi.fn(() => task.promise); const api = client(fetcher);
    const a = new AbortController(); const b = new AbortController();
    const first = api.load('tu_vi', { signal: a.signal }); const second = api.load('tu_vi', { signal: b.signal });
    const rejected = expect(first).rejects.toMatchObject({ name: 'AbortError' }); a.abort(); await rejected;
    expect(fetcher).toHaveBeenCalledTimes(1); expect(fetcher.mock.calls[0][1].signal.aborted).toBe(false);
    task.resolve(response(released())); expect((await second).status).toBe('available');
    expect(await api.load('tu_vi')).toBe(await second);
  });
  it('A → B → A ignores a late cancelled A response and does not cache it', async () => {
    const oldA = deferred(); const newA = deferred(); const b = deferred();
    const fetcher = vi.fn().mockReturnValueOnce(oldA.promise).mockReturnValueOnce(b.promise).mockReturnValueOnce(newA.promise);
    const api = client(fetcher); const controller = new AbortController();
    const old = api.load('tu_vi', { signal: controller.signal });
    const rejected = expect(old).rejects.toMatchObject({ name: 'AbortError' }); controller.abort(); await rejected;
    const next = api.load('thien_co'); const current = api.load('tu_vi');
    oldA.resolve(response({ ...released(), content: { paragraphs: ['STALE'] } }));
    newA.resolve(response(released())); b.resolve(response(released('thien_co')));
    expect((await current).record.paragraphs).toEqual(['Nội dung kiểm thử.']);
    expect((await next).record.starId).toBe('thien_co');
    expect((await api.load('tu_vi')).record.paragraphs).not.toContain('STALE'); expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it('clear prevents an earlier request from repopulating the cache', async () => {
    const task = deferred(); const fetcher = vi.fn().mockReturnValueOnce(task.promise).mockResolvedValue(response(released()));
    const api = client(fetcher); const first = api.load('tu_vi'); api.clear(); task.resolve(response(released()));
    await first; await api.load('tu_vi'); expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it.each([[403, 'withheld'], [404, 'not_found'], [429, 'rate_limited'], [503, 'server_error'], [400, 'invalid_response']])(
    'never reads or caches HTTP %s bodies', async (status, expected) => {
      const text = vi.fn(); const fetcher = vi.fn(async () => ({ status, ok: false, text })); const api = client(fetcher);
      expect(await api.load('tu_vi')).toEqual({ status: expected }); await api.load('tu_vi');
      expect(fetcher).toHaveBeenCalledTimes(2); expect(text).not.toHaveBeenCalled();
    });
  it('times out even if transport ignores AbortSignal', async () => {
    vi.useFakeTimers(); const task = client(() => new Promise(() => {})).load('tu_vi');
    await vi.advanceTimersByTimeAsync(8000); expect(await task).toEqual({ status: 'network_failure' });
  });
  it.each([undefined, 'internal'])('rejects withheld audience %s', audience => {
    const body = released(); body.publication = { state: 'withheld', audience };
    expect(normalizeStarKnowledge(body, 'tu_vi')).toEqual({ status: 'invalid_response' });
  });
});

describe('proposed public structured facts', () => {
  const facts = () => ({ element: { valuesVi: ['Thổ'], disputed: true }, dipper: { value: 'nam_dau', disputed: false },
    transformation: { termVi: null, disputed: false }, governs: { palaceIds: [], otherVi: null, disputed: false },
    themes: [{ key: 'test', labelVi: 'Kiểm thử', polarity: 'neutral', disputed: false }] });
  const payload = () => { const body = released(); body.content.facts = facts(); return body; };
  it('copies only immutable public rows and themes, respecting disputes and null attributes', () => {
    const body = payload(); body.content.facts.dipper.evidence = 'PRIVATE'; body.content.facts.debug = 'PRIVATE';
    const record = normalizeStarKnowledge(body, 'tu_vi').record;
    expect(record.facts).toEqual([
      { key: 'element', label: 'Ngũ hành', value: 'Thổ', disputed: true },
      { key: 'dipper', label: 'Nam/Bắc đẩu', value: 'Nam đẩu', disputed: false },
      { key: 'transformation', label: 'Hóa khí', value: 'Không ghi', disputed: false },
      { key: 'governs', label: 'Cung chủ', value: 'Không ghi', disputed: false }
    ]);
    expect(record.themes).toEqual([{ key: 'test', labelVi: 'Kiểm thử', polarity: 'neutral', disputed: false }]);
    expect(Object.isFrozen(record.themes)).toBe(true);
    expect(Object.isFrozen(record.themes[0])).toBe(true);
    expect(JSON.stringify(record)).not.toContain('PRIVATE'); expect(Object.isFrozen(record.facts)).toBe(true);
    expect(Object.isFrozen(record.facts[0])).toBe(true);
    body.content.facts.element.valuesVi[0] = 'Kim'; expect(record.facts[0].value).toBe('Thổ');
  });
  it('maps known palaces and preserves an authorized non-palace role', () => {
    const body = payload(); body.content.facts.governs = { palaceIds: ['quan_loc'], otherVi: 'Vai trò kiểm thử', disputed: true };
    expect(normalizeStarKnowledge(body, 'tu_vi').record.facts[3].value).toBe('Quan Lộc, Vai trò kiểm thử');
  });
  it.each([null, [], { element: { valuesVi: [{ toString: null }], disputed: false } },
    { element: { valuesVi: [null], disputed: false } }, { element: { valuesVi: ['Metal'], disputed: false } }, { element: { valuesVi: ['Kim'], disputed: 'true' } },
    { element: { valuesVi: ['Kim', 'Kim'], disputed: false } }, { dipper: { value: 'PRIVATE', disputed: false } }, { dipper: { value: ['nam_dau'], disputed: false } }, { dipper: { value: { toString: null }, disputed: false } },
    { transformation: { termVi: '<script>', disputed: false } }, { transformation: { disputed: false } },
    { governs: { palaceIds: [{ toString: null }], otherVi: null, disputed: false } },
    { governs: { palaceIds: [['menh']], otherVi: null, disputed: false } },
    { governs: { palaceIds: ['unknown'], otherVi: null, disputed: false } },
    { governs: { palaceIds: [], otherVi: 'x'.repeat(501), disputed: false } },
    { themes: [{ key: 'test', labelVi: 'test', polarity: 'certain', disputed: false }] },
    { themes: [{ key: 'test', labelVi: 'test', polarity: 'neutral' }] },
    { themes: [{ key: 'test', labelVi: 'test', polarity: 'neutral', disputed: 'yes' }] },
    { themes: [{ key: 'dup', labelVi: 'a', polarity: 'neutral', disputed: false }, { key: 'dup', labelVi: 'b', polarity: 'favourable', disputed: true }] },
    { themes: {} }
  ])('rejects malformed facts %j without partial content', value => {
    const body = released(); body.content.facts = value;
    expect(normalizeStarKnowledge(body, 'tu_vi')).toEqual({ status: 'invalid_response' });
  });
  it('discards leaked facts when withheld', () => {
    const body = payload(); body.publication.state = 'withheld';
    expect(normalizeStarKnowledge(body, 'tu_vi')).toEqual({ status: 'withheld' });
  });
});
