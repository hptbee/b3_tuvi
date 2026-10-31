// Engineering trust-boundary regressions using existing real ENGINE_CAST witnesses.
// No new domain outcomes, synthetic placements, release grants or HTTP route tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {castLocalChart,LOCAL_PROFILE,chartDigest} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {prepareV3Chart,evaluateV3Batch,evaluateV3Applicability,inspectPreparedP2Unit} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {buildP2PalaceEvidence,validateP2PalaceEvidence} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {loadP3Runtime,evaluateP3Runtime} from '../src/knowledge/semantics/interpretationV3/p3Runtime.js';
import {loadPalaceDossierRuntime,buildPalaceDossiers} from '../src/knowledge/semantics/interpretationV3/palaceDossiers.js';
import {loadWholeChartRuntime,buildWholeChartDossier} from '../src/knowledge/semantics/interpretationV3/wholeChartDossier.js';
import {loadM5P3Adapter,prepareM5P3Chart,evaluateM5ForP3,projectM5P3Evidence,validateM5P3Evidence} from '../src/knowledge/semantics/m5P3Adapter/index.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const wave1=loadP2Wave1(root),wave2=loadP2Wave2(root,wave1),adapter=loadM5P3Adapter();
const witness=(wave,id)=>wave.sources.contexts.flatMap(c=>c.packet.units).find(u=>u.unitId===id).witnesses[0].cast;
const fixture=input=>{
    const chart=castLocalChart(input).normalizedChart;
    const p2=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
    const m5=prepareM5P3Chart({input,profile:LOCAL_PROFILE,chartDigest:chartDigest(chart)});
    assert.equal(p2.valid,true); assert.equal(m5.valid,true);
    return {p2:p2.handle,m5:m5.handle};
};
const a=fixture(witness(wave1,'P2M3:pha_quan:menh:05'));
const b=fixture(witness(wave2,'M3:menh:liem_trinh:08a'));

test('actual Wave1 and Wave2 handles cannot bypass the documented 512-member batch bound by concatenation',()=>{
    const combined=[...wave1.corpus.entries.map(e=>e.handle),...wave1.handles,...wave2.handles];
    assert.equal(combined.length,610);
    const result=evaluateV3Batch(combined,a.p2);
    assert.equal(result.valid,false);assert.deepEqual(result.results,[]);
    assert.deepEqual(result.errors.map(e=>e.code),['INVALID_BATCH_BOUND']);
});

test('genuine capabilities from another private subsystem do not authenticate as charts or source units',()=>{
    assert.ok(inspectPreparedP2Unit(wave1.handles[0]));
    assert.throws(()=>evaluateM5ForP3(adapter,a.p2),/M5P3_UNPREPARED_CHART/);
    assert.throws(()=>evaluateM5ForP3(wave1.registry,a.m5),/M5P3_UNPREPARED_SOURCE/);
    assert.equal(evaluateV3Batch([wave1.handles[0]],a.m5).errors[0].code,'UNPREPARED_CHART');
    for(const foreign of [adapter,evaluateM5ForP3(adapter,a.m5),a.m5]){
        const result=evaluateV3Applicability(foreign,a.p2);
        assert.equal(result.result,'NOT_EVALUABLE');
        assert.equal(result.errors[0].code,'UNPREPARED_INPUT');
    }
});

test('P3/P4/P5 consumers reject an actual M5 chart capability and an actual foreign source capability',()=>{
    const corpus=wave1.corpus;
    const consumers=[
        [evaluateP3Runtime,loadP3Runtime(root,corpus),'P3_UNPREPARED_CONTEXT'],
        [buildPalaceDossiers,loadPalaceDossierRuntime(root,corpus),'P4_UNPREPARED_CONTEXT'],
        [buildWholeChartDossier,loadWholeChartRuntime(root,corpus),'P5_UNPREPARED_CONTEXT'],
    ];
    for(const [build,handle,error] of consumers){
        assert.throws(()=>build(handle,a.m5),new RegExp(error));
        assert.throws(()=>build(adapter,a.p2),new RegExp(error));
    }
});

test('an authentic M5 DTO remains private and cannot be replayed as P2 palace evidence',()=>{
    const dto=projectM5P3Evidence(evaluateM5ForP3(adapter,a.m5));
    assert.equal(validateM5P3Evidence(dto,adapter,a.m5).valid,true);
    assert.equal(dto.publication,'WITHHELD');assert.equal(dto.interpretation.content,null);
    assert.equal(dto.interpretation.execution,'NONE');
    assert.equal(validateP2PalaceEvidence(dto,wave1.registry,a.p2).valid,false);
    assert.throws(()=>buildP2PalaceEvidence(adapter,a.p2),/P2_UNPREPARED_INTEGRATION/);
    assert.throws(()=>buildP2PalaceEvidence(wave1.registry,a.m5),/P2_UNPREPARED_INTEGRATION/);
});

test('cross-wave ENGINE_CAST witness contexts cannot validate a stale M5 result from the other chart',()=>{
    const dto=projectM5P3Evidence(evaluateM5ForP3(adapter,a.m5));
    const other=projectM5P3Evidence(evaluateM5ForP3(adapter,b.m5));
    assert.notEqual(dto.chart.revision,other.chart.revision);
    assert.equal(validateM5P3Evidence(dto,adapter,b.m5).valid,false);
    assert.equal(validateM5P3Evidence(other,adapter,a.m5).valid,false);
    assert.equal(validateM5P3Evidence(other,adapter,b.m5).valid,true);
});
