// Integration-boundary hardening for the internal semantic modules (condition, qualifiers, contradictionDiagnostics,
// brightnessProfiles, diagnostics). Every case is a synthetic malformed or hostile input; none states a source judgment.
// Each assertion pins behaviour that already holds: fail closed (a structured non-answer or a throw), never a
// usable MATCH / APPLIES / CONTRADICTION / grade, never a mutation of the caller's data, and no leak to public output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { adaptChartFacts, normalizedFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateSemanticCondition, factsForChart } from '../src/knowledge/semantics/condition.js';
import { applyQualifiers, validateQualifier } from '../src/knowledge/semantics/qualifiers.js';
import {
    MAX_FIRINGS, diagnoseCoFiring, validateProposedRelations, validateRelationDeclaration
} from '../src/knowledge/semantics/contradictionDiagnostics.js';
import {
    approvalErrors, evaluateBrightnessLeaf, loadBrightnessProfiles, lookupBrightness, validateBrightnessProfile
} from '../src/knowledge/semantics/brightnessProfiles.js';
import { loadScenarios, runClaimDiagnostics, validateScenario } from '../src/knowledge/semantics/diagnostics.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';
import { validateKnowledgeBundle } from '../src/knowledge/validateKnowledge.js';
import sources from '../../docs/knowledge/sources.json' with { type: 'json' };
import pilot from '../../docs/knowledge/pilotClaims.json' with { type: 'json' };
import matrix from '../../docs/knowledge/combination-source-matrix.json' with { type: 'json' };
import contract from '../../docs/knowledge/provenance-contract.json' with { type: 'json' };
import combinations from '../src/data/combinations.json' with { type: 'json' };

const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
const BUDGET_MS = 3000;

