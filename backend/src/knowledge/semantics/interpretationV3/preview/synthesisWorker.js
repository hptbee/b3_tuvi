// Dedicated worker for the private released synthesis (selection kind 'released-synthesis'). Spawned only by the
// existing authenticated loopback transport (transport.js); no listener, route or public import.
//
// Why a separate worker: loading the default V3 release runtime (~17 s) and building its executor (~7 s) is synchronous
// work. Doing it in the shared preview worker would block every other preview kind past the transport's 5 s
// per-evaluation timer, which terminates that worker. Here the cost is paid once at startup, under its own budget, and
// the shared worker keeps its existing 30 s startup and 5 s request limits unchanged.
import { parentPort } from 'node:worker_threads';

// Fixed engineering warm-up candidates (not user data, never returned or retained): the 15th of each month of 2000 at
// 00:00 and 12:00. The first whose cast hosts a runtime-authorized star × palace selection is interpreted once, which
// builds the runtime's process-wide executor before the first real request (otherwise that request pays ~7 s).
const WARM_UP = Object.freeze(Array.from({ length: 24 }, (_, i) => Object.freeze({ day: 15, month: (i % 12) + 1, year: 2000, hour: i < 12 ? 0 : 12, gender: 1 })));

try {
    const { createReleasedSynthesisPreview } = await import('./releasedSynthesis.js');
    const { buildReleasedSynthesis } = await import('../../../../interpretation/releasedSynthesis.js');
    const { defaultV3Release } = await import('../../../v3Release/v3Runtime.js');
    const { normalizedChartCastOf } = await import('../../../../routes/contextualRoutes.js');
    const selections = defaultV3Release.authorizedSelections();
    let executorWarm = false;
    for (const input of WARM_UP) {
        if (!selections.length) break;
        const chart = normalizedChartCastOf({ ...input, name: '' })?.chart;
        const hit = chart?.ok && selections.find(s => chart.palaces.find(p => p.functionId === s.palaceId)?.stars.some(x => x.starId === s.starId));
        if (!hit) continue;
        defaultV3Release.interpret(input, hit); // Result discarded; only the executor build matters.
        executorWarm = true;
        break;
    }
    // Also warms the supporting-star runtime, formation catalogue and structure path used by every synthesis.
    await buildReleasedSynthesis(WARM_UP[0]);
    const { createTemporalNatalOverlayPreview, warmTemporalNatalOverlayAuthority } = await import('./temporalNatalOverlay.js');
    // Pre-warm published domain authority once during startup so cold temporal-natal-overlay requests stay well within SYNTHESIS_REQUEST_TIMEOUT_MS.
    warmTemporalNatalOverlayAuthority();
    const kinds = { 'released-synthesis': createReleasedSynthesisPreview, 'temporal-natal-overlay': createTemporalNatalOverlayPreview };
    parentPort.on('message', async request => {
        const kind = request?.selection?.kind;
        try {
            if (typeof kind !== 'string' || !Object.hasOwn(kinds, kind)) throw Error('UNSUPPORTED_SYNTHESIS_KIND');
            parentPort.postMessage({ ok: true, value: await kinds[kind](request) });
        }
        catch { parentPort.postMessage({ ok: false }); } // Never serialize birth input, private diagnostics or stack traces.
    });
    parentPort.postMessage({ ready: true, executorWarm });
} catch { parentPort.postMessage({ ready: false }); }
