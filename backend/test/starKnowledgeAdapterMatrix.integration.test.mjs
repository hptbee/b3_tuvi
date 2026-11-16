// Star Knowledge V2 verification matrix: the REAL app on an ephemeral port, driven by the ACTUAL merged frontend
// client (createStarKnowledgeClient with a real fetch) and by normalizeStarKnowledge directly. Released stars exist
// only as IN-MEMORY fixtures (fixture AI approvals under release policy V2, fixtures/aiReleaseFixtures.mjs) through
// createApp({ starRelease }); nothing is written to disk. The default app serves the committed artifact, in which
// exactly the eleven RELEASED_STAR_IDS are released (each by its committed AI approval at its effective digest; tu_vi at
// its r2 digest). Complements starRoutes.integration.test.mjs (contract, headers, 404 matrix) without repeating it.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { PROVENANCE_NOTE_VI, STAR_IDS } from '../src/knowledge/stars/starContent.js';
import { REASONS } from '../src/knowledge/stars/aiReleasePolicy.js';
import { createStarReleaseRuntime } from '../src/knowledge/stars/starReleaseV2.js';
import { LIBRARIES, deriveStarRelease, readInputs } from '../scripts/buildStarRelease.mjs';
import { PRIVATE_RELEASE_METADATA, RELEASED_STAR_IDS, aiFixtureTexts, unreleasedTextIn } from './fixtures/aiReleaseFixtures.mjs';
import { createStarKnowledgeClient, normalizeStarKnowledge } from '../../frontend/src/tuvi/starKnowledge.js';

const committed = readInputs();
const packet = JSON.parse(committed.packet);
const recordOf = (starId) => packet.records.find((r) => r.starId === starId);

// ---- in-memory fixtures
/** Builds an artifact through the REAL policy V2 evaluator: fixture AI approvals for `ids`, then `edit` (aiFixtureTexts). */
const derive = (ids, options = {}) => deriveStarRelease(aiFixtureTexts(LIBRARIES.starLibraryV2, committed.packet, { approve: ids, ...options }));
const releasedArtifact = (ids) => derive(ids).artifact;
/** A single defective AI decision for `starId` (`report` edits the report, `decision` the ledger decision, `drop` omits the report). */
const defective = (starId, { report, decision, drop = false, digest } = {}) => derive([], { edit: ({ entry, reports, review }) => {
    const r = review(starId, { edit: report, digest });
    const d = entry(starId).aiVerification.at(-1);
    if (decision) decision(d);
    if (drop) delete reports[r.path];
} });

// ---- servers
const listen = (app) => new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = (s) => new Promise((resolve) => s.close(resolve));
const limit = { publicRateLimit: { limit: 100000, windowMs: 60000 } };
const originOf = (s) => `http://127.0.0.1:${s.address().port}`;
const open = [];
/** No argument: the default app (committed artifact). Otherwise an isolated runtime built from the given artifact. */
async function appOrigin(...args) {
    const s = await listen(args.length === 0 ? createApp(limit) : createApp({ ...limit, starRelease: createStarReleaseRuntime(args[0]) }));
    open.push(s);
    return originOf(s);
}
test.after(async () => { for (const s of open) await close(s); });

