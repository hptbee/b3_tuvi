// POST /api/contextual-interpretations over real HTTP (createApp): contract, status codes, headers, leak scan on every
// response and log line, and request-channel isolation. The "released" app uses an ISOLATED, IN-MEMORY artifact with
// fixture AI approvals of every candidate under release policy V2 (createApp's contextualRelease seam); it is never
// written to disk and none of it is a real review. The default app serves the current committed artifact.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { PUBLIC_CONTENT_KEYS } from '../src/knowledge/contextualRelease/contextualContent.js';
import { CONTEXTUAL_CANDIDATE_IDS } from '../src/knowledge/contextualRelease/contextualReleasePolicy.js';
import { createContextualReleaseRuntime } from '../src/knowledge/contextualRelease/contextualReleaseRuntime.js';
import { CONTEXTUAL_LIBRARY, deriveContextualRelease, readContextualInputs } from '../scripts/buildContextualRelease.mjs';
import { FIXTURE_PROFILE, aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';

const SENTINEL = 'PRIVATE_BIRTH_SENTINEL_7731';
const committed = readContextualInputs();
const committedRuntime = createContextualReleaseRuntime(deriveContextualRelease(committed).artifact);
const fixtureTexts = { ...committed, ...aiFixtureTexts(CONTEXTUAL_LIBRARY, committed.packet, { approve: CONTEXTUAL_CANDIDATE_IDS }) };
const releasedRuntime = createContextualReleaseRuntime(deriveContextualRelease(fixtureTexts, { now: Date.parse('2026-10-01T00:00:00Z') }).artifact);

const logs = [];
const realLog = console.log;
const realError = console.error;
console.log = (...items) => { logs.push(items.join(' ')); };
console.error = (...items) => { logs.push(items.join(' ')); };
const listen = (app) => new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = (server) => new Promise((resolve) => server.close(resolve));
const limit = { publicRateLimit: { limit: 100000, windowMs: 60000 } };
const server = await listen(createApp(limit));
const releasedServer = await listen(createApp({ ...limit, contextualRelease: releasedRuntime }));
const base = `http://127.0.0.1:${server.address().port}`;
const releasedBase = `http://127.0.0.1:${releasedServer.address().port}`;
test.after(async () => { await close(server); await close(releasedServer); console.log = realLog; console.error = realError; });

const ROUTE = '/api/contextual-interpretations';
async function call(route, { method = 'POST', origin = base, headers = {}, body } = {}) {
    const raw = typeof body === 'string' ? body : body === undefined ? undefined : JSON.stringify(body);
    const response = await fetch(origin + route, { method, headers: raw !== undefined ? { 'content-type': 'application/json', ...headers } : headers, body: raw });
    const text = await response.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* asserted by callers */ }
    return { status: response.status, headers: response.headers, text, json };
}
const BIRTHS = [
    { name: SENTINEL, day: 14, month: 2, year: 1975, hour: 9, gender: 1 },
    { name: SENTINEL, day: 3, month: 11, year: 1988, hour: 22, gender: -1 },
    { name: SENTINEL, day: 21, month: 7, year: 1962, hour: 0, gender: 1 },
    { name: SENTINEL, day: 8, month: 5, year: 1994, hour: 15, gender: -1 }
];
function chartOf({ name, day, month, year, hour, gender }) {
    const ld = convertB3({ day, month, year }).lunar;
    const tv = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
    return normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name, day, month, year, hour, gender } });
}
// Internal tokens that must never appear in a response body or a log line.
const LEAKS = [/CSI-v\d/, /CLM-/, /DE-P\d/, /MX-\w/, /trace/i, /locator/i, /ziwei-quanshu|iztro-juan2|quanshu-iztro|derived-juan2|juan2\/|docs\/knowledge/, /attribution|conflictNote|boardVerdict|classification|publicationRestriction|precedence/,
    /rights|CLEARED|UNRESOLVED|WITHHELD|eligib/i, /fixture-ai-reviewer|fixture-model|claude-opus|claude-fable|profileId|rubric/i, new RegExp(SENTINEL), /contentDigest|entrySha256|editorialSha256|[a-f0-9]{64}/, /semantic|shadow|provisional|diagnostic/i];
