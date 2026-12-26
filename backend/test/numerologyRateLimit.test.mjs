import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createNumerologyRateLimit, numerologyClientKey } from '../src/http/numerologyRateLimit.js';

function request(forwarded, token, address = '10.1.1.1') {
    return {
        method: 'POST',
        path: '/api/numerology/calculate',
        url: '/api/numerology/calculate',
        socket: { remoteAddress: address },
        get(name) {
            const header = name.toLowerCase();
            if (header === 'x-forwarded-for') return forwarded;
            if (header === 'x-numerology-proxy-token') return token;
            return undefined;
        }
    };
}
function response() {
    const headers = {};
    return {
        headers,
        set(name, value) { headers[name] = value; },
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; }
    };
}

const direct = numerologyClientKey(request('1.1.1.1, 2.2.2.2', 'secret'), { trustProxy: false, proxyToken: 'secret' });
assert.equal(direct, 'direct:10.1.1.1');
assert.equal(numerologyClientKey(request('1.1.1.1, 2.2.2.2', 'nope'), { trustProxy: true, proxyToken: 'secret' }), 'direct:10.1.1.1');
assert.equal(numerologyClientKey(request('1.1.1.1, 2.2.2.2', 'secret'), { trustProxy: true, proxyToken: 'secret' }), 'fwd:2.2.2.2');
assert.equal(numerologyClientKey(request('spoofed', 'secret'), { trustProxy: true, proxyToken: 'secret' }), 'fwd:spoofed');
assert.equal(numerologyClientKey(request('', 'secret'), { trustProxy: true, proxyToken: 'secret' }), 'direct:10.1.1.1');
assert.equal(numerologyClientKey({ get: () => undefined, socket: {} }, { trustProxy: true, proxyToken: 'secret' }), 'direct:unknown');
assert.equal(numerologyClientKey(request('x'.repeat(81), 'secret'), { trustProxy: true, proxyToken: 'secret' }), 'direct:10.1.1.1');

