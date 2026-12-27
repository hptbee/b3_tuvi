// E-05 log privacy: real HTTP through createApp; console.* output captured (objects deep-inspected).
// Already covered precisely elsewhere (not repeated here): numerology thrown-error log and 429 template
// (apiPrivacy.integration), meanings path/query/Authorization (apiPrivacy), shared apiErrorHandler throw and
// already-sent response (apiPrivacy), logSafeError field/scope allowlist (safeErrorLog.test),
// claim ids in analyze/ask bodies and logs (publicApiSecurity.integration).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import util from 'node:util';
import os from 'node:os';
import path from 'node:path';

const dir = mkdtempSync(path.join(os.tmpdir(), 'log-privacy-'));
process.env.SQLITE_PATH = path.join(dir, 'tuvi.sqlite');
process.env.NUMEROLOGY_RATE_LIMIT = '10000';
const { createApp } = await import('../src/app.js');

const NAME = 'SENTINELNAME_Quynh_Anh';
const BIRTH = { name: NAME, day: 17, month: 11, year: 1987, hour: 21, gender: -1 };
const QS = 'qsecret=ZZQUERY_TOKEN&birthDate=1987-11-17';
const LEAK_IN_LOGS = /SENTINELNAME|Quynh|ZZQUERY|qsecret|birthDate|1987|17-11|"day"|"hour"|gender|Bearer|ZZBODY/i;
const STACKISH = /\n\s+at |\bat [\w.<>]+ \(|file:\/\/|[A-Za-z]:\\|node_modules|<!DOCTYPE/;

const listen = app => new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = async server => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); };

// Strings via util.format semantics; objects/errors deep-inspected so nested body/query/name values are scanned.
const render = args => args.map(a => typeof a === 'string' ? util.format(a)
    : util.inspect(a, { depth: 6, breakLength: Infinity, showHidden: false })).join(' ');

async function capture(fn) {
    const out = [];
    const saved = {};
    for (const m of ['log', 'error', 'warn', 'info', 'debug']) {
        saved[m] = console[m];
        console[m] = (...a) => out.push(`console.${m}: ${render(a)}`);
    }
    // console.* only: the node:test reporter writes to process.stdout in-process under `node file.mjs`.
    // Capturing console alone is sufficient because the static test below proves backend/src has no direct stream writes.
    try { await fn(); await new Promise(r => setImmediate(r)); }
    finally {
        for (const m of Object.keys(saved)) console[m] = saved[m];
    }
    return out;
}

await test('capture helper detects planted nested object, Error and format-string leaks', async () => {
    const logs = await capture(async () => {
        console.error('x', { nested: { name: NAME } });
        console.error(new Error(`boom ${NAME}`));
        console.log('%s', 'a', { deep: { a: { b: { c: { query: 'ZZQUERY_TOKEN' } } } } });
    });
    const joined = logs.join('\n');
    assert.match(logs.find(l => l.startsWith('console.error: x')) ?? '', /SENTINELNAME/, 'nested object value');
    assert.match(logs.find(l => /boom/.test(l)) ?? '', /SENTINELNAME/, 'Error message');
    assert.match(joined, /ZZQUERY_TOKEN/, 'deeply nested value');
    assert.doesNotMatch(joined, /\[object Object\]/);
});

