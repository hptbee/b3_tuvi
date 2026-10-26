// P3 source-comparative controls and synthetic geometry; not independent natal/golden evidence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { loadP2ExecutionCorpus } from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import { loadP3Runtime, evaluateP3Runtime, validateP3Documents } from '../src/knowledge/semantics/interpretationV3/p3Runtime.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const corpus=loadP2ExecutionCorpus(root),handle=loadP3Runtime(root,corpus);
const chart=castLocalChart({day:10,month:3,year:1993,hour:12,gender:1}).normalizedChart;
const evaluate=chart=>evaluateP3Runtime(handle,prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(chart.input.hour)}).handle);
const base=evaluate(chart),by=(rows,id)=>rows.formations.find(r=>r.id===id);
const documents=Object.fromEntries(['interactions','formations'].map(k=>[k,JSON.parse(readFileSync(join(root,`docs/knowledge/research/v3-p3-ref001-interactions/${k}.authored.json`)))]));
function moved(positions){
    const next=structuredClone(chart);
    for(const [id,target] of Object.entries(positions)){
        const from=next.palaces.find(p=>p.stars.some(s=>s.starId===id));const index=from.stars.findIndex(s=>s.starId===id);
        const [star]=from.stars.splice(index,1),to=next.palaces.find(p=>p.functionId===target);to.stars.push({...star,palaceId:to.id});
    }
    return next;
}
test('all25 interactions reference the SAME P2 result identities and preserve exact specification; no new executable copies',()=>{
    assert.equal(base.interactions.length,25);assert.equal(new Set(base.interactions.map(r=>r.sourceUnitId)).size,25);
    assert.equal(base.p2Batch.results.length,307);
    for(const row of base.interactions){
        assert.deepEqual(row.specification,documents.interactions.rules.find(r=>r.id===row.projectionId));
        const actual=base.p2Batch.results.find(r=>r.unitId===row.sourceUnitId);
        if(actual)assert.equal(row.applicability,actual);else{assert.equal(row.applicability.result,'NOT_EVALUABLE');assert.equal(row.sourceUnitId,'P2:tu_tuc:section:malefics');}
        assert.equal(row.execution,'REFERENCE_ONLY');assert.equal(row.publication,'WITHHELD');
    }
    assert.equal(base.interactions.find(r=>r.projectionId==='P3-I-001').applicability.result,'CONTESTED');
    assert.equal(base.interactions.find(r=>r.projectionId==='P3-I-003').applicability.result,'APPLIES');
    assert.equal(base.interactions.find(r=>r.projectionId==='P3-I-018').applicability.result,'NOT_EVALUABLE');
});
test('eight source records, six guarded variants, zero positive interpretation grants; aggregate holds vs source negatives stay distinct',()=>{
    assert.equal(base.inventoryCount,63);assert.equal(base.formations.length,8);
    assert.equal(base.formations.filter(r=>r.execution==='GUARDED_SOURCE_VARIANT').length,6);
    for(const row of base.formations){assert.equal(row.applicability.result,row.specification.expected.result,row.id);assert.ok(row.definition.blockers.length);assert.equal(row.readiness.owner,'UNRESOLVED');assert.equal(row.publication,'WITHHELD');}
    assert.equal(by(base,'P3-F-PT-REGISTRY').applicability.result,'UNRESOLVED');
    assert.equal(by(base,'P3-F-TA-REGISTRY').applicability.result,'UNRESOLVED');
    assert.equal(by(base,'P3-F-TA-REGISTRY').legacyRecognition.profile,'modern-108s');
    assert.equal(by(base,'P3-F-TA-REGISTRY').legacyRecognition.result,'MATCH');
    assert.equal(by(base,'P3-F-KV-GIAP').geometry.status,'NO_MATCH');
    assert.equal(by(base,'P3-F-KV-GIAP').definition.completeness,'ENCODED_PREDICATES_DEFINED');
    assert.equal(by(base,'P3-F-PT-QING').definition.completeness,'ENCODED_PREDICATES_DEFINED');
    assert.equal(by(base,'P3-F-PT-T1').definition.completeness,'INCOMPLETE_OPERANDS');
});
test('source-defined giáp / distributed / body-opposite positive geometry stays unresolved under source and owner holds',()=>{
    // Ref001 Mệnh Dậu: flanks Thân/Huynh Đệ and Tuất/Phụ Mẫu, independently counted on the twelve-branch ring.
    const flank=evaluate(moved({thien_khoi:'huynh_de',thien_viet:'phu_mau'}));
    assert.equal(by(flank,'P3-F-KV-GIAP').geometry.status,'MATCH');assert.equal(by(flank,'P3-F-KV-GIAP').applicability.result,'UNRESOLVED');
    const distributed=evaluate(moved({thien_phu:'tai_bach'}));
    assert.equal(by(distributed,'P3-F-PT-QING').geometry.status,'MATCH');assert.equal(by(distributed,'P3-F-PT-QING').applicability.result,'UNRESOLVED');
    assert.equal(by(distributed,'P3-F-PT-MING-MODIFIERS').geometry.status,'MATCH');assert.equal(by(distributed,'P3-F-PT-MING-MODIFIERS').applicability.result,'UNRESOLVED');
    const opposite=evaluate(moved({thien_khoi:'menh',thien_viet:'thien_di'}));
    assert.equal(by(opposite,'P3-F-KV-ZUO-W1-OPPOSITE').geometry.status,'MATCH');assert.equal(by(opposite,'P3-F-KV-ZUO-W1-OPPOSITE').applicability.result,'UNRESOLVED');
    const body=moved({thien_khoi:'phu_the',thien_viet:'quan_loc'});body.thanPalaceId=body.palaces.find(p=>p.functionId==='phu_the').id;body.palaces.forEach(p=>{p.isThan=p.id===body.thanPalaceId;});
    assert.equal(by(evaluate(body),'P3-F-KV-ZUO-W1-OPPOSITE').geometry.status,'MATCH');
    delete body.thanPalaceId;
    assert.equal(prepareV3Chart(body,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(body.input.hour)}).valid,false,'absent required body facts cannot enter prepared execution');
});
test('pins, blocker/origin/source/publication mutations and hostile input reject; no raw chart or forged context executes',()=>{
    for(const mutate of [d=>{d.formations.rules[0].blockers=[];},d=>{d.formations.rules[0].condition={op:'star_present',palace:'menh',starId:'thien_phu'};},
        d=>{d.interactions.rules[0].sourceUnitId='invented';},d=>{d.formations.rules[1].nodeOrigins.pop();},d=>{d.formations.rules[0].publication='RELEASED';}]){
        const d=structuredClone(documents);mutate(d);assert.equal(validateP3Documents(d).valid,false);
    }
    let calls=0;const proxy=new Proxy({}, {ownKeys(){calls++;throw Error();}});assert.equal(validateP3Documents(proxy).valid,false);assert.equal(calls,0);
    assert.throws(()=>evaluateP3Runtime(handle,chart),/UNPREPARED/);assert.throws(()=>evaluateP3Runtime({},{}),/UNPREPARED/);
    const temp=mkdtempSync(join(tmpdir(),'p3-source-'));
    try{
        const index=JSON.parse(readFileSync(join(root,'docs/knowledge/research/v3-p3-ref001-interactions/research-index.json')));
        for(const path of ['docs/knowledge/research/v3-p3-ref001-interactions/research-index.json',...index.inputs.map(p=>p.path)]){const target=join(temp,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,readFileSync(join(root,path)));}
        const target=join(temp,documents.formations.rules[0].sources[1].path);writeFileSync(target,'broken source');assert.throws(()=>loadP3Runtime(temp,corpus),/PIN_MISMATCH/);
    }finally{rmSync(temp,{recursive:true,force:true});}
});

