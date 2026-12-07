// Explicit loopback workflow only. Not imported by app.js or any public route.
import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Worker } from 'node:worker_threads';
export const PREVIEW_PATH='/__internal/v3-preview';
/** Private released synthesis (M6) runs in its own worker: cold runtime load + executor build is ~24 s on one workstation. */
export const SYNTHESIS_KIND='released-synthesis';
/** Kinds served by the synthesis worker (it holds the warm V3 runtime). Exact strings; nothing inherited matches. */
export const SYNTHESIS_KINDS=Object.freeze([SYNTHESIS_KIND,'temporal-natal-overlay']);
export const SYNTHESIS_STARTUP_TIMEOUT_MS=120000;
export const SYNTHESIS_REQUEST_TIMEOUT_MS=5000;
/** Bounded recovery: after a startup failure, exit or request timeout the worker is replaced at most this many times. */
export const SYNTHESIS_MAX_RESTARTS=1;
const loopback=address=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(address);
/**
 * Supervises the synthesis worker in the background; it never blocks or fails the shared preview startup. Every lost
 * worker (startup failure or timeout, unexpected exit, request timeout) is terminated. It is replaced at most
 * SYNTHESIS_MAX_RESTARTS times, then the synthesis stays 'failed' (fail closed) until the workflow is restarted.
 */
export const spawnSynthesisWorker=()=>new Worker(new URL('./synthesisWorker.js',import.meta.url),{resourceLimits:{maxOldGenerationSizeMb:1024,stackSizeMb:4},execArgv:[]});
const createSharedWorker=root=>new Worker(new URL('./worker.js',import.meta.url),{workerData:{root},resourceLimits:{maxOldGenerationSizeMb:512,stackSizeMb:4},execArgv:[]});
/** Exported for tests: `spawn` returns a worker-like EventEmitter with terminate(); limits are fixed by default. */
export function superviseSynthesisWorker({spawn:spawnWorker=spawnSynthesisWorker,startupTimeoutMs=SYNTHESIS_STARTUP_TIMEOUT_MS,maxRestarts=SYNTHESIS_MAX_RESTARTS}={}){
    const state={status:'warming',worker:null,restarts:0,closed:false};
    const lost=()=>{
        const previous=state.worker;state.worker=null;void previous?.terminate();
        if(state.closed||state.restarts>=maxRestarts){state.status='failed';return;}
        state.restarts+=1;spawn();
    };
    function spawn(){
        state.status='warming';
        let worker;
        try { worker=spawnWorker(); }
        catch { state.status='failed'; return; }
        state.worker=worker;
        // Events of a replaced worker never touch the current state.
        const current=()=>state.worker===worker;
        const timer=setTimeout(()=>{if(current())lost();},startupTimeoutMs);
        worker.once('message',message=>{clearTimeout(timer);if(!current())return;if(message?.ready===true&&state.status==='warming')state.status='ready';else lost();});
        worker.on('error',()=>{clearTimeout(timer);if(current())lost();});
        worker.on('exit',()=>{clearTimeout(timer);if(current())lost();});
    }
    spawn();
    return {state,lost,close:async()=>{state.closed=true;state.status='failed';const previous=state.worker;state.worker=null;await previous?.terminate();}};
}
/**
 * `synthesis` is opt-in (the explicit Vite workflow passes true): the released-synthesis worker loads the full V3 release
 * runtime (~1 GB heap limit, ~24 s), so ordinary preview callers and their tests never start it; its requests then get
 * RELEASED_SYNTHESIS_UNAVAILABLE. `createWorker` and `superviseSynthesis` are test seams only.
 */
