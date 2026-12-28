// Synthetic privacy and transport regressions over actual createApp HTTP; no release artifacts are changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { initDatabase, closeDatabase } from '../src/db/sqlite.js';
import { LEAK_PATTERNS } from '../../deploy/smoke.mjs';

const listen = (app, host = '127.0.0.1') => new Promise((resolve, reject) => { const s = app.listen(0, host, error => error ? reject(error) : resolve(s)); s.once('error', reject); });
const close = s => new Promise(resolve => s.close(resolve));
const birth = { name: 'Smoke Sentinel Qzxw', day: 29, month: 3, year: 1963, hour: 14, gender: -1 };
const selection = { starId: 'tu_vi', palaceId: 'menh' };
const forbidden = /Smoke Sentinel|Qzxw|1963|PRIVATE_AST_SENTINEL|reviewerArtifact|sourceArtifact|chartId/i;
const post = (base, path, body) => fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('log sentinel recognizes synthetic birth and private markers without emitting them', () => {
    for (const sample of ['Smoke Sentinel Qzxw', '1963-03-29', 'day:29 month:3', 'hour:14', '"hour":14', '"chartId":"synthetic"', '"privateAST":{}', '"reviewerArtifact":{}', '"sourceArtifact":{}', 'PRIVATE_AST_SENTINEL', 'SYNTHETIC_REVIEWER_ARTIFACT', 'SYNTHETIC_SOURCE_ARTIFACT']) {
        assert.equal(LEAK_PATTERNS.some(pattern => pattern.test(sample)), true, 'synthetic marker detected');
    }
    assert.equal(LEAK_PATTERNS.some(pattern => pattern.test('POST /api/health 200')), false);
});

test('synthetic exceptions and invalid V3 requests expose neither inputs nor private error content', async () => {
    const logs = [], oldLog = console.log, oldError = console.error;
    console.log = (...args) => logs.push(args.join(' ')); console.error = (...args) => logs.push(args.join(' '));
    const injected = () => { throw new Error('PRIVATE_AST_SENTINEL Smoke Sentinel Qzxw 1963 reviewerArtifact sourceArtifact chartId'); };
    const server = await listen(createApp({ contextualRelease: { releasedCount: injected }, v3Release: { interpret: injected }, publicRateLimit: { limit: 100 } }));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
        for (const [path, body, status] of [
            ['/api/contextual-interpretations', birth, 500],
            ['/api/released-interpretations/v3', { input: birth, selection }, 500],
            ['/api/released-interpretations/v3', { input: birth, selection, sourceProfile: 'unsupported' }, 400],
            ['/api/released-interpretations/v3', { input: { ...birth, hour: null }, selection }, 400],
            ['/api/released-interpretations/v3', { input: birth, selection, extra: 'x'.repeat(9000) }, 400]
        ]) {
            const response = await post(base, path, body);
            assert.equal(response.status, status); assert.equal(response.headers.get('cache-control'), 'no-store');
            assert.equal(forbidden.test(await response.text()), false, 'response privacy');
        }
        assert.equal(forbidden.test(logs.join('\n')), false, 'application log privacy');
    } finally { await close(server); console.log = oldLog; console.error = oldError; }
});

