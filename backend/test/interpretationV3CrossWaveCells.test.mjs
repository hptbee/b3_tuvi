// Cross-registry (Ref001 + Wave 1 + Wave 2) per-cell projection. Expectations come from the existing per-registry cell paths and from the
// frozen research-packet witnesses (literal `expected`); nothing here defines a new interpretation outcome.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {verifyP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1Verification.js';
import {verifyP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2Verification.js';
import {evaluateP2Cell} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {evaluateP2IntegrationCell,p2IntegrationUnits} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,inspectPreparedP2Unit} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {compileP2Placement,wave1Blocked} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {createP2Integration} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCell,evaluateP2CrossWaveCells,verifyCrossWavePartitionIndependence} from '../src/knowledge/semantics/interpretationV3/crossWave.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),wave1=loadP2Wave1(root),wave2=loadP2Wave2(root,wave1);
const registries=[wave1.registry,wave2.registry];
const chartFor=input=>prepareV3Chart(castLocalChart(input).normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)}).handle;
const REF001={day:10,month:3,year:1993,hour:12,gender:1};
const OTHERS=[{day:17,month:7,year:1979,hour:12,gender:1},{day:3,month:11,year:1985,hour:6,gender:-1},{day:25,month:1,year:2001,hour:22,gender:-1}];
const POSITIVE=new Set(['APPLIES','APPLIES_UNDER_CONVENTION']);
// Real callers take certainty from the cast result; every cast used here must be COMPUTED.
const certaintyOf=input=>castLocalChart(input).calendar.certainty;
const cell=(chart,palace,star,opts={calendarCertainty:'COMPUTED'})=>evaluateP2CrossWaveCell(registries,chart,palace,star,opts);
const refCells=[...new Map(wave1.corpus.packet.units.filter(u=>u.starId).map(u=>[`${u.palace}|${u.starId}`,[u.palace,u.starId]])).values()];
const waveUnits=[...p2IntegrationUnits(wave1.registry),...p2IntegrationUnits(wave2.registry)];
const menhStars=[...new Set(p2IntegrationUnits(wave2.registry).filter(r=>r.palaceId==='menh').map(r=>r.starId))].sort();

test('Ref001 cells: applicability and unit set equal evaluateP2Cell on the Ref001 chart and three other engine casts',()=>{
    assert.ok(refCells.length>10);
    for(const cast of [REF001,...OTHERS]){
        const chart=chartFor(cast),calendarCertainty=certaintyOf(cast);
        assert.equal(calendarCertainty,'COMPUTED');
        for(const [palace,star] of refCells){
            const expected=evaluateP2Cell(wave1.corpus,chart,palace,star),actual=cell(chart,palace,star,{calendarCertainty});
            assert.equal(actual.valid,true);assert.equal(actual.state,'evaluated');
            const refIds=new Set(expected.units.map(u=>u.unit.unitId)),mine=new Map(actual.units.map(u=>[u.unitId,u]));
            assert.deepEqual([...mine.keys()].filter(id=>refIds.has(id)).sort(),[...refIds].sort(),`${palace}/${star}`);
            for(const e of expected.units){
                const got=mine.get(e.unit.unitId).applicability,label=`${JSON.stringify(cast)} ${palace}/${star} ${e.unit.unitId}`;
                if(got.peers)assert.deepEqual(got,e.applicability,label);
                else{ // source-blocked record without a handle: same result and error codes; only the error `path` annotation of evaluateP2Cell is absent (buildP2PalaceEvidence shape)
                    assert.equal(got.result,e.applicability.result,label);
                    assert.deepEqual(got.errors.map(x=>x.code),e.applicability.errors.map(x=>x.code),label);
                }
            }
        }
        const proof=verifyCrossWavePartitionIndependence(registries,chart);
        assert.deepEqual([proof.valid,proof.equal],[true,true]);
    }
});

test('Menh cells of four main stars: wave units equal the per-registry cell path, and the cell holds exactly the anchored records',()=>{
    const stars=menhStars.slice(0,4);assert.equal(stars.length,4);
    const casts=new Map();
    for(const c of wave2.sources.contexts)for(const u of c.packet.units)for(const w of u.witnesses)if(stars.includes(u.starId)&&(casts.get(u.starId)??casts.set(u.starId,[]).get(u.starId)).length<2)casts.get(u.starId).push(w.cast);
    for(const c of wave1.sources.contexts)for(const u of c.packet.units)for(const w of u.witnesses)if(stars.includes(u.starId)&&(casts.get(u.starId)??casts.set(u.starId,[]).get(u.starId)).length<3)casts.get(u.starId).push(w.cast);
    for(const star of stars){
        assert.ok(casts.get(star).length>=2,star);
        const anchored=[...new Set(waveUnits.filter(r=>r.palaceId==='menh'&&r.starId===star).map(r=>r.unitId))].sort();
        for(const cast of casts.get(star)){
            assert.equal(certaintyOf(cast),'COMPUTED');
            const chart=chartFor(cast),actual=cell(chart,'menh',star,{calendarCertainty:certaintyOf(cast)});
            assert.deepEqual(actual.units.map(u=>u.unitId),anchored,star);
            const mine=new Map(actual.units.map(u=>[u.unitId,u.applicability]));
            for(const registry of registries)for(const row of evaluateP2IntegrationCell(registry,chart,'menh',star).units)
                assert.deepEqual(mine.get(row.unitId),row.applicability,`${star} ${row.unitId}`);
        }
    }
});

