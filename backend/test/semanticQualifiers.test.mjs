import test from 'node:test';
import assert from 'node:assert/strict';
import { QUALIFIER_KINDS, validateQualifier, applyQualifiers } from '../src/knowledge/semantics/qualifiers.js';

// Stub evaluator over literal leaves: {op:'lit', value:'MATCH'|'NO_MATCH'|'UNRESOLVED'}.
const evaluate = (node) => {
  if (node && node.op === 'lit') return { status: node.value };
  throw new Error('stub: unsupported node');
};
const opts = { evaluate };
const lit = (value) => ({ op: 'lit', value });
const SRC = { sourceId: 'src-1', locator: 'p1#a' };
const APPROVAL = { decisionRef: 'D-07', reviewers: ['reviewer-a', 'reviewer-b'], evidenceTuple: [1984, 3, 15, 12, -1] };

const q = (id, kind, cond, activation = 'inactive', extra = {}) => ({
  id, kind, condition: lit(cond), activation,
  sourceRef: { ...SRC },
  ...(activation === 'approved' ? { approval: { ...APPROVAL } } : {}),
  ...extra,
});
const run = (base, qs) => applyQualifiers(base, qs, {}, opts);

test('kinds are the six contract kinds', () => {
  assert.deepEqual([...QUALIFIER_KINDS], ['MANDATORY_CONDITION', 'OPTIONAL_INTENSIFIER', 'EXCLUSION', 'ALTERNATIVE_CASE', 'CONTEXTUAL_NOTE', 'SOURCE_AMBIGUITY']);
});

// Literal decision table for a base of MATCH, single qualifier.
// [kind, condition status] -> [effect, applicability when considered]
const TABLE = [
  ['MANDATORY_CONDITION', 'MATCH', 'SATISFIED', 'APPLIES'],
  ['MANDATORY_CONDITION', 'NO_MATCH', 'EXCLUDES', 'EXCLUDED'],
  ['MANDATORY_CONDITION', 'UNRESOLVED', 'UNRESOLVED', 'UNRESOLVED'],
  ['EXCLUSION', 'MATCH', 'EXCLUDES', 'EXCLUDED'],
  ['EXCLUSION', 'NO_MATCH', 'NONE', 'APPLIES'],
  ['EXCLUSION', 'UNRESOLVED', 'UNRESOLVED', 'UNRESOLVED'],
  ['OPTIONAL_INTENSIFIER', 'MATCH', 'INTENSIFIES', 'APPLIES'],
  ['OPTIONAL_INTENSIFIER', 'NO_MATCH', 'NONE', 'APPLIES'],
  ['OPTIONAL_INTENSIFIER', 'UNRESOLVED', 'NONE', 'APPLIES'],
  ['CONTEXTUAL_NOTE', 'MATCH', 'NOTE', 'APPLIES'],
  ['CONTEXTUAL_NOTE', 'NO_MATCH', 'NOTE', 'APPLIES'],
  ['CONTEXTUAL_NOTE', 'UNRESOLVED', 'NOTE', 'APPLIES'],
  ['ALTERNATIVE_CASE', 'MATCH', 'ALTERNATIVE_APPLIES', 'UNRESOLVED'],
  ['ALTERNATIVE_CASE', 'NO_MATCH', 'NONE', 'APPLIES'],
  ['ALTERNATIVE_CASE', 'UNRESOLVED', 'UNRESOLVED', 'UNRESOLVED'],
  ['SOURCE_AMBIGUITY', 'MATCH', 'AMBIGUOUS', 'UNRESOLVED'],
  ['SOURCE_AMBIGUITY', 'NO_MATCH', 'AMBIGUOUS', 'UNRESOLVED'],
  ['SOURCE_AMBIGUITY', 'UNRESOLVED', 'AMBIGUOUS', 'UNRESOLVED'],
];

