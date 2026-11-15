// Dedicated worker for the private released synthesis (selection kind 'released-synthesis'). Spawned only by the
// existing authenticated loopback transport (transport.js); no listener, route or public import.
//
// Why a separate worker: loading the default V3 release runtime (~17 s) and building its executor (~7 s) is synchronous
// work. Doing it in the shared preview worker would block every other preview kind past the transport's 5 s
// per-evaluation timer, which terminates that worker. Here the cost is paid once at startup, under its own budget, and
// the shared worker keeps its existing 30 s startup and 5 s request limits unchanged.
import { parentPort } from 'node:worker_threads';

// Fixed engineering warm-up inputs (not user data, never returned). Several charts make it likely that at least one
// authorized star × palace selection is evaluated, which builds the runtime's executor before the first real request.
const WARM_UP = Object.freeze([
    Object.freeze({ day: 1, month: 1, year: 2000, hour: 12, gender: 1 }),
    Object.freeze({ day: 15, month: 8, year: 1985, hour: 6, gender: -1 }),
]);

try {
    const { createReleasedSynthesisPreview } = await import('./releasedSynthesis.js');
    const { buildReleasedSynthesis } = await import('../../../../interpretation/releasedSynthesis.js');
    for (const input of WARM_UP) await buildReleasedSynthesis(input);
    parentPort.on('message', async request => {
        try { parentPort.postMessage({ ok: true, value: await createReleasedSynthesisPreview(request) }); }
        catch { parentPort.postMessage({ ok: false }); } // Never serialize birth input, private diagnostics or stack traces.
    });
    parentPort.postMessage({ ready: true });
} catch { parentPort.postMessage({ ready: false }); }
