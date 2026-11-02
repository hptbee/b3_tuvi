// Cross-registry (Wave 1 + Wave 2 + legacy context) Rule E evaluation. Expectations come from the existing per-registry path and the
// existing ENGINE_CAST witnesses (386 Wave 1, 1,190 Wave 2); nothing here defines a new interpretation outcome.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {createP2Integration,p2RegistryMembers} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,evaluateV3Batch,inspectV3Chart,inspectPreparedP2Unit} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {planCrossWave,evaluateP2CrossWave,verifyCrossWavePartitionIndependence,CROSS_WAVE_LIMITS,CROSS_WAVE_SCHEMA} from '../src/knowledge/semantics/interpretationV3/crossWave.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),wave1=loadP2Wave1(root),wave2=loadP2Wave2(root,wave1);
const chartFor=input=>prepareV3Chart(castLocalChart(input).normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)}).handle;
const witnessCasts=new Map();
let w1Witnesses=0,w2Witnesses=0;
for(const c of wave1.sources.contexts)for(const u of c.packet.units)for(const w of u.witnesses){w1Witnesses++;witnessCasts.set(JSON.stringify(w.cast),w.cast);}
for(const c of wave2.sources.contexts)for(const u of c.packet.units)for(const w of wave2.sources.effectiveWitnesses.get(u.unitId)){w2Witnesses++;witnessCasts.set(JSON.stringify(w.cast),w.cast);}
const sortedCasts=[...witnessCasts.keys()].sort().map(k=>witnessCasts.get(k));
const registries=[wave1.registry,wave2.registry];
const resultsOf=evidence=>Object.fromEntries(Object.entries(evidence.units).map(([id,u])=>[id,[u.result,u.intrinsicResult,u.errors,u.peers]]));
// Existing per-registry path: exactly what the 386/1,190 witness verifications run.
const baseline=chart=>{
    const out={};
    for(const h of [wave1.registry,wave2.registry])for(const row of evaluateV3Batch(p2RegistryMembers(h).handles,chart).results)out[row.unitId]=[row.result,row.intrinsicResult,row.errors.map(e=>e.code),row.peers.map(p=>({relationId:p.relationId,unitId:p.unitId,result:p.result,availability:p.availability,live:p.live,peerEffect:p.peerEffect}))];
    return out;
};
const legacy=wave1.corpus.entries.filter(e=>e.handle),legacyHandle=id=>legacy.find(e=>e.id===id).handle;
const allHandles=[...legacy.map(e=>e.handle),...wave1.handles,...wave2.handles];
const lcg=seed=>()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
const partition=(handles,k,seed)=>{
    const next=lcg(seed),buckets=Array.from({length:k},()=>[]);
    for(const h of handles)buckets[Math.floor(next()*k)].push(h);
    return buckets.filter(b=>b.length).map(b=>createP2Integration(b));
};

test('640 handles (406 + 234) exceed the 512 batch bound yet evaluate as bounded relation components',()=>{
    assert.equal(p2RegistryMembers(wave1.registry).handles.length,406);assert.equal(p2RegistryMembers(wave2.registry).handles.length,234);
    assert.equal(CROSS_WAVE_LIMITS.batch,512);
    assert.equal(evaluateV3Batch([...p2RegistryMembers(wave1.registry).handles,...p2RegistryMembers(wave2.registry).handles],chartFor(sortedCasts[0])).valid,false,'the batch bound is unchanged');
    const chart=chartFor(sortedCasts[0]),evidence=evaluateP2CrossWave(registries,chart);
    assert.equal(evidence.valid,true);assert.equal(evidence.schemaVersion,CROSS_WAVE_SCHEMA);
    assert.equal(Object.keys(evidence.units).length,640);assert.equal(evidence.plan.stats.units,640);
    assert.ok(evidence.plan.stats.largestComponent<=512);assert.ok(evidence.batches>=2);
    assert.equal(evidence.plan.stats.crossRegistryEdges,0,'today no pinned relation joins two registries');
    assert.equal(evidence.publication,'WITHHELD');assert.equal(evidence.method,'NONE');assert.ok(Object.isFrozen(evidence));
});

