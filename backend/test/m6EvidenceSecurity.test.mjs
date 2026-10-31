// Synthetic trust-boundary mutations; do not claim independently verified natal placements.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadM6Evidence,prepareM6Chart,aggregateM6Evidence,projectM6Evidence,validateM6Evidence} from '../src/knowledge/semantics/m6Evidence/index.js';
import {snapshot,M6_LIMITS} from '../src/knowledge/semantics/m6Evidence/bounds.js';
import {fixture,digest} from './helpers/m6Fixtures.mjs';
const runtime=loadM6Evidence(),f=fixture(runtime),dto=f.dto,clone=x=>structuredClone(x);
function forged(mutate){const d=clone(dto);mutate(d);const {resultDigest,...rest}=d;d.resultDigest=digest(rest);return d;}

test('only fixed source/chart/evaluation capabilities accepted; no override or arbitrary claims seam',()=>{
    assert.throws(()=>loadM6Evidence({sources:[],root:'/tmp'}),/OVERRIDES/);
    assert.throws(()=>aggregateM6Evidence(runtime,f.chartHandle,{claims:[]}),/OVERRIDES/);
    assert.throws(()=>aggregateM6Evidence({},f.chartHandle),/UNPREPARED/);
    assert.throws(()=>aggregateM6Evidence(runtime,{...f.chartHandle}),/UNPREPARED/);
    assert.throws(()=>projectM6Evidence({...f.evaluation}),/UNPREPARED/);
    assert.throws(()=>projectM6Evidence(f.evaluation,{}),/OVERRIDES/);
    assert.equal(validateM6Evidence(dto,{}).valid,false);
    assert.equal(validateM6Evidence(dto,f.evaluation,{}).valid,false);
    assert.equal(prepareM6Chart(f.request,{}).valid,false);
});

test('rehashed forged source, IDs, applicability, peers, definitions, convention and claim authority rejected',()=>{
    const id='P2:vu_khuc:thien_di:1';
    const mutations=[
        d=>{d.schemaVersion='b3.private-m6-evidence/2';},
        d=>{d.context.chart.revision='0'.repeat(64);},
        d=>{d.context.sourceRevision='0'.repeat(64);},
        d=>{d.context.chart.profile.chuMenhBy='menhChi';},
        d=>{d.context.sourceManifest.registries[0].lfSha256='0'.repeat(64);},
        d=>{d.evidence.units[id].source.evidence.lfSha256='0'.repeat(64);},
        d=>{d.evidence.units[id].condition={op:'true'};},
        d=>{d.evidence.units[id].applicability.result='APPLIES';},
        d=>{d.evidence.units[id].applicability.uncomputableAlternatives=[];},
        d=>{d.evidence.units[id].applicability.peers=[{unitId:'FAKE',result:'DOES_NOT_APPLY'}];},
        d=>{d.evidence.relations={};},
        d=>{d.evidence.disputes={};},
        d=>{d.palaces[0].unitIds.push(d.palaces[0].unitIds[0]);},
        d=>{d.palaces[0].unitIds.pop();},
        d=>{d.palaces[0].statusGroups.NOT_EVALUABLE=[];},
        d=>{d.palaces[0].vcd.borrowedUnitIds=[id];},
        d=>{d.palaces[0].vcd.borrowing='APPROVED';},
        d=>{d.citations[0].sentenceEligible=true;},
        d=>{d.citations[0].sourceUnitDigest='0'.repeat(64);},
        d=>{d.citations[0].evidenceRef=`/evidence/units/${id}`;},
        d=>{d.citations.push(d.citations[0]);},
        d=>{d.citations[0].claim='An invented prediction';},
        d=>{d.wholeChart.contestedUnitIds=[];},
        d=>{d.compatibility.crossWave='COMPLETE';},
        d=>{d.evidence.formations['P3-F-PT-REGISTRY'].applicability.result='APPLIES';},
        d=>{d.context.authority.reviewedInterpretation='APPROVED';},
        d=>{d.interpretation='Unsupported prose';},
        d=>{d.publication='RELEASED';},
        d=>{d.score=100;}
    ];
    for(let i=0;i<mutations.length;i++)assert.equal(validateM6Evidence(forged(mutations[i]),f.evaluation).valid,false,`mutation ${i}`);
    const bad=clone(dto);bad.resultDigest='f'.repeat(64);assert.equal(validateM6Evidence(bad,f.evaluation).valid,false);
});

