// Real canonical backend, ESM entrypoint. No synthetic release decisions or runtime overrides.
import {createApp} from '../../../backend/src/app.js';
import {defaultV3Release} from '../../../backend/src/knowledge/v3Release/v3Runtime.js';
// Pre-warm lazy V3 runtime during beforeAll so individual 20s integration tests do not absorb cold startup cost.
defaultV3Release.warm();
const server = createApp().listen(0, '127.0.0.1', () => process.send({url: `http://127.0.0.1:${server.address().port}`}));
const close = () => server.close(() => process.exit(0));
process.on('message', message => {if (message === 'close') close();});
process.on('disconnect', close);
