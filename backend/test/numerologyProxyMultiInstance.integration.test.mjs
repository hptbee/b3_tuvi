import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';

// Explicit opt-in: no external proxy, root permissions, or production service.
// A real nginx binary must be supplied; skipping is not deployment evidence.
const nginx = process.env.NUMEROLOGY_NGINX_BINARY;
const backendMode = process.env.NUMEROLOGY_PROXY_BACKEND_MODE || 'listener';

async function reservePort() {
    const socket = createServer();
    await new Promise((resolve, reject) => socket.once('error', reject).listen(0, '127.0.0.1', resolve));
    const port = socket.address().port;
    await new Promise(resolve => socket.close(resolve));
    return port;
}
async function ready(url, child) {
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
        if (child.spawnError) throw child.spawnError;
        if (child.signalCode !== null) throw new Error(`process exited before readiness: ${child.signalCode}`);
        if (child.exitCode !== null) throw new Error(`process exited before readiness: ${child.exitCode}`);
        try { if ((await fetch(url, { signal: AbortSignal.timeout(1500) })).ok) return; } catch { /* retry startup */ }
        await delay(200);
    }
    throw new Error('local server readiness timeout');
}
async function stop(child) {
    if (!child || child.spawnError || child.exitCode !== null || child.signalCode !== null) return;
    const done = new Promise(resolve => child.once('exit', resolve));
    child.kill('SIGTERM');
    await Promise.race([done, delay(3000)]);
    if (child.exitCode === null && child.signalCode === null) { child.kill('SIGKILL'); await done; }
}

