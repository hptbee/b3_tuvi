import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { adaptClaimCondition, adaptConditionTree } from '../src/knowledge/semantics/claimConditionAdapter.js';
import { runShadowEvaluation, SHADOW_GATE } from '../src/knowledge/semantics/shadow.js';
import { coHostBranches, relationShadowForChart } from '../src/knowledge/semantics/shadowRelations.js';
import { loadScenarios, validateScenario } from '../src/knowledge/semantics/diagnostics.js';
import { loadBrightnessProfiles, lookupBrightness, evaluateBrightnessLeaf, profileContentSha256, validateBrightnessProfile } from '../src/knowledge/semantics/brightnessProfiles.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { syntheticChart } from './fixtures/conditionalChart.mjs';

// Synthetic engineering contracts and independently literal ring arithmetic;
// not source adjudication, real approvals or expert-verified charts.
const started = performance.now();
let adapterCases = 0;
for (const [spelling, expected] of [['Tí', 1], ['Tý', 1], ['Tị', 6], ['Tỵ', 6]]) {
    const out = adaptConditionTree({ op: 'branch', target: 'menh', branches: [spelling] });
    assert.equal(out.status, 'ADAPTED');
    assert.deepEqual(out.node.branchIds, [expected]);
    adapterCases++;
}
for (const spelling of ['Ty', 'Tỵ.', ' Ty', 'Tý ', 'ty', '']) {
    assert.equal(adaptConditionTree({ op: 'branch', target: 'menh', branches: [spelling] }).status, 'UNSUPPORTED');
    adapterCases++;
}
const tree = { op: 'star_present', target: 'menh', star: 'Tử Vi' };
for (const star of ['Tử Vi (M)', 'tử vi', ' Tử Vi', 'Tử Vi ', 'UNKNOWN']) {
    assert.equal(adaptConditionTree({ ...tree, star }).status, 'UNSUPPORTED'); adapterCases++;
}
const claim = { claimId: 'synthetic-audit', conditionTree: tree, relatedPalaces: ['menh'], sourceProfile: 'synthetic' };
for (const extra of [{ formulaCatalogId: 'tu_phu_dong_cung' }, { yearStem: 'Giáp' }, { conditions: { anything: true } },
    { relatedStars: ['Tử Vi'] }, { rule: 'source-only' }]) {
    const result = adaptClaimCondition({ ...claim, ...extra });
    assert.equal(result.status, 'UNSUPPORTED');
    assert.ok(result.reasons.includes('MIXED_CONDITION_SOURCES')); adapterCases++;
}
let getterReads = 0;
const getterClaim = { ...claim };
Object.defineProperty(getterClaim, 'conditionTree', { enumerable: true, get() { getterReads++; return tree; } });
assert.equal(adaptClaimCondition(getterClaim).status, 'UNSUPPORTED');
assert.equal(getterReads, 0);
const forbiddenRead = new Proxy({}, { get() { throw Error('disabled path read'); }, ownKeys() { throw Error('disabled path enumerated'); } });
const hiddenEnabled = Object.defineProperty({}, 'enabled', { value: true, enumerable: false });
const accessorEnabled = { get enabled() { getterReads++; return true; } };
for (const options of [undefined, null, {}, { enabled: 1 }, { enabled: 'true' }, Object.create({ enabled: true }), hiddenEnabled, accessorEnabled])
    assert.deepEqual(runShadowEvaluation(forbiddenRead, options), { enabled: false, gate: SHADOW_GATE });
assert.equal(getterReads, 0);

// Literal geometry from the two ring offsets: TuVi/Phu at3,9; Co/Cu at4,10;
// Liem/Tuong at1,7. Non-ring stars cannot narrow these host branches.
let hostCases = 0;
for (const [stars, expected] of [[['tu_vi', 'thien_phu'], [3, 9]], [['thien_co', 'cu_mon'], [4, 10]],
    [['liem_trinh', 'thien_tuong'], [1, 7]], [['tu_vi', 'thien_co'], []]]) {
    for (const input of [stars, [...stars].reverse(), [...stars, stars[0]], [...stars, 'kinh_duong']]) {
        assert.deepEqual(coHostBranches(input), expected); hostCases++;
    }
}
const records = [
    { claimId: 'a', relatedPalaces: ['menh'], sourceProfile: 'p' },
    { claimId: 'b', relatedPalaces: ['menh'], sourceProfile: 'q' },
    { claimId: 'c', relatedPalaces: ['phu_the'], sourceProfile: 'q' }
];
let relationCases = 0;
for (const [ids, expected] of [[['a', 'b'], 'SOURCE_PROFILE_DISAGREEMENT'], [['a', 'c'], 'DISTINCT_CONTEXT']]) {
    for (const permuted of [ids, [...ids].reverse(), [...ids, ids[0]]]) {
        const out = relationShadowForChart(permuted, { claims: records, profiles: ['p', 'q'] });
        assert.equal(out.length, 1); assert.equal(out[0].structuralState, expected);
        assert.equal(out[0].activeEffect, 'NONE'); relationCases++;
    }
}
const unknown = relationShadowForChart(['a', 'b'], { claims: records, profiles: ['p'] })[0];
assert.deepEqual(unknown.sourceProfiles, ['p', null]);
assert.equal(unknown.structuralState, 'UNRESOLVED');
assert.equal(unknown.activeEffect, 'NONE');

