// Source-comparative ENGINE_CAST evidence for Wave2, plus synthetic trust-boundary mutations. No expert goldens.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {loadWave2Sources} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit,prepareP2Archive} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {p2IntegrationUnits,buildP2PalaceEvidence,validateP2PalaceEvidence,createP2IntegrationWithArchives} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {verifyP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2Verification.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),wave1=loadP2Wave1(root),wave=loadP2Wave2(root,wave1);
const units=wave.sources.contexts.flatMap(f=>f.packet.units),handles=wave.handles;
const raw=id=>units.find(u=>u.unitId===id),ctx=id=>({...wave.sources.contexts.find(f=>f.packet.units.some(u=>u.unitId===id)).context,raw:raw(id)});
const readyId='M3:menh:liem_trinh:08a',ready=compileP2Placement(ctx(readyId));
const chartFor=input=>prepareV3Chart(castLocalChart(input).normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)}).handle;
const firstChart=chartFor(raw(readyId).witnesses[0].cast),firstBatch=evaluateV3Batch(handles,firstChart);
const by=(id,batch=firstBatch)=>batch.results.find(r=>r.unitId===id);
const count=(rows,key)=>rows.reduce((m,r)=>{const k=key(r);m[k]=(m[k]??0)+1;return m;},{});
const report=verifyP2Wave2(wave);

test('exact 239 inventory by family and encodeStatus; exactly 11 private positive-eligible units (2 READY withheld); all WITHHELD',()=>{
    assert.equal(wave.inventory.length,239);assert.equal(wave.handles.length,234);assert.equal(wave.archives.length,5);
    const table={};for(const r of wave.inventory){const f=(table[r.family]??={});f[r.encodeStatus]=(f[r.encodeStatus]??0)+1;}
    assert.deepEqual(table,{
        wave2a:{READY:1,READY_PENDING_DECISION:30,ENCODABLE_PENDING_RESEARCH:12,MIGRATION_PENDING:1},
        wave2b:{READY:4,READY_PENDING_DECISION:37,ENCODABLE_PENDING_RESEARCH:16,NEEDS_PREDICATE:3,MIGRATION_PENDING:2},
        wave2c:{READY:2,READY_PENDING_DECISION:54,ENCODABLE_PENDING_RESEARCH:29,NEEDS_PREDICATE:11,MIGRATION_PENDING:2},
        wave2d:{READY_PENDING_DECISION:2,ENCODABLE_PENDING_RESEARCH:1,NEEDS_PREDICATE:2},
        wave2e:{READY:1,READY_PENDING_DECISION:17,ENCODABLE_PENDING_RESEARCH:7},
        // + 5 wave 2f Tử Vi/Thiên Phủ successor units, all READY (SOURCE_STATED only, no convention, no owner decision).
        wave2f:{READY:5}});
    assert.deepEqual(count(wave.inventory,r=>r.family),{wave2a:44,wave2b:62,wave2c:98,wave2d:5,wave2e:25,wave2f:5});
    assert.deepEqual(wave.inventory.filter(r=>r.interpretationAllowed).map(r=>r.unitId).sort(),
        ['M3:menh:liem_trinh:08a','M3:menh:liem_trinh:09','M3:menh:liem_trinh:15b','M3:menh:thai_am:05a','M3:menh:thai_am:05b','M3:menh:thien_dong:04a',
         // + 5 wave 2f Tử Vi/Thiên Phủ units (READY, allowlisted in registerWave2.mjs)
         'M3:menh:thien_phu:05','M3:menh:thien_phu:06a','M3:menh:thien_phu:06b','M3:menh:tu_vi:09','M3:menh:tu_vi:19b']);
    assert.deepEqual(wave.inventory.filter(r=>r.withheldReason).map(r=>r.unitId).sort(),['M3:menh:liem_trinh:05','M3:menh:thien_luong:06b']);
    assert.ok(wave.inventory.filter(r=>r.withheldReason).every(r=>r.encodeStatus==='READY'&&!r.interpretationAllowed&&r.authority==='READY_POSITIVE_WITHHELD_BY_INTEGRATION_REVIEW'));
    assert.ok(wave.inventory.every(r=>r.publication==='WITHHELD'));
    assert.equal(new Set(wave.inventory.map(r=>r.unitId)).size,239);
    assert.deepEqual(wave.inventory.filter(r=>!r.compiled).map(r=>r.encodeStatus),Array(5).fill('MIGRATION_PENDING'));
    assert.equal(p2IntegrationUnits(wave.registry).length,239);
});

