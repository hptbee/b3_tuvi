// GET /api/supporting-stars and /api/supporting-stars/:starId over real HTTP (createApp): contract of
// docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md section 5, the same 404 rules as /api/stars, headers, bounded bodies and a
// leak scan. The "released" app uses an ISOLATED, IN-MEMORY runtime built from the SYNTHETIC packet of
// test/fixtures/supportingStarFixtures.mjs and fixture AI approvals of test/fixtures/aiReleaseFixtures.mjs (release
// policy V2; createApp's supportingStarRelease seam); it is never written to disk. The default app serves the committed
// artifact with its current publication states. Released entries carry the additive `provenance` field.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { STAR_IDS } from '../src/knowledge/stars/starContent.js';
import { CANONICAL_SUPPORTING_STAR_IDS as SUPPORTING_STAR_IDS, supportingReleaseContentProblems, contentDigestOf } from '../src/knowledge/stars/supportingStarContent.js';
import { createSupportingStarReleaseRuntime } from '../src/knowledge/stars/supportingStarRelease.js';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import { LIBRARIES, deriveSupportingStarRelease, readSupportingInputs } from '../scripts/buildStarRelease.mjs';
import { ROLE_HOLDER, packetText } from './fixtures/supportingStarFixtures.mjs';
import { FIXTURE_PROFILE, aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';

const PACKET = packetText();
const packet = JSON.parse(PACKET);
const committed = readSupportingInputs();
const committedRecords = JSON.parse(committed.packet).records;
const committedRuntime = createSupportingStarReleaseRuntime(deriveSupportingStarRelease(committed).artifact);
const committedWithheld = (starId) => committedRuntime.entry(starId).publication.state === 'withheld';
const RELEASED = ['kinh_duong', 'thien_ma'];
const releasedRuntime = createSupportingStarReleaseRuntime(deriveSupportingStarRelease(aiFixtureTexts(LIBRARIES.supportingStarsV1, PACKET, { approve: RELEASED })).artifact);
const committedReviewerIds = JSON.parse(readSupportingInputs().reviewers).reviewers.map((r) => r.reviewerId);

const logs = [];
const realLog = console.log;
console.log = (...items) => { logs.push(items.join(' ')); };
const listen = (app) => new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = (s) => new Promise((resolve) => s.close(resolve));
const limit = { publicRateLimit: { limit: 100000, windowMs: 60000 } };
const server = await listen(createApp(limit));
const releasedServer = await listen(createApp({ ...limit, supportingStarRelease: releasedRuntime }));
const base = `http://127.0.0.1:${server.address().port}`;
const releasedBase = `http://127.0.0.1:${releasedServer.address().port}`;
test.after(async () => { await close(server); await close(releasedServer); console.log = realLog; });

const rawGet = (rawPath, origin = server) => new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: origin.address().port, path: rawPath, method: 'GET' }, (res) => {
        let text = ''; res.setEncoding('utf8'); res.on('data', (chunk) => { text += chunk; }); res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('error', reject); req.end();
});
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