// Adversarial proxy-spoofing regressions (P7B-T004A)
const proxySecret = 'proxy-secret-token';
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', proxySecret, '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'fwd:203.0.113.7'
);
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7 ', proxySecret, '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'fwd:203.0.113.7'
);
// Invalid (same-length), wrong-length (shorter/longer), missing, and empty configured proxyToken
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', 'proxy-secret-tokem', '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'direct:10.9.9.9'
);
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', 'short', '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'direct:10.9.9.9'
);
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', `${proxySecret}-extra`, '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'direct:10.9.9.9'
);
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', undefined, '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'direct:10.9.9.9'
);
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', '', '10.9.9.9'), { trustProxy: true, proxyToken: '' }),
    'direct:10.9.9.9'
);
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', proxySecret, '10.9.9.9'), { trustProxy: true, proxyToken: '' }),
    'direct:10.9.9.9'
);
// trustProxy: false ignores both valid token and x-forwarded-for
assert.equal(
    numerologyClientKey(request('spoofed-a, 203.0.113.7', proxySecret, '10.9.9.9'), { trustProxy: false, proxyToken: proxySecret }),
    'direct:10.9.9.9'
);
// Overlong (> 80 chars) rightmost hop falls back strictly to direct socket
assert.equal(
    numerologyClientKey(request(`spoofed-a, ${'x'.repeat(81)}`, proxySecret, '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
    'direct:10.9.9.9'
);
// Empty/whitespace-only (and comma-only) x-forwarded-for falls back strictly to direct socket
for (const blankXff of ['', '   ', '\t', ' ,  , ']) {
    assert.equal(
        numerologyClientKey(request(blankXff, proxySecret, '10.9.9.9'), { trustProxy: true, proxyToken: proxySecret }),
        'direct:10.9.9.9'
    );
}
// Rotating leftmost spoofed IPs share the rightmost-hop bucket and hit HTTP 429 RATE_LIMITED
const spoofBuckets = new Map();
const spoofLimit = createNumerologyRateLimit({
    limit: 2,
    windowMs: 1_000,
    trustProxy: true,
    proxyToken: proxySecret,
    now: () => 5_000,
    buckets: spoofBuckets
});
for (const [index, forwarded] of ['spoofed-1, 203.0.113.7', 'spoofed-2, 203.0.113.7', 'spoofed-3, 203.0.113.7'].entries()) {
    const res = response();
    let passed = false;
    spoofLimit(request(forwarded, proxySecret, `10.9.0.${index}`), res, () => { passed = true; });
    assert.equal(passed, index < 2);
    if (index >= 2) {
        assert.equal(res.statusCode, 429);
        assert.equal(res.body.error.code, 'RATE_LIMITED');
        assert.equal(res.headers['RateLimit-Remaining'], '0');
        assert.equal(res.headers['Retry-After'], '1');
    }
}
assert.equal(spoofBuckets.size, 1);
assert.equal(spoofBuckets.has('fwd:203.0.113.7'), true);
assert.equal(spoofBuckets.get('fwd:203.0.113.7').count, 3);
const fallback = createNumerologyRateLimit({ limit: 0, windowMs: -1, now: () => 5 });
let fallbackPassed = false;
fallback(request('', ''), response(), () => { fallbackPassed = true; });
assert.equal(fallbackPassed, true);
const crowded = new Map();
const crowdedLimit = createNumerologyRateLimit({ limit: 1, windowMs: 10, now: () => 50, buckets: crowded });
for (let index = 0; index < 10_000; index += 1) {
    const reply = response();
    let accepted = false;
    crowdedLimit(request('', '', `10.0.0.${index}`), reply, () => { accepted = true; });
    assert.equal(accepted, index < 4096);
    if (index >= 4096) {
        assert.equal(reply.statusCode, 429);
        assert.equal(reply.body.error.code, 'RATE_LIMITED');
        assert.equal(reply.headers['RateLimit-Remaining'], '0');
        assert.equal(reply.headers['Retry-After'], '1');
    }
}
assert.equal(crowded.size, 4096);
const activeReply = response();
crowdedLimit(request('', '', '10.0.0.0'), activeReply, () => assert.fail('active key must not be evicted'));
assert.equal(activeReply.statusCode, 429);
assert.equal(crowded.get('direct:10.0.0.0').count, 2);

let scannedEntries = 0;
class ObservedMap extends Map {
    *[Symbol.iterator]() {
        for (const entry of super[Symbol.iterator]()) { scannedEntries += 1; yield entry; }
    }
}
const bounded = new ObservedMap();
let boundedNow = 0;
const boundedLimit = createNumerologyRateLimit({ maxKeys: 2, limit: 1, windowMs: 2000, now: () => boundedNow, buckets: bounded });
boundedLimit(request('', '', 'first'), response(), () => {});
boundedLimit(request('', '', 'second'), response(), () => {});
for (let index = 0; index < 1000; index += 1) {
    boundedLimit(request('', '', `denied-${index}`), response(), () => assert.fail('overflow must fail closed'));
}
assert.equal(bounded.size, 2);
assert.ok(scannedEntries <= 1002, 'denied traffic inspects at most one live bucket per request');
const visitsBeforeBoundary = scannedEntries;
boundedNow = 1000;
boundedLimit(request('', '', 'third'), response(), () => assert.fail('live budgets must remain'));
assert.ok(scannedEntries - visitsBeforeBoundary <= 1);
boundedNow = 2000;
let recovered = false;
boundedLimit(request('', '', 'third'), response(), () => { recovered = true; });
assert.equal(recovered, true);
assert.equal(bounded.size, 1);
assert.ok(scannedEntries - visitsBeforeBoundary <= 3);
const invalidCapacity = new Map();
createNumerologyRateLimit({ maxKeys: -1, buckets: invalidCapacity })(request('', ''), response(), () => {});
assert.equal(invalidCapacity.size, 1);
const expiring = new Map();
let expiringNow = 0;
const expiringLimit = createNumerologyRateLimit({ limit: 1, windowMs: 10, now: () => expiringNow, buckets: expiring });
for (let index = 0; index < 4097; index += 1) expiringLimit(request('', '', `10.8.0.${index}`), response(), () => {});
expiringNow = 20;
expiringLimit(request('', '', '10.8.1.1'), response(), () => {});
assert.ok(expiring.size < 10);

let clock = 1_000;
const buckets = new Map();
const limit = createNumerologyRateLimit({ limit: 2, windowMs: 1_000, trustProxy: false, now: () => clock, buckets });
const seen = [];
const run = forwarded => {
    const res = response();
    let passed = false;
    limit(request(forwarded, 'secret'), res, () => { passed = true; });
    seen.push({ passed, status: res.statusCode, retry: res.headers['Retry-After'], body: res.body });
};
run('203.0.113.5');
run('198.51.100.9');
run('203.0.113.5');
assert.equal(seen[0].passed, true);
assert.equal(seen[1].passed, true);
assert.equal(seen[2].passed, false);
assert.equal(seen[2].status, 429);
assert.equal(seen[2].retry, '1');
assert.equal(seen[2].body.error.code, 'RATE_LIMITED');
assert.equal(JSON.stringify(seen[2].body).includes('203.0.113.5'), false);
clock = 2_000;
run('203.0.113.5');
assert.equal(seen[3].passed, true);

const options = response();
let optionsPassed = false;
limit({ method: 'OPTIONS', get: () => undefined, socket: { remoteAddress: '10.1.1.1' } }, options, () => { optionsPassed = true; });
assert.equal(optionsPassed, true);

process.env.SQLITE_PATH = path.join(mkdtempSync(path.join(os.tmpdir(), 'numerology-rate-')), 'tuvi.sqlite');
process.env.NUMEROLOGY_RATE_LIMIT = '2';
process.env.NUMEROLOGY_RATE_WINDOW_MS = '60000';
process.env.NUMEROLOGY_TRUST_PROXY = '0';
const { initDatabase } = await import('../src/db/sqlite.js');
const { createApp } = await import('../src/app.js');
initDatabase();
// Keep exact Retry-After assertions independent of real chart/CI latency.
const wallClock = mock.method(Date, 'now', () => clock);
const server = await new Promise(resolve => {
    const instance = createApp().listen(0, '127.0.0.1', () => resolve(instance));
});
const base = `http://127.0.0.1:${server.address().port}`;
const logs = [];
const original = console.log;
console.log = (...args) => logs.push(args.join(' '));
try {
    const body = birthDate => JSON.stringify({ birthDate, fullName: 'Nguyễn Văn An' });
    const first = await fetch(`${base}/api/numerology/calculate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.8' }, body: body({ year: 1990, month: 6, day: 15 })
    });
    const second = await fetch(`${base}/api/numerology/profiles`, { headers: { 'X-Forwarded-For': '198.51.100.8' } });
    const blocked = await fetch(`${base}/api/numerology/meanings/lifePath/4`, { headers: { 'X-Forwarded-For': '192.0.2.8' } });
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('cache-control'), 'no-store');
    assert.equal(second.status, 200);
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get('cache-control'), 'no-store');
    assert.equal(blocked.headers.get('retry-after'), '60');
    assert.equal((await blocked.json()).error.code, 'RATE_LIMITED');
    clock += 1000;
    const later = await fetch(`${base}/api/numerology/profiles`);
    assert.equal(later.status, 429);
    assert.equal(later.headers.get('retry-after'), '59');
    clock += 59000;
    assert.equal((await fetch(`${base}/api/numerology/profiles`)).status, 200);
    const chart = await fetch(`${base}/api/charts/generate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 })
    });
    assert.equal(chart.status, 200);
    assert.equal(logs.some(line => line.includes('429') || line.includes('Nguyễn') || line.includes('1990')), false);
    assert.ok(logs.some(line => line === 'GET /api/numerology/meanings/:metricId/:value'));
} finally {
    console.log = original;
    wallClock.mock.restore();
    await new Promise(resolve => server.close(resolve));
}
console.log('numerology rate limit: shared socket key, proxy token, reset and HTTP 429 passed');