function cast({ year, month, day, hour, gender }) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}
const COHORT = fixedCoverageInputs();
const chartAt = (i) => cast(COHORT[i]);
const deepFreeze = (v) => { if (v && typeof v === 'object') { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const clone = (v) => structuredClone(v);
const json = (v) => JSON.stringify(v);
function within(label, fn, ms = BUDGET_MS) {
    const start = process.hrtime.bigint();
    const out = fn();
    const spent = Number(process.hrtime.bigint() - start) / 1e6;
    assert.ok(spent < ms, `${label} took ${spent.toFixed(0)} ms (budget ${ms} ms)`);
    return out;
}
/** Outcome of a call: a value, or the error name. Used where "throws or fails closed" are both acceptable. */
const attempt = (fn) => { try { return { value: fn() }; } catch (error) { return { threw: error.name }; } };

const HOST_LEAF = { op: 'host_stars', target: 'menh', stars: ['tu_vi'], mode: 'includes' };
const REAL_CHART = chartAt(7);
const REAL_FACTS = factsForChart(REAL_CHART);

// ============================================================ validateKnowledge.js (V1-H01)
const knowledgeBundle = () => ({ sources, pilot: clone(pilot), matrix, contract, combinationNames: combinations.map((c) => c.name) });

test('knowledge validation: a provided non-list pilot relation field is a structured error, not a TypeError or a silent empty list', () => {
    const baseline = validateKnowledgeBundle(knowledgeBundle());
    assert.equal(baseline.ok, true, 'control: the live bundle validates');
    const claimId = pilot.claims[0].claimId;
    const secondId = pilot.claims[1].claimId;
    for (const field of ['contradicts', 'supports']) {
        for (const value of [1, {}, true, 0, false, '', null, 'claim-id', NaN, [[]], [1], [''], ['  '], [null], [{}], [claimId, 5]]) {
            const bundle = knowledgeBundle();
            bundle.pilot.claims[0][field] = value;
            const r = attempt(() => validateKnowledgeBundle(bundle));
            assert.equal(r.threw, undefined, `${field}=${String(json(value))} must not throw`);
            assert.equal(r.value.ok, false, `${field}=${String(json(value))}`);
            const hit = r.value.errors.filter((e) => e.code === 'malformed_json' && e.subject === claimId);
            assert.equal(hit.length, 1, `${field}=${String(json(value))}: one structured error naming the claim`);
            assert.match(hit[0].message, new RegExp(`^${field} must be a list of claim ids`));
        }
        // Missing and undefined stay valid; empty and known-target lists are unchanged.
        for (const value of [undefined, [], [secondId]]) {
            const bundle = knowledgeBundle();
            if (value === undefined) delete bundle.pilot.claims[0][field]; else bundle.pilot.claims[0][field] = value;
            assert.equal(validateKnowledgeBundle(bundle).ok, true, `${field}=${json(value)}`);
        }
        const dangling = knowledgeBundle();
        dangling.pilot.claims[0][field] = ['no-such-claim'];
        assert.ok(validateKnowledgeBundle(dangling).errors.some((e) => e.code === 'broken_reference'), 'a well-formed dangling target is still a broken reference');
    }
});

// ============================================================ condition.js
test('condition: missing, null or non-object facts throw TypeError (documented misuse); forged facts never MATCH', () => {
    for (const facts of [undefined, null, 'facts', 7, true, Symbol('s')]) {
        assert.throws(() => evaluateSemanticCondition(HOST_LEAF, facts), TypeError);
        assert.throws(() => evaluateSemanticCondition(HOST_LEAF), TypeError);
    }
    const real = evaluateSemanticCondition(HOST_LEAF, REAL_FACTS);
    assert.ok([M, N].includes(real.status), 'control: the real snapshot resolves');
    const forged = [
        {}, [], { ok: true, palaces: [] }, clone(REAL_FACTS), json(REAL_FACTS) && JSON.parse(json(REAL_FACTS)),
        { formatVersion: 'b3.chart-facts/1', ok: true, reasonCodes: [], palaces: normalizedFacts(REAL_FACTS)?.palaces ?? [] },
        Object.create(REAL_FACTS), new Proxy(REAL_FACTS, {})
    ];
    for (const facts of forged) {
        const r = evaluateSemanticCondition(HOST_LEAF, facts);
        assert.equal(r.status, U, 'a look-alike snapshot is never evidence');
        assert.deepEqual(r.reasons, ['INSUFFICIENT_FACTS']);
        const negated = evaluateSemanticCondition({ op: 'not', item: HOST_LEAF }, facts);
        assert.equal(negated.status, U, 'negating an unresolved fact stays unresolved');
    }
    for (const bad of [undefined, null, {}, 'x', 5, [], { ok: true }, { ok: true, palaces: [] }]) {
        assert.equal(evaluateSemanticCondition(HOST_LEAF, factsForChart(bad)).status, U);
    }
    assert.equal(evaluateSemanticCondition(HOST_LEAF, adaptChartFacts({})).status, U);
    assert.equal(evaluateSemanticCondition(HOST_LEAF, adaptChartFacts(null)).status, U);
    assert.equal(evaluateSemanticCondition(HOST_LEAF, adaptChartFacts({ tuviInfo: { boxes: null } })).status, U);
});

test('condition: malformed, cyclic and hostile trees come back UNRESOLVED and are never evaluated', () => {
    const cyclic = { op: 'and', items: [] };
    cyclic.items.push(cyclic);
    const selfNot = { op: 'not' };
    selfNot.item = selfNot;
    const getter = { op: 'and', items: [] };
    Object.defineProperty(getter, 'items', { get() { throw new Error('getter invoked'); }, enumerable: true });
    const sym = { op: 'and', items: [HOST_LEAF], [Symbol('x')]: 1 };
    const sparse = { op: 'and', items: new Array(2) };
    const polluted = JSON.parse('{"op":"and","items":[],"__proto__":{"op":"or"}}');
    const classy = new (class Node { constructor() { this.op = 'and'; this.items = [HOST_LEAF]; } })();
    const cases = [
        null, undefined, 0, 'and', true, [], [HOST_LEAF], {}, { op: 5 }, { op: 'and' }, { op: 'and', items: [] }, { op: 'and', items: {} },
        { op: 'and', items: [HOST_LEAF], extra: 1 }, { op: 'not' }, { op: 'not', item: null }, { op: 'not', items: [HOST_LEAF] },
        { op: 'no_such_operator' }, { op: 'brightness_in', star: 'tu_vi', grades: ['x'] }, { op: 'marker' }, { op: 'tu_hoa' },
        { op: 'host_stars', target: 'menh', stars: [], mode: 'includes' }, { op: 'host_stars', target: 'not_a_palace', stars: ['tu_vi'], mode: 'includes' },
        { op: 'host_stars', target: 'menh', stars: ['tu_vi', 'tu_vi'], mode: 'includes' }, { op: 'host_stars', target: 'menh', stars: ['no_star'], mode: 'includes' },
        { op: 'host_stars', target: 'menh', stars: ['tu_vi'], mode: 'wild' }, { op: 'and', items: [HOST_LEAF, { op: 'nope' }] },
        { op: 'or', items: [HOST_LEAF, null] }, cyclic, selfNot, getter, sym, sparse, polluted, classy, Object.create(HOST_LEAF),
        { op: 'and', items: [{ op: 'not', item: { op: 'and', items: [] } }] }
    ];
    cases.forEach((node, i) => {
        const r = attempt(() => evaluateSemanticCondition(node, REAL_FACTS));
        assert.equal(r.threw, undefined, `case ${i} must not throw`);
        assert.equal(r.value.status, U);
        assert.deepEqual(r.value.evaluated, [], 'a tree with a problem is never partially evaluated');
        assert.ok(r.value.unresolved.length >= 1 && r.value.reasons.length >= 1);
    });
});

test('condition: a throwing or revoked Proxy node fails closed; a get trap is never consulted', () => {
    const hostile = (handler) => ({ op: 'and', items: [new Proxy({ ...HOST_LEAF }, handler)] });
    const { proxy, revoke } = Proxy.revocable({ ...HOST_LEAF }, {});
    revoke();
    for (const tree of [hostile({ ownKeys() { throw new Error('touched'); } }), hostile({ getPrototypeOf() { throw new Error('touched'); } }),
        hostile({ getOwnPropertyDescriptor() { throw new Error('touched'); } }), { op: 'and', items: [proxy] }]) {
        const r = attempt(() => evaluateSemanticCondition(tree, REAL_FACTS));
        assert.equal(r.threw, undefined);
        assert.deepEqual([r.value.status, r.value.reasons], [U, ['INVALID_INPUT']]);
    }
    // The node is copied from its own data descriptors once; `get` is never called, so a shifting value cannot be observed.
    let reads = 0;
    const shifting = hostile({ get(target, key) { reads += 1; return key === 'op' ? 'or' : Reflect.get(target, key); } });
    const viaProxy = evaluateSemanticCondition(shifting, REAL_FACTS);
    assert.equal(reads, 0);
    assert.deepEqual(viaProxy, evaluateSemanticCondition({ op: 'and', items: [HOST_LEAF] }, REAL_FACTS));
});

test('condition: resource bounds. Deep, wide and exponentially shared trees finish fast and fail closed', () => {
    let deepNot = { op: 'unresolved' };
    for (let i = 0; i < 100000; i += 1) deepNot = { op: 'not', item: deepNot };
    const wide = { op: 'and', items: Array.from({ length: 100000 }, () => HOST_LEAF) };
    let shared = HOST_LEAF;
    for (let i = 0; i < 60; i += 1) shared = { op: 'and', items: [shared, shared] }; // 2^60 expansion if walked naively
    const manyNodes = { op: 'and', items: Array.from({ length: 64 }, () => ({ op: 'and', items: Array.from({ length: 64 }, () => HOST_LEAF) })) };
    for (const [label, tree] of [['deep chain', deepNot], ['wide', wide], ['shared DAG', shared], ['4k nodes', manyNodes]]) {
        const r = within(label, () => evaluateSemanticCondition(tree, REAL_FACTS));
        assert.equal(r.status, U, label);
        assert.deepEqual(r.evaluated, [], label);
    }
    const ok = { op: 'and', items: Array.from({ length: 8 }, () => HOST_LEAF) };
    assert.ok([M, N].includes(within('8 leaves', () => evaluateSemanticCondition(ok, REAL_FACTS)).status), 'a tree inside the bounds still evaluates');
    const ninth = { op: 'and', items: Array.from({ length: 9 }, () => HOST_LEAF) };
    assert.equal(evaluateSemanticCondition(ninth, REAL_FACTS).status, U, 'more than 8 children is outside the contract');
});

test('condition: frozen inputs work, give identical results and are never mutated', () => {
    const tree = { op: 'or', items: [HOST_LEAF, { op: 'not', item: { op: 'probe', value: M } }, { op: 'unresolved' }] };
    const ctx = { resolvers: { probe: (leaf) => leaf.value } };
    const before = json([tree, ctx.resolvers && Object.keys(ctx.resolvers)]);
    const plain = evaluateSemanticCondition(tree, REAL_FACTS, ctx);
    const frozenTree = deepFreeze(clone(tree));
    const frozenCtx = Object.freeze({ resolvers: Object.freeze({ probe: (leaf) => leaf.value }) });
    const frozen = evaluateSemanticCondition(frozenTree, REAL_FACTS, frozenCtx);
    assert.deepEqual(frozen, plain);
    assert.equal(json([tree, Object.keys(ctx.resolvers)]), before);
    assert.ok(Object.isFrozen(REAL_FACTS), 'the facts snapshot is itself frozen');
    // Results are fresh objects: editing one cannot change a later call.
    plain.evaluated.length = 0; plain.unresolved.push({ forged: true });
    assert.deepEqual(evaluateSemanticCondition(tree, REAL_FACTS, ctx), frozen);
});

test('condition: a resolver cannot mutate the tree, the facts or the built-in operators, and bad answers are UNRESOLVED', () => {
    const tree = { op: 'and', items: [{ op: 'probe', nested: { a: [1, 2] } }, HOST_LEAF] };
    const treeBefore = json(tree);
    const factsBefore = json(REAL_FACTS);
    const attempts = [];
    const mutators = {
        probe: (leaf, facts) => {
            attempts.push('probe');
            for (const mutate of [() => { leaf.op = 'x'; }, () => { leaf.nested.a.push(3); }, () => { facts.palaces.push({}); }, () => { facts.ok = false; }]) {
                assert.throws(mutate, TypeError, 'frozen leaf copy and frozen facts reject writes');
            }
            return M;
        }
    };
    const r = evaluateSemanticCondition(tree, REAL_FACTS, { resolvers: mutators });
    assert.deepEqual(attempts, ['probe']);
    assert.notEqual(r.status, undefined);
    assert.equal(json(tree), treeBefore);
    assert.equal(json(REAL_FACTS), factsBefore);

    const throwing = evaluateSemanticCondition({ op: 'probe' }, REAL_FACTS, { resolvers: { probe: () => { throw new Error('boom'); } } });
    assert.deepEqual([throwing.status, throwing.reasons], [U, ['RESOLVER_ERROR']]);
    for (const answer of [undefined, null, 'match', 'MATCH ', 1, true, { status: M }, [M], Promise.resolve(M), () => M]) {
        const bad = evaluateSemanticCondition({ op: 'probe' }, REAL_FACTS, { resolvers: { probe: () => answer } });
        assert.deepEqual([bad.status, bad.reasons], [U, ['RESOLVER_INVALID_RESULT']]);
    }
    // Built-in operators cannot be replaced; getters are never invoked; non-plain resolver holders are ignored.
    const override = evaluateSemanticCondition(HOST_LEAF, REAL_FACTS, { resolvers: { host_stars: () => M, and: () => M, not: () => M } });
    assert.deepEqual(override, evaluateSemanticCondition(HOST_LEAF, REAL_FACTS));
    const trap = { resolvers: {} };
    Object.defineProperty(trap.resolvers, 'probe', { get() { throw new Error('getter invoked'); }, enumerable: true });
    assert.equal(evaluateSemanticCondition({ op: 'probe' }, REAL_FACTS, trap).status, U);
    for (const ctx of [null, 5, 'x', [], { resolvers: [] }, { resolvers: new Map([['probe', () => M]]) }, new Proxy({}, { get() { throw new Error('touched'); } })]) {
        assert.equal(attempt(() => evaluateSemanticCondition({ op: 'probe' }, REAL_FACTS, ctx)).value?.status, U);
    }
});

// ============================================================ qualifiers.js
const SOURCE_REF = { sourceId: 'synthetic-source', locator: 'synthetic-locator' };
const GOOD_APPROVAL = { decisionRef: 'D-01', reviewers: ['reviewer-a', 'reviewer-b'], evidenceTuple: [2000, 1, 1, 0, 1] };
const qualifier = (over = {}) => ({ id: 'q1', kind: 'EXCLUSION', condition: { op: 'probe' }, activation: 'inactive', sourceRef: { ...SOURCE_REF }, ...over });
const stub = (answer) => ({ evaluate: () => answer });

test('qualifiers: missing facts and a missing or failing evaluator fail closed', () => {
    const approvedMandatory = qualifier({ kind: 'MANDATORY_CONDITION', activation: 'approved', approval: GOOD_APPROVAL });
    for (const facts of [undefined, null, 'x', 5]) {
        const r = applyQualifiers(M, [approvedMandatory], facts, { evaluate: (node, f, ctx) => evaluateSemanticCondition(node, f, ctx) });
        assert.equal(r.activeApplicability, U, 'the real evaluator throws on missing facts and the qualifier engine absorbs it');
        assert.ok(r.reasons.some((x) => x.code === 'EVALUATOR_ERROR'));
    }
    for (const options of [undefined, null, {}, { evaluate: 'fn' }, { evaluate: {} }]) {
        const r = applyQualifiers(M, [approvedMandatory], REAL_FACTS, options);
        assert.equal(r.activeApplicability, U);
        assert.ok(r.reasons.some((x) => x.code === 'NO_EVALUATOR'));
    }
    for (const answer of [undefined, null, 'match', 1, { status: 'match' }, [M]]) {
        const r = applyQualifiers(M, [approvedMandatory], REAL_FACTS, stub(answer));
        assert.equal(r.activeApplicability, U);
        assert.ok(r.reasons.some((x) => x.code === 'EVALUATOR_BAD_RESULT'));
    }
    const thrown = applyQualifiers(M, [approvedMandatory], REAL_FACTS, { evaluate: () => { throw new Error('boom'); } });
    assert.equal(thrown.activeApplicability, U);
    for (const base of [undefined, null, 'MATCH ', 'match', 1, {}]) {
        const r = applyQualifiers(base, [qualifier()], REAL_FACTS, stub(M));
        assert.deepEqual([r.activeApplicability, r.hypotheticalApplicability, r.perQualifier], [U, U, []]);
        assert.equal(r.reasons[0].code, 'INVALID_BASE_STATUS');
    }
});

test('qualifiers: malformed or cyclic qualifier metadata can never leave an applicable result', () => {
    const cyclicCondition = qualifier();
    cyclicCondition.condition.self = cyclicCondition;
    const cyclicRef = qualifier();
    cyclicRef.sourceRef.back = cyclicRef;
    const withGetter = qualifier();
    Object.defineProperty(withGetter, 'note', { get() { throw new Error('getter invoked'); }, enumerable: true });
    const symbolKey = Object.assign(qualifier(), { [Symbol('x')]: 1 });
    const bad = [
        null, undefined, 5, 'q', [], {}, qualifier({ id: '' }), qualifier({ id: '  ' }), qualifier({ id: 7 }), qualifier({ kind: 'MAGIC' }), qualifier({ kind: undefined }),
        qualifier({ activation: 'ACTIVE' }), qualifier({ activation: undefined }), qualifier({ condition: null }), qualifier({ condition: [] }), qualifier({ condition: 'x' }),
        qualifier({ extra: 1 }), qualifier({ direction: 'SIDEWAYS' }), qualifier({ kind: 'OPTIONAL_INTENSIFIER', direction: 'OPPOSITE' }), qualifier({ precedence: { decision: 'BASE_PREVAILS', sourceId: SOURCE_REF.sourceId } }),
        qualifier({ clauseRef: { spanFile: 'f' } }), qualifier({ ambiguityRefs: ['a', 'a'] }), qualifier({ note: 5 }),
        cyclicCondition, cyclicRef, withGetter, symbolKey, new Proxy(qualifier(), {}),
        Object.create(qualifier()), new (class Q { constructor() { Object.assign(this, qualifier()); } })(),
        JSON.parse('{"id":"q1","kind":"EXCLUSION","condition":{"op":"probe"},"activation":"inactive","sourceRef":{"sourceId":"s","locator":"l"},"__proto__":{"x":1}}')
    ];
    // Control: the valid shape passes.
    assert.deepEqual(validateQualifier(qualifier()), { ok: true, errors: [] });
    bad.forEach((entry, i) => {
        // A bare `undefined` is a hole-like entry; whatever the entry, an invalid one blocks APPLIES on a MATCH base.
        const v = attempt(() => validateQualifier(entry));
        assert.equal(v.threw, undefined, `validateQualifier case ${i} must not throw`);
        const label = `case ${i}`;
        if (entry !== null && typeof entry === 'object' && !Object.hasOwn(entry, '__proto__') && i !== 29 && i !== 30) assert.equal(v.value.ok, false, label);
        const r = attempt(() => applyQualifiers(M, [entry], REAL_FACTS, stub(N)));
        assert.equal(r.threw, undefined, `${label} must not throw`);
        if (v.value.ok === false) {
            assert.notEqual(r.value.hypotheticalApplicability, 'APPLIES', label);
            assert.ok(r.value.reasons.some((x) => x.code === 'INVALID_QUALIFIER'), label);
        }
        assert.equal(applyQualifiers(N, [entry], REAL_FACTS, stub(N)).activeApplicability, 'NOT_APPLICABLE', `${label}: a NO_MATCH base stays not applicable`);
    });
    // The qualifier list itself: non-array, Proxy, sparse and accessor lists are rejected without being iterated.
    const holes = new Array(2);
    const accessorList = [qualifier()];
    Object.defineProperty(accessorList, 0, { get() { throw new Error('getter invoked'); }, enumerable: true });
    for (const list of [{}, 'q', 5, true, new Proxy([qualifier()], {}), holes, accessorList]) {
        const r = applyQualifiers(M, list, REAL_FACTS, stub(N));
        assert.equal(r.activeApplicability, U, 'a malformed list leaves a MATCH base unresolved');
        assert.equal(r.hypotheticalApplicability, U);
    }
    // Duplicate ids invalidate both entries.
    const dup = applyQualifiers(M, [qualifier(), qualifier()], REAL_FACTS, stub(N));
    assert.equal(dup.hypotheticalApplicability, U);
    assert.equal(dup.perQualifier.every((q) => q.effect === 'INVALID'), true);
});

test('qualifiers: forged approval metadata does not activate a qualifier', () => {
    const forged = {
        'string approval': 'approved', 'null approval': null, 'array approval': [], 'empty object': {}, 'number approval': 1,
        'one reviewer': { ...GOOD_APPROVAL, reviewers: ['solo'] }, 'no reviewers': { ...GOOD_APPROVAL, reviewers: [] },
        'string reviewers': { ...GOOD_APPROVAL, reviewers: 'reviewer-a,reviewer-b' },
        'same reviewer twice': { ...GOOD_APPROVAL, reviewers: ['same', 'same'] },
        'same reviewer padded': { ...GOOD_APPROVAL, reviewers: ['same', ' same '] },
        'blank reviewer': { ...GOOD_APPROVAL, reviewers: ['reviewer-a', '  '] },
        'numeric reviewer': { ...GOOD_APPROVAL, reviewers: ['reviewer-a', 7] },
        'decisionRef D-1': { ...GOOD_APPROVAL, decisionRef: 'D-1' }, 'decisionRef lowercase': { ...GOOD_APPROVAL, decisionRef: 'd-01' },
        'decisionRef Q-XX-01': { ...GOOD_APPROVAL, decisionRef: 'Q-XX-01' }, 'decisionRef trailing newline': { ...GOOD_APPROVAL, decisionRef: 'D-01\n' },
        'decisionRef padded': { ...GOOD_APPROVAL, decisionRef: ' D-01' }, 'decisionRef number': { ...GOOD_APPROVAL, decisionRef: 1 },
        'decisionRef missing': { reviewers: GOOD_APPROVAL.reviewers, evidenceTuple: GOOD_APPROVAL.evidenceTuple },
        'tuple length 4': { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 1, 0] }, 'tuple gender 0': { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 1, 0, 0] },
        'tuple float': { ...GOOD_APPROVAL, evidenceTuple: [2000.5, 1, 1, 0, 1] }, 'tuple string': { ...GOOD_APPROVAL, evidenceTuple: '2000-01-01 h0 g1' },
        'tuple missing': { decisionRef: 'D-01', reviewers: GOOD_APPROVAL.reviewers }, 'unknown key': { ...GOOD_APPROVAL, ref: 'self-approved' }
    };
    assert.deepEqual(validateQualifier(qualifier({ activation: 'approved', approval: GOOD_APPROVAL })), { ok: true, errors: [] }, 'control');
    for (const [label, approval] of Object.entries(forged)) {
        const q = qualifier({ activation: 'approved', approval });
        assert.equal(validateQualifier(q).ok, false, label);
        // EXCLUSION whose condition is NO_MATCH: a valid approved qualifier lets the claim APPLY; a forged one must not.
        const r = applyQualifiers(M, [q], REAL_FACTS, stub(N));
        assert.equal(r.activeApplicability, U, label);
        assert.equal(r.perQualifier[0].effect, 'INVALID', label);
    }
    const control = applyQualifiers(M, [qualifier({ activation: 'approved', approval: GOOD_APPROVAL })], REAL_FACTS, stub(N));
    assert.equal(control.activeApplicability, 'APPLIES');
    // Approval on an inactive qualifier and approved without approval are both rejected.
    assert.equal(validateQualifier(qualifier({ approval: GOOD_APPROVAL })).ok, false);
    assert.equal(validateQualifier(qualifier({ activation: 'approved' })).ok, false);
    // A forged inactive qualifier still cannot act on the active view and a valid inactive one never does.
    const inactive = applyQualifiers(M, [qualifier({ kind: 'EXCLUSION' })], REAL_FACTS, stub(M));
    assert.equal(inactive.activeApplicability, 'APPLIES');
    assert.equal(inactive.hypotheticalApplicability, 'EXCLUDED');
});

