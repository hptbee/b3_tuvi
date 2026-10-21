// Shadow parity report and differential regression witnesses (internal engineering evidence, not wired).
// Spec: docs/engineering/semantic-engine/G_SHADOW.md. Generator: backend/scripts/shadowParityReport.mjs.
//
// The frozen fixture file stores, per claim, 2 positive and 2 negative cohort witnesses (plus one boundary negative where
// one exists) with the LEGACY outcome written by the generator. This test re-reads each witness through the unchanged
// pipeline gate and through the semantic shadow, so a later change to the legacy gate, the adapter or the condition
// engine breaks it. NOTE: the fixture's expected.semanticStatus is legacy-derived (eligible ? MATCH : NO_MATCH), not a
// recorded semantic output; the fixtures test pins the assumption that makes this sound. No birth field is stored in the report; the fixtures hold cohort indices and synthetic tuple ids only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { adaptClaimCondition } from '../src/knowledge/semantics/claimConditionAdapter.js';
import { SHADOW_CLASSIFICATIONS, runShadowEvaluation } from '../src/knowledge/semantics/shadow.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';
import { castChart, tupleOf } from '../scripts/semanticDiagnosticsReport.mjs';
import { FIXTURE_PATH, FIXTURE_SCHEMA, NEGATIVES, POSITIVES, REPORT_PATH, REPORT_SCHEMA, ROOT, computeShadowParity, legacyGateOf, render } from '../scripts/shadowParityReport.mjs';

const CLAIMS = claimsDoc.claims;
const INPUTS = fixedCoverageInputs();
const readJson = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const readText = (path) => readFileSync(join(ROOT, path), 'utf8').replace(/\r\n?/g, '\n');
const fixtures = readJson(FIXTURE_PATH);
const report = readJson(REPORT_PATH);

let fresh = null;
const computed = () => (fresh ??= computeShadowParity());

/** Structural problems of one witness entry of the committed fixture file. */
function entryProblems(claimId, kind, entry) {
    const problems = [];
    const tag = `${claimId} ${kind}`;
    if (!Number.isInteger(entry?.cohortIndex) || entry.cohortIndex < 0 || entry.cohortIndex >= INPUTS.length) return [`${tag}: bad cohortIndex`];
    if (entry.tupleId !== tupleOf(INPUTS[entry.cohortIndex])) problems.push(`${tag}: tuple does not reproduce`);
    const e = entry.expected;
    if (typeof e?.legacyEligible !== 'boolean' || !Array.isArray(e.legacyReasons)) return [...problems, `${tag}: bad expected`];
    if (e.legacyEligible !== (e.legacyReasons.length === 0)) problems.push(`${tag}: eligible/reasons inconsistent`);
    if (e.semanticStatus !== (e.legacyEligible ? 'MATCH' : 'NO_MATCH')) problems.push(`${tag}: expected semantic status does not follow legacy`);
    if (kind === 'positive' && !e.legacyEligible) problems.push(`${tag}: positive is not eligible`);
    if (kind !== 'positive' && e.legacyEligible) problems.push(`${tag}: ${kind} is eligible`);
    return problems;
}

/** Re-read one witness through the legacy gate and the shadow. Returns problems (empty = the frozen expectation holds). */
function witnessProblems(claim, kind, entry, chart, shadow) {
    const problems = [];
    const tag = `${claim.claimId} ${kind} #${entry.cohortIndex}`;
    const gate = legacyGateOf(chart, claim);
    if (gate.eligible !== entry.expected.legacyEligible) problems.push(`${tag}: legacy eligible ${gate.eligible} != frozen ${entry.expected.legacyEligible}`);
    if (JSON.stringify(gate.reasons) !== JSON.stringify(entry.expected.legacyReasons)) problems.push(`${tag}: legacy reasons changed`);
    const rec = shadow.records.find((r) => r.claimId === claim.claimId);
    if (!rec) return [...problems, `${tag}: no shadow record`];
    if (rec.legacyEligible !== gate.eligible) problems.push(`${tag}: shadow legacy side differs from the pipeline gate`);
    if (rec.semanticStatus !== entry.expected.semanticStatus) problems.push(`${tag}: semantic ${rec.semanticStatus} != frozen ${entry.expected.semanticStatus}`);
    if ((rec.semanticStatus === 'MATCH') !== gate.eligible) problems.push(`${tag}: semantic and legacy disagree`);
    if (rec.classification !== 'PARITY') problems.push(`${tag}: classification ${rec.classification}`);
    return problems;
}

function allWitnesses(doc) {
    const out = [];
    for (const claim of CLAIMS) {
        const f = doc.claims[claim.claimId];
        f.positive.forEach((e) => out.push([claim, 'positive', e]));
        f.negative.forEach((e) => out.push([claim, 'negative', e]));
        if (f.boundaryNegative) out.push([claim, 'boundaryNegative', f.boundaryNegative]);
    }
    return out;
}