test('allowlisted READY units: cell result equals the literal research witness expectation (positive and DOES_NOT_APPLY)',()=>{
    const r1=verifyP2Wave1(wave1),r2=verifyP2Wave2(wave2);
    const packets=[...wave1.sources.contexts,...wave2.sources.contexts].flatMap(c=>c.packet.units);
    const allowed=new Set([...wave1.inventory,...wave2.inventory].filter(r=>r.interpretationAllowed).map(r=>r.unitId));
    const good=[...r1.observations,...r2.observations].filter(o=>allowed.has(o.unitId)&&o.passed&&o.sourceExpected===o.expected);
    const picked=[];
    for(const id of [...allowed].sort()){
        const pos=good.find(o=>o.unitId===id&&o.sourceExpected==='APPLIES'),neg=good.find(o=>o.unitId===id&&o.sourceExpected==='DOES_NOT_APPLY');
        if(pos&&neg)picked.push([id,pos.witnessId,neg.witnessId]);
    }
    assert.ok(picked.length>=3,String(picked.length));
    for(const [id,posId,negId] of picked.slice(0,5)){
        const unit=packets.find(u=>u.unitId===id);
        for(const wid of [posId,negId]){
            const w=(wave2.sources.effectiveWitnesses.get(id)??unit.witnesses).find(x=>x.id===wid);
            const palace=unit.palace??'menh';
            assert.equal(certaintyOf(w.cast),'COMPUTED');
            const out=cell(chartFor(w.cast),palace,unit.starId,{calendarCertainty:certaintyOf(w.cast)});
            assert.equal(out.units.find(u=>u.unitId===id).applicability.result,w.expected,`${id}/${wid}`);
        }
    }
});

test('calendar guard: unknown or non-COMPUTED certainty yields NOT_EVALUABLE for every unit, never an evaluated result',()=>{
    const chart=chartFor(REF001);
    for(const [opts,code] of [[{},'CALENDAR_CERTAINTY_UNKNOWN'],[{calendarCertainty:'BOUNDARY_UNCERTAIN'},'CALENDAR_CERTAINTY_NOT_COMPUTED'],[{calendarCertainty:null},'CALENDAR_CERTAINTY_NOT_COMPUTED']]){
        const out=cell(chart,'menh',menhStars[0],opts);
        assert.equal(out.state,'not_evaluable');assert.ok(out.units.length>0);
        for(const u of out.units)assert.deepEqual([u.applicability.result,u.applicability.errors],['NOT_EVALUABLE',[{code}]]);
    }
    assert.equal(evaluateP2CrossWaveCell(registries,chart,'menh',menhStars[0]).state,'not_evaluable');
});

test('invalid cells throw; output is withheld, frozen, deterministic and independent of registry order',()=>{
    const chart=chartFor(REF001);
    assert.throws(()=>cell(chart,'nope',menhStars[0]),/P2_INVALID_CELL/);
    assert.throws(()=>cell(chart,'menh','no_such_star'),/P2_INVALID_CELL/);
    assert.throws(()=>cell(chart,'menh',7),/P2_INVALID_CELL/);
    const a=cell(chart,'menh',menhStars[0]);
    assert.equal(a.schemaVersion,'b3.p2-cross-wave-cell/1');assert.equal(a.method,'NONE');assert.equal(a.publication,'WITHHELD');
    assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.units)&&Object.isFrozen(a.units[0]));
    assert.ok(a.units.every(u=>u.publication==='WITHHELD'));
    assert.deepEqual(a.registryIds,[...a.registryIds].sort());
    assert.deepEqual(a.units.map(u=>u.unitId),a.units.map(u=>u.unitId).sort());
    assert.deepEqual(cell(chart,'menh',menhStars[0]),a);
    assert.deepEqual(evaluateP2CrossWaveCell([wave2.registry,wave1.registry],chart,'menh',menhStars[0],{calendarCertainty:'COMPUTED'}),a);
    assert.throws(()=>evaluateP2CrossWaveCell(registries,chart,'menh',menhStars[0],{expectedRevision:'x'}),/CROSS_WAVE_REVISION_MISMATCH/);
});

