// Internal-only structural tests for the claim-to-claim contradiction path.
// Contract under test (docs/engineering/CONTRADICTION_FRAMEWORK.md §2):
//   pipeline.js linkEvidence  : an edge exists only when the declaring claim AND its target
//                               are both applicable to the same statement (same palace).
//   pipeline.js statementFor  : any edge makes availabilityStatus 'contradiction', which
//                               outranks eligible claims, and internalProse is null.
//   engine/contradiction.js   : never picks a winner; 'none' with no edges, else 'unresolved'.
//   interpretation/wholeChart : a topic is 'contradiction' if any of its statements is.
//   synthesis.js approvedSentence : a claim with a non-empty `contradicts` never yields prose.
// Every `synthetic-*` claim below is a clearly synthetic in-memory fixture
// (usage: 'synthetic_test_fixture'). No real claim, decision or binding is changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import pilot from '../../docs/knowledge/pilotClaims.json' with { type: 'json' };
import sourcesDoc from '../../docs/knowledge/sources.json' with { type: 'json' };
import matrixDoc from '../../docs/knowledge/combination-source-matrix.json' with { type: 'json' };
import contract from '../../docs/knowledge/provenance-contract.json' with { type: 'json' };
import combinations from '../src/data/combinations.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { synthesize, TOPICS } from '../src/interpretation/wholeChart.js';
import { approvedSentence } from '../src/interpretation/synthesis.js';
import { contradictionResolution } from '../src/engine/contradiction.js';
import { verifyInterpretationBinding } from '../src/knowledge/interpretationBinding.js';
import { validateKnowledgeBundle } from '../src/knowledge/validateKnowledge.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';

const TAI_2 = 'interp-quanshu-tai-bach-tu-vi-four-adverse-host';
const TAI_6 = 'interp-quanshu-tai-tuvi-pha-quan-host';

function cast(input) {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
}

// Cohort chart on which real claims #2 and #6 co-fire in Tài Bạch (CLAIM_QUALITY_AUDIT §3).
const coFireChart = cast({ day: 15, month: 8, year: 1988, hour: 6, gender: -1 });

const synthetic = (claimId, relatedPalaces, contradicts) => ({
    claimId, usage: 'synthetic_test_fixture', relatedPalaces, ...(contradicts ? { contradicts } : {})
});
const physical = (result, functionId) => result.statements.find((s) => !s.thanOverlay && s.functionId === functionId);

test('contradictionResolution never selects a winner', () => {
    for (const empty of [undefined, null, []]) {
        assert.deepEqual(contradictionResolution(empty), { status: 'none', winner: null, sides: [] });
    }
    const out = contradictionResolution([{ fromClaimId: 'a', toClaimId: 'b', weight: 9 }, { fromClaimId: 'b', toClaimId: 'a' }]);
    assert.deepEqual(out, { status: 'unresolved', winner: null,
        sides: [{ fromClaimId: 'a', toClaimId: 'b' }, { fromClaimId: 'b', toClaimId: 'a' }] });
});

test('current state: no real claim declares contradicts or supports', () => {
    assert.equal(claimsDoc.claims.length, 14);
    for (const claim of [...claimsDoc.claims, ...pilot.claims]) {
        assert.equal(Object.hasOwn(claim, 'contradicts') && claim.contradicts.length > 0, false, claim.claimId);
        assert.equal(Object.hasOwn(claim, 'supports') && claim.supports.length > 0, false, claim.claimId);
    }
});

test('current state: the real catalog raises no contradiction on the 1152-chart cohort', () => {
    let charts = 0;
    for (const input of fixedCoverageInputs()) {
        const result = interpretChart(cast(input), { includeInternal: true });
        assert.equal(result.ok, true);
        for (const s of result.statements) {
            assert.notEqual(s.availabilityStatus, 'contradiction', s.statementId);
            assert.deepEqual(s.contradictoryEvidence, []);
            assert.deepEqual(s.contradictionResolution, { status: 'none', winner: null, sides: [] });
        }
        for (const topic of synthesize(result).topics) assert.notEqual(topic.availabilityStatus, 'contradiction');
        charts++;
    }
    assert.equal(charts, 1152);
});

test('baseline co-fire: #2 and #6 are both eligible in Tài Bạch and both render, uncontradicted', () => {
    const s = physical(interpretChart(coFireChart, { includeInternal: true }), 'tai_bach');
    const eligible = s.claimApplicability.filter((g) => g.eligible).map((g) => g.claimId);
    assert.ok(eligible.includes(TAI_2) && eligible.includes(TAI_6));
    assert.equal(s.availabilityStatus, 'eligible_claims_present');
    assert.equal(typeof s.internalProse, 'string');
    assert.deepEqual(s.contradictoryEvidence, []);
});

