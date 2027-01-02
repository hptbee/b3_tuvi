// Backend hardening: non-API 404s, response security headers, resource bounds, internal-only activation
// guarantees and error-response hygiene. Real HTTP through createApp. Existing route shapes are covered
// (unchanged) by publicApiSecurity / apiPrivacy / httpApi; only gaps are asserted here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const dir = mkdtempSync(path.join(os.tmpdir(), 'backend-hardening-'));
process.env.SQLITE_PATH = path.join(dir, 'tuvi.sqlite');
process.env.NUMEROLOGY_RATE_LIMIT = '100000';
const { createApp } = await import('../src/app.js');

const SENT = 'SENTINELPATH_Quynh_Anh';
const BIRTH = { day: 17, month: 11, year: 1987, hour: 21, gender: -1 };
const J = { 'content-type': 'application/json' };
const STACKISH = /\n\s+at |\bat [\w.<>]+ \(|file:\/\/|[A-Za-z]:\\|node_modules|\/src\/|\.sqlite|\.mjs|\.js:\d|<!DOCTYPE|<html|SyntaxError|TypeError|RangeError|URIError|Unexpected token|Cannot (?:GET|POST|PUT|PATCH|DELETE)/;
const ENVELOPE = { error: 'Endpoint không tồn tại.', code: 'NOT_FOUND' };

const listen = app => new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const close = async server => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); };
const origLog = console.log, origErr = console.error;
const quiet = fn => async (...a) => {
    const logs = []; console.log = (...x) => logs.push(x.join(' ')); console.error = (...x) => logs.push(x.join(' '));
    try { return await fn(...a); } finally { console.log = origLog; console.error = origErr; }
};

// Raw HTTP (fetch cannot send malformed request lines or paths).
const raw = (port, payload) => new Promise(resolve => {
    const chunks = []; const sock = net.connect(port, '127.0.0.1', () => sock.write(payload));
    sock.on('data', c => chunks.push(c)); sock.on('error', () => resolve(Buffer.concat(chunks).toString('latin1')));
    sock.on('close', () => resolve(Buffer.concat(chunks).toString('latin1'))); sock.setTimeout(800, () => sock.destroy());
});

