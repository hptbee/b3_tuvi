// RN-3 (E-06 boundary pin; E-06 added structural tam_hop/tam_phuong_tu_chinh/nhi_hop/flank_split to the contract): which operators each condition evaluator accepts.
// - engine/conditionEval.js evaluates the claim conditionTrees directly (interpretation/eligibility.js).
// - knowledge/conditional/contract.js (Sprint 3B) validates a narrower grammar, then delegates to conditionEval.
// Any change to either operator set must update this file, so drift between the two stays visible.
// Probes use a bare {op} node: an operator the contract knows fails its shape check (INVALID_CONDITION), while an
// operator it does not know is accepted only as UNKNOWN_OPERATOR. No chart semantics are asserted here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OPERATORS, evaluateCondition } from '../src/engine/conditionEval.js';
import { CONDITION_VERSION, LEAF_OPERATORS, validateInternalCondition } from '../src/knowledge/conditional/contract.js';

const ENGINE_OPS = ['and', 'or', 'not', 'same_palace', 'opposite', 'tam_hop', 'tam_phuong_tu_chinh', 'nhi_hop',
    'flank_split', 'star_present', 'star_absent', 'brightness', 'branch', 'marker', 'tu_hoa'];
const CONTRACT_OPS = ['and', 'or', 'not', 'unresolved', 'star_present', 'star_absent', 'same_palace', 'opposite', 'branch',
    'tam_hop', 'tam_phuong_tu_chinh', 'nhi_hop', 'flank_split'];
const CLAIM_OPS = ['and', 'branch', 'or', 'same_palace', 'star_present'];

// (a) conditionEval's declared operator list, all executable.
assert.deepEqual(OPERATORS.map((o) => o.id), ENGINE_OPS);
assert.ok(OPERATORS.every((o) => o.executable === true));

// conditionEval behaviour: declared ops never report unsupported_operator; anything else does (fail closed).
const probeIds = [...new Set([...ENGINE_OPS, ...CONTRACT_OPS, 'year_branch', 'year_stem', 'mystery'])];
for (const op of probeIds) {
    const result = evaluateCondition({ op }, {});
    if (ENGINE_OPS.includes(op)) assert.notEqual(result.reason, 'unsupported_operator', op);
    else assert.deepEqual([result.status, result.reason], ['not_implemented', 'unsupported_operator'], op);
}
// (d) The year operand R1-PM-Q1 would need is not an operator of either evaluator.
assert.deepEqual([evaluateCondition({ op: 'year_branch', target: 'phu_mau', branches: ['Thìn'] }, {}).status,
    evaluateCondition({ op: 'year_branch', target: 'phu_mau', branches: ['Thìn'] }, {}).reason], ['not_implemented', 'unsupported_operator']);

// (c) contract.js grammar: known ops reject a bare node; unknown ops are flagged UNKNOWN_OPERATOR, never evaluated.
const wrap = (expression) => ({ schemaVersion: CONDITION_VERSION, conditionId: 'boundary-probe',
    profile: { sourceId: 'probe-source', editionId: 'probe-edition', schoolId: null }, evidenceRefs: [], expression });
const contractKnown = probeIds.filter((op) => {
    const checked = validateInternalCondition(wrap({ op }));
    if (checked.ok) {
        assert.deepEqual(checked.unsupported, ['UNKNOWN_OPERATOR'], op);
        assert.equal(checked.expression, null, op);
        return false;
    }
    assert.deepEqual(checked.reasons, ['INVALID_CONDITION'], op);
    return true;
});
assert.deepEqual(contractKnown.sort(), [...CONTRACT_OPS].sort());
for (const op of ['year_branch', 'year_stem']) assert.deepEqual(validateInternalCondition(wrap({ op })).unsupported, ['UNKNOWN_OPERATOR'], op);
// A well-formed contract leaf is translated into conditionEval's form (the contract delegates evaluation).
const leaf = validateInternalCondition(wrap({ op: 'star_present', target: 'menh', starId: 'tu_vi' }));
assert.equal(leaf.ok, true);
assert.deepEqual(leaf.unsupported, []);
assert.equal(leaf.expression.op, 'star_present');
assert.ok(ENGINE_OPS.includes(leaf.expression.op));
// The `unresolved` placeholder exists only in the contract; conditionEval rejects it.
assert.deepEqual(validateInternalCondition(wrap({ op: 'unresolved', operand: 'brightness' })).unsupported, ['UNRESOLVED_BRIGHTNESS']);

// The drift, stated as sets.
assert.deepEqual(ENGINE_OPS.filter((op) => !CONTRACT_OPS.includes(op)),
    ['brightness', 'marker', 'tu_hoa']);
// E-06: the exported leaf list is the contract's grammar; boolean combinators and `unresolved` are the rest.
assert.deepEqual([...LEAF_OPERATORS, 'and', 'or', 'not', 'unresolved'].sort(), [...CONTRACT_OPS].sort());
assert.deepEqual(CONTRACT_OPS.filter((op) => !ENGINE_OPS.includes(op)), ['unresolved']);

// (b)/(e) Real claims: conditionTrees use only CLAIM_OPS, which both evaluators know. The trees are in conditionEval
// form (star display names), not contract form (starId), so claims are served by conditionEval, not contract.js.
const claimsDoc = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../docs/knowledge/interpretation-claims.json', import.meta.url)), 'utf8'));
const used = new Set();
const walk = (node) => {
    assert.ok(node && typeof node === 'object' && typeof node.op === 'string');
    used.add(node.op);
    for (const item of node.items || []) walk(item);
    if (node.item) walk(node.item);
};
const withTree = claimsDoc.claims.filter((c) => c.conditionTree);
assert.equal(withTree.length, 13);
for (const claim of withTree) {
    walk(claim.conditionTree);
    assert.equal(validateInternalCondition(wrap(claim.conditionTree)).ok, false, claim.claimId);
}
assert.deepEqual([...used].sort(), CLAIM_OPS);
assert.ok(CLAIM_OPS.every((op) => ENGINE_OPS.includes(op) && CONTRACT_OPS.includes(op)));
const eligibilitySource = fs.readFileSync(fileURLToPath(new URL('../src/interpretation/eligibility.js', import.meta.url)), 'utf8');
assert.match(eligibilitySource, /from '\.\.\/engine\/conditionEval\.js'/);
assert.match(eligibilitySource, /evaluateCondition\(claim\.conditionTree/);
assert.doesNotMatch(eligibilitySource, /conditional\/contract\.js|validateInternalCondition/);

console.log('evaluator boundary: conditionEval 15 ops, contract 13 ops (12 shared + unresolved; brightness/marker/tu_hoa blocked), claims use 5 shared ops via conditionEval');
