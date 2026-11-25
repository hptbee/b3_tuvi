// Bounded private M6 measurements, aggregate counters only. No release, HTTP, DB or birth-data logs.
import assert from 'node:assert/strict';
import {performance,PerformanceObserver} from 'node:perf_hooks';
import {setImmediate as tick} from 'node:timers/promises';
import {execFileSync} from 'node:child_process';
import {availableParallelism,cpus,platform,arch} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {loadM6Evidence,prepareM6Chart,aggregateM6Evidence,projectM6Evidence,validateM6Evidence} from '../src/knowledge/semantics/m6Evidence/index.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const args=process.argv.slice(2),arg=args.find(a=>a.startsWith('--repeat=')),repeat=arg?Number(arg.split('=')[1]):5;
if(args.some(a=>a!==arg)||!Number.isInteger(repeat)||repeat<1||repeat>20||!global.gc)throw Error('Use node --expose-gc scripts/benchmarkM6Evidence.mjs [--repeat=1..20]');
const canonical=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const hash=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const memory=()=>{const m=process.memoryUsage();return {rss:m.rss,heapUsed:m.heapUsed};};
const stats=values=>{const sorted=[...values].sort((a,b)=>a-b);return {count:values.length,meanMs:values.reduce((a,b)=>a+b,0)/values.length,p95Ms:sorted[Math.ceil(sorted.length*.95)-1]};};
const gcEvents=[];const observer=new PerformanceObserver(list=>{for(const e of list.getEntries())gcEvents.push({kind:e.detail.kind,durationMs:e.duration});});observer.observe({entryTypes:['gc']});
const start=performance.now(),runtime=loadM6Evidence(),loadMs=performance.now()-start;
const cases=[
    {id:'REF001',input:{year:1993,month:3,day:10,hour:12,gender:1}},
    {id:'M5_ENGINE_CAST_REGRESSION',input:{year:1984,month:4,day:15,hour:18,gender:1}},
    {id:'CALENDAR_UNCERTAIN',input:{year:1967,month:7,day:20,hour:12,gender:1}}
];
global.gc();await tick();const before=memory(),eventsBefore=gcEvents.length;let peak={...before};
const sample=()=>{const m=memory();peak.rss=Math.max(peak.rss,m.rss);peak.heapUsed=Math.max(peak.heapUsed,m.heapUsed);};
const reports=[];
for(const c of cases){
    const castStart=performance.now(),cast=castLocalChart(c.input),{calendar:_calendar,...chartCore}=cast.normalizedChart;
    const request={input:c.input,profile:LOCAL_PROFILE,chartDigest:hash({...chartCore,input:{...chartCore.input,name:''}})};
    const castMs=performance.now()-castStart,t=performance.now(),prepared=prepareM6Chart(request);assert.equal(prepared.valid,true);
    const preparationMs=performance.now()-t;
    const aggregation=[],projection=[];let bytes=null,digest=null,counts=null,validationMs=null;
    for(let i=0;i<=repeat;i++){
        let t=performance.now();const handle=aggregateM6Evidence(runtime,prepared.handle);aggregation.push(performance.now()-t);sample();
        t=performance.now();const dto=projectM6Evidence(handle);projection.push(performance.now()-t);sample();
        const serialized=JSON.stringify(dto),currentBytes=Buffer.byteLength(serialized);
        if(digest===null){
            bytes=currentBytes;digest=dto.resultDigest;
            t=performance.now();assert.equal(validateM6Evidence(dto,handle).valid,true);validationMs=performance.now()-t;
            counts=Object.fromEntries(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED'].map(s=>[s,dto.palaces.flatMap(p=>p.statusGroups[s]).length]));
        }else{assert.equal(dto.resultDigest,digest);assert.equal(currentBytes,bytes);}
        assert.equal(dto.palaces.length,12);assert.equal(dto.publication,'WITHHELD');assert.equal(dto.interpretation,null);
        assert.ok(dto.citations.every(c=>!c.sentenceEligible));await tick();
    }
    reports.push({caseId:c.id,calendarCertainty:cast.calendar.certainty,canonicalCastAndDigestMs:castMs,canonicalRecastPreparationMs:preparationMs,
        firstAggregationMs:aggregation[0],firstTwelvePalaceProjectionMs:projection[0],warmAggregation:stats(aggregation.slice(1)),
        warmTwelvePalaceProjection:stats(projection.slice(1)),referenceValidationMs:validationMs,palaces:12,units:119,citations:124,
        statusCounts:counts,serializedBytes:bytes,resultDigest:digest});
}
global.gc();await tick();await tick();const after=memory();observer.disconnect();
const events=gcEvents.slice(eventsBefore);
const git=arg=>execFileSync('git',arg,{cwd:root,encoding:'utf8'}).trim();
const report={schemaVersion:'b3.m6-engineering-benchmark/1',testedCommit:git(['rev-parse','HEAD']),workingTreeDirty:git(['status','--porcelain']).length>0,
    environment:{node:process.version,platform:platform(),arch:arch(),cpu:cpus()[0]?.model,availableParallelism:availableParallelism()},
    methodology:{scope:'Three canonical casts; full12-palace evidence per chart; no public consumer or narrative',repeat,
        coldMeasurement:'Module import excluded; source loader included; OS page cache not reset',
        aggregation:'Existing P5/P4/P3/P2 evaluation plus bounded snapshot and stable identity rebinding',
        projection:'Complete12-palace index,citations,schema,hash,snapshot; not just one-palace selection',
        retention:'One loop iteration at a time; aggregate statistics only; no chart/evidence cache',
        limitations:['Single process and machine,not production worker/concurrency validation','Only three charts,no full natal/source correctness claim','RSS sampled at phase boundaries; maxRSS is process lifetime','Post-GC heap delta is not proof against all leaks','No mutable/synthetic contested input: actual Ref001 conflicts and missing-source statuses retained']},
    sourceLoadMs:loadMs,reports,memory:{before,after,sampledPeak:peak,heapDeltaBytes:after.heapUsed-before.heapUsed,maxRssBytes:process.resourceUsage().maxRSS*1024},
    gc:{count:events.length,durationMs:events.reduce((s,e)=>s+e.durationMs,0),kindCounts:events.reduce((s,e)=>({...s,[e.kind]:(s[e.kind]??0)+1}),{})}};
console.log(JSON.stringify(report,null,2));
