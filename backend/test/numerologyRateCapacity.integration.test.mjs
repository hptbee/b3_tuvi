// Real HTTP + production numerology router/limiter, deterministic clocks and synthetic proxy identities.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import cors from 'cors';
import router, { numerologyNoStore, numerologyErrorHandler } from '../src/routes/numerologyRoutes.js';
import { createNumerologyRateLimit } from '../src/http/numerologyRateLimit.js';
import { apiErrorHandler } from '../src/http/apiErrors.js';

const proxyToken = 'SYNTHETIC_PRIVATE_PROXY_TOKEN';
const limited = { ok: false, error: { code: 'RATE_LIMITED', message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ một lúc rồi thử lại.', fields: [] } };
async function fixture(limit = 2) {
    const state = { time: 0, buckets: new Map() }, app = express();
    app.use('/api', numerologyNoStore); app.use(cors());
    app.use('/api/numerology', createNumerologyRateLimit({ limit, maxKeys: 2, windowMs: 1000,
        trustProxy: true, proxyToken, buckets: state.buckets, now: () => state.time }));
    app.use(express.json({ limit: '256kb' })); app.use('/api/numerology', router);
    app.use('/api/numerology', numerologyErrorHandler); app.use(apiErrorHandler);
    const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
    return { state, async close() { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); },
        async request(client, url = '/profiles', init = {}, token = proxyToken) {
            const response = await fetch(`http://127.0.0.1:${server.address().port}/api/numerology${url}`, { ...init,
                headers: { 'x-forwarded-for': client, 'x-numerology-proxy-token': token, ...init.headers } });
            const body = response.status === 204 ? null : await response.json();
            assert.equal(response.headers.get('cache-control'), 'no-store'); return { response, body };
        } };
}
await test('real HTTP staggered expiry restores capacity and preserves active client budgets', async () => {
    const f = await fixture(); const original = console.log, logs = []; console.log = (...args) => logs.push(args.join(' '));
    try {
        assert.equal((await f.request('synthetic-a')).response.status, 200);
        f.state.time = 500; assert.equal((await f.request('synthetic-b')).response.status, 200);
        f.state.time = 1000; assert.equal((await f.request('synthetic-c')).response.status, 200);
        f.state.time = 1499; const blocked = await f.request('synthetic-d');
        assert.equal(blocked.response.status, 429); assert.deepEqual(blocked.body, limited);
        assert.equal(blocked.response.headers.get('ratelimit-limit'), '2');
        assert.equal(blocked.response.headers.get('ratelimit-remaining'), '0');
        assert.equal(blocked.response.headers.get('ratelimit-reset'), '2'); assert.equal(blocked.response.headers.get('retry-after'), '1');
        f.state.time = 1500;
        const calculated = await f.request('synthetic-d', '/calculate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ birthDate: { year: 1990, month: 6, day: 15 }, fullName: 'Nguyễn Văn An' }) });
        assert.equal(calculated.response.status, 200); assert.equal(calculated.body.ok, true);
        assert.equal(calculated.body.metrics.lifePath.value, 4);
        assert.deepEqual([...f.state.buckets.keys()], ['fwd:synthetic-c', 'fwd:synthetic-d']);
        assert.equal((await f.request('synthetic-c')).response.status, 200);
        assert.equal((await f.request('synthetic-c')).response.status, 429);
        assert.equal(f.state.buckets.get('fwd:synthetic-d').count, 1);
        assert.ok(logs.every(line => line === 'GET /api/numerology/profiles'));
    } finally { console.log = original; await f.close(); }
});
await test('HTTP proxy spoofing, saturation, preflight and forward recovery preserve envelopes and privacy', async () => {
    const f = await fixture(1), original = console.log, logs = []; console.log = (...args) => logs.push(args.join(' '));
    try {
        assert.equal((await f.request('spoof-a', '/profiles', {}, 'wrong')).response.status, 200);
        assert.equal((await f.request('spoof-b', '/profiles', {}, 'wrong')).response.status, 429);
        assert.equal((await f.request('left, verified-right')).response.status, 200);
        assert.equal((await f.request('different-left, verified-right')).response.status, 429);
        for (const client of ['new-client', 'x'.repeat(81)]) {
            const denied = await f.request(client, '/meanings/lifePath/4?token=SYNTHETIC_PRIVATE');
            assert.equal(denied.response.status, 429); assert.deepEqual(denied.body, limited);
            assert.equal(f.state.buckets.size, 2);
        }
        const before = structuredClone([...f.state.buckets]);
        const preflight = await f.request('options', '/calculate', { method: 'OPTIONS', headers: { Origin: 'https://example.com', 'Access-Control-Request-Method': 'POST' } });
        assert.equal(preflight.response.status, 204); assert.equal(preflight.response.headers.get('access-control-allow-origin'), '*');
        assert.deepEqual([...f.state.buckets], before);
        f.state.time = 1000000; const recovered = await f.request('new-client', '/meanings/lifePath/4');
        assert.equal(recovered.response.status, 200); assert.equal(recovered.body.ok, true);
        assert.equal(f.state.buckets.size, 1);
        assert.doesNotMatch(logs.join(' '), /SYNTHETIC_PRIVATE|spoof|verified-right|new-client|token=|1990|Nguyễn/);
    } finally { console.log = original; await f.close(); }
});
await test('invalid injected clock fails closed through existing numerology JSON error handling', async () => {
    const f = await fixture(), original = console.error, logs = []; console.error = (...args) => logs.push(args.join(' '));
    try {
        f.state.time = NaN; const failed = await f.request('client');
        assert.equal(failed.response.status, 500); assert.equal(failed.body.ok, false);
        assert.equal(failed.body.error.code, 'CALCULATION_FAILED'); assert.equal(f.state.buckets.size, 0);
        assert.deepEqual(logs, ['Numerology calculation failed']);
        f.state.time = 0; assert.equal((await f.request('client')).response.status, 200);
    } finally { console.error = original; await f.close(); }
});