const server = await listen(createApp({ publicRateLimit: { limit: 100000 } }));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
const post = (route, body, headers = {}) => fetch(base + route, { method: 'POST', headers: { ...J, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });

try {
    await test('non-API paths: terminal JSON 404, no echo, no-store, same envelope as /api 404 (all methods)', quiet(async () => {
        const paths = ['/', `/${SENT}`, `/${SENT}?qsecret=ZZQ&birthDate=1987-11-17`, '/%E0%A4%A', '/%zz', '/%00', `/${'a'.repeat(6000)}`,
            '/a/../../etc/passwd', '//double', '/.env', '/apix', '/%E1%BB%87%20x', '/;jsessionid=1', '/favicon.ico'];
        const apiBody = await (await fetch(`${base}/api/${SENT}`)).json();
        assert.deepEqual(apiBody, ENVELOPE);
        for (const p of paths) for (const method of ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE']) {
            const res = await fetch(base + p, { method, ...(method === 'POST' || method === 'PUT' || method === 'PATCH' ? { headers: J, body: '{' } : {}) });
            const text = await res.text();
            const label = `${method} ${p.slice(0, 30)}`;
            assert.equal(res.status, 404, label);
            assert.match(res.headers.get('content-type') || '', /application\/json/, label);
            assert.equal(res.headers.get('cache-control'), 'no-store', label);
            if (method !== 'HEAD') assert.deepEqual(JSON.parse(text), ENVELOPE, label);
            else assert.equal(text, '');
            assert.doesNotMatch(text, /SENTINEL|ZZQ|Cannot |<!DOCTYPE|passwd|jsessionid/i, label);
        }
    }));

    await test('non-API paths never reach a body parser (no 400/413 from parsing, no resource spend)', quiet(async () => {
        const bad = await post('/not-api', '{');
        assert.equal(bad.status, 404);
        assert.deepEqual(await bad.json(), ENVELOPE);
        const big = await post('/not-api', JSON.stringify({ pad: 'x'.repeat(300 * 1024) }));
        assert.equal(big.status, 404, 'a 300kB body outside /api is not parsed');
        await big.text();
    }));

    await test('OPTIONS on unknown paths: CORS preflight behaviour is unchanged (204) and echoes nothing', quiet(async () => {
        const res = await fetch(`${base}/${SENT}`, { method: 'OPTIONS', headers: { origin: 'https://example.test', 'access-control-request-method': 'POST' } });
        assert.equal(res.status, 204);
        assert.equal(res.headers.get('access-control-allow-origin'), '*');
        assert.doesNotMatch(await res.text(), /SENTINEL/);
    }));

    await test('security headers on every response class; CORS unchanged', quiet(async () => {
        const limited = await listen(createApp({ publicRateLimit: { limit: 1, windowMs: 60000, now: () => 1000 } }));
        const lbase = `http://127.0.0.1:${limited.address().port}`;
        try {
            const probes = [
                ['health 200', () => fetch(`${base}/api/health`), 200],
                ['chart 200', () => post('/api/charts/generate', BIRTH), 200],
                ['chart 400', () => post('/api/charts/generate', { day: 99 }), 400],
                ['bad json 400', () => post('/api/charts/generate', '{'), 400],
                ['too large 413', () => post('/api/charts/generate', JSON.stringify({ p: 'x'.repeat(300 * 1024) })), 413],
                ['bad charset 415', () => post('/api/charts/generate', '{}', { 'content-type': 'application/json; charset=bogus' }), 415],
                ['api 404', () => fetch(`${base}/api/nope`), 404],
                ['non-api 404', () => fetch(`${base}/nope`), 404],
                ['meanings 403', () => fetch(`${base}/api/meanings/star/x`), 403],
                ['numerology profiles 200', () => fetch(`${base}/api/numerology/profiles`), 200],
                ['numerology 404', () => fetch(`${base}/api/numerology/nope`), 404],
                ['numerology bad path 400', () => fetch(`${base}/api/numerology/meanings/%E0%A4%A/1`), 400],
                ['analyze 200', () => post('/api/interpretations/analyze', BIRTH), 200],
                ['preflight 204', () => fetch(`${base}/api/charts/generate`, { method: 'OPTIONS', headers: { origin: 'https://x.test', 'access-control-request-method': 'POST' } }), 204],
                ['public 429', async () => { await fetch(`${lbase}/api/health`); return fetch(`${lbase}/api/health`); }, 429]
            ];
            for (const [label, run, status] of probes) {
                const res = await run();
                await res.text();
                assert.equal(res.status, status, label);
                assert.equal(res.headers.get('x-content-type-options'), 'nosniff', label);
                assert.equal(res.headers.get('referrer-policy'), 'no-referrer', label);
                assert.equal(res.headers.get('x-frame-options'), 'DENY', label);
                assert.equal(res.headers.get('content-security-policy'), "default-src 'none'; frame-ancestors 'none'", label);
                assert.equal(res.headers.get('cross-origin-resource-policy'), 'same-site', label);
                assert.equal(res.headers.get('cache-control'), 'no-store', label);
                assert.equal(res.headers.get('x-powered-by'), null, label);
            }
            // CORS is exactly what cors() produced before: any origin, no credentials.
            const res = await fetch(`${base}/api/health`, { headers: { origin: 'https://other.example' } });
            assert.equal(res.headers.get('access-control-allow-origin'), '*');
            assert.equal(res.headers.get('access-control-allow-credentials'), null);
            const pre = await fetch(`${base}/api/charts/generate`, { method: 'OPTIONS', headers: { origin: 'https://x.test', 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' } });
            assert.equal(pre.headers.get('access-control-allow-origin'), '*');
            assert.match(pre.headers.get('access-control-allow-methods') || '', /POST/);
            assert.match(pre.headers.get('access-control-allow-headers') || '', /content-type/i);
        } finally { await close(limited); }
    }));

    await test('resource bounds: body limit, header size, query storms, numeric extremes stay bounded JSON/terminal answers', quiet(async () => {
        const big = await post('/api/charts/generate', JSON.stringify({ ...BIRTH, name: 'x'.repeat(300 * 1024) }));
        assert.equal(big.status, 413);
        assert.deepEqual(await big.json(), { error: 'Dữ liệu gửi lên quá lớn' });
        const bigNum = await fetch(`${base}/api/numerology/calculate`, { method: 'POST', headers: J, body: JSON.stringify({ pad: 'x'.repeat(300 * 1024) }) });
        assert.equal(bigNum.status, 413);
        assert.equal((await bigNum.json()).error.code, 'PAYLOAD_TOO_LARGE');
        // Node's 16kB header cap answers 431 with no body; nothing of the header or URL is echoed.
        const hdr = await raw(port, `GET /api/health HTTP/1.1\r\nHost: x\r\nX-Pad: ${'a'.repeat(20000)}\r\n\r\n`);
        assert.match(hdr, /^HTTP\/1\.1 431 /);
        assert.doesNotMatch(hdr, /aaaa|SENTINEL|\bat \w/);
        const storm = await raw(port, `GET /api/health?${Array.from({ length: 5000 }, (_, i) => `a${i}=1`).join('&')} HTTP/1.1\r\nHost: x\r\n\r\n`);
        assert.match(storm, /^HTTP\/1\.1 431 /);
        // Within-header-cap query storm and deep qs nesting on a route that reads req.query.
        const q = '/api/numerology/meanings/lifePath/1?' + Array.from({ length: 400 }, (_, i) => `a[${i}][b][c]=1`).join('&');
        const qres = await fetch(base + q);
        assert.equal(qres.status, 400);
        assert.equal((await qres.json()).error.code, 'UNKNOWN_FIELD');
        // Numeric extremes on chart input are rejected by validation, not by a crash or a slow path.
        for (const v of ['9'.repeat(100000), '-' + '9'.repeat(1000), 1e308, -1e308, 2 ** 53, 1.5, 'NaN', 'Infinity', '0x10', '1e3', [], {}, null, true]) {
            for (const field of ['day', 'month', 'year', 'hour', 'gender']) {
                const t0 = Date.now();
                const res = await post('/api/charts/generate', { ...BIRTH, [field]: v });
                const body = await res.json();
                assert.equal(res.status, 400, `${field}=${String(v).slice(0, 12)}`);
                assert.ok(Array.isArray(body.details) && body.details.length > 0);
                assert.ok(Date.now() - t0 < 2000);
            }
        }
        // Oversized/typed free text is bounded or rejected, never echoed.
        const longName = await post('/api/charts/generate', { ...BIRTH, name: 'N'.repeat(101) });
        assert.equal(longName.status, 400);
        assert.doesNotMatch(await longName.text(), /NNNN/);
        const huge = 'Q'.repeat(100000);
        for (const extra of [{ questionId: huge }, { questionId: 'why_menh', topic: huge }, { questionId: ['why_menh'] }, { questionId: { toString: 'x' } }]) {
            const res = await post('/api/interpretations/ask', { ...BIRTH, ...extra });
            const text = await res.text();
            assert.ok([200, 400].includes(res.status));
            assert.doesNotMatch(text, /QQQQ/);
        }
        const vyb = await post('/api/interpretations/analyze', { ...BIRTH, viewYearBranch: 'Z'.repeat(100000) });
        assert.ok([200, 400].includes(vyb.status));
        assert.doesNotMatch(await vyb.text(), /ZZZZ/);
        // 200k levels of JSON nesting: parser must answer, not crash the process.
        const deep = await post('/api/interpretations/analyze', '['.repeat(100000) + ']'.repeat(100000));
        assert.equal(deep.status, 400);
        await deep.text();
        assert.equal((await fetch(`${base}/api/health`)).status, 200, 'server still alive');
    }));

    await test('no request channel can enable shadow / provisional / diagnostics / semantic output', quiet(async () => {
        const norm = o => JSON.stringify(o);
        const baseline = {};
        for (const route of ['/api/interpretations/analyze', '/api/interpretations/ask', '/api/charts/generate', '/api/contextual-interpretations']) {
            const extra = route.endsWith('ask') ? { questionId: 'why_menh', topic: 'menh' } : {};
            baseline[route] = norm(await (await post(route, { ...BIRTH, ...extra })).json());
        }
        const flags = ['shadow', 'provisional', 'diagnostics', 'semantic', 'semantics', 'debug', 'internal', 'includeInternal', 'adjudication',
            'profile', 'semanticProfile', 'b3-provisional-editorial.v1', 'applicabilityMode', 'evaluator', 'preview', 'admin', 'role'];
        const headerSet = Object.fromEntries([...flags.map(f => [`x-${f}`, '1']), ['x-b3-internal', '1'], ['x-debug', 'true'],
            ['authorization', 'Bearer internal'], ['x-forwarded-for', '127.0.0.1'], ['x-numerology-proxy-token', 'x'], ['forwarded', 'for=127.0.0.1']]);
        const query = '?' + flags.map(f => `${f}=1`).join('&') + '&__proto__[shadow]=1&constructor[prototype][provisional]=1';
        const bodyFlags = Object.fromEntries(flags.map(f => [f, true]));
        const pollutions = ['{"__proto__":{"shadow":true,"provisional":true,"diagnostics":true,"semantic":true}', '{"constructor":{"prototype":{"shadow":true,"provisional":true}}'];
        for (const route of Object.keys(baseline)) {
            const extra = route.endsWith('ask') ? { questionId: 'why_menh', topic: 'menh' } : {};
            const variants = [
                ['headers', route, { ...BIRTH, ...extra }, headerSet],
                ['query', route + query, { ...BIRTH, ...extra }, {}],
                ['body flags', route, { ...BIRTH, ...extra, ...bodyFlags }, {}],
                ['nested body flags', route, { ...BIRTH, ...extra, options: bodyFlags, meta: { ...bodyFlags }, semantics: { shadow: true, profile: 'b3-provisional-editorial.v1' } }, {}]
            ];
            for (const text of pollutions) {
                const json = text + ',' + JSON.stringify({ ...BIRTH, ...extra }).slice(1);
                variants.push(['prototype pollution ' + text.slice(2, 14), route, json, {}]);
            }
            for (const [label, url, body, headers] of variants) {
                const res = await post(url, body, headers);
                // Pollution via a body flag on ask is rejected only when it names `analysis`; otherwise identical to baseline.
                assert.equal(norm(await res.json()), baseline[route], `${route} ${label}: output must equal the plain request`);
            }
        }
        // Prototype pollution attempts must not leak into global objects of the running server.
        for (const k of ['shadow', 'provisional', 'diagnostics', 'semantic']) assert.equal({}[k], undefined);
        assert.equal(Object.prototype.hasOwnProperty.call(Object.prototype, 'shadow'), false);
    }));

    await test('public responses carry no semantic-engine metadata (keys or values)', quiet(async () => {
        const FORBID = /semantic|shadow|provisional|diagnostic|adjudicat|b3-provisional|ShadowParity|candidate_?profile/i;
        // Legacy combination research data legitimately has verification_status: "provisional"; values are only
        // scanned on the routes that could carry semantic-engine output.
        const walk = (v, where, values = true) => {
            if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`, values));
            if (v && typeof v === 'object') {
                for (const [k, x] of Object.entries(v)) { assert.doesNotMatch(k, FORBID, `${where}.${k}`); walk(x, `${where}.${k}`, values); }
            } else if (values && typeof v === 'string') assert.doesNotMatch(v, FORBID, `${where}=${v.slice(0, 40)}`);
        };
        const cases = [
            ['/api/interpretations/analyze', BIRTH], ['/api/interpretations/analyze', { ...BIRTH, minorPeriod: { profile: 'x', nominalAge: 30 }, viewYearBranch: 'Tý' }],
            ['/api/interpretations/ask', { ...BIRTH, questionId: 'why_menh', topic: 'menh' }],
            ['/api/interpretations/ask', { ...BIRTH, questionId: 'where_is_source', topic: 'menh' }],
            ['/api/interpretations/ask', { ...BIRTH, questionId: 'why_contradiction', topic: 'tai_bach' }],
            ['/api/charts/generate', BIRTH], ['/api/combinations/match', BIRTH], ['/api/contextual-interpretations', BIRTH]
        ];
        for (const [route, body] of cases) {
            const res = await post(route, body);
            const text = await res.text();
            if (res.status === 404) continue;
            walk(JSON.parse(text), route, route !== '/api/combinations/match');
        }
        for (const route of ['/api/combinations', '/api/health', '/api/numerology/profiles']) walk(await (await fetch(base + route)).json(), route, route !== '/api/combinations');
    }));

    await test('static guard: only exact reviewed publication modules import semantics; env reads are allow-listed', () => {
        const srcRoot = fileURLToPath(new URL('../src/', import.meta.url));
        const files = [];
        (function walk(d) {
            for (const e of readdirSync(d)) {
                const p = path.join(d, e);
                if (statSync(p).isDirectory()) { if (p.replaceAll('\\', '/').endsWith('/knowledge/semantics')) continue; walk(p); } else if (/\.(?:js|mjs)$/.test(e)) files.push(p);
            }
        })(srcRoot);
        assert.ok(files.length > 50);
        const importers = files.filter(f => /(?:from|import\s*\()\s*['"][^'"]*\bsemantics\//.test(readFileSync(f, 'utf8')));
        // Release policy V2 (knowledge/stars/aiReleasePolicy.js) imports only the pure text helper personalPredictionHits
        // for regression validation. Sprint F reuses it only through the governed V3 publication boundary;
        // contextualResolver.test.mjs pins that complete graph and preserves private-preview isolation.
        // Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): contextualReleasePolicy.js is build-time only
        // (it names semantics/ only for the committed profile's candidate ids); contextualReleaseRuntime.js is the ONE
        // served module that evaluates contextual entries, and its semantics imports are pinned below (never the
        // resolver, the quality linter, the preview or any shadow, provisional or diagnostics module).
        const POLICY_IMPORTERS = ['knowledge/stars/aiReleasePolicy.js', 'knowledge/contextualRelease/contextualReleasePolicy.js'];
        const PRIVATE_SYNTHESIS_IMPORTERS = ['interpretation/releasedSynthesis.js', 'interpretation/releasedSynthesisSections.js'];
        const SHARED_TEMPORAL_DISPLAY = 'time/sharedTemporalDisplay.js';
        const STRUCTURAL_SYNTHESIS_ROUTE = 'routes/structuralSynthesisRoutes.js';
        const reachableFrom = (entry, blocked = new Set()) => {
            const seen = new Set(), stack = [entry];
            const spec = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
            while (stack.length) {
                const file = stack.pop();
                if (seen.has(file) || blocked.has(file)) continue;
                seen.add(file);
                if (!/\.m?js$/.test(file)) continue;
                for (const m of readFileSync(file, 'utf8').matchAll(spec)) {
                    const s = m[1] ?? m[2] ?? m[3];
                    if (!s.startsWith('.')) continue;
                    const base = path.resolve(path.dirname(file), s);
                    const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find(c => { try { return statSync(c).isFile(); } catch { return false; } });
                    if (hit) stack.push(hit);
                }
            }
            return seen;
        };
        const routeBarrier = new Set([path.join(srcRoot, STRUCTURAL_SYNTHESIS_ROUTE)]);
        const serverReach = reachableFrom(path.join(srcRoot, '../server.js'), routeBarrier);
        const appReach = reachableFrom(path.join(srcRoot, 'app.js'), routeBarrier);
        for (const rel of [...PRIVATE_SYNTHESIS_IMPORTERS, SHARED_TEMPORAL_DISPLAY]) {
            const abs = path.join(srcRoot, rel);
            assert.equal(serverReach.has(abs), false, `${rel} must only be reachable via ${STRUCTURAL_SYNTHESIS_ROUTE} from server.js`);
            assert.equal(appReach.has(abs), false, `${rel} must only be reachable via ${STRUCTURAL_SYNTHESIS_ROUTE} from src/app.js`);
        }
        const SERVED_CONTEXTUAL = 'knowledge/contextualRelease/contextualReleaseRuntime.js';
        const semanticsLines = (rel) => (readFileSync(path.join(srcRoot, rel), 'utf8').replace(/\r\n/g, '\n').match(/^[^\n]*\bsemantics\/[^\n]*$/gm) ?? [])
            .filter((line) => /\bimport\b|\bexport\b|\bfrom\b|\brequire\(/.test(line));
        assert.deepEqual(semanticsLines('knowledge/contextualRelease/contextualReleasePolicy.js'),
            ["import committedProfile from '../semantics/profiles/b3-contextual-stars.v2.json' with { type: 'json' };"], 'contextualReleasePolicy.js reads only the committed profile from semantics');
        assert.deepEqual(semanticsLines(SERVED_CONTEXTUAL), [
            "import { evaluateSemanticCondition } from '../semantics/condition.js';",
            "import { CANDIDATE_CORE, DEFAULT_CONTEXTUAL_PROFILE, evaluateContextualEntry } from '../semantics/contextualProfile.js';",
            "import { chartContextOf } from '../semantics/contextualLeaves.js';",
            "import { isPlainRecord, snapshotData } from '../semantics/plainSnapshot.js';"
        ], 'the contextual runtime imports exactly the entry evaluator, its leaves, the condition engine and the snapshot helper');
        // Import-scoped exemption: its only statement naming semantics/ is the single personalPredictionHits import.
        const policyText = readFileSync(path.join(srcRoot, 'knowledge/stars/aiReleasePolicy.js'), 'utf8').replace(/\r\n/g, '\n');
        assert.deepEqual((policyText.match(/^[^\n]*\bsemantics\/[^\n]*$/gm) ?? []).filter((line) => /\bimport\b|\bexport\b|\bfrom\b|\brequire\(/.test(line)),
            ["import { personalPredictionHits } from '../semantics/personalPrediction.js';"], 'aiReleasePolicy.js imports exactly personalPredictionHits from semantics');
        const SERVED_V3 = 'knowledge/v3Release/v3Execution.js';
        assert.deepEqual(semanticsLines(SERVED_V3), [
            "import {loadP2EncodingInputs,compileP2Placement} from '../semantics/interpretationV3/p2Encoding.js';",
            "import {prepareV3P2Unit} from '../semantics/interpretationV3/p2Preparation.js';",
            "import {prepareV3Chart,evaluateV3Batch} from '../semantics/interpretationV3/applicability.js';",
            "import {loadWave1Sources,wave1Blocked} from '../semantics/interpretationV3/wave1Sources.js';",
            "import {loadWave2Sources} from '../semantics/interpretationV3/wave2Sources.js';",
            "import {createP2Integration} from '../semantics/interpretationV3/p2Integration.js';",
            "import {evaluateP2CrossWaveCells} from '../semantics/interpretationV3/crossWave.js';",
            // The Quan Loc and Tai Bach cohort loaders (2026-11): each compiles its own pinned units packet and registers it with the same cross-wave evaluator.
            "import {loadPublishedP2QuanLoc} from '../semantics/interpretationV3/p2QuanLoc.js';",
            "import {hasShownTogether} from '../semantics/interpretationV3/quanLocRelations.js';",
            // Accepted P9D (45ace637), P10E (08100412), P11C (ff76641d) and P12C (f87d22b4) additions use
            // the same pinned published-preparation loader; the P12C Rem3 successor executes exactly three of the seven
            // P12C IDs instead of their old definition. Phase13F J1 adds only the exact existing
            // pinned prepared-loader descriptor for seven source-bound draft registrations (WITHHELD), not a grant.
            // No additional supporting semantic module or importer is allowed.
            "import {loadPublishedP2SupportingContext,loadPublishedP2SupportingThienKhongDaoContext,loadPublishedP2SupportingTueCaiTuongContext,loadPublishedP2SupportingLuuHaPhaToaiContext,loadPublishedP2SupportingPhaToaiR2Context,loadPublishedP2SupportingKiepSatContext,loadPublishedP2SupportingToanThuWave3Context,loadPublishedP2SupportingToanThuWave3BContext,loadPublishedP2SupportingToanThuWave3CContext,loadPublishedP2SupportingToanThuSupCtxW7Context,loadPublishedP2SupportingToanThuTier1W26Context,loadPublishedP2SupportingToanThuExplicitS004Context,loadPublishedP2SupportingToanThuExplicitExp1Context,loadPublishedP2SupportingToanThuExplicitExp23Context,loadPublishedP2SupportingToanThuExplicitExp4Context,loadPublishedP2SupportingToanThuExplicitP9dContext,loadPublishedP2SupportingToanThuExplicitP10eContext,loadPublishedP2SupportingToanThuExplicitP11cContext,loadPublishedP2SupportingToanThuExplicitP12cContext,loadPublishedP2SupportingToanThuExplicitP12cRem3Context,loadPublishedP2SupportingLevelCContext,loadPublishedP2SupportingP13fJ1SupContext} from '../semantics/interpretationV3/p2SupportingContext.js';",
            "import {loadPublishedP2TaiBach} from '../semantics/interpretationV3/p2TaiBach.js';",
            // The palace-family loader (Phúc Đức, Điền Trạch, ...; d7e03d7d/baa07f21) has the same import graph as p2TaiBach.js and
            // registers digest-pinned packets from palace-registry-pins.v1.json with the same cross-wave evaluator.
            "import {loadPublishedP2Palaces} from '../semantics/interpretationV3/p2Palaces.js';",
            "import {loadPublishedP2MajorCompletion} from '../semantics/interpretationV3/p2MajorCompletion.js';",
            // Reviewed P3 formation evaluation under adopted MDC-D2/1 (+ MDC-D2P3/1 Tier-1, W1 pure-geometry Tier-2, Phase E lifecycle metadata, D2-R6/R7 peer display).
            "import {TRUSTED_FORMATION_CONVENTIONS,TRUSTED_FORMATION_DEFINITIONS} from '../semantics/formationsV3/catalogV1.js';",
            "import {FORMATION_DEFINITIONS_W1_PURE_7,loadW1FormationSources,evaluateW1Formation} from '../semantics/formationsV3/catalogW1.js';",
            "import {FORMATION_DEFINITIONS_W1_EXT_33,FORMATION_DEFINITIONS_PHASE5B_MING_W1,FORMATION_DEFINITIONS_SCOPE007_MING_W1,evaluateW1ExtFormation,resolveD3FiveProfileUnanimousCarrier} from '../semantics/formationsV3/catalogW1Ext.js';",
            "import {evaluateScope006FormationReadiness} from '../semantics/formationsV3/scope006FormationReadiness.js';",
            "import {publicFormationLifecycleFor} from '../semantics/formationsV3/formationLifecycleMetadata.js';",
            "import {evaluateDynamicFormationLifecycle} from '../semantics/formationsV3/lifecycleEngine.js';",
            "import {prepareFormationChart,formationChartRecord} from '../semantics/formationsV3/chartFacts.js';",
            "import {evaluateFormation} from '../semantics/formationsV3/evaluate.js';",
            "import {loadFormationSources} from '../semantics/formationsV3/sources.js';",
            // Scope009 uses exactly eight digest-pinned profiles and the fail-closed authority checker;
            // the accepted domain decision does not imply editorial approval of any draft formation.
            "import {applyD2Policy,d2UnitEligibility,definitionDigestV1,attachFormationToPalace,formationStarPeers,isScope006CapabilityAuthorized,isScope007FormationAuthorized,isScope009FormationAuthorized,SCOPE009_DEFINITION_PROFILES} from '../semantics/domainContracts/d2FormationAuthority.js';",
            "import {inspectAuthority,activeDecisions,decisionLanes,DECISION_LANES,simulationExtras,COMBINED_AUTHORITY_MODE} from '../semantics/domainContracts/authority.js';",
            "import {DK} from '../semantics/domainContracts/contracts.js';",
            "import {createD1Hook} from '../semantics/domainContracts/d1Brightness.js';"
        ], 'the governed V3 executor imports only reviewed P2 preparation, intrinsic/Rule E evaluation, the pinned Wave 1 and Wave 2 cross-wave cell evaluation and the exact pinned Quan Loc, managed Tai Bach, supporting P2 and palace-family published cohort loaders');
        // Build-time V3 source derivation compiles the frozen units it registers (never served by itself).
        const V3_INPUTS = 'knowledge/v3Release/v3Inputs.js';
        assert.deepEqual(semanticsLines(V3_INPUTS), [
            "import {compileP2Placement,quanLocRelationDigest} from '../semantics/interpretationV3/p2Encoding.js';",
            "import {applyQuanLocRelationSuccessors,QUAN_LOC_RELATION_SUCCESSORS_PATH} from '../semantics/interpretationV3/quanLocRelations.js';",
            "import {reviewedDigest} from '../semantics/interpretationV3/reviewedPacket.js';",
            // Pure contract metadata (no imports, env or I/O); added by the reviewed P2-SETS decision hook (954b2ac4) to validate servedUnder.
            "import {CONTRACTS,DECISION_INFO,P2_REACHABLE_DECISION_KEYS,QUAN_LOC_R2_REACHABLE_DECISION_KEYS,adoptionPathFor,delegatedRecordPathFor} from '../semantics/domainContracts/contracts.js';"
        ], 'v3Inputs.js compiles frozen units and binds reviewed digests/declared decisions using the exact pure contract registry');
        // The V3 gateway takes only the owner-capability loader and its inspectors (gateway amendment of 2026-11-05).
        const V3_RUNTIME = 'knowledge/v3Release/v3Runtime.js';
        assert.deepEqual(semanticsLines(V3_RUNTIME), [
            "import {loadDomainContractAuthority} from '../semantics/domainContracts/loadAuthority.js';",
            // C4 non-netting reads the exact adopted V2 decision lane and pure key constant; no new capability is minted.
            "import {inspectAuthority,activeDecisions,decisionLanes,DECISION_LANES,COMBINED_AUTHORITY_MODE} from '../semantics/domainContracts/authority.js';",
            "import {DK} from '../semantics/domainContracts/contracts.js';",
            // AUTHORITY_V2 wiring (on at the reviewed V3_DOMAIN_AUTHORITY_V2_BASE): the pure v2 file loader and the pure combiner that
            // unions a genuine v1 and a genuine v2 capability into one minted capability; both are read-only and adopt nothing.
            "import {loadDomainContractAuthorityV2} from '../semantics/domainContracts/loadAuthorityV2.js';",
            "import {combineDomainAuthority} from '../semantics/domainContracts/authorityCombined.js';"
        ], 'the V3 gateway imports only the owner-capability loaders, the v1+v2 combiner, inspectors and exact decision-key constants');
        assert.deepEqual(semanticsLines(SHARED_TEMPORAL_DISPLAY), [
            "import { isPlainRecord, snapshotData } from '../knowledge/semantics/plainSnapshot.js';",
            "import { COMBINED_AUTHORITY_MODE, DECISION_LANES, activeDecisions, decisionLanes, inspectAuthority } from '../knowledge/semantics/domainContracts/authority.js';",
            "import { DK } from '../knowledge/semantics/domainContracts/contracts.js';",
            "import { D7_DAU_QUAN_BOUNDARY_LOCK, D7_WAVE2_BOUNDARY_LOCKS, d7ConventionAdoption } from '../knowledge/semantics/domainContracts/d7Temporal.js';"
        ], 'sharedTemporalDisplay.js imports only read-only domain-contract inspectors, constants, D-7 locks and plainSnapshot');
        assert.deepEqual(semanticsLines(STRUCTURAL_SYNTHESIS_ROUTE), [
            "import { evaluateD5MenhStructuralGeometry } from '../knowledge/semantics/domainContracts/d5VoChinhDieu.js';",
            "import { getCachedPublishedDomainAuthority } from '../knowledge/semantics/domainContracts/publishedAuthority.js';"
        ], 'structuralSynthesisRoutes.js imports only the D5 Mệnh structural evaluator and the published authority loader');
        assert.deepEqual(importers.map(f => path.relative(srcRoot, f).replaceAll('\\', '/')).filter(f => !POLICY_IMPORTERS.includes(f) && !PRIVATE_SYNTHESIS_IMPORTERS.includes(f) && f !== SERVED_CONTEXTUAL && f !== SERVED_V3 && f !== V3_INPUTS && f !== V3_RUNTIME && f !== SHARED_TEMPORAL_DISPLAY && f !== STRUCTURAL_SYNTHESIS_ROUTE), [], 'no additional semantic-engine importer bypasses the reviewed publication gateways');
        const rel = f => path.relative(srcRoot, f).replaceAll('\\', '/');
        const envReaders = files.filter(f => /process\.env/.test(readFileSync(f, 'utf8'))).map(rel).sort();
        assert.deepEqual(envReaders, ['db/sqlite.js', 'http/numerologyRateLimit.js', 'http/publicRateConfig.js', 'knowledge/projection/buildProjection.js'],
            'a new env reader needs review: environment must not become an activation gate for internal semantics');
        // No served module reads request headers/query/body by a semantic flag name.
        for (const f of files.filter(f => /\/(?:routes|http)\//.test(f.replaceAll('\\', '/')) || rel(f) === 'app.js')) {
            assert.doesNotMatch(readFileSync(f, 'utf8'), /shadow|provisional|diagnostics/i, rel(f));
        }
    });

    await test('error fuzz: malformed requests yield JSON/empty answers with no stack, path or echo; server survives', quiet(async () => {
        const check = (label, res) => {
            assert.doesNotMatch(res, STACKISH, `${label}: ${res.slice(0, 200)}`);
            assert.doesNotMatch(res, new RegExp(SENT), label);
        };
        const fetchCases = [
            ['truncated json', () => post('/api/charts/generate', '{"day":')],
            ['trailing garbage', () => post('/api/interpretations/analyze', '{"day":1}xx')],
            ['bom json', () => post('/api/interpretations/ask', '﻿{}')],
            ['lone surrogate', () => post('/api/charts/generate', `{"name":"\\ud800${SENT}"}`)],
            ['nul in json string', () => post('/api/charts/generate', `{"name":"\\u0000${SENT}"}`)],
            ['array body', () => post('/api/interpretations/ask', '[1,2,3]')],
            ['null body', () => post('/api/interpretations/ask', 'null')],
            ['string body', () => post('/api/interpretations/analyze', '"x"')],
            ['bad charset', () => post('/api/charts/generate', '{}', { 'content-type': 'application/json; charset=utf-7' })],
            ['bad encoding', () => post('/api/charts/generate', '{}', { 'content-encoding': 'zz' })],
            ['gzip lies', () => post('/api/charts/generate', 'not gzip', { 'content-encoding': 'gzip' })],
            ['bad content-length', () => post('/api/charts/generate', '{}', { 'content-length': '999' })],
            ['form body', () => fetch(`${base}/api/charts/generate`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `day=1&name=${SENT}` })],
            ['multipart body', () => fetch(`${base}/api/charts/generate`, { method: 'POST', headers: { 'content-type': 'multipart/form-data; boundary=x' }, body: `--x\r\n${SENT}\r\n--x--` })],
            ['analysis forged', () => post('/api/interpretations/ask', { ...BIRTH, analysis: { ok: true, [SENT]: 1 } })],
            ['client chart', () => post('/api/interpretations/analyze', { ...BIRTH, normalizedChart: { [SENT]: 1 } })],
            ['constructor body', () => post('/api/interpretations/analyze', '{"constructor":1,"toString":2,"__proto__":3,"hasOwnProperty":4}')],
            ['bad minorPeriod', () => post('/api/interpretations/analyze', { ...BIRTH, minorPeriod: { profile: SENT, nominalAge: 'x' } })],
            ['bad majorPeriod', () => post('/api/interpretations/analyze', { ...BIRTH, majorPeriod: SENT })],
            ['bad viewYearBranch', () => post('/api/interpretations/analyze', { ...BIRTH, viewYearBranch: { [SENT]: 1 } })],
            ['combination junk', () => post('/api/combinations/match', { chart: SENT, stars: SENT })],
            // By contract (field-level errors) numerology reflects an unknown *field name* back to its sender as JSON; not asserted here.
            ['numerology junk', () => fetch(`${base}/api/numerology/calculate`, { method: 'POST', headers: J, body: '{"zzunknownkey":1}' })],
            ['numerology bad meaning', () => fetch(`${base}/api/numerology/meanings/${SENT}/999`)],
            ['numerology bad enc', () => fetch(`${base}/api/numerology/meanings/%E0%A4%A/%FF`)],
            ['meanings bad enc', () => fetch(`${base}/api/meanings/v2/palace/%E0%A4%A`)],
            ['api bad enc', () => fetch(`${base}/api/%C0%AF${SENT}`)],
            ['GET on POST route', () => fetch(`${base}/api/interpretations/analyze?${SENT}=1`)],
            ['DELETE on POST route', () => fetch(`${base}/api/charts/generate`, { method: 'DELETE' })],
            ['TRACE-ish PATCH', () => fetch(`${base}/api/${SENT}`, { method: 'PATCH', headers: J, body: '{}' })]
        ];
        for (const [label, run] of fetchCases) {
            let res, text;
            try { res = await run(); text = await res.text(); } catch (error) {
                // The client library itself refused to send this (e.g. lying content-length): nothing reached the server.
                assert.match(label, /content-length|gzip|encoding/, `${label}: unexpected client failure ${error.cause?.code ?? error.message}`);
                continue;
            }
            assert.ok(res.status >= 200 && res.status < 600, label);
            if (res.status >= 400 && text) {
                assert.match(res.headers.get('content-type') || '', /application\/json/, `${label}: error bodies are JSON`);
                JSON.parse(text);
            }
            check(label, text);
        }
        const rawCases = [
            ['bad request line', `GET /${SENT} HTTP/9.9\r\nHost: x\r\n\r\n`],
            ['unknown method', `FOO /${SENT} HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw nul in path', `GET /${SENT}\u0000x HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw space path', `GET /${SENT} x y HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw bad percent', `GET /%zz${SENT} HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw bad percent api', `GET /api/%zz${SENT} HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw obs-fold header', `GET /api/health HTTP/1.1\r\nHost: x\r\nX-A: a\r\n b${SENT}\r\n\r\n`],
            ['raw bad chunk', `POST /api/charts/generate HTTP/1.1\r\nHost: x\r\nTransfer-Encoding: chunked\r\nContent-Type: application/json\r\n\r\nZZ${SENT}\r\n`],
            ['raw smuggling', `POST /api/charts/generate HTTP/1.1\r\nHost: x\r\nContent-Length: 2\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n`],
            ['raw absolute-form', `GET http://evil.test/${SENT} HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw asterisk', `OPTIONS * HTTP/1.1\r\nHost: x\r\n\r\n`],
            ['raw connect', `CONNECT ${SENT}:443 HTTP/1.1\r\nHost: x\r\n\r\n`]
        ];
        for (const [label, payload] of rawCases) {
            const res = await raw(port, payload);
            check(label, res.split('\r\n\r\n').slice(1).join('\r\n\r\n'));
            // The status line and headers must not reflect the sentinel either.
            assert.doesNotMatch(res, new RegExp(SENT), label);
        }
        assert.equal((await fetch(`${base}/api/health`)).status, 200, 'server still alive after fuzz');
    }));

    await test('CORS exposes Retry-After on 429, validates x-request-id, and keeps Contextual error scope safe', quiet(async () => {
        const limited = await listen(createApp({ publicRateLimit: { limit: 1, windowMs: 60000, now: () => 1000 } }));
        const lbase = `http://127.0.0.1:${limited.address().port}`;
        try {
            const first = await fetch(`${lbase}/api/health`, { headers: { origin: 'https://other.example', 'x-request-id': 'req_ok-1.2' } });
            await first.text();
            assert.equal(first.status, 200);
            assert.equal(first.headers.get('x-request-id'), 'req_ok-1.2');
            assert.match(first.headers.get('access-control-expose-headers') || '', /\bRetry-After\b/i);

            const blocked = await fetch(`${lbase}/api/health`, { headers: { origin: 'https://other.example' } });
            await blocked.text();
            assert.equal(blocked.status, 429);
            assert.match(blocked.headers.get('access-control-expose-headers') || '', /\bRetry-After\b/i);
            assert.ok(blocked.headers.get('retry-after'));

            for (const badId of ['bad id', 'a'.repeat(81), 'bad;header=1']) {
                const res = await fetch(`${base}/api/health`, { headers: { 'x-request-id': badId } });
                await res.text();
                assert.equal(res.status, 200);
                assert.equal(res.headers.get('x-request-id'), null);
            }

            const { logSafeError } = await import('../src/http/safeErrorLog.js');
            const captured = [];
            const prevErr = console.error;
            console.error = (...args) => captured.push(args.join(' '));
            try {
                logSafeError('Contextual Interpretation Error', new Error(SENT));
            } finally {
                console.error = prevErr;
            }
            assert.match(captured[0] || '', /^Contextual Interpretation Error Error Request failed$/);
            assert.ok(!captured.join('\n').includes(SENT));
        } finally { await close(limited); }
    }));
} finally { await close(server); console.log = origLog; console.error = origErr; }
