// Source-comparative ENGINE_CAST evidence, plus synthetic trust-boundary mutations. No expert goldens.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadWave1Sources} from '../src/knowledge/semantics/interpretationV3/wave1Sources.js';
import {compileP2Placement,validateP2EncodedUnit} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit,prepareP2Archive} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {createP2Integration,createP2IntegrationFromCorpus,p2IntegrationUnits,buildP2PalaceEvidence,validateP2PalaceEvidence,evaluateP2IntegrationCell} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,evaluateV3Batch,inspectPreparedP2Unit} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {verifyP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1Verification.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),wave=loadP2Wave1(root);
const units=wave.sources.contexts.flatMap(f=>f.packet.units),handles=[...wave.corpus.entries.map(e=>e.handle),...wave.handles];
const raw=id=>units.find(u=>u.unitId===id),ctx=id=>({...wave.sources.contexts.find(f=>f.packet.units.some(u=>u.unitId===id)).context,raw:raw(id)});
const readyId='P2M3:pha_quan:menh:05',ready=compileP2Placement(ctx(readyId));
const chartFor=input=>prepareV3Chart(castLocalChart(input).normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)}).handle;
const firstChart=chartFor(raw(readyId).witnesses[0].cast),firstBatch=evaluateV3Batch(handles,firstChart);
const by=(id,batch=firstBatch)=>batch.results.find(r=>r.unitId===id);

test('exact104 inventory:15 READY,84 authority-pending capabilities,four migrations and one research archive',()=>{
    assert.equal(wave.inventory.length,104);assert.equal(wave.handles.length,99);assert.equal(wave.archives.length,5);
    const counts={};for(const r of wave.inventory)counts[r.encodeStatus]=(counts[r.encodeStatus]??0)+1;
    assert.deepEqual(counts,{READY_PENDING_DECISION:52,READY:15,BLOCKED_RESEARCH:1,MIGRATION_PENDING:4,ENCODABLE_PENDING_RESEARCH:23,NEEDS_PREDICATE:9});
    assert.equal(wave.inventory.filter(r=>r.interpretationAllowed).length,15);
    assert.equal(p2IntegrationUnits(wave.registry).length,223);assert.equal(handles.length,406);
    assert.ok(wave.inventory.every(r=>r.publication==='WITHHELD'));
    assert.equal(new Set(wave.inventory.map(r=>r.unitId)).size,104);
});

test('compiler preserves exact anchors, complete trees, provenance, original alternatives and blocked metadata',()=>{
    for(const handle of wave.handles){
        const data=inspectPreparedP2Unit(handle),u=raw(data.unit.unitId);
        assert.equal(data.unit.anchors.palace.functionPalaceId,'menh');
        assert.equal(data.unit.anchors.stars[0].starId,u.starId);
        assert.equal(data.unit.statement.clause,u.clause);assert.equal(data.unit.statement.kinRole,u.kinRole??null);
        assert.deepEqual(data.archive.alternatives,u.alternatives);assert.deepEqual(data.archive.nodes,u.nodes);
        assert.deepEqual(data.archive.exclusion,u.exclusion);assert.deepEqual(data.archive.blockers,u.blockers);
        assert.ok(!Object.hasOwn(data.archive,'witnesses'));assert.ok(!Object.hasOwn(data.archive,'expected'));
        assert.equal(validateP2EncodedUnit(data.unit,ctx(u.unitId)).valid,true,u.unitId);
        assert.ok(Object.isFrozen(data.archive));
    }
    const unsupported=inspectPreparedP2Unit(wave.handles.find(h=>h.unitId==='P2M3:pha_quan:menh:22')).unit;
    assert.ok(JSON.stringify(unsupported.condition).includes('PREDICATE_UNSUPPORTED'));
    assert.ok(JSON.stringify(unsupported.condition).includes('WAVE1_body_palace'));
});

