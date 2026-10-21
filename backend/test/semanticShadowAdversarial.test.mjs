import assert from 'node:assert/strict';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { evaluateSemanticCondition } from '../src/knowledge/semantics/condition.js';
import { applyQualifiers, validateQualifier } from '../src/knowledge/semantics/qualifiers.js';
import { lookupBrightness, loadBrightnessProfiles, profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { diagnoseCoFiring, validateRelationDeclaration, MAX_FIRINGS } from '../src/knowledge/semantics/contradictionDiagnostics.js';
import { runClaimDiagnostics, DIAGNOSTICS_GATE } from '../src/knowledge/semantics/diagnostics.js';
import { syntheticChart } from './fixtures/conditionalChart.mjs';

assert.equal(MAX_FIRINGS, 64, 'documented contradiction resource ceiling');

// Synthetic engineering oracles: set algebra, Boolean/three-state folding and
// documented boundary contracts. No source decision or human approval is supplied.
const ids = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh'];
const names = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh'];
const fact = mask => {
    const raw = syntheticChart();
    raw.tuviInfo.boxes[1].majorStars = names.filter((_, i) => mask & (1 << i));
    return adaptChartFacts(raw);
};
const facts = fact(3);
const host = (stars, mode = 'includes') => ({ op: 'host_stars', target: 'menh', stars, mode });
let hostCases = 0;
for (let mask = 0; mask < 64; mask++) for (const wanted of [[0], [0, 1], [1, 2, 3]]) for (const mode of ['includes', 'exact']) {
    const selected = wanted.every(i => Boolean(mask & (1 << i)));
    const size = ids.filter((_, i) => mask & (1 << i)).length;
    const expected = selected && (mode === 'includes' || size === wanted.length) ? 'MATCH' : 'NO_MATCH';
    const tree = host(wanted.map(i => ids[i]), mode);
    assert.equal(evaluateSemanticCondition(tree, fact(mask)).status, expected, `${mask}/${wanted}/${mode}`);
    assert.equal(evaluateSemanticCondition({ op: 'not', item: { op: 'not', item: tree } }, fact(mask)).status, expected);
    hostCases++;
}
assert.equal(hostCases, 384);

// Compiling an invalid remote branch must not invoke a resolver or evaluate the
// otherwise-true host. Built-in operators cannot be replaced by caller code.
let resolverCalls = 0;
const ctx = { resolvers: { host_stars: () => { resolverCalls++; return 'MATCH'; },
    external_test: () => { resolverCalls++; return 'MATCH'; } } };
assert.equal(evaluateSemanticCondition(host(['thien_phu']), facts, ctx).status, 'NO_MATCH');
for (const op of ['and', 'or']) for (const reverse of [false, true]) {
    const good = { op: 'external_test' }, bad = { op: 'unregistered_condition' };
    const result = evaluateSemanticCondition({ op, items: reverse ? [bad, good] : [good, bad] }, facts, ctx);
    assert.equal(result.status, 'UNRESOLVED');
    assert.deepEqual(result.evaluated, []);
}
assert.equal(resolverCalls, 0);

// Exact semantic-tree work limits, independently counted as tree nodes/depth.
const leaf = host(['tu_vi']);
const tree = last => ({ op: 'and', items: Array.from({ length: 8 }, (_, i) => ({ op: 'or',
    items: Array.from({ length: i === 7 ? last : 7 }, () => structuredClone(leaf)) })) });
assert.equal(evaluateSemanticCondition(tree(6), facts).status, 'MATCH'); // 1 + 8 + 49 + 6 = 64
assert.ok(evaluateSemanticCondition(tree(7), facts).reasons.includes('TREE_LIMIT'));
let nested = leaf;
for (let i = 0; i < 7; i++) nested = { op: 'not', item: nested };
assert.equal(evaluateSemanticCondition(nested, facts).status, 'NO_MATCH'); // depth 8
assert.ok(evaluateSemanticCondition({ op: 'not', item: nested }, facts).reasons.includes('TREE_LIMIT'));
assert.equal(evaluateSemanticCondition({ op: 'or', items: Array(8).fill(leaf) }, facts).status, 'MATCH');
assert.equal(evaluateSemanticCondition({ op: 'or', items: Array(9).fill(leaf) }, facts).status, 'UNRESOLVED');

// A disabled runner must not read the chart/metadata, including inherited or
// accessor enabled flags. Object identity is intentional for unreadable inputs.
const trap = new Proxy({}, { get() { throw Error('disabled gate read'); }, ownKeys() { throw Error('disabled gate enumerated'); } });
let enabledReads = 0;
const accessor = { get enabled() { enabledReads++; return true; }, scenarios: trap, profiles: trap };
const options = [undefined, null, false, {}, { enabled: 1 }, { enabled: 'true' }, { enabled: new Boolean(true) },
    Object.create({ enabled: true }), accessor];
for (const option of options) assert.deepEqual(runClaimDiagnostics('never-read', trap, option), { enabled: false, gate: DIAGNOSTICS_GATE });
assert.equal(enabledReads, 0);

const approval = { decisionRef: 'D-01', reviewers: ['SYNTHETIC-ONLY-A', 'SYNTHETIC-ONLY-B'], evidenceTuple: [1984, 1, 15, 0, 1] };
const qualifier = (id, kind, status, activation = 'inactive') => ({ id, kind, condition: { op: 'synthetic_truth', status },
    activation, sourceRef: { sourceId: 'synthetic-only', locator: 'synthetic-only' },
    ...(activation === 'approved' ? { approval: structuredClone(approval) } : {}) });
const apply = qs => applyQualifiers('MATCH', qs, facts, { evaluate: node => ({ status: node.status }) });
let qualifierCases = 0;
for (const ex of ['MATCH', 'NO_MATCH', 'UNRESOLVED']) for (const req of ['MATCH', 'NO_MATCH', 'UNRESOLVED']) {
    const qs = [qualifier('exclude', 'EXCLUSION', ex), qualifier('required', 'MANDATORY_CONDITION', req)];
    const want = ex === 'MATCH' || req === 'NO_MATCH' ? 'EXCLUDED' : ex === 'UNRESOLVED' || req === 'UNRESOLVED' ? 'UNRESOLVED' : 'APPLIES';
    for (const order of [qs, [...qs].reverse()]) {
        const r = apply(order);
        assert.equal(r.hypotheticalApplicability, want);
        assert.equal(r.activeApplicability, 'APPLIES');
        qualifierCases++;
    }
}
assert.equal(qualifierCases, 18);
const badApprovals = [null, true, {}, { ...approval, decisionRef: 'made-up' }, { ...approval, reviewers: ['one'] },
    { ...approval, reviewers: ['one', 'one'] }, { ...approval, reviewers: ['one', ' one '] },
    { ...approval, evidenceTuple: [1984, 1, 15, 0] }, { ...approval, evidenceTuple: [1984, 1, 15, 0, 0] }];
for (const bad of badApprovals) {
    const q = { ...qualifier('invalid', 'MANDATORY_CONDITION', 'MATCH', 'approved'), approval: bad };
    assert.equal(validateQualifier(q).ok, false);
    assert.equal(apply([q]).activeApplicability, 'UNRESOLVED');
}
let accessorReads = 0;
const accessorQ = qualifier('getter', 'EXCLUSION', 'MATCH', 'approved');
Object.defineProperty(accessorQ.approval, 'reviewers', { enumerable: true, get() { accessorReads++; return approval.reviewers; } });
assert.equal(apply([accessorQ]).activeApplicability, 'UNRESOLVED');
assert.equal(accessorReads, 0);

// Source/edition isolation survives alternative container forms and an approved
// neighbouring profile. Approval below is in-memory synthetic shape only.
const profiles = loadBrightnessProfiles(), original = JSON.stringify(profiles);
const rt = structuredClone(profiles['rt-engine-convention']);
rt.approval = { status: 'approved', ref: 'SYNTHETIC_NOT_A_DECISION', decisionRef: 'Q-BR-99', reviewers: ['A', 'B'],
    covers: [], version: rt.version, contentSha256: profileContentSha256(rt) };
const query = { profileId: rt.profileId, starId: 'tu_vi', branch: 1 };
assert.equal(lookupBrightness(query, { profiles: { [rt.profileId]: rt } }).grade, 'B');
let profileCases = 0;
for (const container of [{ [rt.profileId]: rt }, new Map([[rt.profileId, rt]]), [rt]]) {
    assert.deepEqual(lookupBrightness({ ...query, profileId: 'missing-source-profile' }, { profiles: container }).reasons, ['PROFILE_NOT_FOUND']);
    assert.deepEqual(lookupBrightness({ ...query, expected: { sourceId: 'other-source', editionId: 'other-edition' } }, { profiles: container }).reasons, ['PROFILE_MISMATCH']);
    profileCases += 2;
}
for (const edit of [p => { p.approval.version++; }, p => { p.approval.contentSha256 = '0'.repeat(64); },
    p => { p.cells.tu_vi[1].grade = 'MUTATED'; }]) {
    const p = structuredClone(rt); edit(p);
    assert.deepEqual(lookupBrightness(query, { profiles: { [p.profileId]: p } }).reasons, ['APPROVAL_STALE']);
    profileCases++;
}
assert.equal(JSON.stringify(profiles), original);

// Relation effects require the full same-palace, approved, same-profile
// conjunction. Permuting/duplicating firings cannot fabricate a new effect.
const relation = { version: 'claim-relation/v1', id: 'synthetic-only-relation', claims: ['a', 'b'], state: 'APPROVED_CONTRADICTION',
    sourceProfile: 'synthetic-profile', evidenceRefs: ['synthetic-only'], activation: 'approved', approval };
let relationCases = 0;
for (const samePalace of [true, false]) for (const sameProfile of [true, false]) for (const approved of [true, false]) {
    const declaration = structuredClone(relation);
    if (!approved) { declaration.activation = 'inactive'; declaration.state = 'UNRESOLVED'; delete declaration.approval; }
    const firings = [{ claimId: 'a', palace: 'menh' }, { claimId: 'b', palace: samePalace ? 'menh' : 'phu_the' }];
    const claims = [{ claimId: 'a', sourceProfile: 'synthetic-profile' }, { claimId: 'b', sourceProfile: sameProfile ? 'synthetic-profile' : 'other-profile' }];
    const opts = { knownClaimIds: ['a', 'b'], claims };
    const expected = samePalace && sameProfile && approved ? 'CONTRADICTION' : 'NONE';
    const r = diagnoseCoFiring(firings, [declaration], opts);
    assert.equal(r[0].activeEffect, expected);
    assert.deepEqual(diagnoseCoFiring([...firings].reverse().concat(firings[0]), [declaration], opts), r);
    relationCases++;
}
for (const claims of [null, true, 1, '', {}, [], ['a'], ['a', 'a'], ['a', 'missing']])
    assert.equal(validateRelationDeclaration({ ...relation, claims }, { knownClaimIds: ['a', 'b'] }).ok, false);
const unverified = diagnoseCoFiring([{ claimId: 'a', palace: 'menh' }, { claimId: 'b', palace: 'menh' }], [relation],
    { knownClaimIds: ['a', 'b'], claims: [{ claimId: 'a', sourceProfile: 'synthetic-profile' }, { claimId: 'b' }] });
assert.equal(unverified[0].activeEffect, 'NONE');
assert.ok(unverified[0].reasons.includes('PROFILE_UNVERIFIED'));
assert.equal(diagnoseCoFiring(Array(MAX_FIRINGS).fill({ claimId: 'a', palace: 'menh' }), [], { knownClaimIds: ['a'] }).length, 0);
assert.throws(() => diagnoseCoFiring(Array(MAX_FIRINGS + 1).fill({ claimId: 'a', palace: 'menh' }), [], { knownClaimIds: ['a'] }), RangeError);

console.log(JSON.stringify({ oracle: 'synthetic set/Boolean algebra and documented boundary contracts; not source approval',
    hostCases, hostDoubleNegations: hostCases, qualifierCases, invalidQualifierApprovals: badApprovals.length,
    profileCases, relationCases, disabledGateCases: options.length, accessorReads, resolverCalls,
    resourceLimits: { nodes: [64, 65], depth: [8, 9], children: [8, 9], firings: [64, 65] } }));