test('standalone smoke CLI passes healthy service and detects leaks and command failures safely', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'smoke-sentinel-')), log = join(dir, 'service.log');
    const shellQuote = value => {
        if (process.platform === 'win32') {
            if (/[\"%!\r\n]/.test(value)) throw new Error('unsupported fixture command path');
            return `\"${value}\"`;
        }
        return `'${value.replaceAll("'", "'\\''")}'`;
    };
    const commandFor = path => `${shellQuote(process.execPath)} ${shellQuote(path)}`;
    const stderrScript = join(dir, 'stderr-leak.cjs'), failedScript = join(dir, 'stderr-failure.cjs');
    writeFileSync(stderrScript, "process.stdout.write('POST /api/charts/generate\\n'); process.stderr.write('Smoke Sentinel Qzxw');\n");
    writeFileSync(failedScript, "process.stderr.write('Smoke Sentinel Qzxw'); process.exitCode = 1;\n");
    const oldDb = process.env.SQLITE_PATH;
    process.env.SQLITE_PATH = join(dir, 'test.sqlite');
    initDatabase();
    // Pre-warm lazy V3 runtime before spawning smoke CLI so GET /api/health responds within smoke's 15s timeout.
    defaultV3Release.warm();
    const server = await listen(createApp({ publicRateLimit: { limit: 1000 } }));
    const times = [];
    server.on('request', () => times.push(performance.now()));
    const run = overrides => new Promise((resolve, reject) => {
        const child = spawn(process.execPath, ['../deploy/smoke.mjs', `http://127.0.0.1:${server.address().port}`], { cwd: new URL('..', import.meta.url), env: { ...process.env, SMOKE_LOG_COMMAND: '', SMOKE_LOG_FILE: log, SMOKE_REQUIRE_LOGS: '1', ...overrides }, stdio: ['ignore', 'pipe', 'pipe'] });
        let output = ''; child.stdout.on('data', c => output += c); child.stderr.on('data', c => output += c);
        child.on('error', reject); child.on('close', code => resolve({ code, output }));
    });
    try {
        writeFileSync(log, 'POST /api/charts/generate\n');
        const healthy = await run({});
        assert.equal(healthy.code, 0, 'healthy CLI exits successfully');
        assert.equal(/^FAIL  /m.test(healthy.output), false, 'healthy CLI checks pass');
        assert.equal(/PASS  V3 uncertain calendar withholds interpretations/.test(healthy.output), true, 'uncertain calendar check passed');
        assert.ok(times.length > 30 && times.at(-1) - times[0] >= 10000, 'request sequence is paced over time');
        writeFileSync(log, 'POST /api/charts/generate\nSmoke Sentinel Qzxw 1963-03-29 chartId=private\n');
        const result = await run({});
        assert.equal(result.code, 1); assert.equal(/FAIL  service logs contain no sentinel birth inputs/.test(result.output), true, 'leak was reported');
        assert.equal(/first line 2, category IDs [0-9,]+/.test(result.output), true, 'redacted leak location was reported');
        assert.equal(forbidden.test(result.output), false, 'CLI output privacy');
        const stderrLeak = await run({ SMOKE_LOG_FILE: '', SMOKE_LOG_COMMAND: commandFor(stderrScript) });
        assert.equal(stderrLeak.code, 1);
        assert.equal(/FAIL  service logs contain no sentinel birth inputs/.test(stderrLeak.output), true, 'successful command stderr leak was reported');
        assert.equal(forbidden.test(stderrLeak.output), false, 'successful command stderr privacy');
        const failedCommand = await run({ SMOKE_LOG_FILE: '', SMOKE_LOG_COMMAND: commandFor(failedScript) });
        assert.equal(failedCommand.code, 1); assert.equal(/FAIL  read service logs/.test(failedCommand.output), true, 'log command failure was reported');
        assert.equal(forbidden.test(failedCommand.output), false, 'command stderr privacy');
    } finally {
        await close(server); closeDatabase();
        if (oldDb === undefined) delete process.env.SQLITE_PATH; else process.env.SQLITE_PATH = oldDb;
        rmSync(dir, { recursive: true, force: true });
    }
});

const socketGet = (server, host, localAddress, headers = {}) => new Promise((resolve, reject) => {
    const req = http.get({ host, port: server.address().port, localAddress, path: '/api/health', headers, agent: false }, res => { res.resume(); res.on('end', () => resolve(res.statusCode)); });
    req.on('error', reject);
});
test('socket addresses own budgets; forwarding headers cannot split them, including health', async () => {
    const server = await listen(createApp({ publicRateLimit: { limit: 2, windowMs: 60000, trustProxy: true, proxyToken: 'forged' } }));
    try {
        const get = (local, headers) => socketGet(server, '127.0.0.1', local, headers);
        assert.equal(await get('127.0.0.1', { 'x-forwarded-for': ['1.1.1.1', '2.2.2.2'], 'x-numerology-proxy-token': 'forged' }), 200);
        assert.equal(await get('127.0.0.1', { forwarded: 'for=3.3.3.3', 'x-real-ip': '3.3.3.3' }), 200);
        assert.equal(await get('127.0.0.1', { 'x-forwarded-for': '4.4.4.4' }), 429);
        assert.equal(await get('127.0.0.2', { 'x-forwarded-for': '4.4.4.4' }), 200);
    } finally { await close(server); }
});
test('IPv6 loopback also ignores forwarded identities', async t => {
    let server;
    try { server = await listen(createApp({ publicRateLimit: { limit: 1, windowMs: 60000 } }), '::1'); }
    catch (error) { if (['EADDRNOTAVAIL', 'EAFNOSUPPORT'].includes(error.code)) return t.skip('IPv6 loopback unavailable'); throw error; }
    try {
        assert.equal(await socketGet(server, '::1', '::1', { 'x-forwarded-for': '1.1.1.1' }), 200);
        assert.equal(await socketGet(server, '::1', '::1', { 'x-forwarded-for': '2.2.2.2' }), 429);
    } finally { await close(server); }
});