test('raw source, source hash, source family, star, palace, tree and convention mutations cannot self-register',()=>{
    const source=ctx(readyId);
    for(const mutate of [c=>c.raw.clause+='改',c=>c.raw.starId='vu_khuc',c=>c.raw.palace='thien_di',c=>c.raw.unitId='NEW_UNTRUSTED',c=>c.raw.condition={op:'true'},c=>c.raw.locator.lfLineSha256='0'.repeat(64),c=>c.p2Conventions.conventions.push({id:'FORGED',origin:'SOURCE_STATED'}),c=>c.sourceText+='\nchanged']){
        const altered=structuredClone(source);mutate(altered);assert.equal(compileP2Placement(altered).valid,false);
    }
    const forged=structuredClone(ready.unit);forged.condition={op:'true'};
    assert.equal(prepareV3P2Unit(forged,source,wave.sources.relations).valid,false);
    assert.equal(prepareV3P2Unit(ready.unit,source,wave.corpus.legacy.inputs.documents.relations).valid,false);
    let called=0;const getter={};Object.defineProperty(getter,'raw',{enumerable:true,get(){called++;return source.raw;}});
    assert.equal(compileP2Placement(getter).valid,false);assert.equal(called,0);
});

test('hash-pinned source files are platform-neutral and changed bytes are refused before parsing',t=>{
    const pins=JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/wave1-registry-pins.v1.json',import.meta.url)));
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-wave1-'));
    t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
    for(const file of Object.keys(pins.files)){const target=path.join(tmp,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,fs.readFileSync(path.join(root,file),'utf8').replace(/\r?\n/g,'\r\n'));}
    assert.equal(loadWave1Sources(tmp).contexts.flatMap(f=>f.packet.units).length,104);
    fs.appendFileSync(path.join(tmp,pins.families[0].packetRef),'changed');
    assert.throws(()=>loadWave1Sources(tmp),/WAVE1_FILE_HASH_MISMATCH/);
});

test('migration identities are archive-only and cannot be duplicated or activated',()=>{
    for(const r of wave.inventory.filter(r=>['MIGRATION_PENDING','BLOCKED_RESEARCH'].includes(r.encodeStatus))){
        assert.equal(compileP2Placement(ctx(r.unitId)).valid,false);
        assert.equal(firstBatch.results.some(x=>x.unitId===r.unitId),false);
        assert.ok(wave.corpus.entries.some(e=>e.id===r.migration?.candidateId)||r.encodeStatus==='BLOCKED_RESEARCH');
        const changed=structuredClone(ctx(r.unitId));changed.raw.encodeStatus='READY';
        assert.equal(compileP2Placement(changed).valid,false);
    }
    assert.throws(()=>prepareP2Archive(ctx(readyId)),/P2_ARCHIVE_NOT_AUTHORIZED/);
    assert.throws(()=>createP2IntegrationFromCorpus(wave.corpus,wave.handles,[...wave.archives,wave.archives[0]]),/P2_DUPLICATE_UNIT_ID/);
    assert.throws(()=>createP2IntegrationFromCorpus(wave.corpus,[],[{kind:'p2-source-archive'}]),/P2_UNPREPARED_UNIT/);
    const again=prepareV3P2Unit(ready.unit,ctx(readyId),wave.sources.relations).handle;
    const original=wave.handles.find(h=>h.unitId===readyId);
    assert.throws(()=>createP2Integration([original],[again]),/P2_CONFLICTING_UNIT_ID/);
});

test('source-only absence guards work symmetrically without a duplicate migration interpretation',()=>{
    const peer=by(readyId).peers.find(p=>p.unitId==='P2M3:pha_quan:menh:04c');
    assert.equal(peer.result,'DOES_NOT_APPLY');assert.equal(peer.absenceProof.status,'NO_MATCH');
    assert.equal(by(readyId).result,'APPLIES');assert.ok(peer.absenceProof.source.lfLineSha256);
    const other=chartFor(raw('P2M3:pha_quan:menh:04c').witnesses[0].cast);
    const batch=evaluateV3Batch(handles,other),live=by(readyId,batch).peers.find(p=>p.unitId==='P2M3:pha_quan:menh:04c');
    assert.equal(live.result,'UNRESOLVED');assert.equal(live.absenceProof.status,'MATCH');
    assert.equal(batch.results.some(r=>r.unitId==='P2M3:pha_quan:menh:04c'),false);
});