test('engine-cast witnesses: cross-wave results equal the existing per-registry results for every unit',()=>{
    assert.equal(w1Witnesses,386);assert.equal(w2Witnesses,1231);
    // Full cohort: B3_CROSS_WAVE_FULL=1 (about 1 s per distinct cast). Default is a deterministic stratified sample.
    const step=process.env.B3_CROSS_WAVE_FULL==='1'?1:Math.ceil(sortedCasts.length/24);
    let compared=0;
    for(let i=0;i<sortedCasts.length;i+=step){
        const chart=chartFor(sortedCasts[i]),evidence=evaluateP2CrossWave(registries,chart);
        assert.equal(evidence.valid,true);assert.deepEqual(resultsOf(evidence),baseline(chart),JSON.stringify(sortedCasts[i]));
        const proof=verifyCrossWavePartitionIndependence(registries,chart);
        assert.deepEqual([proof.valid,proof.equal,proof.outcomeEqual,proof.compared],[true,true,true,640]);compared++;
    }
    assert.ok(compared>=24);
});

test('stable results independent of partitioning, registry order and grouping',()=>{
    const chart=chartFor(sortedCasts[Math.floor(sortedCasts.length/2)]);
    const reference=evaluateP2CrossWave(registries,chart),strip=e=>resultsOf(e);
    assert.deepEqual(strip(evaluateP2CrossWave([wave2.registry,wave1.registry],chart)),strip(reference),'registry order');
    for(const [k,seed] of [[2,1],[3,7],[5,11],[8,5]]){
        const parts=partition(allHandles,k,seed);
        assert.ok(parts.length>=2);
        const evidence=evaluateP2CrossWave(parts,chart);
        assert.equal(evidence.valid,true);assert.deepEqual(strip(evidence),strip(reference),`${k}-way partition seed ${seed}`);
        // Reversal of the order in which the same partition is supplied.
        assert.deepEqual(strip(evaluateP2CrossWave([...parts].reverse(),chart)),strip(reference));
        assert.deepEqual([evidence.plan.stats.units,evidence.plan.stats.relations],[reference.plan.stats.units,reference.plan.stats.relations]);
    }
    // A single registry that holds the whole Wave 1 universe (406 handles) agrees with the same universe split into three.
    const w1Universe=[...legacy.map(e=>e.handle),...wave1.handles];
    const whole=evaluateV3Batch(w1Universe,chart);assert.equal(whole.valid,true);
    const split=evaluateP2CrossWave(partition(w1Universe,3,3),chart);
    for(const row of whole.results)assert.equal(split.units[row.unitId].result,row.result,row.unitId);
});

test('a relation that crosses registries changes the per-registry outcome but never the cross-wave outcome',()=>{
    // Real pinned LIVE_PEER relation between two legacy units, on an existing Wave 1 engine-cast witness.
    const [a,b]=['CSI-v1-tu_vi-menh-16','CSI-v1-tu_vi-menh-22'],cast=wave1.sources.contexts.flatMap(c=>c.packet.units).flatMap(u=>u.witnesses).map(w=>w.cast)
        .find(c=>JSON.stringify(c)===JSON.stringify({day:17,month:7,year:1979,hour:12,gender:1}));
    assert.ok(cast,'existing witness cast');
    assert.ok(inspectPreparedP2Unit(legacyHandle(a)).relations.some(r=>[r.left,r.right].includes(b)&&r.peerEffect==='LIVE_PEER'));
    const chart=chartFor(cast),apart=[createP2Integration([legacyHandle(a)]),createP2Integration([legacyHandle(b)])],together=createP2Integration([legacyHandle(a),legacyHandle(b)]);
    const alone=evaluateV3Batch([legacyHandle(a)],chart).results[0];
    assert.equal(alone.result,'CONTESTED');assert.equal(alone.peers.find(p=>p.unitId===b).availability,'MISSING_ENCODING_OR_BATCH_MEMBER');
    const proof=verifyCrossWavePartitionIndependence(apart,chart);
    assert.equal(proof.equal,false);assert.equal(proof.outcomeEqual,false);
    assert.deepEqual(proof.differences.filter(d=>d.outcomeChanged).map(d=>[d.unitId,d.registryResult,d.crossWaveResult]),[[a,'CONTESTED','APPLIES_UNDER_CONVENTION']]);
    const unified=evaluateP2CrossWave(apart,chart),single=evaluateP2CrossWave([together],chart);
    assert.equal(unified.units[a].result,'APPLIES_UNDER_CONVENTION');assert.equal(unified.units[a].peers.find(p=>p.unitId===b).availability,'EVALUATED');
    assert.deepEqual(resultsOf(unified),resultsOf(single));
    assert.deepEqual(unified.plan.crossRegistryEdges.map(e=>[e.left,e.right]).sort(),[[a,b]].sort());
    assert.equal(unified.plan.stats.components,1);
});