test('qualifiers: invalid source identity and precedence scope are rejected', () => {
    const refs = [undefined, null, 'src', [], {}, { sourceId: '', locator: 'l' }, { sourceId: 's' }, { locator: 'l' }, { sourceId: 5, locator: 'l' },
        { sourceId: 's', locator: ' ' }, { sourceId: ' ', locator: 'l' }, { sourceId: 's', locator: 'l', extra: 1 }];
    for (const sourceRef of refs) {
        const q = qualifier();
        if (sourceRef === undefined) delete q.sourceRef; else q.sourceRef = sourceRef;
        assert.equal(validateQualifier(q).ok, false, json(sourceRef));
        assert.notEqual(applyQualifiers(M, [{ ...q, activation: 'approved', approval: GOOD_APPROVAL }], REAL_FACTS, stub(N)).activeApplicability, 'APPLIES');
    }
    const alt = (precedence) => qualifier({ kind: 'ALTERNATIVE_CASE', precedence });
    assert.equal(validateQualifier(alt({ decision: 'BASE_PREVAILS', sourceId: SOURCE_REF.sourceId })).ok, true, 'control');
    for (const precedence of [{ decision: 'BASE_PREVAILS', sourceId: 'another-source' }, { decision: 'BASE_PREVAILS' }, { sourceId: SOURCE_REF.sourceId },
        { decision: 'MAYBE', sourceId: SOURCE_REF.sourceId }, { decision: 'BASE_PREVAILS', sourceId: '' }, 'BASE_PREVAILS', null, [],
        { decision: 'BASE_PREVAILS', sourceId: SOURCE_REF.sourceId, extra: 1 }]) {
        assert.equal(validateQualifier(alt(precedence)).ok, false, json(precedence));
    }
});

test('qualifiers: frozen inputs work, results are unchanged and the evaluator cannot mutate caller data', () => {
    const list = [qualifier({ id: 'a', kind: 'MANDATORY_CONDITION', activation: 'approved', approval: GOOD_APPROVAL }), qualifier({ id: 'b', kind: 'OPTIONAL_INTENSIFIER' })];
    const options = { evaluate: () => ({ status: M }), ctx: { k: 1 } };
    const plain = applyQualifiers(M, list, REAL_FACTS, options);
    const frozen = applyQualifiers(M, deepFreeze(clone(list)), REAL_FACTS, deepFreeze({ evaluate: options.evaluate, ctx: { k: 1 } }));
    assert.deepEqual(frozen, plain);
    assert.equal(validateQualifier(deepFreeze(qualifier())).ok, true);

    const before = json(list);
    let calls = 0;
    const meddling = {
        evaluate: (condition) => {
            calls += 1;
            condition.op = 'tampered'; condition.injected = true; // the evaluator only ever sees a snapshot
            list.push(qualifier({ id: 'late' }));                  // and growing the caller's list mid-run is not observed
            return M;
        }
    };
    const r = applyQualifiers(M, list, REAL_FACTS, meddling);
    list.length = 2;
    assert.equal(json(list), before, 'the caller\'s qualifier objects are untouched');
    assert.equal(calls, 2, 'each condition is evaluated exactly once');
    assert.deepEqual(r.perQualifier.map((q) => q.id), ['a', 'b']);
    r.perQualifier.length = 0; r.reasons.push({ forged: true });
    assert.equal(applyQualifiers(M, list, REAL_FACTS, options).perQualifier.length, 2, 'results are fresh objects');
});

test('qualifiers: resource bounds. Many, deep and oversized qualifiers finish fast and fail closed', () => {
    const many = Array.from({ length: 3000 }, (_, i) => qualifier({ id: `q${i}`, kind: 'OPTIONAL_INTENSIFIER' }));
    const r = within('3000 qualifiers', () => applyQualifiers(M, many, REAL_FACTS, stub(M)));
    assert.equal(r.perQualifier.length, 3000);
    assert.equal(r.activeApplicability, 'APPLIES');
    let deep = { op: 'unresolved' };
    for (let i = 0; i < 5000; i += 1) deep = { op: 'not', item: deep };
    const wide = { op: 'and', items: Array.from({ length: 9000 }, () => ({ op: 'unresolved' })) };
    for (const condition of [deep, wide]) {
        const v = within('oversized condition', () => validateQualifier(qualifier({ condition })));
        assert.equal(v.ok, false, 'conditions beyond depth 32 or 8192 nodes are not plain bounded data');
        const out = within('oversized apply', () => applyQualifiers(M, [qualifier({ condition, activation: 'approved', approval: GOOD_APPROVAL })], REAL_FACTS, stub(N)));
        assert.equal(out.activeApplicability, U);
    }
});

