import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyApplicability, evaluateV3Condition, evaluateV3Applicability, prepareV3Chart, prepareV3Unit } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { cast, refFor, chartContext, prepared, rawUnit } from './fixtures/v3Applicability.mjs';
const context = chartContext(); assert.equal(context.valid, true);
const present = () => ({ op: 'star_present', target: 'menh', starId: 'thien_phu' });
const absent = () => ({ op: 'star_present', target: 'menh', starId: 'tu_vi' });
const unknown = () => ({ op: 'unresolved', operand: 'formation' });

test('literal contract7.1 decision table, including exclusion dominance and missing required input', () => {
    for (const [c, x, expected] of [['NO_MATCH', 'MATCH', 'DOES_NOT_APPLY'], ['UNRESOLVED', 'MATCH', 'EXCLUDED'], ['MATCH', 'UNRESOLVED', 'UNRESOLVED'],
        ['UNRESOLVED', 'NO_MATCH', 'UNRESOLVED'], ['MATCH', 'NO_MATCH', 'APPLIES'], ['MATCH', null, 'APPLIES']]) assert.equal(classifyApplicability(c, x), expected);
    assert.equal(classifyApplicability('NO_MATCH', 'MATCH', true), 'NOT_EVALUABLE');
    assert.equal(classifyApplicability('invented', 'MATCH'), 'NOT_EVALUABLE');
});
test('V3 logical walker preserves full Kleene semantics and rejects invalid masked operands', () => {
    for (const [tree, status] of [[{ op: 'and', items: [absent(), unknown()] }, 'NO_MATCH'], [{ op: 'or', items: [present(), unknown()] }, 'MATCH'],
        [{ op: 'not', item: unknown() }, 'UNRESOLVED'], [{ op: 'not', item: absent() }, 'MATCH']]) assert.equal(evaluateV3Condition(tree, context.handle).status, status);
    const invalid = evaluateV3Condition({ op: 'or', items: [present(), { op: 'invented' }] }, context.handle);
    assert.equal(invalid.status, 'UNRESOLVED'); assert.equal(invalid.invalid, true);
    assert.equal(evaluateV3Condition({ op: '__v3_constant', value: 'MATCH' }, context.handle).invalid, true);
});
test('V3 accepts a 255-node source-shaped tree while rejecting 257 nodes, excessive depth and fanout', () => {
    const binary = n => n ? { op: 'and', items: [binary(n - 1), binary(n - 1)] } : present();
    const tree = binary(7), r = evaluateV3Condition(tree, context.handle);
    assert.equal(r.status, 'MATCH'); assert.equal(r.trace.length, 255); assert.equal(r.invalid, false);
    assert.equal(evaluateV3Condition({ op: 'and', items: [tree, present()] }, context.handle).invalid, true);
    let deep = present(); for (let i = 0; i < 16; i++) deep = { op: 'not', item: deep };
    assert.equal(evaluateV3Condition(deep, context.handle).invalid, true);
    assert.equal(evaluateV3Condition({ op: 'and', items: Array.from({ length: 17 }, present) }, context.handle).invalid, true);
});
test('real P1 decisive conventions are recomputed, including exact DSP-12 inadmissibility', () => {
    const first = evaluateV3Applicability(prepared('CSI-v1-thien_phu-menh-12').handle, context.handle);
    assert.equal(first.result, 'APPLIES_UNDER_CONVENTION'); assert.deepEqual(first.conventions, ['DSP-59']);
    assert.ok(first.alternativeChecks.filter(c => c.convention === 'DSP-12').every(c => c.status === 'INADMISSIBLE'));
    const second = evaluateV3Applicability(prepared('CSI-v2-thien_phu-menh-01').handle, context.handle);
    assert.deepEqual(second.conventions, ['DSP-59', 'DSP-64']);
    assert.ok(first.determiningNodes.every(n => n.side && n.path && n.evidence.length));
});
test('nonapplicable units retain decisive conventions and masked unresolved school operands stay disclosed', () => {
    const nonmatch = evaluateV3Applicability(prepared('CSI-v1-tu_vi-phu_the-01').handle, context.handle);
    assert.equal(nonmatch.result, 'DOES_NOT_APPLY'); assert.ok(nonmatch.conventions.includes('SCOPE-1'));
    const match = evaluateV3Applicability(prepared('CSI-v1-tu_vi-phu_the-05').handle, context.handle);
    assert.equal(match.result, 'APPLIES'); assert.ok(match.maskedUnresolved.some(n => n.reasonCode === 'BRIGHTNESS_UNAPPROVED'));
    assert.ok(match.uncomputableAlternatives.some(a => a.convention === 'SCH.BRIGHTNESS'));
    assert.ok(!match.nonDecisiveConventions.includes('SCH.BRIGHTNESS'));
    assert.ok(Object.isFrozen(match)); assert.ok(Object.isFrozen(match.maskedUnresolved));
    assert.ok(!JSON.stringify(match).includes('1993')); assert.ok(!JSON.stringify(match).includes('gender'));
});

