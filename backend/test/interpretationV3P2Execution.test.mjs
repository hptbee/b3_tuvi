// Frozen research comparisons + synthetic guard experiments, not expert-verified golden charts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadP2ExecutionCorpus } from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import { buildP2ExecutionReport, prepareP2Chart } from '../src/knowledge/semantics/interpretationV3/p2Report.js';
import { evaluateV3Applicability, evaluateV3Batch, evaluateUnboundV3Condition } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castChart } from '../../docs/knowledge/research/v3-p2-ref001-star-specs/tools/verify-lib.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const corpus = loadP2ExecutionCorpus(root), chart = castChart(corpus.packet.chart.input);
const batch = evaluateV3Batch(corpus.entries.map(e => e.handle), prepareP2Chart(chart).handle);
const by = id => batch.results.find(r => r.unitId === id);
test('combined /2+/3 intrinsic and Rule E preserve independent literal Ref001 cases', () => {
    assert.equal(batch.valid, true); assert.equal(batch.results.length, 307);
    for (const [id, result, conventions] of [
        ['CSI-v1-thien_phu-menh-12','APPLIES_UNDER_CONVENTION',['DSP-59']],
        ['CSI-v2-thien_phu-menh-01','APPLIES_UNDER_CONVENTION',['DSP-59','DSP-64']],
        ['CSI-v1-tu_vi-phu_the-05','CONTESTED',[]], ['CSI-v1-tu_vi-phu_the-06','CONTESTED',[]],
        ['CSI-v2-thien_dong-no_boc-04','APPLIES',[]],
        ['P2:liem_trinh:phuc_duc:2','DOES_NOT_APPLY',['EX-1']],
        ['interp-quanshu-no-boc-thien-luong-host','APPLIES_UNDER_CONVENTION',['SCOPE-1']]
    ]) { assert.equal(by(id).result, result, id); assert.deepEqual(by(id).conventions, conventions, id); }
    assert.equal(by('CSI-v1-tu_vi-phu_the-05').peers.find(p => p.unitId === 'CSI-v1-tu_vi-phu_the-06').relationStatus, 'UNRESOLVED');
    assert.equal(by('CSI-v2-thien_dong-no_boc-04').result, 'APPLIES', 'no polarity-based invented contradiction');
    const joint = by('interp-quanshu-no-boc-thien-luong-host').alternativeChecks.filter(a => a.alternativeOrdinal !== null);
    assert.equal(joint.length, 1); assert.equal(joint[0].side, 'joint'); assert.equal(joint[0].decisive, true);
    assert.ok(batch.results.some(r => r.nonDecisiveConventions.length));
    assert.ok(batch.results.some(r => r.uncomputableAlternatives.length));
});
test('C001 all four original source paths are unresolved for both present and absent transformed identity; masked traces survive', () => {
    const paths = [ ['P2:thai_duong:tat_ach:3','condition','$.items[2].items[0]'],
        ['P2S:ta_phu:tai_bach:1','exclusion','$.items[0].items[6]'],
        ['P2S:ta_phu:tai_bach:3','exclusion','$.items[0].items[6]'],
        ['P2S:ta_phu:tai_bach:2','condition','$.items[1].items[0].items[6]'] ];
    const marker = chart.palaces.flatMap(p => p.stars).find(s => s.starId === 'hoa_ky');
    for (const [id, side, path] of paths) for (const present of [false,true]) {
        const entry = corpus.entries.find(e => e.id === id), altered = structuredClone(chart);
        for (const p of altered.palaces) p.stars = p.stars.filter(s => s.starId !== 'hoa_ky');
        const palace = altered.palaces.find(p => p.functionId === entry.raw.palace);
        if (present) palace.stars.push({...marker,palaceId:palace.id});
        const result = evaluateV3Applicability(entry.handle, prepareP2Chart(altered).handle);
        const leaf = [...result.unresolved,...result.maskedUnresolved].find(n => n.side === side && n.path === path);
        assert.ok(leaf, `${id}/${present}`); assert.equal(leaf.status, 'UNRESOLVED');
        assert.equal(leaf.reasonCode, 'TU_HOA_BINDING_UNRESOLVED'); assert.equal(leaf.dependency.carrier, null);
        assert.deepEqual(leaf.dependency.identities,['hoa_ky']); assert.equal(leaf.evidence[0].startLine, entry.raw.locator.line);
        assert.ok(result.alternativeChecks.flatMap(a => a.dependencyTraces ?? []).length, 'counterfactual guard retained');
    }
    assert.ok(by('P2S:ta_phu:tai_bach:1').maskedUnresolved.some(n => n.dependency));
    assert.equal(by('P2:liem_trinh:phuc_duc:2').unresolved.some(n => n.dependency?.identities.includes('hoa_tinh')), false);
});
test('all119 rows and78 declared witnesses have explicit dispositions; guarded differences and blocked attempts never count as successful execution', () => {
    const r = buildP2ExecutionReport(root);
    assert.equal(r.rows.length,119); assert.equal(r.witnesses.total,78);
    assert.deepEqual(r.witnesses.byKind,{SYNTHETIC_MUTATION:72,ENGINE_CAST:6});
    assert.equal(r.rows.filter(x => x.disposition === 'BLOCKED_MIGRATION').length,11);
    assert.equal(r.rows.filter(x => x.disposition === 'BLOCKED_SOURCE').length,2);
    assert.equal(r.rows.filter(x => x.disposition === 'BLOCKED_DOMAIN').length,13);
    assert.deepEqual(r.parity,{true:92,false:27});
    assert.deepEqual(r.witnesses.parity,{true:71,false:7});
    assert.equal(r.witnesses.rows.filter(w=> w.kind==='ENGINE_CAST' && w.parity).length,6);
    assert.equal(r.witnesses.rows.filter(w=> w.result==='NOT_EVALUABLE').length,6);
    assert.equal(r.witnesses.rows.filter(w=> w.difference==='C001_TRANSFORMED_OPERAND_GUARD').length,1);
    assert.ok(r.rows.every(x => x.difference!=='INVESTIGATE')); assert.ok(r.witnesses.rows.every(x=>x.difference!=='INVESTIGATE'));
    assert.ok(r.witnesses.rows.every(w=>!w.factProblems.length));
    const c001=r.rows.find(x=>x.unitId==='P2:thai_duong:tat_ach:3');
    assert.equal(c001.result,'UNRESOLVED'); assert.equal(c001.researchExpected.result,'DOES_NOT_APPLY');
});

