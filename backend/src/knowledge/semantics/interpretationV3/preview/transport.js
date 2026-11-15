// Explicit loopback workflow only. Not imported by app.js or any public route.
import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Worker } from 'node:worker_threads';
export const PREVIEW_PATH='/__internal/v3-preview';
/** Private released synthesis (M6) runs in its own worker: cold runtime load + executor build is ~24 s on one workstation. */
export const SYNTHESIS_KIND='released-synthesis';
export const SYNTHESIS_STARTUP_TIMEOUT_MS=120000;
export const SYNTHESIS_REQUEST_TIMEOUT_MS=5000;
const loopback=address=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(address);
/** Starts the synthesis worker in the background. Never blocks or fails the shared preview startup. */
function startSynthesisWorker(){
    const state={status:'warming',worker:null};
    let worker;
    try { worker=new Worker(new URL('./synthesisWorker.js',import.meta.url),{resourceLimits:{maxOldGenerationSizeMb:1024,stackSizeMb:4},execArgv:[]}); }
    catch { state.status='failed'; return state; }
    state.worker=worker;
    const fail=()=>{state.status='failed';void worker.terminate();};
    const timer=setTimeout(fail,SYNTHESIS_STARTUP_TIMEOUT_MS);
    worker.once('message',message=>{clearTimeout(timer);if(message?.ready===true&&state.status==='warming')state.status='ready';else fail();});
    worker.on('error',()=>{clearTimeout(timer);state.status='failed';});
    worker.on('exit',()=>{clearTimeout(timer);state.status='failed';});
    return state;
}
export async function startLocalPreview(root) {
    const token=randomBytes(32).toString('hex');
    const worker=new Worker(new URL('./worker.js',import.meta.url),{workerData:{root},resourceLimits:{maxOldGenerationSizeMb:256,stackSizeMb:4},execArgv:[]});
    let stopped=false,busy=false;
    try { await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{worker.terminate();reject(Error('PREVIEW_STARTUP_TIMEOUT'));},30000);
        worker.once('message',message=>{clearTimeout(timer);message.ready?resolve():reject(Error('PREVIEW_STARTUP_FAILED'));});
        worker.once('error',()=>{clearTimeout(timer);reject(Error('PREVIEW_STARTUP_FAILED'));});
        worker.once('exit',()=>{clearTimeout(timer);reject(Error('PREVIEW_STARTUP_FAILED'));});
    });
    } catch (error) { await worker.terminate(); throw error; }
    worker.on('error',()=>{stopped=true;}); worker.on('exit',()=>{stopped=true;});
    const synthesis=startSynthesisWorker();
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
            if(request?.selection?.kind===SYNTHESIS_KIND){
                // Honest status instead of a silent wait: the synthesis worker may still be warming or may have failed.
                if(synthesis.status==='warming')return finish(503,{error:'RELEASED_SYNTHESIS_WARMING'});
                if(synthesis.status!=='ready')return finish(503,{error:'RELEASED_SYNTHESIS_UNAVAILABLE'});
                try { value=await exchange(synthesis.worker,request,SYNTHESIS_REQUEST_TIMEOUT_MS,()=>{synthesis.status='failed';}); }
                catch(error) { return error?.message==='EVALUATION_TIMEOUT'?finish(504,{error:'RELEASED_SYNTHESIS_TIMEOUT'}):finish(400); }
            } else value=await exchange(worker,request,5000,()=>{stopped=true;});
            if(Buffer.byteLength(JSON.stringify(value))>256*1024)return finish(503);
            finish(200,value);
        } catch {finish(400);} finally {clearTimeout(bodyTimer);busy=false;}
    });
    server.headersTimeout=3000;server.requestTimeout=8000;server.keepAliveTimeout=1000;server.maxConnections=4;
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    return {url:`http://127.0.0.1:${server.address().port}${PREVIEW_PATH}`,token,
        close:async()=>{stopped=true;synthesis.status='failed';server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await worker.terminate();await synthesis.worker?.terminate();}};
}