// ============================================================ contradictionDiagnostics.js
const KNOWN = ['c-a', 'c-b', 'c-c'];
const fire = (claimId, palace = 'menh') => ({ claimId, palace });
const decl = (over = {}) => ({
    version: 'claim-relation/v1', id: 'rel-ab', claims: ['c-a', 'c-b'], state: 'UNRESOLVED', sourceProfile: 'profile-1', evidenceRefs: ['evidence-1'], activation: 'inactive', ...over
});
const contradiction = (over = {}) => decl({ state: 'APPROVED_CONTRADICTION', activation: 'approved', approval: clone(GOOD_APPROVAL), ...over });
const CLAIMS = [{ claimId: 'c-a', sourceProfile: 'profile-1' }, { claimId: 'c-b', sourceProfile: 'profile-1' }, { claimId: 'c-c', sourceProfile: 'profile-1' }];
const effects = (records) => records.map((r) => r.activeEffect);

test('contradiction: missing, null and mistyped arguments throw instead of producing a diagnosis', () => {
    const options = { knownClaimIds: KNOWN };
    for (const firings of [undefined, null, 'c-a', 5, {}, new Set(['c-a'])]) assert.throws(() => diagnoseCoFiring(firings, [], options), TypeError);
    for (const declarations of [undefined, null, 'x', 5, {}, new Set()]) assert.throws(() => diagnoseCoFiring([fire('c-a')], declarations, options), TypeError);
    for (const bad of [{}, { knownClaimIds: null }, { knownClaimIds: undefined }, { knownClaimIds: 'c-a' }, { knownClaimIds: { has: () => true } }, { knownClaimIds: 5 }]) {
        assert.throws(() => diagnoseCoFiring([fire('c-a')], [], bad), TypeError);
    }
    assert.throws(() => diagnoseCoFiring([fire('c-a')], [], null), TypeError);
    assert.throws(() => diagnoseCoFiring([fire('c-a')], []), TypeError);
    for (const entry of [null, undefined, 5, {}, { claimId: 'c-a' }, { palace: 'menh' }, { claimId: '', palace: 'menh' }, { claimId: 'c-a', palace: ' ' }, [], 'c-a']) {
        assert.throws(() => diagnoseCoFiring([entry], [], options), TypeError, json(entry));
    }
    assert.throws(() => diagnoseCoFiring([fire('c-zzz')], [], options), RangeError);
    assert.throws(() => diagnoseCoFiring(Array.from({ length: MAX_FIRINGS + 1 }, () => fire('c-a')), [], options), RangeError);
    for (const doc of [undefined, null, 'x', 5, [], true]) {
        assert.deepEqual(validateRelationDeclaration(doc), { ok: false, errors: [{ code: 'not_object', path: '' }] });
        assert.equal(validateProposedRelations(doc).ok, false);
    }
});

test('contradiction: cyclic and malformed relation metadata is rejected and never activates', () => {
    const selfClaims = ['c-a']; selfClaims.push(selfClaims);
    const cyclicRefs = ['evidence-1']; cyclicRefs.push(cyclicRefs);
    const cyclicApproval = clone(GOOD_APPROVAL); cyclicApproval.reviewers.push(cyclicApproval);
    const cyclicPrecedence = { winner: 'c-a', scope: { sourceProfile: 'profile-1' } }; cyclicPrecedence.scope.back = cyclicPrecedence;
    const selfRef = decl(); selfRef.extra = selfRef;
    const gettered = decl();
    Object.defineProperty(gettered, 'evidenceRefs', { get() { return ['evidence-1']; }, enumerable: true });
    const bad = [
        decl({ claims: selfClaims }), decl({ evidenceRefs: cyclicRefs }), contradiction({ approval: cyclicApproval }), decl({ state: 'DISTINCT_CONTEXT', precedence: cyclicPrecedence }),
        selfRef, decl({ claims: ['c-a', 'c-a'] }), decl({ claims: ['c-b', 'c-a'] }), decl({ claims: ['c-a'] }), decl({ claims: ['c-a', 'c-b', 'c-c'] }), decl({ claims: 'c-a,c-b' }),
        decl({ id: 'Bad Id' }), decl({ id: '' }), decl({ version: 'claim-relation/v2' }), decl({ state: 'CONTRADICTORY' }), decl({ evidenceRefs: [] }), decl({ evidenceRefs: ['x', 'x'] }),
        decl({ activation: 'maybe' }), decl({ state: 'APPROVED_CONTRADICTION' }), decl({ approval: clone(GOOD_APPROVAL) }), decl({ claims: ['c-a', 'c-ghost'] }),
        decl({ precedence: { winner: 'c-a', scope: { sourceProfile: 'profile-1' } } }), decl({ state: 'DISTINCT_CONTEXT', precedence: { winner: 'c-ghost', scope: { sourceProfile: 'profile-1' } } }),
        decl({ state: 'DISTINCT_CONTEXT', precedence: { winner: 'c-a', scope: { sourceProfile: 'profile-2' } } }), decl({ unexpected: true })
    ];
    for (const [i, d] of bad.entries()) {
        const v = attempt(() => validateRelationDeclaration(d, { knownClaimIds: KNOWN }));
        assert.equal(v.threw, undefined, `declaration ${i} must not throw in validation`);
        assert.equal(v.value.ok, false, `declaration ${i}`);
        assert.throws(() => diagnoseCoFiring([fire('c-a'), fire('c-b')], [d], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError, `declaration ${i}`);
    }
    // Control and a (valid) relation cycle: A-B, B-C and A-C declared together. Each pair is judged on its own; nothing
    // propagates transitively and the walk terminates.
    assert.equal(validateRelationDeclaration(decl(), { knownClaimIds: KNOWN }).ok, true);
    const triangle = [contradiction({ id: 'rel-ab', claims: ['c-a', 'c-b'] }), contradiction({ id: 'rel-bc', claims: ['c-b', 'c-c'] }), contradiction({ id: 'rel-ac', claims: ['c-a', 'c-c'] })];
    const diagnosed = within('triangle', () => diagnoseCoFiring(KNOWN.map((c) => fire(c)), triangle, { knownClaimIds: KNOWN, claims: CLAIMS }));
    assert.deepEqual(diagnosed.map((r) => r.pair.join('+')), ['c-a+c-b', 'c-a+c-c', 'c-b+c-c']);
    assert.deepEqual(effects(diagnosed), ['CONTRADICTION', 'CONTRADICTION', 'CONTRADICTION']);
    const partial = diagnoseCoFiring([fire('c-a'), fire('c-b'), fire('c-c', 'tai_bach')], triangle, { knownClaimIds: KNOWN, claims: CLAIMS });
    assert.deepEqual(effects(partial), ['CONTRADICTION', 'NONE', 'NONE'], 'a contradiction does not spread to a different palace or through the cycle');
    // Duplicates are rejected, not merged.
    assert.throws(() => diagnoseCoFiring([fire('c-a')], [decl(), decl()], { knownClaimIds: KNOWN }), TypeError);
    assert.throws(() => diagnoseCoFiring([fire('c-a')], [decl({ id: 'rel-1' }), decl({ id: 'rel-2' })], { knownClaimIds: KNOWN }), TypeError);
    // Hardening V2 (SHADOW-D03 follow-up): a getter-backed field is no longer read at all. The declaration is copied as
    // bounded plain data first, so an accessor is a structured rejection (not_plain_data) and can never activate anything.
    assert.deepEqual(validateRelationDeclaration(gettered, { knownClaimIds: KNOWN }), { ok: false, errors: [{ code: 'not_plain_data', path: '' }] });
    assert.throws(() => diagnoseCoFiring([fire('c-a'), fire('c-b')], [gettered], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError);
});

test('contradiction: a profile mismatch or unverified profile never yields an active contradiction', () => {
    const run = (claims, over = {}, options = {}) => diagnoseCoFiring([fire('c-a'), fire('c-b')], [contradiction(over)], { knownClaimIds: KNOWN, claims, ...options })[0];
    const control = run(CLAIMS);
    assert.equal(control.activeEffect, 'CONTRADICTION');
    const mismatch = run([{ claimId: 'c-a', sourceProfile: 'profile-1' }, { claimId: 'c-b', sourceProfile: 'profile-2' }]);
    assert.equal(mismatch.activeEffect, 'NONE');
    assert.ok(mismatch.reasons.includes('PROFILE_MISMATCH') && mismatch.reasons.includes('different_source_profiles_not_compared'));
    const declaredElsewhere = run(CLAIMS, { sourceProfile: 'profile-9' });
    assert.equal(declaredElsewhere.activeEffect, 'NONE');
    assert.ok(declaredElsewhere.reasons.includes('PROFILE_MISMATCH'));
    for (const claims of [undefined, [], [{ claimId: 'c-a', sourceProfile: 'profile-1' }], [{ claimId: 'c-b', sourceProfile: 'profile-1' }],
        [{ claimId: 'c-a' }, { claimId: 'c-b' }], [{ claimId: 'c-a', sourceProfile: '' }, { claimId: 'c-b', sourceProfile: 'profile-1' }], [null, 5, 'c-a', {}]]) {
        const unverified = run(claims);
        assert.equal(unverified.activeEffect, 'NONE', json(claims));
        assert.ok(unverified.reasons.includes('PROFILE_UNVERIFIED'));
    }
    // Scoping the run to another profile ignores the declaration entirely.
    const scoped = run(CLAIMS, {}, { sourceProfile: 'profile-2' });
    assert.equal(scoped.activeEffect, 'NONE');
    assert.ok(scoped.reasons.includes('declaration_outside_profile_scope_ignored') && scoped.reasons.includes('no_declaration'));
    // A different-palace co-fire and an inactive declaration never contradict either.
    const apart = diagnoseCoFiring([fire('c-a', 'menh'), fire('c-b', 'tai_bach')], [contradiction()], { knownClaimIds: KNOWN, claims: CLAIMS })[0];
    assert.equal(apart.activeEffect, 'NONE');
    const inactive = decl({ state: 'UNRESOLVED' });
    assert.equal(diagnoseCoFiring([fire('c-a'), fire('c-b')], [inactive], { knownClaimIds: KNOWN, claims: CLAIMS })[0].activeEffect, 'NONE');
});

test('contradiction: forged approval metadata is rejected before it can activate anything', () => {
    const forged = [
        'approved', null, [], {}, 1, { ...GOOD_APPROVAL, reviewers: ['solo'] }, { ...GOOD_APPROVAL, reviewers: [] }, { ...GOOD_APPROVAL, reviewers: 'a,b' },
        { ...GOOD_APPROVAL, reviewers: ['same', 'same'] }, { ...GOOD_APPROVAL, reviewers: ['a', ' b'] }, { ...GOOD_APPROVAL, reviewers: ['a', ''] }, { ...GOOD_APPROVAL, reviewers: ['a', 2] },
        { ...GOOD_APPROVAL, decisionRef: 'D-1' }, { ...GOOD_APPROVAL, decisionRef: 'd-01' }, { ...GOOD_APPROVAL, decisionRef: 'Q-B-01' }, { ...GOOD_APPROVAL, decisionRef: 'Q-BR-1' },
        { ...GOOD_APPROVAL, decisionRef: 'D-01\n' }, { ...GOOD_APPROVAL, decisionRef: 'X-01 ' }, { ...GOOD_APPROVAL, decisionRef: 7 }, { reviewers: GOOD_APPROVAL.reviewers, evidenceTuple: GOOD_APPROVAL.evidenceTuple },
        { ...GOOD_APPROVAL, evidenceTuple: [1899, 1, 1, 0, 1] }, { ...GOOD_APPROVAL, evidenceTuple: [2000, 13, 1, 0, 1] }, { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 32, 0, 1] },
        { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 1, 24, 1] }, { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 1, 0, 0] }, { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 1, 0] },
        { ...GOOD_APPROVAL, evidenceTuple: '2000-01-01' }, { ...GOOD_APPROVAL, evidenceTuple: [2000, 1, 1, 0, 1.5] }, { ...GOOD_APPROVAL, extra: 'self-approved' }
    ];
    assert.equal(validateRelationDeclaration(contradiction(), { knownClaimIds: KNOWN }).ok, true, 'control');
    for (const [i, approval] of forged.entries()) {
        const d = contradiction({ approval });
        assert.equal(validateRelationDeclaration(d, { knownClaimIds: KNOWN }).ok, false, `approval ${i}`);
        assert.throws(() => diagnoseCoFiring([fire('c-a'), fire('c-b')], [d], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError, `approval ${i}`);
    }
    // A proposed file may not carry an approved declaration, whatever approval it brings.
    const doc = { version: 'claim-relations-proposed/v1', status: 'proposed_inactive', declarations: [contradiction()], claimFormationCandidates: [], claimClauseCandidates: [], notEncoded: [] };
    const result = validateProposedRelations(doc, { knownClaimIds: KNOWN });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.code === 'proposed_must_be_inactive') && result.errors.some((e) => e.code === 'proposed_cannot_be_contradiction'));
});