for (const [kind, cond, effect, applicability] of TABLE) {
  test(`table: ${kind} x ${cond}: inactive affects hypothetical only`, () => {
    const r = run('MATCH', [q('a', kind, cond, 'inactive')]);
    assert.equal(r.activeApplicability, 'APPLIES');
    assert.equal(r.hypotheticalApplicability, applicability);
    assert.deepEqual(r.perQualifier, [{ id: 'a', kind, activation: 'inactive', conditionStatus: cond, effect }]);
  });
  test(`table: ${kind} x ${cond}: approved affects both views`, () => {
    const r = run('MATCH', [q('a', kind, cond, 'approved')]);
    assert.equal(r.activeApplicability, applicability);
    assert.equal(r.hypotheticalApplicability, applicability);
    assert.deepEqual(r.perQualifier, [{ id: 'a', kind, activation: 'approved', conditionStatus: cond, effect }]);
  });
}

test('base NO_MATCH -> NOT_APPLICABLE regardless of qualifiers', () => {
  for (const [kind, cond] of TABLE.map((t) => [t[0], t[1]])) {
    const r = run('NO_MATCH', [q('a', kind, cond, 'approved')]);
    assert.equal(r.activeApplicability, 'NOT_APPLICABLE');
    assert.equal(r.hypotheticalApplicability, 'NOT_APPLICABLE');
  }
});

