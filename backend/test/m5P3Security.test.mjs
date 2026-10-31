import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {castLocalChart,LOCAL_PROFILE,chartDigest} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {FORMATION_DEFINITIONS_V1} from '../src/knowledge/semantics/formationsV3/definitions.js';
import {loadM5P3Adapter,prepareM5P3Chart,evaluateM5ForP3,projectM5P3Evidence,validateM5P3Evidence} from '../src/knowledge/semantics/m5P3Adapter/index.js';

const adapter=loadM5P3Adapter(),clone=structuredClone;
function fixture(year=1984,month=4,hour=18){
    const input={year,month,day:15,hour,gender:1},chart=castLocalChart(input).normalizedChart;
    const committed={input,profile:LOCAL_PROFILE,chartDigest:chartDigest(chart)},p=prepareM5P3Chart(committed);
    assert.equal(p.valid,true);return {committed,handle:p.handle,dto:projectM5P3Evidence(evaluateM5ForP3(adapter,p.handle))};
}
const real=fixture();

test('arbitrary definitions, evidence, roots, conventions and peer options never cross the adapter capability boundary',()=>{
    let calls=0;const hostile=new Proxy({},{get(){calls++;throw Error('trap');},ownKeys(){calls++;throw Error('trap');}});
    for(const override of [hostile,{sources:new Map()},{definitions:FORMATION_DEFINITIONS_V1},{relations:[]},{conventions:[]},'/tmp/fake-source-root']){
        assert.throws(()=>loadM5P3Adapter(override),/OVERRIDES_FORBIDDEN/);
        assert.throws(()=>evaluateM5ForP3(adapter,real.handle,override),/OVERRIDES_FORBIDDEN/);
        assert.throws(()=>projectM5P3Evidence(evaluateM5ForP3(adapter,real.handle),override),/OVERRIDES_FORBIDDEN/);
    }
    assert.throws(()=>evaluateM5ForP3(hostile,real.handle),/UNPREPARED_SOURCE/);assert.equal(calls,0);
});

test('synthetic definitions and provenance cannot impersonate production IDs or acquire a recast chart capability',()=>{
    const synthetic={...clone(FORMATION_DEFINITIONS_V1[1]),usage:'synthetic_test_fixture',source:null};
    assert.throws(()=>loadM5P3Adapter({definitions:[synthetic],sources:new Map([['FD-02',{state:'COMPLETE'}]])}),/OVERRIDES_FORBIDDEN/);
    for(const raw of [{kind:'m5-p3-chart-capability/1'},
        {chart:{ok:true,palaces:Array(12).fill({})},provenance:{kind:'ENGINE_CAST'}},
        {...real.committed,chart:{palaces:[]}}, {...real.committed,definition:synthetic},
        {...real.committed,provenance:{kind:'ENGINE_CAST'}}])assert.equal(prepareM5P3Chart(raw).valid,false);
    assert.throws(()=>evaluateM5ForP3(adapter,{kind:'m5-p3-chart-capability/1'}),/UNPREPARED_CHART/);
    assert.throws(()=>projectM5P3Evidence({kind:'m5-p3-evaluation-capability/1'}),/UNPREPARED_EVALUATION/);
});

test('fully rehashed caller mutations cannot replace source, structural, qualification or interpretation evidence',()=>{
    for(const edit of [
        d=>d.sourceRevision='0'.repeat(64),d=>d.chart.revision='0'.repeat(64),d=>d.chart.conventionDigest='0'.repeat(64),
        d=>d.contextId='m5p3:'+'0'.repeat(64),d=>d.records[1].definitionId='FD-FAKE',
        d=>d.records[1].definitionDigest='0'.repeat(64),d=>d.records[1].sourceIdentity.sourceId='forged',
        d=>d.records[1].sourceIdentity.passageDigest='0'.repeat(64),d=>d.records[1].sourceEvidence.state='INCOMPLETE',
        d=>d.records[0].m5Evidence.status='APPLIES',d=>d.records[0].m5Evidence.interpretationAllowed=true,
        d=>d.records[0].structural.applicability='CONTESTED',d=>d.records[0].structural.conditionTruth='MATCH',
        d=>d.records[0].specification.readings[0].exclusion=null,d=>d.records[0].unresolvedOperands.blocked=[],
        d=>d.records[3].breakingConditions.interpretiveEffect='APPROVED',
        d=>d.records[3].specification.qualifiers=[],d=>d.records[5].conventionDependencies.unapproved=['FAKE'],
        d=>d.records[5].sourceIdentity.locator='foreign',d=>d.records[0].reasonCodes.interpretation=[],
        d=>d.records[0].interpretation.content='fabricated meaning',d=>d.interpretation.execution='APPROVED',
        d=>d.publication='RELEASED',d=>d.records[0].unexpected={approved:true},
    ]){
        const dto=clone(real.dto);edit(dto);const {resultDigest,...content}=dto;dto.resultDigest=sha256Hex(canonicalJson(content));
        assert.equal(validateM5P3Evidence(dto,adapter,real.handle).valid,false);
    }
});

