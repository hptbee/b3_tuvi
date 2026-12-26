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
import { defaultV3Release, createV3Interpreter } from '../src/knowledge/v3Release/v3Runtime.js';
import { PRIVATE_PUBLIC_TEXT, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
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

test('P6C-T002A: VCD menh flanking P3 formations emit kebab-case formationId and enforce SEC-03 non-leak',()=>{
    const cases=[
        {
            label:'1990-05-24 22:00 M (Phụ Bật Giáp Mệnh)',
            birth:{year:1990,month:5,day:24,hour:22,gender:1},
            anchorStar:'ta_phu',
            cohosts:['huu_bat'],
            formationId:'phu-bat-giap-menh',
            formationName:'Phụ Bật Giáp Mệnh',
            absentNonAnchor:'huu_bat',
            absentOtherFlank:'van_xuong'
        },
        {
            label:'1990-09-19 04:00 M (Xương Khúc Giáp Mệnh)',
            birth:{year:1990,month:9,day:19,hour:4,gender:1},
            anchorStar:'van_xuong',
            cohosts:['van_khuc'],
            formationId:'xuong-khuc-giap-menh',
            formationName:'Xương Khúc Giáp Mệnh',
            absentNonAnchor:'van_khuc',
            absentOtherFlank:'ta_phu'
        }
    ];
    for(const tc of cases){
        const sel={starId:tc.anchorStar,palaceId:'menh'};
        const res=defaultV3Release.interpret(tc.birth,sel);
        assert.equal(res.availability,'released',tc.label);
        assert.equal(normalizeV3PublicInterpretations(res,sel).status,'available',`${tc.label} DTO`);
        const peers=res.interpretations.filter(i=>i.regime==='formation_peer');
        assert.equal(peers.length,1,`${tc.label} exactly 1 formation_peer`);
        assert.equal(peers[0].starId,tc.anchorStar);
        assert.equal(peers[0].palace,'menh');
        assert.deepEqual(peers[0].cohostStarIds,tc.cohosts);
        assert.equal(peers[0].formationId,tc.formationId);
        assert.equal(peers[0].formationName,tc.formationName);
        assert.match(peers[0].formationId,/^[a-z0-9-]+$/);
        assert.equal(PRIVATE_PUBLIC_TEXT.test(JSON.stringify(res)),false,`${tc.label} no private tokens`);
        // Non-formation readings must never leak when anchor star is absent from VCD menh.
        assert.equal(res.interpretations.filter(i=>i.regime!=='formation_peer').length,0,`${tc.label} no non-formation leak`);
        // Non-anchor absent stars (including major stars) and unrelated flanking formation must stay no_applicable.
        assert.equal(defaultV3Release.interpret(tc.birth,{starId:tc.absentNonAnchor,palaceId:'menh'}).availability,'no_applicable');
        assert.equal(defaultV3Release.interpret(tc.birth,{starId:'tu_vi',palaceId:'menh'}).availability,'no_applicable');
        assert.equal(defaultV3Release.interpret(tc.birth,{starId:tc.absentOtherFlank,palaceId:'menh'}).availability,'no_applicable');
        // Withheld tai_loc_giap_ma:1 must never surface.
        assert.equal(defaultV3Release.interpret(tc.birth,{starId:'thien_ma',palaceId:'menh'}).availability,'no_applicable');
        // Neighbor palace clicks (huynh_de / phu_mau) must never carry flanking formations (OD-UX-01 / D2-R7).
        for(const [s,p] of [['ta_phu','phu_mau'],['huu_bat','huynh_de'],['van_xuong','phu_mau'],['van_khuc','huynh_de']]){
            const nb=defaultV3Release.interpret(tc.birth,{starId:s,palaceId:p});
            assert.deepEqual(nb.interpretations.filter(i=>i.regime==='formation_peer'),[],`${tc.label} ${s}@${p}`);
        }
        // SEC-03: absent star outside menh always returns no_applicable.
        assert.equal(defaultV3Release.interpret(tc.birth,{starId:tc.anchorStar,palaceId:'tai_bach'}).availability,'no_applicable');
    }
    // Non-flanking VCD negative control returns no_applicable for both flanking anchors.
    const negVcd={year:1990,month:1,day:15,hour:0,gender:1};
    assert.equal(defaultV3Release.interpret(negVcd,{starId:'ta_phu',palaceId:'menh'}).availability,'no_applicable');
    assert.equal(defaultV3Release.interpret(negVcd,{starId:'van_xuong',palaceId:'menh'}).availability,'no_applicable');

    // SEC-03 synthetic non-leak: when a non-formation record shares (ta_phu, menh) with the flanking formation,
    // querying absent ta_phu@menh on a VCD chart executes ONLY the flanking formation and never the non-formation record.
    const baseProvenance={noteVi:'Nguồn thử nghiệm nội bộ tổng hợp.'};
    const mkContent=(starId,palace,cohostStarIds,extra={})=>({
        starId,palace,cohostStarIds,polarity:'favourable',
        paragraphs:['SYN_SEC03_PARAGRAPH'],conditionVi:'SYN điều kiện.',exclusionVi:'SYN loại trừ.',
        cautionVi:'SYN lưu ý.',sourceExplanationVi:'SYN giải thích.',relationNoticeVi:'SYN quan hệ.',
        attributionVi:'SYN nguồn.',sourceDisclosureVi:'SYN công bố.',...extra
    });
    const fakeFormNoDecision={
        candidateId:tokenOf('P3:formation:phu_bat_giap_menh:1'),
        contentDigest:'0'.repeat(64),
        provenance:baseProvenance,
        publicContent:mkContent('ta_phu','menh',['huu_bat'],{formationName:'Phụ Bật Giáp Mệnh'})
    };
    const fakeForm={
        ...fakeFormNoDecision,
        servedUnder:{decisions:['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT']}
    };
    const fakeNonForm={
        candidateId:tokenOf('P2:ta_phu:menh:2'),
        contentDigest:'1'.repeat(64),
        provenance:baseProvenance,
        publicContent:mkContent('ta_phu','menh',[])
    };
    const executedUnits=[];
    const exec=()=> (_chart,unitId)=>{
        executedUnits.push(unitId);
        return {unitId,result:'APPLIES',conventions:[]};
    };
    // Without servedUnder, even a flanking formation cannot bypass occupancy.
    const noDecisionRuntime=createV3Interpreter([fakeFormNoDecision,fakeNonForm],{executorFactory:exec});
    assert.equal(noDecisionRuntime.interpret(cases[0].birth,{starId:'ta_phu',palaceId:'menh'}).availability,'no_applicable');
    assert.deepEqual(executedUnits,[]);
    // With servedUnder (no capability), ONLY the flanking formation is evaluated (fail-closed not_evaluable); P2:ta_phu:menh:2 is never executed.
    const sec03Runtime=createV3Interpreter([fakeForm,fakeNonForm],{executorFactory:exec});
    assert.equal(sec03Runtime.interpret(cases[0].birth,{starId:'ta_phu',palaceId:'menh'}).availability,'not_evaluable');
    assert.deepEqual(executedUnits,['P3:formation:phu_bat_giap_menh:1']);
    executedUnits.length=0;
    assert.equal(sec03Runtime.interpret(cases[0].birth,{starId:'ta_phu',palaceId:'tai_bach'}).availability,'no_applicable');
    assert.deepEqual(executedUnits,[]);
    // Non-VCD chart (menh contains chinh_tinh) with absent ta_phu must stay strict no_applicable (zero executor calls).
    assert.equal(sec03Runtime.interpret(chart.input,{starId:'ta_phu',palaceId:'menh'}).availability,'no_applicable');
    assert.deepEqual(executedUnits,[]);
});