// All approvals below are in-memory, synthetic shapes. The loaded source data
// stays unapproved and is never written. Literal grades pin data-transcription
// cells only; they do not establish a source interpretation or a real grant.
const profiles = loadBrightnessProfiles(), original = JSON.stringify(profiles);
const w2 = structuredClone(profiles['w2-iztro-juan2']);
const approve = p => {
    p.contentSha256 = profileContentSha256(p);
    p.approval = { status: 'approved', ref: 'SYNTHETIC_AUDIT_NOT_A_DECISION', decisionRef: 'Q-BR-99',
        reviewers: ['SYNTHETIC-A', 'SYNTHETIC-B'], covers: ['INF-W2-FOLD-01'], version: p.version, contentSha256: p.contentSha256 };
    return p;
};
approve(w2);
assert.deepEqual(validateBrightnessProfile(w2), [], 'synthetic approval control remains structurally valid');
const lookup = (p, query = {}) => lookupBrightness({ profileId: p.profileId, starId: 'tu_vi', branch: 2, ...query }, { profiles: { [p.profileId]: p } });
assert.equal(lookup(w2).grade, '廟');
assert.deepEqual(lookup(w2, { useRawLabel: true }).reasons, ['RAW_LABEL']);
assert.equal(lookup(w2, { useRawLabel: true }).grade, '入廟');
const noFold = structuredClone(w2); noFold.approval.covers = [];
for (const useRawLabel of [undefined, false, 1, 'true', {}, []]) {
    const out = lookup(noFold, { useRawLabel });
    assert.equal(out.status, 'UNRESOLVED'); assert.deepEqual(out.reasons, ['FOLD_NOT_APPROVED']);
}
const twoInferences = structuredClone(w2);
twoInferences.cells.tu_vi[2].inferenceIds.push('SYNTHETIC-SECOND-INFERENCE');
twoInferences.inferences.push({ id: 'SYNTHETIC-SECOND-INFERENCE', statement: 'Synthetic audit dependency only; no source interpretation.' });
approve(twoInferences);
assert.deepEqual(validateBrightnessProfile(twoInferences), [], 'declare the synthetic dependency before testing coverage');
assert.deepEqual(lookup(twoInferences).reasons, ['FOLD_NOT_APPROVED'], 'all synthetic dependencies need coverage');
twoInferences.approval.covers.push('SYNTHETIC-SECOND-INFERENCE');
assert.equal(lookup(twoInferences).grade, '廟');
const unregistered = structuredClone(w2); unregistered.source.registered = false; approve(unregistered);
assert.ok(lookup(unregistered).reasons.includes('EDITION_NOT_REGISTERED'));
assert.equal(lookup(unregistered).status, 'UNRESOLVED');
assert.deepEqual(lookup(w2, { version: 999 }).reasons, ['PROFILE_VERSION_MISMATCH']);
const facts = adaptChartFacts(syntheticChart());
for (const grades of [[], ['廟', null], ['廟', 1], [null], [''], ['廟', {}]]) {
    const leaf = evaluateBrightnessLeaf(w2.profileId, { op: 'brightness_in', target: 'menh', star: 'tu_vi', grades }, facts,
        { profiles: { [w2.profileId]: w2 } });
    assert.equal(leaf.result, 'UNRESOLVED'); assert.deepEqual(leaf.reasons, ['INVALID_LEAF']);
}
assert.equal(JSON.stringify(profiles), original);

// Regression for the previous deep-JSON preflight throw. This is exact behavior
// evidence, not a timing assertion or a claim that every runner input is bounded.
const scenario = structuredClone(Object.values(loadScenarios())[0]);
scenario.readings[0].condition = JSON.parse('{"op":"not","item":'.repeat(10000)
    + '{"op":"host_stars","target":"menh","stars":["tu_vi"],"mode":"includes"}' + '}'.repeat(10000));
const invalid = validateScenario(scenario);
assert.equal(invalid.ok, false);
assert.ok(invalid.errors.some(error => error.includes('acyclic bounded data')));

console.log(JSON.stringify({ classification: 'synthetic engineering and independent literal ring geometry; not source approval',
    adapterCases, disabledShadowGateCases: 8, hostCases, relationCases, unknownProfileCase: 1,
    rawLabelShapes: 6, invalidLeafGrades: 6, getterReads, deepJsonNodes: 10001,
    elapsedMs: Math.round(performance.now() - started), performanceClaim: 'finite selected workload only; no speed threshold or regression claim' }));
