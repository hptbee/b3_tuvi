// Synthetic deterministic storage/clock/proxy regressions; no production load or domain goldens.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNumerologyRateLimit, numerologyClientKey } from '../src/http/numerologyRateLimit.js';

const request = (key = 'client', headers = {}, method = 'GET') => ({ method,
    originalUrl: '/api/numerology/profiles?token=SYNTHETIC_PRIVATE', socket: { remoteAddress: key }, get: name => headers[name] });
function invoke(limiter, key, headers, method) {
    const result = { accepted: false, headers: {}, set(k, v) { this.headers[k] = v; },
        status(v) { this.statusCode = v; return this; }, json(v) { this.body = v; return this; } };
    limiter(request(key, headers, method), result, () => { result.accepted = true; }); return result;
}
const originalLog = console.log;
console.log = () => {};
try {
    await test('4096-key capacity and 10000 unique denials preserve every active budget', () => {
        const buckets = new Map(), limiter = createNumerologyRateLimit({ buckets, now: () => 0, limit: 2 });
        for (let i = 0; i < 4096; i++) assert.equal(invoke(limiter, `client-${i}`).accepted, true);
        for (let i = 0; i < 10000; i++) {
            const denied = invoke(limiter, `denied-${i}`);
            assert.equal(denied.statusCode, 429); assert.equal(denied.headers['RateLimit-Remaining'], '0');
            assert.equal(denied.headers['Retry-After'], '1');
        }
        assert.equal(buckets.size, 4096);
        assert.ok([...buckets.values()].every(bucket => bucket.count === 1));
        assert.equal(invoke(limiter, 'client-0').accepted, true);
        assert.equal(invoke(limiter, 'client-0').statusCode, 429);
        assert.equal(buckets.get('direct:client-0').count, 3);
    });
    for (const offset of [999, 1000, 1001]) await test(`expiration boundary at ${offset}ms`, () => {
        let time = 0; const buckets = new Map(), limiter = createNumerologyRateLimit({ now: () => time, buckets, maxKeys: 1, windowMs: 1000, limit: 2 });
        assert.equal(invoke(limiter, 'a').accepted, true); time = offset;
        assert.equal(invoke(limiter, 'b').accepted, offset >= 1000);
        assert.equal(buckets.size, 1);
        assert.equal(buckets.has('direct:a'), offset < 1000);
    });
    await test('staggered expirations reclaim capacity exactly, not at the next polling tick', () => {
        let time = 0; const buckets = new Map(), limiter = createNumerologyRateLimit({ now: () => time, buckets, maxKeys: 2, windowMs: 1000 });
        invoke(limiter, 'a'); time = 500; invoke(limiter, 'b'); time = 1000; invoke(limiter, 'c');
        time = 1500; assert.equal(invoke(limiter, 'd').accepted, true);
        assert.deepEqual([...buckets.keys()], ['direct:c', 'direct:d']);
        assert.equal(buckets.get('direct:c').count, 1); assert.equal(buckets.get('direct:d').resetAt, 2500);
    });
    await test('100 saturation/recovery cycles never evict active entries or exceed capacity', () => {
        let time = 0; const buckets = new Map(), limiter = createNumerologyRateLimit({ now: () => time, buckets, maxKeys: 8, limit: 2, windowMs: 1000 });
        for (let cycle = 0; cycle < 100; cycle++) {
            time = cycle * 1000;
            for (let i = 0; i < 8; i++) assert.equal(invoke(limiter, `${cycle}-${i}`).accepted, true);
            for (let i = 0; i < 20; i++) assert.equal(invoke(limiter, `denied-${cycle}-${i}`).statusCode, 429);
            assert.equal(buckets.size, 8); assert.ok([...buckets.values()].every(b => b.count === 1));
        }
    });
    await test('operation counts bound live cleanup and charge each expired entry once', () => {
        class ObservedMap extends Map {
            visits = 0;
            *[Symbol.iterator]() { for (const entry of super[Symbol.iterator]()) { this.visits++; yield entry; } }
        }
        let time = 0; const buckets = new ObservedMap(), limiter = createNumerologyRateLimit({ now: () => time, buckets });
        for (let i = 0; i < 4096; i++) invoke(limiter, `client-${i}`);
        buckets.visits = 0;
        for (let second = 1; second <= 24; second++) { time = second * 1000; invoke(limiter, 'overflow'); }
        assert.equal(buckets.visits, 24, 'one live-entry inspection instead of 98304 full-scan visits');
        const before = buckets.visits;
        for (let i = 0; i < 10000; i++) invoke(limiter, `overflow-${i}`);
        assert.equal(buckets.visits - before, 10000); assert.equal(buckets.size, 4096);
        const beforeExpiry = buckets.visits; time = 60000;
        assert.equal(invoke(limiter, 'after-expiry').accepted, true);
        assert.equal(buckets.visits - beforeExpiry, 4096); assert.equal(buckets.size, 1);
        for (let i = 0; i < 100; i++) invoke(limiter, 'after-expiry');
        assert.equal(buckets.visits - beforeExpiry, 4196, 'no repeated traversal of removed entries');
    });
    await test('2000 deterministic requests agree with an independent full-scan fixed-window model', () => {
        let wall = 0, logical = 0; const buckets = new Map(), model = new Map();
        const limiter = createNumerologyRateLimit({ now: () => wall, buckets, maxKeys: 16, windowMs: 20, limit: 3 });
        for (let i = 0; i < 2000; i++) {
            wall = i % 37 === 0 ? Math.max(0, wall - 10) : wall + i % 3; logical = Math.max(logical, wall);
            const name = `client-${i * 17 % 43}`, key = `direct:${name}`;
            for (const [k, b] of model) if (b.resetAt <= logical) model.delete(k);
            let expected = false, b = model.get(key);
            if (!b && model.size < 16) { b = { count: 0, resetAt: logical + 20 }; model.set(key, b); }
            if (b) { b.count = Math.min(b.count + 1, 4); expected = b.count <= 3; }
            const result = invoke(limiter, name);
            assert.equal(result.accepted, expected, `request ${i}`);
            assert.deepEqual([...buckets].sort(), [...model].sort()); assert.ok(buckets.size <= 16);
        }
    });
    await test('clock rollback does not reorder deadlines, reset windows or mint quota', () => {
        let time = 1000; const buckets = new Map(), limiter = createNumerologyRateLimit({ now: () => time, buckets, maxKeys: 2, limit: 1, windowMs: 1000 });
        invoke(limiter, 'a'); time = 500; invoke(limiter, 'b');
        assert.deepEqual([...buckets.values()].map(b => b.resetAt), [2000, 2000]);
        assert.equal(invoke(limiter, 'a').statusCode, 429); assert.equal(invoke(limiter, 'new').statusCode, 429);
        time = 1999; assert.equal(invoke(limiter, 'new').statusCode, 429);
        time = 2000; assert.equal(invoke(limiter, 'new').accepted, true); assert.equal(buckets.size, 1);
    });
    await test('large forward jump expires capacity once; rollback remains conservative', () => {
        let time = 0; const buckets = new Map(), limiter = createNumerologyRateLimit({ now: () => time, buckets, maxKeys: 1, limit: 1 });
        invoke(limiter, 'a'); time = 1e12; assert.equal(invoke(limiter, 'b').accepted, true);
        time = 1; assert.equal(invoke(limiter, 'c').statusCode, 429); assert.equal(buckets.size, 1);
        assert.equal(buckets.has('direct:b'), true);
    });
    await test('legacy overflow retry cadence and active window headers remain exact', () => {
        let time = 0; const limiter = createNumerologyRateLimit({ now: () => time, maxKeys: 2, limit: 2, windowMs: 60000 });
        invoke(limiter, 'a'); invoke(limiter, 'b');
        for (const [instant, reset] of [[0, '1'], [500, '1'], [1000, '2'], [1999, '2'], [2000, '3']]) {
            time = instant; const denied = invoke(limiter, 'overflow');
            assert.equal(denied.statusCode, 429); assert.equal(denied.headers['RateLimit-Reset'], reset);
            assert.equal(denied.headers['RateLimit-Limit'], '2'); assert.equal(denied.headers['RateLimit-Remaining'], '0');
            assert.equal(denied.headers['Retry-After'], '1');
            assert.deepEqual(denied.body, { ok: false, error: { code: 'RATE_LIMITED', message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ một lúc rồi thử lại.', fields: [] } });
        }
        const allowed = invoke(limiter, 'a'); assert.equal(allowed.accepted, true); assert.equal(allowed.headers['RateLimit-Reset'], '60');
        assert.equal(invoke(limiter, 'a').headers['Retry-After'], '58');
    });
    for (const value of [NaN, Infinity, -1, 1.5, 2 ** 53, '1000', null]) await test(`invalid clock fails without allocation: ${String(value)}`, () => {
        const buckets = new Map(), limiter = createNumerologyRateLimit({ now: () => value, buckets });
        assert.throws(() => invoke(limiter, 'a'), RangeError); assert.equal(buckets.size, 0);
    });
    await test('invalid clock callback and nonempty/non-Map storage fail at construction', () => {
        for (const buckets of [null, {}, new Map([['untrusted', { resetAt: 0, count: 0 }]])]) assert.throws(() => createNumerologyRateLimit({ buckets }), TypeError);
        assert.throws(() => createNumerologyRateLimit({ now: 1 }), TypeError);
    });
    await test('invalid numeric configuration retains default fallback and empty configuration works', () => {
        for (const bad of [0, -1, 1.2, '2', NaN, Infinity, 2 ** 53, 1e99, null]) {
            const limiter = createNumerologyRateLimit({ limit: bad, windowMs: bad, maxKeys: bad, now: () => 0 });
            const result = invoke(limiter, 'a'); assert.equal(result.accepted, true);
            assert.equal(result.headers['RateLimit-Limit'], '120'); assert.equal(result.headers['RateLimit-Reset'], '60');
        }
        assert.equal(invoke(createNumerologyRateLimit({}), 'a').accepted, true);
    });
    await test('unsafe integer budgets cannot turn overflow into an uncounted admission', () => {
        for (const limit of [2 ** 53, 1e99]) {
            const limiter = createNumerologyRateLimit({ limit, maxKeys: 1, now: () => 0 });
            assert.equal(invoke(limiter, 'a').accepted, true);
            const blocked = invoke(limiter, 'b'); assert.equal(blocked.statusCode, 429);
            assert.equal(blocked.headers['RateLimit-Limit'], '120');
        }
    });
    await test('proxy authorization and rightmost nonempty identity contract stays unchanged', () => {
        const key = (forwarded, token, cfg = { trustProxy: true, proxyToken: 'secret' }) => numerologyClientKey(request('socket', { 'x-forwarded-for': forwarded, 'x-numerology-proxy-token': token }), cfg);
        assert.equal(key('spoofed, trusted-rightmost', 'secret'), 'fwd:trusted-rightmost');
        for (const token of [undefined, '', 'secrex', 'too-long-token', 'sècret']) assert.equal(key('spoofed', token), 'direct:socket');
        assert.equal(key('spoofed', '', { trustProxy: true, proxyToken: '' }), 'direct:socket');
        assert.equal(key('spoofed', 'secret', { trustProxy: false, proxyToken: 'secret' }), 'direct:socket');
        for (const forwarded of [undefined, [], {}, '', ', ,', 'x'.repeat(81), 'x'.repeat(100000)]) assert.equal(key(forwarded, 'secret'), 'direct:socket');
        assert.equal(key('left, , right, ', 'secret'), 'fwd:right');
        assert.equal(numerologyClientKey({ socket: {}, get: () => undefined }, { trustProxy: true, proxyToken: 'secret' }), 'direct:unknown');
    });
    await test('missing socket addresses share one direct budget and OPTIONS bypasses clock/storage', () => {
        const directBuckets = new Map(), limiter = createNumerologyRateLimit({ limit: 1, buckets: directBuckets });
        assert.equal(invoke(limiter, null, { 'x-forwarded-for': 'spoof-a' }).accepted, true);
        assert.equal(invoke(limiter, null, { 'x-forwarded-for': 'spoof-b' }).statusCode, 429);
        assert.deepEqual([...directBuckets.keys()], ['direct:unknown']);
        const buckets = new Map(), bypass = createNumerologyRateLimit({ buckets, now: () => { throw new Error('must not inspect clock'); } });
        const response = invoke(bypass, 'options', {}, 'OPTIONS'); assert.equal(response.accepted, true);
        assert.deepEqual(response.headers, {}); assert.equal(buckets.size, 0);
    });
} finally { console.log = originalLog; }
