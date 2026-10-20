import assert from 'node:assert/strict';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { validateInternalCondition, LIMITS } from '../src/knowledge/conditional/contract.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { listCatalogStars, getStarById } from '../src/engine/starCatalog.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';

const input = syntheticChart(), before = JSON.stringify(input);
const facts = adaptChartFacts(input);
assert.equal(facts.ok, true);
assert.equal(JSON.stringify(input), before);
assert.ok(!JSON.stringify(facts).includes('PRIVATE-INPUT'));
const run = (expression, f = facts, options = { profile }) => evaluateInternalCondition(condition(expression), f, options);
const positive = { op: 'star_present', target: 'menh', starId: 'tu_vi' };
const negative = { op: 'star_present', target: 'phu_mau', starId: 'tu_vi' };
const cases = [
    [positive, 'MATCH'], [negative, 'NO_MATCH'],
    [{ op: 'star_absent', target: 'phu_mau', starId: 'tu_vi' }, 'MATCH'],
    [{ op: 'same_palace', target: 'menh', starIds: ['tu_vi', 'thien_khong'] }, 'MATCH'],
    [{ op: 'opposite', target: 'menh', starIds: ['dia_khong'] }, 'MATCH'],
    [{ op: 'opposite', target: 'menh', starIds: ['thien_khong'] }, 'NO_MATCH'],
    [{ op: 'star_present', target: 'menh', starId: 'dia_khong' }, 'NO_MATCH'],
    [{ op: 'branch', target: 'menh', branchIds: [1] }, 'MATCH'],
    [{ op: 'branch', target: 'menh', branchIds: [12] }, 'NO_MATCH'],
    [{ op: 'and', items: [positive, { op: 'not', item: negative }] }, 'MATCH'],
    [{ op: 'and', items: [positive, negative] }, 'NO_MATCH'],
    [{ op: 'and', items: [positive, { op: 'not', item: positive }] }, 'NO_MATCH'],
    [{ op: 'or', items: [negative, positive] }, 'MATCH'],
    [{ op: 'not', item: positive }, 'NO_MATCH']
];
for (const [expr, expected] of cases) {
    const result = run(expr); assert.equal(result.evaluation, expected);
    assert.equal(result.release.allowed, false);
    assert.deepEqual(result, JSON.parse(JSON.stringify(result)));
    assert.equal(JSON.stringify(result), JSON.stringify(run(expr)));
}
for (const operand of ['brightness', 'tu_hoa', 'formation', 'r10', 'xian_gong']) {
    const result = run({ op: 'unresolved', operand });
    assert.equal(result.evaluation, 'UNSUPPORTED'); assert.ok(result.reasonCodes.includes('UNSUPPORTED_OPERAND'));
}
assert.equal(run({ op: 'unknown_op' }).evaluation, 'UNSUPPORTED');
for (const expr of [
    { ...positive, starId: 'unknown' }, { ...positive, target: '1' }, { ...positive, target: 'than' },
    { ...positive, target: '__proto__' }, { ...positive, sourceReview: 'approved' }, { op: 'not' },
    { op: 'and', items: [] }, { op: 'or', items: Array(9).fill(positive) },
    { op: 'branch', target: 'menh', branchIds: ['1'] }, { op: 'branch', target: 'menh', branchIds: [0] },
    { op: 'branch', target: 'menh', branchIds: [1, 1] }
]) assert.ok(run(expr).reasonCodes.includes('INVALID_CONDITION'));
let deep = positive;
for (let i = 0; i < LIMITS.depth; i++) deep = { op: 'not', item: deep };
assert.equal(validateInternalCondition(condition(deep)).ok, false);
let boundary = positive;
for (let i = 1; i < LIMITS.depth; i++) boundary = { op: 'not', item: boundary };
assert.equal(validateInternalCondition(condition(boundary)).ok, true);
assert.equal(validateInternalCondition({ ...condition(), schemaVersion: 'b3.internal-condition/2' }).ok, false);
assert.equal(validateInternalCondition({ ...condition(), evidenceRefs: ['R-1', 'R-1'] }).ok, false);
const wide = { op: 'and', items: Array.from({ length: 8 }, () => ({ op: 'or', items: Array.from({ length: 8 }, () => ({ ...positive })) })) };
assert.equal(validateInternalCondition(condition(wide)).ok, false);
const cyclic = { op: 'not' }; cyclic.item = cyclic;
assert.equal(validateInternalCondition(condition(cyclic)).ok, false);
let invoked = false;
const getter = { get op() { invoked = true; return 'not'; } };
assert.equal(validateInternalCondition(condition(getter)).ok, false); assert.equal(invoked, false);
const forged = { ...condition(), approvedForInterpretation: true };
assert.ok(evaluateInternalCondition(forged, facts, { profile }).reasonCodes.includes('INVALID_CONDITION'));
assert.equal(validateInternalCondition(JSON.parse('{"__proto__":{"approved":true}}')).ok, false);
assert.equal(validateInternalCondition(condition(Object.assign(Object.create({ op: 'star_present' }), positive))).ok, false);

