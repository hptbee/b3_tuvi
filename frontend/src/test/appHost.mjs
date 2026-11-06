// Test-only loopback host for the committed backend app (default options). It runs in its own Node process so the app graph, which
// has top-level await and node:sqlite, loads natively instead of through the Vite transform. Nothing is recorded or written.
import {createApp} from '../../../backend/src/app.js';
const server = createApp().listen(0, '127.0.0.1');
async function close() {await new Promise(resolve => server.close(resolve)); process.exit(0);}
process.on('message', message => {if (message === 'close') close();});
process.on('disconnect', close);
server.once('error', error => {console.error(error); process.exit(1);});
server.once('listening', () => process.send({url: `http://127.0.0.1:${server.address().port}`}));
