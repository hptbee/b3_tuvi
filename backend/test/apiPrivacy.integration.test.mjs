// Synthetic privacy attacks + real application HTTP/cache/envelope regressions. No domain goldens.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import { apiErrorHandler } from '../src/http/apiErrors.js';
import { numerologyNoStore } from '../src/routes/numerologyRoutes.js';

const dir = mkdtempSync(path.join(os.tmpdir(), 'api-privacy-'));
process.env.SQLITE_PATH = path.join(dir, 'tuvi.sqlite');
process.env.NUMEROLOGY_RATE_LIMIT = '10000';
const sqlite = await import('../src/db/sqlite.js');
const repo = await import('../src/db/repositories.js');
const { createApp } = await import('../src/app.js');
sqlite.initDatabase();
const counts = () => [repo.countHoroscopes(), repo.countStars(), repo.countPalaces()];
const before = counts();
const privateValue = 'SYNTHETIC_PRIVATE_1990_TOKEN';
const birth = { name: privateValue, day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
const originalEnv = process.env.NODE_ENV;
const listen = app => new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
async function close(server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
function safeJson(response, body) {
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.doesNotMatch(JSON.stringify(body), /SYNTHETIC_PRIVATE|private\/source|Error:|stack|<!DOCTYPE/);
}
try {
    for (const environment of ['development', 'production']) await test(`actual API privacy and cache matrix in ${environment}`, async t => {
        process.env.NODE_ENV = environment;
        const server = await listen(createApp()), base = `http://127.0.0.1:${server.address().port}`;
        const lines = [], originalLog = console.log, originalError = console.error;
        console.log = console.error = (...args) => lines.push(args.join(' '));
        async function request(url, init = {}) {
            const response = await fetch(base + url, init), body = await response.json();
            return { response, body };
        }
        const post = (url, body, headers = {}) => request(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body });
        try {
            await t.test('personal successes and failures remain no-store', async () => {
                for (const [url, input, status] of [
                    ['/api/charts/generate', birth, 200], ['/api/charts/generate', {}, 400],
                    ['/api/interpretations/analyze', birth, 200], ['/api/interpretations/analyze', {}, 400],
                    ['/api/interpretations/ask', { ...birth, questionId: 'why_menh', topic: 'menh' }, 200],
                    ['/api/interpretations/ask', { analysis: { secret: privateValue } }, 400],
                    ['/api/numerology/calculate', { fullName: 'Nguyễn Văn An', birthDate: { year: 1990, month: 6, day: 15 } }, 200],
                    ['/api/numerology/calculate', {}, 400]
                ]) {
                    const { response, body } = await post(url, JSON.stringify(input));
                    assert.equal(response.status, status); assert.equal(response.headers.get('cache-control'), 'no-store');
                    if (url.startsWith('/api/numerology')) assert.equal(body.ok, status === 200);
                    if (status !== 200) safeJson(response, body);
                }
            });
            await t.test('parser errors retain both API envelopes', async () => {
                for (const prefix of ['/api/charts/generate', '/api/numerology/calculate']) {
                    for (const [input, headers, status, code] of [
                        ['{', {}, 400, 'INVALID_JSON'],
                        [JSON.stringify({ value: privateValue.repeat(15000) }), {}, 413, 'PAYLOAD_TOO_LARGE'],
                        ['{}', { 'Content-Type': 'application/json; charset=iso-8859-1' }, 415, 'UNSUPPORTED_CHARSET'],
                        ['{}', { 'Content-Encoding': privateValue }, 415, 'UNSUPPORTED_ENCODING']
                    ]) {
                        const { response, body } = await post(prefix, input, headers);
                        assert.equal(response.status, status); safeJson(response, body);
                        if (prefix.includes('/numerology/')) {
                            assert.equal(body.ok, false); assert.equal(body.error.code, code); assert.deepEqual(body.error.fields, []);
                        } else if (code === 'INVALID_JSON') assert.deepEqual(body, { error: 'JSON không hợp lệ' });
                        else if (code === 'PAYLOAD_TOO_LARGE') assert.deepEqual(body, { error: 'Dữ liệu gửi lên quá lớn' });
                        else assert.equal(body.code, code);
                    }
                }
            });
            await t.test('malformed paths and unknown routes/methods are safe JSON', async () => {
                for (const [url, method, status, code] of [
                    ['/api/meanings/star/%E0%A4%A', 'GET', 403, 'INTERPRETATION_WITHHELD'],
                    ['/api/numerology/meanings/%E0%A4%A/4', 'GET', 400, 'INVALID_PATH'],
                    [`/api/${privateValue}`, 'GET', 404, 'NOT_FOUND'],
                    [`/api/numerology/${privateValue}`, 'GET', 404, 'NOT_FOUND'],
                    ['/api/charts/generate', 'PUT', 404, 'NOT_FOUND'],
                    ['/api/numerology/calculate', 'DELETE', 404, 'NOT_FOUND']
                ]) {
                    const { response, body } = await request(url, { method });
                    assert.equal(response.status, status); safeJson(response, body);
                    assert.equal(url.startsWith('/api/numerology/') ? body.error.code : body.code, code);
                }
            });
            await t.test('health, correlation header and preflight stay compatible', async () => {
                const { response, body } = await request(`/api/health?birthDate=${privateValue}`, { headers: { 'x-request-id': privateValue } });
                assert.equal(response.status, 200); assert.deepEqual(Object.keys(body).sort(), ['database', 'status', 'v3Release']);
                assert.equal(body.status, 'server is running'); assert.equal(body.database, 'sqlite');
                assert.equal(['ready', 'degraded', 'unavailable'].includes(body.v3Release), true);
                assert.equal(response.headers.get('x-request-id'), privateValue); safeJson(response, body);
                for (const url of ['/api/charts/generate', '/api/numerology/calculate']) {
                    const r = await fetch(base + url, { method: 'OPTIONS', headers: { Origin: 'https://example.com', 'Access-Control-Request-Method': 'POST' } });
                    assert.equal(r.status, 204); assert.equal(r.headers.get('cache-control'), 'no-store');
                    assert.equal(r.headers.get('access-control-allow-origin'), '*');
                }
            });
            await t.test('route exceptions and parameter logs omit private values', async () => {
                const formatter = Intl.DateTimeFormat;
                try {
                    Intl.DateTimeFormat = function () { throw new Error(`${privateValue} /private/source.js`); };
                    const { response, body } = await post('/api/numerology/calculate', '{}');
                    assert.equal(response.status, 500); safeJson(response, body);
                    assert.equal(body.error.code, 'CALCULATION_FAILED');
                } finally { Intl.DateTimeFormat = formatter; }
                for (const url of [`/api/meanings/star/${privateValue}`, `/api/meanings/v2/star/${privateValue}`, `/api/meanings/palace/${privateValue}`]) {
                    await request(url + `?birthDate=${privateValue}&token=${privateValue}`, { headers: { Authorization: `Bearer ${privateValue}` } });
                }
                assert.ok(lines.includes('GET /api/meanings/star/:name'));
                assert.ok(lines.includes('GET /api/*'));
                assert.ok(lines.includes('Numerology calculation failed'));
                assert.doesNotMatch(lines.join('\n'), /SYNTHETIC_PRIVATE|private\/source|Nguyễn|1990|birthDate|Bearer/);
            });
            assert.deepEqual(counts(), before);
        } finally { console.log = originalLog; console.error = originalError; await close(server); }
    });
    await test('numerology 429 retains exact envelope and logs only the route template', async () => {
        process.env.NUMEROLOGY_RATE_LIMIT = '1';
        const server = await listen(createApp()), base = `http://127.0.0.1:${server.address().port}`;
        const lines = [], originalLog = console.log;
        console.log = (...args) => lines.push(args.join(' '));
        try {
            assert.equal((await fetch(base + '/api/numerology/profiles')).status, 200);
            const response = await fetch(`${base}/api/numerology/meanings/${privateValue}/1990?token=${privateValue}`);
            assert.equal(response.status, 429); const body = await response.json(); safeJson(response, body);
            assert.deepEqual(body, { ok: false, error: { code: 'RATE_LIMITED', message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ một lúc rồi thử lại.', fields: [] } });
            assert.equal(response.headers.get('ratelimit-limit'), '1');
            assert.equal(response.headers.get('ratelimit-remaining'), '0');
            assert.ok(Number(response.headers.get('retry-after')) >= 1);
            assert.ok(lines.includes('GET /api/numerology/meanings/:metricId/:value'));
            assert.doesNotMatch(lines.join(' '), /SYNTHETIC_PRIVATE|1990|token=/);
        } finally { console.log = originalLog; process.env.NUMEROLOGY_RATE_LIMIT = '10000'; await close(server); }
    });
    await test('shared unexpected and already-sent failures never reach the default logger with private data', async () => {
        const app = express(); app.use('/api', numerologyNoStore);
        app.get('/api/throw', () => { throw new Error(`${privateValue} /private/source.js`); });
        app.get('/api/partial', (req, res, next) => {
            res.write('started'); next(new Error(`${privateValue} /private/source.js`));
        });
        app.use(apiErrorHandler);
        const server = await listen(app), base = `http://127.0.0.1:${server.address().port}`;
        const events = [], originalError = console.error;
        console.error = (...args) => events.push(args);
        try {
            const r = await fetch(base + '/api/throw');
            assert.equal(r.status, 500); safeJson(r, await r.json());
            await assert.rejects(async () => { const partial = await fetch(base + '/api/partial'); await partial.text(); });
            await new Promise(resolve => setImmediate(resolve));
            assert.equal(events.length, 2, 'exactly two sanitized log events');
            assert.ok(events.every(args => args.length === 1), 'each log event has exactly one argument');
            assert.equal(events.filter(args => args[0] === 'API request failed').length, 1);
            // Express 5.2 logs the sanitized stack string; Express 5.3 logs the sanitized Error object.
            const safeError = events.find(args =>
                args[0] === 'API response failed'
                || (args[0] instanceof Error && args[0].message === 'API response failed')
            );
            assert.ok(safeError, 'already-sent response logs only a sanitized Error or stack string');
            if (safeError[0] instanceof Error) {
                assert.equal(safeError[0].name, 'Error');
                assert.equal(safeError[0].stack, 'API response failed');
                assert.deepEqual(Reflect.ownKeys(safeError[0]).sort(), ['message', 'stack']);
            }
            const rendered = events.flat().map(value => value instanceof Error ? [value.name, value.message, value.stack].join(' ') : String(value)).join('\n');
            assert.doesNotMatch(rendered, /SYNTHETIC_PRIVATE|private\/source|\.js:/);
        } finally { console.error = originalError; await close(server); }
    });
} finally {
    if (originalEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = originalEnv;
    sqlite.closeDatabase(); rmSync(dir, { recursive: true, force: true });
}