test('C2-R02 nested list/NOT/exclusion C001 diagnostics preserve Kleene masking and ordinary Hỏa Tinh behavior', () => {
    const handle=prepareP2Chart(chart).handle;
    const leaf={op:'same_palace',target:'menh',starIds:['thien_phu','hoa_ky']};
    const yes={op:'star_present',target:'menh',starId:'thien_phu'}, no={op:'star_present',target:'menh',starId:'tu_vi'};
    for(const [tree,status] of [[{op:'not',item:leaf},'UNRESOLVED'],
        [{op:'and',items:[no,{op:'not',item:leaf}]},'NO_MATCH'],
        [{op:'or',items:[yes,{op:'not',item:leaf}]},'MATCH'],
        [{op:'and',items:[yes,{op:'not',item:leaf}]},'UNRESOLVED']]) {
        const result=evaluateUnboundV3Condition(tree,handle,'exclusion');assert.equal(result.status,status);
        const row=result.trace.find(r=>r.dependency);assert.equal(row.side,'exclusion');assert.ok(row.path.endsWith('.item'));
        assert.deepEqual(row.dependency.originalOperand.starIds,['thien_phu','hoa_ky']);
    }
    const fire=chart.palaces.find(p=>p.stars.some(s=>s.starId==='hoa_tinh'));
    const ordinary=evaluateUnboundV3Condition({op:'star_present',target:fire.functionId,starId:'hoa_tinh'},handle);
    assert.equal(ordinary.status,'MATCH');assert.ok(ordinary.trace.every(n=>!n.dependency));
    const alternatives=by('P2:thai_duong:tat_ach:3').alternativeChecks;
    const introduced=alternatives.flatMap(a=>(a.dependencyTraces??[]).filter(n=>n.op==='opposite').map(n=>({a,n})));
    assert.ok(introduced.length,'alternative introduces a guarded structural opposite operand');
    for(const {a,n} of introduced){assert.equal(n.dependency.alternativeOrdinal,a.alternativeOrdinal);assert.ok(Number.isInteger(a.alternativeOrdinal));assert.equal(n.reasonCode,'TU_HOA_BINDING_UNRESOLVED');}
});