test('contradiction: invalid source identity in declarations and claim records is rejected or ignored', () => {
    for (const sourceProfile of [undefined, null, '', ' ', ' profile-1', 'profile-1 ', 5, [], {}]) {
        const d = decl();
        if (sourceProfile === undefined) delete d.sourceProfile; else d.sourceProfile = sourceProfile;
        assert.equal(validateRelationDeclaration(d, { knownClaimIds: KNOWN }).ok, false, json(sourceProfile));
    }
    for (const id of [' c-a', 'c-a ', '', 5, null]) assert.equal(validateRelationDeclaration(decl({ claims: [id, 'c-b'] }), { knownClaimIds: KNOWN }).ok, false, json(id));
    // Claim records with a non-string or padded profile never verify a profile.
    for (const sourceProfile of [5, ' profile-1', null, {}, ['profile-1']]) {
        const claims = [{ claimId: 'c-a', sourceProfile }, { claimId: 'c-b', sourceProfile: 'profile-1' }];
        const r = diagnoseCoFiring([fire('c-a'), fire('c-b')], [contradiction()], { knownClaimIds: KNOWN, claims })[0];
        assert.equal(r.activeEffect, 'NONE', json(sourceProfile));
    }
});

test('contradiction: frozen inputs work, results are unchanged and inputs are not mutated', () => {
    const firings = [fire('c-a'), fire('c-b'), fire('c-c', 'tai_bach')];
    const declarations = [contradiction(), decl({ id: 'rel-bc', claims: ['c-b', 'c-c'], state: 'DISTINCT_CONTEXT', precedence: { winner: 'c-b', scope: { sourceProfile: 'profile-1' } } })];
    const options = { knownClaimIds: KNOWN, claims: CLAIMS, sourceProfile: 'profile-1' };
    const before = json([firings, declarations, options]);
    const plain = diagnoseCoFiring(firings, declarations, options);
    assert.equal(json([firings, declarations, options]), before);
    const frozen = diagnoseCoFiring(deepFreeze(clone(firings)), deepFreeze(clone(declarations)), deepFreeze({ ...clone(options), knownClaimIds: new Set(KNOWN) }));
    assert.deepEqual(frozen, plain);
    assert.equal(validateRelationDeclaration(deepFreeze(contradiction()), { knownClaimIds: Object.freeze(new Set(KNOWN)) }).ok, true);
    plain[0].reasons.push('forged'); plain.length = 0;
    assert.deepEqual(diagnoseCoFiring(firings, declarations, options), frozen, 'results are fresh objects');
});

test('contradiction: resource bounds. The firing cap and quadratic pair space stay fast', () => {
    const ids = Array.from({ length: MAX_FIRINGS }, (_, i) => `c${String(i).padStart(2, '0')}`);
    const known = new Set([...ids, ...Array.from({ length: 20000 }, (_, i) => `other-${i}`)]);
    const declarations = [];
    for (let i = 0; i < ids.length; i += 1) {
        for (let j = i + 1; j < ids.length; j += 1) declarations.push(decl({ id: `rel-${ids[i]}-${ids[j]}`, claims: [ids[i], ids[j]], state: 'COMPLEMENTARY' }));
    }
    assert.equal(declarations.length, 2016);
    const firings = ids.map((claimId) => fire(claimId));
    const out = within('64 firings, 2016 declarations', () => diagnoseCoFiring(firings, declarations, { knownClaimIds: known }));
    assert.equal(out.length, 2016);
    assert.equal(out.every((r) => r.activeEffect === 'NONE' && r.declarationId !== null), true);
    // Repeats of one claim collapse; the cap is on entries, so 65 duplicates are refused even though only one claim fires.
    assert.throws(() => diagnoseCoFiring(Array.from({ length: 65 }, () => fire(ids[0])), [], { knownClaimIds: known }), RangeError);
    const huge = { version: 'claim-relations-proposed/v1', status: 'proposed_inactive', declarations: [], claimFormationCandidates: [], claimClauseCandidates: [], notEncoded: [] };
    let deep = []; for (let i = 0; i < 3000; i += 1) deep = [deep];
    huge.notEncoded = Array.from({ length: 5000 }, (_, i) => ({ candidateRef: `C${i}`, reason: 'x', pairs: deep }));
    const checked = within('5000 notEncoded records', () => validateProposedRelations(huge, { knownClaimIds: KNOWN }));
    assert.equal(checked.ok, false);
    const cyclicDoc = { version: 'claim-relations-proposed/v1', status: 'proposed_inactive' };
    cyclicDoc.declarations = cyclicDoc; cyclicDoc.notEncoded = [cyclicDoc]; cyclicDoc.claimFormationCandidates = [cyclicDoc]; cyclicDoc.claimClauseCandidates = [];
    assert.equal(within('cyclic proposed doc', () => validateProposedRelations(cyclicDoc, { knownClaimIds: KNOWN })).ok, false);
});

