// Explicit desired-contract probe for the pre-existing failing privacy TODO.
// Never registered as a green regression for path reflection. No DB is opened.
import { createApp } from '../../src/app.js';
import { inspect } from 'node:util';

const sentinel = 'AUDIT_PRIVATE_PATH_19C2';
const logs = [], previousConsole = {};
for (const method of ['log', 'warn', 'error', 'info', 'debug']) {
    previousConsole[method] = console[method];
    console[method] = (...args) => logs.push(inspect(args, { depth: null, breakLength: Infinity }));
}
let server, finding;
try {
    server = await new Promise((resolve, reject) => {
        const instance = createApp().listen(0, '127.0.0.1', () => resolve(instance));
        instance.once('error', reject);
    });
    const response = await fetch(`http://127.0.0.1:${server.address().port}/${sentinel}`, { signal: AbortSignal.timeout(5000) });
    const body = await response.text();
    const actual = { status: response.status, contentType: response.headers.get('content-type'),
        cacheControl: response.headers.get('cache-control'), pathEcho: body.includes(sentinel),
        sensitiveLog: logs.join('\n').includes(sentinel) };
    const safe = actual.status === 404 && actual.contentType?.includes('json')
        && actual.cacheControl?.includes('no-store') && !actual.pathEcho && !actual.sensitiveLog;
    finding = { id: 'PUBLIC-404-TODO', input: `GET /${sentinel}`, outcome: safe ? 'PASS' : 'FAIL',
        expected: 'JSON 404, no request-path echo, no-store, no sentinel in captured console output', actual,
        scope: 'existing non-API request-path reflection; no internal claim/prose or other-user data disclosure shown' };
} catch (error) {
    finding = { id: 'PUBLIC-404-TODO', outcome: 'INCOMPLETE',
        actual: `${error.name}: ${error.message}`, scope: 'probe could not produce HTTP evidence' };
} finally {
    if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    for (const method of Object.keys(previousConsole)) console[method] = previousConsole[method];
}
console.log(JSON.stringify(finding, null, 2));
if (finding.outcome !== 'PASS') process.exitCode = 1;