test('Wave1 is unchanged by the Wave2 registration',()=>{
    assert.equal(wave1.inventory.length,104);assert.equal(wave1.inventory.filter(r=>r.interpretationAllowed).length,15);
    assert.equal(wave1.handles.length,99);assert.equal(p2IntegrationUnits(wave1.registry).length,223);
    assert.equal(wave1.corpus.entries.length+wave1.handles.length,406);
});

test('all 1242 ENGINE_CAST witnesses on real charts preserve source expectations and explicit authority gates',()=>{
    assert.equal(report.inputWitnesses,1242);assert.equal(report.publication,'WITHHELD');assert.equal(report.evidenceClass,'ENGINE_CAST');
    const failed=report.observations.filter(o=>!o.passed).map(o=>({unitId:o.unitId,witnessId:o.witnessId,sourceExpected:o.sourceExpected,expected:o.expected,actual:o.actual,premiseProblems:o.premiseProblems,decisiveMatches:o.decisiveMatches,peerCheck:o.peerCheck}));
    assert.equal(report.passed,true,JSON.stringify(failed));assert.equal(report.observations.length,1242);
    assert.equal(report.castCount,new Set(report.observations.map(o=>JSON.stringify(wave.sources.contexts.flatMap(c=>c.packet.units).find(u=>u.unitId===o.unitId)&&wave.sources.effectiveWitnesses.get(o.unitId).find(w=>w.id===o.witnessId).cast))).size);
    assert.ok(report.observations.every(o=>o.premiseProblems.length===0));
    // Only authority-pending / archive / pinned policy differences exist, every one carries a rule.
    assert.ok(report.policyDifferences.length>0&&report.policyDifferences.every(d=>d.rule));
    assert.deepEqual(count(report.policyDifferences,d=>d.rule),{AUTHORITY_PENDING_POSITIVE_DOWNGRADE:151,ARCHIVED_UNIT_NOT_EVALUABLE:30,D3_NO_ADOPTION_TU_HOA_CARRIER_GUARD:1});
    const pinned=report.policyDifferences.find(d=>d.rule==='D3_NO_ADOPTION_TU_HOA_CARRIER_GUARD');
    assert.deepEqual([pinned.unitId,pinned.witnessId,pinned.sourceExpected,pinned.expected],['M3:menh:thien_co:15','negative_1','DOES_NOT_APPLY','UNRESOLVED']);
    // Non-READY units never yield a positive interpretation; archives are never evaluated.
    assert.ok(report.observations.filter(o=>o.authority!=='READY_PRIVATE_ONLY').every(o=>!['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED'].includes(o.actual)));
    assert.ok(report.observations.filter(o=>o.encodeStatus==='MIGRATION_PENDING').every(o=>o.actual==='NOT_EVALUABLE'));
    assert.ok(report.observations.filter(o=>o.authority==='READY_PRIVATE_ONLY').every(o=>o.decisiveMatches===true&&o.peerCheck!==false));
    assert.ok(report.observations.filter(o=>o.authority!=='READY_PRIVATE_ONLY').every(o=>o.decisiveMatches===null));
});