function differentialProblems(doc) {
    const byIndex = new Map();
    for (const w of allWitnesses(doc)) {
        if (!byIndex.has(w[2].cohortIndex)) byIndex.set(w[2].cohortIndex, []);
        byIndex.get(w[2].cohortIndex).push(w);
    }
    const problems = [];
    for (const [index, list] of [...byIndex].sort((a, b) => a[0] - b[0])) {
        const chart = castChart(INPUTS[index]);
        const shadow = runShadowEvaluation(chart, { enabled: true });
        assert.equal(shadow.ok, true);
        for (const [claim, kind, entry] of list) problems.push(...witnessProblems(claim, kind, entry, chart, shadow));
    }
    return problems;
}

test('report: committed file equals a fresh computation; totals 14 / 647 / 770 / 16,128, all PARITY', () => {
    const { report: freshReport } = computed();
    assert.equal(readText(REPORT_PATH), render(freshReport), `${REPORT_PATH} is stale (node scripts/shadowParityReport.mjs --write)`);
    assert.equal(report.schema, REPORT_SCHEMA);
    assert.equal(report.cohort.charts, 1152);
    assert.match(report.cohort.inputSha256, /^[0-9a-f]{64}$/);
    assert.ok(report.cohort.applicabilityOutputSha256.startsWith('f6ba17c8'), 'applicability output hash is the handoff cohort hash');
    assert.deepEqual(report.totals, { claims: 14, charts: 1152, chartsWithAnyClaim: 647, claimHits: 770, decisions: 16128,
        classifications: { PARITY: 16128, EXPECTED_UNRESOLVED: 0, CONTRACT_GAP: 0, IMPLEMENTATION_DEFECT: 0, SOURCE_DECISION_REQUIRED: 0 } });
    assert.deepEqual(Object.keys(report.totals.classifications), [...SHADOW_CLASSIFICATIONS]);
    assert.equal(report.claims.length, 14);
    for (const [i, c] of report.claims.entries()) {
        assert.equal(c.claimId, CLAIMS[i].claimId);
        assert.equal(c.decisions, 1152);
        assert.equal(c.classifications.PARITY, 1152, c.claimId);
        assert.equal(c.fires, c.legacyEligible);
        assert.equal(c.semanticMatch, c.legacyEligible, `${c.claimId}: semantic MATCH equals legacy eligible`);
        assert.equal(c.semanticUnresolved, 0);
        assert.equal(c.legacyEligible + c.legacyNotEligible, 1152);
        assert.ok(c.legacyEligible > 0 && c.legacyNotEligible > 0, `${c.claimId}: both outcomes occur`);
    }
    assert.equal(report.claims.reduce((n, c) => n + c.fires, 0), 770);
    assert.deepEqual(Object.fromEntries(report.claims.filter((c) => [1, 2, 7, 9, 12, 13, 14].includes(c.n)).map((c) => [c.n, c.fires])),
        { 1: 2, 2: 22, 7: 18, 9: 92, 12: 88, 13: 96, 14: 114 });
});

test('report: aggregate only, no birth fields, no chart payload, deterministic', () => {
    const text = JSON.stringify(report);
    const forbiddenKeys = new Set(['year', 'month', 'day', 'hour', 'gender', 'input', 'inputs', 'tupleId', 'tuple', 'birth', 'chart', 'palaces', 'lunar', 'solar', 'name', 'prose', 'wording', 'cohortIndex']);
    const walk = (v, path) => {
        if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
        else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
            assert.ok(!forbiddenKeys.has(k), `${path}.${k}: forbidden key`);
            walk(x, `${path}.${k}`);
        }
    };
    walk(report, 'report');
    assert.ok(!/\d{4}-\d{2}-\d{2}/.test(text), 'no date in the report');
    assert.ok(!/ h\d+ g-?1/.test(text), 'no cohort tuple in the report');
    // Determinism: a second computation is byte-identical to the first.
    const second = computeShadowParity();
    assert.equal(render(second.report), render(computed().report));
    assert.equal(render(second.fixtures), render(computed().fixtures));
});

