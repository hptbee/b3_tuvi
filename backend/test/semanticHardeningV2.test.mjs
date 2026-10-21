// Hardening V2 regression and adversarial tests (docs/engineering/semantic-engine/I_HARDENING_V2.md).
// Covers Codex findings SHADOW-D01 (scenario validator recursion), SHADOW-D02 (brightness caller getters) and
// SHADOW-D03 (sparse reviewer arrays), plus malformed relation metadata. All inputs are synthetic; no approval here
// is a decision. Deep inputs are built iteratively or with JSON.parse so the test itself never recurses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadScenarios, runClaimDiagnostics, validateScenario } from '../src/knowledge/semantics/diagnostics.js';
import {
    approvalErrors, evaluateBrightnessLeaf, describeBrightnessCell, loadBrightnessProfiles, lookupBrightness, profileContentSha256, validateBrightnessProfile
} from '../src/knowledge/semantics/brightnessProfiles.js';
import { diagnoseCoFiring, validateProposedRelations, validateRelationDeclaration } from '../src/knowledge/semantics/contradictionDiagnostics.js';
import { applyQualifiers, validateQualifier } from '../src/knowledge/semantics/qualifiers.js';
import { snapshotData } from '../src/knowledge/semantics/plainSnapshot.js';

const SCENARIOS = loadScenarios();
const ID = Object.keys(SCENARIOS)[0];
const PROFILES = loadBrightnessProfiles();
const RT = PROFILES['rt-engine-convention'];
const clone = (v) => structuredClone(v);
const LEAF = { op: 'host_stars', target: 'menh', stars: ['tu_vi'], mode: 'includes' };

// JSON text for `depth` nested {op:not,item:...} nodes around a valid leaf; JSON.parse materializes it iteratively.
const deepNot = (depth) => JSON.parse('{"op":"not","item":'.repeat(depth) + JSON.stringify(LEAF) + '}'.repeat(depth));
const withCondition = (condition) => { const doc = clone(SCENARIOS[ID]); doc.readings[0].condition = condition; return doc; };
const run = (doc, options = {}) => runClaimDiagnostics(ID, {}, { enabled: true, scenarios: { [ID]: doc }, ...options });
const structuredReject = (result) => result.ok === false && result.errors[0] === 'INVALID_SCENARIO' && result.errors.length >= 2;

// ---------------------------------------------------------------- D01: scenario validation

test('D01: JSON-deep, wide and cyclic scenario conditions are structured INVALID_SCENARIO, never a thrown RangeError', () => {
    for (const depth of [100, 10000, 200000]) {
        const doc = withCondition(deepNot(depth));
        let result; let verdict;
        assert.doesNotThrow(() => { verdict = validateScenario(doc); result = run(doc); }, `depth ${depth}`);
        assert.equal(verdict.ok, false);
        assert.ok(structuredReject(result), `depth ${depth}: ${JSON.stringify(result.errors)}`);
        assert.deepEqual(result.records, []);
    }
    // Deep inside a qualifier condition and deep inside an unrelated field are bounded the same way.
    const q = clone(SCENARIOS[ID]);
    q.readings[0].qualifiers = [{ id: 'q-deep', kind: 'EXCLUSION', condition: deepNot(50000), activation: 'inactive', sourceRef: { sourceId: 's', locator: 'l' } }];
    assert.ok(structuredReject(run(q)));
    const elsewhere = clone(SCENARIOS[ID]);
    elsewhere.readings[0].encodingNote = JSON.parse('['.repeat(100000) + ']'.repeat(100000));
    assert.ok(structuredReject(run(elsewhere)));
    // A 1,000,000-element array and a very wide object are rejected on size before being walked.
    const wide = clone(SCENARIOS[ID]); wide.readings[0].witnesses.positive = new Array(1e6).fill('2000-01-01 h0 g1');
    assert.ok(structuredReject(run(wide)));
    const keys = {}; for (let i = 0; i < 20000; i += 1) keys[`k${i}`] = i;
    assert.ok(structuredReject(run(withCondition(keys))));
    const longString = clone(SCENARIOS[ID]); longString.readings[0].description = 'x'.repeat(1 << 20);
    assert.ok(structuredReject(run(longString)));
});

