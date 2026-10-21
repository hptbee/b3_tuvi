import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { predicateContracts, expectedEligibility, cohortInputs } from './fixtures/independentContracts.mjs';

test('14 independent predicate contracts on all 1152 real charts; release remains withheld', () => {
    const inputs = cohortInputs();
    assert.equal(inputs.length, 1152);
    assert.equal(createHash('sha256').update(JSON.stringify(inputs)).digest('hex'),
        '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
    assert.deepEqual(claimsDoc.claims.map(c => c.claimId).sort(), predicateContracts.map(c => c[0]).sort());
    const counts = Object.fromEntries(predicateContracts.map(([id]) => [id, { positive: 0, negative: 0 }]));
    const witnesses = {};
    let chartHits = 0, claimHits = 0;
    for (const input of inputs) {
        const l = solarToLunar(input.day, input.month, input.year);
        const chart = normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
            l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
        assert.equal(chart.ok, true);
        const reading = interpretChart(chart);
        assert.equal(reading.ok, true);
        const physical = reading.statements.filter(s => !s.thanOverlay);
        assert.equal(physical.length, 12);
        let any = false;
        for (const contract of predicateContracts) {
            const [id, target] = contract;
            const expected = expectedEligibility(contract, chart);
            const statement = physical.find(s => s.functionId === target);
            assert.ok(statement);
            const gates = statement.claimApplicability.filter(g => g.claimId === id);
            assert.equal(gates.length, 1, id);
            assert.equal(gates[0].eligible, expected, `${id}: ${JSON.stringify(input)}`);
            assert.equal(gates[0].publicRelease, false, id);
            assert.equal(statement.publicInterpretationReleased, false);
            assert.equal(statement.prose, null);
            counts[id][expected ? 'positive' : 'negative']++;
            witnesses[id] ??= {};
            witnesses[id][expected ? 'positive' : 'negative'] ??= input;
            any ||= expected;
            claimHits += Number(expected);
        }
        chartHits += Number(any);
    }
    // Reference pins detect cohort drift; the per-chart independent checks are the oracle.
    assert.equal(chartHits, 647, 'cohort applicability discrepancy');
    assert.equal(claimHits, 770, 'cohort claim-hit discrepancy');
    for (const [id, c] of Object.entries(counts)) {
        assert.ok(c.positive > 0 && c.negative > 0, `${id}: missing real positive/negative`);
        assert.equal(c.positive + c.negative, 1152);
    }
    assert.equal(new Set(predicateContracts.map(c => c[1])).size, 9);
    console.log(JSON.stringify({ classification: 'RULE_DERIVED_ORACLE for predicates; placements unverified', charts: 1152,
        chartHits, claimHits, claims: counts, witnesses }));
});
