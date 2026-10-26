import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { loadP2EncodingInputs, compileP2Placement } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { prepareV3P2Unit, preparedP2Data } from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import { transformedDependency } from '../src/knowledge/semantics/interpretationV3/p2ExecutionPlan.js';
const root = fileURLToPath(new URL('../../', import.meta.url));
const { packet, ...base } = loadP2EncodingInputs(root);
const relations = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-domain-rulings-p1/relations.json', import.meta.url)));
const prepare = raw => { const c = { ...base, raw }; const compiled = compileP2Placement(c); return { compiled, result: prepareV3P2Unit(compiled.unit, c, relations) }; };
test('private /3 preparation accepts exactly65 pinned placements; retains15 archives and rejects fabricated handles', () => {
    let accepted = 0;
    for (const raw of packet.units.filter(r => r.source !== 'SPECS')) {
        const { compiled, result } = prepare(raw);
        assert.equal(result.valid, compiled.valid, raw.unitId);
        if (!result.valid) { assert.equal(result.handle, null); continue; }
        accepted++;
        const data = preparedP2Data(result.handle);
        assert.deepEqual(data.sourceArchive, raw); assert.deepEqual(data.unit, compiled.unit);
        assert.deepEqual(data.dependencies, compiled.dependencies);
        assert.equal(data.schoolGuard, true); assert.equal(Object.isFrozen(data.plan), true);
        assert.equal(preparedP2Data({ ...result.handle }), undefined);
    }
    assert.equal(accepted, 65);
});
test('tampered school, dependency digest, original AST, host, publication or relations never grant execution', () => {
    const raw = packet.units.find(u => u.unitId === 'P2:thai_duong:tat_ach:3'), context = { ...base, raw };
    const compiled = compileP2Placement(context);
    for (const mutate of [u => {u.binding.school = {};}, u => {u.provenance.dependencyDigest = '0'.repeat(64);},
        u => {u.condition.items.pop();}, u => {u.anchors.stars[0].starId = 'tu_vi';}, u => {u.status.editorialRelease.state = 'RELEASED';}]) {
        const u = structuredClone(compiled.unit); mutate(u); assert.equal(prepareV3P2Unit(u, context, relations).valid, false);
    }
    const changed = structuredClone(relations); changed.relations.pop();
    assert.equal(prepareV3P2Unit(compiled.unit, context, changed).valid, false);
    let calls = 0; const hostile = new Proxy({}, { ownKeys() { calls++; throw Error(); } });
    assert.equal(prepareV3P2Unit(compiled.unit, context, hostile).valid, false); assert.equal(calls, 0);
});
test('literal C001 catalog identity tuple: all identity fields guarded; Hỏa Tinh is ordinary; hoa selector alone is not structural', () => {
    for (const node of [{op:'star_present',starId:'hoa_ky'}, {op:'same_palace',starIds:['hoa_loc','hoa_tinh']},
        {op:'host_stars',stars:['hoa_quyen']}, {op:'brightness',star:'hoa_khoa'}]) {
        const dependency = transformedDependency(node, { unitId: 'synthetic', side: 'exclusion', path: '$.item', alternativeOrdinal: 2 });
        assert.equal(dependency.blocker, 'TU_HOA_BINDING_UNRESOLVED'); assert.equal(dependency.carrier, null);
        assert.equal(dependency.path, '$.item'); assert.equal(dependency.alternativeOrdinal, 2);
        assert.equal(dependency.identities.includes('hoa_tinh'), false);
    }
    assert.equal(transformedDependency({op:'star_present',starId:'hoa_tinh'}, {}), null);
    assert.equal(transformedDependency({op:'tu_hoa',hoa:'hoa_ky',starId:'van_xuong'}, {}), null);
});
test('whole-tree alternatives preserve exact independent paths, ordinals, joint scope and J2:797 successor bindings', () => {
    const data = id => preparedP2Data(prepare(packet.units.find(u => u.unitId === id)).result.handle);
    const ta = data('P2S:ta_phu:tai_bach:2').plan.filter(p => p.id === 'DSP-12');
    assert.deepEqual(ta.map(p => p.path), ['$.items[0]', '$.items[1].items[0]']);
    assert.deepEqual(ta.map(p => p.alternativeOrdinal), [0,1]);
    const joint = data('interp-quanshu-no-boc-thien-luong-host').plan.filter(p => !p.alternativeMissing);
    assert.equal(joint.length, 1); assert.equal(joint[0].side, 'joint'); assert.equal(joint[0].scopes.length, 2);
    assert.equal(joint[0].generated.variants[0].exclusion, null);
    for (const n of [1,3,4]) {
        const ex = data(`P2:liem_trinh:phuc_duc:${n}`).plan.find(p => p.id === 'EX-1');
        assert.equal(ex.generated.status, 'ADMISSIBLE'); assert.equal(ex.scopes[0].binding, 'J2_797_SUCCESSOR_PAIR_LEVEL');
    }
});

test('C2-R01 aggregate relations text/key budgets precede canonical digest serialization', () => {
    const raw = packet.units.find(u => u.unitId === 'P2:thai_duong:tat_ach:3'), context = { ...base, raw };
    const unit = compileP2Placement(context).unit, shared = 'x'.repeat(24000);
    for (const hostile of [{ repeated: Array(200).fill(shared) }, { repeated: Array(200).fill({ [shared]: null }) }]) {
        const result = prepareV3P2Unit(unit, context, hostile);
        assert.equal(result.valid, false); assert.equal(result.errors[0].code, 'AGGREGATE_TEXT_LIMIT');
    }
});
