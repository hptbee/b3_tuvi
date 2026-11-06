// Real canonical backend, ESM entrypoint. No synthetic release decisions or runtime overrides.
import {createApp} from '../../../backend/src/app.js';
const server = createApp().listen(0, '127.0.0.1', () => process.send({url: `http://127.0.0.1:${server.address().port}`}));
const close = () => server.close(() => process.exit(0));
process.on('message', message => {if (message === 'close') close();});
process.on('disconnect', close);
