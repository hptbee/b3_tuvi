// Ephemeral loopback host serving the CANONICAL committed V3 release (real artifact, AI ledger, report and revision).
// No synthetic authorization: whatever this host serves is exactly what the backend would publish.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {m2VuKhucCases} from '../../../backend/test/fixtures/m2VuKhucFixtures.mjs';

const servers = [];
async function serve(runtime) {
    const server = createApp({v3Release: runtime, publicRateLimit: {maxRequests: 1000}}).listen(0, '127.0.0.1');
    servers.push(server);
    await new Promise(resolve => server.once('listening', resolve));
    return `http://127.0.0.1:${server.address().port}`;
}
async function close() {await Promise.all(servers.map(s => new Promise(resolve => s.close(resolve)))); process.exit(0);}
process.on('message', message => {if (message === 'close') close();});
process.on('disconnect', close);
try {
    const url = await serve(defaultV3Release), charts = {};
    for (const fixture of m2VuKhucCases) {
        const res = await fetch(url + '/api/charts/generate', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(fixture.input)});
        if (!res.ok) throw Error('M2 fixture chart cast failed');
        charts[fixture.id] = await res.json();
    }
    // The first interpretation lazily loads and compiles every pinned wave source (about 2.6 s); do it before any test request.
    defaultV3Release.interpret({...m2VuKhucCases[0].input, name: ''}, {starId: 'vu_khuc', palaceId: 'thien_di'});
    process.send({url, charts, cases: m2VuKhucCases, realReleased: defaultV3Release.releasedCount()});
} catch (error) {console.error(error); await close();}
