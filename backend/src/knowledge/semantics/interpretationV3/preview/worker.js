import { parentPort, workerData } from 'node:worker_threads';
import { createLocalEvaluator } from './evaluate.js';
import { createTemporalPreview } from './temporal.js';
import { createTemporalReadiness } from './temporalReadiness.js';
import { createTemporalEvaluationPreview, warmTemporalEvaluationAuthority } from './temporalEvaluation.js';
try {
    let evaluate;
    try {
        evaluate=createLocalEvaluator(workerData.root);
    } catch (error) {
        // The authenticated temporal handlers validate their own inputs. A stale
        // P5 input disables ordinary preview and stays subject to the P5 pin check.
        if (error?.message !== 'P5_INPUT_PIN_MISMATCH') throw error;
    }
    // Pre-warm published domain authority once during startup (matching synthesisWorker.js).
    warmTemporalEvaluationAuthority();
    const kinds={ 'temporal': createTemporalPreview, 'temporal-readiness': createTemporalReadiness, 'temporal-evaluation': createTemporalEvaluationPreview };
    parentPort.on('message', request => {
        const kind=request?.selection?.kind;
        const handler=typeof kind === 'string' && Object.hasOwn(kinds, kind) ? kinds[kind] : evaluate;
        try { parentPort.postMessage(handler ? {ok:true,value:handler(request)} : {ok:false}); }
        catch { parentPort.postMessage({ok:false}); } // Never serialize birth input, private diagnostics or stack traces.
    });
    parentPort.postMessage({ready:true});
} catch { parentPort.postMessage({ready:false}); }
