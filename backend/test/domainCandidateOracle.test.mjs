// Unit test for the independent literal oracle of the eight SAFE_TO_PREPARE domain candidates
// (backend/scripts/domainCandidateOracle.mjs) and its golden file.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    CANDIDATE_IDS, GOLDEN_PATH, ORACLE_ID, checkFindings, checkGolden, checkSyntheticCases, deriveReport,
    evaluateCandidate, rawBoxesFor, readGolden, readingIds
} from '../scripts/domainCandidateOracle.mjs';

const BACKEND = join(dirname(fileURLToPath(import.meta.url)), '..');
const golden = readGolden();
assert.equal(golden.oracle, ORACLE_ID);

// 1. Hand-built synthetic boxes reproduce the hand-derived expectations.
const cases = golden.syntheticCases;
assert.ok(cases.length >= 100, 'synthetic boundary cases present');
assert.deepEqual(checkSyntheticCases(cases), []);
for (const id of CANDIDATE_IDS) assert.ok(cases.some(k => k.candidateId === id && !k.expectError), `synthetic case for ${id}`);
assert.ok(cases.filter(k => k.expectError).length >= 4, 'malformed-chart cases present');
// The checker itself must notice a wrong expectation (guards against a vacuous pass).
const flipped = structuredClone(cases.find(k => k.caseId === 'S24'));
flipped.expected.flank_e2 = 'POSITIVE';
assert.equal(checkSyntheticCases([flipped]).length, 1);
// Reading splits that the cohort never exercises are pinned by hand-built boxes.
const byId = Object.fromEntries(cases.map(k => [k.caseId, k]));
assert.deepEqual(byId.S02.expected, { packet_with_thien_khong: 'EXCLUDED', without_thien_khong: 'POSITIVE' });
assert.deepEqual(byId.S22.expected, { packet_original_no_exclusion: 'POSITIVE', errata_e1_six_adverse_fail_closed: 'EXCLUDED' });
assert.deepEqual(byId.S24.expected, { host_e2: 'POSITIVE', flank_e2: 'EXCLUDED' });