test('D01: cyclic, accessor, Proxy, sparse, symbol, class-instance and prototype-key scenarios are structured rejections', () => {
    const cyclic = withCondition({ op: 'not', item: null }); cyclic.readings[0].condition.item = cyclic.readings[0].condition;
    const selfDoc = clone(SCENARIOS[ID]); selfDoc.self = selfDoc;
    const getter = clone(SCENARIOS[ID]); let reads = 0;
    Object.defineProperty(getter.readings[0], 'condition', { enumerable: true, get() { reads += 1; throw new Error('scenario getter executed'); } });
    const proxied = new Proxy(clone(SCENARIOS[ID]), { get() { throw new Error('proxy trap executed'); }, ownKeys() { throw new Error('proxy trap executed'); },
        getOwnPropertyDescriptor() { throw new Error('proxy trap executed'); }, getPrototypeOf() { throw new Error('proxy trap executed'); } });
    const proxiedCondition = withCondition(new Proxy(clone(LEAF), {}));
    const sparse = clone(SCENARIOS[ID]); delete sparse.readings[0].witnesses.positive[0]; sparse.readings[0].qualifiers = new Array(1);
    const symbol = clone(SCENARIOS[ID]); symbol.readings[0][Symbol('x')] = 1;
    const klass = withCondition(new (class Leaf { constructor() { Object.assign(this, LEAF); } })());
    const polluted = JSON.parse(JSON.stringify(SCENARIOS[ID]).replace('"palace"', '"__proto__"'));
    for (const [name, doc] of Object.entries({ cyclic, selfDoc, getter, proxied, proxiedCondition, sparse, symbol, klass, polluted })) {
        let result;
        assert.doesNotThrow(() => { result = run(doc); }, name);
        assert.equal(result.ok, false, name);
        assert.equal(result.errors[0], 'INVALID_SCENARIO', name);
        assert.doesNotThrow(() => validateScenario(doc), name);
        assert.equal(validateScenario(doc).ok, false, name);
    }
    assert.equal(reads, 0, 'the scenario getter never ran');
});

test('D01: accessor / Proxy scenario map, options and entries do not run caller code', () => {
    const doc = clone(SCENARIOS[ID]);
    let ran = 0;
    const trap = () => { ran += 1; throw new Error('executed'); };
    const getterMap = {}; Object.defineProperty(getterMap, ID, { enumerable: true, get: trap });
    const proxyMap = new Proxy({ [ID]: doc }, { get: trap, has: trap, ownKeys: trap, getOwnPropertyDescriptor: trap, getPrototypeOf: trap });
    const getterOptions = { enabled: true }; Object.defineProperty(getterOptions, 'scenarios', { enumerable: true, get: trap });
    const getterProfiles = { enabled: true, scenarios: { [ID]: doc } }; Object.defineProperty(getterProfiles, 'profiles', { enumerable: true, get: trap });
    for (const options of [{ enabled: true, scenarios: getterMap }, { enabled: true, scenarios: proxyMap }, getterOptions]) {
        let result;
        assert.doesNotThrow(() => { result = runClaimDiagnostics(ID, {}, options); });
        assert.equal(result.ok, false);
        assert.equal(result.errors[0], 'INVALID_SCENARIO');
    }
    // An unreadable profiles option is treated as absent (brightness leaves stay UNRESOLVED), never executed.
    assert.doesNotThrow(() => runClaimDiagnostics(ID, {}, getterProfiles));
    assert.equal(ran, 0);
    // A getter on the gate itself keeps the disabled gate.
    const gateGetter = {}; Object.defineProperty(gateGetter, 'enabled', { enumerable: true, get: trap });
    assert.deepEqual(runClaimDiagnostics(ID, {}, gateGetter), { enabled: false, gate: 'internal-semantic-diagnostics/v1' });
    assert.equal(ran, 0);
});

test('D01: valid scenarios still validate and diagnose identically (no behaviour change on valid input)', () => {
    for (const [id, doc] of Object.entries(SCENARIOS)) assert.deepEqual(validateScenario(doc), { ok: true, errors: [] }, id);
    const direct = run(SCENARIOS[ID]);
    assert.equal(direct.ok, true);
    assert.deepEqual(direct, run(clone(SCENARIOS[ID])));
    // The tight condition-engine limits still apply after validation: a tree over the engine limit is UNRESOLVED, not a throw.
    const over = withCondition(deepNot(20));
    const result = run(over);
    assert.equal(result.ok, true);
    assert.equal(result.records[0].hypotheticalApplicability, 'UNRESOLVED');
});

