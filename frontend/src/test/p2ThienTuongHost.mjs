// Test-only loopback host serving the committed release. Nothing is recorded.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
import {ttCases} from '../../../backend/test/fixtures/p2ThienTuongQuanLoc.mjs';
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
    const committed = await serve(defaultV3Release), charts = {};
    for (const f of ttCases) {
        const res = await fetch(committed + '/api/charts/generate', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(f.input)});
        if (!res.ok) throw Error('TT engine cast failed');
        charts[f.id] = await res.json();
    }
    // Compilation is lazy. Warm it before the IPC ready signal, as existing
    // real-HTTP hosts do, rather than relaxing React assertion timeouts.
    defaultV3Release.interpret(ttCases[0].input, {starId: 'thien_tuong', palaceId: 'quan_loc'});
    process.send({committed, charts, cases: ttCases});
} catch (error) {console.error(error); await close();}
