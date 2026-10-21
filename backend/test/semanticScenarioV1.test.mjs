import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { cohortInputs, predicateContracts, expectedEligibility } from './fixtures/independentContracts.mjs';
import { semanticScenarios, evaluateScenario, validateScenario, scenarioContext, SCENARIO_STATES } from './fixtures/semanticScenarioV1.mjs';

// Packet numbers/examples are comparison targets, not generators of our predicates.
const packets = ['claims_01_02_07', 'claims_09_12_13_14'].map(name => ({
    file: `docs/engineering/quality/adjudication/${name}.json`,
    data: JSON.parse(readFileSync(new URL(`../../docs/engineering/quality/adjudication/${name}.json`, import.meta.url), 'utf8'))
}));
const packetRows = new Map();
for (const { data } of packets) for (const c of Array.isArray(data.claims) ? data.claims : Object.values(data.claims)) {
    for (const [id, row] of Array.isArray(c.interpretations) ? c.interpretations.map(r => [r.id, r]) : Object.entries(c.interpretations))
        packetRows.set(id, { claimNumber: c.n, ...row });
}
assert.equal(semanticScenarios.length, 69);
assert.equal(new Set(semanticScenarios.map(s => s.id)).size, semanticScenarios.length);
assert.deepEqual([...new Set(semanticScenarios.map(s => s.state))].sort(), [...SCENARIO_STATES].sort());
for (const s of semanticScenarios) assert.equal(validateScenario(s), true, s.id);
const executable = semanticScenarios.filter(s => packetRows.has(s.id));
assert.equal(executable.length, 61);
assert.deepEqual(executable.map(s => s.id).sort(), [...packetRows.keys()].sort());
const summaries = Object.fromEntries(executable.map(s => [s.id, { claimNumber: s.claimNumber, state: s.state, before: 0, after: 0,
    gained: 0, lost: 0, noteFires: 0, bySex: { male: 0, female: 0 }, witnesses: {} }]));