// ---------------------------------------------------------------- D02: brightness caller accessors

const approved = (profile, over = {}) => {
    const p = clone(profile);
    p.approval = { status: 'approved', ref: 'SYNTHETIC_NOT_A_REAL_DECISION', decisionRef: 'Q-BR-99', reviewers: ['A', 'B'], covers: [], version: p.version,
        contentSha256: profileContentSha256(p), ...over };
    return p;
};
const QUERY = { profileId: 'rt-engine-convention', starId: 'tu_vi', branch: 1 };
const look = (profile, query = QUERY) => lookupBrightness(query, { profiles: { [profile.profileId]: profile } });
const trapOf = (counter) => () => { counter.n += 1; throw new Error('executed'); };

test('D02: a throwing approval getter is never invoked and the profile stays UNRESOLVED / PROFILE_INVALID', () => {
    for (const field of ['reviewers', 'covers', 'status', 'ref', 'decisionRef', 'version', 'contentSha256']) {
        const p = approved(RT); const c = { n: 0 };
        Object.defineProperty(p.approval, field, { enumerable: true, get: trapOf(c) });
        let result;
        assert.doesNotThrow(() => { result = look(p); }, field);
        assert.equal(c.n, 0, field);
        assert.deepEqual([result.status, result.grade, result.reasons], ['UNRESOLVED', null, ['PROFILE_INVALID']], field);
        assert.equal(approvalErrors(p.approval).length > 0, true);
        assert.equal(c.n, 0, `${field} (approvalErrors)`);
        assert.notDeepEqual(validateBrightnessProfile(p), []);
        assert.equal(c.n, 0, `${field} (validate)`);
        assert.equal(describeBrightnessCell(QUERY, { profiles: { [p.profileId]: p } }), null);
        assert.equal(c.n, 0, `${field} (describe)`);
    }
});

test('D02: accessors, Proxies and non-plain values anywhere in a profile never execute and never serve a grade', () => {
    const variants = {
        'cell getter': (p, c) => Object.defineProperty(p.cells.tu_vi['1'], 'grade', { enumerable: true, get: trapOf(c) }),
        'cells getter': (p, c) => Object.defineProperty(p, 'cells', { enumerable: true, get: trapOf(c) }),
        'source getter': (p, c) => Object.defineProperty(p.source, 'registered', { enumerable: true, get: trapOf(c) }),
        'top-level getter': (p, c) => Object.defineProperty(p, 'version', { enumerable: true, get: trapOf(c) }),
        'non-enumerable data': (p) => Object.defineProperty(p.cells.tu_vi['1'], 'hidden', { enumerable: false, value: 1 }),
        'approval Proxy': (p, c) => { p.approval = new Proxy(p.approval, { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) }); },
        'cells Proxy': (p, c) => { p.cells = new Proxy(p.cells, { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) }); },
        'class instance approval': (p) => { class A {} const a = Object.assign(new A(), p.approval); p.approval = a; },
        'symbol key': (p) => { p.cells.tu_vi['1'][Symbol('s')] = 1; },
        'function value': (p) => { p.cells.tu_vi['1'].grade = () => 'x'; },
        'toJSON': (p) => { p.toJSON = () => ({}); },
        'oversized string': (p) => { p.normalisation = { note: 'x'.repeat(1 << 20) }; },
        'prototype key': (p) => { Object.defineProperty(p.cells.tu_vi['1'], '__proto__', { enumerable: true, value: 'x', configurable: true, writable: true }); }
    };
    for (const [name, mutate] of Object.entries(variants)) {
        const p = approved(RT); const c = { n: 0 };
        mutate(p, c);
        let result;
        assert.doesNotThrow(() => { result = look(p); }, name);
        assert.equal(c.n, 0, name);
        assert.equal(result.status, 'UNRESOLVED', name);
        assert.equal(result.grade, null, name);
        assert.doesNotThrow(() => validateBrightnessProfile(p), name);
        assert.equal(c.n, 0, `${name} (validate)`);
    }
});