test('fixtures: committed file equals a fresh computation; every claim has >= 2 positive and >= 2 negative, tuples reproduce', () => {
    assert.equal(readText(FIXTURE_PATH), render(computed().fixtures), `${FIXTURE_PATH} is stale (node scripts/shadowParityReport.mjs --write)`);
    assert.equal(fixtures.schema, FIXTURE_SCHEMA);
    assert.equal(fixtures.cohort.charts, 1152);
    assert.equal(fixtures.cohort.inputSha256, report.cohort.inputSha256);
    assert.deepEqual(Object.keys(fixtures.claims), CLAIMS.map((c) => c.claimId));
    const problems = [];
    let boundaries = 0;
    for (const [i, claim] of CLAIMS.entries()) {
        const f = fixtures.claims[claim.claimId];
        assert.equal(f.n, i + 1);
        assert.ok(f.positive.length >= 2 && f.positive.length >= POSITIVES, `${claim.claimId}: >= 2 positives`);
        assert.ok(f.negative.length >= 2 && f.negative.length >= NEGATIVES, `${claim.claimId}: >= 2 negatives`);
        const indices = [...f.positive, ...f.negative, ...(f.boundaryNegative ? [f.boundaryNegative] : [])].map((e) => e.cohortIndex);
        assert.equal(new Set(indices).size, indices.length, `${claim.claimId}: no witness is listed twice`);
        for (const list of [f.positive, f.negative]) assert.deepEqual(list.map((e) => e.cohortIndex), [...list.map((e) => e.cohortIndex)].sort((a, b) => a - b), 'lowest indices first');
        f.positive.forEach((e) => problems.push(...entryProblems(claim.claimId, 'positive', e)));
        f.negative.forEach((e) => problems.push(...entryProblems(claim.claimId, 'negative', e)));
        if (f.boundaryNegative) {
            boundaries++;
            assert.ok([1, 2].includes(f.boundaryNegative.rank));
            problems.push(...entryProblems(claim.claimId, 'boundaryNegative', f.boundaryNegative));
        } else {
            // a boundary can only be missing when the whole claim is one star_present leaf (an absent star is the only way to fail)
            const adapted = adaptClaimCondition(claim);
            assert.ok(adapted.status === 'ADAPTED' && adapted.node.op === 'star_present', `${claim.claimId}: boundary may only be absent for a single star_present claim`);
        }
    }
    assert.deepEqual(problems, []);
    // `expected.semanticStatus` in the fixture is LEGACY-DERIVED (eligible ? MATCH : NO_MATCH), not a semantic output.
    // That mapping is only sound while every non-eligible decision is a pure condition miss. Pin the assumption:
    // ADAPTED claims fail with exactly ['conditions_not_met']; the FORMULA_BOUND claim (#1) fails only with its own
    // delegated formula codes (formula_runtime_not_matched / year_stem_not_met, the documented boundary cases).
    const formulaCodes = new Set(['formula_runtime_not_matched', 'year_stem_not_met']);
    for (const claim of CLAIMS) {
        const f = fixtures.claims[claim.claimId];
        for (const e of [...f.negative, ...(f.boundaryNegative ? [f.boundaryNegative] : [])]) {
            const reasons = e.expected.legacyReasons;
            if (f.adapterStatus === 'FORMULA_BOUND') {
                assert.ok(reasons.length > 0 && reasons.every((r) => formulaCodes.has(r)), `${claim.claimId} #${e.cohortIndex}: ${reasons}`);
            } else {
                assert.deepEqual(reasons, ['conditions_not_met'], `${claim.claimId} #${e.cohortIndex}`);
            }
        }
    }
    assert.equal(boundaries, 7, 'claims 1 to 7 have a boundary negative; 8 to 14 are single star_present leaves');
    // The fixture carries claim ids, cohort indices, synthetic tuple ids, legacy reasons and statuses only.
    const keys = new Set();
    const collect = (v) => { if (Array.isArray(v)) v.forEach(collect); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { keys.add(k); collect(x); }); };
    collect(Object.values(fixtures.claims));
    assert.deepEqual([...keys].sort(),
        ['adapterStatus', 'boundaryNegative', 'cohortIndex', 'expected', 'legacyEligible', 'legacyReasons', 'n', 'negative', 'positive', 'rank', 'semanticStatus', 'tupleId']);
});

test('differential: every witness agrees between the legacy gate, the shadow semantic status and the frozen expectation', () => {
    assert.deepEqual(differentialProblems(fixtures), []);
    const witnesses = allWitnesses(fixtures);
    assert.equal(witnesses.filter(([, k]) => k === 'positive').length, 28);
    assert.equal(witnesses.filter(([, k]) => k === 'negative').length, 28);
    assert.equal(witnesses.filter(([, k]) => k === 'boundaryNegative').length, 7);
});

test('differential checker detects a changed legacy or semantic outcome (tampered fixtures)', () => {
    const tamper = (mutate) => { const copy = structuredClone(fixtures); mutate(copy); return copy; };
    const id = CLAIMS[1].claimId; // claim 2: and / or tree with a boundary negative
    // frozen legacy outcome flipped
    assert.ok(differentialProblems(tamper((d) => {
        const e = d.claims[id].positive[0].expected;
        e.legacyEligible = false; e.legacyReasons = ['conditions_not_met']; e.semanticStatus = 'NO_MATCH';
    })).length > 0);
    // frozen semantic status flipped only
    assert.ok(differentialProblems(tamper((d) => { d.claims[id].negative[0].expected.semanticStatus = 'MATCH'; })).length > 0);
    // a positive witness filed as a negative
    assert.ok(entryProblems(id, 'negative', structuredClone(fixtures.claims[id].positive[0])).length > 0);
    // a tuple that does not reproduce, and an out of range index
    assert.ok(entryProblems(id, 'positive', { ...fixtures.claims[id].positive[0], tupleId: '1990-01-01 h0 g1' }).length > 0);
    assert.ok(entryProblems(id, 'positive', { ...fixtures.claims[id].positive[0], cohortIndex: 99999 }).length > 0);
});
