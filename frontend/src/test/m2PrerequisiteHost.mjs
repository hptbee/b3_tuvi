// Ephemeral loopback host serving the CANONICAL committed V3 release by default.
// Explicit UI fixture mode: SYNTHETIC_SERVER_PERMISSION_NOT_EDITORIAL.
// This models server permission in memory, never an editorial approval or release artifact.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {m2VuKhucCases} from '../../../backend/test/fixtures/m2VuKhucFixtures.mjs';

const servers = [];
async function serve(runtime) {
    const server = createApp({v3Release: runtime, publicRateLimit: {limit: 5000}}).listen(0, '127.0.0.1');
    servers.push(server);
    await new Promise(resolve => server.once('listening', resolve));
    return `http://127.0.0.1:${server.address().port}`;
}
async function close() {await Promise.all(servers.map(s => new Promise(resolve => s.close(resolve)))); process.exit(0);}
let startingSupportingFixture = false;
process.on('message', message => {
    if (message === 'close') close();
    // Explicit test-only IPC; canonical app/runtime and its capability are never changed.
    if (message === 'start-supporting-selection-fixture' && process.argv.includes('--supporting-selection-cohort') && !startingSupportingFixture) {
        startingSupportingFixture = true;
        start(true).catch(async error => {console.error(error); await close();});
    }
});
process.on('disconnect', close);
async function start(synthetic = false) {
    let runtime = defaultV3Release, syntheticItems;
    if (synthetic) {
        // UI integration boundary only: full release-policy gates are tested in the backend.
        // These exact pinned source records still use the production applicability executor.
        const {readFileSync} = await import('node:fs');
        const {deriveSupportingTueCaiTuongRecords, deriveSupportingLuuPhaRecords} = await import('../../../backend/src/knowledge/v3Release/v3Inputs.js');
        const {tokenOf} = await import('../../../backend/src/knowledge/v3Release/v3Content.js');
        const {publicProvenance} = await import('../../../backend/src/knowledge/stars/starContent.js');
        const {createV3Interpreter} = await import('../../../backend/src/knowledge/v3Release/v3Runtime.js');
        const read = path => readFileSync(new URL('../../../' + path, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
        const targetIds = new Set(['P2:tuong_quan:menh:1', 'P2:luu_ha:menh:1', 'P2:luu_ha:menh:2'].map(tokenOf));
        const records = [...deriveSupportingTueCaiTuongRecords(read), ...deriveSupportingLuuPhaRecords(read)]
            .filter(record => targetIds.has(record.starId));
        if (records.length !== targetIds.size) throw Error('Missing canonical UI fixture source record');
        const pilot = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json')).candidates
            .find(candidate => candidate.candidateId === tokenOf('P2:vu_khuc:thien_di:2'));
        if (pilot?.publication !== 'released') throw Error('M2 warmup requires its committed released candidate');
        const permissionRows = records.map(record => ({candidateId: record.starId,
            publicContent: record.publicContent, provenance: publicProvenance('unverified')}));
        syntheticItems = permissionRows.map(row => row.publicContent);
        runtime = createV3Interpreter([pilot, ...permissionRows]);
    }
    const url = await serve(runtime), charts = {};
    for (const fixture of m2VuKhucCases) {
        const res = await fetch(url + '/api/charts/generate', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(fixture.input)});
        if (!res.ok) throw Error('M2 fixture chart cast failed');
        charts[fixture.id] = await res.json();
    }
    // Keep the existing M2 major-star warmup; never warm a supporting selection.
    runtime.interpret({...m2VuKhucCases[0].input, name: ''}, {starId: 'vu_khuc', palaceId: 'thien_di'});
    process.send({url, charts, cases: m2VuKhucCases, ...(process.argv.includes('--supporting-selection-cohort') ? {fixturePhase: synthetic ? 'synthetic-supporting' : 'canonical'} : {}), realReleased: defaultV3Release.releasedCount(), ...(syntheticItems ? {syntheticItems, fixtureMode: 'SYNTHETIC_SERVER_PERMISSION_NOT_EDITORIAL'} : {})});
}
try {await start();} catch (error) {console.error(error); await close();}