const scan = (label, text) => { for (const re of LEAKS) assert.equal(re.test(text), false, `${label}: forbidden marker`); };

test('default app: canonical current interpretations for valid input; no-store JSON', async () => {
    for (const birth of BIRTHS) {
        const r = await call(ROUTE, { body: birth });
        assert.equal(r.status, 200);
        assert.deepEqual(r.json, committedRuntime.interpret(chartOf(birth)));
        assert.match(r.headers.get('content-type'), /application\/json/);
        assert.match(r.headers.get('cache-control') ?? '', /no-store/);
        scan('default', r.text);
    }
});

test('input: the chart-input validator decides; invalid input is a 400 that echoes nothing; other methods and paths are 404', async () => {
    for (const body of [{}, { ...BIRTHS[0], day: 32 }, { ...BIRTHS[0], gender: 2 }, { ...BIRTHS[0], hour: 24 }, [], 'null', '{"day":']) {
        for (const origin of [base, releasedBase]) {
            const r = await call(ROUTE, { origin, body });
            assert.equal(r.status, 400);
            scan('invalid', r.text);
        }
    }
    for (const [method, route] of [['GET', ROUTE], ['PUT', ROUTE], ['DELETE', ROUTE], ['POST', `${ROUTE}/menh`], ['POST', `${ROUTE}/../charts`], ['GET', `${ROUTE}?trace=1`]]) {
        const r = await call(route, { method, origin: releasedBase, body: method === 'GET' || method === 'DELETE' ? undefined : BIRTHS[0] });
        assert.equal(r.status, 404, `${method} ${route}`);
        scan('404', r.text);
    }
});

test('released (fixture) app: the server casts the chart and returns exactly the runtime interpretations, public keys only', async () => {
    let served = 0;
    for (const birth of BIRTHS) {
        const r = await call(ROUTE, { origin: releasedBase, body: birth });
        assert.equal(r.status, 200);
        assert.deepEqual(r.json, JSON.parse(JSON.stringify(releasedRuntime.interpret(chartOf(birth)))));
        assert.equal(r.json.availability, 'released');
        for (const x of r.json.interpretations) {
            assert.deepEqual(Object.keys(x), [...PUBLIC_CONTENT_KEYS, 'provenance']);
            served += 1;
        }
        scan('released', r.text);
    }
    assert.ok(served > 0, 'the fixture births exercise served interpretations');
});

test('request channels: query, headers, extra body keys and a client-supplied chart never change the result', async () => {
    const birth = BIRTHS[1];
    const baseline = (await call(ROUTE, { origin: releasedBase, body: birth })).text;
    const flags = ['trace', 'debug', 'internal', 'preview', 'asIfEnabled', 'enabled', 'includeWithheld', 'candidateId', 'profile', 'editorial', 'rights'];
    const query = `?${flags.map((f) => `${f}=1`).join('&')}`;
    const headers = Object.fromEntries(flags.map((f) => [`x-${f.toLowerCase()}`, '1']));
    const bodyFlags = Object.fromEntries(flags.map((f) => [f, true]));
    const forged = JSON.parse(JSON.stringify(chartOf(BIRTHS[0])));
    for (const [label, route, body, h] of [
        ['query', ROUTE + query, birth, {}], ['headers', ROUTE, birth, headers], ['body flags', ROUTE, { ...birth, ...bodyFlags }, {}],
        ['client chart', ROUTE, { ...birth, normalizedChart: forged, chart: forged, tuviInfo: forged.tuviInfo }, {}]
    ]) {
        const r = await call(route, { origin: releasedBase, body, headers: h });
        if (r.status === 200) assert.equal(r.text, baseline, label);
        else assert.equal(r.status, 400, label);
        scan(label, r.text);
    }
});

test('logs: no birth data, chart content or internal token reaches a log line', () => {
    assert.ok(logs.length > 0, 'requests were logged');
    for (const line of logs) {
        assert.ok(!line.includes(SENTINEL), 'birth sentinel absent');
        for (const re of [/CSI-v\d/, /CLM-/, /1975|1988|1962|1994/, /canIndex|lunar/]) assert.equal(re.test(line), false, 'private log marker absent');
    }
    assert.equal(FIXTURE_PROFILE.profileId, 'fixture-ai-reviewer');
});
