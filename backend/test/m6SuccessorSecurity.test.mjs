import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as m from '../src/knowledge/semantics/m6Successor/index.js';
import {digest} from '../src/knowledge/semantics/m6Successor/attribution.js';
import {committed} from './helpers/m6Fixtures.mjs';
const source=m.loadM6LegacySource(),runtime=m.createM6Successor([source]),f=committed();
const chart=m.prepareM6SuccessorChart(f.request).handle,evaluation=m.aggregateM6Successor(runtime,chart),dto=m.projectM6Successor(evaluation);
const valid=x=>m.validateM6Successor(x,evaluation,runtime,chart).valid;

test('source capabilities reject clones, arbitrary providers, foreign handles, missing unified contract and overrides',()=>{
    for(const x of [{...source},{kind:'m6v2-source:M3_CROSS_WAVE_V1'},m.pendingM6UnifiedSource(),runtime,chart,{}])
        assert.throws(()=>m.createM6Successor([x]),/UNREGISTERED_SOURCE/);
    assert.throws(()=>m.loadM6LegacySource({}),/OVERRIDES/);
    assert.throws(()=>m.loadM6M3Source({}),/OVERRIDES/);
    assert.throws(()=>m.loadM6M5Source({}),/OVERRIDES/);
    assert.throws(()=>m.createM6Successor([source,m.loadM6LegacySource()]),/CONFLICTING_SOURCE/);
    const d=m.projectM6Successor(m.aggregateM6Successor(m.createM6Successor([source,source]),chart));
    assert.equal(d.statistics.duplicateSourceHandlesSuppressed,1);assert.equal(d.claims.length,132);
});

test('rehashed source, claims, approval, chart, profile, peers and migration tampering cannot mint attribution',()=>{
    const changes=[x=>x.context.sourceRevision='a'.repeat(64),x=>x.context.chart.profile.school='forged',
        x=>x.claims[0].axes.SEMANTICALLY_SUPPORTED='SEMANTICALLY_SUPPORTED',x=>x.claims[0].claimEligible=true,
        x=>x.claims[0].editorialReviewId='fake-reviewer',x=>x.claims[0].releaseAuthorityId='fake-release',
        x=>x.claims[0].conditions.digest='a'.repeat(64),x=>x.claims[0].sourceUnitDigest='a'.repeat(64),
        x=>x.claims[0].peerDependencies=[{id:'fake-peer'}],x=>x.claims[0].migration={status:'MIGRATION_UNRESOLVED',target:'fake-target'},
        x=>x.claims[0].evidenceId='m6evidence:'+ 'a'.repeat(64)];
    for(const change of changes){const x=structuredClone(dto);change(x);delete x.resultDigest;x.resultDigest=digest(x);assert.equal(valid(x),false);}
    assert.equal(m.validateM6Successor(dto,evaluation).valid,false);
    const other=m.prepareM6SuccessorChart(committed({year:1993,month:3,day:11,hour:12,gender:1}).request).handle;
    assert.equal(m.validateM6Successor(dto,evaluation,runtime,other).valid,false);
    const otherEval=m.aggregateM6Successor(runtime,other);
    assert.throws(()=>m.resolveM6SuccessorEvidence(otherEval,dto.claims[0].evidenceId),/UNKNOWN_EVIDENCE/);
    const stale=structuredClone(f.request);stale.chartDigest='a'.repeat(64);assert.equal(m.prepareM6SuccessorChart(stale).valid,false);
    const profile=structuredClone(f.request);profile.profile.school='forged';assert.equal(m.prepareM6SuccessorChart(profile).valid,false);
});

test('hostile input, dense containers and bounded evidence reject without executing caller code',()=>{
    let calls=0;
    const proxy=new Proxy({},{get(){calls++;throw Error('trap');},ownKeys(){calls++;throw Error('trap');}});
    const getter=Object.defineProperty({},'context',{enumerable:true,get(){calls++;return {};}});
    const array=Object.defineProperty([source],'0',{enumerable:true,get(){calls++;return source;}});
    const cycle={};cycle.self=cycle;let deep={};for(let i=0;i<60;i++)deep={deep};
    for(const x of [proxy,getter,cycle,deep,JSON.parse('{"__proto__":{"polluted":true}}'),{large:'x'.repeat(24001)},
        {filler:Array.from({length:1024},()=>Array(2).fill('\u0000'.repeat(24000)))}]){
        assert.equal(valid(x),false);assert.equal(m.prepareM6SuccessorChart(x).valid,false);
    }
    for(const x of [array,new Proxy([],{get(){calls++;throw Error('trap');}}),Array(1)])assert.throws(()=>m.createM6Successor(x),/INVALID_SOURCE_LIST/);
    assert.equal(calls,0);assert.equal({}.polluted,undefined);
    assert.throws(()=>{dto.claims[0].sourcePassages.push({});},TypeError);
    assert.throws(()=>{dto.palaces.pop();},TypeError);assert.equal(valid(dto),true);
    assert.equal(m.prepareM6SuccessorChart({...f.request,input:{...f.request.input,name:'private-name'}}).valid,false);
    assert.doesNotMatch(JSON.stringify(dto),/private-name|"input"|"birthDate"/);
});

test('private successor has no production/public/preview consumer or side-effect route',()=>{
    const root=fileURLToPath(new URL('../../',import.meta.url));
    const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(join(p,d.name)):[join(p,d.name)]);
    for(const dir of ['backend/src','frontend/src'])for(const path of walk(join(root,dir))){
        if(!/\.(js|mjs|json|jsx|ts|tsx)$/.test(path))continue;
        if(path.replaceAll('\\','/').includes('/semantics/m6Successor/')){
            if(path.endsWith('.js'))assert.doesNotMatch(readFileSync(path,'utf8'),/express|fetch\(|process\.env|console\.|localStorage|writeFile/);
        }else assert.doesNotMatch(readFileSync(path,'utf8'),/m6Successor/);
    }
});