test('base UNRESOLVED -> UNRESOLVED regardless of qualifiers (even a determinate exclusion)', () => {
  const r = run('UNRESOLVED', [q('a', 'EXCLUSION', 'MATCH', 'approved'), q('b', 'MANDATORY_CONDITION', 'NO_MATCH', 'approved')]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.equal(r.hypotheticalApplicability, 'UNRESOLVED');
});

test('with no approved qualifiers activeApplicability equals the base mapping (today\'s data)', () => {
  const expected = { MATCH: 'APPLIES', NO_MATCH: 'NOT_APPLICABLE', UNRESOLVED: 'UNRESOLVED' };
  const inactiveSet = [
    q('a', 'EXCLUSION', 'MATCH'), q('b', 'MANDATORY_CONDITION', 'NO_MATCH'), q('c', 'SOURCE_AMBIGUITY', 'MATCH'),
    q('d', 'ALTERNATIVE_CASE', 'MATCH'), q('e', 'OPTIONAL_INTENSIFIER', 'MATCH'), q('f', 'CONTEXTUAL_NOTE', 'MATCH'),
  ];
  for (const base of ['MATCH', 'NO_MATCH', 'UNRESOLVED']) {
    assert.equal(run(base, []).activeApplicability, expected[base]);
    assert.equal(run(base, undefined).activeApplicability, expected[base]);
    assert.equal(run(base, inactiveSet).activeApplicability, expected[base]);
  }
  assert.equal(run('MATCH', []).hypotheticalApplicability, 'APPLIES');
  assert.equal(run('MATCH', inactiveSet).hypotheticalApplicability, 'EXCLUDED');
});

test('ALTERNATIVE_CASE precedence metadata (source-scoped)', () => {
  const over = q('a', 'ALTERNATIVE_CASE', 'MATCH', 'approved', { precedence: { decision: 'ALTERNATIVE_OVERRIDES', sourceId: 'src-1' } });
  const base = q('a', 'ALTERNATIVE_CASE', 'MATCH', 'approved', { precedence: { decision: 'BASE_PREVAILS', sourceId: 'src-1' } });
  const foreign = q('a', 'ALTERNATIVE_CASE', 'MATCH', 'approved', { precedence: { decision: 'ALTERNATIVE_OVERRIDES', sourceId: 'src-2' } });
  assert.equal(run('MATCH', [over]).activeApplicability, 'EXCLUDED');
  assert.equal(run('MATCH', [over]).perQualifier[0].effect, 'ALTERNATIVE_APPLIES');
  assert.equal(run('MATCH', [base]).activeApplicability, 'APPLIES');
  assert.equal(run('MATCH', [base]).perQualifier[0].effect, 'ALTERNATIVE_APPLIES');
  // Precedence from a different source is invalid -> fail closed.
  assert.equal(run('MATCH', [foreign]).activeApplicability, 'UNRESOLVED');
  assert.equal(run('MATCH', [foreign]).perQualifier[0].effect, 'INVALID');
  // Alternative not matching: precedence irrelevant.
  assert.equal(run('MATCH', [{ ...over, condition: lit('NO_MATCH') }]).activeApplicability, 'APPLIES');
  assert.equal(run('MATCH', [{ ...over, condition: lit('UNRESOLVED') }]).activeApplicability, 'UNRESOLVED');
});

test('mixed: determinate EXCLUDED wins over UNRESOLVED', () => {
  const r = run('MATCH', [
    q('a', 'EXCLUSION', 'UNRESOLVED', 'approved'),
    q('b', 'MANDATORY_CONDITION', 'NO_MATCH', 'approved'),
    q('c', 'SOURCE_AMBIGUITY', 'MATCH', 'approved'),
  ]);
  assert.equal(r.activeApplicability, 'EXCLUDED');
});

test('mixed: unresolved exclusion alone does not exclude', () => {
  const r = run('MATCH', [q('a', 'EXCLUSION', 'UNRESOLVED', 'approved'), q('b', 'OPTIONAL_INTENSIFIER', 'MATCH', 'approved')]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
});

test('mixed: intensifier and note never change applicability', () => {
  const r = run('MATCH', [q('a', 'OPTIONAL_INTENSIFIER', 'MATCH', 'approved'), q('b', 'CONTEXTUAL_NOTE', 'MATCH', 'approved'), q('c', 'EXCLUSION', 'NO_MATCH', 'approved')]);
  assert.equal(r.activeApplicability, 'APPLIES');
  assert.deepEqual(r.perQualifier.map((p) => p.effect), ['INTENSIFIES', 'NOTE', 'NONE']);
});

test('mixed: approved clean + inactive excluding -> active APPLIES, hypothetical EXCLUDED', () => {
  const r = run('MATCH', [q('a', 'MANDATORY_CONDITION', 'MATCH', 'approved'), q('b', 'EXCLUSION', 'MATCH', 'inactive')]);
  assert.equal(r.activeApplicability, 'APPLIES');
  assert.equal(r.hypotheticalApplicability, 'EXCLUDED');
});

test('mixed: perQualifier keeps input order and reasons are attributed by view', () => {
  const r = run('MATCH', [q('z', 'EXCLUSION', 'MATCH', 'inactive'), q('y', 'SOURCE_AMBIGUITY', 'MATCH', 'approved')]);
  assert.deepEqual(r.perQualifier.map((p) => p.id), ['z', 'y']);
  assert.deepEqual(r.reasons, [
    { view: 'active', code: 'SOURCE_AMBIGUITY_UNRESOLVED', qualifierId: 'y' },
    { view: 'hypothetical', code: 'EXCLUSION_EXCLUDES', qualifierId: 'z' },
    { view: 'hypothetical', code: 'SOURCE_AMBIGUITY_UNRESOLVED', qualifierId: 'y' },
    { view: 'hypothetical', code: 'EXCLUDED_UNDER_AMBIGUITY', qualifierId: null, ambiguityQualifierIds: ['y'] },
  ]);
});

// Validation
test('validateQualifier accepts valid inactive and approved', () => {
  assert.deepEqual(validateQualifier(q('a', 'EXCLUSION', 'MATCH')), { ok: true, errors: [] });
  assert.deepEqual(validateQualifier(q('a', 'EXCLUSION', 'MATCH', 'approved', { note: 'n' })), { ok: true, errors: [] });
});

test('validateQualifier accepts optional contract fields and a null-condition note', () => {
  const full = q('a', 'EXCLUSION', 'MATCH', 'approved', {
    direction: 'OPPOSITE', clauseRef: { spanFile: 'span.txt', anchor: '不旺' }, ambiguityRefs: ['A1', 'A3'],
    approval: { decisionRef: 'Q-BR-12', reviewers: ['a', 'b', 'c'], evidenceTuple: [1984, 2, 15, 18, 1] },
  });
  assert.deepEqual(validateQualifier(full), { ok: true, errors: [] });
  assert.deepEqual(validateQualifier(q('a', 'OPTIONAL_INTENSIFIER', 'MATCH', 'inactive', { direction: 'SAME' })), { ok: true, errors: [] });
  for (const ref of ['D-01', 'X-12', 'Q-BR-03']) {
    assert.equal(validateQualifier(q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, decisionRef: ref } })).ok, true, ref);
  }
  const note = { ...q('n', 'CONTEXTUAL_NOTE', 'MATCH'), condition: null };
  assert.deepEqual(validateQualifier(note), { ok: true, errors: [] });
  const r = run('MATCH', [note, { ...note, id: 'n2', activation: 'approved', approval: { ...APPROVAL } }]);
  assert.equal(r.activeApplicability, 'APPLIES');
  assert.deepEqual(r.perQualifier.map((p) => [p.conditionStatus, p.effect]), [['NOT_EVALUATED', 'NOTE'], ['NOT_EVALUATED', 'NOTE']]);
});