test('D02: accessor / Proxy containers, queries and options are not executed', () => {
    const p = approved(RT); const c = { n: 0 };
    const getterMap = {}; Object.defineProperty(getterMap, p.profileId, { enumerable: true, get: trapOf(c) });
    const proxyMap = new Proxy({ [p.profileId]: p }, { get: trapOf(c), has: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) });
    const proxyArray = new Proxy([p], { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) });
    const getterArray = []; Object.defineProperty(getterArray, '0', { enumerable: true, get: trapOf(c) });
    const getterEntry = Object.defineProperty({}, 'profileId', { enumerable: true, get: trapOf(c) });
    for (const profiles of [getterMap, proxyMap, proxyArray, getterArray, [getterEntry]]) {
        let result;
        assert.doesNotThrow(() => { result = lookupBrightness(QUERY, { profiles }); });
        assert.equal(result.status, 'UNRESOLVED');
        assert.ok(['PROFILE_INVALID', 'PROFILE_NOT_FOUND'].includes(result.reasons[0]));
    }
    const getterQuery = Object.defineProperty({ ...QUERY }, 'starId', { enumerable: true, get: trapOf(c) });
    const getterOptions = Object.defineProperty({}, 'profiles', { enumerable: true, get: trapOf(c) });
    assert.doesNotThrow(() => lookupBrightness(getterQuery, { profiles: { [p.profileId]: p } }));
    assert.doesNotThrow(() => lookupBrightness(QUERY, getterOptions));
    assert.doesNotThrow(() => evaluateBrightnessLeaf(p.profileId, { op: 'brightness_in', star: 'tu_vi', grades: ['B'] }, {}, getterOptions));
    const getterExpected = Object.defineProperty({}, 'sourceId', { enumerable: true, get: trapOf(c) });
    const mismatch = lookupBrightness({ ...QUERY, expected: getterExpected }, { profiles: { [p.profileId]: p } });
    assert.deepEqual(mismatch.reasons, ['PROFILE_MISMATCH']);
    assert.equal(c.n, 0);
    // Controls: the same data through safe containers works.
    assert.equal(look(p).status, 'ENGINE_CONVENTION');
    assert.equal(lookupBrightness(QUERY, { profiles: new Map([[p.profileId, p]]) }).status, 'ENGINE_CONVENTION');
    assert.equal(lookupBrightness(QUERY, { profiles: [p] }).status, 'ENGINE_CONVENTION');
});

test('D02: cyclic or over-deep profiles keep the documented APPROVAL_STALE behaviour and never throw', () => {
    const cyclic = approved(RT); cyclic.cells.tu_vi['1'].back = cyclic.cells;
    const deep = approved(RT); let cursor = {}; deep.normalisation = cursor;
    for (let i = 0; i < 200000; i += 1) { cursor.n = {}; cursor = cursor.n; }
    for (const p of [cyclic, deep]) {
        const result = look(p);
        assert.deepEqual([result.status, result.reasons.includes('APPROVAL_STALE') || result.reasons.includes('PROFILE_INVALID')], ['UNRESOLVED', true]);
        assert.deepEqual(validateBrightnessProfile(p).includes('profile must be acyclic plain JSON data'), true);
        assert.throws(() => profileContentSha256(p), TypeError);
    }
    // A node-count flood is rejected, not walked.
    const flood = approved(RT); flood.normalisation = Object.fromEntries(Array.from({ length: 3000 }, (_, i) => [`k${i}`, Object.fromEntries(Array.from({ length: 10 }, (_, j) => [`j${j}`, j]))]));
    assert.doesNotThrow(() => look(flood));
});

test('D02: valid profiles are unchanged (hash, validation, lookups)', () => {
    for (const [id, profile] of Object.entries(PROFILES)) {
        assert.deepEqual(validateBrightnessProfile(profile), [], id);
        assert.equal(profileContentSha256(profile), profile.contentSha256, id);
    }
    const a = approved(RT);
    assert.deepEqual(approvalErrors(a.approval), []);
    assert.equal(look(a).status, 'ENGINE_CONVENTION');
    assert.deepEqual(look(a), look(clone(a)));
    // A stale approval and a version/edition mismatch still fail closed.
    assert.deepEqual(look(approved(RT, { contentSha256: '0'.repeat(64) })).reasons, ['APPROVAL_STALE']);
    assert.deepEqual(look(a, { ...QUERY, version: 99 }).reasons, ['PROFILE_VERSION_MISMATCH']);
});

// ---------------------------------------------------------------- D03: sparse reviewer arrays