test('READY coverage: positive/negative/contested axes are reported, never over-claimed',()=>{
    const readyRows=report.coverage.filter(r=>r.interpretationAllowed),byId=Object.fromEntries(readyRows.map(r=>[r.unitId,r]));
    assert.equal(readyRows.length,11);
    assert.deepEqual(count(report.coverage,r=>r.status),{BLOCKED_OUTCOMES_VERIFIED:228,PARTIAL:1,VERIFIED:10});
    assert.deepEqual(readyRows.filter(r=>r.status==='VERIFIED').map(r=>r.unitId).sort(),
        ['M3:menh:liem_trinh:08a','M3:menh:liem_trinh:09','M3:menh:thai_am:05a','M3:menh:thai_am:05b','M3:menh:thien_dong:04a',
         // wave 2f: each has a premise-clean passing APPLIES and a passing DOES_NOT_APPLY witness in production
         'M3:menh:thien_phu:05','M3:menh:thien_phu:06a','M3:menh:thien_phu:06b','M3:menh:tu_vi:09','M3:menh:tu_vi:19b']);
    // Contested-only positive: a passing uncontested APPLIES does not exist for this unit.
    assert.equal(byId['M3:menh:liem_trinh:15b'].status,'PARTIAL');assert.equal(byId['M3:menh:liem_trinh:15b'].positive,false);
    assert.equal(byId['M3:menh:liem_trinh:15b'].contested,true);assert.equal(byId['M3:menh:liem_trinh:15b'].negative,true);
    assert.equal(byId['M3:menh:thai_am:05a'].contested,true);
    for(const r of readyRows){assert.ok(r.missing.includes('UNRESOLVED')&&r.missing.includes('EXCLUDED')&&r.missing.includes('APPLIES_UNDER_CONVENTION'),r.unitId);}
    assert.ok(report.coverage.filter(r=>!r.interpretationAllowed).every(r=>r.status==='BLOCKED_OUTCOMES_VERIFIED'));
    assert.ok(report.coverage.filter(r=>!r.interpretationAllowed).every(r=>!r.positive&&!r.contested));
    assert.ok(Object.keys(report.summary).sort().join()==='wave2a,wave2b,wave2c,wave2d,wave2e,wave2f');
});

test('compiler preserves exact anchors and source text for every Wave2 handle',()=>{
    for(const u of units.filter(u=>wave.inventory.find(r=>r.unitId===u.unitId).compiled)){
        const c=compileP2Placement(ctx(u.unitId));
        assert.equal(c.valid,true,u.unitId);assert.equal(c.wave,2);
        assert.equal(c.unit.anchors.palace.functionPalaceId,'menh');assert.equal(c.unit.anchors.stars[0].starId,u.starId);
        assert.equal(c.unit.statement.clause,u.clause);
        assert.equal(c.interpretationAllowed,['M3:menh:liem_trinh:08a','M3:menh:liem_trinh:09','M3:menh:liem_trinh:15b','M3:menh:thai_am:05a','M3:menh:thai_am:05b','M3:menh:thien_dong:04a',
         'M3:menh:thien_phu:05','M3:menh:thien_phu:06a','M3:menh:thien_phu:06b','M3:menh:tu_vi:09','M3:menh:tu_vi:19b'].includes(u.unitId));
    }
});

test('raw source, source hash, star, palace, tree and convention mutations cannot self-register',()=>{
    const source=ctx(readyId);
    for(const mutate of [c=>c.raw.clause+='改',c=>c.raw.starId='vu_khuc',c=>c.raw.palace='thien_di',c=>c.raw.unitId='NEW_UNTRUSTED',c=>c.raw.condition={op:'true'},c=>c.raw.locator.lfLineSha256='0'.repeat(64),c=>c.p2Conventions.conventions.push({id:'FORGED',origin:'SOURCE_STATED'}),c=>c.sourceText+='\nchanged']){
        const altered=structuredClone(source);mutate(altered);assert.equal(compileP2Placement(altered).valid,false);
    }
    const forged=structuredClone(ready.unit);forged.condition={op:'true'};
    assert.equal(prepareV3P2Unit(forged,source,wave.sources.relations).valid,false);
    const wrong=prepareV3P2Unit(ready.unit,source,wave1.sources.relations);
    assert.equal(wrong.valid,false);assert.ok(wrong.errors.some(e=>e.code==='RELATION_REGISTRY_MISMATCH'));
    assert.equal(prepareV3P2Unit(ready.unit,source,wave.sources.relations).valid,true);
    let called=0;const getter={};Object.defineProperty(getter,'raw',{enumerable:true,get(){called++;return source.raw;}});
    assert.equal(compileP2Placement(getter).valid,false);assert.equal(called,0);
});