test('missing peers stay disclosed and conservative; the same source in two registries is one unit',()=>{
    const chart=chartFor(sortedCasts[3]),a='CSI-v1-tu_vi-menh-16',b='CSI-v1-tu_vi-menh-22';
    const only=evaluateP2CrossWave([createP2Integration([legacyHandle(a)])],chart);
    assert.ok(only.plan.missingPeers.some(m=>m.unitId===a&&m.peerId===b));
    assert.equal(only.units[a].peers.find(p=>p.unitId===b).availability,'MISSING_ENCODING_OR_BATCH_MEMBER');
    assert.notEqual(only.units[a].result,'APPLIES');
    // b is both primary of one registry and context of another: one identity, listed in both, evaluated once.
    const shared=evaluateP2CrossWave([createP2Integration([legacyHandle(a)],[legacyHandle(b)]),createP2Integration([legacyHandle(b)])],chart);
    assert.equal(shared.valid,true);assert.deepEqual(shared.plan.multiRegistryUnits.map(m=>m.unitId),[b]);assert.equal(shared.plan.multiRegistryUnits[0].registryIds.length,2);
    assert.equal(shared.units[b].registryIds.length,2);assert.equal(Object.keys(shared.units).length,2);
    assert.equal(shared.units[a].peers.find(p=>p.unitId===b).availability,'EVALUATED');
    // Real external peers: the literal absence guard is the only evaluation, whichever wave the resolved unit lives in.
    const full=evaluateP2CrossWave(registries,chart),rows=full.plan.externalCrossWave;
    assert.ok(rows.length>0&&rows.every(r=>r.effect==='LITERAL_ABSENCE_GUARD_ONLY'));
    assert.ok(rows.some(r=>r.resolvesTo.some(x=>x.registryIds.length&&x.registryIds[0]!==full.units[r.unitId].registryIds[0])),'cross-wave external resolution exists');
    const reordered=evaluateP2CrossWave([wave2.registry,wave1.registry],chart);
    assert.deepEqual(reordered.units,full.units);
});

test('wrong chart, wrong revision, forged and unsupported inputs fail closed',()=>{
    const good=chartFor(sortedCasts[0]),other=chartFor(sortedCasts[1]),revision=inspectV3Chart(good).contextId;
    assert.notEqual(inspectV3Chart(other).contextId,revision);
    assert.equal(evaluateP2CrossWave(registries,good,{expectedRevision:revision}).calculationRevision,revision);
    assert.throws(()=>evaluateP2CrossWave(registries,other,{expectedRevision:revision}),/CROSS_WAVE_REVISION_MISMATCH/);
    for(const bad of [null,{},{kind:'v3-chart-context'},[good]])assert.throws(()=>evaluateP2CrossWave(registries,bad),/P2_UNPREPARED_INTEGRATION/);
    for(const bad of [[],null,'x',{length:1,0:wave1.registry},[wave1.registry,wave1.registry],Array(CROSS_WAVE_LIMITS.registries+1).fill(0)])assert.throws(()=>evaluateP2CrossWave(bad,good),/CROSS_WAVE_INVALID_REGISTRY_LIST/);
    for(const bad of [[{kind:'p2-integration-registry'}],[wave1.handles[0]],[{...wave1.registry}]])assert.throws(()=>evaluateP2CrossWave(bad,good),/P2_UNREGISTERED_INTEGRATION/);
    // Unsupported conventions: a chart outside the supported school/calendar/profile never yields a handle, so nothing evaluates.
    const cast=castLocalChart(sortedCasts[0]).normalizedChart;
    for(const profile of [{...LOCAL_PROFILE,schoolId:'other-school',hourBranch:hourBranchIndex(sortedCasts[0].hour)},{...LOCAL_PROFILE,calendarConvention:'other/v1',hourBranch:hourBranchIndex(sortedCasts[0].hour)},
        {...LOCAL_PROFILE,brightnessProfile:'x',hourBranch:hourBranchIndex(sortedCasts[0].hour)},{...LOCAL_PROFILE,hourBranch:13}]){
        const prepared=prepareV3Chart(cast,profile);
        assert.equal(prepared.valid,false);assert.throws(()=>evaluateP2CrossWave(registries,prepared.handle),/P2_UNPREPARED_INTEGRATION/);
    }
});

