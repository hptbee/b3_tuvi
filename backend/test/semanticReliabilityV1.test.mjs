import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { validateInternalCondition } from '../src/knowledge/conditional/contract.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';

// Synthetic structural logic only: RULE_DERIVED_ORACLE for Boolean algebra and
// documented size/capability contracts. No astronomical/source interpretation.
const leaf = id => ({ op: 'star_present', target: 'menh', starId: id });
const truth = leaf('tu_vi');
const run = (expression, facts, options = { profile }) => evaluateInternalCondition(condition(expression), facts, options);
const facts = adaptChartFacts(syntheticChart());
assert.equal(facts.ok, true);
const started = performance.now();

// Ambiguity is a whole-tree barrier, even in a branch that Boolean short circuit
// would otherwise discard. Check each current blocked family and an unknown op.
const blocked = ['brightness', 'tu_hoa', 'formation', 'r10', 'xian_gong'].map(operand => ({ op: 'unresolved', operand }));
blocked.push({ op: 'source_scope_unresolved' });
for (const ambiguous of blocked) for (const op of ['and', 'or']) for (const reverse of [false, true]) {
    const items = reverse ? [ambiguous, truth] : [truth, ambiguous];
    const result = run({ op, items }, facts);
    assert.equal(result.evaluation, 'UNSUPPORTED');
    assert.equal(result.release.allowed, false);
    assert.ok(result.reasonCodes.includes('UNSUPPORTED_OPERAND'));
}

// Reserved design metadata has no execution grammar and cannot become a true
// predicate by injection; no optional/mandatory semantics is silently activated.
for (const key of ['semanticQualifiers', 'ambiguityMarkers', 'wordingPerspective', 'semanticsContractVersion']) {
    const candidate = { ...condition(truth), [key]: [] };
    assert.equal(validateInternalCondition(candidate).ok, false, key);
    const result = evaluateInternalCondition(candidate, facts, { profile });
    assert.equal(result.evaluation, 'UNSUPPORTED', key);
    assert.equal(result.release.allowed, false, key);
}

// Exact bounded-work contracts (no wall-clock pass threshold).
const nestedNot = n => { let expression = truth; for (let i = 0; i < n; i++) expression = { op: 'not', item: expression }; return expression; };
assert.equal(validateInternalCondition(condition(nestedNot(7))).ok, true, 'depth 8');
assert.equal(validateInternalCondition(condition(nestedNot(8))).ok, false, 'depth 9');
const nodeTree = lastSize => ({ op: 'and', items: Array.from({ length: 8 }, (_, i) => ({ op: 'or',
    items: Array.from({ length: i === 7 ? lastSize : 7 }, () => ({ ...truth })) })) });
assert.equal(validateInternalCondition(condition(nodeTree(6))).ok, true, '64 nodes');
assert.equal(validateInternalCondition(condition(nodeTree(7))).ok, false, '65 nodes');
assert.equal(validateInternalCondition(condition({ op: 'or', items: Array.from({ length: 8 }, () => ({ ...truth })) })).ok, true);
assert.equal(validateInternalCondition(condition({ op: 'or', items: Array.from({ length: 9 }, () => ({ ...truth })) })).ok, false);

// Facts are opaque adapter capabilities. JSON agreement is not a trusted fact
// handle, and invalid/missing snapshots cannot yield a chart MATCH.
for (const forged of [JSON.parse(JSON.stringify(facts)), structuredClone(facts), {}, null]) {
    const result = run({ op: 'branch', target: 'menh', branchIds: [1] }, forged);
    assert.equal(result.evaluation, 'INDETERMINATE');
    assert.equal(result.release.allowed, false);
    assert.ok(result.reasonCodes.includes('INSUFFICIENT_FACTS'));
}

// No accessor is evaluated to obtain options or predicate data.
let accessorReads = 0;
const options = { profile };
Object.defineProperty(options, 'evidence', { enumerable: true, get() { accessorReads++; return {}; } });
assert.equal(run(truth, facts, options).release.allowed, false);
const accessorCandidate = condition(truth);
Object.defineProperty(accessorCandidate, 'expression', { enumerable: true, get() { accessorReads++; return truth; } });
assert.equal(validateInternalCondition(accessorCandidate).ok, false);
assert.equal(accessorReads, 0);

// Reproducible nested Boolean metamorphisms over all eight synthetic three-star
// host memberships. Expected values are ordinary Boolean algebra on the mask,
// never production-evaluator observations or physical chart assertions.
const variables = ['tu_vi', 'thien_co', 'thien_phu'];
const names = ['Tử Vi', 'Thiên Cơ', 'Thiên Phủ'];
let seed = 0x51a7c0de;
const next = max => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) % max; };
const ast = depth => {
    if (depth === 0 || next(4) === 0) return { variable: next(3) };
    const op = ['and', 'or', 'not'][next(3)];
    return op === 'not' ? { op, item: ast(depth - 1) } : { op, items: [ast(depth - 1), ast(depth - 1)] };
};
const toExpression = node => node.variable !== undefined ? leaf(variables[node.variable])
    : node.op === 'not' ? { op: 'not', item: toExpression(node.item) }
        : { op: node.op, items: node.items.map(toExpression) };
const expected = (node, mask) => node.variable !== undefined ? Boolean(mask & (1 << node.variable))
    : node.op === 'not' ? !expected(node.item, mask)
        : node.op === 'and' ? expected(node.items[0], mask) && expected(node.items[1], mask)
            : expected(node.items[0], mask) || expected(node.items[1], mask);
const trees = Array.from({ length: 64 }, () => ast(4));
let booleanCases = 0;
for (let mask = 0; mask < 8; mask++) {
    const raw = syntheticChart();
    raw.tuviInfo.boxes[1].majorStars = names.filter((_, i) => mask & (1 << i));
    const snapshot = adaptChartFacts(raw);
    assert.equal(snapshot.ok, true);
    const before = JSON.stringify(raw);
    for (const tree of trees) {
        const expression = toExpression(tree), want = expected(tree, mask) ? 'MATCH' : 'NO_MATCH';
        const result = run(expression, snapshot);
        assert.equal(result.evaluation, want, `seed=0x51a7c0de mask=${mask} tree=${JSON.stringify(tree)}`);
        assert.equal(result.release.allowed, false);
        assert.deepEqual(run({ op: 'not', item: { op: 'not', item: expression } }, snapshot), result);
        assert.deepEqual(run(expression, snapshot), result);
        booleanCases++;
    }
    assert.equal(JSON.stringify(raw), before);
}
assert.equal(booleanCases, 512);
const elapsedMs = performance.now() - started;
console.log(JSON.stringify({ classification: 'synthetic structural RULE_DERIVED_ORACLE; not source or placement validation',
    ambiguityCases: 24, reservedMetadataCases: 4, boundedNodeLimits: [64, 65], boundedDepthLimits: [8, 9],
    forgedFacts: 4, accessorReads, seed: '0x51a7c0de', generatedTrees: 64, booleanCases,
    generatedTreeEvaluations: 1536, elapsedMs: Math.round(elapsedMs), performanceClaim: 'bounded workload measured, no speed threshold or regression claim' }));