const clientFor = (origin, fetcher = fetch) => createStarKnowledgeClient({ fetcher, endpointForStar: (id) => `${origin}/api/stars/${id}` });
const sentencesOf = (paragraph) => paragraph.split(/(?<=[.!?])\s+/u).map((s) => s.trim()).filter((s) => s.length >= 20);
/** Draft sentences of every record except the released ones (and except sentences those also contain: shared boilerplate). */
const draftSentences = (releasedIds = []) => {
    const shared = new Set(packet.records.filter((r) => releasedIds.includes(r.starId)).flatMap((r) => r.publicContent.paragraphs.flatMap(sentencesOf)));
    return packet.records.filter((r) => !releasedIds.includes(r.starId)).flatMap((r) => r.publicContent.paragraphs.flatMap(sentencesOf)).filter((s) => !shared.has(s));
};
const LEAK_KEYS = /locator|reviewer|ledger|gates|decision|reviewedDigest|contentDigest|sourceRevision|recordId|editorialVersion|derivedFrom|publicContent/i;
function assertNoLeak(raw, label, releasedIds = []) {
    for (const sentence of draftSentences(releasedIds)) assert(!raw.includes(sentence), `${label}: draft sentence leaked: ${sentence.slice(0, 40)}`);
    for (const record of packet.records) if (!releasedIds.includes(record.starId)) {
        assert(!raw.includes(record.contentDigest) && !raw.includes(record.sourceRevision), `${label}: digest`);
        // Shared boilerplate (for example a common closing limitation) may legitimately appear in a released star.
        const servedText = packet.records.filter((r) => releasedIds.includes(r.starId)).flatMap((r) => r.publicContent.paragraphs).join('\n');
        for (const p of record.publicContent.paragraphs) if (p.length > 40 && !servedText.includes(p.slice(0, 40))) assert(!raw.includes(p.slice(0, 40)), `${label}: paragraph prefix`);
    }
    assert(!LEAK_KEYS.test(raw), `${label}: governance/locator key in raw bytes`);
    assert(!/\bdocs\/|\.json\b|fixture-(research|editor|rights|owner)/.test(raw), `${label}: path or reviewer id`);
}
const rawFetch = async (url) => { const r = await fetch(url); return { status: r.status, raw: Buffer.from(await r.arrayBuffer()).toString('utf8') }; };

// ---- 1. the committed artifact through the client: eleven released stars available, three withheld
test('1. the actual client returns available for each released star (with the disclosure) and withheld for the other 3 star ids (committed artifact)', async () => {
    const client = clientFor(await appOrigin());
    for (const starId of STAR_IDS) {
        const loaded = await client.load(starId);
        if (!RELEASED_STAR_IDS.includes(starId)) { assert.deepEqual(loaded, { status: 'withheld' }, starId); continue; }
        assert.equal(loaded.status, 'available', starId);
        assert.deepEqual([...loaded.record.paragraphs], recordOf(starId).publicContent.paragraphs);
        assert.deepEqual({ ...loaded.record.provenance }, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI }, `${starId}: disclosure surfaced`);
    }
    assert.deepEqual(STAR_IDS.filter((id) => RELEASED_STAR_IDS.includes(id)), RELEASED_STAR_IDS, 'non-vacuous: every released id is a catalog star');
    assert.deepEqual(STAR_IDS.filter((id) => !RELEASED_STAR_IDS.includes(id)), ['thai_duong', 'thai_am', 'thien_luong']);
});

// ---- 2. per-star independent release
test('2. one released star (tu_vi) is available with fixture paragraphs; the other 13 stay withheld', async () => {
    const client = clientFor(await appOrigin(releasedArtifact(['tu_vi'])));
    const result = await client.load('tu_vi');
    assert.equal(result.status, 'available');
    assert.deepEqual([...result.record.paragraphs], recordOf('tu_vi').publicContent.paragraphs);
    assert.equal(result.record.contentVersion, 'star-library-v2');
    assert.equal(result.record.publiclyReleased, true);
    for (const starId of STAR_IDS.filter((id) => id !== 'tu_vi')) assert.deepEqual(await client.load(starId), { status: 'withheld' }, starId);
    const other = clientFor(await appOrigin(releasedArtifact(['thien_phu'])));
    assert.deepEqual(await other.load('tu_vi'), { status: 'withheld' });
    assert.equal((await other.load('thien_phu')).status, 'available');
});