const sparse = (items, length) => { const a = [...items]; a.length = length; return a; };
const SPARSE_REVIEWERS = [sparse(['ONLY-ONE'], 2), sparse([], 2), sparse(['A', 'B'], 3), (() => { const a = ['A', 'B', 'C']; delete a[1]; return a; })(), (() => { const a = ['A', 'A']; delete a[1]; return a; })()];

test('D03: brightness approval with a sparse reviewer array is never accepted', () => {
    for (const reviewers of SPARSE_REVIEWERS) {
        const p = approved(RT); p.approval.reviewers = reviewers;
        assert.notDeepEqual(approvalErrors(p.approval), [], 'approvalErrors');
        assert.notDeepEqual(validateBrightnessProfile(p), []);
        const result = look(p);
        assert.deepEqual([result.status, result.grade, result.reasons], ['UNRESOLVED', null, ['PROFILE_INVALID']]);
        assert.equal(describeBrightnessCell(QUERY, { profiles: { [p.profileId]: p } }), null);
    }
    // Controls: JSON null still rejects, a dense pair accepts, one reviewer rejects, duplicates reject.
    const nulls = approved(RT); nulls.approval.reviewers = ['ONLY-ONE', null];
    assert.equal(look(nulls).status, 'UNRESOLVED');
    assert.equal(look(approved(RT)).status, 'ENGINE_CONVENTION');
    assert.equal(look(approved(RT, { reviewers: ['A'] })).status, 'UNRESOLVED');
    assert.equal(look(approved(RT, { reviewers: ['A', 'A'] })).status, 'UNRESOLVED');
    // A sparse covers array is rejected too.
    assert.equal(look(approved(RT, { covers: sparse(['x'], 2) })).status, 'UNRESOLVED');
});

const CLAIMS = [{ claimId: 'a', sourceProfile: 'p', relatedPalaces: ['menh'] }, { claimId: 'b', sourceProfile: 'p', relatedPalaces: ['menh'] }];
const KNOWN = ['a', 'b'];
const decl = (over = {}) => ({ version: 'claim-relation/v1', id: 'rel-1', claims: ['a', 'b'], state: 'APPROVED_CONTRADICTION', sourceProfile: 'p', evidenceRefs: ['ref-1'],
    activation: 'approved', approval: { decisionRef: 'D-01', reviewers: ['rev-a', 'rev-b'], evidenceTuple: [1984, 1, 15, 0, 1] }, ...over });
const fires = [{ claimId: 'a', palace: 'menh' }, { claimId: 'b', palace: 'menh' }];
const effect = (d, options = {}) => diagnoseCoFiring(fires, [d], { knownClaimIds: KNOWN, claims: CLAIMS, ...options })[0].activeEffect;