// ============================================================ brightnessProfiles.js
const PROFILES = loadBrightnessProfiles();
const W2 = 'w2-iztro-juan2';
const SYNTHETIC_REVIEWERS = ['synthetic-fixture-a', 'synthetic-fixture-b'];
/** In-memory approval, pinned to version and content hash. FIXTURE ONLY: not a decision, never written to disk. */
function approvedCopy(profile, over = {}) {
    const p = clone(profile);
    p.approval = { status: 'approved', ref: 'SYNTHETIC_HARDENING_FIXTURE', decisionRef: 'Q-BR-04', reviewers: [...SYNTHETIC_REVIEWERS], version: p.version,
        contentSha256: createHash('sha256').update(canon(pickHashed(p))).digest('hex'), covers: (p.inferences ?? []).map((x) => x.id), ...over };
    return p;
}
const HASHED = ['profileId', 'version', 'kind', 'source', 'gradeVocabulary', 'normalisation', 'starIdentity', 'inferences', 'cells'];
const pickHashed = (p) => Object.fromEntries(HASHED.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v !== null && typeof v === 'object'
    ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}` : JSON.stringify(v));
const APPROVED_W2 = approvedCopy(PROFILES[W2]);
const EDITION = { sourceId: PROFILES[W2].source.sourceId, editionId: PROFILES[W2].source.editionId };

/** A cohort chart and a plain DOCUMENTED (unfolded) W2 cell that the chart actually contains: a positive control. */
function brightnessFixture() {
    for (let i = 0; i < 200; i += 1) {
        const facts = factsForChart(chartAt(i));
        for (const palace of normalizedFacts(facts)?.palaces ?? []) {
            for (const star of palace.stars) {
                const cell = APPROVED_W2.cells[star.starId]?.[String(palace.branchId)];
                if (cell?.status === 'DOCUMENTED' && cell.foldedGrade === undefined) {
                    return { facts, star: star.starId, grade: cell.grade, branch: palace.branchId, target: palace.functionId };
                }
            }
        }
    }
    throw new Error('no documented W2 cell found in the first 200 cohort charts');
}
const BF = brightnessFixture();
const leaf = (over = {}) => ({ op: 'brightness_in', star: BF.star, grades: [BF.grade], ...over });
const evalWith = (profile, facts, over = {}) => {
    const o = { l: leaf(), expected: EDITION, id: W2, ...over };
    return evaluateBrightnessLeaf(o.id, o.l, facts, { profiles: { [o.id]: profile }, expected: o.expected });
};
const evalLeaf = (profile, over = {}) => evalWith(profile, BF.facts, over);

test('brightness: control. A pinned, approved, edition-matched profile resolves; the stored profile is unapproved', () => {
    assert.equal(PROFILES[W2].approval.status, 'unapproved');
    assert.deepEqual(approvalErrors(APPROVED_W2.approval), []);
    const r = evalLeaf(APPROVED_W2);
    assert.equal(r.result, 'MATCH');
    assert.equal(evalLeaf(PROFILES[W2]).result, U, 'the committed profile never serves a grade');
    assert.deepEqual(evalLeaf(PROFILES[W2]).reasons, ['PROFILE_NOT_APPROVED']);
});

test('brightness: missing, null and forged facts are INSUFFICIENT_FACTS and never MATCH', () => {
    for (const facts of [undefined, null, 'x', 5, [], {}, clone(BF.facts), JSON.parse(json(BF.facts)), Object.create(BF.facts), new Proxy(BF.facts, {}), adaptChartFacts({}), adaptChartFacts(null)]) {
        const r = evalWith(APPROVED_W2, facts);
        assert.equal(r.result, U);
        assert.deepEqual(r.reasons, ['INSUFFICIENT_FACTS']);
    }
    for (const call of [() => lookupBrightness(), () => lookupBrightness(undefined, undefined), () => lookupBrightness(null, null), () => lookupBrightness({}, {}),
        () => lookupBrightness({ profileId: W2 }, {}), () => lookupBrightness({ profileId: W2, starId: BF.star, branch: 1 }, { profiles: null })]) {
        const r = attempt(call);
        assert.equal(r.threw === undefined || r.threw === 'TypeError', true);
        if (r.value) { assert.equal(r.value.status, U); assert.equal(r.value.grade, null); }
    }
    const l = evaluateBrightnessLeaf(W2, leaf(), undefined, undefined);
    assert.equal(l.result, U);
    assert.equal(evaluateBrightnessLeaf(W2, leaf(), BF.facts).result, U);
    assert.equal(evaluateBrightnessLeaf(W2, leaf(), BF.facts, { profiles: [] }).result, U);
});

test('brightness: malformed leaves are INVALID_LEAF', () => {
    const cyc = leaf(); cyc.grades = [cyc];
    const getter = leaf(); Object.defineProperty(getter, 'grades', { get() { return [BF.grade]; }, enumerable: true });
    for (const l of [null, undefined, 5, 'x', [], {}, leaf({ op: 'brightness' }), leaf({ star: '' }), leaf({ star: 5 }), leaf({ grades: [] }), leaf({ grades: 'x' }), leaf({ grades: [''] }),
        leaf({ grades: [5] }), leaf({ target: '' }), leaf({ target: 5 }), leaf({ extra: 1 }), { op: 'brightness_in', star: BF.star }, { op: 'brightness_in', grades: [BF.grade] }, cyc]) {
        const r = attempt(() => evalLeaf(APPROVED_W2, { l }));
        assert.equal(r.threw, undefined);
        assert.deepEqual([r.value.result, r.value.reasons], [U, ['INVALID_LEAF']]);
    }
    assert.equal(evalLeaf(APPROVED_W2, { l: getter }).result, 'MATCH', 'a plain getter yields plain data; the leaf is still checked field by field');
});

test('brightness: a profile that does not match the clause edition is PROFILE_MISMATCH and gives no grade', () => {
    for (const expected of [{ sourceId: EDITION.sourceId, editionId: 'another-edition' }, { sourceId: 'another-source', editionId: EDITION.editionId },
        { sourceId: '', editionId: '' }, { sourceId: EDITION.sourceId }, { editionId: EDITION.editionId }, null, 'edition', 5, [], {}, { sourceId: 5, editionId: 6 }]) {
        const r = evalLeaf(APPROVED_W2, { expected });
        assert.deepEqual([r.result, r.reasons], [U, ['PROFILE_MISMATCH']], json(expected));
        const direct = lookupBrightness({ profileId: W2, starId: BF.star, branch: BF.branch, expected }, { profiles: { [W2]: APPROVED_W2 } });
        assert.deepEqual([direct.status, direct.grade, direct.reasons], [U, null, ['PROFILE_MISMATCH']]);
        assert.equal(direct.diagnosticGrade, undefined, 'a mismatched profile exposes no diagnostics either');
    }
    // No fallback to a sibling profile and a wrong version are both refused.
    const sibling = { [W2]: APPROVED_W2, other: approvedCopy(PROFILES['wqc-qing-ws2']) };
    assert.equal(evaluateBrightnessLeaf('other', leaf(), BF.facts, { profiles: sibling, expected: EDITION }).result, U);
    assert.equal(evaluateBrightnessLeaf('missing', leaf(), BF.facts, { profiles: sibling, expected: EDITION }).reasons[0], 'PROFILE_NOT_FOUND');
    assert.equal(lookupBrightness({ profileId: W2, starId: BF.star, branch: BF.branch, version: 99 }, { profiles: sibling }).reasons[0], 'PROFILE_VERSION_MISMATCH');
});

test('brightness: forged approval metadata is never usable', () => {
    const forged = {
        'string approval': 'approved', 'null approval': null, 'array approval': [], 'empty approval': {},
        'one reviewer': { ...APPROVED_W2.approval, reviewers: ['solo'] }, 'duplicate reviewers': { ...APPROVED_W2.approval, reviewers: ['same', 'same'] },
        'reviewers string': { ...APPROVED_W2.approval, reviewers: 'a,b' }, 'blank reviewer': { ...APPROVED_W2.approval, reviewers: ['a', ''] },
        'decisionRef lowercase': { ...APPROVED_W2.approval, decisionRef: 'q-br-04' }, 'decisionRef short': { ...APPROVED_W2.approval, decisionRef: 'Q-BR-4' },
        'decisionRef wrong family': { ...APPROVED_W2.approval, decisionRef: 'D-01' }, 'decisionRef null': { ...APPROVED_W2.approval, decisionRef: null },
        'no ref': { ...APPROVED_W2.approval, ref: null }, 'ref empty': { ...APPROVED_W2.approval, ref: '' }, 'bad status': { ...APPROVED_W2.approval, status: 'APPROVED' },
        'covers not array': { ...APPROVED_W2.approval, covers: 'INF-W2-FOLD-01' }, 'version string': { ...APPROVED_W2.approval, version: '1' },
        'version zero': { ...APPROVED_W2.approval, version: 0 }, 'hash short': { ...APPROVED_W2.approval, contentSha256: 'abc' },
        'hash uppercase': { ...APPROVED_W2.approval, contentSha256: APPROVED_W2.approval.contentSha256.toUpperCase() }
    };
    for (const [label, approval] of Object.entries(forged)) {
        const p = clone(APPROVED_W2); p.approval = approval;
        const r = attempt(() => evalLeaf(p));
        assert.equal(r.threw, undefined, label);
        assert.equal(r.value.result, U, label);
        assert.ok(['PROFILE_INVALID', 'PROFILE_NOT_APPROVED'].includes(r.value.reasons[0]), `${label}: ${r.value.reasons}`);
        const lookup = lookupBrightness({ profileId: W2, starId: BF.star, branch: BF.branch }, { profiles: { [W2]: p } });
        assert.deepEqual([lookup.status, lookup.grade], [U, null], label);
    }
    // Well-formed but pinned to something else: stale, not served.
    const staleHash = approvedCopy(PROFILES[W2], { contentSha256: 'f'.repeat(64) });
    const staleVersion = approvedCopy(PROFILES[W2], { version: 2 });
    for (const p of [staleHash, staleVersion]) assert.deepEqual(evalLeaf(p).reasons, ['APPROVAL_STALE']);
    const edited = approvedCopy(PROFILES[W2]);
    edited.cells[BF.star][String(BF.branch)].grade = 'changed-after-approval';
    assert.deepEqual(evalLeaf(edited).reasons, ['APPROVAL_STALE'], 'editing a cell after approval invalidates it');
    // The validator rejects what the lookup guards against.
    for (const [label, approval] of Object.entries(forged)) {
        const p = clone(APPROVED_W2); p.approval = approval;
        assert.notDeepEqual(validateBrightnessProfile(p), [], label);
    }
    assert.deepEqual(validateBrightnessProfile(APPROVED_W2), []);
});

test('brightness: invalid source identity and unusable profile structure are PROFILE_INVALID or EDITION_NOT_REGISTERED', () => {
    const mutate = (fn) => { const p = clone(APPROVED_W2); fn(p); return p; };
    const broken = {
        'source missing': mutate((p) => { delete p.source; }), 'source null': mutate((p) => { p.source = null; }), 'source string': mutate((p) => { p.source = 'src'; }),
        'registered string': mutate((p) => { p.source.registered = 'true'; }), 'cells missing': mutate((p) => { delete p.cells; }), 'cells array': mutate((p) => { p.cells = []; }),
        'kind unknown': mutate((p) => { p.kind = 'WIKI'; }), 'version float': mutate((p) => { p.version = 1.5; }), 'profileId number': mutate((p) => { p.profileId = 5; })
    };
    for (const [label, p] of Object.entries(broken)) {
        const r = attempt(() => evalLeaf(p));
        assert.equal(r.threw, undefined, label);
        assert.deepEqual([r.value.result, r.value.reasons[0]], [U, 'PROFILE_INVALID'], label);
    }
    const unregistered = approvedCopy(mutate((p) => { p.source.registered = false; p.approval = { status: 'unapproved' }; }));
    assert.deepEqual(evalLeaf(unregistered).reasons, ['EDITION_NOT_REGISTERED']);
    const nullEdition = approvedCopy(mutate((p) => { p.source.editionId = null; p.approval = { status: 'unapproved' }; }));
    assert.equal(evalLeaf(nullEdition).result, U);
    for (const profiles of [undefined, null, 'p', 5, [], new Map(), [null, 5, 'x', {}], { [W2]: null }, { [W2]: 'x' }, { [W2]: [] }]) {
        const r = attempt(() => evaluateBrightnessLeaf(W2, leaf(), BF.facts, { profiles, expected: EDITION }));
        assert.equal(r.threw, undefined, json(profiles));
        assert.equal(r.value.result, U);
    }
    // Prototype keys are not profile ids.
    for (const id of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
        assert.equal(evaluateBrightnessLeaf(id, leaf(), BF.facts, { profiles: {}, expected: EDITION }).result, U);
    }
});

test('brightness: cyclic or unhashable caller profiles are never current and never throw', () => {
    const cyclic = clone(APPROVED_W2);
    cyclic.cells[BF.star][String(BF.branch)].back = cyclic.cells;
    const r = attempt(() => evalLeaf(cyclic));
    assert.equal(r.threw, undefined);
    assert.deepEqual([r.value.result, r.value.reasons], [U, ['APPROVAL_STALE']]);
    assert.deepEqual(attempt(() => validateBrightnessProfile(cyclic)).value, ['profile must be acyclic plain JSON data']);
    let deep = {}; let cursor = deep;
    for (let i = 0; i < 150000; i += 1) { cursor.n = {}; cursor = cursor.n; }
    const deepProfile = clone(APPROVED_W2); deepProfile.normalisation = deep;
    within('deep profile lookup', () => assert.deepEqual(evalLeaf(deepProfile).reasons, ['APPROVAL_STALE']));
    assert.deepEqual(validateBrightnessProfile(deepProfile), ['profile must be acyclic plain JSON data']);
    for (const bad of [null, undefined, 5, 'x', [], {}]) assert.notDeepEqual(validateBrightnessProfile(bad), []);
});

test('brightness: frozen profiles, leaves and facts work and are not mutated; bounds hold', () => {
    const profiles = deepFreeze({ [W2]: clone(APPROVED_W2) });
    const l = deepFreeze(leaf());
    const expected = deepFreeze({ ...EDITION });
    const before = json([profiles, l, expected]);
    const frozen = evaluateBrightnessLeaf(W2, l, BF.facts, { profiles, expected });
    assert.deepEqual(frozen, evalLeaf(APPROVED_W2));
    assert.equal(json([profiles, l, expected]), before);
    frozen.reasons.push('forged');
    assert.deepEqual(evaluateBrightnessLeaf(W2, l, BF.facts, { profiles, expected }).reasons, []);
    assert.deepEqual(validateBrightnessProfile(profiles[W2]), []);
    within('2000 lookups', () => {
        for (let i = 0; i < 2000; i += 1) lookupBrightness({ profileId: W2, starId: BF.star, branch: (i % 12) + 1, expected }, { profiles });
    }, 6000);
    const many = Array.from({ length: 3000 }, (_, i) => ({ ...clone(APPROVED_W2), profileId: `filler-${i}` }));
    within('lookup in a 3000-profile list', () => evaluateBrightnessLeaf(W2, leaf(), BF.facts, { profiles: [...many, clone(APPROVED_W2)], expected }));
});

// ============================================================ diagnostics.js
const SCENARIOS = loadScenarios();
const SCENARIO_IDS = Object.keys(SCENARIOS);
const DIAG_CHART = chartAt(100);
const diag = (id, chart, over = {}) => runClaimDiagnostics(id, chart, { enabled: true, scenarios: SCENARIOS, profiles: PROFILES, ...over });

test('diagnostics: a missing, null or unusable chart is UNRESOLVED for every reading', () => {
    for (const id of SCENARIO_IDS) {
        for (const chart of [undefined, null, 'chart', 5, [], {}, { ok: true }, { ok: true, palaces: [] }, { ok: false, palaces: new Array(12) }]) {
            const r = attempt(() => diag(id, chart));
            assert.equal(r.threw, undefined, `${id} ${json(chart)}`);
            assert.equal(r.value.ok, true);
            assert.equal(r.value.baseline, null, 'no runtime baseline without a usable chart');
            assert.ok(r.value.records.length > 0);
            for (const rec of r.value.records) {
                assert.equal(rec.hypotheticalApplicability, U, `${id}/${rec.readingId}`);
                assert.equal(rec.comparison, U);
                assert.equal(rec.baselineEligible, null);
            }
        }
    }
    assert.deepEqual(diag('interp-no-such-claim', DIAG_CHART).errors, ['NO_SCENARIO']);
    for (const claimId of [undefined, null, 5, {}, [], '__proto__', 'constructor']) {
        const r = attempt(() => diag(claimId, DIAG_CHART));
        assert.equal(r.threw, undefined);
        assert.deepEqual([r.value.ok, r.value.records], [false, []]);
    }
});

test('diagnostics: the gate stays closed unless enabled is exactly true', () => {
    const trap = new Proxy({}, { get() { throw new Error('touched'); }, has() { throw new Error('touched'); }, ownKeys() { throw new Error('touched'); }, getOwnPropertyDescriptor() { throw new Error('touched'); } });
    for (const options of [undefined, null, 5, 'on', [], {}, { enabled: 'true' }, { enabled: 1 }, { enabled: {} }, { scenarios: SCENARIOS, profiles: PROFILES },
        Object.defineProperty({}, 'enabled', { get: () => true, enumerable: true }), Object.create({ enabled: true })]) {
        const r = runClaimDiagnostics(SCENARIO_IDS[0], trap, options);
        assert.deepEqual(r, { enabled: false, gate: 'internal-semantic-diagnostics/v1' });
    }
});

test('diagnostics: forged, cyclic and malformed scenarios are INVALID_SCENARIO with no records', () => {
    const id = SCENARIO_IDS[0];
    const mutate = (fn) => { const d = clone(SCENARIOS[id]); fn(d); return d; };
    const cyclicCondition = mutate((d) => { d.readings[0].condition = { op: 'and', items: [] }; d.readings[0].condition.items.push(d.readings[0].condition); });
    const cyclicQualifier = mutate((d) => { d.readings[0].qualifiers = [{ self: null }]; d.readings[0].qualifiers[0].self = d.readings[0].qualifiers; });
    let deepNode = { op: 'unresolved' }; for (let i = 0; i < 150000; i += 1) deepNode = { op: 'not', item: deepNode };
    const forgedApproval = mutate((d) => { d.readings[0].qualifiers = [{ id: 'q-forged', kind: 'EXCLUSION', condition: { op: 'unresolved' }, activation: 'approved', sourceRef: { sourceId: 's', locator: 'l' },
        approval: { decisionRef: 'D-01', reviewers: ['a', 'b'], evidenceTuple: [2000, 1, 1, 0, 1] } }]; });
    const bad = {
        'cyclic condition': cyclicCondition, 'cyclic qualifiers': cyclicQualifier, 'very deep condition': mutate((d) => { d.readings[0].condition = deepNode; }),
        'approved qualifier even with a valid approval': forgedApproval,
        'wrong label': mutate((d) => { d.label = 'APPROVED'; }), 'wrong schema': mutate((d) => { d.schemaVersion = 'semantic-scenario/v2'; }),
'edition source differs from sourceRef': mutate((d) => { d.sourceEdition.sourceId = 'another-source'; }),
        'sourceEdition missing': mutate((d) => { delete d.sourceEdition; }), 'sourceRef blank': mutate((d) => { d.sourceRef.sourceId = ' '; }),
        'sourceRef extra key': mutate((d) => { d.sourceRef.extra = 1; }), 'unknown palace': mutate((d) => { d.palace = 'not_a_palace'; }),
        'unknown composition': mutate((d) => { d.composition = 'WHATEVER'; }), 'reading not representable': mutate((d) => { d.readings[0].representable = false; }),
        'baseline names nothing': mutate((d) => { d.baselineReadingId = 'nope'; }), 'duplicate ids': mutate((d) => { d.readings.push(clone(d.readings[0])); }),
        'bad witness tuple': mutate((d) => { d.readings[0].witnesses.positive = ['not a tuple']; }), 'readings empty': mutate((d) => { d.readings = []; }),
        'extra key': mutate((d) => { d.extra = true; }), 'brightness profile without leaf': mutate((d) => { d.readings[0].brightnessProfile = 'w2-iztro-juan2'; })
    };
    for (const [label, doc] of Object.entries(bad)) {
        const v = attempt(() => validateScenario(doc));
        assert.equal(v.threw, undefined, `${label}: validateScenario must not throw`);
        assert.equal(v.value.ok, false, label);
        const r = attempt(() => diag(id, DIAG_CHART, { scenarios: { [id]: doc } }));
        assert.equal(r.threw, undefined, label);
        assert.equal(r.value.ok, false, label);
        assert.equal(r.value.errors[0], 'INVALID_SCENARIO', label);
        assert.deepEqual(r.value.records, [], label);
    }
    const renamed = clone(SCENARIOS[id]); renamed.claimId = 'interp-another-claim';
    assert.deepEqual(diag(id, DIAG_CHART, { scenarios: { [id]: renamed } }).errors[0], 'INVALID_SCENARIO', 'a scenario filed under another claim id is refused');
    for (const doc of [null, undefined, 5, 'x', [], {}]) assert.equal(validateScenario(doc).ok, false);
    for (const scenarios of [undefined, null, 'x', [], 5]) assert.deepEqual(diag(id, DIAG_CHART, { scenarios }).errors, ['NO_SCENARIO']);
    assert.deepEqual(validateScenario(SCENARIOS[id]), { ok: true, errors: [] }, 'control');
});

test('diagnostics: a profile of another edition, an unapproved profile or a forged approval never resolves a brightness leaf', () => {
    const gated = SCENARIO_IDS.filter((id) => SCENARIOS[id].readings.some((r) => r.brightnessProfile));
    assert.ok(gated.length >= 1);
    const id = gated[0];
    const edition = SCENARIOS[id].sourceEdition;
    // A reading may still fire from non-brightness parts (an inactive ALTERNATIVE_CASE with a NO_MATCH sibling, for
    // example), so the invariant is on the brightness leaf itself: it is never MATCH or NO_MATCH without a usable profile.
    const leafStatuses = (profiles, { step = 12 } = {}) => {
        const seen = { leaves: 0, codes: new Set() };
        for (let i = 0; i < 1152; i += step) {
            const r = diag(id, chartAt(i), { profiles });
            for (const rec of r.records.filter((x) => x.brightnessProfile)) {
                for (const e of rec.evaluatedConditions.filter((x) => x.op === 'brightness_in')) {
                    seen.leaves += 1;
                    assert.equal(e.status, U, `${rec.readingId} chart ${i} ${e.scope}`);
                }
                rec.reasonCodes.forEach((c) => seen.codes.add(c));
            }
        }
        return seen;
    };
    const real = leafStatuses(PROFILES);
    assert.ok(real.leaves > 0 && real.codes.has('PROFILE_NOT_APPROVED'), 'the brightness gate is reached with the unapproved profile');
    // An approved copy bound to another edition is a mismatch, not a fallback.
    const wrongEdition = approvedCopy(PROFILES[W2]);
    wrongEdition.source = { ...wrongEdition.source, editionId: `${edition.editionId}-other` };
    wrongEdition.approval.contentSha256 = createHash('sha256').update(canon(pickHashed(wrongEdition))).digest('hex');
    const mismatch = leafStatuses({ ...PROFILES, [W2]: wrongEdition });
    assert.ok(mismatch.leaves > 0 && mismatch.codes.has('PROFILE_MISMATCH'), 'the edition guard is reached');
    // Forged approvals (one reviewer, wrong decisionRef, string approval) are PROFILE_INVALID.
    for (const approval of ['approved', { ...APPROVED_W2.approval, reviewers: ['solo'] }, { ...APPROVED_W2.approval, decisionRef: 'D-01' }]) {
        const forged = clone(APPROVED_W2); forged.approval = approval;
        const seen = leafStatuses({ ...PROFILES, [W2]: forged }, { step: 48 });
        assert.ok(seen.leaves > 0 && seen.codes.has('PROFILE_INVALID'), json(approval));
    }
    // Control: the properly pinned approval, bound to the claim's own edition, does resolve some leaves.
    let resolved = 0;
    for (let i = 0; i < 1152 && resolved === 0; i += 12) {
        for (const rec of diag(id, chartAt(i), { profiles: { ...PROFILES, [W2]: APPROVED_W2 } }).records.filter((x) => x.brightnessProfile)) {
            resolved += rec.evaluatedConditions.filter((x) => x.op === 'brightness_in' && x.status !== U).length;
        }
    }
    assert.ok(resolved > 0, 'control: an approved profile of the right edition resolves leaves');
});

test('diagnostics: frozen inputs work, give identical records and are not mutated', () => {
    const chart = clone(DIAG_CHART);
    const before = json([chart, SCENARIOS, PROFILES]);
    const plain = SCENARIO_IDS.map((id) => diag(id, chart));
    const frozen = SCENARIO_IDS.map((id) => runClaimDiagnostics(id, deepFreeze(clone(chart)), { enabled: true, scenarios: deepFreeze(clone(SCENARIOS)), profiles: deepFreeze(clone(PROFILES)) }));
    assert.deepEqual(frozen, plain);
    assert.equal(json([chart, SCENARIOS, PROFILES]), before);
    plain[0].records.length = 0;
    assert.ok(diag(SCENARIO_IDS[0], chart).records.length > 0, 'results are fresh objects');
    assert.deepEqual(plain.map((r) => r.ok), SCENARIO_IDS.map(() => true));
});

test('diagnostics: resource bounds. All seven claims over a sample of charts finish within the budget', () => {
    within('7 claims x 48 charts', () => {
        for (let i = 0; i < 1152; i += 24) for (const id of SCENARIO_IDS) assert.equal(diag(id, chartAt(i)).ok, true);
    }, 30000);
    const id = SCENARIO_IDS[0];
    const wide = clone(SCENARIOS[id]);
    wide.readings[0].condition = { op: 'and', items: Array.from({ length: 50000 }, () => ({ op: 'unresolved' })) };
    const r = within('wide condition', () => diag(id, DIAG_CHART, { scenarios: { [id]: wide } }));
    assert.equal(r.records.length === 0 || r.records.every((x) => x.hypotheticalApplicability !== 'APPLIES' || x.readingId !== wide.readings[0].id), true);
    const reading = r.records.find((x) => x.readingId === wide.readings[0].id);
    if (reading) assert.equal(reading.baseStatus, U, 'an oversized tree is never evaluated');
});

// ============================================================ accidental public serialization
const SEMANTIC_FIELDS = [
    'hypotheticalApplicability', 'activeApplicability', 'perQualifier', 'evaluatedConditions', 'unresolvedOperands', 'alternativeNotes', 'baselineEligible',
    'baseStatus', 'readingId', 'brightnessProfile', 'reasonCodes', 'sharedPalaces', 'structuralState', 'declaredState', 'activeEffect', 'declarationId',
    'conditionStatus', 'qualifierId', 'diagnosticGrade', 'diagnosticStatus', 'diagnosticRawLabel', 'contentSha256', 'decisionRef', 'evidenceTuple'
];
const SEMANTIC_VALUES = [
    'internal-semantic-diagnostics/v1', 'semantic-condition/v1', 'semantic-scenario/v1', 'brightness-profile/v1', 'claim-relation/v1', 'claim-relations-proposed/v1',
    'EXPERIMENTAL_NOT_APPROVED', 'NO_FORMATION_EDGE_TYPE', 'approved_contradiction_active', 'same_palace_cofire', 'different_palace_cofire', 'no_declaration',
    'PROFILE_MISMATCH', 'PROFILE_UNVERIFIED', 'PROFILE_NOT_APPROVED', 'PROFILE_INVALID', 'APPROVAL_STALE', 'FOLD_NOT_APPROVED', 'EDITION_NOT_REGISTERED', 'INSUFFICIENT_FACTS',
    'RESOLVER_ERROR', 'RESOLVER_INVALID_RESULT', 'EVALUATOR_ERROR', 'EVALUATOR_BAD_RESULT', 'INVALID_QUALIFIER', 'INVALID_BASE_STATUS', 'UNSUPPORTED_OPERAND', 'BASELINE_UNAVAILABLE',
    'RUNTIME_GATE_NOT_MET', 'NON_CONDITION_GATE_FAILED', 'EXCLUDED_UNDER_AMBIGUITY', 'ALTERNATIVE_APPLIES', 'NOT_REPRESENTABLE', 'TREE_LIMIT', 'BLOCKED_OPERATOR', 'host_stars', 'brightness_in',
    'Q-BR-', 'w2-iztro-juan2', 'wqc-qing-ws2', 'rt-engine-convention'
];

test('public output: running every semantic module on cohort charts leaks no semantic field, gate id or reason code', () => {
    const publicTexts = [];
    const internalHashes = [];
    for (let i = 0; i < 1152; i += 6) {
        const chart = chartAt(i);
        const snap = () => {
            const internal = interpretChart(chart, { includeInternal: true });
            return { internal, public: publicAnalysis(internal), plain: interpretChart(chart) };
        };
        const before = snap();
        const beforeText = json([before.public, before.plain]);
        // Exercise every module on the same chart and on forged variants, then re-serialize the public views.
        for (const id of SCENARIO_IDS) diag(id, chart);
        const facts = factsForChart(chart);
        evaluateSemanticCondition(HOST_LEAF, facts);
        evaluateSemanticCondition(HOST_LEAF, {});
        applyQualifiers(M, [qualifier()], facts, { evaluate: (node, f, ctx) => evaluateSemanticCondition(node, f, ctx) });
        diagnoseCoFiring([fire('c-a'), fire('c-b')], [contradiction()], { knownClaimIds: KNOWN, claims: CLAIMS });
        lookupBrightness({ profileId: W2, starId: BF.star, branch: 1, expected: EDITION }, { profiles: PROFILES });
        const after = snap();
        const afterText = json([after.public, after.plain]);
        assert.equal(afterText, beforeText, `public views of chart ${i} are unchanged by running the semantic modules`);
        publicTexts.push(afterText);
        internalHashes.push(createHash('sha256').update(json(before.internal) === json(after.internal) ? 'same' : 'different').digest('hex'));
        assert.equal(Object.hasOwn(chart, 'semantic'), false);
    }
    assert.equal(new Set(internalHashes).size, 1, 'the internal analysis is also unchanged');
    const text = publicTexts.join('\n');
    assert.ok(text.length > 100000, 'a substantial public body was inspected');
    for (const field of SEMANTIC_FIELDS) assert.equal(text.includes(`"${field}"`), false, `public output carries the semantic field ${field}`);
    for (const value of SEMANTIC_VALUES) assert.equal(text.includes(value), false, `public output carries ${value}`);
    for (const withheld of ['"prose":null', '"publicInterpretationReleased":false', '"availabilityStatus":"insufficient_evidence"']) {
        assert.ok(text.includes(withheld), `control: public output still carries ${withheld}`);
    }
});

test('public output: semantic results are plain data that never alias a chart or analysis object', () => {
    const chart = chartAt(300);
    const internal = interpretChart(chart, { includeInternal: true });
    const snapshot = json(internal);
    const publicBefore = json(publicAnalysis(internal));
    const records = diag(SCENARIO_IDS[1], chart).records;
    for (const rec of records) {
        rec.unresolvedOperands.push('forged'); rec.evaluatedConditions.length = 0; rec.reasonCodes.push('forged'); rec.qualifiers.length = 0;
    }
    assert.equal(json(internal), snapshot, 'editing diagnostics results cannot reach the analysis');
    assert.equal(json(publicAnalysis(internal)), publicBefore);
    assert.equal(json(interpretChart(chart, { includeInternal: true })), snapshot);
    assert.ok(types_isPlainTree(records), 'diagnostics records are JSON-serializable plain data');
});

function types_isPlainTree(value) {
    try { return JSON.stringify(JSON.parse(JSON.stringify(value))) === JSON.stringify(value); } catch { return false; }
}
