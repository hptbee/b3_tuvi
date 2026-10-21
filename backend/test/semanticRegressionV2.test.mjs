import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { predicateContracts, expectedEligibility, cohortInputs } from './fixtures/independentContracts.mjs';
import { candidates, context, hasOriginalFour } from './fixtures/semanticCandidatesV2.mjs';

const cast = input => {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
};
const summary = Object.fromEntries(candidates.map(c => [c.id, { claimNumber: c.claim, before: 0, after: 0, gained: 0, lost: 0,
    witnesses: {}, requiresOwnerDecision: true, productionActivated: false }]));
let decisions = 0, complementaryCharts = 0;
for (const input of cohortInputs()) {
    const chart = cast(input), before = JSON.stringify(chart);
    const reading = interpretChart(chart);
    assert.equal(reading.ok, true);
    const physical = reading.statements.filter(s => !s.thanOverlay);
    for (const contract of predicateContracts) {
        const statement = physical.find(s => s.functionId === contract[1]);
        const gate = statement.claimApplicability.find(g => g.claimId === contract[0]);
        assert.equal(gate.eligible, expectedEligibility(contract, chart), `${contract[0]} ${JSON.stringify(input)}`);
        assert.equal(gate.publicRelease, false);
        decisions++;
    }
    if (expectedEligibility(predicateContracts[1], chart) && expectedEligibility(predicateContracts[5], chart)) {
        const tai = physical.find(s => s.functionId === 'tai_bach');
        assert.equal(tai.contradictionResolution.status, 'none');
        assert.deepEqual(tai.contradictoryEvidence, []);
        assert.equal(tai.publicInterpretationReleased, false);
        complementaryCharts++;
    }
    for (const c of candidates) {
        const contract = predicateContracts[c.claim - 1], ctx = context(chart, contract[1], input);
        const current = expectedEligibility(contract, chart);
        const proposed = c.include ? c.include(ctx) : current && c.keep(ctx);
        const row = summary[c.id];
        row.before += Number(current); row.after += Number(proposed);
        row.gained += Number(!current && proposed); row.lost += Number(current && !proposed);
        const outcome = !current && proposed ? 'gained' : current && !proposed ? 'lost' : proposed ? 'retained' : 'negative';
        row.witnesses[outcome] ??= input;
        if (c.claim === 2 && !current && proposed) {
            assert.equal(hasOriginalFour(ctx.host), false);
            assert.ok(ctx.majorCount > 1, 'six-only gains require cohost scope adjudication');
        }
    }
    assert.equal(JSON.stringify(chart), before, 'candidate analysis changed chart');
}
assert.equal(decisions, 16128);
assert.equal(complementaryCharts, 2);
for (const c of candidates) {
    const row = summary[c.id];
    assert.equal(row.lost, c.expectedLost ?? 0, c.id);
    assert.equal(row.gained, c.expectedGained ?? 0, c.id);
    assert.equal(row.after, row.before - row.lost + row.gained);
    assert.ok(row.witnesses.negative, c.id);
    assert.ok(row.witnesses.retained || row.witnesses.lost, c.id);
}
// Explicit real chart branch and stem near misses, not unreachable edited metadata.
for (const [input, claim, expected] of [
    [{ day: 15, month: 11, year: 1986, hour: 6, gender: -1 }, 1, false],
    [{ day: 15, month: 8, year: 1984, hour: 6, gender: -1 }, 7, false],
    [{ day: 15, month: 11, year: 1984, hour: 0, gender: -1 }, 7, true]
]) assert.equal(expectedEligibility(predicateContracts[claim - 1], cast(input)), expected);
// Outside-cohort latent example, explicitly segregated from cohort metrics.
const latent = { day: 7, month: 2, year: 1984, hour: 0, gender: 1 }, chart = cast(latent);
assert.equal(expectedEligibility(predicateContracts[0], chart), true);
assert.equal(candidates[0].keep(context(chart, 'menh', latent)), false);
console.log(JSON.stringify({ classification: 'RULE_DERIVED_ORACLE for current predicate execution; counterfactual filters require owner decisions',
    decisions, charts: 1152, complementaryCharts, candidates: summary }));
