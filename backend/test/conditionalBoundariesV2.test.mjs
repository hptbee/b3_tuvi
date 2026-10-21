import assert from 'node:assert/strict';
import { evaluateCondition } from '../src/engine/conditionEval.js';
import { evaluateRule } from '../src/engine/ruleEngine.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';

// RULE_DERIVED_ORACLE Boolean truth tables on synthetic, explicitly placed stars.
const chart = normalizeChart(syntheticChart());
const truth = { op: 'star_present', target: 'menh', star: 'Tử Vi' };
const falsity = { op: 'star_present', target: 'menh', star: 'Thiên Cơ' };
const unknown = { op: 'star_present', target: 'not-a-palace', star: 'Tử Vi' };
const unsupported = { op: 'not-implemented' };
const leaves = [truth, falsity, unknown, unsupported];
const and = [
    ['satisfied', 'not_satisfied', 'unknown', 'not_implemented'],
    ['not_satisfied', 'not_satisfied', 'not_satisfied', 'not_satisfied'],
    ['unknown', 'not_satisfied', 'unknown', 'not_implemented'],
    ['not_implemented', 'not_satisfied', 'not_implemented', 'not_implemented']
];
const or = [
    ['satisfied', 'satisfied', 'satisfied', 'satisfied'],
    ['satisfied', 'not_satisfied', 'unknown', 'not_implemented'],
    ['satisfied', 'unknown', 'unknown', 'unknown'],
    ['satisfied', 'not_implemented', 'unknown', 'not_implemented']
];
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    assert.equal(evaluateCondition({ op: 'and', items: [leaves[i], leaves[j]] }, chart).status, and[i][j]);
    assert.equal(evaluateCondition({ op: 'or', items: [leaves[i], leaves[j]] }, chart).status, or[i][j]);
}
for (let i = 0; i < 4; i++) assert.equal(evaluateCondition({ op: 'not', item: leaves[i] }, chart).status,
    ['not_satisfied', 'satisfied', 'unknown', 'not_implemented'][i]);
for (const [star, expected] of [['Tử Vi', 'not_satisfied'], ['Thiên Cơ', 'satisfied']]) {
    assert.equal(evaluateCondition({ op: 'star_absent', target: 'menh', star }, chart).status, expected);
}
// Nested multi-star host AND (any supporting star) AND explicit exclusion.
for (const addCo of [false, true]) for (const addKhuc of [false, true]) for (const addTa of [false, true]) {
    const raw = syntheticChart();
    raw.tuviInfo.boxes[1].goodStars = addTa ? ['Tả Phù'] : [];
    if (addCo) raw.tuviInfo.boxes[1].majorStars.push('Thiên Cơ');
    if (addKhuc) raw.tuviInfo.boxes[1].goodStars.push('Văn Khúc');
    const c = normalizeChart(raw);
    const expression = { op: 'and', items: [
        { op: 'same_palace', target: 'menh', stars: ['Tử Vi', 'Thiên Cơ'] },
        { op: 'or', items: [{ op: 'star_present', target: 'menh', star: 'Tả Phù' }, { op: 'star_present', target: 'menh', star: 'Hữu Bật' }] },
        { op: 'star_absent', target: 'menh', star: 'Văn Khúc' }
    ] };
    assert.equal(evaluateCondition(expression, c).status, addCo && addTa && !addKhuc ? 'satisfied' : 'not_satisfied');
    const rule = { id: 'v2-complex-host', target: 'menh', samePalace: ['Tử Vi', 'Thiên Cơ'], clauses: [{ stars: ['Tả Phù', 'Hữu Bật'], any: true, at: 'target' }] };
    assert.equal(Boolean(evaluateRule(c, rule)), addCo && addTa);
}
// Profile selection is release evidence, not a reason to rewrite chart truth.
const facts = adaptChartFacts(syntheticChart());
const candidate = condition({ op: 'star_present', target: 'menh', starId: 'tu_vi' });
for (const key of ['sourceId', 'editionId', 'schoolId']) {
    const result = evaluateInternalCondition(candidate, facts, { profile: { ...profile, [key]: 'v2-other' } });
    assert.equal(result.evaluation, 'MATCH');
    assert.ok(result.reasonCodes.includes('PROFILE_MISMATCH'));
    assert.equal(result.release.allowed, false);
}
const unresolved = condition({ op: 'or', items: [{ op: 'star_present', target: 'menh', starId: 'tu_vi' }, { op: 'unresolved', operand: 'brightness' }] });
assert.equal(evaluateInternalCondition(unresolved, facts, { profile }).evaluation, 'UNSUPPORTED');
console.log('V2 conditional boundaries: 32 four-state combinations, NOT/exclusion, nested host predicates, three profile axes');