test('EXCLUDED_UNDER_AMBIGUITY is reported distinctly; plain exclusion has no such code', () => {
  const plain = run('MATCH', [q('e', 'EXCLUSION', 'MATCH', 'approved')]);
  assert.equal(plain.activeApplicability, 'EXCLUDED');
  assert.ok(!plain.reasons.some((x) => x.code === 'EXCLUDED_UNDER_AMBIGUITY'));
  const mixed = run('MATCH', [q('e', 'EXCLUSION', 'MATCH', 'approved'), q('s', 'SOURCE_AMBIGUITY', 'MATCH', 'inactive')]);
  // Active view has no ambiguity: plain EXCLUDED. Hypothetical view: still not APPLIES, flagged.
  assert.equal(mixed.activeApplicability, 'EXCLUDED');
  assert.equal(mixed.hypotheticalApplicability, 'EXCLUDED');
  assert.deepEqual(mixed.reasons.filter((x) => x.code === 'EXCLUDED_UNDER_AMBIGUITY'),
    [{ view: 'hypothetical', code: 'EXCLUDED_UNDER_AMBIGUITY', qualifierId: null, ambiguityQualifierIds: ['s'] }]);
  const bothApproved = run('MATCH', [q('e', 'EXCLUSION', 'MATCH', 'approved'), q('s', 'SOURCE_AMBIGUITY', 'MATCH', 'approved')]);
  assert.equal(bothApproved.reasons.filter((x) => x.code === 'EXCLUDED_UNDER_AMBIGUITY').length, 2);
  // Unresolved exclusion + ambiguity is not an exclusion at all.
  const unres = run('MATCH', [q('e', 'EXCLUSION', 'UNRESOLVED', 'approved'), q('s', 'SOURCE_AMBIGUITY', 'MATCH', 'approved')]);
  assert.equal(unres.activeApplicability, 'UNRESOLVED');
  assert.ok(!unres.reasons.some((x) => x.code === 'EXCLUDED_UNDER_AMBIGUITY'));
});

test('validateQualifier rejects bad shapes', () => {
  const good = q('a', 'EXCLUSION', 'MATCH');
  const bad = [
    null, 'x', [], {},
    { ...good, extra: 1 },
    { ...good, kind: 'NOPE' },
    { ...good, id: '' },
    { ...good, condition: undefined },
    { ...good, condition: 'MATCH' },
    { ...good, activation: 'maybe' },
    { ...good, sourceRef: undefined },
    { ...good, sourceRef: { sourceId: 's' } },
    { ...good, sourceRef: { sourceId: 's', locator: 'l', x: 1 } },
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: undefined }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: 'D-07' }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, extra: 1 } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, decisionRef: 'decision/x.json' } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, decisionRef: 'D-7' } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, reviewers: ['only-one'] } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, reviewers: ['same', 'same'] } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, reviewers: ['a', ''] } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, evidenceTuple: [1984, 3, 15, 12] } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, evidenceTuple: [1984, 3, 15, 12, 0] } }),
    q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { decisionRef: 'D-07', reviewers: ['a', 'b'] } }),
    { ...good, approval: { ...APPROVAL } },
    { ...good, approvalRef: 'x' },
    { ...good, direction: 'sideways' },
    { ...good, clauseRef: { spanFile: 'f.txt' } },
    { ...good, clauseRef: { spanFile: 'f.txt', anchor: '12345' } },
    { ...good, clauseRef: { spanFile: 'f.txt', anchor: '不旺', x: 1 } },
    { ...good, ambiguityRefs: 'A1' },
    { ...good, ambiguityRefs: ['A1', 'A1'] },
    { ...good, ambiguityRefs: [''] },
    q('a', 'OPTIONAL_INTENSIFIER', 'MATCH', 'inactive', { direction: 'OPPOSITE' }),
    { ...q('a', 'EXCLUSION', 'MATCH'), condition: null },
    { ...q('a', 'OPTIONAL_INTENSIFIER', 'MATCH'), condition: null },
    { ...good, note: 5 },
    { ...good, precedence: { decision: 'BASE_PREVAILS', sourceId: 'src-1' } },
    q('a', 'ALTERNATIVE_CASE', 'MATCH', 'inactive', { precedence: { decision: 'X', sourceId: 'src-1' } }),
    q('a', 'ALTERNATIVE_CASE', 'MATCH', 'inactive', { precedence: { decision: 'BASE_PREVAILS', sourceId: 'other' } }),
  ];
  for (const b of bad) {
    const v = validateQualifier(b);
    assert.equal(v.ok, false, JSON.stringify(b));
    assert.ok(v.errors.length > 0);
  }
});

