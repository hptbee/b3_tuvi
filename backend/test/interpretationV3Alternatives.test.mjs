// Synthetic structural counterfactuals and exact recorded AST regression; no new source rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { conventionAlternatives } from '../src/knowledge/semantics/interpretationV3/alternatives.js';
import { evaluateV3Condition } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { rawUnit, cast, chartContext } from './fixtures/v3Applicability.mjs';
const quorum = () => ({ op: 'or', items: [
    { op: 'tam_phuong_tu_chinh', target: 'menh', starIds: ['hoa_tinh', 'kinh_duong'] },
    { op: 'and', items: [{ op: 'tam_phuong_tu_chinh', target: 'menh', starIds: ['hoa_tinh'] }, { op: 'unresolved', operand: 'formation' }] },
] });
const change = (unit, side, path, rewrite) => conventionAlternatives(unit, side, path, { rewrite }, {});

test('literal side-aware NEUTRALIZE preserves parent identity and neutralizes NOT at the NOT node', () => {
    const star = { op: 'star_present', target: 'menh', starId: 'thien_phu' };
    for (const [side, op, expected] of [['condition', 'and', 'MATCH'], ['condition', 'or', 'NO_MATCH'], ['exclusion', 'and', 'NO_MATCH'], ['exclusion', 'or', 'NO_MATCH']]) {
        const unit = { condition: null, exclusion: null, [side]: { op, items: [star, star] } };
        const result = change(unit, side, '$.items[0]', 'NEUTRALIZE');
        assert.deepEqual(result.variants[0][side].items[0], { op: '__v3_constant', value: expected });
        assert.deepEqual(result.variants[0][side].items[1], star);
    }
    for (const [side, expected] of [['condition', 'MATCH'], ['exclusion', 'NO_MATCH']]) {
        const unit = { condition: null, exclusion: null, [side]: { op: 'and', items: [{ op: 'not', item: star }, star] } };
        const result = change(unit, side, '$.items[0].item', 'NEUTRALIZE');
        assert.deepEqual(result.variants[0][side].items[0], { op: '__v3_constant', value: expected });
        const root = change(unit, side, '$', 'NEUTRALIZE'); assert.deepEqual(root.variants[0][side], { op: '__v3_constant', value: expected });
    }
});
test('missing attachment paths, school alternatives and unknown rewrites remain explicitly uncomputable', () => {
    const unit = { unitId: 'SYN.unit', condition: { op: 'star_present', target: 'menh', starId: 'thien_phu' }, exclusion: null, anchors: { palace: { functionPalaceId: 'menh' } } };
    for (const rewrite of ['ATTACH_PAIR_LEVEL', 'SCHOOL_TABLE', 'UNCOARSEN', 'NOT_COMPUTABLE_YET', 'UNKNOWN']) assert.equal(change(unit, 'condition', '$', rewrite).status, 'UNCOMPUTABLE');
});

test('quorum rewrites preserve unrelated sex and branch guards rather than replacing a tagged wrapper (R002)', () => {
    const sex = { op: 'native_sex', sex: 'male' }, branch = { op: 'branch', target: 'menh', branchIds: [6] };
    const original = { condition: null, exclusion: { op: 'and', items: [sex, branch, quorum()] } };
    const before = structuredClone(original);
    for (const rewrite of ['QUORUM_ALL_MEMBERS', 'QUORUM_HOST_ANY']) {
        const result = change(original, 'exclusion', '$', rewrite);
        assert.equal(result.status, 'ADMISSIBLE'); assert.equal(result.variants.length, 1);
        const tree = result.variants[0].exclusion;
        assert.equal(tree.op, 'and'); assert.equal(tree.items.length, 3);
        assert.deepEqual(tree.items[0], sex); assert.deepEqual(tree.items[1], branch);
        assert.deepEqual(tree.items[2], rewrite === 'QUORUM_ALL_MEMBERS'
            ? { op: 'tam_phuong_tu_chinh', target: 'menh', starIds: ['hoa_tinh', 'kinh_duong'] }
            : { op: 'or', items: [{ op: 'star_present', target: 'menh', starId: 'hoa_tinh' }, { op: 'star_present', target: 'menh', starId: 'kinh_duong' }] });
        const female = cast(); female.input.gender = -1; female.amDuong = null;
        const context = chartContext(female); assert.equal(context.valid, true);
        assert.equal(evaluateV3Condition(tree, context.handle).status, 'NO_MATCH', 'female must not acquire the male-only exclusion');
    }
    assert.deepEqual(original, before);
});

test('actual CSI-v1-tu_vi-menh-01 male-header exclusion retains the reviewed header in both quorum alternatives', () => {
    const { unit } = rawUnit('CSI-v1-tu_vi-menh-01');
    const root = unit.exclusion.items[0]; assert.equal(root.op, 'and'); assert.equal(root.items[0].op, 'native_sex');
    for (const rewrite of ['QUORUM_ALL_MEMBERS', 'QUORUM_HOST_ANY']) {
        const result = change(unit, 'exclusion', '$.items[0]', rewrite); assert.equal(result.status, 'ADMISSIBLE');
        const exclusion = result.variants[0].exclusion;
        assert.equal(exclusion.items[0].op, 'and'); assert.deepEqual(exclusion.items[0].items[0], root.items[0]);
        assert.deepEqual(exclusion.items[1], unit.exclusion.items[1], 'unrelated exclusion fragment remains exact');
        assert.equal(exclusion.items[0].items[1].op, rewrite === 'QUORUM_ALL_MEMBERS' ? 'tam_phuong_tu_chinh' : 'or');
    }
});