await test('backend runtime source has no direct process.stdout/stderr writes (justifies console-only capture)', () => {
    const direct = /process\s*\.\s*(stdout|stderr)|\bfs\.writeSync\(\s*[12]\b|\b(?:stdout|stderr)\s*\}\s*=\s*process\b|from\s+['"](?:node:)?process['"]|require\(\s*['"](?:node:)?process['"]\s*\)|\bwriteSync\(\s*[12]\b/;
    // Self-test of the guard on the bypass shapes it must catch.
    for (const s of ['process.stdout.write(x)', 'const { stdout } = process;', "import { stderr } from 'node:process'", 'fs.writeSync(2, x)', 'const { a, stderr } = process']) assert.match(s, direct, s);
    const root = fileURLToPath(new URL('../src/', import.meta.url));
    const offenders = [];
    for (const f of readdirSync(root, { recursive: true })) {
        const file = path.join(root, f);
        if (!/\.(m?js)$/.test(f) || f.split(path.sep)[0] === 'scripts' || !statSync(file).isFile()) continue;
        if (direct.test(readFileSync(file, 'utf8'))) offenders.push(f);
    }
    assert.deepEqual(offenders, []);
    const server = readFileSync(fileURLToPath(new URL('../server.js', import.meta.url)), 'utf8');
    assert.doesNotMatch(server, direct);
});

const server = await listen(createApp({ publicRateLimit: { limit: 1000 } }));
const base = `http://127.0.0.1:${server.address().port}`;
const J = { 'Content-Type': 'application/json' };
const post = (route, body, headers = {}) => fetch(base + route, {
    method: 'POST', headers: { ...J, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body)
});
const comboBody = { boxes: [{ stars: [{ name: NAME }] }], menhIndex: 17, menhChi: NAME };

try {
    await test('public routes: sentinels, query and body never reach logs; errors carry no internals', async t => {
        const cases = [
            ['charts/generate ok', () => post(`/api/charts/generate?${QS}`, BIRTH), 200],
            ['charts/generate invalid', () => post(`/api/charts/generate?${QS}`, { ...BIRTH, day: 31, month: 2, name: NAME + 'x'.repeat(200) }), 400],
            ['combinations/match', () => post(`/api/combinations/match?${QS}`, comboBody)],
            ['combinations/match garbage', () => post('/api/combinations/match', { boxes: NAME, menhIndex: {}, menhChi: [NAME] })],
            ['combinations GET', () => fetch(`${base}/api/combinations?type=${NAME}&${QS}`)],
            ['interpretations/analyze', () => post(`/api/interpretations/analyze?${QS}`, BIRTH), 200],
            ['interpretations/analyze invalid', () => post('/api/interpretations/analyze', { ...BIRTH, day: 99 })],
            ['interpretations/ask', () => post(`/api/interpretations/ask?${QS}`, { ...BIRTH, questionId: 'why_menh', topic: 'menh' }), 200],
            ['interpretations/ask bad id', () => post('/api/interpretations/ask', { ...BIRTH, questionId: NAME, topic: NAME })],
            ['interpretations/ask client analysis', () => post('/api/interpretations/ask', { ...BIRTH, analysis: { x: NAME } }), 400],
            ['numerology/calculate', () => post(`/api/numerology/calculate?${QS}`, { fullName: NAME, birthDate: '1987-11-17', day: 17, month: 11, year: 1987 })],
            ['numerology/calculate bad', () => post('/api/numerology/calculate', { fullName: NAME, birthDate: 'ZZBODY-1987-11-17' })],
            ['numerology 404', () => fetch(`${base}/api/numerology/${NAME}?${QS}`)],
            ['v3/structural-synthesis ok', () => post(`/api/v3/structural-synthesis?${QS}`, { birth: { day: 17, month: 11, year: 1987, hour: 21, gender: -1 }, view: { year: 2026 } }), 200],
            ['v3/structural-synthesis spoof PII', () => post(`/api/v3/structural-synthesis?${QS}`, { birth: { ...BIRTH, notes: NAME } }), 400],
            ['v3/structural-synthesis > 8 KiB', () => post(`/api/v3/structural-synthesis?${QS}`, { birth: { day: 17, month: 11, year: 1987, hour: 21, gender: -1 }, pad: 'ZZBODY'.repeat(1500) }), 413],
            ['meanings 403', () => fetch(`${base}/api/meanings/star/${NAME}?${QS}`, { headers: { Authorization: 'Bearer ZZBODY' } }), 403],
            ['api 404 GET', () => fetch(`${base}/api/${NAME}/1987?${QS}`), 404],
            ['api 404 POST body', () => post(`/api/nope?${QS}`, BIRTH), 404],
            ['malformed JSON', () => post('/api/charts/generate', `{"name":"${NAME}","day":17,ZZBODY`), 400],
            ['malformed JSON numerology', () => post('/api/numerology/calculate', `{"fullName":"${NAME}",ZZBODY`), 400],
            ['malformed path encoding', () => fetch(`${base}/api/meanings/star/%E0%A4%A?${QS}`)],
            ['oversized body', () => post('/api/charts/generate', JSON.stringify({ name: NAME, pad: 'ZZBODY'.repeat(60000) })), 413],
            ['unsupported charset', () => post('/api/charts/generate', JSON.stringify(BIRTH), { 'Content-Type': 'application/json; charset=utf-7' })],
            ['health', () => fetch(`${base}/api/health?${QS}`), 200]
        ];
        for (const [label, run, want] of cases) await t.test(label, async () => {
            let res, text;
            const logs = await capture(async () => { res = await run(); text = await res.text(); });
            if (want) assert.equal(res.status, want, `${label}: status ${res.status}`);
            assert.doesNotMatch(logs.join('\n'), LEAK_IN_LOGS, `${label}: log leak:\n${logs.join('\n')}`);
            assert.doesNotMatch(text, STACKISH, `${label}: stack/path in body`);
            if (res.status >= 400) {
                assert.match(res.headers.get('content-type') || '', /json/);
                JSON.parse(text);
                assert.doesNotMatch(text, /SENTINELNAME|ZZQUERY|ZZBODY|claimId|sourceLocator|\/src\/|\.sqlite|SyntaxError|Unexpected token/, `${label}: internals/echo in error`);
            }
        });
    });

    await test('request log line is a constant template: method + route only', async () => {
        const logs = await capture(async () => {
            await (await post(`/api/charts/generate?${QS}`, BIRTH)).text();
            await (await fetch(`${base}/api/${NAME}?${QS}`)).text();
        });
        assert.deepEqual(logs, ['console.log: POST /api/charts/generate', 'console.log: GET /api/*']);
    });

    await test('non-API path: logs stay clean (log line is "GET *")', async () => {
        let res;
        const logs = await capture(async () => { res = await fetch(`${base}/${NAME}?${QS}`); await res.text(); });
        assert.equal(res.status, 404);
        assert.deepEqual(logs, ['console.log: GET *']);
    });

    await test('non-API path 404 is JSON and does not echo the requested path', async () => {
        const res = await fetch(`${base}/${NAME}`);
        const text = await res.text();
        assert.match(res.headers.get('content-type') || '', /json/);
        assert.doesNotMatch(text, /SENTINELNAME|<!DOCTYPE/);
        assert.equal(res.headers.get('cache-control'), 'no-store');
    });

    await test('x-request-id: bounded echo, never logged', async () => {
        const okId = 'req-' + 'a'.repeat(76);
        const tooLong = 'ZZRID' + 'b'.repeat(200);
        let a, b, c, d;
        const logs = await capture(async () => {
            a = await fetch(base + '/api/combinations', { headers: { 'x-request-id': okId } }); await a.text();
            b = await fetch(base + '/api/combinations', { headers: { 'x-request-id': tooLong } }); await b.text();
            c = await post('/api/charts/generate', BIRTH, { 'x-request-id': 'ZZRID_short' }); await c.text();
            // The id middleware runs after body parsing, so parser failures never echo any id (valid or not).
            d = await post('/api/charts/generate', '{', { 'x-request-id': 'valid-id-1' }); await d.text();
        });
        assert.equal(okId.length, 80);
        assert.equal(a.headers.get('x-request-id'), okId);
        assert.equal(b.headers.get('x-request-id'), null, 'oversized id is dropped, not truncated or echoed');
        assert.equal(c.headers.get('x-request-id'), 'ZZRID_short');
        assert.equal(d.headers.get('x-request-id'), null);
        assert.doesNotMatch(logs.join('\n'), /ZZRID|req-a/);
    });

    await test('public (non-numerology) 429 logs only the route template', async () => {
        const limited = await listen(createApp({ publicRateLimit: { limit: 1, windowMs: 60000, now: () => 1000 } }));
        const url = `http://127.0.0.1:${limited.address().port}`;
        try {
            let res, text;
            const logs = await capture(async () => {
                await (await fetch(url + '/api/health')).text();
                res = await fetch(`${url}/api/charts/generate?${QS}`, { method: 'POST', headers: J, body: JSON.stringify(BIRTH) });
                text = await res.text();
            });
            assert.equal(res.status, 429);
            assert.doesNotMatch(logs.join('\n'), LEAK_IN_LOGS);
            assert.ok(logs.includes('console.log: POST /api/charts/generate'));
            assert.doesNotMatch(text, STACKISH);
            assert.equal(JSON.parse(text).error.code, 'RATE_LIMITED');
        } finally { await close(limited); }
    });
} finally { await close(server); }

await test('startup log: only "SQLite ready at <path>"; path is operator config, not request data', async () => {
    const sqlite = await import('../src/db/sqlite.js');
    const logs = await capture(async () => { sqlite.initDatabase(); });
    // Pins the exact shape so any added startup field (env dump, connection string) fails review.
    assert.ok(logs.length > 0 && logs.every(l => /^console\.log: SQLite ready at /.test(l)), logs.join('\n'));
    assert.doesNotMatch(logs.join('\n'), LEAK_IN_LOGS);
});