test('one convention on separate reviewed subtree roots produces separate counterfactual experiments', () => {
    const result = evaluateV3Applicability(prepared('CSI-v1-tu_vi-phu_the-05').handle, context.handle);
    const checks = result.alternativeChecks.filter(c => c.convention === 'B3-ADJ-v1-016');
    assert.deepEqual([...new Set(checks.map(c => `${c.side}:${c.path}`))].sort(), [
        'exclusion:$.items[0].items[1].item', 'exclusion:$.items[2]',
    ]);
});
test('migration blockers and actual star/palace anchors override structural validity', () => {
    for (const id of ['CSI-v1-thien_phu-thien_di-03', 'CSI-v1-tu_vi-phu_the-09']) {
        const p = prepared(id); assert.equal(p.valid, true);
        const result = evaluateV3Applicability(p.handle, context.handle); assert.equal(result.result, 'NOT_EVALUABLE'); assert.ok(result.errors.length);
    }
    const moved = cast({ name: '', day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
    const c = chartContext(moved); assert.equal(c.valid, true);
    assert.equal(evaluateV3Applicability(prepared('CSI-v1-thien_phu-menh-12').handle, c.handle).result, 'DOES_NOT_APPLY');
});

test('pinned migration blockers cannot be removed or downgraded through mutable provenance (R001)', () => {
    for (const [id, required] of [['CSI-v1-tu_vi-phu_the-09', 'SPEC_ONLY_NOT_EVALUABLE'], ['CSI-v1-thien_phu-thien_di-03', 'ORIGINAL_FULL_TREE_UNAVAILABLE']]) {
        for (const change of [
            migration => { migration.blockers = []; migration.disposition = 'MIGRATED_UNRESOLVED'; },
            migration => { migration.blockers = ['invented_replacement']; },
            migration => { migration.disposition = 'MIGRATED_UNRESOLVED'; },
        ]) {
            const { unit, registry } = rawUnit(id);
            assert.ok(unit.provenance.migration.blockers.includes(required));
            change(unit.provenance.migration);
            const prepared = prepareV3Unit(unit, registry);
            assert.equal(prepared.valid, false, id);
            assert.equal(prepared.handle, null);
            assert.ok(prepared.errors.some(error => error.code === 'MISSING_REQUIRED_MIGRATION_BLOCKER'));
            assert.equal(evaluateV3Applicability(prepared.handle, context.handle).result, 'NOT_EVALUABLE');
        }
    }
});
test('absent birth hour is global NOT_EVALUABLE; unknown sex stays a leaf-level unresolved operand', () => {
    const chart = cast(); chart.input.hour = null;
    const c = chartContext(chart); assert.equal(c.valid, true);
    assert.equal(evaluateV3Applicability(prepared('CSI-v1-thien_phu-menh-12').handle, c.handle).result, 'NOT_EVALUABLE');
    const sexUnknown = cast(); sexUnknown.input.gender = null; sexUnknown.amDuong = null;
    const sx = chartContext(sexUnknown); assert.equal(sx.valid, true);
    assert.equal(evaluateV3Condition({ op: 'native_sex', sex: 'male' }, sx.handle).status, 'UNRESOLVED');
});

test('unresolved and masked traces retain complete reviewed operands and derived blockers (R004)', () => {
    const { unit } = rawUnit('CSI-v1-tu_vi-phu_the-01');
    const source = unit.exclusion.items[4].items[1].items[2];
    assert.deepEqual(source.operand.additionalReasons, ['PREDICATE_UNSUPPORTED']);
    const result = evaluateV3Applicability(prepared(unit.unitId).handle, context.handle);
    const marker = result.maskedUnresolved.find(node => node.side === 'exclusion' && node.path === '$.items[4].items[1].items[2]');
    assert.ok(marker); assert.deepEqual(marker.unresolvedOperand, source.operand);
    assert.equal(marker.operand, source.operand.operand); assert.equal(marker.blocker, source.operand.blocker);
    assert.equal(marker.reasonCode, 'READING_OPEN'); assert.deepEqual(marker.additionalReasons, ['PREDICATE_UNSUPPORTED']);
    assert.ok(Object.isFrozen(marker.unresolvedOperand)); assert.ok(Object.isFrozen(marker.additionalReasons));
    const explicit = evaluateV3Condition(source, context.handle).trace[0];
    assert.deepEqual(explicit.unresolvedOperand, source.operand, 'the active unresolved form preserves the same complete payload');
    const sexUnknown = cast(); sexUnknown.input.gender = null; sexUnknown.amDuong = null;
    const missingStem = cast(); missingStem.lunar.canIndex = null;
    for (const [leaf, chart, reason] of [
        [{ op: 'brightness', target: 'menh', star: 'thien_phu', grades: ['M'] }, cast(), 'BRIGHTNESS_UNAPPROVED'],
        [{ op: 'native_sex', sex: 'male' }, sexUnknown, 'NATIVE_SEX_MISSING'],
        [{ op: 'birth_stem', stems: ['Giáp'] }, missingStem, 'BIRTH_STEM_MISSING'],
    ]) {
        const chartResult = chartContext(chart); assert.equal(chartResult.valid, true);
        const row = evaluateV3Condition(leaf, chartResult.handle).trace[0];
        assert.equal(row.status, 'UNRESOLVED'); assert.equal(row.operand, leaf.op); assert.deepEqual(row.operandIdentity, leaf);
        assert.equal(row.reasonCode, reason); assert.equal(row.blocker, reason); assert.deepEqual(row.additionalReasons, []);
    }
    const school = evaluateV3Applicability(prepared('CSI-v1-tu_vi-phu_the-05').handle, context.handle).maskedUnresolved.find(node => node.op === 'brightness');
    assert.ok(school); assert.equal(school.blocker, 'SCH.BRIGHTNESS'); assert.equal(school.operandIdentity.op, 'brightness');
});
test('hostile inputs, forged handles, edited source registries and profile mismatch fail closed', () => {
    let calls = 0; const proxy = new Proxy({}, { get() { calls++; throw Error(); }, ownKeys() { calls++; throw Error(); } });
    assert.equal(prepareV3Chart(proxy, {}).valid, false); assert.equal(prepareV3Unit(proxy, {}).valid, false);
    assert.equal(evaluateV3Condition(proxy, context.handle).invalid, true);
    assert.equal(evaluateV3Applicability(proxy, context.handle).result, 'NOT_EVALUABLE'); assert.equal(calls, 0);
    const original = rawUnit('CSI-v1-thien_phu-menh-12'); original.unit.condition.origin = 'PROJECT_CONVENTION';
    assert.equal(prepareV3Unit(original.unit, original.registry).valid, false);
    const chart = cast(); assert.equal(prepareV3Chart(chart, { ...refFor(chart), brightnessProfile: 'unapproved' }).valid, false);
    assert.equal(prepareV3Chart(chart, { ...refFor(chart), hourBranch: 1 }).valid, false);
    const handle = prepared('CSI-v1-thien_phu-menh-12').handle;
    assert.equal(evaluateV3Applicability(structuredClone(handle), context.handle).result, 'NOT_EVALUABLE');
});