test('quorum alternatives do not collapse unrelated guards, different zones or different function palaces', () => {
    for (const operands of [
        [{ op: 'tam_hop', target: 'menh', starIds: ['hoa_tinh'] }, { op: 'tam_phuong_tu_chinh', target: 'menh', starIds: ['kinh_duong'] }],
        [{ op: 'tam_hop', target: 'menh', starIds: ['hoa_tinh'] }, { op: 'tam_hop', target: 'quan_loc', starIds: ['kinh_duong'] }],
        [{ op: 'native_sex', sex: 'male' }, { op: 'tam_hop', target: 'menh', starIds: ['hoa_tinh'] }],
    ]) for (const rewrite of ['QUORUM_ALL_MEMBERS', 'QUORUM_HOST_ANY']) {
        const unit = { condition: { op: 'or', items: operands }, exclusion: null };
        const result = change(unit, 'condition', '$', rewrite);
        assert.equal(result.status, 'INADMISSIBLE'); assert.deepEqual(result.variants, []);
    }
});

test('host-plus-opposite extends a direct reviewed star_present node, preserving its exact tuple (R003)', () => {
    const { unit } = rawUnit('CSI-v1-tu_vi-menh-22');
    const leaf = unit.condition.items[2];
    assert.equal(leaf.op, 'star_present'); assert.equal(leaf.target, 'menh'); assert.equal(leaf.starId, 'hoa_tinh');
    assert.ok(leaf.conventions.includes('B3-ADJ-v1-016'));
    const result = change(unit, 'condition', '$.items[2]', 'HOST_PLUS_OPPOSITE_UNRESOLVED');
    assert.equal(result.status, 'ADMISSIBLE');
    assert.deepEqual(result.variants[0].condition.items[2], { op: 'or', items: [leaf, { op: 'and', items: [
        { op: 'opposite', target: 'menh', starIds: ['hoa_tinh'] }, { op: 'unresolved', operand: 'formation' },
    ] }] });
    assert.deepEqual(result.variants[0].condition.items[0], unit.condition.items[0]);
    assert.deepEqual(result.variants[0].exclusion, unit.exclusion);
});

test('direct-leaf host-plus-opposite keeps host MATCH, opposite unresolved and unrelated palace NO_MATCH', () => {
    const unit = { condition: { op: 'star_present', target: 'menh', starId: 'hoa_tinh' }, exclusion: null };
    const alternative = change(unit, 'condition', '$', 'HOST_PLUS_OPPOSITE_UNRESOLVED').variants[0].condition;
    assert.equal(evaluateV3Condition(alternative, chartContext().handle).status, 'MATCH');
    // Synthetic star moves test predicate behavior only, not reachable engine-chart witnesses.
    for (const [to, expected] of [['thien_di', 'UNRESOLVED'], ['quan_loc', 'NO_MATCH']]) {
        const chart = cast(), from = chart.palaces.find(p => p.stars.some(s => s.starId === 'hoa_tinh'));
        const [star] = from.stars.splice(from.stars.findIndex(s => s.starId === 'hoa_tinh'), 1);
        const target = chart.palaces.find(p => p.functionId === to); target.stars.push({ ...star, palaceId: target.id });
        const context = chartContext(chart); assert.equal(context.valid, true);
        assert.equal(evaluateV3Condition(alternative, context.handle).status, expected);
    }
    const list = { condition: { op: 'or', items: [unit.condition, { op: 'star_present', target: 'menh', starId: 'kinh_duong' }] }, exclusion: null };
    const oldList = change(list, 'condition', '$', 'HOST_PLUS_OPPOSITE_UNRESOLVED');
    assert.equal(oldList.status, 'ADMISSIBLE'); assert.deepEqual(oldList.variants[0].condition.items[0], list.condition);
});

test('host-plus-opposite leaves the actual reviewed Tử Vi co-host guard fixed while extending its malefic list (R005)', () => {
    const { unit } = rawUnit('CSI-v1-thien_phu-phu_the-02');
    const root = unit.exclusion.items[3];
    assert.equal(root.op, 'and'); assert.equal(root.items[0].op, 'star_present');
    assert.equal(root.items[0].target, 'phu_the'); assert.equal(root.items[0].starId, 'tu_vi');
    assert.equal(root.items[1].op, 'or');
    const result = change(unit, 'exclusion', '$.items[3]', 'HOST_PLUS_OPPOSITE_UNRESOLVED');
    assert.equal(result.status, 'ADMISSIBLE');
    const rewritten = result.variants[0].exclusion.items[3];
    assert.deepEqual(rewritten.items[0], root.items[0], 'a co-host in the opposite palace cannot substitute for co-host occupancy');
    assert.deepEqual(rewritten.items[1].items[0], root.items[1]);
    assert.equal(rewritten.items[1].items[1].op, 'and');
    assert.deepEqual(result.variants[0].exclusion.items[0], unit.exclusion.items[0]);
    // Synthetic counterexample: Tử Vi opposite Phu Thê, Hỏa Tinh in Phu Thê; not a reachable-chart claim.
    const chart = cast();
    for (const [id, palace] of [['tu_vi', 'quan_loc'], ['hoa_tinh', 'phu_the']]) {
        const from = chart.palaces.find(p => p.stars.some(s => s.starId === id));
        const [star] = from.stars.splice(from.stars.findIndex(s => s.starId === id), 1);
        const to = chart.palaces.find(p => p.functionId === palace); to.stars.push({ ...star, palaceId: to.id });
    }
    const context = chartContext(chart); assert.equal(context.valid, true);
    assert.equal(evaluateV3Condition(rewritten, context.handle).status, 'NO_MATCH');
});
