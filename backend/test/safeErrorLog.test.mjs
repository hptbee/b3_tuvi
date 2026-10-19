import assert from 'assert';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { logSafeError, safeErrorFields } from '../src/http/safeErrorLog.js';
import { requestLogLine } from '../src/http/requestLog.js';

const error = new Error('calculation failed');
error.body = { name: 'Lan', day: 1, month: 2, year: 1990, hour: 3, gender: 'nu' };
error.query = { hour: 3 };
const fields = safeErrorFields(error);
assert.strictEqual(fields.name, 'Error');
assert.strictEqual(fields.message, 'Request failed');
assert.ok(!('body' in fields));
assert.ok(!('query' in fields));

const lines = [];
const original = console.error;
console.error = (...args) => lines.push(args.map((item) => String(item)).join(' '));
try {
    logSafeError('Tuvi Calculation Error', error);
} finally {
    console.error = original;
}
const logged = lines.join('\n');
assert.match(logged, /Tuvi Calculation Error Error Request failed/);
assert.ok(!logged.includes('Lan'));
assert.ok(!logged.includes('1990'));

const routes = ['chartRoutes.js', 'combinationRoutes.js', 'meaningRoutes.js'];
for (const name of routes) {
    const source = readFileSync(fileURLToPath(new URL(`../src/routes/${name}`, import.meta.url)), 'utf8');
    assert.match(source, /logSafeError\(/);
    assert.ok(!source.includes('console.error'));
}

const loggedRequest = requestLogLine({
    method: 'POST',
    url: '/api/charts/generate?year=1990&day=15',
    path: '/api/charts/generate'
});
assert.strictEqual(loggedRequest, 'POST /api/charts/generate');
assert.ok(!loggedRequest.includes('1990'));
assert.strictEqual(requestLogLine({ method: 'GET', url: '/api/health?hour=3' }), 'GET /api/health');
const serverSource = readFileSync(fileURLToPath(new URL('../src/app.js', import.meta.url)), 'utf8');
assert.ok(serverSource.includes('requestLogLine'));
assert.ok(!serverSource.includes('req.url'));

console.log('route error logs omit birth fields attached to the error');

// Synthetic privacy regressions: arbitrary exception strings, getters and log scopes are untrusted.
for (const error of [new Error('PRIVATE-NAME 1990-06-15 /private/source.js'), null,
    { get message() { throw new Error('PRIVATE-NAME'); }, get name() { throw null; } }]) {
    assert.deepStrictEqual(safeErrorFields(error), { name: 'Error', message: 'Request failed' });
}
for (const [url, expected] of [
    ['/api/meanings/star/PRIVATE-NAME?token=PRIVATE-TOKEN', 'GET /api/meanings/star/:name'],
    ['/api/meanings/v2/star/PRIVATE-NAME', 'GET /api/meanings/v2/star/:name'],
    ['/api/meanings/v2/palace/PRIVATE-NAME', 'GET /api/meanings/v2/palace/:name'],
    ['/api/meanings/palace/PRIVATE-NAME', 'GET /api/meanings/palace/:name'],
    ['/api/numerology/meanings/PRIVATE-NAME/1990', 'GET /api/numerology/meanings/:metricId/:value'],
    ['/api/PRIVATE-NAME/1990', 'GET /api/*'], ['/PRIVATE-NAME', 'GET *'],
    ['/API/CHARTS/GENERATE/', 'GET /api/charts/generate']
]) assert.strictEqual(requestLogLine({ method: 'GET', url }), expected);
assert.strictEqual(requestLogLine({ method: 'PRIVATE-NAME', url: '/private' }), 'OTHER *');
const scopeLogs = [];
try {
    console.error = (...args) => scopeLogs.push(args.join(' '));
    logSafeError('PRIVATE-NAME', new Error('PRIVATE-TOKEN'));
} finally { console.error = original; }
assert.deepStrictEqual(scopeLogs, ['API request failed Error Request failed']);