// Leak scan: no locator, path, record id, digest, review data, internal key or Han source text.
const FORBIDDEN_KEY = /locator|approval|approved|recordId|reviewer|evidence|lfSha256|confidence|secondReview|digest|revision|ledger|gates|decision|reviewed|startLine|endLine|sourceFile|sourceFamilies|derivedFrom|editorial|disputedReadings|excludedScopes|gaps|nameHan|status|method|summaryEn|conditions$/i;
const draftOf = (r) => [...r.publicContent.sections.flatMap((s) => s.paragraphs), ...r.themes.map((t) => t.labelVi)];
// Shared boilerplate (the common limitation paragraph) may legitimately appear in a released star.
const withheldDraft = (withheld, records) => {
    const served = new Set(records.filter((r) => !withheld(r.starId)).flatMap(draftOf));
    return records.filter((r) => withheld(r.starId)).flatMap(draftOf).filter((text) => !served.has(text));
};
function assertNoLeak(body, label, { withheld = () => true, records = packet.records } = {}) {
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
    assert(!text.includes('supporting-stars-v1.') && !text.includes('star-library-v2.'), `${label}: record id`);
    for (const id of [...committedReviewerIds, ...Object.values(ROLE_HOLDER), 'fixture-bot', 'hptbee', FIXTURE_PROFILE.profileId, FIXTURE_PROFILE.model, 'claude-opus', 'claude-fable']) assert(!text.includes(id), `${label}: reviewer id ${id}`);
    assert(!/CLEARED|NOT_REQUIRED|UNRESOLVED|AUTHENTICATED|b3-ai-editorial-rubric|"rights"/.test(text), `${label}: internal release status`);
    assert(!/test fixture|synthetic|fixture-source|fixture-editorial/i.test(text), `${label}: internal metadata`);
    assert(!/[㐀-鿿]/.test(text), `${label}: Han source text`);
    for (const record of records) assert(!text.includes(record.contentDigest) && !text.includes(record.sourceRevision), `${label}: ${record.starId} digest`);
    for (const draft of withheldDraft(withheld, records)) assert(!text.includes(draft), `${label}: withheld draft text`);
}
const identity = (starId) => ({ schema: 'b3.public-supporting-star-knowledge/1', starId, displayName: getStarById(starId).displayName, scope: 'general' });
const withheldEnvelope = (starId) => ({ ...identity(starId), publication: { state: 'withheld', audience: 'public' } });

test('GET /api/supporting-stars: current publication envelopes in cohort order', async () => {
    const response = await call('/api/supporting-stars');
    assert.equal(response.status, 200);
    assertHeaders(response, 'index');
    assert.deepEqual(Object.keys(response.json), ['schema', 'stars']);
    assert.equal(response.json.schema, 'b3.public-supporting-star-index/1');
    assert.deepEqual(response.json.stars.map((e) => e.starId), SUPPORTING_STAR_IDS);
    assert.deepEqual(response.json, committedRuntime.index());
    for (const entry of response.json.stars.filter((e) => e.publication.state === 'withheld')) assert.deepEqual(entry, withheldEnvelope(entry.starId));
    const limit = committedRuntime.releasedStarIds().length ? SUPPORTING_STAR_IDS.length * 131072 + 1024 : 8192;
    assert(response.bytes < limit, `bounded (${response.bytes} bytes)`);
    assertNoLeak(response.json, 'index', { withheld: committedWithheld, records: committedRecords });
    assert.equal((await call('/api/supporting-stars/')).text, response.text, 'trailing slash');
    const head = await call('/api/supporting-stars', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.text, '');
});

test('GET /api/supporting-stars/:starId: current publication, catalog identity, HEAD and trailing slash', async () => {
    for (const starId of SUPPORTING_STAR_IDS) {
        const response = await call(`/api/supporting-stars/${starId}`);
        assert.equal(response.status, 200, starId);
        assertHeaders(response, starId);
        assert.deepEqual(response.json, committedRuntime.entry(starId));
        for (const [key, value] of Object.entries(identity(starId))) assert.equal(response.json[key], value);
        if (committedWithheld(starId)) {
            assert.deepEqual(Object.keys(response.json), ['schema', 'starId', 'displayName', 'scope', 'publication']);
            assert(response.bytes < 1024, `${starId}: bounded withheld body`);
        } else {
            assert.deepEqual(Object.keys(response.json), ['schema', 'starId', 'displayName', 'scope', 'publication', 'content', 'contentVersion', 'provenance']);
            assert(response.bytes < 131072, `${starId}: within the adapter's 128 KiB body limit`);
        }
        assertNoLeak(response.json, starId, { withheld: committedWithheld, records: committedRecords });
        assert.equal((await call(`/api/supporting-stars/${starId}/`)).text, response.text, `${starId}/`);
        const head = await call(`/api/supporting-stars/${starId}`, { method: 'HEAD' });
        assert.equal(head.status, 200);
        assert.equal(head.text, '');
        assertHeaders(head, `HEAD ${starId}`);
    }
});

