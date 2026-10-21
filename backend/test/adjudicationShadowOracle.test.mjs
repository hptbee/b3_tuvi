import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import claims from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { cohortInputs, expectedEligibility, predicateContracts } from './fixtures/independentContracts.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { runShadowEvaluation } from '../src/knowledge/semantics/shadow.js';
import { RECORD_GRANTS } from '../src/knowledge/projection/releasePolicy.js';

// Independent literal expectations on observed placements, NOT a claim that
// calling both evaluators establishes source truth. #1 still delegates formula
// execution; the literal external predicate here is a separate regression oracle.
const baseline = 'fc7278bc2d5edf849d88d8cf8efc5f52ebb911e8';
const inputs = cohortInputs();
assert.equal(createHash('sha256').update(JSON.stringify(inputs)).digest('hex'),
    '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
assert.deepEqual(RECORD_GRANTS, { runtimeApproval: [], publicRelease: [], sourceReview: [] });
assert.equal(claims.claims.length, 14);
assert.ok(claims.claims.every(claim => claim.releasePermission === 'withheld' && claim.expertVerified === false));
const snapshotClaims = JSON.stringify(claims), snapshotGrants = JSON.stringify(RECORD_GRANTS);
const rows = Object.fromEntries(predicateContracts.map(([id]) => [id, { eligible: 0, basis: null, positive: null, negative: null }]));
let decisions = 0, hits = 0, chartsEligible = 0, adapted = 0, delegated = 0;
for (const input of inputs) {
    const lunar = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: lunar, tuviInfo: calculateTuVi(lunar.canIndex,
        lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth, hourBranchIndex(input.hour), input.gender, lunar.isLeapMonth) });
    assert.equal(chart.ok, true);
    const chartBefore = JSON.stringify(chart), legacy = interpretChart(chart);
    assert.equal(legacy.ok, true);
    const publicBefore = publicAnalysis(legacy);
    assert.deepEqual(runShadowEvaluation(chart), { enabled: false, gate: 'internal-shadow-evaluation/v1' });
    const shadow = runShadowEvaluation(chart, { enabled: true });
    assert.equal(shadow.ok, true);
    assert.equal(shadow.records.length, 14);
    assert.equal(Object.isFrozen(shadow), true);
    let any = false;
    for (const [index, contract] of predicateContracts.entries()) {
        const [id, target] = contract, expected = expectedEligibility(contract, chart), row = rows[id];
        const statement = legacy.statements.find(s => s.functionId === target && !s.thanOverlay);
        const gates = statement.claimApplicability.filter(g => g.claimId === id);
        const records = shadow.records.filter(r => r.claimId === id);
        assert.equal(gates.length, 1); assert.equal(records.length, 1);
        const record = records[0], witness = `${id} ${JSON.stringify(input)}`;
        assert.equal(gates[0].eligible, expected, `${witness} legacy vs literal`);
        assert.equal(record.legacyEligible, expected, `${witness} shadow legacy vs literal`);
        assert.equal(record.semanticStatus, expected ? 'MATCH' : 'NO_MATCH', `${witness} semantic vs literal`);
        assert.equal(record.classification, 'PARITY', witness);
        assert.equal(record.parityBasis, index === 0 ? 'FORMULA_DELEGATED' : 'ADAPTED_PARITY');
        row.basis = record.parityBasis;
        if (index === 0) delegated++; else adapted++;
        assert.equal(gates[0].publicRelease, false);
        assert.equal(statement.publicInterpretationReleased, false);
        row.eligible += Number(expected); row[expected ? 'positive' : 'negative'] ??= input;
        hits += Number(expected); any ||= expected; decisions++;
    }
    chartsEligible += Number(any);
    assert.equal(JSON.stringify(chart), chartBefore);
    assert.deepEqual(interpretChart(chart), legacy, 'enabled comparator changed default interpretation');
    assert.deepEqual(publicAnalysis(interpretChart(chart)), publicBefore, 'enabled comparator changed public projection');
    for (const statement of publicBefore.statements) {
        assert.equal(statement.prose, null); assert.equal(statement.publicInterpretationReleased, false);
        for (const key of ['claimIds', 'claimApplicability', 'ruleEvidence', 'sourceReferences', 'supportingEvidence', 'contradictoryEvidence'])
            assert.deepEqual(statement[key], []);
    }
}
assert.deepEqual([inputs.length, decisions, hits, chartsEligible, adapted, delegated], [1152, 16128, 770, 647, 14976, 1152]);
for (const row of Object.values(rows)) assert.ok(row.positive && row.negative);
assert.equal(JSON.stringify(claims), snapshotClaims); assert.equal(JSON.stringify(RECORD_GRANTS), snapshotGrants);
const evidence = { schemaVersion: 1, baseline, oracle: 'independent literal predicates on observed placements; no source/expert approval',
    charts: inputs.length, decisions, claimHits: hits, eligibleCharts: chartsEligible, adaptedComparisons: adapted,
    formulaDelegatedObservations: delegated, withheldClaims: 14, publicRelease: 0,
    basisLimit: 'formula-delegated parity is not a second independent implementation; literal expectations are separately checked',
    grants: RECORD_GRANTS, claimsSha256: createHash('sha256').update(readFileSync(new URL('../../docs/knowledge/interpretation-claims.json', import.meta.url))).digest('hex'), rows };
if (process.argv.includes('--report')) writeFileSync(new URL('../../docs/engineering/quality/independent-adjudication-audit/shadow-oracle-evidence.json', import.meta.url), `${JSON.stringify(evidence, null, 2)}\n`);
console.log(JSON.stringify({ decisions, adaptedComparisons: adapted, formulaDelegatedObservations: delegated,
    eligibleCharts: chartsEligible, claimHits: hits, withheldClaims: 14, publicRelease: 0 }));
