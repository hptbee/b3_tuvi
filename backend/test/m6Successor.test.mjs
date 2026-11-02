// Engine-derived charts; literal source/status controls below are not certified natal goldens.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PALACE_FUNCTION_ORDER} from '../src/engine/palaceCatalog.js';
import * as m from '../src/knowledge/semantics/m6Successor/index.js';
import {indexAttributionRows,digest} from '../src/knowledge/semantics/m6Successor/attribution.js';
import {committed} from './helpers/m6Fixtures.mjs';
const providers=[m.loadM6LegacySource(),m.loadM6M3Source(),m.loadM6M5Source()];
const runtime=m.createM6Successor(providers),f=committed(),prepared=m.prepareM6SuccessorChart(f.request);
assert.equal(prepared.valid,true);
const evaluation=m.aggregateM6Successor(runtime,prepared.handle),dto=m.projectM6Successor(evaluation);
const claim=(id,ns='LEGACY_P2_V1')=>dto.claims.find(c=>c.identity.canonicalId===id&&c.identity.namespace===ns);

test('three actual providers preserve 804 identities, 12 function palaces and VCD without borrowing',()=>{
    // 132 legacy + 640 compiled cross-wave (610 + 25 wave 2e Thiên Đồng + 5 wave 2f Tử Vi/Thiên Phủ) + 15 original blocked + 10 wave archives + 7 M5.
    assert.equal(dto.claims.length,804);
    assert.deepEqual(dto.palaces.map(p=>p.palaceId),PALACE_FUNCTION_ORDER);
    assert.deepEqual(dto.statistics.registeredSourceKinds,['LEGACY_V1','M3_CROSS_WAVE_V1','M5_P3_V1']);
    assert.equal(dto.claims.filter(c=>c.identity.namespace==='M3_P2_V1').length,640);
    assert.equal(dto.claims.filter(c=>c.identity.namespace==='M3_ARCHIVE_V1').length,25);
    for(const p of dto.palaces){
        const raw=f.cast.normalizedChart.palaces.find(r=>r.functionId===p.palaceId);
        assert.equal(p.branchId,raw.branchId);
        assert.equal(p.vcd.isVcd,!raw.stars.some(s=>s.category==='chinh_tinh'));
        assert.equal(p.vcd.oppositePalaceId,f.cast.normalizedChart.palaces.find(r=>r.branchId===(raw.branchId+5)%12+1).functionId);
        assert.deepEqual(p.vcd.borrowedUnitIds,[]);
        assert.equal(p.vcd.borrowing,p.vcd.isVcd?'UNRESOLVED_D5':'NOT_APPLICABLE');
    }
    assert.equal(dto.wholeChart.bodyPalaceId,f.cast.normalizedChart.palaces.find(p=>p.isThan).functionId);
});

test('literal prior source-comparative controls retain positive, adverse, excluded and unresolved statuses',()=>{
    const expected={'CSI-v2-thien_dong-no_boc-04':'APPLIES','P2:liem_trinh:phuc_duc:2':'DOES_NOT_APPLY',
        'P2:thien_tuong:quan_loc:1a':'EXCLUDED','CSI-v1-tu_vi-phu_the-05':'CONTESTED',
        'CSI-v1-tu_vi-phu_the-06':'CONTESTED','P2:vu_khuc:thien_di:1':'UNRESOLVED',
        'CSI-v1-thien_phu-menh-16':'NOT_EVALUABLE','P2:tu_tuc:section:borrow':'NOT_EVALUABLE'};
    for(const [id,status] of Object.entries(expected))assert.equal(claim(id).evaluationStatus,status,id);
    assert.equal(claim('CSI-v1-thien_phu-menh-16').axes.SOURCE_BOUND,'NOT_ESTABLISHED');
    assert.deepEqual(claim('P2:tu_tuc:section:borrow').palaceIds,['tu_tuc']);
});

test('complete evidence resolver binds conditions, exclusions and Wave2 conventions without misclassifying relations',()=>{
    let supports=0,contradictions=0;
    for(const c of dto.claims){
        const full=m.resolveM6SuccessorEvidence(evaluation,c.evidenceId);
        assert.equal(digest(full.conditions),c.conditions.digest);
        assert.equal(digest(full.exclusions),c.exclusions.digest);
        assert.deepEqual(full.identity,c.identity);
        if(c.identity.namespace==='M3_P2_V1'){
            supports+=full.source.relations.filter(r=>['supports','qualifies'].includes(r.type)).length;
            assert.deepEqual(c.contradictions,full.source.relations.filter(r=>r.type==='contradicts'));
            contradictions+=c.contradictions.length;
            assert.deepEqual(c.conventionDependencies,full.source.archive.conventions??[]);
        }
    }
    assert.ok(supports>0);assert.ok(contradictions>0);
    const wave2=claim('M3:menh:thien_co:02a','M3_P2_V1');
    assert.ok(wave2.conventionDependencies.some(c=>c.id==='SCH.BRIGHTNESS'));
    assert.ok(wave2.conventionDependencies.some(c=>c.id==='SCOPE-1'));
});

