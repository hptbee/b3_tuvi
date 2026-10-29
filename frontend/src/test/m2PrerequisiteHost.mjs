// Ephemeral engineering host only. Synthetic authorization never reaches product
// configuration, a ledger, a release artifact or a public deployment.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {m2SyntheticRelease} from '../../../backend/test/fixtures/m2VuKhucRuntime.mjs';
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
    const {runtime} = m2SyntheticRelease();
    const url = await serve(runtime), withheldUrl = await serve(defaultV3Release), charts = {};
    for (const fixture of m2VuKhucCases) {
        const res = await fetch(url + '/api/charts/generate', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(fixture.input)});
        if (!res.ok) throw Error('M2 fixture chart cast failed');
        charts[fixture.id] = await res.json();
    }
    process.send({url, withheldUrl, charts, cases: m2VuKhucCases, realReleased: defaultV3Release.releasedCount(), fixtureReleased: runtime.releasedCount()});
} catch (error) {console.error(error); await close();}