test('invalid approved qualifier fails closed in both views', () => {
  const r = run('MATCH', [q('a', 'EXCLUSION', 'NO_MATCH', 'approved', { approval: { ...APPROVAL, reviewers: ['solo'] } })]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.equal(r.hypotheticalApplicability, 'UNRESOLVED');
  assert.deepEqual(r.perQualifier, [{ id: 'a', kind: 'EXCLUSION', activation: 'approved', conditionStatus: 'NOT_EVALUATED', effect: 'INVALID' }]);
  assert.ok(r.reasons.some((x) => x.code === 'INVALID_QUALIFIER' && x.view === 'active'));
});

test('invalid self-declared inactive qualifier taints hypothetical only', () => {
  const noSource = q('a', 'EXCLUSION', 'MATCH');
  delete noSource.sourceRef;
  const r = run('MATCH', [noSource]);
  assert.equal(r.activeApplicability, 'APPLIES');
  assert.equal(r.hypotheticalApplicability, 'UNRESOLVED');
  assert.deepEqual(r.reasons, [{ view: 'hypothetical', code: 'INVALID_QUALIFIER', qualifierId: 'a' }]);
});

test('unreadable/non-object qualifier taints both views; never silently ignored', () => {
  for (const bad of [null, 'x', 7, [], { kind: 'EXCLUSION' }]) {
    const r = run('MATCH', [bad]);
    assert.equal(r.activeApplicability, 'UNRESOLVED');
    assert.equal(r.hypotheticalApplicability, 'UNRESOLVED');
    assert.equal(r.perQualifier.length, 1);
    assert.equal(r.perQualifier[0].effect, 'INVALID');
  }
});

test('invalid qualifier is reported but does not override NO_MATCH base', () => {
  const r = run('NO_MATCH', [null]);
  assert.equal(r.activeApplicability, 'NOT_APPLICABLE');
  assert.ok(r.reasons.some((x) => x.code === 'INVALID_QUALIFIER'));
});

test('duplicate ids are invalid', () => {
  const r = run('MATCH', [q('a', 'CONTEXTUAL_NOTE', 'MATCH', 'approved'), q('a', 'CONTEXTUAL_NOTE', 'MATCH', 'approved')]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.deepEqual(r.perQualifier.map((p) => p.effect), ['INVALID', 'INVALID']);
});

test('non-array qualifiers and bad base status fail closed', () => {
  const r = run('MATCH', { not: 'array' });
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.equal(r.reasons[0].code, 'INVALID_QUALIFIER');
  const b = run('MAYBE', []);
  assert.equal(b.activeApplicability, 'UNRESOLVED');
  assert.equal(b.hypotheticalApplicability, 'UNRESOLVED');
  assert.equal(b.reasons[0].code, 'INVALID_BASE_STATUS');
});

test('evaluator failures fail closed as UNRESOLVED', () => {
  const approved = (id, kind) => q(id, kind, 'MATCH', 'approved');
  const throwing = applyQualifiers('MATCH', [approved('a', 'EXCLUSION')], {}, { evaluate: () => { throw new Error('boom'); } });
  assert.equal(throwing.activeApplicability, 'UNRESOLVED');
  assert.equal(throwing.perQualifier[0].conditionStatus, 'UNRESOLVED');
  assert.ok(throwing.reasons.some((x) => x.code === 'EVALUATOR_ERROR'));
  const garbage = applyQualifiers('MATCH', [approved('a', 'EXCLUSION')], {}, { evaluate: () => ({ status: 'SATISFIED' }) });
  assert.equal(garbage.activeApplicability, 'UNRESOLVED');
  assert.ok(garbage.reasons.some((x) => x.code === 'EVALUATOR_BAD_RESULT'));
  const none = applyQualifiers('MATCH', [approved('a', 'EXCLUSION')], {}, {});
  assert.equal(none.activeApplicability, 'UNRESOLVED');
  assert.ok(none.reasons.some((x) => x.code === 'NO_EVALUATOR'));
  // No qualifiers: evaluator not needed.
  assert.equal(applyQualifiers('MATCH', [], {}, {}).activeApplicability, 'APPLIES');
});

test('evaluator receives (condition, facts, ctx)', () => {
  const calls = [];
  const facts = { f: 1 };
  applyQualifiers('MATCH', [q('a', 'EXCLUSION', 'MATCH')], facts, { evaluate: (n, f, c) => { calls.push([n, f, c]); return { status: 'NO_MATCH' }; }, ctx: { k: 1 } });
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0][0], lit('MATCH'));
  assert.equal(calls[0][1], facts);
  assert.deepEqual(calls[0][2], { k: 1 });
});

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