test('D1-R01 raw/stale indexes cannot alter geometry, legacy recognition or source applicability',()=>{
    const forged=structuredClone(chart);forged.byStarId={};forged.byPalaceId={};forged.byFunctionPalaceId={};
    assert.deepEqual(evaluate(forged),base);
    const movedChart=moved({thien_khoi:'menh',thien_viet:'thien_di'}),fresh=structuredClone(movedChart);
    fresh.byStarId={invented:['forged']};fresh.byFunctionPalaceId={};
    assert.deepEqual(evaluate(fresh),evaluate(movedChart));
});

test('D1-R02 expanded and geometry-filtered trace paths retain exact original source bindings',()=>{
    const t1=by(base,'P3-F-PT-T1');
    const shifted=t1.geometry.trace.find(r=>r.path==='$.items[0].items[1]');
    assert.equal(shifted.sourceBinding.path,'$.items[0].items[2]');assert.equal(shifted.sourceBinding.unit,'P3-F-PT-T1');
    const expanded=by(base,'P3-F-PT-QING').geometry.trace.find(r=>r.op==='star_present');
    assert.equal(expanded.sourceBinding.path,'$.items[0]');assert.notEqual(expanded.sourceBinding.engineeringPath,'$');
    assert.ok(expanded.evidence.length);assert.equal(expanded.origin,'SOURCE_STATED');
});
