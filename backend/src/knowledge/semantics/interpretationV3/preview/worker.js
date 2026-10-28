import { parentPort, workerData } from 'node:worker_threads';
import { createLocalEvaluator } from './evaluate.js';
import { createTemporalPreview } from './temporal.js';
import { createTemporalReadiness } from './temporalReadiness.js';
try {
    const evaluate=createLocalEvaluator(workerData.root);
    parentPort.on('message', request => {
        try { parentPort.postMessage({ok:true,value:request?.selection?.kind === 'temporal' ? createTemporalPreview(request) : request?.selection?.kind === 'temporal-readiness' ? createTemporalReadiness(request) : evaluate(request)}); }
        catch { parentPort.postMessage({ok:false}); } // Never serialize birth input, private diagnostics or stack traces.
    });
    parentPort.postMessage({ready:true});
} catch { parentPort.postMessage({ready:false}); }
