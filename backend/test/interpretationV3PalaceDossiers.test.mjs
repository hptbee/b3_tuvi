// Source-comparative P4 membership and inherited synthetic controls; not natal/golden source verification.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { loadPalaceDossierRuntime,buildPalaceDossiers,validatePalaceDossiers,selectPalaceDossier } from '../src/knowledge/semantics/interpretationV3/palaceDossiers.js';
import { castLocalChart,LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { loadP2ExecutionCorpus } from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import { loadP3Runtime,evaluateP3Runtime } from '../src/knowledge/semantics/interpretationV3/p3Runtime.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),corpus=loadP2ExecutionCorpus(root),runtime=loadPalaceDossierRuntime(root,corpus);
const chart=castLocalChart({day:10,month:3,year:1993,hour:12,gender:1}).normalizedChart;
const prepare=chart=>prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(chart.input.hour)}).handle;
const handle=prepare(chart),bundle=buildPalaceDossiers(runtime,handle),dossier=(bundle,id)=>bundle.dossiers.find(d=>d.palaceId===id);
const member=(bundle,palace,kind,id)=>dossier(bundle,palace).sections.find(s=>s.kind===kind)?.citedUnits.includes(id)===true;
test('three source-packet natal casts build and validate their own deterministic dossiers',()=>{
    for(const id of ['cast_with_pha_quan','cast_hoa_ky','cast_co_luong']) {
        const witness=corpus.packet.units.flatMap(u=>u.witnesses??[]).find(w=>w.id===id);
        const other=prepare(castLocalChart(witness.cast).normalizedChart),actual=buildPalaceDossiers(runtime,other);
        assert.deepEqual(buildPalaceDossiers(runtime,other),actual);
        assert.equal(validatePalaceDossiers(actual,runtime,other).valid,true,id);
        assert.equal(validatePalaceDossiers(actual,runtime,handle).valid,false,id);
        assert.equal(Object.keys(actual.units).length,119);
    }
});
test('all12 dossiers account for119 identities exactlyonce; grouping follows actual result and original polarity',()=>{
    assert.equal(validatePalaceDossiers(bundle,runtime,handle).valid,true);
    assert.equal(bundle.dossiers.length,12);assert.equal(Object.keys(bundle.units).length,119);
    assert.deepEqual(Object.values(bundle.units).reduce((out,u)=>{out[u.disposition]=(out[u.disposition]??0)+1;return out;},{}),
        {EXECUTABLE:41,EXECUTABLE_WITH_UNRESOLVED_OPERANDS:52,BLOCKED_MIGRATION:11,BLOCKED_SOURCE:2,BLOCKED_DOMAIN:13});
    assert.deepEqual(bundle.dossiers.map(d=>d.unitIds.length),[20,11,12,7,10,12,9,7,4,15,12,0]);
    assert.equal(new Set(bundle.dossiers.flatMap(d=>d.unitIds)).size,119);
    for(const d of bundle.dossiers){
        assert.equal(d.method,'NONE');assert.equal(d.publication,'WITHHELD');
        const primary=d.sections.filter(s=>s.kind!=='conditions').flatMap(s=>s.citedUnits);
        assert.equal(new Set(primary).size,d.unitIds.length);assert.equal(primary.length,d.unitIds.length);
        assert.deepEqual(d.sections.find(s=>s.kind==='conditions')?.citedUnits??[],d.unitIds);
        for(const id of d.unitIds){const u=bundle.units[id];
            const expected=({APPLIES:({FAVOURABLE:'favourable',UNFAVOURABLE:'unfavourable',MIXED:'mixed',NEUTRAL:'context'})[u.statement.valence],APPLIES_UNDER_CONVENTION:({FAVOURABLE:'favourable',UNFAVOURABLE:'unfavourable',MIXED:'mixed',NEUTRAL:'context'})[u.statement.valence],CONTESTED:'contested',UNRESOLVED:'unresolved',NOT_EVALUABLE:'unresolved',DOES_NOT_APPLY:'not_applicable',EXCLUDED:'not_applicable'})[u.applicability.result];
            assert.equal(member(bundle,d.palaceId,expected,id),true,id);
        }
    }
    assert.equal(bundle.interactions.length,25);assert.equal(Object.keys(bundle.formations).length,8);
});
test('literal Ref001 milestones retain conventions, contest, exclusions, compatible polarities and C001 differences',()=>{
    assert.equal(member(bundle,'menh','unfavourable','CSI-v1-thien_phu-menh-12'),true);
    assert.deepEqual(bundle.units['CSI-v1-thien_phu-menh-12'].applicability.conventions,['DSP-59']);
    assert.equal(member(bundle,'phu_the','contested','CSI-v1-tu_vi-phu_the-05'),true);assert.equal(member(bundle,'phu_the','contested','CSI-v1-tu_vi-phu_the-06'),true);
    assert.equal(member(bundle,'thien_di','unfavourable','P2:vu_khuc:thien_di:2'),true);assert.equal(member(bundle,'thien_di','favourable','P2:that_sat:thien_di:2'),true);
    assert.equal(member(bundle,'no_boc','favourable','CSI-v2-thien_dong-no_boc-04'),true);
    assert.equal(member(bundle,'phuc_duc','not_applicable','P2:liem_trinh:phuc_duc:2'),true);
    assert.equal(bundle.units['P2:thien_tuong:quan_loc:1a'].applicability.result,'EXCLUDED');
    assert.equal(bundle.formations['P3-F-PT-REGISTRY'].applicability.result,'UNRESOLVED');
    assert.equal(member(bundle,'tat_ach','unresolved','P2:thai_duong:tat_ach:3'),true,'actual guarded result overrides inherited research DOES_NOT_APPLY');
    assert.equal(bundle.units['CSI-v1-thien_phu-menh-16'].source.statementStatus,'SOURCE_CLAUSE_UNRESOLVED');
    assert.equal(bundle.units['CSI-v1-thien_phu-menh-16'].applicability.result,'NOT_EVALUABLE');
});
test('both VCD palaces have no borrowing; Huynh Đệ has no local unit or fabricated section; supporting evidence remains',()=>{
    for(const id of ['tai_bach','huynh_de']){const d=dossier(bundle,id);assert.equal(d.vcd.isVcd,true);assert.equal(d.vcd.borrowing,'UNRESOLVED_D5');assert.deepEqual(d.vcd.borrowedUnitIds,[]);assert.deepEqual(d.vcd.borrowedMainStarIds,[]);}
    const empty=dossier(bundle,'huynh_de');assert.deepEqual(empty.unitIds,[]);assert.deepEqual(empty.sections,[]);assert.ok(empty.gaps.some(g=>g.id?.startsWith('NO_LOCAL_P2_UNIT')));
    assert.equal(member(bundle,'tai_bach','favourable','P2S:thien_viet:tai_bach:1'),true);
});
test('both independently classified inherited P4 counterexamples execute through existing evaluator',()=>{
    const fixtures=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p4-ref001-palace-dossiers/counterexamples.authored.json',import.meta.url))).fixtures;
    for(const fixture of fixtures){const next=structuredClone(chart);
        for(const move of fixture.witness.mutation){const from=next.palaces.find(p=>p.stars.some(s=>s.starId===move.move));const [star]=from.stars.splice(from.stars.findIndex(s=>s.starId===move.move),1);const to=next.palaces.find(p=>p.functionId===move.to);to.stars.push({...star,palaceId:to.id});}
        const value=buildPalaceDossiers(runtime,prepare(next));assert.equal(value.units[fixture.sourceUnitId].applicability.result,fixture.witness.expected);
        assert.equal(member(value,fixture.palaceId,fixture.counterexampleSection,fixture.sourceUnitId),true);
    }
});
test('strict validator rejects cross-chart, altered citations/results, omitted or duplicated units, borrowing, formation activation and score/verdict',()=>{
    assert.equal(validatePalaceDossiers(bundle,runtime,prepare(chart)).valid,false,'even identical births have separate calculation contexts');
    const other=castLocalChart({day:1,month:1,year:1960,hour:14,gender:-1}).normalizedChart;
    assert.equal(validatePalaceDossiers(bundle,runtime,prepare(other)).valid,false);
    const first=Object.keys(bundle.units)[0];
    for(const mutate of [v=>{delete v.units[first];},v=>{v.units[first].source.evidence.lfSha256='0'.repeat(64);},v=>{v.units[first].condition={op:'invented'};},
        v=>{v.units[first].statement.gloss='fabricated';},v=>{v.units[first].status.editorialRelease='RELEASED';},v=>{v.units[first].applicability.result='APPLIES';},
        v=>{v.dossiers[0].unitIds.push(v.dossiers[0].unitIds[0]);},v=>{v.dossiers[0].sections.pop();},v=>{v.dossiers[0].crossRefs[0].nodes[0].path='$.bad';},
        v=>{v.dossiers[0].facts.branch.id=1;},v=>{v.dossiers[0].method='invented';},v=>{v.dossiers[8].vcd.borrowedUnitIds.push(first);},
        v=>{v.formations['P3-F-PT-REGISTRY'].applicability.result='APPLIES';},v=>{v.overallVerdict='favourable';},v=>{v.score=99;},v=>{v.units[first].statement.weight=1;}]){
        const changed=structuredClone(bundle);mutate(changed);assert.equal(validatePalaceDossiers(changed,runtime,handle).valid,false);
    }
    let calls=0;const proxy=new Proxy({}, {ownKeys(){calls++;throw Error();}});assert.equal(validatePalaceDossiers(proxy,runtime,handle).valid,false);assert.equal(calls,0);
});
test('all selected-palace DTOs are scoped, complete and inside existing256KiB budget; crossRefs only cite registered source nodes',()=>{
    for(const d of bundle.dossiers){const selection={kind:'palace',chartId:'v3-ref001',palaceId:d.palaceId},dto=selectPalaceDossier(bundle,selection);
        assert.deepEqual(Object.keys(dto.units),d.unitIds);assert.ok(Buffer.byteLength(JSON.stringify(dto))<256*1024);
        assert.equal(Object.keys(dto.formations).length,d.formationRefs.length);
        for(const cross of d.crossRefs){assert.ok(cross.citedUnits.every(id=>d.unitIds.includes(id)));assert.ok(cross.nodes.every(n=>['opposite','tam_hop','tam_phuong_tu_chinh'].includes(n.op)));assert.notEqual(cross.palaceId,d.palaceId);}
    }
});