test('404 STAR_NOT_FOUND: same rules as /api/stars; main-star ids here and supporting ids there; nothing echoed', async () => {
    const ids = ['tu_vi', 'pha_quan', 'quan_phu_1ee7', 'nope', 'LOC_TON', 'Loc_Ton', 'loc-ton', 'loc_ton1', 'loc%5Fton', '%6Coc_ton', 'a'.repeat(33), 'a'.repeat(5000),
        '..%2F..%2Fetc%2Fpasswd', '%2e%2e%2fapp.js', '%E0%A4%A', '%00', 'loc_ton%00', 'loc_ton/extra', 'loc_ton/x/y', '__proto__', 'constructor', 'hasOwnProperty',
        'lộc_tồn', '%C3%BD', 'loc_ton.json', 'loc_ton;x', '..%5C..%5Cwindows'];
    const bodies = new Set();
    for (const id of ids) {
        const response = await call(`/api/supporting-stars/${id}`);
        assert.equal(response.status, 404, id);
        assertHeaders(response, id);
        assert.deepEqual(Object.keys(response.json), ['error', 'code'], id);
        assert.equal(response.json.code, 'STAR_NOT_FOUND', id);
        bodies.add(response.text);
        assert(!response.text.includes(id.slice(0, 8)) || id.length < 3, `${id}: echoed`);
    }
    for (const raw of ['/api/supporting-stars/loc_ton/..', '/api/supporting-stars/../supporting-stars/x', '/api/supporting-stars/./loc_ton/', '/api/supporting-stars/%2e%2e', '/api/supporting-stars/%2e%2e/%2e%2e/etc/passwd']) {
        const response = await rawGet(raw);
        assert.equal(response.status, 404, raw);
        assert.equal(JSON.parse(response.text).code, 'STAR_NOT_FOUND', raw);
        bodies.add(response.text);
    }
    // Every main star is 404 here; every supporting star is 404 on /api/stars, with the same constant body.
    for (const starId of STAR_IDS) bodies.add((await call(`/api/supporting-stars/${starId}`)).text);
    for (const starId of SUPPORTING_STAR_IDS) {
        const response = await call(`/api/stars/${starId}`);
        assert.equal(response.status, 404, `/api/stars/${starId}`);
        bodies.add(response.text);
    }
    assert.equal(bodies.size, 1, 'one constant body');
    assert.deepEqual(JSON.parse([...bodies][0]), { error: 'Không tìm thấy sao.', code: 'STAR_NOT_FOUND' });
    const logged = logs.join('\n');
    for (const marker of ['passwd', 'aaaaaaaa', 'windows']) assert(!logged.includes(marker), `${marker} written to logs`);
});

test('queries and headers are ignored; other methods follow the /api JSON 404 convention; preflight', async () => {
    const plain = await call('/api/supporting-stars/loc_ton');
    const index = (await call('/api/supporting-stars')).text;
    for (const query of ['?state=released', '?includeDraft=1&audience=internal', '?approved=true&reviewer=owner', '?contentVersion=star-library-v2', '?starId=tu_vi', '?format=html', '?birth=1990-01-01']) {
        assert.equal((await call(`/api/supporting-stars/loc_ton${query}`)).text, plain.text, query);
        assert.equal((await call(`/api/supporting-stars${query}`)).text, index, query);
    }
    const forged = await call('/api/supporting-stars/loc_ton', { headers: { authorization: 'Bearer owner', 'x-role': 'product_owner', 'x-include-internal': '1' } });
    assert.equal(forged.text, plain.text, 'headers cannot unlock content');
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
        for (const route of ['/api/supporting-stars', '/api/supporting-stars/loc_ton']) {
            const response = await call(route, { method, body: method === 'DELETE' ? undefined : JSON.stringify({ state: 'released' }) });
            assert.equal(response.status, 404, `${method} ${route}`);
            assert.deepEqual(response.json, { error: response.json.error, code: 'NOT_FOUND' }, `${method} ${route}`);
            assertHeaders(response, `${method} ${route}`);
        }
    }
    const preflight = await call('/api/supporting-stars/loc_ton', { method: 'OPTIONS', headers: { origin: 'http://example.test', 'access-control-request-method': 'GET' } });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('cache-control'), 'no-store');
    // The legacy meanings route stays blocked; there is no fallback.
    assert.equal((await call('/api/meanings/star/loc_ton')).status, 403);
});