test('unknown operands, unsupported predicates and migration boundaries never become positive across waves',()=>{
    const positive=new Set(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED']);
    const inventory=new Map([...wave1.inventory,...wave2.inventory].map(r=>[r.unitId,r]));
    const archived=new Set([...wave1.inventory,...wave2.inventory].filter(r=>!r.compiled).map(r=>r.unitId));
    assert.equal(archived.size,10);
    let sawUnresolved=false,sawWithheld=0;
    for(const cast of sortedCasts.filter((_,i)=>i%41===0)){
        const evidence=evaluateP2CrossWave(registries,chartFor(cast));
        for(const [id,u] of Object.entries(evidence.units)){
            assert.equal(archived.has(id),false,'archives and owner-gated migrations are not executable members');
            const row=inventory.get(id);
            if(row&&!row.interpretationAllowed){sawWithheld++;assert.equal(positive.has(u.result),false,id);}
            if(u.result==='UNRESOLVED')sawUnresolved=true;
        }
    }
    assert.ok(sawUnresolved&&sawWithheld>0);
    // Migration boundary identity: no historical candidate is active both as a legacy unit and as a packet unit.
    const legacyIds=new Set(legacy.map(e=>e.id));
    for(const r of [...wave1.inventory,...wave2.inventory].filter(r=>r.migration?.candidateId))assert.equal(r.compiled,false,r.unitId);
    for(const r of wave2.inventory.filter(r=>r.compiled))assert.equal(legacyIds.has(r.unitId),false);
});

test('large evidence payload stays far below the per-registry ceilings and never raises the batch bound',()=>{
    const evidence=evaluateP2CrossWave(registries,chartFor(sortedCasts[0])),bytes=Buffer.byteLength(JSON.stringify(evidence));
    assert.ok(bytes<1<<20,`cross-wave payload ${bytes} bytes`);
    assert.equal(evaluateV3Batch(Array(513).fill(wave1.handles[0]),chartFor(sortedCasts[0])).errors[0].code,'INVALID_BATCH_BOUND');
    const huge=Array.from({length:CROSS_WAVE_LIMITS.units+1},(_,i)=>({unitId:`U${i}`,registryId:'R',handle:{},relations:[]}));
    assert.equal(planCrossWave(huge).errors[0].code,'CROSS_WAVE_UNIT_LIMIT');
    const chain=n=>Array.from({length:n},(_,i)=>({unitId:`U${String(i).padStart(4,'0')}`,registryId:'R',handle:{},relations:[]})).map((m,i,all)=>({...m,relations:[
        ...(i>0?[rel(all[i-1].unitId,m.unitId,`R${i-1}`)]:[]),...(i<n-1?[rel(m.unitId,all[i+1].unitId,`R${i}`)]:[])]}));
    assert.equal(planCrossWave(chain(512)).valid,true);assert.equal(planCrossWave(chain(512)).stats.largestComponent,512);
    const over=planCrossWave(chain(513));assert.equal(over.valid,false);assert.equal(over.errors[0].code,'CROSS_WAVE_COMPONENT_LIMIT');
});

const rel=(left,right,id,over={})=>({id,left,right,type:'supports',status:'PACKET_RULED',peerEffect:'LIVE_PEER',anchors:{functionPalace:'menh'},...over});
test('planner: conflicting, asymmetric, foreign and replacing relations and conflicting identities are refused',()=>{
    const h1={},h2={},base=()=>[{unitId:'A',registryId:'R1',handle:h1,relations:[rel('A','B','X1')]},{unitId:'B',registryId:'R2',handle:h2,relations:[rel('A','B','X1')]}];
    const ok=planCrossWave(base());
    assert.equal(ok.valid,true);assert.equal(ok.stats.crossRegistryEdges,1);assert.equal(ok.stats.components,1);assert.deepEqual(ok.components[0].unitIds,['A','B']);
    const code=members=>planCrossWave(members).errors.map(e=>e.code);
    let m=base();m[1].relations=[rel('A','B','X1',{peerEffect:'NONE'})];assert.ok(code(m).includes('CROSS_WAVE_RELATION_CONFLICT'));
    m=base();m[1].relations=[rel('A','B','X1',{status:'DOMAIN_OWNER_RULED'})];assert.ok(code(m).includes('CROSS_WAVE_RELATION_CONFLICT'));
    m=base();m[1].relations=[rel('B','A','X1')];assert.ok(code(m).includes('CROSS_WAVE_RELATION_CONFLICT'),'orientation is part of the pinned relation identity');
    m=base();m[1].relations=[rel('A','B','X1',{anchors:{functionPalace:'tai_bach'}})];assert.ok(code(m).includes('CROSS_WAVE_RELATION_CONFLICT'));
    m=base();m[1].relations=[];assert.ok(code(m).includes('CROSS_WAVE_RELATION_ASYMMETRIC'));
    m=base();m[0].relations=[rel('B','C','X2')];assert.ok(code(m).includes('CROSS_WAVE_RELATION_FOREIGN'));
    m=base();m[0].relations=[rel('A','A','X3')];assert.ok(code(m).includes('CROSS_WAVE_RELATION_FOREIGN'));
    m=base();m.forEach(x=>x.relations=[rel('A','B','X1',{peerEffect:'REPLACES_RIGHT'})]);assert.ok(code(m).includes('REPLACEMENT_REQUIRES_REVIEWED_HISTORY_CONTRACT'));
    m=base();m.push({unitId:'B',registryId:'R3',handle:{},relations:base()[1].relations});assert.ok(code(m).includes('CROSS_WAVE_CONFLICTING_UNIT_ID'));
    m=[...base(),{unitId:'C',registryId:'R3',handle:{},relations:[rel('C','D','X1')]},{unitId:'D',registryId:'R3',handle:{},relations:[rel('C','D','X1')]}];assert.ok(code(m).includes('CROSS_WAVE_RELATION_ID_COLLISION'));
    for(const bad of [null,{},[null],[{unitId:'',registryId:'R',handle:{},relations:[]}],[{unitId:'A',registryId:'R',handle:null,relations:[]}],[{unitId:'A',registryId:'R',handle:{},relations:null}]])assert.equal(planCrossWave(bad).valid,false);
    // Same handle in two registries is a shared source, not a conflict, and a missing endpoint is a disclosed missing peer.
    const shared=planCrossWave([{unitId:'A',registryId:'R1',handle:h1,relations:[rel('A','Z','X9')]},{unitId:'A',registryId:'R2',handle:h1,relations:[rel('A','Z','X9')]}]);
    assert.equal(shared.valid,true);assert.deepEqual(shared.multiRegistryUnits,[{unitId:'A',registryIds:['R1','R2']}]);assert.deepEqual(shared.missingPeers.map(x=>[x.unitId,x.peerId]),[['A','Z']]);
    // Output is deterministic whatever order members are supplied in.
    const a=planCrossWave(base()),b=planCrossWave([...base()].reverse());
    assert.deepEqual(a.components,b.components);assert.deepEqual(a.crossRegistryEdges,b.crossRegistryEdges);
});

test('conflict precedence and missing-peer guards: a peer can only demote, and an absent peer never produces a positive',()=>{
    const positive=new Set(['APPLIES','APPLIES_UNDER_CONVENTION']);
    // A live LIVE_PEER that is either evaluated or unknown (UNRESOLVED / missing) contests a positive: Rule E treats an absent peer as unknown, never as absent.
    const contesting=p=>p.live&&p.peerEffect==='LIVE_PEER'&&(p.availability==='EVALUATED'||p.result==='UNRESOLVED'||p.availability==='MISSING_ENCODING_OR_BATCH_MEMBER');
    const checkCast=(cast,seen)=>{
        const full=evaluateP2CrossWave(registries,chartFor(cast));
        for(const [id,u] of Object.entries(full.units)){
            // Rule E only demotes: a non-positive intrinsic never becomes positive, and a changed outcome is CONTESTED with a contesting live peer behind it.
            if(!positive.has(u.intrinsicResult)&&u.intrinsicResult!=='CONTESTED')assert.equal(positive.has(u.result),false,id);
            if(u.result!==u.intrinsicResult){
                seen.demoted++;assert.equal(u.result,'CONTESTED',id);assert.ok(positive.has(u.intrinsicResult),id);
                assert.ok(u.peers.some(contesting),`${id} needs a live LIVE_PEER that is evaluated or unknown`);
                if(u.peers.every(p=>!(p.live&&p.availability==='EVALUATED')))seen.missingOnly++;
            }
        }
        return full;
    };
    const seen={demoted:0,missingOnly:0};
    for(const cast of sortedCasts.filter((_,i)=>i%25===3))checkCast(cast,seen);
    assert.ok(seen.demoted>0);
    // Fixed control (the sample above skips it): this cast (index 110 before the wave 2e casts were added) demotes CSI-v1-tu_vi-tai_bach-01 only because its LIVE_PEER CSI-v1-tu_vi-tai_bach-10 is missing from both registries.
    const control=checkCast(sortedCasts.find(c=>JSON.stringify(c)==='{"day":17,"month":11,"year":1984,"hour":13,"gender":-1}'),seen),row=control.units['CSI-v1-tu_vi-tai_bach-01'];
    assert.equal(row.result,'CONTESTED');assert.ok(positive.has(row.intrinsicResult));
    const missing=row.peers.find(p=>p.unitId==='CSI-v1-tu_vi-tai_bach-10');
    assert.ok(missing&&missing.live&&missing.peerEffect==='LIVE_PEER'&&missing.availability==='MISSING_ENCODING_OR_BATCH_MEMBER');
    assert.ok(seen.missingOnly>0);
    // Dropping Wave 2 from the registry list: with 0 relations joining the two waves today this equality holds by construction, so it is a regression
    // guard for a future cross-registry edge, not evidence of one. The non-vacuous variant is the synthetic split below.
    const chart=chartFor(sortedCasts[3]),fullAll=evaluateP2CrossWave(registries,chart),partial=evaluateP2CrossWave([wave1.registry],chart);
    assert.equal(fullAll.plan.stats.crossRegistryEdges,0);
    for(const [id,u] of Object.entries(partial.units))assert.equal(u.result,fullAll.units[id].result,id);
    // Non-vacuous: a real pinned LIVE_PEER pair split across two registries. Removing the peer's registry may only make the outcome more conservative.
    const [a,b]=['CSI-v1-tu_vi-menh-16','CSI-v1-tu_vi-menh-22'],pairCast={day:17,month:7,year:1979,hour:12,gender:1},pairChart=chartFor(pairCast);
    const apart=[createP2Integration([legacyHandle(a)]),createP2Integration([legacyHandle(b)])];
    const together=evaluateP2CrossWave(apart,pairChart),onlyA=evaluateP2CrossWave([apart[0]],pairChart);
    assert.equal(together.plan.stats.crossRegistryEdges,1);
    assert.equal(positive.has(together.units[a].result),true);
    assert.equal(onlyA.units[a].result,'CONTESTED');assert.equal(onlyA.units[a].peers.find(p=>p.unitId===b).availability,'MISSING_ENCODING_OR_BATCH_MEMBER');
});
