// Aggregate-only, private M5/P3 benchmark. Never writes evidence, birth inputs, ledgers or releases.
import assert from 'node:assert/strict';
import {performance,PerformanceObserver,constants} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cpus,availableParallelism,totalmem,platform,arch} from 'node:os';
import {fileURLToPath} from 'node:url';
import {setImmediate as tick} from 'node:timers/promises';
import {getHeapStatistics} from 'node:v8';

const root=fileURLToPath(new URL('../../',import.meta.url)),script=fileURLToPath(import.meta.url);
const elapsed=start=>performance.now()-start;
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const memory=()=>{const m=process.memoryUsage();return {rss:m.rss,heapUsed:m.heapUsed};};
const maxRss=()=>process.resourceUsage().maxRSS*1024||null;
const sample={year:1984,month:4,day:15,hour:18,gender:1};
const chartDigest=chart=>{
    const canonical=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
    const {calendar:_calendar,...chartCore}=chart;
    return hash(JSON.stringify(canonical({...chartCore,input:{...chart.input,name:''}})));
};
function* cohort(limit){
    let count=0;
    for(let year=1984;year<=1995;year++)for(let month=1;month<=12;month++)for(const hour of [0,6,12,18])for(const gender of [1,-1]){
        if(count++===limit)return;yield {year,month,day:15,hour,gender};
    }
}
function stats(values){
    if(!values.length)return null;
    const sorted=[...values].sort((a,b)=>a-b);
    return {count:values.length,meanMs:values.reduce((a,b)=>a+b,0)/values.length,
        p95Ms:sorted[Math.ceil(.95*values.length)-1],minMs:sorted[0],maxMs:sorted.at(-1)};
}
async function cold(mode){
    const began=performance.now();
    const module=await import(mode==='adapter'?'../src/knowledge/semantics/m5P3Adapter/index.js':'../src/knowledge/semantics/formationsV3/index.js');
    const capability=mode==='adapter'?module.loadM5P3Adapter():module.loadFormationSources(root);
    const initializationMs=elapsed(began);
    const {castLocalChart,LOCAL_PROFILE}=await import('../src/knowledge/semantics/interpretationV3/natalCast.js');
    const castStart=performance.now(),cast=castLocalChart(sample),digest=chartDigest(cast.normalizedChart),castAndDigestMs=elapsed(castStart);
    const prepareStart=performance.now();
    const chart=mode==='adapter'?module.prepareM5P3Chart({input:sample,profile:LOCAL_PROFILE,chartDigest:digest})
        :module.prepareFormationChart({chart:cast.normalizedChart,provenance:{kind:'ENGINE_CAST'}});
    assert.equal(chart.valid,true);
    const preparationMs=elapsed(prepareStart),evaluateStart=performance.now();
    const evaluated=mode==='adapter'?module.evaluateM5ForP3(capability,chart.handle)
        :module.evaluateFormationBatch(module.FORMATION_DEFINITIONS_V1.map(d=>d.definitionId),chart.handle,{sources:capability});
    const evaluationMs=elapsed(evaluateStart),projectStart=performance.now();
    const output=mode==='adapter'?module.projectM5P3Evidence(evaluated):evaluated;
    const projectionMs=mode==='adapter'?elapsed(projectStart):null;
    return {initializationMs,castAndDigestMs,preparationMs,evaluationMs,projectionMs,totalFirstRunMs:elapsed(began),
        outputBytes:Buffer.byteLength(JSON.stringify(output)),sampledMemory:memory(),maxRssLifetimeBytes:maxRss()};
}
if(process.argv[2]?.startsWith('--cold-worker=')){
    const mode=process.argv[2].slice('--cold-worker='.length);
    if(!['m5','adapter'].includes(mode)||process.argv.length!==3)throw Error('INVALID_COLD_MODE');
    console.log(JSON.stringify(await cold(mode)));
}else{
    const options={sizes:[1,10,100,1152],repeat:2};
    for(const arg of process.argv.slice(2)){
        if(arg.startsWith('--sizes='))options.sizes=arg.slice(8).split(',').map(Number);
        else if(arg.startsWith('--repeat='))options.repeat=Number(arg.slice(9));
        else throw Error('UNKNOWN_BENCHMARK_OPTION');
    }
    if(!options.sizes.length||options.sizes.some(n=>![1,10,100,1152].includes(n))||new Set(options.sizes).size!==options.sizes.length||
        !Number.isInteger(options.repeat)||options.repeat<1||options.repeat>5)throw Error('INVALID_BENCHMARK_OPTIONS');
    const coldStarts={};
    for(const mode of ['m5','adapter'])coldStarts[mode]=JSON.parse(execFileSync(process.execPath,['--expose-gc',script,`--cold-worker=${mode}`],{maxBuffer:1024*1024,encoding:'utf8'}));
    const setup=performance.now();
    const [m5,adapter,natal]=await Promise.all([
        import('../src/knowledge/semantics/formationsV3/index.js'),import('../src/knowledge/semantics/m5P3Adapter/index.js'),
        import('../src/knowledge/semantics/interpretationV3/natalCast.js')]);
    const sources=m5.loadFormationSources(root),sourceHandle=adapter.loadM5P3Adapter(),ids=m5.FORMATION_DEFINITIONS_V1.map(d=>d.definitionId);
    const warmProcessInitializationMs=elapsed(setup);
    const gc={count:0,durationMs:0,forcedCount:0,byKind:{}};
    const observer=new PerformanceObserver(list=>{for(const entry of list.getEntries()){
        gc.count++;gc.durationMs+=entry.duration;const kind=String(entry.detail?.kind??'UNKNOWN');gc.byKind[kind]=(gc.byKind[kind]??0)+1;
        if((entry.detail?.flags??0)&constants.NODE_PERFORMANCE_GC_FLAGS_FORCED)gc.forcedCount++;
    }});
    observer.observe({entryTypes:['gc']});
    const flush=async()=>{await tick();await tick();};
    const forceGC=async()=>{if(global.gc)global.gc();await flush();};
    const stressRelations=Array.from({length:32},(_,i)=>({usage:'synthetic_test_fixture',relationId:`SYNTH-BENCH-${String(i).padStart(2,'0')}`,
        left:'FD-02',right:'FD-01',scope:'SAME_ANCHOR',peerEffect:'NONE',relationStatus:'UNRESOLVED',
        relationClass:'UNRESOLVED_SOURCE_DISAGREEMENT',evidenceRefs:['SYNTHETIC_NON_ACTIVATING_BENCHMARK_ONLY']}));
    // Warm once, without keeping its evidence/capabilities. No alternative definition or convention is installed.
    {
        const c=natal.castLocalChart(sample),p=adapter.prepareM5P3Chart({input:sample,profile:natal.LOCAL_PROFILE,chartDigest:chartDigest(c.normalizedChart)});
        assert.equal(p.valid,true);adapter.projectM5P3Evidence(adapter.evaluateM5ForP3(sourceHandle,p.handle));
    }
    const runs=[];
    for(const size of options.sizes){
        await forceGC();const before=memory(),gcBefore=structuredClone(gc),began=performance.now();
        const times=Object.fromEntries(['castAndDigest','m5Preparation','m5Evaluation','adapterPreparation','adapterEvaluation','projection',
            'adapterTotal','repeatedEvaluation','repeatedProjection','validation','peerBaseline','peerStress'].map(k=>[k,[]]));
        let peak={...before},count=0,totalBytes=0,maxBytes=0;const semantic=createHash('sha256'),outcomes={},certainty={};
        for(const input of cohort(size)){
            let start=performance.now();const cast=natal.castLocalChart(input),digest=chartDigest(cast.normalizedChart);times.castAndDigest.push(elapsed(start));
            start=performance.now();const direct=m5.prepareFormationChart({chart:cast.normalizedChart,provenance:{kind:'ENGINE_CAST'}});times.m5Preparation.push(elapsed(start));assert.equal(direct.valid,true);
            start=performance.now();const baseline=m5.evaluateFormationBatch(ids,direct.handle,{sources});times.m5Evaluation.push(elapsed(start));assert.equal(baseline.valid,true);
            start=performance.now();const prepared=adapter.prepareM5P3Chart({input,profile:natal.LOCAL_PROFILE,chartDigest:digest});const prepMs=elapsed(start);times.adapterPreparation.push(prepMs);assert.equal(prepared.valid,true);
            start=performance.now();const evaluation=adapter.evaluateM5ForP3(sourceHandle,prepared.handle);const evalMs=elapsed(start);times.adapterEvaluation.push(evalMs);
            start=performance.now();const dto=adapter.projectM5P3Evidence(evaluation);const projectMs=elapsed(start);times.projection.push(projectMs);times.adapterTotal.push(prepMs+evalMs+projectMs);
            assert.equal(JSON.stringify(dto.records.map(r=>r.m5Evidence)),JSON.stringify(baseline.results),'canonical M5 evidence must be byte-equivalent');
            assert.ok(dto.records.every(r=>r.interpretation.content===null&&r.publication==='WITHHELD'));
            const serialized=JSON.stringify(dto),bytes=Buffer.byteLength(serialized);totalBytes+=bytes;maxBytes=Math.max(maxBytes,bytes);semantic.update(serialized);semantic.update('\n');
            for(const r of dto.records){const key=`${r.definitionId}:${r.structural.applicability}`;outcomes[key]=(outcomes[key]??0)+1;}
            certainty[cast.calendar.certainty]=(certainty[cast.calendar.certainty]??0)+1;
            for(let repeat=0;repeat<options.repeat;repeat++){
                start=performance.now();const repeated=adapter.evaluateM5ForP3(sourceHandle,prepared.handle);times.repeatedEvaluation.push(elapsed(start));
                start=performance.now();const projected=adapter.projectM5P3Evidence(repeated);times.repeatedProjection.push(elapsed(start));
                assert.equal(JSON.stringify(projected),serialized,'repeat/context/source determinism');
            }
            // Validation samples are explicit and separate; they perform another full rederivation.
            if(count%32===0){start=performance.now();assert.equal(adapter.validateM5P3Evidence(dto,sourceHandle,prepared.handle).valid,true);times.validation.push(elapsed(start));}
            if(count<100){
                start=performance.now();const control=m5.evaluateFormationBatch(ids,direct.handle,{sources});times.peerBaseline.push(elapsed(start));
                start=performance.now();const stress=m5.evaluateFormationBatch(ids,direct.handle,{sources,relations:stressRelations});times.peerStress.push(elapsed(start));
                assert.equal(stress.valid,true);assert.deepEqual(stress.results.map(r=>r.status),control.results.map(r=>r.status));
            }
            const now=memory();peak={rss:Math.max(peak.rss,now.rss),heapUsed:Math.max(peak.heapUsed,now.heapUsed)};
            count++;if(count%16===0)await flush(); // One full chart at a time, not an evidence-object cohort cache.
        }
        await flush();const wallMs=elapsed(began),beforeFinalGc=memory();await forceGC();const afterGc=memory();
        runs.push({charts:count,wallMs,timings:Object.fromEntries(Object.entries(times).map(([k,v])=>[k,stats(v)])),
            evidence:{meanBytes:totalBytes/count,maxBytes,semanticSha256:semantic.digest('hex')},outcomes,calendarCertainty:certainty,
            memory:{before,sampledPeak:peak,beforeFinalGc,afterGc,heapGrowthAfterGcBytes:global.gc?afterGc.heapUsed-before.heapUsed:null,maxRssLifetimeBytes:maxRss()},
            gc:{observed:true,forcedAvailable:Boolean(global.gc),count:gc.count-gcBefore.count,durationMs:gc.durationMs-gcBefore.durationMs,
                forcedCount:gc.forcedCount-gcBefore.forcedCount,
                byKind:Object.fromEntries(Object.entries(gc.byKind).map(([kind,count])=>[kind,count-(gcBefore.byKind[kind]??0)]).filter(([,count])=>count>0))},
            peerStress:{synthetic:true,canonicalRelations:m5.FORMATION_RELATIONS_V1.length,extraNonActivatingRelations:32,
                samples:times.peerStress.length,meanDeltaMs:stats(times.peerStress).meanMs-stats(times.peerBaseline).meanMs,
                limitation:'Fixed canonical FREL cost cannot be disabled independently; this is extra synthetic NONE-edge stress, not source-authorized interoperability.'}});
    }
    observer.disconnect();
    const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
    console.log(JSON.stringify({schemaVersion:'b3.m5-p3-benchmark/1',evidenceClass:'ENGINE_CAST_COMPARATIVE_AND_SYNTHETIC_STRESS',
        measuredAtUtc:new Date().toISOString(),testedCommit:git(['rev-parse','HEAD']),workingTreeDirty:Boolean(git(['status','--porcelain'])),
        environment:{node:process.version,platform:platform(),arch:arch(),cpu:cpus()[0]?.model,logicalCpus:cpus().length,
            availableParallelism:availableParallelism(),totalMemoryBytes:totalmem(),heapLimitBytes:getHeapStatistics().heap_size_limit},
        options,cohort:'1984..1995 x months1..12 x hours0/6/12/18 x gender1/-1; day15; prefixes for small runs; B3 canonical casts',
        coldStarts,warmProcessInitializationMs,runs,
        limitations:['No independently certified natal goldens or source/adoption authority.',
            'Warm process includes both baseline and adapter modules; maxRSS is lifetime, sampled heap/RSS can miss transient peaks.',
            'Adapter total includes its backend recast; baseline cast/preparation/evaluation are reported separately.',
            'Per-run GC deltas exclude initial forced collection and include final forced collection; timings vary with JIT, scheduler and hardware.',
            'Cold workers are fresh Node processes; OS caches are not reset and single cold observations are not an optimization comparison.',
            'All evidence is streamed, not retained; repeated calls assert byte determinism, not an optimization or cache.']},null,2));
}
