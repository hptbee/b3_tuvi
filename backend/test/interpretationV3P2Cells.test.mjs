// Existing independently documented natal contexts; no new interpretation claims.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadP2ExecutionCorpus, selectP2Units, evaluateP2Corpus, evaluateP2Cell } from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import { evaluateV3Batch, prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

const root=fileURLToPath(new URL('../../',import.meta.url)), corpus=loadP2ExecutionCorpus(root);
const evidence=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p5-domain-completeness/completeness-evidence.json',import.meta.url)));
test('registered cells retain exact source identities, including blocked and palace-level units',()=>{
    for(const raw of corpus.packet.units) {
        const selected=selectP2Units(corpus,raw.palace,raw.starId);
        assert.deepEqual(selected,corpus.packet.units.filter(u=>u.palace===raw.palace&&u.starId===raw.starId));
        assert.ok(Object.isFrozen(selected.find(u=>u.unitId===raw.unitId)));
    }
    assert.deepEqual(selectP2Units(corpus,'tai_bach','that_sat'),[]);
    assert.equal(corpus.packet.units.length,119);
    assert.ok(Object.isFrozen(corpus.packet.units[0]));
    assert.ok(Object.isFrozen(corpus.entries));
    assert.throws(()=>{corpus.packet.units[0].palace='tampered';},TypeError);
    assert.throws(()=>{corpus.packet.units[0].clause='tampered';},TypeError);
    assert.throws(()=>{corpus.authored[0].disposition='EXECUTABLE';},TypeError);
    assert.throws(()=>selectP2Units(corpus,'typo','that_sat'),/P2_INVALID_CELL/);
    assert.throws(()=>selectP2Units(corpus,'tai_bach','typo'),/P2_INVALID_CELL/);
    assert.ok(selectP2Units(corpus,'no_boc',null).every(u=>u.starId===null));
    assert.throws(()=>selectP2Units({packet:corpus.packet},'menh','thien_phu'),/P2_UNREGISTERED_CORPUS/);
    assert.throws(()=>evaluateP2Corpus({},{}),/P2_UNREGISTERED_CORPUS/);
});
test('three documented natal contexts use the complete peer batch deterministically',()=>{
    for(const fixture of evidence.contexts.slice(0,3)) {
        const [year,month,day]=fixture.solar.split('-').map(Number),hour=fixture.hourIndex*2;
        const chart=castLocalChart({year,month,day,hour,gender:fixture.sex==='female'?-1:1}).normalizedChart;
        const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(hour)});
        assert.equal(prepared.valid,true,fixture.id);
        const actual=evaluateP2Corpus(corpus,prepared.handle);
        assert.equal(actual.valid,true,fixture.id);
        assert.deepEqual(actual,evaluateP2Corpus(corpus,prepared.handle));
        assert.deepEqual(actual,evaluateV3Batch(corpus.entries.map(e=>e.handle),prepared.handle));
        const byId=new Map(actual.results.map(r=>[r.unitId,r]));
        for(const unit of corpus.packet.units.filter(u=>u.starId)) {
            const present=chart.palaces.find(p=>p.functionId===unit.palace).stars.some(s=>s.starId===unit.starId);
            const result=byId.get(unit.unitId)?.result;
            if(!present && result) assert.ok(['DOES_NOT_APPLY','NOT_EVALUABLE'].includes(result),`${fixture.id}: ${unit.unitId}: ${result}`);
        }
    }
});
test('three source-packet engine-cast witnesses retain positive, unknown and excluded outcomes',()=>{
    for(const [id,witnessId,expected] of [
        ['P2:vu_khuc:thien_di:2','cast_with_pha_quan','APPLIES'],
        ['P2:thai_duong:tat_ach:3','cast_hoa_ky','UNRESOLVED'],
        ['interp-quanshu-no-boc-thien-luong-host','cast_co_luong','EXCLUDED'],
    ]) {
        const unit=corpus.packet.units.find(u=>u.unitId===id),w=unit.witnesses.find(w=>w.id===witnessId);
        const chart=castLocalChart(w.cast).normalizedChart;
        for(const fact of w.requiredFacts) {
            const palace=chart.palaces.find(p=>p.functionId===fact.palace),stars=palace.stars.map(s=>s.starId);
            assert.equal(palace.branchName,fact.branch);
            if(fact.main) assert.deepEqual(palace.stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId).sort(),[...fact.main].sort());
            for(const star of fact.has??[]) assert.ok(stars.includes(star),star);
            for(const star of fact.lacks??[]) assert.ok(!stars.includes(star),star);
        }
        const handle=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(w.cast.hour)}).handle;
        const result=evaluateP2Corpus(corpus,handle).results.find(r=>r.unitId===id);
        assert.equal(result.result,expected,id);
        const cell=evaluateP2Cell(corpus,handle,unit.palace,unit.starId);
        assert.equal(cell.publication,'WITHHELD'); assert.equal(cell.method,'NONE');
        assert.equal(cell.units.find(u=>u.unit.unitId===id).applicability.result,expected);
        assert.equal(evaluateP2Cell(corpus,{},unit.palace,unit.starId).valid,false);
        assert.deepEqual(evaluateP2Cell(corpus,handle,'tai_bach','that_sat').units,[]);
        const blocked=evaluateP2Cell(corpus,handle,'tu_tuc','thien_co').units.find(u=>u.unit.unitId==='P2:thien_co:tu_tuc:4a');
        assert.equal(blocked.disposition,'BLOCKED_SOURCE');
        assert.equal(blocked.applicability.result,'NOT_EVALUABLE');
        const section=evaluateP2Cell(corpus,handle,'tu_tuc',null).units.find(u=>u.unit.unitId==='P2:tu_tuc:section:malefics');
        assert.equal(section.disposition,'BLOCKED_DOMAIN'); assert.equal(section.applicability.result,'NOT_EVALUABLE');
        const migration=corpus.entries.find(e=>e.disposition==='BLOCKED_MIGRATION' && corpus.packet.units.some(u=>u.unitId===e.id));
        const raw=corpus.packet.units.find(u=>u.unitId===migration.id);
        assert.equal(evaluateP2Cell(corpus,handle,raw.palace,raw.starId).units.find(u=>u.unit.unitId===raw.unitId).applicability.result,'NOT_EVALUABLE');
        if(witnessId==='cast_hoa_ky') assert.ok(result.unresolved.some(n=>n.reasonCode==='TU_HOA_BINDING_UNRESOLVED'));
        if(witnessId==='cast_co_luong') assert.ok(result.conventions.includes('SCOPE-1'));
    }
});