test('synthetic declared pair on one palace: contradiction outranks eligible claims and suppresses prose', () => {
    const a = synthetic('synthetic-contra-a', ['tai_bach'], ['synthetic-contra-b']);
    const b = synthetic('synthetic-contra-b', ['tai_bach']);
    const result = interpretChart(coFireChart, { includeInternal: true, claims: [a, b] });
    const s = physical(result, 'tai_bach');
    assert.equal(s.availabilityStatus, 'contradiction');
    assert.deepEqual(s.contradictoryEvidence, [{ fromClaimId: 'synthetic-contra-a', toClaimId: 'synthetic-contra-b' }]);
    assert.deepEqual(s.contradictionResolution, { status: 'unresolved', winner: null,
        sides: [{ fromClaimId: 'synthetic-contra-a', toClaimId: 'synthetic-contra-b' }] });
    assert.equal(s.internalProse, null);
    assert.ok(s.limitations.includes('no_eligible_interpretation_claim'));
    // Real #2 and #6 stay individually eligible; only the statement is withheld.
    assert.ok(s.claimApplicability.find((g) => g.claimId === TAI_2).eligible);
    // Synthetic fixtures are never eligible, yet still raise the conflict (applicability, not eligibility).
    assert.ok(s.claimApplicability.find((g) => g.claimId === 'synthetic-contra-a').reasons.includes('synthetic_fixture'));
    // No other physical palace is affected.
    for (const other of result.statements.filter((x) => !x.thanOverlay && x.functionId !== 'tai_bach')) {
        assert.notEqual(other.availabilityStatus, 'contradiction', other.statementId);
    }
    const topics = Object.fromEntries(synthesize(result).topics.map((t) => [t.topicId, t.availabilityStatus]));
    assert.equal(topics.tai_chinh, 'contradiction');
    // Expected set from the TOPICS map: topics covering tai_bach, plus ban_than only if Thân sits there.
    const thanOnTai = coFireChart.palaces.find((p) => p.isThan)?.functionId === 'tai_bach';
    const expected = new Set(TOPICS.filter((t) => t.palaceTopics.includes('tai_bach') || (t.includeThan && thanOnTai)).map((t) => t.id));
    for (const [topicId, status] of Object.entries(topics)) {
        assert.equal(status === 'contradiction', expected.has(topicId), topicId);
    }
});

test('edges are directional and not de-duplicated', () => {
    const both = interpretChart(coFireChart, { claims: [
        synthetic('synthetic-contra-a', ['tai_bach'], ['synthetic-contra-b']),
        synthetic('synthetic-contra-b', ['tai_bach'], ['synthetic-contra-a'])
    ] });
    assert.deepEqual(physical(both, 'tai_bach').contradictoryEvidence, [
        { fromClaimId: 'synthetic-contra-a', toClaimId: 'synthetic-contra-b' },
        { fromClaimId: 'synthetic-contra-b', toClaimId: 'synthetic-contra-a' }
    ]);
});

test('a synthetic declaration against a real eligible claim withholds that palace', () => {
    const s = physical(interpretChart(coFireChart, { includeInternal: true,
        claims: [synthetic('synthetic-contra-vs-real', ['tai_bach'], [TAI_2])] }), 'tai_bach');
    assert.equal(s.availabilityStatus, 'contradiction');
    assert.deepEqual(s.contradictoryEvidence, [{ fromClaimId: 'synthetic-contra-vs-real', toClaimId: TAI_2 }]);
    assert.equal(s.internalProse, null);
});

test('no edge when the target is not applicable to the same statement (cross-palace or dangling)', () => {
    const result = interpretChart(coFireChart, { claims: [
        synthetic('synthetic-cross-a', ['tai_bach'], ['synthetic-cross-b']),
        synthetic('synthetic-cross-b', ['menh']),
        synthetic('synthetic-dangling', ['tai_bach'], ['synthetic-does-not-exist'])
    ] });
    for (const s of result.statements) {
        assert.notEqual(s.availabilityStatus, 'contradiction', s.statementId);
        assert.deepEqual(s.contradictoryEvidence, []);
    }
});

// synthesis.js:14 (the `contradicts` prose guard) is defence-in-depth and is NOT separately
// tested here: no claim can carry the key and still pass the exact stored-record binding, and
// there is no existing test seam to stub the binding. This test pins only the end-to-end outcome
// (prose null) and that the binding alone already forces it.
test('approvedSentence: a claim carrying contradicts yields no prose (binding mismatch; guard is defence-in-depth)', () => {
    const real = claimsDoc.claims.find((c) => c.claimId === TAI_2);
    assert.equal(typeof approvedSentence(real), 'string');
    for (const contradicts of [['synthetic-contra-b'], []]) {
        const declared = { ...real, contradicts };
        // Binding is exact deep-equality with the stored record, so any added key is a mismatch.
        assert.equal(verifyInterpretationBinding(declared).ok, false);
        assert.equal(approvedSentence(declared), null);
    }
});

test('topic roll-up: one contradicted statement makes a multi-palace topic contradiction (any, not every)', () => {
    const quanHe = TOPICS.find((t) => t.id === 'quan_he');
    assert.deepEqual([...quanHe.palaceTopics].sort(), ['no_boc', 'thien_di']);
    const result = interpretChart(coFireChart, { claims: [
        synthetic('synthetic-contra-nb-a', ['no_boc'], ['synthetic-contra-nb-b']),
        synthetic('synthetic-contra-nb-b', ['no_boc'])
    ] });
    assert.equal(physical(result, 'no_boc').availabilityStatus, 'contradiction');
    assert.notEqual(physical(result, 'thien_di').availabilityStatus, 'contradiction');
    const topic = synthesize(result).topics.find((t) => t.topicId === 'quan_he');
    assert.equal(topic.statementIds.length >= 2, true);
    assert.equal(topic.availabilityStatus, 'contradiction');
});

test('validator rejects a dangling contradicts target in the pilot bundle (interpretation claims are not in its scope)', () => {
    const base = { sources: sourcesDoc, matrix: matrixDoc, pilot, contract, combinationNames: combinations.map((c) => c.name) };
    assert.equal(validateKnowledgeBundle(base).ok, true);
    const bad = { ...base, pilot: { ...pilot, claims: [...pilot.claims,
        { ...pilot.claims[0], claimId: 'synthetic-pilot-link', contradicts: ['synthetic-missing-target'] }] } };
    const checked = validateKnowledgeBundle(bad);
    assert.equal(checked.ok, false);
    assert.ok(checked.errors.some((e) => e.code === 'broken_reference' && e.subject === 'synthetic-pilot-link'));
});
