// Explicit loopback workflow only. Not imported by app.js or any public route.
import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Worker } from 'node:worker_threads';
export const PREVIEW_PATH='/__internal/v3-preview';
const loopback=address=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(address);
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
            const value=await new Promise((resolve,reject)=>{
                const done=message=>{clearTimeout(timer);worker.off('exit',exit);message.ok?resolve(message.value):reject(Error('EVALUATION_FAILED'));};
                const exit=()=>{clearTimeout(timer);worker.off('message',done);reject(Error('EVALUATION_FAILED'));};
                const timer=setTimeout(()=>{stopped=true;worker.off('message',done);worker.off('exit',exit);worker.terminate();reject(Error('EVALUATION_TIMEOUT'));},5000);
                worker.once('message',done);worker.once('exit',exit);worker.postMessage(request);
            });
            if(Buffer.byteLength(JSON.stringify(value))>256*1024)return finish(503);
            finish(200,value);
        } catch {finish(400);} finally {clearTimeout(bodyTimer);busy=false;}
    });
    server.headersTimeout=3000;server.requestTimeout=8000;server.keepAliveTimeout=1000;server.maxConnections=4;
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    return {url:`http://127.0.0.1:${server.address().port}${PREVIEW_PATH}`,token,
        close:async()=>{stopped=true;server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await worker.terminate();}};
}