test('pure: no mutation of inputs, deterministic, results are fresh objects', () => {
  const qs = deepFreeze([q('a', 'EXCLUSION', 'MATCH', 'approved'), q('b', 'ALTERNATIVE_CASE', 'MATCH', 'inactive', { precedence: { decision: 'BASE_PREVAILS', sourceId: 'src-1' } }), null]);
  const facts = deepFreeze({ x: [1, 2] });
  const snapshot = structuredClone(qs);
  const r1 = applyQualifiers('MATCH', qs, facts, opts);
  const r2 = applyQualifiers('MATCH', qs, facts, opts);
  assert.deepEqual(r1, r2);
  assert.deepEqual(qs, snapshot);
  assert.notEqual(r1.perQualifier, r2.perQualifier);
  r1.perQualifier.push('x');
  assert.equal(r2.perQualifier.length, 3);
  assert.doesNotThrow(() => validateQualifier(qs[0]));
});

// Snapshot-first: live objects are never trusted
function flipping(obj, key, first, then) {
  let reads = 0;
  Object.defineProperty(obj, key, { enumerable: true, configurable: true, get() { reads += 1; return reads === 1 ? first : then; } });
  return obj;
}

test('activation getter that flips approved->inactive cannot yield active APPLIES', () => {
  const e = flipping(q('e', 'EXCLUSION', 'MATCH', 'approved'), 'activation', 'approved', 'inactive');
  const r = run('MATCH', [e]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.equal(r.hypotheticalApplicability, 'UNRESOLVED');
  assert.deepEqual(r.perQualifier, [{ id: null, kind: null, activation: null, conditionStatus: 'NOT_EVALUATED', effect: 'INVALID' }]);
  assert.ok(r.reasons.some((x) => x.view === 'active' && x.code === 'INVALID_QUALIFIER'));
  assert.equal(validateQualifier(e).ok, false);
});

test('kind getter flip is rejected, not trusted', () => {
  const e = flipping(q('e', 'EXCLUSION', 'MATCH', 'approved'), 'kind', 'EXCLUSION', 'CONTEXTUAL_NOTE');
  const r = run('MATCH', [e]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.equal(r.perQualifier[0].effect, 'INVALID');
});

test('accessors in nested data (sourceRef, approval, condition) are rejected', () => {
  const a = q('a', 'EXCLUSION', 'MATCH', 'approved');
  Object.defineProperty(a.sourceRef, 'sourceId', { enumerable: true, get: () => 'src-1' });
  const b = q('b', 'EXCLUSION', 'MATCH', 'approved');
  Object.defineProperty(b.approval, 'decisionRef', { enumerable: true, get: () => 'D-07' });
  const c = q('c', 'EXCLUSION', 'MATCH', 'approved');
  Object.defineProperty(c.condition, 'value', { enumerable: true, get: () => 'NO_MATCH' });
  for (const bad of [a, b, c]) {
    assert.equal(validateQualifier(bad).ok, false);
    assert.equal(run('MATCH', [bad]).activeApplicability, 'UNRESOLVED');
  }
});

test('Proxy qualifiers (and nested Proxies) are rejected without invoking traps', () => {
  let trapped = 0;
  const handler = new Proxy({}, { get: () => () => { trapped += 1; } });
  const p = new Proxy(q('p', 'EXCLUSION', 'MATCH', 'approved'), handler);
  const nested = q('n', 'EXCLUSION', 'MATCH', 'approved');
  nested.sourceRef = new Proxy({ ...SRC }, {});
  assert.equal(validateQualifier(p).ok, false);
  assert.equal(validateQualifier(nested).ok, false);
  const r = run('MATCH', [p, nested]);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.deepEqual(r.perQualifier.map((x) => x.effect), ['INVALID', 'INVALID']);
  assert.equal(trapped, 0);
  // A Proxy as the qualifiers list is not a valid list.
  const listProxy = run('MATCH', new Proxy([q('a', 'EXCLUSION', 'NO_MATCH', 'approved')], {}));
  assert.equal(listProxy.activeApplicability, 'UNRESOLVED');
  assert.equal(listProxy.reasons[0].code, 'INVALID_QUALIFIER');
});

test('sparse arrays: holes are invalid entries, never a TypeError', () => {
  const sparse = [q('a', 'CONTEXTUAL_NOTE', 'MATCH', 'approved')];
  sparse[2] = q('b', 'CONTEXTUAL_NOTE', 'MATCH', 'inactive');
  const r = run('MATCH', sparse);
  assert.equal(r.perQualifier.length, 3);
  assert.deepEqual(r.perQualifier.map((x) => x.effect), ['NOTE', 'INVALID', 'NOTE']);
  assert.equal(r.activeApplicability, 'UNRESOLVED');
  assert.equal(r.hypotheticalApplicability, 'UNRESOLVED');
  assert.equal(run('MATCH', new Array(2)).activeApplicability, 'UNRESOLVED');
  const rv = new Array(2); rv[0] = 'a';
  assert.equal(validateQualifier(q('a', 'EXCLUSION', 'MATCH', 'approved', { approval: { ...APPROVAL, reviewers: rv } })).ok, false);
});

test('symbol keys, non-plain instances, cycles and non-finite numbers are rejected', () => {
  const sym = q('s', 'EXCLUSION', 'MATCH'); sym[Symbol('x')] = 1;
  const inst = q('i', 'EXCLUSION', 'MATCH'); inst.condition = new (class C { constructor() { this.op = 'lit'; this.value = 'MATCH'; } })();
  const cyc = q('c', 'EXCLUSION', 'MATCH'); cyc.condition.self = cyc.condition;
  const nan = q('n', 'EXCLUSION', 'MATCH'); nan.condition.x = NaN;
  for (const bad of [sym, inst, cyc, nan]) assert.equal(validateQualifier(bad).ok, false);
});

test('evaluator receives a copy: mutating it cannot alter the qualifier or results', () => {
  const orig = q('e', 'EXCLUSION', 'MATCH', 'approved');
  const seen = [];
  const r = applyQualifiers('MATCH', [orig], {}, { evaluate: (node) => { seen.push(node); node.value = 'NO_MATCH'; return { status: 'MATCH' }; } });
  assert.notEqual(seen[0], orig.condition);
  assert.equal(orig.condition.value, 'MATCH');
  assert.equal(r.activeApplicability, 'EXCLUDED');
});
