// Ephemeral loopback host serving the CANONICAL committed V3 release by default.
// An explicit child argument selects a SYNTHETIC in-memory future supporting release.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {m2VuKhucCases} from '../../../backend/test/fixtures/m2VuKhucFixtures.mjs';

const servers = [];
async function serve(runtime) {
    const server = createApp({v3Release: runtime, publicRateLimit: {limit: 1000}}).listen(0, '127.0.0.1');
    servers.push(server);
    await new Promise(resolve => server.once('listening', resolve));
    return `http://127.0.0.1:${server.address().port}`;
}
async function close() {await Promise.all(servers.map(s => new Promise(resolve => s.close(resolve)))); process.exit(0);}
process.on('message', message => {if (message === 'close') close();});
process.on('disconnect', close);
try {
    let runtime = defaultV3Release, syntheticItems;
    if (process.argv.includes('--synthetic-supporting-selection')) {
        // Engineering fixture only: no canonical artifacts, ledgers or reports are written.
        const {readV3Inputs, V3_LIBRARY, deriveV3Release} = await import('../../../backend/scripts/buildV3Release.mjs');
        const {aiFixtureTexts} = await import('../../../backend/test/fixtures/aiReleaseFixtures.mjs');
        const {tokenOf} = await import('../../../backend/src/knowledge/v3Release/v3Content.js');
        const {createV3ReleaseRuntime} = await import('../../../backend/src/knowledge/v3Release/v3Runtime.js');
        const now = Date.parse('2026-10-29T00:00:00Z');
        const inputs = aiFixtureTexts(V3_LIBRARY, readV3Inputs().packet, {approve: [
            'P2:vu_khuc:thien_di:2', 'P2:tuong_quan:menh:1', 'P2:luu_ha:menh:1', 'P2:luu_ha:menh:2'
        ].map(tokenOf)});
        const artifact = deriveV3Release(inputs, {now}).artifact;
        syntheticItems = artifact.candidates.filter(c => c.publication === 'released').map(c => c.publicContent);
        runtime = createV3ReleaseRuntime(inputs, JSON.stringify(artifact), {now});
    }
    const url = await serve(runtime), charts = {};
    for (const fixture of m2VuKhucCases) {
        const res = await fetch(url + '/api/charts/generate', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(fixture.input)});
        if (!res.ok) throw Error('M2 fixture chart cast failed');
        charts[fixture.id] = await res.json();
    }
    // Keep the existing M2 major-star warmup; never warm a supporting selection.
    runtime.interpret({...m2VuKhucCases[0].input, name: ''}, {starId: 'vu_khuc', palaceId: 'thien_di'});
    process.send({url, charts, cases: m2VuKhucCases, realReleased: defaultV3Release.releasedCount(), ...(syntheticItems ? {syntheticItems} : {})});
} catch (error) {console.error(error); await close();}