test('every compiled Wave2 convention reference matches the independently read pinned packet',()=>{
    const pins=JSON.parse(readFileSync(new URL('../src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json',import.meta.url),'utf8'));
    let compiled=0,withConventions=0;
    for(const family of pins.families){
        const packet=JSON.parse(readFileSync(new URL(`../../${family.packetRef}`,import.meta.url),'utf8'));
        for(const raw of packet.units){
            const c=claim(raw.unitId,'M3_P2_V1');
            if(['MIGRATION_PENDING','BLOCKED_RESEARCH'].includes(raw.encodeStatus)){assert.equal(c,undefined);continue;}
            assert.ok(c,raw.unitId);
            compiled++;if(raw.conventions?.length)withConventions++;
            assert.deepEqual(c.conventionDependencies,raw.conventions??[],raw.unitId);
        }
    }
    // Direct packet inventory: wave2a 38 + wave2b 52 + wave2c 85 + wave2d 4 + wave2e 19 + wave2f 0 with conventions (234 compiled).
    assert.equal(compiled,234);assert.equal(withConventions,198);
});

test('migration, archives and peer boundaries remain unresolved; no authority can be inferred from structural truth',()=>{
    assert.ok(dto.wholeChart.migrationReferences.length>0);
    for(const c of dto.claims){
        assert.equal(c.claimEligible,false);assert.equal(c.sentenceEligible,false);
        assert.equal(c.axes.SEMANTICALLY_SUPPORTED,'NOT_ESTABLISHED');
        assert.equal(c.axes.EDITORIALLY_APPROVED,'NOT_ESTABLISHED');
        assert.equal(c.axes.PUBLICATION_AUTHORIZED,'NOT_AUTHORIZED');
        assert.equal(c.publication,'WITHHELD');assert.equal(c.method,'NONE');
        assert.equal(c.editorialReviewId,null);assert.equal(c.releaseAuthorityId,null);
        if(c.identity.namespace==='M3_ARCHIVE_V1')assert.equal(c.evaluationStatus,'NOT_EVALUABLE');
    }
    assert.equal(dto.context.unifiedSource.state,'MISSING_TRUSTED_INPUT');
    assert.deepEqual([dto.context.authority.D2,dto.context.authority.D4,dto.context.authority.D5],Array(3).fill('NOT_VERIFIED'));
    assert.equal(dto.interpretation,null);
});

test('missing source is explicit and not negative evidence; source order and fresh chart preparation are deterministic',()=>{
    const empty=m.projectM6Successor(m.aggregateM6Successor(m.createM6Successor([]),prepared.handle));
    assert.equal(empty.claims.length,0);assert.ok(empty.palaces.every(p=>p.evidenceAvailability==='NO_SOURCE'));
    const reordered=m.createM6Successor([...providers].reverse());
    const fresh=m.prepareM6SuccessorChart(f.request);
    assert.deepEqual(m.projectM6Successor(m.aggregateM6Successor(reordered,fresh.handle)),dto);
    assert.equal(m.validateM6Successor(dto,evaluation,runtime,prepared.handle).valid,true);
    assert.equal(m.validateM6Successor(dto,evaluation,reordered,fresh.handle).valid,false);
});

test('real FD-02 counterexamples follow literal empty-Menh condition, not fabricated star geometry',()=>{
    const rt=m.createM6Successor([providers[2]]);
    for(const [year,month,hour,expected] of [[1984,5,12,'APPLIES'],[1984,1,0,'DOES_NOT_APPLY']]){
        const c=committed({year,month,day:15,hour,gender:1}),p=m.prepareM6SuccessorChart(c.request);
        const raw=c.cast.normalizedChart.palaces.find(p=>p.functionId==='menh');
        assert.equal(raw.stars.some(s=>s.category==='chinh_tinh'),expected!=='APPLIES');
        const record=m.projectM6Successor(m.aggregateM6Successor(rt,p.handle)).claims.find(c=>c.identity.canonicalId==='FD-02');
        assert.equal(record.evaluationStatus,expected);assert.equal(record.claimEligible,false);
    }
});

test('pure synthetic identity truth table deduplicates exact headers, retains conflicting variants without voting',()=>{
    // Structural test vector only; never accepted as an opaque runtime source.
    const row={identity:{domain:'P2_UNIT',namespace:'synthetic_test_fixture',canonicalId:'identity'},evaluationStatus:'APPLIES',sourceUnitDigest:'a'};
    const indexed=indexAttributionRows([row,structuredClone(row),{...row,sourceUnitDigest:'b',evaluationStatus:'EXCLUDED'}]);
    assert.equal(indexed.duplicatesSuppressed,1);assert.equal(indexed.records.length,2);
    assert.equal(indexed.conflicts[0].status,'CONFLICTING_IDENTITY');
    assert.ok(indexed.records.every(r=>r.identityConflict));
    assert.throws(()=>m.createM6Successor([row]),/UNREGISTERED_SOURCE/);
});