// ---- 3. identity
test('3. wrong identity is an error; unknown id is unsupported with no fetch; server 404 is not_found', async () => {
    const origin = await appOrigin(releasedArtifact(['tu_vi']));
    const good = await (await fetch(`${origin}/api/stars/tu_vi`)).json();
    for (const [label, mutate] of [
        ['wrong starId', (p) => ({ ...p, starId: 'thien_co' })],
        ['wrong displayName', (p) => ({ ...p, displayName: 'Thiên Cơ' })],
        ['missing displayName', (p) => ({ ...p, displayName: undefined })],
        ['wrong schema', (p) => ({ ...p, schema: 'b3.public-star-knowledge/2' })]
    ]) assert.deepEqual(normalizeStarKnowledge(mutate(good), 'tu_vi'), { status: 'invalid_response' }, label);
    const withheld = await (await fetch(`${origin}/api/stars/thien_co`)).json();
    assert.deepEqual(normalizeStarKnowledge({ ...withheld, starId: 'tu_vi' }, 'tu_vi'), { status: 'invalid_response' });
    assert.deepEqual(normalizeStarKnowledge(withheld, 'thien_co'), { status: 'withheld' });

    let calls = 0;
    const spy = async (...args) => { calls += 1; return fetch(...args); };
    const client = clientFor(origin, spy);
    for (const id of ['loc_ton', '__proto__', 'constructor', 'TU_VI', '', null, undefined, 42]) assert.deepEqual(await client.load(id), { status: 'unsupported' }, String(id));
    assert.equal(calls, 0, 'unknown ids never reach the network');
    assert.deepEqual(normalizeStarKnowledge(good, 'loc_ton'), { status: 'unsupported' });

    assert.deepEqual(await createStarKnowledgeClient({ fetcher: fetch, endpointForStar: () => `${origin}/api/stars/not_a_star` }).load('tu_vi'), { status: 'not_found' });
    // A real served envelope for tu_vi, requested as thien_co: identity mismatch is an error.
    assert.deepEqual(await createStarKnowledgeClient({ fetcher: fetch, endpointForStar: () => `${origin}/api/stars/tu_vi` }).load('thien_co'), { status: 'invalid_response' });
});

// ---- 4. missing authorization
test('4. no AI decision, a rejection, a stale digest, a missing report or a failed dimension, built through the real evaluator, come out withheld', async () => {
    const cases = [
        ['no decision', derive([]), REASONS.AI_NO_DECISION],
        ['rejected', defective('tu_vi', { report: (r) => { r.decision = 'rejected'; } }), REASONS.AI_REJECTED],
        ['stale digest', defective('tu_vi', { digest: '0'.repeat(64) }), REASONS.AI_DIGEST_MISMATCH],
        ['report missing', defective('tu_vi', { drop: true }), REASONS.AI_REPORT_MISSING],
        ['dimension failed', defective('tu_vi', { report: (r) => { r.dimensions.polarity_preservation = { verdict: 'FAIL', findings: [{ severity: 'HIGH', text: 'x' }] }; } }), REASONS.AI_DIMENSION_FAILED],
        ['HIGH finding under PASS', defective('tu_vi', { report: (r) => { r.dimensions.source_fidelity.findings.push({ severity: 'HIGH', text: 'x' }); } }), REASONS.AI_REPORT_INCONSISTENT]
    ];
    for (const [label, { artifact, evaluation }, reason] of cases) {
        assert.deepEqual(evaluation.eligibleStarIds, [], label);
        assert.deepEqual(evaluation.records.find((r) => r.starId === 'tu_vi').reasons, [reason], label);
        assert.deepEqual(artifact.stars.find((s) => s.starId === 'tu_vi'), { starId: 'tu_vi', publication: 'withheld' }, label);
        assert(!JSON.stringify(artifact).includes(recordOf('tu_vi').publicContent.paragraphs[0].slice(0, 30)), `${label}: no text in artifact`);
    }
    for (const artifact of cases.map(([, built]) => built.artifact)) {
        const origin = await appOrigin(artifact);
        assert.deepEqual(await clientFor(origin).load('tu_vi'), { status: 'withheld' });
        assertNoLeak((await rawFetch(`${origin}/api/stars/tu_vi`)).raw, 'unauthorized tu_vi');
    }
});

