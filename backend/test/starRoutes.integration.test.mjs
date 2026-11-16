// GET /api/stars and GET /api/stars/:starId over real HTTP (createApp): contract, status codes, headers,
// bounded bodies, a leak scan on every response, and the merged frontend adapter's client against the server.
// The "released" app uses an ISOLATED, IN-MEMORY test artifact with fixture AI approvals under release policy V2
// (createApp's starRelease seam); it is never written to disk. The default app serves the committed artifact: the eleven
// RELEASED_STAR_IDS released (each by its committed AI approval at its effective digest; tu_vi at its r2 digest), the
// other 3 stars withheld. A released entry carries the
// additive `provenance` field; the internal rights status never appears.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { STAR_IDS } from '../src/knowledge/stars/starContent.js';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import { createStarReleaseRuntime } from '../src/knowledge/stars/starReleaseV2.js';
import { LIBRARIES, deriveStarRelease, readInputs } from '../scripts/buildStarRelease.mjs';
import { FIXTURE_PROFILE, PRIVATE_RELEASE_METADATA, RELEASED_PROFILE_ID, RELEASED_STAR_IDS, aiFixtureTexts, unreleasedTextIn } from './fixtures/aiReleaseFixtures.mjs';
import { createStarKnowledgeClient, normalizeStarKnowledge } from '../../frontend/src/tuvi/starKnowledge.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const committed = readInputs();
const packet = JSON.parse(committed.packet);
const committedRuntime = createStarReleaseRuntime(deriveStarRelease(committed).artifact);
const committedWithheld = (starId) => committedRuntime.entry(starId).publication.state === 'withheld';
const claimIds = JSON.parse(fs.readFileSync(path.join(root, 'docs/knowledge/interpretation-claims.json'), 'utf8')).claims.map((c) => c.claimId);
const committedReviewerIds = JSON.parse(committed.reviewers).reviewers.map((r) => r.reviewerId);

// ---- isolated fixture (in memory only): fixture AI approvals, and a fixture rights record that must never be served
const FIXTURE_REVIEWER_IDS = [FIXTURE_PROFILE.profileId, 'fixture-owner', RELEASED_PROFILE_ID, 'claude-fable-escalation'];
function fixtureRuntime(starIds) {
    const texts = aiFixtureTexts(LIBRARIES.starLibraryV2, committed.packet, { approve: starIds, humans: [{ reviewerId: 'fixture-owner', displayName: 'Fixture owner', githubLogin: 'fixture-owner', roles: ['product_owner'], kind: 'human', addedBy: 'hptbee', addedAt: '2026-01-01T00:00:00Z' }],
        edit: ({ entry }) => { for (const starId of starIds) entry(starId).rights = { status: 'CLEARED', basis: 'test fixture rights basis', recordedBy: 'fixture-owner', recordedAt: '2026-06-02T00:00:00Z' }; } });
    return createStarReleaseRuntime(deriveStarRelease(texts).artifact);
}
const RELEASED = ['thien_phu', 'tham_lang', 'that_sat'];

const logs = [];
const realLog = console.log;
console.log = (...items) => { logs.push(items.join(' ')); };
const rawGet = (rawPath) => new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: server.address().port, path: rawPath, method: 'GET' }, (res) => {
        let text = ''; res.setEncoding('utf8'); res.on('data', (chunk) => { text += chunk; }); res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('error', reject); req.end();
});
const listen = (app) => new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = (server) => new Promise((resolve) => server.close(resolve));
const limit = { publicRateLimit: { limit: 100000, windowMs: 60000 } };
const server = await listen(createApp(limit));
const releasedServer = await listen(createApp({ ...limit, starRelease: fixtureRuntime(RELEASED) }));
const base = `http://127.0.0.1:${server.address().port}`;
const releasedBase = `http://127.0.0.1:${releasedServer.address().port}`;
test.after(async () => { await close(server); await close(releasedServer); console.log = realLog; });

async function call(route, { method = 'GET', origin = base, headers = {}, body } = {}) {
    const response = await fetch(origin + route, { method, headers: body ? { 'content-type': 'application/json', ...headers } : headers, body });
    const text = await response.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* asserted by callers */ }
    return { status: response.status, headers: response.headers, text, json, bytes: Buffer.byteLength(text) };
}

