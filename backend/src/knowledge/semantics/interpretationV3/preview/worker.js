import { parentPort, workerData } from 'node:worker_threads';
import { createLocalEvaluator } from './evaluate.js';
import { createTemporalPreview } from './temporal.js';
import { createTemporalReadiness } from './temporalReadiness.js';
import { createTemporalEvaluationPreview } from './temporalEvaluation.js';
try {
    const evaluate=createLocalEvaluator(workerData.root);
    const kinds={ 'temporal': createTemporalPreview, 'temporal-readiness': createTemporalReadiness, 'temporal-evaluation': createTemporalEvaluationPreview };
    parentPort.on('message', request => {
        const kind=request?.selection?.kind;
        try { parentPort.postMessage({ok:true,value:typeof kind === 'string' && Object.hasOwn(kinds, kind) ? kinds[kind](request) : evaluate(request)}); }
        catch { parentPort.postMessage({ok:false}); } // Never serialize birth input, private diagnostics or stack traces.
    });
    parentPort.postMessage({ready:true});
} catch { parentPort.postMessage({ready:false}); }