// ---- 5. scope
test('5. a payload whose scope is not general is an error', async () => {
    const origin = await appOrigin(releasedArtifact(['tu_vi']));
    const good = await (await fetch(`${origin}/api/stars/tu_vi`)).json();
    for (const scope of ['personal', 'chart', 'General', '', null, undefined, 1, ['general']]) assert.deepEqual(normalizeStarKnowledge({ ...good, scope }, 'tu_vi'), { status: 'invalid_response' }, String(scope));
    const withheld = await (await fetch(`${origin}/api/stars/thien_co`)).json();
    assert.deepEqual(normalizeStarKnowledge({ ...withheld, scope: 'personal' }, 'thien_co'), { status: 'invalid_response' });
});

// ---- 6. disputed attributes
test('6. content.facts.*.disputed matches the packet; facts never change paragraphs', async () => {
    const ids = ['thien_phu', 'thien_luong', 'that_sat', 'tu_vi'];
    const origin = await appOrigin(releasedArtifact(ids));
    for (const starId of ids) {
        const served = (await (await fetch(`${origin}/api/stars/${starId}`)).json()).content.facts;
        const expected = recordOf(starId).publicContent.facts;
        assert.equal(served.element.disputed, expected.element.disputed, `${starId} element`);
        assert.equal(served.dipper.disputed, expected.dipper.disputed, `${starId} dipper`);
        assert.equal(served.transformation.disputed, expected.transformation.disputed, `${starId} transformation`);
        assert.equal(served.governs.disputed, expected.governs.disputed, `${starId} governs`);
        assert.deepEqual(served.themes.map((t) => [t.key, t.disputed]), expected.themes.map((t) => [t.key, t.disputed]), `${starId} themes`);
        assert.deepEqual(served, expected, `${starId} facts equal the packet`);
    }
    assert.equal((await (await fetch(`${origin}/api/stars/thien_luong`)).json()).content.facts.governs.disputed, true);
    const body = await (await fetch(`${origin}/api/stars/thien_phu`)).json();
    const baseline = normalizeStarKnowledge(body, 'thien_phu');
    assert.equal(baseline.status, 'available');
    // Since #172 the adapter validates content.facts and exposes structural rows (element, dipper, transformation,
    // governs) with their dispute flags; invalid facts reject the whole payload, absent facts are allowed.
    const rows = (record) => Object.fromEntries((record.facts ?? []).map((row) => [row.key, row.disputed]));
    const servedFacts = body.content.facts;
    assert.deepEqual(rows(baseline.record), { element: servedFacts.element.disputed, dipper: servedFacts.dipper.disputed,
        transformation: servedFacts.transformation.disputed, governs: servedFacts.governs.disputed }, 'adapter shows the served dispute flags');
    const flip = (facts) => JSON.parse(JSON.stringify(facts, (k, v) => (k === 'disputed' ? !v : v)));
    const flipped = normalizeStarKnowledge({ ...body, content: { ...body.content, facts: flip(servedFacts) } }, 'thien_phu');
    assert.equal(flipped.status, 'available');
    assert.deepEqual([...flipped.record.paragraphs], [...baseline.record.paragraphs], 'facts never change paragraphs');
    assert.equal(rows(flipped.record).governs, !servedFacts.governs.disputed, 'dispute flags pass through unchanged');
    const { facts: _omit, ...withoutFacts } = body.content;
    const absent = normalizeStarKnowledge({ ...body, content: withoutFacts }, 'thien_phu');
    assert.equal(absent.status, 'available');
    assert.deepEqual([...absent.record.paragraphs], [...baseline.record.paragraphs]);
    assert(!('facts' in absent.record), 'no facts when none are served');
    for (const facts of [null, 'garbage', { element: { valuesVi: ['Gỗ'], disputed: false } }, { governs: { palaceIds: ['unknown'], otherVi: null, disputed: false } }]) {
        assert.equal(normalizeStarKnowledge({ ...body, content: { ...body.content, facts } }, 'thien_phu').status, 'invalid_response', JSON.stringify(facts));
    }
});