test('D03: relation approval with a sparse reviewer array is invalid and never active', () => {
    for (const reviewers of SPARSE_REVIEWERS) {
        const d = decl(); d.approval.reviewers = reviewers;
        assert.deepEqual(validateRelationDeclaration(d, { knownClaimIds: KNOWN }).ok, false);
        assert.throws(() => diagnoseCoFiring(fires, [d], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError);
    }
    assert.equal(validateRelationDeclaration(decl(), { knownClaimIds: KNOWN }).ok, true);
    assert.equal(effect(decl()), 'CONTRADICTION');
    const evidence = decl(); evidence.approval.evidenceTuple = sparse([1984, 1, 15, 0], 5);
    assert.equal(validateRelationDeclaration(evidence, { knownClaimIds: KNOWN }).ok, false);
    const refs = decl(); refs.evidenceRefs = sparse(['ref-1'], 2);
    assert.equal(validateRelationDeclaration(refs, { knownClaimIds: KNOWN }).ok, false);
    const pair = decl(); pair.claims = sparse(['a'], 2);
    assert.equal(validateRelationDeclaration(pair, { knownClaimIds: KNOWN }).ok, false);
});

test('D03: qualifier approvals reject sparse reviewer arrays and holes', () => {
    const q = (reviewers) => ({ id: 'q1', kind: 'EXCLUSION', condition: { op: 'star_present', target: 'menh', starId: 'tu_vi' }, activation: 'approved',
        sourceRef: { sourceId: 's', locator: 'l' }, approval: { decisionRef: 'D-01', reviewers, evidenceTuple: [1984, 1, 15, 0, 1] } });
    assert.equal(validateQualifier(q(['A', 'B'])).ok, true);
    for (const reviewers of SPARSE_REVIEWERS) {
        assert.equal(validateQualifier(q(reviewers)).ok, false);
        const out = applyQualifiers('MATCH', [q(reviewers)], {}, { evaluate: () => 'NO_MATCH' });
        assert.equal(out.activeApplicability, 'UNRESOLVED');
        assert.ok(out.reasons.some((r) => r.code === 'INVALID_QUALIFIER'));
    }
    const holes = new Array(2); holes[1] = q(['A', 'B']);
    assert.equal(applyQualifiers('MATCH', holes, {}, { evaluate: () => 'NO_MATCH' }).activeApplicability, 'UNRESOLVED');
});

// ---------------------------------------------------------------- relation metadata

test('relations: accessors, cycles, holes, Proxies and over-limit data anywhere in a declaration are structured errors, never active', () => {
    const c = { n: 0 };
    const mk = (mutate) => { const d = decl(); mutate(d); return d; };
    const bad = {
        'approval getter': mk((d) => Object.defineProperty(d.approval, 'reviewers', { enumerable: true, get: trapOf(c) })),
        'top getter': mk((d) => Object.defineProperty(d, 'state', { enumerable: true, get: trapOf(c) })),
        'claims getter': mk((d) => Object.defineProperty(d.claims, '0', { enumerable: true, get: trapOf(c) })),
        'precedence getter': mk((d) => { d.state = 'DISTINCT_CONTEXT'; delete d.approval; d.activation = 'inactive'; d.precedence = { winner: 'a', scope: Object.defineProperty({}, 'sourceProfile', { enumerable: true, get: trapOf(c) }) }; }),
        'self cycle': mk((d) => { d.extra = d; }),
        'approval cycle': mk((d) => { d.approval.reviewers.push(d.approval); }),
        'deep nest': mk((d) => { d.extra = JSON.parse('['.repeat(100000) + ']'.repeat(100000)); }),
        'hole in claims': mk((d) => { d.claims = sparse(['a'], 2); }),
        'hole in evidenceRefs': mk((d) => { d.evidenceRefs = sparse(['r'], 2); }),
        'Proxy declaration': new Proxy(decl(), { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) }),
        'Proxy approval': mk((d) => { d.approval = new Proxy(d.approval, { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) }); }),
        'class instance': mk((d) => { d.approval = Object.assign(new (class Approval {})(), d.approval); }),
        'symbol key': mk((d) => { d[Symbol('s')] = 1; }),
        'oversized': mk((d) => { d.evidenceRefs = Array.from({ length: 100000 }, (_, i) => `r${i}`); })
    };
    for (const [name, d] of Object.entries(bad)) {
        let v;
        assert.doesNotThrow(() => { v = validateRelationDeclaration(d, { knownClaimIds: KNOWN }); }, name);
        assert.equal(v.ok, false, name);
        assert.ok(v.errors.length > 0 && v.errors.every((e) => typeof e.code === 'string' && typeof e.path === 'string'), name);
        assert.throws(() => diagnoseCoFiring(fires, [d], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError, name);
    }
    assert.equal(c.n, 0, 'no declaration accessor or trap ran');
    assert.deepEqual(validateRelationDeclaration(bad['approval getter'], { knownClaimIds: KNOWN }).errors, [{ code: 'not_plain_data', path: '' }]);
    // A declaration array with a hole, accessor or Proxy entry is rejected as a TypeError (documented fail-closed), never active.
    const holeList = new Array(1);
    const getterList = Object.defineProperty([], '0', { enumerable: true, get: trapOf(c) });
    for (const list of [holeList, getterList, new Proxy([decl()], { get: trapOf(c), getPrototypeOf: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c) })]) {
        assert.throws(() => diagnoseCoFiring(fires, list, { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError);
    }
    assert.equal(c.n, 0);
});

test('relations: options, claim records and firings are read as own data only and stay fail-closed', () => {
    const c = { n: 0 };
    const getterClaims = [{ claimId: 'a', relatedPalaces: ['menh'] }, { claimId: 'b', relatedPalaces: ['menh'] }];
    Object.defineProperty(getterClaims[0], 'sourceProfile', { enumerable: true, get: trapOf(c) });
    Object.defineProperty(getterClaims[1], 'sourceProfile', { enumerable: true, value: 'p' });
    // An unreadable sourceProfile is an unknown profile: the contradiction is PROFILE_UNVERIFIED and not active.
    const unverified = diagnoseCoFiring(fires, [decl()], { knownClaimIds: KNOWN, claims: getterClaims })[0];
    assert.equal(unverified.activeEffect, 'NONE');
    assert.ok(unverified.reasons.includes('PROFILE_UNVERIFIED'));
    const getterOptions = Object.defineProperty({ claims: CLAIMS }, 'knownClaimIds', { enumerable: true, get: trapOf(c) });
    assert.throws(() => diagnoseCoFiring(fires, [decl()], getterOptions), TypeError);
    const proxyOptions = new Proxy({ knownClaimIds: KNOWN, claims: CLAIMS }, { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) });
    assert.throws(() => diagnoseCoFiring(fires, [decl()], proxyOptions), TypeError);
    const getterFiring = [{ claimId: 'a', palace: 'menh' }, Object.defineProperty({ claimId: 'b' }, 'palace', { enumerable: true, get: trapOf(c) })];
    assert.throws(() => diagnoseCoFiring(getterFiring, [decl()], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError);
    assert.throws(() => diagnoseCoFiring(new Array(2), [decl()], { knownClaimIds: KNOWN, claims: CLAIMS }), TypeError);
    assert.throws(() => diagnoseCoFiring(fires, [decl()], { knownClaimIds: sparse(['a', 'b'], 3), claims: CLAIMS }), TypeError);
    assert.equal(c.n, 0);
    // Controls: Set and array id lists, and a valid claims list, behave as before.
    assert.equal(effect(decl(), { knownClaimIds: new Set(KNOWN) }), 'CONTRADICTION');
    assert.equal(effect(decl()), 'CONTRADICTION');
    const inactive = decl({ activation: 'inactive', state: 'UNRESOLVED' }); delete inactive.approval;
    assert.equal(effect(inactive), 'NONE');
});

test('relations: proposed-relations documents with accessors, cycles or holes are structured rejections', () => {
    const base = () => ({ version: 'claim-relations-proposed/v1', status: 'proposed_inactive', note: 'n', declarations: [], claimFormationCandidates: [], claimClauseCandidates: [], notEncoded: [] });
    const c = { n: 0 };
    const getter = Object.defineProperty(base(), 'declarations', { enumerable: true, get: trapOf(c) });
    const cyclic = base(); cyclic.declarations.push(cyclic);
    const holes = base(); holes.notEncoded = new Array(2);
    const deep = base(); deep.note = JSON.parse('['.repeat(50000) + ']'.repeat(50000));
    const proxied = new Proxy(base(), { get: trapOf(c), ownKeys: trapOf(c), getOwnPropertyDescriptor: trapOf(c), getPrototypeOf: trapOf(c) });
    for (const doc of [getter, cyclic, holes, deep, proxied]) {
        let v;
        assert.doesNotThrow(() => { v = validateProposedRelations(doc, { knownClaimIds: KNOWN }); });
        assert.equal(v.ok, false);
        assert.deepEqual(v.errors, [{ code: 'not_plain_data', path: '$' }]);
    }
    assert.equal(c.n, 0);
    assert.equal(validateProposedRelations(base(), { knownClaimIds: KNOWN }).ok, true);
});

test('snapshotData: shared helper contract (limits checked before walking, no recursion past depth)', () => {
    assert.deepEqual(snapshotData({ a: [1, 'x', null, true, { b: 2 }] }), { ok: true, value: { a: [1, 'x', null, true, { b: 2 }] }, truncated: false });
    assert.equal(snapshotData(NaN).ok, false);
    assert.equal(snapshotData(undefined).ok, false);
    assert.equal(snapshotData(() => 1).ok, false);
    assert.equal(snapshotData(10n).ok, false);
    assert.equal(snapshotData(new Date()).ok, false);
    assert.equal(snapshotData(new Map()).ok, false);
    assert.equal(snapshotData(Object.create({ inherited: 1 })).ok, false);
    assert.equal(snapshotData(Object.assign(Object.create(null), { a: 1 })).ok, true);
    assert.equal(snapshotData(new Array(1e9)).ok, false);
    assert.equal(snapshotData(deepNot(100000)).ok, false);
    const truncated = snapshotData(deepNot(100000), { truncate: true });
    assert.equal(truncated.ok, true);
    assert.equal(truncated.truncated, true);
});