for (const mutate of [
    s => { delete s.tuviInfo.boxes[1].majorStars; }, s => { delete s.tuviInfo.boxes[3]; },
    s => { s.tuviInfo.boxes[1].chiName = 'Hợi'; }, s => { s.tuviInfo.boxes[2].cungName = 'MỆNH'; },
    s => { s.tuviInfo.boxes[2].majorStars.push('Tử Vi'); }, s => { s.tuviInfo.boxes[1].badStars.push('Unknown Star'); },
    s => { s.tuviInfo.boxes[1].goodStars = 'not-a-list'; }, s => { s.tuviInfo.menh = 2; },
    s => { s.tuviInfo.boxes[2].cungName += ' / THÂN'; }
]) {
    const source = syntheticChart(); mutate(source);
    const result = run({ op: 'not', item: positive }, adaptChartFacts(source));
    assert.equal(result.evaluation, 'INDETERMINATE'); assert.equal(result.release.allowed, false);
}
assert.equal(run(positive, structuredClone(facts)).evaluation, 'INDETERMINATE');
assert.equal(run(positive, adaptChartFacts({})).evaluation, 'INDETERMINATE');
assert.throws(() => facts.palaces[0].starIds.push('dia_khong'));
assert.ok(run(positive, facts, {}).reasonCodes.includes('PROFILE_AMBIGUOUS'));
assert.ok(run(positive, facts, { profile: [profile, profile] }).reasonCodes.includes('PROFILE_AMBIGUOUS'));
assert.ok(run(positive, facts, { profile: { ...profile, editionId: 'other' } }).reasonCodes.includes('PROFILE_MISMATCH'));
assert.equal(run(positive, facts, null).release.allowed, false);
assert.equal(run(positive, facts, { profile, intendedUse: 'PRIVATE-TEXT' }).intendedUse, 'unknown');
const getterOptions = { profile, get evidence() { invoked = true; throw new Error('must not execute'); } };
assert.equal(run(positive, facts, getterOptions).release.allowed, false); assert.equal(invoked, false);
console.log('conditional foundation: bounded grammar, canonical facts, distinct stars/branches, deterministic logic and fail-closed profiles');

// Markers are canonical identities, but have no ordinary-star predicate semantics.
// Validate the whole tree even when an ordinary sibling would short-circuit evaluation.
let markerRejections = 0;
for (const starId of ['tuan', 'triet']) {
    assert.equal(getStarById(starId).category, 'marker');
    const leaves = [
        { op: 'star_present', target: 'menh', starId },
        { op: 'star_absent', target: 'menh', starId },
        ...['same_palace', 'opposite'].flatMap(op => [
            { op, target: 'menh', starIds: [starId] },
            { op, target: 'menh', starIds: ['tu_vi', starId] },
            { op, target: 'menh', starIds: [starId, 'tu_vi'] }
        ])
    ];
    for (const leaf of leaves) {
        for (const expression of [
            leaf,
            { op: 'and', items: [negative, leaf] },
            { op: 'or', items: [positive, leaf] },
            { op: 'not', item: leaf },
            { op: 'and', items: [positive, { op: 'or', items: [negative, { op: 'not', item: leaf }] }] }
        ]) {
            assert.deepEqual(validateInternalCondition(condition(expression)), { ok: false, reasons: ['INVALID_CONDITION'] });
            const result = run(expression);
            assert.equal(result.evaluation, 'UNSUPPORTED');
            assert.ok(result.reasonCodes.includes('INVALID_CONDITION'));
            assert.equal(result.release.allowed, false);
            assert.equal(result.evidence.publicRelease, 'withheld');
            markerRejections++;
        }
    }
}
const ordinaryStars = listCatalogStars().filter(star => star.category !== 'marker');
for (const { starId } of ordinaryStars) {
    assert.equal(validateInternalCondition(condition({ op: 'star_present', target: 'menh', starId })).ok, true, starId);
}
assert.equal(markerRejections, 80);
console.log(`marker contract: ${markerRejections} direct/nested rejections; ${ordinaryStars.length} ordinary canonical identities remain accepted`);