// 2. The golden file reproduces: in process, and through the CLI --check.
const derived = deriveReport();
assert.deepEqual(checkGolden(golden, derived), []);
const cli = spawnSync(process.execPath, ['scripts/domainCandidateOracle.mjs', '--check'], { cwd: BACKEND, encoding: 'utf8' });
assert.equal(cli.status, 0, cli.stderr);
assert.match(cli.stdout, /check passed/);
assert.equal(derived.cohort.charts, 1152);
assert.equal(derived.cohort.inputSha256, '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
assert.equal(derived.cohort.baselineEligibleCharts, 647);
assert.ok(derived.cohort.baselineApplicabilityOutputSha256.startsWith('f6ba17c8'));

// 3. Witnesses regenerate to their stated outcome from the birth input alone.
let witnessCount = 0;
for (const id of CANDIDATE_IDS) {
    const rows = golden.derived.witnesses[id];
    for (const w of rows) {
        const boxes = rawBoxesFor(w.input);
        for (const readingId of readingIds(id)) {
            const r = evaluateCandidate(boxes, id, readingId);
            assert.equal(r.outcome, w.outcomes[readingId], `${id} ${readingId} ${JSON.stringify(w.input)}`);
            assert.equal(r.branch, w.hostBranch);
        }
        witnessCount++;
    }
    assert.ok(rows.filter(w => w.category.startsWith('positive')).length >= 2, `${id}: two positive witnesses`);
    assert.ok(rows.filter(w => w.category.startsWith('negative')).length >= 2, `${id}: two negative witnesses`);
}
const categories = id => new Set(golden.derived.witnesses[id].map(w => w.category));
for (const id of ['DE-P2-01', 'DE-P2-02', 'DE-P2-03', 'DE-P2-05', 'DE-P2-06', 'DE-P2-07']) assert.ok(categories(id).has('near_miss_wrong_branch'), id);
for (const id of ['DE-P2-01', 'DE-P2-06', 'DE-P2-09']) assert.ok(categories(id).has('near_miss_host_exclusion'), id);
for (const id of ['DE-P2-04', 'DE-P2-06', 'DE-P2-07']) assert.ok(categories(id).has('near_miss_partner_absent'), id);
assert.ok(categories('DE-P2-09').has('near_miss_flank_only'));
assert.ok(categories('DE-P2-04').has('positive_with_same_direction_tail'));
assert.ok(witnessCount >= 60);

// 4. Comparison with the packet's recorded figures (restated here from CANDIDATES.json, ERRATA E-1/E-2
// and the README). A disagreement is allowed only as an explicit, reasoned finding in the golden file.
const findingKeys = new Set(golden.findings.map(f => [f.candidateId || '', f.readingId || '', f.union || '', f.metric].join('|')));
const expectFigure = (candidateId, readingId, metric, packet) => {
    const oracle = derived.candidates[candidateId].readings[readingId][metric];
    if (oracle !== packet) assert.ok(findingKeys.has([candidateId, readingId, '', metric].join('|')), `unrecorded: ${candidateId} ${readingId} ${metric} ${oracle} vs ${packet}`);
};
const recorded = {
    'DE-P2-01': ['packet_with_thien_khong', { positives: 22, exclusionHits: 12, rawGain: 0, gain: 0 }],
    'DE-P2-02': ['packet_host_exclusion', { positives: 12, exclusionHits: 0, rawGain: 12, gain: 12 }],
    'DE-P2-03': ['packet_host_exclusion', { positives: 28, exclusionHits: 0, rawGain: 28, gain: 28 }],
    'DE-P2-04': ['packet_no_exclusion', { positives: 16, exclusionHits: 0, rawGain: 16, gain: 16, tailHits: 6 }],
    'DE-P2-05': ['packet_no_exclusion', { positives: 50, exclusionHits: 0, rawGain: 20, gain: 20 }],
    'DE-P2-06': ['packet_six_adverse_fail_closed', { positives: 12, exclusionHits: 8, rawGain: 0, gain: 0 }],
    'DE-P2-07': ['packet_original_no_exclusion', { positives: 6, exclusionHits: 0, rawGain: 0, gain: 0 }],
    'DE-P2-09': ['host_e2', { positives: 90, exclusionHits: 35, rawGain: 54, gain: 37 }]
};
for (const [id, [readingId, figures]] of Object.entries(recorded))
    for (const [metric, value] of Object.entries(figures)) expectFigure(id, readingId, metric, value);
for (const [metric, value] of Object.entries({ positives: 6, exclusionHits: 0, gain: 0 })) expectFigure('DE-P2-07', 'errata_e1_six_adverse_fail_closed', metric, value);
for (const [metric, value] of Object.entries({ positives: 90, exclusionHits: 90, net: 0, gain: 0 })) expectFigure('DE-P2-09', 'flank_e2', metric, value);
const expectUnion = (union, metric, packet) => {
    const oracle = derived.unions[union][metric];
    if (oracle !== packet) assert.ok(findingKeys.has(['', '', union, metric].join('|')), `unrecorded: union ${union} ${metric} ${oracle} vs ${packet}`);
};
expectUnion('host', 'gain', 107);
expectUnion('host', 'taiBach', 74);
expectUnion('host', 'dienTrach', 37);
expectUnion('host', 'shared', 4);
expectUnion('host', 'coverageAfter', 754);
expectUnion('flank', 'gain', 74);
expectUnion('flank', 'dienTrach', 0);
// The live comparison against CANDIDATES.json / ERRATA rows: every disagreement has a reasoned finding.
assert.deepEqual(checkFindings(derived.packetComparison, golden.findings), []);
assert.ok(derived.packetComparison.length >= 70);
// Neither the DE-P2-01 Thiên Không choice nor the E-1 correction moves the union; only the E-2 reading does.
assert.deepEqual([...new Set(derived.unions.allCombinations.filter(c => c.readings['DE-P2-09'] === 'host_e2').map(c => c.gain))], [derived.unions.host.gain]);
assert.deepEqual([...new Set(derived.unions.allCombinations.filter(c => c.readings['DE-P2-09'] === 'flank_e2').map(c => c.gain))], [derived.unions.flank.gain]);

// 4b. Revision 2 (CO-1). Every prepared candidate has the reading and hand-built boxes for its co-host
// clauses; DE-P2-06 and DE-P2-09 abstain. Worker A's figures are compared after the oracle's own
// derivation: a difference is allowed only when listed, with a reason, in workerAComparison.
const PREPARED = ['DE-P2-01', 'DE-P2-02', 'DE-P2-03', 'DE-P2-04', 'DE-P2-05', 'DE-P2-07'];
for (const id of CANDIDATE_IDS) assert.equal(readingIds(id).includes('co1_fail_closed'), PREPARED.includes(id), id);
for (const id of PREPARED) {
    const co = cases.filter(k => k.scope === 'co1' && k.candidateId === id);
    assert.ok(co.length >= 6, `${id}: CO-1 synthetic cases`);
    for (const outcome of ['POSITIVE', 'EXCLUDED']) assert.ok(co.some(k => k.expected.co1_fail_closed === outcome), `${id}: ${outcome} case`);
    const r = derived.candidates[id].readings.co1_fail_closed;
    assert.equal(r.positives, r.exclusionHits + r.unresolved + r.net);
    assert.equal(r.net, r.overlapWithEligible + r.gain);
    // CO-1 can only withhold: never more net charts than the reading without it.
    const base = derived.candidates[id].readings[id === 'DE-P2-01' ? 'without_thien_khong' : id === 'DE-P2-07' ? 'errata_e1_six_adverse_fail_closed' : derived.candidates[id].packetReading];
    assert.equal(r.positives, base.positives);
    assert.ok(r.net <= base.net, `${id}: CO-1 widened the candidate`);
}
assert.ok(['DE-P2-01', 'DE-P2-02', 'DE-P2-03', 'DE-P2-05'].every(id => cases.some(k => k.candidateId === id && k.expected?.co1_fail_closed === 'UNRESOLVED')));
assert.equal(derived.unions.co1.readings['DE-P2-06'], null);
assert.equal(derived.unions.co1.readings['DE-P2-09'], null);
const cmp = golden.workerAComparison;
const listed = new Set(cmp.differences.flatMap(d => d.metrics.map(m => `${d.candidateId || `union:${d.union}`}|${m}`)));
for (const d of cmp.differences) assert.ok(typeof d.reason === 'string' && d.reason.length > 40);
for (const [id, figures] of Object.entries(cmp.figures)) for (const [metric, value] of Object.entries(figures)) {
    const oracle = derived.candidates[id].readings.co1_fail_closed[metric];
    assert.equal(oracle !== value, listed.has(`${id}|${metric}`), `${id} ${metric}: oracle ${oracle}, Worker A ${value}`);
}
assert.equal(derived.unions.co1.gain !== cmp.unionGain, listed.has('union:co1|gain'));
for (const d of cmp.differences.filter(x => x.charts)) for (const input of d.charts)
    assert.equal(evaluateCandidate(rawBoxesFor(input), d.candidateId, 'co1_fail_closed').outcome, 'EXCLUDED');

// 5. Independence guard: the oracle does not import the evaluators it is meant to check.
const source = readFileSync(join(BACKEND, 'scripts', 'domainCandidateOracle.mjs'), 'utf8');
const imports = [...source.matchAll(/^import .* from '([^']+)';$/gm)].map(m => m[1]);
assert.deepEqual(imports.filter(p => p.startsWith('.')).sort(), [
    '../src/engine/hourBranch.js', '../src/engine/lunar.js', '../src/engine/tuviRules.mjs', './interpretationApplicability.mjs'
]);
const code = source.replace(/^\s*\/\/.*$/gm, '');
assert.doesNotMatch(code, /import\(|require\(/);
assert.doesNotMatch(code, /conditionEval|qualifiers\.js|condition\.js|claimEligibility|candidateProfile|interpretChart/);

// 6. Han runs stay at most four characters in the files this oracle owns.
for (const file of [join(BACKEND, 'scripts', 'domainCandidateOracle.mjs'), GOLDEN_PATH, fileURLToPath(import.meta.url)]) {
    const runs = readFileSync(file, 'utf8').match(/[㐀-鿿豈-﫿]+/g) || [];
    assert.ok(runs.every(r => r.length <= 4), `${file}: Han run longer than 4 characters`);
}

console.log(`domainCandidateOracle tests passed (${cases.length} synthetic cases, ${witnessCount} witnesses, ${derived.packetComparison.length} packet comparisons)`);