const inputs = cohortInputs();
assert.equal(createHash('sha256').update(JSON.stringify(inputs)).digest('hex'), '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
let decisions = 0, anyChart = 0, hits = 0;
const cast = input => {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
};
const sampleCharts = new Map();
for (const input of inputs) {
    const chart = cast(input), snapshot = JSON.stringify(chart), reading = interpretChart(chart);
    assert.equal(chart.ok, true); assert.equal(reading.ok, true);
    let any = false;
    for (const contract of predicateContracts) {
        const expected = expectedEligibility(contract, chart);
        const host = reading.statements.find(s => !s.thanOverlay && s.functionId === contract[1]);
        const actual = host.claimApplicability.find(g => g.claimId === contract[0]);
        assert.equal(actual.eligible, expected, `${contract[0]} ${JSON.stringify(input)}`);
        assert.equal(actual.publicRelease, false); assert.equal(host.publicInterpretationReleased, false);
        hits += Number(expected); any ||= expected; decisions++;
    }
    anyChart += Number(any);
    const contexts = new Map([1, 2, 7, 9, 12, 13, 14].map(n => [n, scenarioContext(chart, n, input)]));
    for (const s of executable) {
        const ctx = contexts.get(s.claimNumber), result = evaluateScenario(s, ctx), selected = result.outcome === 'MATCH';
        const row = summaries[s.id];
        assert.ok(['MATCH', 'NO_MATCH'].includes(result.outcome));
        row.before += Number(ctx.current); row.after += Number(selected); row.noteFires += Number(result.noteSelected);
        row.gained += Number(!ctx.current && selected); row.lost += Number(ctx.current && !selected);
        row.bySex[input.gender === 1 ? 'male' : 'female'] += Number(selected);
        const category = !ctx.current && selected ? 'gained' : ctx.current && !selected ? 'lost' : selected ? 'positive' : 'negative';
        row.witnesses[category] ??= input;
    }
    if (input.month === 2 && input.year === 1984 && input.hour === 0) sampleCharts.set(input.gender, chart);
    assert.equal(JSON.stringify(chart), snapshot, 'scenario changed observed chart');
}
assert.deepEqual([decisions, anyChart, hits], [16128, 647, 770]);
let packetCaseChecks = 0;
for (const s of executable) {
    const actual = summaries[s.id], target = packetRows.get(s.id);
    assert.equal(actual.after, target.cohort?.firesAfter ?? target.firesAfter,
        `${s.id}: independently computed count disagrees with packet; first gained/lost=${JSON.stringify(actual.witnesses)}`);
    if (target.alternativeCaseNoteFires !== undefined) assert.equal(actual.noteFires, target.alternativeCaseNoteFires, `${s.id}: optional-note count`);
    assert.equal(actual.after, actual.before + actual.gained - actual.lost);
    assert.ok(actual.witnesses.negative, s.id);
    if (actual.after) assert.ok(actual.witnesses.positive || actual.witnesses.gained, s.id);
    for (const [cases, expected] of [[target.positives ?? target.positiveCases ?? [], 'MATCH'],
        [target.negatives ?? target.negativeCases ?? [], 'NO_MATCH']]) for (const example of cases) {
        let input;
        if (example.input) {
            const [year, month, day, hour, gender] = example.input;
            input = { year, month, day, hour, gender };
        } else {
            const match = /^(\d{4})-(\d{2})-(\d{2}) h(\d+) g(-?1)$/.exec(example.tuple);
            assert.ok(match, `${s.id}: unrecognized packet tuple`);
            const [, year, month, day, hour, gender] = match.map(Number);
            input = { year, month, day, hour, gender };
        }
        assert.equal(evaluateScenario(s, scenarioContext(cast(input), s.claimNumber, input)).outcome, expected,
            `${s.id}: packet case disagrees with independent selection ${JSON.stringify(input)}`);
        packetCaseChecks++;
    }
}
// A source/owner ambiguity is unresolved even when a chart satisfies every current host check.
const context = scenarioContext(sampleCharts.get(1), 14, { gender: 1 });
for (const s of semanticScenarios.filter(s => !packetRows.has(s.id))) assert.equal(evaluateScenario(s, context).outcome, 'UNRESOLVED', s.id);
assert.equal(evaluateScenario(executable[0], null).outcome, 'UNRESOLVED');
assert.equal(evaluateScenario({ ...executable[0], productionActivated: true }, context).outcome, 'UNRESOLVED');
assert.equal(evaluateScenario({ ...executable[0], selection: { unsupportedBrightness: true } }, context).outcome, 'UNRESOLVED');
assert.equal(evaluateScenario({ ...executable[0], selection: { excludeGroup: 'UNKNOWN' } }, context).outcome, 'UNRESOLVED');
assert.equal(evaluateScenario({ ...executable[0], selection: { soleMajor: 'yes' } }, context).outcome, 'UNRESOLVED');
assert.equal(evaluateScenario(executable[0], { ...context, current: undefined }).outcome, 'UNRESOLVED');
const experimental = executable.find(s => s.id === '9B');
let malformedOperandCases = 0;
for (const selection of [{ excludeMajors: ['unknown_source_star'] }, { excludeMajors: [] }, { excludeMajors: Array(1) },
    { excludeMajors: [''] }, { excludeMajors: [null] }, { excludeMajors: 'thien_co' },
    { noteMajor: 'unknown_source_star' }, { noteMajor: '' }, { noteMajor: null }]) {
    const invalid = { ...experimental, selection };
    assert.equal(validateScenario(invalid), false);
    assert.deepEqual(evaluateScenario(invalid, context), { outcome: 'UNRESOLVED', reason: 'INVALID_SCENARIO' });
    malformedOperandCases++;
}
const relabelled = [
    { ...experimental, state: 'CURRENT_APPROVED_BEHAVIOR', decisionRequired: false },
    { ...executable[0], selection: { excludeGroup: 'SIX' } },
    { ...executable[0], claimNumber: 14 },
    { ...executable[0], state: 'EXPERIMENTAL_READING', decisionRequired: true }
];
for (const invalid of relabelled) assert.deepEqual(evaluateScenario(invalid, context),
    { outcome: 'UNRESOLVED', reason: 'INVALID_SCENARIO' });
// Same birth date/hour, changed owner sex: the combined restrictions have genuinely different outcomes.
for (const id of ['13G-male+B-host', '14P-T+male']) {
    const s = executable.find(s => s.id === id), maleWitness = summaries[id].witnesses.positive;
    const male = scenarioContext(cast(maleWitness), s.claimNumber, maleWitness);
    const femaleInput = { ...maleWitness, gender: -1 }, female = scenarioContext(cast(femaleInput), s.claimNumber, femaleInput);
    assert.equal(evaluateScenario(s, male).outcome, 'MATCH');
    assert.equal(evaluateScenario(s, female).outcome, 'NO_MATCH');
}
const evidence = { schemaVersion: 1, baseline: '0161af342d5b2fb962c12c8a491dc8f5f2afa80c',
    classification: 'independent literal selection mathematics relative to engine placements; not expert/source approval',
    current: { claims: 14, decisions, charts: inputs.length, anyEligible: anyChart, claimHits: hits, released: 0 },
    scenarioCount: semanticScenarios.length, executableReadings: executable.length, unresolvedRecords: 8,
    failclosedBoundaries: { malformedOperandCases, relabelledCurrentCases: relabelled.length },
    packetComparisons: { countMismatches: 0, packetCaseChecks,
        optionalNoteCountsChecked: executable.filter(s => packetRows.get(s.id).alternativeCaseNoteFires !== undefined).length },
    sourceDigests: packets.map(({ file }) => ({ file, sha256: createHash('sha256').update(readFileSync(new URL(`../../${file}`, import.meta.url))).digest('hex') })),
    scenarios: summaries };
if (process.argv.includes('--report')) writeFileSync(new URL('../../docs/engineering/quality/semantic-engine-v1-validation/domain-evidence.json', import.meta.url), `${JSON.stringify(evidence, null, 2)}\n`);
console.log(`semantic scenario v1: ${executable.length} packet readings, ${packetCaseChecks} packet examples, ${decisions} current decisions, 8 explicitly unresolved records; zero discrepancies`);