const HARDENING = {
    'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY',
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'", 'cross-origin-resource-policy': 'same-site', 'cache-control': 'no-store'
};
function assertHeaders(response, label) {
    for (const [name, value] of Object.entries(HARDENING)) assert.equal(response.headers.get(name), value, `${label}: ${name}`);
    assert.match(response.headers.get('content-type') || '', /^application\/json/, label);
    assert.equal(response.headers.get('x-powered-by'), null, label);
    assert.equal(response.headers.get('ratelimit-limit'), '100000', `${label}: shared public budget`);
    assert.equal(response.headers.get('access-control-allow-origin'), '*', label);
}

// Leak scan: no locator, path, review metadata, reviewer id, digest, record id, claim id or internal key.
const FORBIDDEN_KEY = /claimId|claimApplic|locator|approval|approved|experimental|releasePermission|grant|internalProse|sourceRef|sourceLocator|bindingId|recordId|reviewer|evidence|lfSha256|confidence|secondReview|digest|revision|ledger|gates|decision|reviewed|startLine|endLine|sourceFile|derivedFrom|editorial|summaryVi|limitations|anchors|witness|status|nameHan|rights|aiVerification|profile|report|recordedBy|basis/i;
function assertNoLeak(body, label, { withheld }) {
    const walk = (value, at) => {
        if (Array.isArray(value)) return value.forEach((item, i) => walk(item, `${at}[${i}]`));
        if (value && typeof value === 'object') {
            for (const [key, child] of Object.entries(value)) { assert(!FORBIDDEN_KEY.test(key), `${label}: forbidden key ${at}.${key}`); walk(child, `${at}.${key}`); }
        } else if (typeof value === 'string') {
            assert(!/(^|[\s"'(])(docs|backend|frontend)\/|\.(txt|md|json|mjs)\b/i.test(value), `${label}: repository locator at ${at}`);
            assert(!/^[a-f0-9]{64}$/.test(value), `${label}: digest-like value at ${at}`);
        }
    };
    walk(body, label);
    const text = JSON.stringify(body);
    assert(!PRIVATE_RELEASE_METADATA.test(text), `${label}: private release metadata`);
    for (const id of claimIds) assert(!text.includes(id), `${label}: claim id ${id}`);
    for (const id of [...committedReviewerIds, ...FIXTURE_REVIEWER_IDS]) assert(!text.includes(id), `${label}: reviewer id ${id}`);
    assert(!text.includes('star-library-v2.') && !text.includes('star-library-v1'), `${label}: record id`);
    assert(!/experimental|internalProse|test fixture/i.test(text), `${label}: internal metadata`);
    assert(!/CLEARED|NOT_REQUIRED|UNRESOLVED|AUTHENTICATED|fixture-model|claude-opus|claude-fable|b3-ai-editorial-rubric/.test(text), `${label}: internal release status or reviewer model`);
    assert(!/[㐀-鿿]{5,}/.test(text), `${label}: Han source text`);
    for (const record of packet.records) {
        assert(!text.includes(record.contentDigest) && !text.includes(record.sourceRevision), `${label}: ${record.starId} digest`);
        // Internal provenance (editorial dispute notes, change log, source corrections) never reaches a response.
        for (const note of Object.values(record.editorial.disputeNotes ?? {})) assert(!text.includes(note.textVi), `${label}: ${record.starId} dispute note`);
        for (const entry of [...(record.editorial.changeLog ?? []), ...(record.sourceCorrections ?? []).map((c) => c.id)]) assert(!text.includes(entry), `${label}: ${record.starId} provenance`);
        if (withheld(record.starId)) {
            // Shared boilerplate (for example the common closing limitation) may legitimately appear in a released star.
            const served = servedText(withheld);
            for (const paragraph of record.publicContent.paragraphs) if (!served.has(paragraph.slice(0, 30))) assert(!text.includes(paragraph.slice(0, 30)), `${label}: withheld ${record.starId} draft text`);
            for (const theme of record.themes) if (!served.has(theme.labelVi)) assert(!text.includes(theme.labelVi), `${label}: withheld ${record.starId} theme label`);
        }
    }
}
/** Paragraph prefixes and theme labels of the records that ARE released in a given scenario. */
const servedText = (withheld) => new Set(packet.records.filter((r) => !withheld(r.starId)).flatMap((r) => [...r.publicContent.paragraphs.map((p) => p.slice(0, 30)), ...r.themes.map((t) => t.labelVi)]));
const committedOnly = (starId) => !RELEASED_STAR_IDS.includes(starId);
const releasedOnly = (starId) => !RELEASED.includes(starId);
const PROVENANCE = { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI };
const identity = (starId) => ({ schema: 'b3.public-star-knowledge/1', starId, displayName: getStarById(starId).displayName, scope: 'general' });
/** Compact metadata-only index entry served by GET /api/stars. */
const committedIndexEntry = (starId) => ({
    ...identity(starId),
    publication: { state: RELEASED_STAR_IDS.includes(starId) ? 'released' : 'withheld', audience: 'public' }
});
/** The per-star envelope the default app serves for `starId` from GET /api/stars/:starId. */
const committedEnvelope = (starId) => (RELEASED_STAR_IDS.includes(starId)
    ? { ...identity(starId), publication: { state: 'released', audience: 'public' }, content: packet.records.find((r) => r.starId === starId).publicContent, contentVersion: 'star-library-v2', provenance: PROVENANCE }
    : { ...identity(starId), publication: { state: 'withheld', audience: 'public' } });

test('GET /api/stars: compact metadata index of 14 stars in canonical order, the eleven RELEASED_STAR_IDS released and 3 withheld', async () => {
    const response = await call('/api/stars');
    assert.equal(response.status, 200);
    assertHeaders(response, 'index');
    assert.deepEqual(Object.keys(response.json), ['schema', 'stars']);
    assert.equal(response.json.schema, 'b3.public-star-index/1');
    assert.deepEqual(response.json.stars, STAR_IDS.map(committedIndexEntry));
    assert(response.bytes < 65536, `index is bounded (${response.bytes} bytes)`);
    assert(response.bytes < 8192, `compact index stays under 8 KiB (${response.bytes} bytes)`);
    const withheldBytes = Buffer.byteLength(JSON.stringify(response.json.stars.filter((e) => e.publication.state === 'withheld')));
    assert(withheldBytes < 8192, `the withheld envelopes stay small (${withheldBytes} bytes)`);
    assertNoLeak(response.json, 'index', { withheld: committedOnly });
    assert.deepEqual(unreleasedTextIn(response.text, committed), [], 'the index carries no draft text');
    assert.equal((await call('/api/stars/')).text, response.text, 'trailing slash');
});

test('GET /api/stars/:starId: 200 for each of the 14 ids, identity from the catalog; RELEASED_STAR_IDS released (adapter AVAILABLE with the disclosure), 3 WITHHELD', async () => {
    for (const starId of STAR_IDS) {
        const response = await call(`/api/stars/${starId}`);
        assert.equal(response.status, 200, starId);
        assertHeaders(response, starId);
        assertNoLeak(response.json, starId, { withheld: committedOnly });
        assert.deepEqual(unreleasedTextIn(response.text, committed), [], `${starId}: no draft text of a withheld record`);
        if (RELEASED_STAR_IDS.includes(starId)) {
            const record = packet.records.find((r) => r.starId === starId);
            assert.deepEqual(response.json, committedEnvelope(starId));
            assert.deepEqual(Object.keys(response.json), ['schema', 'starId', 'displayName', 'scope', 'publication', 'content', 'contentVersion', 'provenance']);
            assert(response.bytes < 65536, `${starId}: within the adapter's 64 KiB body limit`);
            const normalized = normalizeStarKnowledge(response.json, starId);
            assert.equal(normalized.status, 'available', starId);
            assert.deepEqual([...normalized.record.paragraphs], record.publicContent.paragraphs);
            assert.deepEqual({ ...normalized.record.provenance }, PROVENANCE, `${starId}: the adapter surfaces the disclosure`);
        } else {
            assert.deepEqual(response.json, { ...identity(starId), publication: { state: 'withheld', audience: 'public' } });
            assert.deepEqual(Object.keys(response.json), ['schema', 'starId', 'displayName', 'scope', 'publication']);
            assert(response.bytes < 1024, `${starId}: bounded body`);
            assert.deepEqual(normalizeStarKnowledge(response.json, starId), { status: 'withheld' });
        }
        // T04: a single trailing slash is the same resource.
        assert.equal((await call(`/api/stars/${starId}/`)).text, response.text, `/`);
        const head = await call(`/api/stars/${starId}`, { method: 'HEAD' });
        assert.equal(head.status, 200);
        assert.equal(head.text, '');
    }
});

test('404 STAR_NOT_FOUND for unknown, malformed, over-long and encoded ids; constant body, nothing echoed', async () => {
    const ids = ['loc_ton', 'nope', 'TU_VI', 'Tu_Vi', 'tu-vi', 'tu_vi1', 'tu%5Fvi', '%74u_vi', `${'a'.repeat(33)}`, 'a'.repeat(5000),
        '..%2F..%2Fetc%2Fpasswd', '%2e%2e%2fapp.js', '%E0%A4%A', '%00', 'tu_vi%00', 'tu_vi/extra', '__proto__', 'constructor',
        'hasOwnProperty', 'tử_vi', '%C3%BD', 'tu_vi.json', 'tu_vi;x', '..%5C..%5Cwindows'];
    const bodies = new Set();
    for (const id of ids) {
        const response = await call(`/api/stars/${id}`);
        assert.equal(response.status, 404, id);
        assertHeaders(response, id);
        assert.deepEqual(Object.keys(response.json), ['error', 'code'], id);
        assert.equal(response.json.code, 'STAR_NOT_FOUND', id);
        bodies.add(response.text);
        assert(!response.text.includes(id.slice(0, 8)) || id.length < 3, `${id}: echoed`);
    }
    // Dot segments (literal or percent-encoded), sent raw: fetch would resolve them before sending.
    for (const raw of ['/api/stars/tu_vi/..', '/api/stars/../stars/x', '/api/stars/./tu_vi/', '/api/stars/%2e%2e', '/api/stars/%2e%2e/%2e%2e/etc/passwd']) {
        const response = await rawGet(raw);
        assert.equal(response.status, 404, raw);
        assert.equal(JSON.parse(response.text).code, 'STAR_NOT_FOUND', raw);
        bodies.add(response.text);
    }
    assert.equal(bodies.size, 1, 'one constant body');
    const logged = logs.join('\n');
    for (const marker of ['loc_ton', 'passwd', 'aaaaaaaa']) assert(!logged.includes(marker), `${marker} written to logs`);
});

test('no query parameter is honoured; other methods follow the /api JSON 404 convention', async () => {
    const plain = await call('/api/stars/thien_phu');
    for (const query of ['?state=released', '?includeDraft=1&audience=internal', '?approved=true&reviewer=owner', '?contentVersion=star-library-v1', '?starId=loc_ton', '?format=html']) {
        assert.equal((await call(`/api/stars/thien_phu${query}`)).text, plain.text, query);
        assert.equal((await call(`/api/stars${query}`)).text, (await call('/api/stars')).text, query);
    }
    const forged = await call('/api/stars/thien_phu', { headers: { authorization: 'Bearer owner', 'x-role': 'product_owner', 'x-include-internal': '1' } });
    assert.equal(forged.text, plain.text, 'headers cannot unlock content');
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
        const response = await call('/api/stars/tu_vi', { method, body: method === 'DELETE' ? undefined : JSON.stringify({ state: 'released' }) });
        assert.equal(response.status, 404, method);
        assert.deepEqual(response.json, { error: response.json.error, code: 'NOT_FOUND' }, method);
        assertHeaders(response, method);
    }
    const preflight = await call('/api/stars/tu_vi', { method: 'OPTIONS', headers: { origin: 'http://example.test', 'access-control-request-method': 'GET' } });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('cache-control'), 'no-store');
});

test('released (isolated fixture): content only for approved stars, adapter accepts it, no review metadata leaks', async () => {
    const index = await call('/api/stars', { origin: releasedBase });
    assert.equal(index.status, 200);
    assert(index.bytes < 8192, `compact released index stays under 8 KiB (${index.bytes} bytes)`);
    assertNoLeak(index.json, 'released index', { withheld: releasedOnly });
    assert.deepEqual(index.json.stars, STAR_IDS.map((starId) => ({ ...identity(starId), publication: { state: RELEASED.includes(starId) ? 'released' : 'withheld', audience: 'public' } })));
    assert.deepEqual(index.json.stars.filter((e) => e.publication.state === 'released').map((e) => e.starId), RELEASED);
    for (const starId of STAR_IDS) {
        const response = await call(`/api/stars/${starId}`, { origin: releasedBase });
        assert.equal(response.status, 200);
        assertHeaders(response, `released ${starId}`);
        assertNoLeak(response.json, `released ${starId}`, { withheld: releasedOnly });
        assert(response.bytes < 65536, `${starId}: within the adapter's 64 KiB body limit`);
        const record = packet.records.find((r) => r.starId === starId);
        if (RELEASED.includes(starId)) {
            assert.deepEqual(Object.keys(response.json), ['schema', 'starId', 'displayName', 'scope', 'publication', 'content', 'contentVersion', 'provenance']);
            assert.deepEqual(response.json.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
            assert.deepEqual(response.json.publication, { state: 'released', audience: 'public' });
            assert.equal(response.json.contentVersion, 'star-library-v2');
            assert.deepEqual(response.json.content, record.publicContent);
            const normalized = normalizeStarKnowledge(response.json, starId);
            assert.equal(normalized.status, 'available');
            assert.deepEqual([...normalized.record.paragraphs], record.publicContent.paragraphs);
        } else {
            assert.deepEqual(response.json, { ...identity(starId), publication: { state: 'withheld', audience: 'public' } });
        }
    }
    const facts = (await call('/api/stars/thien_phu', { origin: releasedBase })).json.content.facts;
    assert.equal(facts.governs.disputed, true, 'disputed attributes stay flagged');
    assert.equal((await call('/api/stars/that_sat', { origin: releasedBase })).json.content.facts.transformation.termVi, null);
    // The default app is unaffected by the isolated runtime.
    assert.deepEqual((await call('/api/stars/thien_phu')).json, committedRuntime.entry('thien_phu'));
});

test("adapter client against the server: available for each released star with the disclosure, withheld for 3, not_found, and the 403/404 mapping", async () => {
    const client = (origin, endpointFor = (id) => `${origin}/api/stars/${id}`) => createStarKnowledgeClient({ fetcher: fetch, endpointForStar: endpointFor });
    const live = client(base);
    for (const starId of STAR_IDS) {
        const loaded = await live.load(starId);
        if (!RELEASED_STAR_IDS.includes(starId)) { assert.deepEqual(loaded, { status: 'withheld' }, starId); continue; }
        const record = packet.records.find((r) => r.starId === starId);
        assert.equal(loaded.status, 'available', starId);
        assert.equal(loaded.record.contentVersion, 'star-library-v2');
        assert.deepEqual([...loaded.record.paragraphs], record.publicContent.paragraphs);
        assert.deepEqual({ ...loaded.record.provenance }, PROVENANCE, `${starId}: the client surfaces the disclosure`);
    }
    assert.equal(STAR_IDS.filter((id) => RELEASED_STAR_IDS.includes(id)).length, 11, 'non-vacuous: eleven released catalog stars');
    assert.deepEqual(STAR_IDS.filter((id) => !RELEASED_STAR_IDS.includes(id)), ['thai_duong', 'thai_am', 'thien_luong']);
    assert.deepEqual(await live.load('loc_ton'), { status: 'unsupported' });
    // A real 404 from the route maps to not_found.
    assert.deepEqual(await client(base, () => `${base}/api/stars/not_a_star`).load('tu_vi'), { status: 'not_found' });
    // 403 maps to withheld (the route never answers 403 today; a fake transport stands in).
    const fake = (status) => createStarKnowledgeClient({ endpointForStar: (id) => `${base}/api/stars/${id}`, fetcher: async () => new Response('{}', { status }) });
    assert.deepEqual(await fake(403).load('tu_vi'), { status: 'withheld' });
    assert.deepEqual(await fake(404).load('tu_vi'), { status: 'not_found' });
    assert.deepEqual(await fake(500).load('tu_vi'), { status: 'server_error' });
    // The client refuses the blocked legacy meanings route and query strings.
    assert.deepEqual(await client(base, () => `${base}/api/meanings/star/tu_vi`).load('tu_vi'), { status: 'invalid_response' });
    assert.deepEqual(await client(base, (id) => `${base}/api/stars/${id}?x=1`).load('tu_vi'), { status: 'invalid_response' });
    const releasedClient = client(releasedBase);
    const available = await releasedClient.load('thien_phu');
    assert.equal(available.status, 'available');
    assert.equal(available.record.contentVersion, 'star-library-v2');
    assert.deepEqual(await releasedClient.load('tu_vi'), { status: 'withheld' });
});