test('committed chart validation refuses profiles, invalid digests, synthetic provenance and partial geometry',()=>{
    for(const mutate of [r=>{r.profile={...r.profile,brightnessProfile:'UNAPPROVED'};},r=>{r.profile={...r.profile,calendarConvention:'FAKE'};},
        r=>{r.chartDigest='0'.repeat(64);},r=>{r.chartDigest='invalid';},r=>{r.input.year='1993';},r=>{r.input.month=13;},
        r=>{r.provenance={kind:'ENGINE_CAST'};},r=>{r.chart={palaces:[]};},r=>{delete r.input.hour;}]){
        const request=clone(f.request);mutate(request);assert.equal(prepareM6Chart(request).valid,false);
    }
    const changed=clone(f.request);changed.input.hour=14;assert.equal(prepareM6Chart(changed).valid,false,'old digest cannot carry a new input');
});

test('getters, proxies, cycles, prototype pollution, depth and resource violations reject without user code execution',()=>{
    let calls=0;const getter=Object.defineProperty({},'context',{enumerable:true,get(){calls++;return {};}});
    const proxy=new Proxy({},{ownKeys(){calls++;throw Error('trap');},get(){calls++;throw Error('trap');}});
    const cycle={};cycle.self=cycle;let deep={};for(let i=0;i<60;i++)deep={deep};
    for(const value of [getter,proxy,cycle,deep,JSON.parse('{"__proto__":{"polluted":true}}'),JSON.parse('{"constructor":{"prototype":{"polluted":true}}}'),
        {large:'x'.repeat(M6_LIMITS.string+1)},{['x'.repeat(M6_LIMITS.string+1)]:true}]){
        assert.equal(prepareM6Chart(value).valid,false);assert.equal(validateM6Evidence(value,f.evaluation).valid,false);
    }
    assert.throws(()=>aggregateM6Evidence(proxy,f.chartHandle),/UNPREPARED/);assert.throws(()=>projectM6Evidence(proxy),/UNPREPARED/);
    assert.equal(calls,0);assert.equal({}.polluted,undefined);
    assert.throws(()=>{dto.evidence.units['P2:vu_khuc:thien_di:1'].statement.clause='FAKE';},TypeError);
    assert.throws(()=>{dto.palaces[0].unitIds.push('FAKE');},TypeError);
    assert.equal(validateM6Evidence(dto,f.evaluation).valid,true);
});

test('escaped aggregate-byte budget stops before serializing any hostile container',()=>{
    const bad={filler:Array.from({length:1024},()=>Array(2).fill('\u0000'.repeat(24000)))};
    const original=JSON.stringify;let containers=0;
    JSON.stringify=function(value,...rest){if(value&&typeof value==='object')containers++;return original(value,...rest);};
    try{assert.throws(()=>snapshot(bad),/M6_DATA_LIMIT/);assert.equal(containers,0);}finally{JSON.stringify=original;}
    assert.equal(validateM6Evidence(bad,f.evaluation).valid,false);
});

test('M6 is absent from all production/public/preview imports and no provider or route is introduced',()=>{
    const root=fileURLToPath(new URL('../../',import.meta.url));
    const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(join(p,d.name)):[join(p,d.name)]);
    for(const dir of ['backend/src','frontend/src'])for(const path of walk(join(root,dir))){
        const normalized=path.replaceAll('\\','/');
        // Authorized private successor only; its own isolation test forbids production consumers.
        if(normalized.includes('/semantics/m6Evidence/')||
            ['/semantics/m6Successor/index.js','/semantics/m6Successor/attribution.js'].some(p=>normalized.endsWith(p))||!/\.(js|mjs|json|jsx|ts|tsx)$/.test(path))continue;
        assert.doesNotMatch(readFileSync(path,'utf8'),/m6Evidence/);
    }
    const source=readFileSync(new URL('../src/knowledge/semantics/m6Evidence/index.js',import.meta.url),'utf8');
    assert.doesNotMatch(source,/express|fetch\(|process\.env|console\.|localStorage/);
});
