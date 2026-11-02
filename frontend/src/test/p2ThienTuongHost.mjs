// Test-only loopback hosts. The committed host cannot serve TT5; the explicitly
// named synthetic host exercises future UI wiring without recording any approval.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {ttCases, ttSyntheticRelease} from '../../../backend/test/fixtures/p2ThienTuongQuanLoc.mjs';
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
    const syntheticRuntime = ttSyntheticRelease().runtime;
    const committed = await serve(defaultV3Release), synthetic = await serve(syntheticRuntime), charts = {};
    for (const f of ttCases) {
        const res = await fetch(committed + '/api/charts/generate', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(f.input)});
        if (!res.ok) throw Error('TT engine cast failed');
        charts[f.id] = await res.json();
    }
    // Compilation is lazy. Warm it before the IPC ready signal, as existing
    // real-HTTP hosts do, rather than relaxing React assertion timeouts.
    syntheticRuntime.interpret(ttCases[0].input, {starId: 'thien_tuong', palaceId: 'quan_loc'});
    process.send({committed, synthetic, charts, cases: ttCases});
} catch (error) {console.error(error); await close();}
