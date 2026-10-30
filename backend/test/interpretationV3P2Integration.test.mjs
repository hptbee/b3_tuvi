// Source-comparative ENGINE_CAST witnesses and synthetic trust-boundary controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {createP2Integration,createP2IntegrationFromCorpus,p2IntegrationUnits,buildP2PalaceEvidence,validateP2PalaceEvidence} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {inspectPreparedP2Unit,prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {verifyP2Witnesses} from '../src/knowledge/semantics/interpretationV3/p2Verification.js';
import {p2IntegrationWitnesses} from './fixtures/p2IntegrationWitnesses.mjs';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const corpus=loadP2ExecutionCorpus(fileURLToPath(new URL('../../',import.meta.url)));
const entry=id=>corpus.entries.find(e=>e.id===id);
const additional=entry('CSI-v1-tu_vi-menh-01').handle,vuId='P2:vu_khuc:thien_di:2',vu=entry(vuId).handle;
const registry=createP2IntegrationFromCorpus(corpus,[additional]);
const input={year:1993,month:3,day:10,hour:12,gender:1};
const cast=()=>prepareV3Chart(castLocalChart(input).normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)}).handle;
const chart=cast(),evidence=buildP2PalaceEvidence(registry,chart);

test('validated non-Ref001 Mệnh handle projects by actual function palace without frozen P4 membership',()=>{
    assert.equal(p2IntegrationUnits(registry).length,120);
    assert.equal(corpus.packet.units.some(u=>u.unitId==='CSI-v1-tu_vi-menh-01'),false);
    for(const [id,palaceId]of [['CSI-v1-tu_vi-menh-01','menh'],['CSI-v1-tu_vi-phu_the-05','phu_the']]){
        assert.equal(evidence.units[id].starId,'tu_vi');assert.equal(evidence.units[id].palaceId,palaceId);
    }
    assert.deepEqual(evidence.units[vuId].definition,inspectPreparedP2Unit(vu).unit);
    assert.ok(Object.isFrozen(evidence.units[vuId].definition.condition));
    assert.equal(evidence.dossiers.length,12);
    assert.ok(evidence.dossiers.find(d=>d.palaceId==='menh').unitIds.length>1);
});
test('all statuses, source blockers, peer disputes and empty palaces stay private and separate',()=>{
    for(const id of ['P2:thien_co:tu_tuc:4a','P2:tu_tuc:section:malefics'])assert.equal(evidence.units[id].applicability.result,'NOT_EVALUABLE');
    for(const row of p2IntegrationUnits(registry).filter(r=>r.kind==='SOURCE_BLOCKED')){
        const raw=corpus.packet.units.find(u=>u.unitId===row.unitId);
        assert.deepEqual(row.archive,Object.fromEntries(Object.entries(raw).filter(([key])=>!['expected','witnesses','coverage'].includes(key))));
    }
    const migration=p2IntegrationUnits(registry).filter(r=>r.kind==='PREPARED' && r.executionBlockers.length);
    assert.equal(migration.length,11);
    for(const row of migration)assert.equal(evidence.units[row.unitId].applicability.result,'NOT_EVALUABLE');
    const contested=evidence.units['CSI-v1-tu_vi-phu_the-05'].applicability;
    assert.equal(contested.result,'CONTESTED');assert.ok(contested.peers.some(p=>p.live && p.relation));
    assert.ok(Array.isArray(contested.cellDisputes));assert.equal(evidence.units[vuId].applicability.result,'APPLIES');
    for(const d of evidence.dossiers){
        assert.equal(d.publication,'WITHHELD');assert.equal(d.method,'NONE');assert.deepEqual(d.vcd.borrowedUnitIds,[]);
        assert.deepEqual(d.sections.flatMap(s=>s.unitIds).sort(),[...d.unitIds].sort());
        for(const s of d.sections)for(const id of s.unitIds)assert.equal(evidence.units[id].applicability.result,s.status);
    }
    assert.equal(evidence.publication,'WITHHELD');assert.ok(!JSON.stringify(evidence).includes('1993-03-10'));
});
test('missing peer context is disclosed and does not become APPLIES',()=>{
    const b=buildP2PalaceEvidence(createP2Integration([entry('CSI-v1-tu_vi-phu_the-05').handle]),chart);
    assert.ok(b.missingContextUnitIds.length>0);
    assert.ok(b.units['CSI-v1-tu_vi-phu_the-05'].applicability.peers.some(p=>p.availability==='MISSING_ENCODING_OR_BATCH_MEMBER'));
    assert.notEqual(b.units['CSI-v1-tu_vi-phu_the-05'].applicability.result,'APPLIES');
});
test('registry rejects duplicate, raw and forged identities',()=>{
    for(const call of [()=>createP2Integration([vu,vu]),()=>createP2Integration([vu],[vu,vu]),()=>createP2Integration([inspectPreparedP2Unit(vu).unit]),()=>createP2IntegrationFromCorpus({...corpus}),()=>createP2IntegrationFromCorpus(corpus,[vu]),()=>p2IntegrationUnits({...registry}),()=>buildP2PalaceEvidence(registry,{})])assert.throws(call);
    assert.equal(inspectPreparedP2Unit({}),null);
});
test('getters, proxy traps, sparse and oversized arrays never cross the handle boundary',()=>{
    let invoked=0;const getter=[];Object.defineProperty(getter,'0',{enumerable:true,get(){invoked++;return vu;}});
    const proxy=new Proxy([],{get(){invoked++;throw Error('trap');}}),extras=[vu];extras.other=vu;
    for(const value of [getter,proxy,new Array(1),extras,new Array(513).fill(vu)])assert.throws(()=>createP2Integration(value));
    assert.equal(validateP2PalaceEvidence(proxy,registry,chart).valid,false);assert.equal(invoked,0);
});
test('canonical input ordering and exact-handle primary/context overlap are deterministic',()=>{
    const selected=[additional,vu],context=corpus.entries.map(e=>e.handle);
    const a=createP2Integration(selected,context),b=createP2Integration([...selected].reverse(),[...context].reverse());
    assert.deepEqual(buildP2PalaceEvidence(a,chart),buildP2PalaceEvidence(b,chart));
    assert.deepEqual(buildP2PalaceEvidence(registry,chart),evidence);
});
test('validation rejects source, AST, star, palace, result, borrowing, publication and stale-context mutations',()=>{
    assert.equal(validateP2PalaceEvidence(evidence,registry,chart).valid,true);
    for(const mutate of [b=>b.units[vuId].definition.binding.sources[0].locator.hash='0'.repeat(64),b=>b.units[vuId].definition.condition={op:'true'},b=>b.units[vuId].starId='thai_am',b=>b.units[vuId].palaceId='menh',b=>b.units[vuId].applicability.result='UNRESOLVED',b=>b.publication='RELEASED',b=>b.dossiers[0].unitIds.push(vuId),b=>b.dossiers[0].vcd.borrowedUnitIds.push(vuId),b=>b.extra='x'.repeat(24001)]){
        const bad=structuredClone(evidence);mutate(bad);assert.equal(validateP2PalaceEvidence(bad,registry,chart).valid,false);
    }
    assert.equal(validateP2PalaceEvidence(evidence,registry,cast()).valid,false);
    assert.equal(validateP2PalaceEvidence(evidence,createP2Integration([vu]),chart).valid,false);
    // Short individual strings can still exceed the aggregate envelope budget.
    assert.equal(validateP2PalaceEvidence({repeated:Array(200).fill('x'.repeat(24000))},registry,chart).valid,false);
});
test('source-authored cast premises preserve literal expectations and explicit witness gaps',()=>{
    const cases=p2IntegrationWitnesses(corpus),report=verifyP2Witnesses(registry,cases);
    assert.equal(report.passed,true,JSON.stringify(report.observations.filter(c=>!c.passed)));
    assert.equal(report.observations.length,8);assert.equal(report.witnessedUnitCount,6);
    assert.equal(report.coverage.length,120);assert.equal(report.coverage.filter(c=>c.status==='UNVERIFIED').length,114);
    for(const status of ['UNRESOLVED','EXCLUDED','DOES_NOT_APPLY'])assert.ok(report.observations.some(c=>c.expected===status));
    assert.ok(report.coverage.find(c=>c.unitId===vuId).missing.includes('UNRESOLVED'));
    const bad=structuredClone(cases.slice(0,1));bad[0].requiredFacts[0].branch='Tí';assert.equal(verifyP2Witnesses(registry,bad).passed,false);
    bad[0].source.hash='0'.repeat(64);assert.throws(()=>verifyP2Witnesses(registry,bad),/P2_INVALID_WITNESS_IDENTITY/);
    assert.throws(()=>verifyP2Witnesses(registry,[cases[0],cases[0]]),/P2_INVALID_WITNESS_IDENTITY/);
    for(const mutate of [c=>c.caseId={},c=>c.requiredFacts[0].main=false,c=>c.requiredFacts[0].has=['not_a_star'],c=>c.requiredFacts[0].palace='typo',c=>c.requiredFacts[0].main=['vu_khuc','vu_khuc']]){
        const malformed=structuredClone(cases.slice(0,1));mutate(malformed[0]);
        assert.throws(()=>verifyP2Witnesses(registry,malformed),/P2_INVALID_WITNESS_IDENTITY/);
    }
});
test('synthetic missing required hour is NOT_EVALUABLE, not a real natal UNKNOWN witness',()=>{
    const normalized=castLocalChart(input).normalizedChart;normalized.input.hour=null;
    const missing=prepareV3Chart(normalized,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});assert.equal(missing.valid,true);
    assert.equal(buildP2PalaceEvidence(registry,missing.handle).units[vuId].applicability.result,'NOT_EVALUABLE');
});