test('hash-pinned source files are platform-neutral and changed bytes are refused before parsing',t=>{
    const pins=JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json',import.meta.url)));
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'b3-wave2-'));
    t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
    for(const file of Object.keys(pins.files)){const target=path.join(tmp,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,fs.readFileSync(path.join(root,file),'utf8').replace(/\r?\n/g,'\r\n'));}
    assert.equal(loadWave2Sources(tmp).contexts.flatMap(f=>f.packet.units).length,239);
    fs.appendFileSync(path.join(tmp,pins.families[0].packetRef),'changed');
    assert.throws(()=>loadWave2Sources(tmp),/WAVE2_FILE_HASH_MISMATCH/);
});

test('migration identities are archive-only, not evaluated, and name an existing legacy candidate',()=>{
    const archived=wave.inventory.filter(r=>!r.compiled);assert.equal(archived.length,5);
    for(const r of archived){
        assert.equal(r.encodeStatus,'MIGRATION_PENDING');assert.equal(compileP2Placement(ctx(r.unitId)).valid,false);
        assert.equal(firstBatch.results.some(x=>x.unitId===r.unitId),false);
        assert.ok(wave1.corpus.entries.some(e=>e.id===r.migration?.candidateId),r.unitId);
        const changed=structuredClone(ctx(r.unitId));changed.raw.encodeStatus='READY';
        assert.equal(compileP2Placement(changed).valid,false);
    }
    assert.throws(()=>prepareP2Archive(ctx(readyId)),/P2_ARCHIVE_NOT_AUTHORIZED/);
    const o=report.observations.filter(x=>archived.some(r=>r.unitId===x.unitId));
    assert.ok(o.length>0&&o.every(x=>x.actual==='NOT_EVALUABLE'&&x.expected==='NOT_EVALUABLE'&&x.passed));
});

test('tu_hoa carrier leaves of Wave2 units stay UNRESOLVED with a TU_HOA_BINDING_UNRESOLVED dependency trace',()=>{
    assert.ok(wave.inventory.filter(r=>r.guardedHoaDependencies>0).length>0);
    const u=raw('M3:menh:thien_co:15'),w=u.witnesses.find(x=>x.id==='negative_1');
    const r=by(u.unitId,evaluateV3Batch(handles,chartFor(w.cast)));
    assert.equal(r.result,'UNRESOLVED');
    const leaf=r.unresolved.find(x=>x.op==='tu_hoa');
    assert.ok(leaf);assert.equal(leaf.reasonCode,'TU_HOA_BINDING_UNRESOLVED');
    assert.equal(leaf.dependency.unitId,u.unitId);assert.equal(leaf.dependency.blocker,'TU_HOA_BINDING_UNRESOLVED');
    assert.deepEqual(leaf.dependency.identities,['hoa_ky']);
});