// ---- 7. malformed payloads
test('7. non-JSON, oversized, "<" paragraphs and too many paragraphs are errors', async () => {
    const origin = await appOrigin(releasedArtifact(['tu_vi']));
    const good = await (await fetch(`${origin}/api/stars/tu_vi`)).json();
    const routes = new Map();
    const bad = http.createServer((req, res) => {
        const route = routes.get(req.url);
        if (!route) { res.statusCode = 404; return res.end('{}'); }
        res.statusCode = 200;
        return route(res);
    });
    await new Promise((r) => bad.listen(0, '127.0.0.1', r));
    open.push(bad);
    const json = (value) => (res) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(value)); };
    const withParagraphs = (paragraphs) => ({ ...good, content: { ...good.content, paragraphs } });
    routes.set('/nonjson', (res) => res.end('<html>not json</html>'));
    routes.set('/truncated', (res) => res.end(JSON.stringify(good).slice(0, 80)));
    routes.set('/empty', (res) => res.end(''));
    routes.set('/oversized-declared', json(withParagraphs(['x'.repeat(70000)])));
    routes.set('/oversized-chunked', (res) => { res.setHeader('content-type', 'application/json'); res.write('{"pad":"'); for (let i = 0; i < 80; i += 1) res.write('y'.repeat(1024)); res.end('"}'); });
    routes.set('/angle', json(withParagraphs([...good.content.paragraphs.slice(0, 1), 'script <b>x</b>'])));
    routes.set('/angle-close', json(withParagraphs(['a > b'])));
    routes.set('/too-many', json(withParagraphs(Array.from({ length: 25 }, (_, i) => `Đoạn ${i + 1}`))));
    routes.set('/empty-list', json(withParagraphs([])));
    routes.set('/too-long-paragraph', json(withParagraphs(['z'.repeat(4001)])));
    routes.set('/total-too-long', json(withParagraphs(Array.from({ length: 7 }, () => 'q'.repeat(3999)))));
    routes.set('/control-char', json(withParagraphs(['bad\u0000text'])));
    routes.set('/non-string', json(withParagraphs([1, 2])));
    routes.set('/array-body', json([good]));
    routes.set('/released-bad-audience', json({ ...good, publication: { state: 'released', audience: 'internal' } }));
    routes.set('/released-no-content', json({ ...good, content: undefined }));
    const client = (route) => createStarKnowledgeClient({ fetcher: fetch, endpointForStar: () => `http://127.0.0.1:${bad.address().port}${route}` });
    for (const route of [...routes.keys()]) assert.deepEqual(await client(route).load('tu_vi'), { status: 'invalid_response' }, route);
    routes.set('/ok', json(good));
    assert.equal((await client('/ok').load('tu_vi')).status, 'available', 'control: valid payload through the same transport');
    assert.deepEqual(normalizeStarKnowledge(withParagraphs(['<']), 'tu_vi'), { status: 'invalid_response' });
    assert.deepEqual(normalizeStarKnowledge(withParagraphs(Array(25).fill('a')), 'tu_vi'), { status: 'invalid_response' });
    assert.deepEqual(normalizeStarKnowledge('{"a":1}', 'tu_vi'), { status: 'invalid_response' });
    assert.deepEqual(normalizeStarKnowledge(null, 'tu_vi'), { status: 'invalid_response' });
});

