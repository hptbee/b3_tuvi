import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { castLocalChart,LOCAL_PROFILE,chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { FORMATION_DEFINITIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { loadFormationSources } from '../src/knowledge/semantics/formationsV3/sources.js';
import { fileURLToPath } from 'node:url';
import {loadM5P3Adapter,prepareM5P3Chart,evaluateM5ForP3,projectM5P3Evidence,validateM5P3Evidence,mapM5StructuralStatus} from '../src/knowledge/semantics/m5P3Adapter/index.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),adapter=loadM5P3Adapter();
const sources=loadFormationSources(root),ids=FORMATION_DEFINITIONS_V1.map(d=>d.definitionId);
function fixture(year,month,hour,gender=1){
    const input={year,month,day:15,hour,gender},cast=castLocalChart(input),committed={input,profile:LOCAL_PROFILE,chartDigest:chartDigest(cast.normalizedChart)};
    const prepared=prepareM5P3Chart(committed);assert.equal(prepared.valid,true);
    return {...cast,committed,handle:prepared.handle,dto:projectM5P3Evidence(evaluateM5ForP3(adapter,prepared.handle))};
}
const row=(dto,id)=>dto.records.find(r=>r.definitionId===id);

test('registered six definitions and unsourced peer project byte-equivalent M5 evidence with independent source hashes',()=>{
    const f=fixture(1984,4,18),legacy=prepareFormationChart({chart:f.normalizedChart,provenance:{kind:'ENGINE_CAST'}});
    const batch=evaluateFormationBatch(ids,legacy.handle,{sources});
    assert.equal(f.dto.records.length,7);assert.equal(f.dto.records.filter(r=>r.usage==='source_bound').length,6);
    for(const r of f.dto.records){
        const original=batch.results.find(x=>x.definitionId===r.definitionId);
        assert.equal(JSON.stringify(r.m5Evidence),JSON.stringify(original));
        assert.equal(r.interpretation.content,null);assert.equal(r.interpretation.execution,'NONE');assert.equal(r.publication,'WITHHELD');
        assert.equal(r.structural.applicability,original.status);
        if(r.sourceIdentity){
            const text=readFileSync(new URL(r.sourceIdentity.spanFile,new URL('../../',import.meta.url)),'utf8').replace(/\r\n/g,'\n').trim();
            assert.equal(createHash('sha256').update(text).digest('hex'),r.sourceIdentity.passageDigest);
            assert.equal(r.sourceEvidence.state,'COMPLETE');
        }
    }
    assert.equal(validateM5P3Evidence(f.dto,adapter,f.handle).valid,true);
    assert.equal(validateM5P3Evidence(JSON.parse(JSON.stringify(f.dto)),adapter,f.handle).valid,true);
    assert.equal(f.dto.chart.revision,f.committed.chartDigest);assert.equal(f.dto.peerContext.starUnitIntegration,'NOT_INTEGRATED');
});

test('six source-derived real geometry witnesses keep positive/unknown/negative structural outcomes separate from meaning',()=>{
    const cases=[
        ['FD-01',1988,6,7,3,'UNRESOLVED'],['FD-02',1984,4,18,8,'APPLIES'],
        ['FD-03',1984,5,20,8,'UNRESOLVED'],['FD-04',1984,3,16,8,'UNRESOLVED'],
        // Existing M5 D20: Tử Vi is outside both anchors; no fabricated real FD-05 positive geometry.
        ['FD-05',1984,1,0,2,'DOES_NOT_APPLY'],['FD-06',1984,1,6,11,'APPLIES'],
    ];
    for(const [id,y,m,h,menh,expected] of cases){
        const f=fixture(y,m,h),r=row(f.dto,id);
        assert.equal(f.tuviInfo.menh,menh,id); // Raw engine fact, not the formation evaluator's result.
        if(id==='FD-05'){
            const host=Object.entries(f.tuviInfo.boxes).filter(([,box])=>box.majorStars.some(s=>s.startsWith('Tử Vi'))).map(([b])=>Number(b));
            assert.deepEqual(host,[3]);assert.ok(![2,6].includes(host[0]));
        }
        assert.equal(r.structural.applicability,expected,id);
        assert.equal(r.interpretation.status,'UNAVAILABLE');assert.equal(r.interpretation.authority,'OWNER_DECISION_BLOCKED');
        assert.ok(r.reasonCodes.interpretation.includes('D2_NOT_ADOPTED'));
    }
    const negative=fixture(1984,1,0);
    for(const id of ['FD-01','FD-03','FD-04','FD-05','FD-06'])assert.equal(row(negative.dto,id).structural.applicability,'DOES_NOT_APPLY',id);
});

test('source disagreements, unspecified sets, cross-palace qualifiers and Tuần/Triệt remain intact',()=>{
    const conflict=row(fixture(1988,6,7).dto,'FD-01');
    assert.ok(conflict.reasonCodes.structural.includes('SOURCE_DISAGREEMENT_OPEN'));
    assert.deepEqual(conflict.m5Evidence.readings.map(r=>r.outcome),['UNRESOLVED','APPLIES']);
    assert.ok(conflict.unresolvedOperands.blocked.some(b=>b.operand==='Sát'));
    const cross=row(fixture(1984,3,16).dto,'FD-04');
    assert.deepEqual(cross.m5Evidence.matchedAnchors,['quan_loc']);
    assert.deepEqual(cross.specification.anchors,['menh','quan_loc']);
    assert.equal(cross.breakingConditions.interpretiveEffect,'NOT_AUTHORIZED');
    const tuan=fixture(1986,2,6),q=row(tuan.dto,'FD-04');
    assert.equal(tuan.tuviInfo.boxes[12].isTuan,true);
    assert.ok(q.reasonCodes.structural.includes('BLOCKED_OPERAND:marker'));
    const triet=fixture(1984,2,12);
    assert.equal(triet.tuviInfo.boxes[9].isTriet,true);
    assert.equal(row(triet.dto,'FD-02').structural.applicability,'APPLIES'); // No invented marker exclusion for FD-02.
    assert.equal(row(triet.dto,'FD-02').interpretation.content,null);
});

test('full peer context preserves unsourced restrictions and source-named Rule E without adding star peers',()=>{
    const f=fixture(1994,2,0),peer=row(f.dto,'FD-P58'),one=row(f.dto,'FD-01');
    assert.equal(peer.structural.applicability,'UNRESOLVED');assert.equal(peer.sourceIdentity,null);
    assert.ok(peer.reasonCodes.structural.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    assert.equal(one.peerReferences[0].relationId,'FREL-01');assert.equal(one.peerReferences[0].live,true);
    assert.equal(one.peerReferences[0].anchorCheck,'SHARED');
    assert.equal(one.peerReferences[0].availability,'BATCH_MEMBER');
    assert.deepEqual(f.dto.peerContext.memberIds,['FD-01','FD-02','FD-03','FD-04','FD-05','FD-06','FD-P58']);
    assert.equal(f.dto.peerContext.crossWaveOverlap,'NOT_DECLARED');
});

test('pure status mapping preserves all seven structural codes and never grants interpretation (synthetic status controls)',()=>{
    for(const status of ['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED']){
        const mapped=mapM5StructuralStatus(status);assert.equal(mapped.applicability,status);
        assert.equal(mapped.interpretation.status,'UNAVAILABLE');assert.equal(mapped.publication,'WITHHELD');
    }
    assert.throws(()=>mapM5StructuralStatus('MATCH'),/UNKNOWN_STATUS/);
    // No fake real-natal witnesses for unobserved EXCLUDED/CONTESTED outcomes are constructed here.
});

test('opaque capabilities, exact identity and deterministic output reject caller evidence or chart replay',()=>{
    const a=fixture(1984,4,18),b=fixture(1988,6,7);
    assert.equal(validateM5P3Evidence(a.dto,adapter,b.handle).valid,false);
    assert.equal(validateM5P3Evidence({...a.dto,sourceRevision:'0'.repeat(64)},adapter,a.handle).valid,false);
    assert.throws(()=>projectM5P3Evidence(a.dto),/UNPREPARED_EVALUATION/);
    assert.throws(()=>evaluateM5ForP3({},a.handle),/UNPREPARED_SOURCE/);
    assert.throws(()=>evaluateM5ForP3(adapter,{}),/UNPREPARED_CHART/);
    assert.deepEqual(projectM5P3Evidence(evaluateM5ForP3(adapter,a.handle)),a.dto);
    assert.ok(Object.isFrozen(a.dto.records[0].m5Evidence.readings));
    assert.equal(prepareM5P3Chart({...a.committed,chartDigest:'0'.repeat(64)}).valid,false);
    assert.equal(prepareM5P3Chart({chart:a.normalizedChart,provenance:{kind:'ENGINE_CAST'}}).valid,false);
});

test('aggregate byte limits reject repeated large strings before serializing a container (M5P3-R01)',()=>{
    const raw={filler:Array.from({length:128},()=>Array(128).fill('x'.repeat(8192)))};
    const stringify=JSON.stringify;let containers=0;
    try{
        JSON.stringify=function(value,...args){
            if(value&&typeof value==='object'){containers++;throw Error('container serialization forbidden for this rejected input');}
            return stringify(value,...args);
        };
        assert.equal(validateM5P3Evidence(raw,{},{}).valid,false);
        assert.equal(containers,0);
    }finally{JSON.stringify=stringify;}
});