test(`local nginx shares a rate budget across two independent ${backendMode === 'process' ? 'backend processes' : 'application listeners'}`, { skip: !nginx, timeout: 300_000 }, async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'num-proxy-'));
    const backends = [];
    let proxy;
    let log = '';
    const originalLog = console.log;
    const envKeys = ['NUMEROLOGY_RATE_LIMIT', 'NUMEROLOGY_RATE_WINDOW_MS', 'NUMEROLOGY_TRUST_PROXY', 'NUMEROLOGY_PROXY_TOKEN'];
    const previousEnv = Object.fromEntries(envKeys.map(key => [key, process.env[key]]));
    const stopBackends = async () => {
        if (backendMode === 'process') await Promise.all(backends.map(child => stop(child)));
        else await Promise.all(backends.map(server => new Promise(resolve => server.close(resolve))));
        backends.length = 0;
    };
    try {
        if (!['listener', 'process'].includes(backendMode)) throw new TypeError('Unknown NUMEROLOGY_PROXY_BACKEND_MODE');
        const ports = await Promise.all([reservePort(), reservePort(), reservePort()]);
        assert.equal(new Set(ports).size, 3);
        const [firstPort, secondPort, proxyPort] = ports;
        const secret = 'local-proxy-only-token';
        console.log = (...args) => { log += `${args.join(' ')}\n`; };
        process.env.NUMEROLOGY_RATE_LIMIT = '2';
        process.env.NUMEROLOGY_RATE_WINDOW_MS = '60000';
        process.env.NUMEROLOGY_TRUST_PROXY = '1';
        process.env.NUMEROLOGY_PROXY_TOKEN = secret;
        const { createApp } = backendMode === 'listener' ? await import('../src/app.js') : {};
        const startBackend = async port => {
            if (backendMode === 'process') {
                const child = spawn(process.execPath, ['server.js'], {
                    cwd: new URL('../', import.meta.url),
                    env: { ...process.env, PORT: String(port), SQLITE_PATH: path.join(dir, `db-${port}.sqlite`) },
                    stdio: ['ignore', 'pipe', 'pipe']
                });
                backends.push(child);
                child.once('error', error => { child.spawnError = error; });
                child.stdout.on('data', chunk => { log += chunk; });
                child.stderr.on('data', chunk => { log += chunk; });
                await ready(`http://127.0.0.1:${port}/api/health`, child);
                return child;
            }
            const instance = createApp();
            const server = await new Promise((resolve, reject) => {
                const listener = instance.listen(port, '127.0.0.1', () => resolve(listener));
                listener.once('error', reject);
            });
            backends.push(server);
            return server;
        };
        const config = path.join(dir, 'nginx.conf');
        writeFileSync(config, `worker_processes 1; daemon off; master_process off;
    error_log ${dir}/error.log notice; pid ${dir}/nginx.pid;
    events { worker_connections 256; }
    http {
      access_log off;
      limit_req_zone $binary_remote_addr zone=num:1m rate=1r/m;
      upstream num_app { server 127.0.0.1:${firstPort}; server 127.0.0.1:${secondPort}; }
      server { listen 127.0.0.1:${proxyPort};
        location /api/numerology/ {
          limit_req zone=num burst=3 nodelay; limit_req_status 429; error_page 429 = @limited;
          proxy_set_header X-Numerology-Proxy-Token "${secret}";
          proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
          proxy_hide_header Cache-Control; add_header Cache-Control "no-store" always;
          add_header X-Test-Upstream $upstream_addr always;
          proxy_pass http://num_app;
        }
        location @limited {
          default_type application/json; add_header Cache-Control "no-store" always; add_header Retry-After "60" always;
          return 429 '{"ok":false,"error":{"code":"RATE_LIMITED","message":"Rate limited","fields":[]}}';
        }
        location = /health { return 200 "ready"; }
      }
    }`);
        const launchProxy = async () => {
            const child = spawn(nginx, ['-p', `${dir}/`, '-c', config], { stdio: ['ignore', 'ignore', 'pipe'] });
            proxy = child; // Keep a cleanup handle even if readiness fails.
            child.once('error', error => { child.spawnError = error; });
            child.stderr.on('data', chunk => { log += chunk; });
            await ready(`http://127.0.0.1:${proxyPort}/health`, child);
            return child;
        };
        const call = (origin, index) => fetch(`${origin}/api/numerology/profiles`, { headers: {
            'X-Forwarded-For': `198.51.100.${index + 1}`,
            'X-Numerology-Proxy-Token': 'spoofed-client-token'
        } });
        await startBackend(firstPort);
        await startBackend(secondPort);
        // Without the proxy token, different forged forwarded headers use the
        // same socket budget independently in each application instance.
        for (const port of [firstPort, secondPort]) {
            const direct = `http://127.0.0.1:${port}`;
            const calculation = await fetch(`${direct}/api/numerology/calculate`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.1', 'X-Numerology-Proxy-Token': 'spoofed-client-token' },
                body: JSON.stringify({ birthDate: { year: 1990, month: 6, day: 15 }, fullName: 'Nguyễn Văn An' })
            });
            assert.equal(calculation.status, 200);
            assert.equal((await call(direct, 1)).status, 200);
            const denied = await call(direct, 2);
            assert.equal(denied.status, 429);
            assert.ok(Number(denied.headers.get('retry-after')) > 0);
            assert.equal(denied.headers.get('cache-control'), 'no-store');
            assert.equal((await denied.json()).error.code, 'RATE_LIMITED');
        }
        proxy = await launchProxy();
        const proxied = `http://127.0.0.1:${proxyPort}`;
        const allowed = [];
        for (let i = 0; i < 4; i++) allowed.push(await call(proxied, i));
        assert.deepEqual(allowed.map(response => response.status), [200, 200, 200, 200]);
        assert.equal(new Set(allowed.map(response => response.headers.get('x-test-upstream'))).size, 2);
        // App trusts the overwritten token but keys on the proxy-appended
        // address, not the attacker-controlled left-hand X-Forwarded-For.
        assert.deepEqual(allowed.map(response => response.headers.get('ratelimit-remaining')).sort(), ['0', '0', '1', '1']);
        const denied = await call(proxied, 4);
        assert.equal(denied.status, 429);
        assert.equal(denied.headers.get('retry-after'), '60');
        assert.equal(denied.headers.get('cache-control'), 'no-store');
        assert.equal((await denied.json()).error.code, 'RATE_LIMITED');
        // Restart nginx to reset its disposable shared zone, then race requests
        // through a single edge budget. Backend windows are reset separately.
        await stop(proxy); proxy = undefined;
        await stopBackends();
        await startBackend(firstPort);
        await startBackend(secondPort);
        proxy = await launchProxy();
        const raced = await Promise.all(Array.from({ length: 20 }, (_, i) => call(proxied, i)));
        assert.equal(raced.filter(response => response.status === 200).length, 4);
        assert.equal(raced.filter(response => response.status === 429).length, 16);
        assert.ok(raced.filter(response => response.status === 429).every(response => response.headers.get('retry-after') === '60' && response.headers.get('cache-control') === 'no-store'));
        assert.equal(log.includes(secret), false);
        assert.equal(log.includes('198.51.100.'), false);
        assert.equal(log.includes('Nguyễn'), false);
        assert.equal(log.includes('1990'), false);
    } finally {
        console.log = originalLog;
        await stop(proxy);
        await stopBackends();
        for (const key of envKeys) {
            if (previousEnv[key] === undefined) delete process.env[key];
            else process.env[key] = previousEnv[key];
        }
        // Retain diagnostic details only while an assertion is being investigated;
        // never print the proxy token or personal request data.
        if (process.env.NUMEROLOGY_KEEP_PROXY_LOG === '1') {
            try { console.error(readFileSync(path.join(dir, 'error.log'), 'utf8')); } catch { /* no proxy log was created */ }
        }
        rmSync(dir, { recursive: true, force: true });
    }
});