test('peer duplicates, omissions, contradictory injections, foreign anchors and stale/cross-chart contexts reject',()=>{
    for(const edit of [
        d=>d.peerContext.memberIds.pop(),d=>d.peerContext.memberIds[1]=d.peerContext.memberIds[0],
        d=>d.peerContext.relations.push(clone(d.peerContext.relations[0])),
        d=>d.peerContext.relations[0].peerEffect='NONE',d=>d.peerContext.relations[0].right='CSI-v1-fake',
        d=>Object.assign(d.peerContext.relations[0],{scope:'CROSS_PALACE',anchorPair:{left:'menh',right:'quan_loc'}}),
        d=>d.peerContext.chartRevision='0'.repeat(64),d=>d.peerContext.sourceRevision='0'.repeat(64),
        d=>d.peerContext.starUnitIntegration='READY',d=>d.peerContext.crossWaveOverlap='DISJOINT',
        d=>d.records[0].peerReferences.push({relationId:'FAKE',definitionId:'P2-FAKE',result:'APPLIES',live:true}),
        d=>d.records[0].peerReferences[0].availability='MISSING_ENCODING_OR_BATCH_MEMBER',
    ]){const dto=clone(real.dto);edit(dto);assert.equal(validateM5P3Evidence(dto,adapter,real.handle).valid,false);}
    const foreign=fixture(1988,6,7);
    assert.equal(validateM5P3Evidence(real.dto,adapter,foreign.handle).valid,false);
    assert.equal(validateM5P3Evidence(foreign.dto,adapter,real.handle).valid,false);
    for(const r of real.dto.records)assert.deepEqual(r.peerReferences.map(p=>p.relationId),r.peerReferences.map(p=>p.relationId).sort());
});

test('unknown convention/profile values and calendar certainty claims cannot override canonical casting',()=>{
    for(const [key,value] of [['schoolId','foreign'],['brightnessProfile','APPROVED_BY_CALLER'],['calendarConvention','lap_xuan'],['tuHoaTable','foreign']]){
        const committed=clone(real.committed);committed.profile[key]=value;
        assert.equal(prepareM5P3Chart(committed).valid,false);
    }
    const stale=clone(real.committed);stale.input.month=6;assert.equal(prepareM5P3Chart(stale).valid,false);
    const invalid=clone(real.committed);invalid.input.day=32;assert.equal(prepareM5P3Chart(invalid).valid,false);
    const typed=clone(real.committed);typed.input.year='1984';assert.equal(prepareM5P3Chart(typed).valid,false);
    const dto=clone(real.dto);dto.chart.calendar.certainty='BOUNDARY_UNCERTAIN';
    assert.equal(validateM5P3Evidence(dto,adapter,real.handle).valid,false);
});

test('getters, proxies, pollution, deep/oversized metadata and mutable evidence fail closed without cross-request state',()=>{
    let calls=0;const getter=Object.defineProperty({},'chart',{enumerable:true,get(){calls++;return {};}});
    const proxy=new Proxy({},{ownKeys(){calls++;throw Error('trap');}});const cycle={};cycle.self=cycle;
    let deep={};for(let n=0;n<40;n++)deep={deep};
    const inputs=[getter,proxy,cycle,deep,JSON.parse('{"__proto__":{"polluted":true}}'),
        JSON.parse('{"constructor":{"prototype":{"polluted":true}}}'),{large:'x'.repeat(8193)},
        {nested:Array.from({length:128},()=>Array(128).fill('\u0000'.repeat(8192)))}];
    for(const input of inputs){assert.equal(prepareM5P3Chart(input).valid,false);assert.equal(validateM5P3Evidence(input,adapter,real.handle).valid,false);}
    assert.equal(calls,0);assert.equal({}.polluted,undefined);
    assert.throws(()=>{real.dto.records[1].m5Evidence.evidence.state='CONFLICT';},TypeError);
    const copy=clone(real.dto);copy.records[1].m5Evidence.evidence.state='CONFLICT';
    assert.equal(validateM5P3Evidence(copy,adapter,real.handle).valid,false);
    assert.deepEqual(projectM5P3Evidence(evaluateM5ForP3(adapter,real.handle)),real.dto);
});

test('no public, narration, formation release, canonical P3/P4 or preview consumer imports the adapter',()=>{
    const root=fileURLToPath(new URL('../../',import.meta.url));
    const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(join(p,d.name)):[join(p,d.name)]);
    for(const dir of ['backend/src','frontend/src'])for(const path of walk(join(root,dir))){
        const normalized=path.replaceAll('\\','/');
        // Authorized private successor only; its own isolation test forbids production consumers.
        if(normalized.includes('/semantics/m5P3Adapter/')||normalized.endsWith('/semantics/m6Successor/index.js')||!/\.(js|mjs|json|jsx|ts|tsx)$/.test(path))continue;
        assert.doesNotMatch(readFileSync(path,'utf8'),/m5P3Adapter/);
    }
});