// ---- 8. unavailable record
test('8. a missing star or a corrupt artifact fails closed: withheld or 404, never content', async () => {
    const full = releasedArtifact(['tu_vi', 'thien_phu']);
    const tamper = (fn) => { const copy = JSON.parse(JSON.stringify(full)); fn(copy); return copy; };
    const itemOf = (a) => a.stars.find((s) => s.starId === 'tu_vi');
    const cases = {
        'star missing from artifact': tamper((a) => { a.stars = a.stars.filter((s) => s.starId !== 'tu_vi'); }),
        'duplicated star': tamper((a) => { a.stars.push({ starId: 'tu_vi', publication: 'withheld' }); }),
        'digest mismatch': tamper((a) => { itemOf(a).contentDigest = 'a'.repeat(64); }),
        'text edited after approval': tamper((a) => { itemOf(a).publicContent.paragraphs[0] += ' sửa'; }),
        'angle bracket injected': tamper((a) => { itemOf(a).publicContent.paragraphs[0] = '<img>'; }),
        'extra key on item': tamper((a) => { itemOf(a).reviewerId = 'x'; }),
        'released without content': tamper((a) => { delete itemOf(a).publicContent; }),
        'unknown schema': tamper((a) => { a.schema = 'b3.star-release/9'; }),
        'wrong contentVersion': tamper((a) => { a.contentVersion = 'star-library-v1'; }),
        'stars not an array': tamper((a) => { a.stars = { tu_vi: full.stars[0] }; }),
        'null artifact': null,
        'string artifact': 'corrupt',
        'array artifact': [],
        'empty object': {}
    };
    for (const [label, artifact] of Object.entries(cases)) {
        const origin = await appOrigin(artifact);
        const tuVi = await rawFetch(`${origin}/api/stars/tu_vi`);
        assert([200, 404].includes(tuVi.status), `${label}: status ${tuVi.status}`);
        const body = JSON.parse(tuVi.raw);
        assert(!body.content, `${label}: tu_vi has no content`);
        assert.equal(body.publication?.state ?? 'withheld', 'withheld', label);
        assert.deepEqual(await clientFor(origin).load('tu_vi'), tuVi.status === 404 ? { status: 'not_found' } : { status: 'withheld' }, label);
        assertNoLeak(tuVi.raw, `${label} tu_vi`, ['thien_phu']);
        const index = JSON.parse((await rawFetch(`${origin}/api/stars`)).raw);
        assert.equal(index.stars.length, 14, label);
        assert(!index.stars.some((s) => s.starId === 'tu_vi' && s.content), label);
    }
});

// ---- 9. no draft-text leak
test('9. withheld responses and 404s carry no draft sentence, locator, reviewer or ledger key', async () => {
    const scenarios = [
        { label: 'committed', origin: await appOrigin(), released: RELEASED_STAR_IDS },
        { label: 'one released', origin: await appOrigin(releasedArtifact(['tu_vi'])), released: ['tu_vi'] },
        { label: 'AI decision without its report', origin: await appOrigin(defective('cu_mon', { drop: true }).artifact), released: [] },
        { label: 'null artifact', origin: await appOrigin(null), released: [] }
    ];
    const notFound = ['loc_ton', 'TU_VI', 'tu%5Fvi', 'tu_vi/extra', 'a'.repeat(40), '__proto__', 'tu_vi.json'];
    for (const { label, origin, released } of scenarios) {
        for (const starId of STAR_IDS.filter((id) => !released.includes(id))) {
            const { status, raw } = await rawFetch(`${origin}/api/stars/${starId}`);
            assert.equal(status, 200, `${label} ${starId}`);
            assert.equal(JSON.parse(raw).publication.state, 'withheld', `${label} ${starId}`);
            assertNoLeak(raw, `${label} ${starId}`, released);
        }
        for (const id of notFound) {
            const { status, raw } = await rawFetch(`${origin}/api/stars/${id}`);
            assert.equal(status, 404, `${label} ${id}`);
            assertNoLeak(raw, `${label} 404 ${id}`, released);
        }
        const index = (await rawFetch(`${origin}/api/stars`)).raw;
        assertNoLeak(index, `${label} index`, released);
        if (label === 'committed') {
            // The committed index: no superseded tu_vi text, no rejected digest, no private release metadata.
            assert.deepEqual(unreleasedTextIn(index, committed), [], 'committed index');
            assert(!PRIVATE_RELEASE_METADATA.test(index), 'committed index: private release metadata');
        }
        assert.equal(await (await fetch(`${origin}/api/stars/cu_mon`, { method: 'HEAD' })).text(), '');
    }
    // The scanner is not vacuous.
    assert.throws(() => assertNoLeak(`{"x":"${draftSentences()[0]}"}`, 'canary'));
    assert.throws(() => assertNoLeak('{"reviewerId":"a"}', 'canary'));
});