test('all386 authored witnesses on124 real charts preserve source expectations and explicit authority gates',()=>{
    const report=verifyP2Wave1(wave);assert.equal(report.inputWitnesses,386);assert.equal(report.castCount,124);
    assert.equal(report.passed,true,JSON.stringify(report.observations.filter(o=>!o.passed)));
    assert.equal(report.coverage.filter(r=>r.status==='VERIFIED_POSITIVE_NEGATIVE').length,13);
    assert.equal(report.coverage.filter(r=>r.status==='PARTIAL').length,2);
    assert.equal(report.coverage.filter(r=>r.status==='BLOCKED').length,89);
    assert.deepEqual(report.coverage.filter(r=>r.status==='PARTIAL').map(r=>r.unitId).sort(),['P2M3:pha_quan:menh:23','P2M3:vu_khuc:menh:16a']);
    assert.ok(report.observations.filter(o=>o.authority!=='READY_PRIVATE_ONLY').every(o=>!['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED'].includes(o.actual)));
    const checked=report.observations.flatMap(o=>o.alternativeChecks).filter(c=>c.checked);
    assert.ok(checked.length>0);assert.ok(checked.every(c=>c.matches));
    assert.ok(report.observations.flatMap(o=>o.alternativeChecks).some(c=>c.reason==='WAVE1_BRIGHTNESS_PROFILE_NOT_ADOPTED'&&!c.checked));
});

test('full223-record twelve-palace evidence retains original119 and is context-bound, private and deterministic',()=>{
    const evidence=buildP2PalaceEvidence(wave.registry,firstChart);
    assert.equal(Object.keys(evidence.units).length,223);assert.equal(evidence.dossiers.length,12);
    for(const raw of wave.corpus.packet.units)assert.ok(evidence.units[raw.unitId]);
    for(const row of wave.inventory){const r=evidence.units[row.unitId];assert.equal(r.starId,row.starId);assert.equal(r.palaceId,'menh');assert.equal(r.publication,'WITHHELD');if(!row.compiled)assert.equal(r.applicability.result,'NOT_EVALUABLE');}
    assert.ok(evidence.dossiers.every(d=>d.method==='NONE'&&d.publication==='WITHHELD'&&!d.vcd.borrowedUnitIds.length));
    assert.deepEqual(buildP2PalaceEvidence(wave.registry,firstChart),evidence);
    assert.equal(validateP2PalaceEvidence(evidence,wave.registry,firstChart).valid,true);
    const bad=structuredClone(evidence);bad.units[readyId].definition.binding.sources[0].locator.hash='0'.repeat(64);
    assert.equal(validateP2PalaceEvidence(bad,wave.registry,firstChart).valid,false);
    assert.equal(validateP2PalaceEvidence(evidence,wave.registry,chartFor(raw(readyId).witnesses[1].cast)).valid,false);
    assert.equal(validateP2PalaceEvidence({filler:Array(400).fill('x'.repeat(24000))},wave.registry,firstChart).valid,false);
});

test('unknown sex remains a synthetic UNRESOLVED control, not a reachable natal witness',()=>{
    const u=raw('P2M3:pha_quan:menh:23'),input=u.witnesses[0].cast,chart=castLocalChart(input).normalizedChart;
    chart.input.gender=null;chart.amDuong=null; // Both independent encodings must be unavailable.
    const handle=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)}).handle;
    assert.equal(by(u.unitId,evaluateV3Batch(handles,handle)).result,'UNRESOLVED');
});

test('Wave1 cells select by star/function identity across positive and host-absent actual charts',()=>{
    const positive=evaluateP2IntegrationCell(wave.registry,firstChart,'menh','pha_quan');
    assert.equal(positive.units.length,30);assert.equal(positive.publication,'WITHHELD');
    assert.equal(positive.units.find(r=>r.unitId===readyId).applicability.result,'APPLIES');
    const absent=chartFor(raw('P2M3:pha_quan:menh:10a').witnesses.find(w=>w.id==='neg_absent').cast);
    const negative=evaluateP2IntegrationCell(wave.registry,absent,'menh','pha_quan');
    assert.deepEqual(positive.units.map(r=>r.unitId),negative.units.map(r=>r.unitId));
    assert.equal(negative.units.find(r=>r.unitId===readyId).applicability.result,'DOES_NOT_APPLY');
    assert.ok(positive.units.every(r=>r.starId==='pha_quan'&&r.palaceId==='menh'));
    assert.throws(()=>evaluateP2IntegrationCell(wave.registry,firstChart,'typo','pha_quan'),/P2_INVALID_CELL/);
    assert.throws(()=>evaluateP2IntegrationCell(wave.registry,firstChart,'menh','typo'),/P2_INVALID_CELL/);
});