test('released (isolated synthetic runtime): content only for approved stars, disputes and unfavourable themes kept, no leak', async () => {
    const releasedOnly = (starId) => !RELEASED.includes(starId);
    const index = await call('/api/supporting-stars', { origin: releasedBase });
    assert.equal(index.status, 200);
    assertNoLeak(index.json, 'released index', { withheld: releasedOnly });
    assert.deepEqual(index.json.stars.filter((e) => e.publication.state === 'released').map((e) => e.starId), RELEASED);
    for (const starId of SUPPORTING_STAR_IDS) {
        const response = await call(`/api/supporting-stars/${starId}`, { origin: releasedBase });
        assert.equal(response.status, 200);
        assertHeaders(response, `released ${starId}`);
        assertNoLeak(response.json, `released ${starId}`, { withheld: releasedOnly });
        assert(response.bytes < 65536, `${starId}: bounded`);
        if (!RELEASED.includes(starId)) { assert.deepEqual(response.json, withheldEnvelope(starId)); continue; }
        const record = packet.records.find((r) => r.starId === starId);
        assert.deepEqual(Object.keys(response.json), ['schema', 'starId', 'displayName', 'scope', 'publication', 'content', 'contentVersion', 'provenance']);
        assert.deepEqual(response.json.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
        assert.deepEqual(response.json.publication, { state: 'released', audience: 'public' });
        assert.equal(response.json.contentVersion, 'supporting-stars-v1');
        assert.deepEqual(response.json.content, record.publicContent);
        assert.deepEqual(Object.keys(response.json.content), ['sections', 'facts']);
        assert(response.json.content.facts.themes.some((t) => t.polarity === 'unfavourable'), 'unfavourable theme retained');
        assert(response.json.content.sections.find((s) => s.key === 'unfavourable').paragraphs.length > 0);
    }
    const kd = (await call('/api/supporting-stars/kinh_duong', { origin: releasedBase })).json.content;
    assert.equal(kd.sections.some((s) => s.key === 'disputes'), true);
    assert.equal(kd.facts.classification.disputed, true);
    assert.equal((await call('/api/supporting-stars/thien_ma', { origin: releasedBase })).json.content.sections.some((s) => s.key === 'disputes'), false);
    // /api/stars and the default app are unaffected by the isolated supporting runtime.
    assert.deepEqual((await call('/api/supporting-stars/kinh_duong')).json, committedRuntime.entry('kinh_duong'));
    assert.equal((await call('/api/stars/kinh_duong', { origin: releasedBase })).status, 404);
    assert.equal((await call('/api/stars', { origin: releasedBase })).text, (await call('/api/stars')).text);
});

test('rate limit: the supporting routes share the public /api budget', async () => {
    const tight = await listen(createApp({ publicRateLimit: { limit: 2, windowMs: 60000 } }));
    try {
        const origin = `http://127.0.0.1:${tight.address().port}`;
        const first = await call('/api/supporting-stars', { origin });
        assert.equal(first.headers.get('ratelimit-limit'), '2');
        assert.equal((await call('/api/stars', { origin })).status, 200);
        const third = await call('/api/supporting-stars/loc_ton', { origin });
        assert.equal(third.status, 429);
        assert.equal(third.headers.get('cache-control'), 'no-store');
        assert(!third.text.includes('Lộc Tồn'));
    } finally { await close(tight); }
});

test('every canonically withheld star resists forged release controls on GET and HEAD, even beside released peers', async () => {
    // The committed artifact may legitimately have no withheld star (every canonical record released through its recorded
    // approvals). The isolated synthetic runtime (two fixture approvals) always supplies real withheld records beside
    // released peers, so the forged-control checks are never a vacuous loop.
    const syntheticWithheld = (starId) => releasedRuntime.entry(starId).publication.state === 'withheld';
    const runs = [
        { label: 'committed', origin: base, held: SUPPORTING_STAR_IDS.filter(committedWithheld) },
        { label: 'synthetic', origin: releasedBase, held: SUPPORTING_STAR_IDS.filter(syntheticWithheld) }
    ];
    for (const starId of SUPPORTING_STAR_IDS.filter((id) => !committedWithheld(id))) {
        const record = committedRecords.find((r) => r.starId === starId && committedRuntime.entry(starId).content && contentDigestOf(committedRuntime.entry(starId).content) === r.contentDigest);
        assert(record, `${starId}: a committed release serves exactly one committed record's reviewed content`);
    }
    assert(runs[1].held.length > 0, 'exercise actual withheld records, not a vacuous loop');
    assert(SUPPORTING_STAR_IDS.some(id => !syntheticWithheld(id)), 'mixed-publication positive control');
    const headers = { authorization: 'Bearer owner', 'x-role': 'product_owner', 'x-include-internal': '1' };
    const query = '?state=released&includeDraft=1&audience=internal&approved=true&preview=1';
    for (const { label, origin, held } of runs) {
        for (const starId of held) {
            const route = `/api/supporting-stars/${starId}${query}`;
            const response = await call(route, {headers, origin});
            assert.equal(response.status, 200, `${label} ${starId}`);
            assertHeaders(response, starId);
            assert.deepEqual(response.json, withheldEnvelope(starId), `${label} ${starId}`);
            const head = await call(route, {method: 'HEAD', headers, origin});
            assert.equal(head.status, 200, `${label} ${starId}`);
            assert.equal(head.text, '', `${label} ${starId}: HEAD must not disclose a body`);
            assertHeaders(head, `HEAD ${starId}`);
        }
        const plain = await call('/api/supporting-stars', {origin});
        const forged = await call(`/api/supporting-stars${query}`, {headers, origin});
        assert.equal(forged.text, plain.text, `${label}: index release filters cannot promote or expose unpublished text`);
        for (const entry of forged.json.stars.filter(e => held.includes(e.starId))) assert.deepEqual(entry, withheldEnvelope(entry.starId));
    }
});

test('post-review digest tampering stays withheld through HTTP while an intact released peer still serves', async () => {
    // Isolated SYNTHETIC approval/artifact only; no canonical grants or files are written.
    const {artifact} = deriveSupportingStarRelease(aiFixtureTexts(LIBRARIES.supportingStarsV1, PACKET, {approve: RELEASED}));
    const damaged = artifact.stars.find(s => s.starId === 'kinh_duong');
    assert.equal(damaged.publication, 'released');
    damaged.publicContent.sections[0].paragraphs[0] = 'QA_UNREVIEWED_CANARY'; // retain the old reviewed digest
    assert.deepEqual(supportingReleaseContentProblems(damaged.publicContent), [], 'isolate digest rejection from content-shape rejection');
    assert.notEqual(contentDigestOf(damaged.publicContent), damaged.contentDigest, 'the mutation must actually invalidate the reviewed digest');
    const isolated = await listen(createApp({...limit, supportingStarRelease: createSupportingStarReleaseRuntime(artifact)}));
    try {
        const origin = `http://127.0.0.1:${isolated.address().port}`;
        const response = await call('/api/supporting-stars/kinh_duong?approved=true&includeDraft=1', {origin});
        assert.equal(response.status, 200);
        assert.deepEqual(response.json, withheldEnvelope('kinh_duong'));
        const peer = await call('/api/supporting-stars/thien_ma', {origin});
        assert.equal(peer.status, 200);
        assert.equal(peer.json.publication.state, 'released');
        assert.deepEqual(peer.json.content, packet.records.find(r => r.starId === 'thien_ma').publicContent);
        const index = await call('/api/supporting-stars?audience=internal&state=released', {origin});
        assert.equal(index.status, 200);
        assert.deepEqual(index.json.stars.find(s => s.starId === 'kinh_duong'), withheldEnvelope('kinh_duong'));
        assert.deepEqual(index.json.stars.filter(s => s.publication.state === 'released').map(s => s.starId), ['thien_ma']);
        assert(![response.text, peer.text, index.text].some(text => text.includes('QA_UNREVIEWED_CANARY')));
    } finally { await close(isolated); }
});