test('a Menh star absent from the chart Menh never applies',()=>{
    const prepared=castLocalChart(REF001).normalizedChart,chart=chartFor(REF001);
    const present=new Set(prepared.palaces.find(p=>p.functionId==='menh').stars.map(s=>s.starId));
    const absent=menhStars.filter(s=>!present.has(s));
    assert.ok(absent.length>=3);
    for(const star of absent){
        const out=cell(chart,'menh',star);assert.ok(out.units.length>0,star);
        for(const u of out.units)assert.ok(!POSITIVE.has(u.applicability.result),`${star} ${u.unitId} ${u.applicability.result}`);
    }
});

test('multi-cell evaluation: one full run, each entry identical to the single-cell function, bounded and validated',()=>{
    const chart=chartFor(REF001),calendarCertainty=certaintyOf(REF001);assert.equal(calendarCertainty,'COMPUTED');
    const cells=[{palaceId:'menh',starId:menhStars[0]},{palaceId:'menh',starId:menhStars[1]},refCells[0],refCells[3]].map(c=>Array.isArray(c)?{palaceId:c[0],starId:c[1]}:c);
    const many=evaluateP2CrossWaveCells(registries,chart,cells,{calendarCertainty});
    assert.equal(many.schemaVersion,'b3.p2-cross-wave-cells/1');assert.equal(many.valid,true);assert.equal(many.state,'evaluated');
    assert.equal(many.method,'NONE');assert.equal(many.publication,'WITHHELD');assert.ok(Object.isFrozen(many)&&Object.isFrozen(many.cells));
    assert.equal(many.cells.length,cells.length);
    cells.forEach((c,i)=>assert.deepEqual(many.cells[i],cell(chart,c.palaceId,c.starId,{calendarCertainty}),`${c.palaceId}/${c.starId}`));
    const guarded=evaluateP2CrossWaveCells(registries,chart,cells);
    assert.equal(guarded.state,'not_evaluable');
    cells.forEach((c,i)=>assert.deepEqual(guarded.cells[i],evaluateP2CrossWaveCell(registries,chart,c.palaceId,c.starId)));
    assert.throws(()=>evaluateP2CrossWaveCells(registries,chart,[cells[0],cells[0]],{calendarCertainty}),/P2_INVALID_CELL/);
    assert.throws(()=>evaluateP2CrossWaveCells(registries,chart,[{palaceId:'nope',starId:null}],{calendarCertainty}),/P2_INVALID_CELL/);
    assert.throws(()=>evaluateP2CrossWaveCells(registries,chart,[{palaceId:'menh',starId:'no_such_star'}],{calendarCertainty}),/P2_INVALID_CELL/);
    assert.throws(()=>evaluateP2CrossWaveCells(registries,chart,'x',{calendarCertainty}),/P2_INVALID_CELL/);
    const tooMany=Array.from({length:169},(_,i)=>({palaceId:'menh',starId:`s${i}`}));
    assert.throws(()=>evaluateP2CrossWaveCells(registries,chart,tooMany,{calendarCertainty}),/P2_INVALID_CELL/);
    assert.deepEqual(evaluateP2CrossWaveCells(registries,chart,[],{calendarCertainty}).cells,[]);
});

test('invalid run and conflicting unit identity fail closed: valid false, not_evaluable, no units',()=>{
    // The same unit id prepared twice yields two different handles: the planner refuses to pick one.
    const ctx=wave1.sources.contexts[0],raw=ctx.packet.units.find(u=>!wave1Blocked(u)&&u.starId&&u.palace);
    assert.ok(raw);
    const input={...ctx.context,raw},prepare=()=>{
        const compiled=compileP2Placement(input),prepared=prepareV3P2Unit(compiled.unit,input,wave1.sources.relations);
        assert.equal(prepared.valid,true);return prepared.handle;
    };
    const other=wave1.handles.find(h=>inspectPreparedP2Unit(h).unit.unitId!==raw.unitId); // distinct registry identity
    const twin=[createP2Integration([prepare()]),createP2Integration([prepare(),other])];
    const chart=chartFor(REF001);
    for(const out of [evaluateP2CrossWaveCell(twin,chart,raw.palace,raw.starId,{calendarCertainty:'COMPUTED'}),
        evaluateP2CrossWaveCells(twin,chart,[{palaceId:raw.palace,starId:raw.starId}],{calendarCertainty:'COMPUTED'})]){
        const one=out.cells?out.cells[0]:out;
        assert.equal(one.valid,false);assert.equal(one.state,'not_evaluable');assert.deepEqual(one.units,[]);
        assert.ok(one.errors.some(e=>e.code==='CROSS_WAVE_CONFLICTING_UNIT_ID'&&e.unitId===raw.unitId));
        assert.equal(one.publication,'WITHHELD');assert.ok(Object.isFrozen(one));
    }
    // Registry-list errors are refusals, never partial output.
    assert.throws(()=>evaluateP2CrossWaveCell([wave1.registry,wave1.registry],chart,'menh',menhStars[0]),/CROSS_WAVE_INVALID_REGISTRY_LIST/);
    assert.throws(()=>evaluateP2CrossWaveCells([],chart,[],{}),/CROSS_WAVE_INVALID_REGISTRY_LIST/);
});
