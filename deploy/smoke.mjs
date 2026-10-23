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
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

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
    /day\D{0,6}29\D{1,12}month\D{0,6}3\b/i
];

const TIMEOUT = Number(process.env.SMOKE_TIMEOUT_MS) || 15000;
const results = [];
const record = (name, ok, detail = '') => {
    results.push({ name, ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  -- ${detail}` : ''}`);
};

async function request(base, path, { method = 'GET', body, headers = {} } = {}) {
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
function checkNoEcho(name, res) {
    const leaked = NAME_PATTERNS.filter(pattern => pattern.test(res.text));
    record(`${name}: response does not echo the sentinel name`, leaked.length === 0, leaked.map(String).join(', '));
}

async function check(name, fn) {
    try { await fn(); } catch (error) { record(name, false, `${error.name}: ${error.message}`); }
}

function readLogs() {
    if (process.env.SMOKE_LOG_COMMAND) {
        return execSync(process.env.SMOKE_LOG_COMMAND, {
            encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000, maxBuffer: 64 * 1024 * 1024
        });
    }
    if (process.env.SMOKE_LOG_FILE) {
        return process.env.SMOKE_LOG_FILE.split(',').map(file => readFileSync(file.trim(), 'utf8')).join('\n');
    }
    return null;
}

async function runSmoke(baseInput) {
    const base = String(baseInput || '').replace(/\/+$/, '');
    if (!/^https?:\/\/[^/]+$/i.test(base)) throw new Error(`base URL must be an origin like http://localhost:8080 (got "${baseInput}")`);
    const birth = { name: SENTINEL.name, day: SENTINEL.day, month: SENTINEL.month, year: SENTINEL.year, hour: SENTINEL.hour, gender: SENTINEL.gender };
    console.log(`smoke target: ${base}`);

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
            if (expected) record(`bundle uses API base ${expected}`, bundle.text.includes(expected));
        }
    });

    const logs = await (async () => {
        await new Promise(resolve => setTimeout(resolve, 1500)); // let container log drivers flush
        try { return readLogs(); } catch (error) { record('read service logs', false, error.message); return undefined; }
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
        const leaks = logs.split(/\r?\n/).filter(line => LEAK_PATTERNS.some(pattern => pattern.test(line)));
        // Never print the leaking line itself: report its position and the matching pattern only.
        record('service logs contain no sentinel birth inputs', leaks.length === 0,
            leaks.length ? `${leaks.length} line(s) matched ${LEAK_PATTERNS.filter(p => leaks.some(l => p.test(l))).map(String).join(', ')}` : '');
    }

    const failed = results.filter(r => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
    if (failed.length) console.log('failed:\n' + failed.map(r => `  - ${r.name}${r.detail ? ` (${r.detail})` : ''}`).join('\n'));
    return failed.length === 0;
}

runSmoke(process.argv[2] || process.env.SMOKE_BASE_URL)
    .then(ok => process.exit(ok ? 0 : 1), error => { console.error(`smoke aborted: ${error.message}`); process.exit(1); });
