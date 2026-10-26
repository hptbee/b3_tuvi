import { parentPort, workerData } from 'node:worker_threads';
import { createLocalEvaluator } from './evaluate.js';
try {
    const evaluate=createLocalEvaluator(workerData.root);
    parentPort.on('message', request => {
        try { parentPort.postMessage({ok:true,value:evaluate(request)}); }
        catch { parentPort.postMessage({ok:false}); } // Never serialize birth input, private diagnostics or stack traces.
    });
    parentPort.postMessage({ready:true});
} catch { parentPort.postMessage({ready:false}); }