test('D2-R01/R02 preserve independently inspected live counterfactual dependencies and complete scoped peer rulings',()=>{
    const actual=evaluateP3Runtime(loadP3Runtime(root,corpus),handle);
    const result=actual.p2Batch.results.find(r=>r.unitId==='P2:thai_duong:tat_ach:3');
    const projected=bundle.units[result.unitId];
    let found=0;
    for(const alternative of result.alternativeChecks){
        const copy=projected.applicability.alternatives.find(a=>a.convention===alternative.convention&&a.alternativeOrdinal===alternative.alternativeOrdinal);
        assert.equal(copy.dependencyTraces.length,(alternative.dependencyTraces??[]).length);
        for(let i=0;i<copy.dependencyTraces.length;i++){
            const trace=copy.dependencyTraces[i],original=alternative.dependencyTraces[i];
            assert.deepEqual(trace.dependency,original.dependency);assert.equal(trace.path,original.path);
            assert.deepEqual(trace.originalOperand,original.originalOperand);
            assert.deepEqual(trace.evidenceRefs.map(i=>projected.nodeEvidence[i]),original.evidence??[]);found++;
        }
    }
    assert.ok(found>0);
    const live=actual.p2Batch.results.find(r=>r.unitId==='CSI-v1-tu_vi-phu_the-05');
    for(const peer of live.peers)assert.deepEqual(bundle.relations[peer.relation.id],peer.relation);
    for(const mutate of [b=>{b.units[result.unitId].applicability.alternatives.find(a=>a.dependencyTraces.length).dependencyTraces[0].dependency='fabricated';},
        b=>{b.relations[live.peers[0].relation.id].scope='fabricated';}]){
        const bad=structuredClone(bundle);mutate(bad);assert.equal(validatePalaceDossiers(bad,runtime,handle).valid,false);
    }
});

test('D2-S02 transformed star placement facts remain school-specific independently of C001 interpretation guards',()=>{
    let count=0;
    for(const d of bundle.dossiers)for(const s of d.facts.stars){
        if(s.category==='tu_hoa'){assert.equal(s.placement.factStatus,'SCHOOL_SPECIFIC');count++;}
        else assert.equal(s.placement.factStatus,'CALCULATED');
    }
    assert.equal(count,4);
});
