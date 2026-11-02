// Bounded real-provider benchmark. No worker heap overrides, persistent chart cache or stored birth inputs.
import {performance,PerformanceObserver} from 'node:perf_hooks';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {execFileSync} from 'node:child_process';
import * as m from '../src/knowledge/semantics/m6Successor/index.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {digest} from '../src/knowledge/semantics/m6Successor/attribution.js';
const round=x=>Math.round(x*100)/100;
const distribution=values=>{const s=[...values].sort((a,b)=>a-b);return {n:s.length,mean:round(s.reduce((a,b)=>a+b,0)/s.length),p50:round(s[Math.ceil(s.length*.5)-1]),p95:round(s[Math.ceil(s.length*.95)-1]),max:round(s.at(-1))};};
async function run(counts,offset=0){
    const start=performance.now(),gc={count:0,durationMs:0},heap=[];
    let rssPeak=0;
    const sample=()=>{const u=process.memoryUsage();heap.push(u.heapUsed);rssPeak=Math.max(rssPeak,u.rss);};
    const observer=new PerformanceObserver(list=>{for(const e of list.getEntries()){gc.count++;gc.durationMs+=e.duration;}});
    observer.observe({entryTypes:['gc']});
    const phases={};const timed=(key,fn)=>{const t=performance.now(),value=fn();(phases[key]??=[]).push(performance.now()-t);sample();return value;};
    sample();
    const sources=[timed('coldLegacyMs',()=>m.loadM6LegacySource()),timed('coldM3Ms',()=>m.loadM6M3Source()),timed('coldM5Ms',()=>m.loadM6M5Source())];
    const runtime=timed('runtimeFingerprintMs',()=>m.createM6Successor(sources));
    const initializationMs=performance.now()-start,cohorts=[];
    for(const count of counts){
        const begin=performance.now(),local={},sizes=[],checksums=[];
        const phase=(key,fn)=>{const t=performance.now(),v=fn();(local[key]??=[]).push(performance.now()-t);sample();return v;};
        for(let i=0;i<count;i++){
            // Canonical casts with valid dates only. Offset distinguishes worker cohorts.
            const n=i+offset,input={day:15,month:n%12+1,year:1984+Math.floor(n/12),hour:[0,6,12,18][n%4],gender:n%2?1:-1};
            const request=phase('castAndDigestMs',()=>{const c=castLocalChart(input).normalizedChart;return {input,profile:LOCAL_PROFILE,chartDigest:digest({...c,input:{...c.input,name:''}})};});
            const chart=phase('prepareMs',()=>m.prepareM6SuccessorChart(request));if(!chart.valid)throw Error('BENCH_PREPARE');
            const evaluation=phase('aggregateMs',()=>m.aggregateM6Successor(runtime,chart.handle));
            const dto=phase('projectMs',()=>m.projectM6Successor(evaluation));
            if(!phase('validateMs',()=>m.validateM6Successor(dto,evaluation,runtime,chart.handle)).valid)throw Error('BENCH_VALIDATE');
            phase('lookupAllMs',()=>{for(const c of dto.claims)m.resolveM6SuccessorEvidence(evaluation,c.evidenceId);});
            sizes.push(phase('serializeMs',()=>Buffer.byteLength(JSON.stringify(dto))));
            checksums.push(dto.resultDigest);
            if(dto.claims.length!==804||dto.statistics.eligibleClaims!==0)throw Error('BENCH_IDENTITY_OR_AUTHORITY');
            // Strong references to chart/evaluation/DTO are scoped to this iteration only.
        }
        cohorts.push({charts:count,actualWallMs:round(performance.now()-begin),phases:Object.fromEntries(Object.entries(local).map(([k,v])=>[k,distribution(v)])),
            bytes:distribution(sizes),orderedResultDigest:digest(checksums),recordsPerChart:804});
        if(global.gc)global.gc();sample();await new Promise(resolve=>setImmediate(resolve));
    }
    await new Promise(resolve=>setImmediate(resolve));observer.disconnect();
    const result={initializationMs:round(initializationMs),initializationPhases:Object.fromEntries(Object.entries(phases).map(([k,v])=>[k,distribution(v)])),cohorts,
        memory:{phaseSampledHeapPeakBytes:Math.max(...heap),phaseSampledRssPeakBytes:rssPeak,postGcHeapBytes:global.gc?process.memoryUsage().heapUsed:null,
            processLifetimeMaxRssKiB:process.resourceUsage().maxRSS,samples:heap.length,heapSampling:'phase boundaries; transient allocation peaks may be missed',explicitGc:!!global.gc},
        gc:{...gc,durationMs:round(gc.durationMs)},actualWallMs:round(performance.now()-start)};
    return result;
}
if(!isMainThread){parentPort.postMessage(await run([workerData.count],workerData.offset));}
else{
    const sequential=await run([1,10,100]);
    // Repeat the exact one-chart input through fresh source capabilities in another isolate.
    const worker=(count,offset)=>new Promise((resolve,reject)=>{const w=new Worker(new URL(import.meta.url),{workerData:{count,offset}});let result;
        w.on('message',v=>result=v);w.on('error',reject);w.on('exit',code=>code===0&&result?resolve(result):reject(Error(`BENCH_WORKER_${code}`)));});
    const repeat=await worker(1,0);
    if(repeat.cohorts[0].orderedResultDigest!==sequential.cohorts[0].orderedResultDigest)throw Error('BENCH_NONDETERMINISTIC');
    const t=performance.now();let rssPeak=process.memoryUsage().rss;
    const monitor=setInterval(()=>{rssPeak=Math.max(rssPeak,process.memoryUsage().rss);},25);
    const workers=await Promise.all([worker(5,0),worker(5,5)]);clearInterval(monitor);
    const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
    const dirty=!!execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim();
    console.log(JSON.stringify({schemaVersion:'b3.m6-successor-benchmark/1',baselineSha:sha,dirtyWorktree:dirty,node:process.version,
        platform:process.platform,architecture:process.arch,sequential,repeatOneChart:repeat,
        boundedConcurrency:{workers:2,totalCharts:10,actualWallMs:round(performance.now()-t),sampledCombinedProcessRssPeakBytes:rssPeak,
            processLifetimeMaxRssKiB:process.resourceUsage().maxRSS,workersMeasuredSeparately:workers},
        limitations:['engine-derived chart cohort, not natal source goldens','timings include memory instrumentation','GC includes explicit cohort-boundary collection',
            'heap peaks sampled at phase boundaries, not exact transient peaks','concurrent cold-start measurement includes two independent provider loads','no unified M3/M5 verifier available']},null,2));
}