export async function startLocalPreview(root,{synthesis:withSynthesis=false,createWorker=createSharedWorker,superviseSynthesis=superviseSynthesisWorker}={}) {
    const token=randomBytes(32).toString('hex');
    const worker=createWorker(root);
    let stopped=false,busy=false;
    try { await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{worker.terminate();reject(Error('PREVIEW_STARTUP_TIMEOUT'));},60000);
        worker.once('message',message=>{clearTimeout(timer);message.ready?resolve():reject(Error('PREVIEW_STARTUP_FAILED'));});
        worker.once('error',()=>{clearTimeout(timer);reject(Error('PREVIEW_STARTUP_FAILED'));});
        worker.once('exit',()=>{clearTimeout(timer);reject(Error('PREVIEW_STARTUP_FAILED'));});
    });
    } catch (error) { await worker.terminate(); throw error; }
    worker.on('error',()=>{stopped=true;}); worker.on('exit',()=>{stopped=true;});
    // Started only after the server listens, so no startup failure path can leave it running.
    let synthesis=null;
    // Same exchange for both workers; a timeout terminates the worker that missed its budget.
    const exchange=(target,request,timeoutMs,onTimeout)=>new Promise((resolve,reject)=>{
        const done=message=>{clearTimeout(timer);target.off('exit',exit);message.ok?resolve(message.value):reject(Error('EVALUATION_FAILED'));};
        const exit=()=>{clearTimeout(timer);target.off('message',done);reject(Error('EVALUATION_FAILED'));};
        const timer=setTimeout(()=>{onTimeout();target.off('message',done);target.off('exit',exit);target.terminate();reject(Error('EVALUATION_TIMEOUT'));},timeoutMs);
        target.once('message',done);target.once('exit',exit);target.postMessage(request);
    });
    const server=http.createServer(async(req,res)=>{
        res.setHeader('Cache-Control','no-store'); res.setHeader('Content-Type','application/json'); res.setHeader('X-Content-Type-Options','nosniff');
        const finish=(code,value={error:'LOCAL_PREVIEW_UNAVAILABLE'})=>{if(!res.writableEnded){res.statusCode=code;res.end(JSON.stringify(value));}};
        const auth=req.headers.authorization ?? '', expected=`Bearer ${token}`;
        if (!loopback(req.socket.remoteAddress) || req.headers.origin || req.headers.host!==`127.0.0.1:${server.address().port}`
            || Buffer.byteLength(auth)!==Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(auth),Buffer.from(expected))) return finish(403);
        if (req.url!==PREVIEW_PATH || req.method!=='POST' || req.headers['content-type']!=='application/json') return finish(400);
        if (busy || stopped) return finish(503);
        busy=true;
        let size=0,chunks=[];
        const bodyTimer=setTimeout(()=>{finish(408);req.destroy();},2000);
        try {
            for await (const chunk of req) {size+=chunk.length;if(size>8192){finish(413);req.destroy();return;}chunks.push(chunk);}
            clearTimeout(bodyTimer);
            if(res.destroyed)return;
            const request=JSON.parse(Buffer.concat(chunks).toString('utf8'));chunks=null;
            let value;
            const kind=request?.selection?.kind;
            if(typeof kind==='string'&&SYNTHESIS_KINDS.includes(kind)){
                // Honest status instead of a silent wait: the synthesis worker may still be warming or may have failed.
                if(!synthesis)return finish(503,{error:'RELEASED_SYNTHESIS_UNAVAILABLE'}); // not enabled for this preview
                const current=synthesis.state;
                if(current.status==='warming')return finish(503,{error:'RELEASED_SYNTHESIS_WARMING'});
                if(current.status!=='ready'||!current.worker)return finish(503,{error:'RELEASED_SYNTHESIS_UNAVAILABLE'});
                // A timeout terminates this worker; the supervisor replaces it within its restart cap, else stays failed.
                try { value=await exchange(current.worker,request,SYNTHESIS_REQUEST_TIMEOUT_MS,()=>{synthesis.lost();}); }
                catch(error) { return error?.message==='EVALUATION_TIMEOUT'?finish(504,{error:'RELEASED_SYNTHESIS_TIMEOUT'}):finish(400); }
            } else value=await exchange(worker,request,kind==='temporal-evaluation'?60000:5000,()=>{stopped=true;});
            if(Buffer.byteLength(JSON.stringify(value))>256*1024)return finish(503);
            finish(200,value);
        } catch {finish(400);} finally {clearTimeout(bodyTimer);busy=false;}
    });
    server.headersTimeout=3000;server.requestTimeout=65000;server.keepAliveTimeout=1000;server.maxConnections=4;
    try { await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>{server.off('error',reject);resolve();});}); }
    catch (error) { stopped=true; await worker.terminate(); throw error; }
    if(withSynthesis)synthesis=superviseSynthesis();
    return {url:`http://127.0.0.1:${server.address().port}${PREVIEW_PATH}`,token,
        close:async()=>{stopped=true;await synthesis?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await worker.terminate();}};
}