test('every authority-pending positive witness is UNRESOLVED with an explicit authority marker (incl. withheld READY units)',()=>{
    const positive=new Set(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED']),batches=new Map();
    const cases=wave.inventory.filter(r=>r.compiled&&!r.interpretationAllowed).flatMap(row=>raw(row.unitId).witnesses.filter(w=>positive.has(w.expected)).map(w=>({row,w})));
    assert.equal(cases.length,151);
    let marked=0;
    for(const {row,w} of cases){
        const key=JSON.stringify(w.cast);if(!batches.has(key))batches.set(key,evaluateV3Batch(handles,chartFor(w.cast)));
        const r=by(row.unitId,batches.get(key));
        assert.equal(r.result,'UNRESOLVED',`${row.unitId}/${w.id}`);
        if((r.errors??[]).some(e=>String(e.code??e).startsWith('WAVE2_AUTHORITY_PENDING:')))marked++;
        // A positive that is intrinsically downgraded must carry the marker; an intrinsic UNRESOLVED needs none.
        if(['APPLIES','APPLIES_UNDER_CONVENTION'].includes(r.intrinsicResult))assert.fail(`${row.unitId}: intrinsic positive leaked`);
    }
    assert.ok(marked>0);
    for(const id of ['M3:menh:thien_luong:06b','M3:menh:liem_trinh:05']){
        const w=raw(id).witnesses.find(x=>x.expected==='APPLIES'),r=by(id,evaluateV3Batch(handles,chartFor(w.cast)));
        assert.equal(r.result,'UNRESOLVED');assert.ok(r.errors.some(e=>e.code==='WAVE2_AUTHORITY_PENDING:READY'),id);
    }
});

test('full twelve-palace evidence on the Wave2 registry is context-bound, private, deterministic and bounded',()=>{
    const evidence=buildP2PalaceEvidence(wave.registry,firstChart);
    assert.equal(Object.keys(evidence.units).length,239);assert.equal(evidence.dossiers.length,12);
    for(const row of wave.inventory){const r=evidence.units[row.unitId];assert.equal(r.starId,row.starId);assert.equal(r.palaceId,'menh');assert.equal(r.publication,'WITHHELD');if(!row.compiled)assert.equal(r.applicability.result,'NOT_EVALUABLE');}
    assert.ok(evidence.dossiers.every(d=>d.method==='NONE'&&d.publication==='WITHHELD'));
    assert.deepEqual(buildP2PalaceEvidence(wave.registry,firstChart),evidence);
    assert.throws(()=>createP2IntegrationWithArchives(wave1.handles.slice(0,3)),/P2_WAVE2_REGISTRY_ONLY/);
    assert.equal(validateP2PalaceEvidence(evidence,wave.registry,firstChart).valid,true);
    // Size band: measured ~8.6 MB; fail well before the 16 MiB Wave2 ceiling is approached.
    const size=Buffer.byteLength(JSON.stringify(evidence));assert.ok(size>4*1024*1024&&size<12*1024*1024,String(size));
    const bad=structuredClone(evidence);bad.units[readyId].definition.binding.sources[0].locator.hash='0'.repeat(64);
    assert.equal(validateP2PalaceEvidence(bad,wave.registry,firstChart).valid,false);
    assert.equal(validateP2PalaceEvidence(evidence,wave.registry,chartFor(raw(readyId).witnesses[1].cast)).valid,false);
});

test('unknown sex is a synthetic control: only the sex-reading wave 2f READY units change, and only fail-closed (never an invented APPLIES)',()=>{
    // Unlike the older Wave2 private-positive units, the wave 2f units read sex: tu_vi:19b directly (男命 gate), and tu_vi:09 / thien_phu:06b through
    // sex-gated LIVE_PEERs (wave 2d male verses 17a/17b; the female prose CSI-v2-thien_phu-menh-02 and 16b). With sex unknown the gate cannot be
    // shown to fail, so the unit becomes UNRESOLVED or CONTESTED (the peer is live), never APPLIES. Every other READY unit is unchanged.
    const SEX_READING=new Set(['M3:menh:tu_vi:09','M3:menh:tu_vi:19b','M3:menh:thien_phu:05','M3:menh:thien_phu:06a','M3:menh:thien_phu:06b']);
    const allowed=new Set(['APPLIES>CONTESTED','APPLIES>UNRESOLVED','DOES_NOT_APPLY>UNRESOLVED']);
    let changed=0;
    for(const row of wave.inventory.filter(r=>r.interpretationAllowed))for(const w of raw(row.unitId).witnesses){
        const chart=castLocalChart(w.cast).normalizedChart,opts={...LOCAL_PROFILE,hourBranch:hourBranchIndex(w.cast.hour)};
        const base=by(row.unitId,evaluateV3Batch(handles,prepareV3Chart(chart,opts).handle)).result;
        chart.input.gender=null;chart.amDuong=null;
        const prepared=prepareV3Chart(chart,opts);
        const after=prepared.valid?by(row.unitId,evaluateV3Batch(handles,prepared.handle)).result:'CHART_REFUSED';
        if(!SEX_READING.has(row.unitId)){assert.equal(after,base,`${row.unitId}/${w.id}`);continue;}
        if(after!==base){changed++;assert.ok(allowed.has(`${base}>${after}`),`${row.unitId}/${w.id}: ${base} -> ${after}`);assert.notEqual(after,'APPLIES',`${row.unitId}/${w.id}`);}
    }
    assert.ok(changed>0);
});
