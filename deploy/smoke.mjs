#!/usr/bin/env node
// B3 Tu Vi deployment smoke test. Node >= 22, no dependencies.
//
//   node deploy/smoke.mjs <base-url>           (or SMOKE_BASE_URL)
//
// <base-url> is either the backend itself (http://host:5000) or the frontend proxy (http://host:8080);
// the SPA checks run only when "/" serves HTML.
//
// Optional environment:
//   SMOKE_LOG_COMMAND   shell command whose stdout+stderr are the service logs to scan, e.g.
//                       "docker compose -p tuvi-ci -f deploy/compose.staging.yml logs --no-color"
//   SMOKE_LOG_FILE      log file path(s) to scan instead, comma-separated
//   SMOKE_REQUIRE_LOGS  "1": fail when no log source is configured (CI sets this)
//   SMOKE_EXPECT_API_BASE  when the target serves the SPA, require the bundle to contain this origin
//   SMOKE_TIMEOUT_MS    per-request timeout (default 15000)
//
// Exit 0 when every check passes; 1 with a list of failures otherwise. It sends fixed sentinel birth
// inputs (SENTINEL below) so log scans can prove they were not logged. It never prints response bodies.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SENTINEL = Object.freeze({
    // Letters and spaces only: the numerology name validator rejects digits and punctuation.
    name: 'Smoke Sentinel Qzxw',
    day: 29, month: 3, year: 1963, hour: 14, gender: -1 // inside the Calendar V4 birth range (1960..2199)
});
// Any of these in a log line means birth input reached the logs.
const LEAK_PATTERNS = [
    /smoke(?:\W|%20|\+){0,3}sentinel/i,
    /qzxw/i,
    /year\D{0,6}1963/i,
    /1963-0?3-29/,
    /29[/.-]0?3[/.-]1963/,
    /day\D{0,6}29\D{1,12}month\D{0,6}3\b/i,
    /["']?(?:hour|time)["']?\s*[=:]\s*["']?14\b/i,
    /["']?(?:chartId|chart_id)["']?\s*[=:]/i,
    /["']?(?:privateAST|private_ast|reviewerArtifact|sourceArtifact)["']?\s*[=:]/i,
    /PRIVATE_AST_SENTINEL|SYNTHETIC_REVIEWER_ARTIFACT|SYNTHETIC_SOURCE_ARTIFACT/i
];

const TIMEOUT = Number(process.env.SMOKE_TIMEOUT_MS) || 15000;
// nginx admits 60 requests/minute with burst 30. Retain a safety margin even
// as checks are added: at most 20 immediate requests, then one per second.
let nextRequestAt = 0;
let requestCount = 0;
const MIN_REQUEST_INTERVAL_MS = 250;
async function paceRequest() {
    const now = Date.now();
    const target = Math.max(now, nextRequestAt);
    if (target > now) await new Promise(resolve => setTimeout(resolve, target - now));
    requestCount += 1;
    nextRequestAt = Date.now() + (requestCount < 20 ? MIN_REQUEST_INTERVAL_MS : 1000);
}
const results = [];
const record = (name, ok, detail = '') => {
    // Only bounded numeric HTTP status is safe to carry from a response into diagnostics.
    const match = /^(?:status|http) ([1-5][0-9]{2})$/.exec(detail);
    const safeDetail = match ? `status ${match[1]}` : '';
    results.push({ name, ok, detail: safeDetail });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${safeDetail ? `  -- ${safeDetail}` : ''}`);
};

async function request(base, path, { method = 'GET', body, headers = {} } = {}) {
    await paceRequest();
    const init = { method, headers: { ...headers }, signal: AbortSignal.timeout(TIMEOUT), redirect: 'manual' };
    if (body !== undefined) {
        init.headers['content-type'] = 'application/json';
        init.body = JSON.stringify(body);
    }
    const response = await fetch(base + path, init);
    const text = await response.text();
    let json;
    try { json = JSON.parse(text); } catch { json = undefined; }
    return { status: response.status, headers: response.headers, text, json };
}

function checkApiHeaders(name, res) {
    const cache = res.headers.get('cache-control') || '';
    record(`${name}: Cache-Control no-store`, /no-store/i.test(cache), cache ? `got "${cache}"` : 'header missing');
    record(`${name}: no X-Powered-By`, !res.headers.has('x-powered-by'), res.headers.get('x-powered-by') || '');
    const server = res.headers.get('server');
    record(`${name}: Server header has no version`, !server || !/\d/.test(server), server || '');
}

// Echo check uses the name patterns only: structural responses legitimately carry the computed solar/lunar year.
const NAME_PATTERNS = LEAK_PATTERNS.slice(0, 2);
function checkPublicProjection(name, res) {
    const forbidden = /["'](?:privateAST|private_ast|reviewerId|reviewerArtifact|sourceArtifact|sourceRevision|contentDigest|reportPath|chartId)["']\s*:/i;
    record(`${name}: no private metadata`, !forbidden.test(res.text));
}

function checkNoEcho(name, res) {
    const leaked = NAME_PATTERNS.filter(pattern => pattern.test(res.text));
    record(`${name}: response does not echo the sentinel name`, leaked.length === 0, '');
}

async function check(name, fn) {
    try { await fn(); } catch { record(name, false); }
}

function readLogs() {
    if (process.env.SMOKE_LOG_COMMAND) {
        const limit = 64 * 1024 * 1024;
        const result = spawnSync(process.env.SMOKE_LOG_COMMAND, {
            shell: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000, maxBuffer: limit
        });
        if (result.error || result.status !== 0 || result.signal ||
            Buffer.byteLength(result.stdout || '') + Buffer.byteLength(result.stderr || '') > limit) {
            throw new Error('log command failed');
        }
        return `${result.stdout}\n${result.stderr}`;
    }
    if (process.env.SMOKE_LOG_FILE) {
        return process.env.SMOKE_LOG_FILE.split(',').map(file => readFileSync(file.trim(), 'utf8')).join('\n');
    }
    return null;
}

async function runSmoke(baseInput) {
    const base = String(baseInput || '').replace(/\/+$/, '');
    if (!/^https?:\/\/[^/]+$/i.test(base)) throw new Error('invalid base URL');
    const birth = { name: SENTINEL.name, day: SENTINEL.day, month: SENTINEL.month, year: SENTINEL.year, hour: SENTINEL.hour, gender: SENTINEL.gender };
    console.log('smoke target configured');

    await check('GET /api/health', async () => {
        const res = await request(base, '/api/health');
        record('GET /api/health is 200', res.status === 200, `status ${res.status}`);
        record('GET /api/health reports a running server', res.json?.status === 'server is running', JSON.stringify(res.json ?? null).slice(0, 120));
        record('GET /api/health reports sqlite initialised', res.json?.database === 'sqlite', `database=${res.json?.database}`);
        checkApiHeaders('GET /api/health', res);
    });

    await check('POST /api/charts/generate', async () => {
        const res = await request(base, '/api/charts/generate', { method: 'POST', body: birth });
        record('POST /api/charts/generate is 200', res.status === 200, `status ${res.status}`);
        const ok = res.json && res.json.lunarInfo && res.json.tuviInfo && res.json.normalizedChart;
        record('chart response has lunarInfo, tuviInfo and normalizedChart', Boolean(ok));
        checkApiHeaders('POST /api/charts/generate', res);
    });

    await check('POST /api/charts/generate rejects invalid input', async () => {
        const res = await request(base, '/api/charts/generate', { method: 'POST', body: { ...birth, month: 13 } });
        record('invalid chart input is 400', res.status === 400, `status ${res.status}`);
    });

    // Evidence-in-image check: the modern time profiles replay hash-pinned files under docs/knowledge.
    // If the image is missing any of them the capability fails closed as "blocked" instead of erroring.
    await check('POST /api/interpretations/analyze (modern decadal mutagen)', async () => {
        const res = await request(base, '/api/interpretations/analyze', {
            method: 'POST', body: { ...birth, fullName: SENTINEL.name, majorPeriod: { profile: 'iztro-pinned-menh-cuc-decadal-mutagen', nominalAge: 36 } }
        });
        record('analyze (major period) is 200', res.status === 200, `status ${res.status}`);
        const cap = res.json?.time?.capabilities?.dai_han_modern;
        record('modern decadal mutagen evidence present in image', cap?.mutagenPlacement === 'supported' && cap?.status !== 'blocked',
            `status=${cap?.status} reason=${cap?.reason ?? null} mutagenPlacement=${cap?.mutagenPlacement}`);
        const statements = Array.isArray(res.json?.statements) ? res.json.statements : null;
        record('analyze exposes no claim ids', Boolean(statements) && statements.every(s => Array.isArray(s.claimIds) && s.claimIds.length === 0),
            statements ? `${statements.length} statements` : 'no statements array');
        checkApiHeaders('POST /api/interpretations/analyze', res);
        checkNoEcho('POST /api/interpretations/analyze', res);
    });

    await check('POST /api/interpretations/analyze (modern minor)', async () => {
        const res = await request(base, '/api/interpretations/analyze', {
            method: 'POST', body: { ...birth, minorPeriod: { profile: 'iztro-pinned-age1-sex-triad', nominalAge: 36 } }
        });
        const cap = res.json?.time?.capabilities?.tieu_han_modern;
        record('modern minor evidence present in image', res.status === 200 && cap?.palaceMapping === 'mapped',
            `http ${res.status} status=${cap?.status} reason=${cap?.reason ?? null} palaceMapping=${cap?.palaceMapping}`);
    });

    await check('GET /api/combinations', async () => {
        const res = await request(base, '/api/combinations');
        record('GET /api/combinations is 200', res.status === 200, `status ${res.status}`);
        checkApiHeaders('GET /api/combinations', res);
    });

    await check('POST /api/combinations/match', async () => {
        const res = await request(base, '/api/combinations/match', { method: 'POST', body: birth });
        record('POST /api/combinations/match is 200', res.status === 200, `status ${res.status}`);
        checkApiHeaders('POST /api/combinations/match', res);
        checkNoEcho('POST /api/combinations/match', res);
    });

    await check('POST /api/interpretations/ask', async () => {
        const res = await request(base, '/api/interpretations/ask', {
            method: 'POST', body: { ...birth, fullName: SENTINEL.name, questionId: 'why_menh', topic: 'menh' }
        });
        record('POST /api/interpretations/ask is 200', res.status === 200, `status ${res.status}`);
        record('ask returns no prose', res.json?.prose === null, `prose=${typeof res.json?.prose}`);
        checkApiHeaders('POST /api/interpretations/ask', res);
        checkNoEcho('POST /api/interpretations/ask', res);
    });

    await check('POST /api/numerology/calculate', async () => {
        const res = await request(base, '/api/numerology/calculate', {
            method: 'POST', body: { fullName: SENTINEL.name, birthDate: { year: SENTINEL.year, month: SENTINEL.month, day: SENTINEL.day } }
        });
        record('POST /api/numerology/calculate is 200', res.status === 200, `status ${res.status}`);
        checkApiHeaders('POST /api/numerology/calculate', res);
    });

    await check('GET /api/meanings/*', async () => {
        for (const path of ['/api/meanings/star/T%E1%BB%AD%20Vi', '/api/meanings/v2/palace/M%E1%BB%87nh']) {
            const res = await request(base, path);
            record(`GET ${path} is 403 INTERPRETATION_WITHHELD`, res.status === 403 && res.json?.code === 'INTERPRETATION_WITHHELD',
                `status ${res.status} code=${res.json?.code}`);
        }
    });

    // Star Knowledge V2: the runtime artifact is in the image and the index serves the 14 main stars.
    await check('GET /api/stars', async () => {
        const order = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
            'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'];
        const res = await request(base, '/api/stars');
        record('GET /api/stars is 200', res.status === 200, `status ${res.status}`);
        record('GET /api/stars schema is b3.public-star-index/1', res.json?.schema === 'b3.public-star-index/1', `schema=${res.json?.schema}`);
        const ids = Array.isArray(res.json?.stars) ? res.json.stars.map(star => star?.starId) : [];
        record('GET /api/stars lists the 14 stars in canonical order', JSON.stringify(ids) === JSON.stringify(order), ids.join(','));
        checkApiHeaders('GET /api/stars', res);
        const missing = await request(base, '/api/stars/TU_VI');
        record('GET /api/stars/TU_VI is 404 STAR_NOT_FOUND', missing.status === 404 && missing.json?.code === 'STAR_NOT_FOUND', `status ${missing.status} code=${missing.json?.code}`);
        record('GET /api/stars/TU_VI does not echo the id', !/TU_VI/i.test(missing.text), missing.text.slice(0, 120));
    });

    // These routes are public projections; credentials and preview flags cannot grant release.
    await check('contextual HTTP boundary', async () => {
        const path = '/api/contextual-interpretations';
        const normal = await request(base, path, { method: 'POST', body: birth });
        record('contextual valid request', normal.status === 200 && Array.isArray(normal.json?.interpretations));
        checkApiHeaders('contextual', normal);
        checkNoEcho('contextual', normal);
        checkPublicProjection('contextual', normal);
        const forged = await request(base, path + '?preview=1&includeWithheld=1', { method: 'POST', body: birth, headers: { authorization: 'Bearer forged', 'x-role': 'admin' } });
        record('contextual preview flags do not change response', forged.status === normal.status && forged.text === normal.text);
        for (const [label, body] of [['missing', {}], ['invalid', { ...birth, month: 13 }], ['missing hour', { ...birth, hour: null }]]) {
            const res = await request(base, path, { method: 'POST', body });
            record(`contextual rejects ${label} input`, res.status === 400);
            checkNoEcho(`contextual ${label}`, res);
        }
        const oversized = await request(base, path, { method: 'POST', body: { ...birth, extra: 'x'.repeat(270000) } });
        record('contextual rejects oversized input', oversized.status === 413);
        checkNoEcho('contextual oversized', oversized);
    });

    await check('V3 HTTP boundary', async () => {
        const path = '/api/released-interpretations/v3';
        const body = { input: birth, selection: { starId: 'tu_vi', palaceId: 'menh' } };
        const normal = await request(base, path, { method: 'POST', body });
        record('V3 valid request', normal.status === 200 && Array.isArray(normal.json?.interpretations));
        checkApiHeaders('V3', normal);
        checkNoEcho('V3', normal);
        checkPublicProjection('V3', normal);
        // Select the released V3 star/palace (Vũ Khúc / Thiên Di) so the calendar gate itself is exercised; an
        // unrelated selection would short-circuit to no_applicable before the calendar is read.
        const uncertain = await request(base, path, { method: 'POST', body: { selection: { starId: 'vu_khuc', palaceId: 'thien_di' }, input: { ...birth, day: 20, month: 7, year: 1967 } } });
        record('V3 uncertain calendar withholds interpretations', uncertain.status === 200 && ['none_released', 'not_evaluable'].includes(uncertain.json?.availability) && Array.isArray(uncertain.json?.interpretations) && uncertain.json.interpretations.length === 0);
        checkPublicProjection('V3 uncertain calendar', uncertain);
        const forged = await request(base, path + '?preview=1&includeWithheld=1', { method: 'POST', body, headers: { authorization: 'Bearer forged', 'x-role': 'admin' } });
        record('V3 preview flags do not change response', forged.status === normal.status && forged.text === normal.text);
        for (const [label, value] of [['missing', {}], ['invalid', { ...body, input: { ...birth, month: 13 } }], ['missing hour', { ...body, input: { ...birth, hour: null } }], ['unsupported profile', { ...body, sourceProfile: 'unsupported' }], ['oversized', { ...body, extra: 'x'.repeat(9000) }]]) {
            const res = await request(base, path, { method: 'POST', body: value });
            record(`V3 rejects ${label} input`, res.status === 400 || (label === 'oversized' && res.status === 413));
            checkNoEcho(`V3 ${label}`, res);
        }
    });

    await check('supporting stars HTTP boundary', async () => {
        const path = '/api/supporting-stars';
        const normal = await request(base, path);
        record('supporting stars index', normal.status === 200 && Array.isArray(normal.json?.stars));
        checkApiHeaders('supporting stars', normal);
        checkPublicProjection('supporting stars', normal);
        const forged = await request(base, path + '?preview=1&includeWithheld=1', { headers: { authorization: 'Bearer forged', 'x-role': 'admin' } });
        record('supporting stars preview flags do not change response', forged.status === normal.status && forged.text === normal.text);
        const missing = await request(base, path + '/unknown');
        record('unknown supporting star is withheld', missing.status === 404);
    });

    await check('GET /api/test-direct', async () => {
        const res = await request(base, '/api/test-direct');
        record('GET /api/test-direct is 404', res.status === 404, `status ${res.status}`);
        const post = await request(base, '/api/test-direct', { method: 'POST', body: {} });
        record('POST /api/test-direct is 404', post.status === 404, `status ${post.status}`);
    });

    await check('unknown /api route', async () => {
        const res = await request(base, '/api/does-not-exist');
        record('unknown /api route is JSON 404', res.status === 404 && res.json?.code === 'NOT_FOUND', `status ${res.status}`);
    });

    // SPA checks when the target is the frontend proxy.
    let spaTarget = false;
    await check('SPA', async () => {
        const root = await request(base, '/');
        const html = root.status === 200 && /text\/html/i.test(root.headers.get('content-type') || '');
        spaTarget = html;
        if (!html) {
            if (process.env.SMOKE_EXPECT_API_BASE) record('target serves the SPA at /', false, `status ${root.status}`);
            else console.log('info  "/" is not a 200 HTML page: backend-only target, SPA checks skipped');
            return;
        }
        record('GET / is 200 HTML', root.status === 200, `status ${root.status}`);
        record('GET / sends Referrer-Policy no-referrer', root.headers.get('referrer-policy') === 'no-referrer', root.headers.get('referrer-policy') || 'missing');
        record('GET / sends X-Content-Type-Options nosniff', root.headers.get('x-content-type-options') === 'nosniff');
        const query = new URLSearchParams(Object.entries(birth).map(([k, v]) => [k, String(v)])).toString();
        const deep = await request(base, `/la-so?${query}`);
        record('GET /la-so?<birth query> falls back to index.html', deep.status === 200 && /<div id="root"/.test(deep.text), `status ${deep.status}`);
        const health = await request(base, '/healthz');
        record('GET /healthz is 200', health.status === 200, `status ${health.status}`);
        const script = root.text.match(/<script[^>]+src="([^"]+\.js)"/)?.[1];
        record('index.html references a bundled script', Boolean(script), script || 'none found');
        if (script) {
            const bundle = await request(base, script.startsWith('/') ? script : `/${script}`);
            record('bundle is served', bundle.status === 200, `status ${bundle.status}`);
            const expected = process.env.SMOKE_EXPECT_API_BASE;
            if (expected) record('bundle uses configured API base', bundle.text.includes(expected));
        }
    });

    const logs = await (async () => {
        await new Promise(resolve => setTimeout(resolve, 1500)); // let container log drivers flush
        try { return readLogs(); } catch { record('read service logs', false); return undefined; }
    })();
    if (logs === null) {
        if (process.env.SMOKE_REQUIRE_LOGS === '1') {
            record('service logs scanned for birth inputs', false, 'SMOKE_REQUIRE_LOGS=1 but no SMOKE_LOG_COMMAND / SMOKE_LOG_FILE configured');
        } else {
            console.log('SKIP  service log scan  -- no SMOKE_LOG_COMMAND / SMOKE_LOG_FILE configured (not counted)');
        }
    } else if (logs !== undefined) {
        record('service logs were captured (contain the backend chart route line)', /POST \/api\/charts\/generate/.test(logs),
            `${logs.length} bytes read`);
        // Proxy target: the nginx access log (privacy format "<time> GET /* 200 ...") must be in the scanned
        // logs too, so a rerouted nginx log cannot pass unscanned.
        if (spaTarget) {
            record('service logs include nginx access lines', /\sGET \/\* 200\s/.test(logs) && /\sPOST \/api\/\* 200\s/.test(logs),
                'expected "GET /* 200" and "POST /api/* 200" route-class lines');
        }
        const leaks = [];
        for (const [index, line] of logs.split(/\r?\n/).entries()) {
            const ids = LEAK_PATTERNS.flatMap((pattern, i) => pattern.test(line) ? [i + 1] : []);
            if (ids.length) leaks.push({ line: index + 1, ids });
        }
        record('service logs contain no sentinel birth inputs', leaks.length === 0);
        // Line numbers and fixed category IDs contain no captured log text or sentinel values.
        if (leaks.length) console.log(`info  sentinel matches: ${leaks.length} line(s); first line ${leaks[0].line}, category IDs ${leaks[0].ids.join(',')}`);
    }

    const failed = results.filter(r => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
    if (failed.length) console.log('failed:\n' + failed.map(r => `  - ${r.name}${r.detail ? ` (${r.detail})` : ''}`).join('\n'));
    return failed.length === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    runSmoke(process.argv[2] || process.env.SMOKE_BASE_URL)
        .then(ok => { process.exitCode = ok ? 0 : 1; }, () => { console.error('smoke aborted: invalid target or unexpected failure'); process.exitCode = 1; });
}

export { LEAK_PATTERNS };
