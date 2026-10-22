// Cross-check: the internal candidate profile (Semantic Engine evaluator, Worker B) against the independent literal
// oracle over raw chart boxes (Worker E), chart by chart on the fixed 1152-chart cohort. The runtime trees are the
// fail-closed union of the evaluation's reading and the oracle's reading, so the check is one-sided: the profile may
// withhold where the oracle does not (stricter), but it must never MATCH where the oracle withholds.
// Neither side's expected values come from the other's code: B reads normalized charts through condition.js with the
// specs' trees; E reads raw `calculateTuVi` boxes by function label with its own co-host clause table.
import assert from 'node:assert/strict';
import { DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, withEnabledEntries } from '../src/knowledge/semantics/candidateProfile.js';
import { cohort, evaluateCandidate } from '../scripts/domainCandidateOracle.mjs';
import { castChart } from '../scripts/semanticDiagnosticsReport.mjs';

// Reading per candidate: every prepared record uses the oracle's own CO-1 reading (EVALUATION.md §2), derived from the
// source lines without reading the specs or the runtime profile.
const PREPARED = ['DE-P2-01', 'DE-P2-02', 'DE-P2-03', 'DE-P2-04', 'DE-P2-05', 'DE-P2-07'];
const READING = Object.fromEntries(PREPARED.map(id => [id, 'co1_fail_closed']));
const ORACLE_TO_PROFILE = { POSITIVE: 'MATCH', EXCLUDED: 'EXCLUDED', NEGATIVE: 'NO_MATCH', UNRESOLVED: 'UNRESOLVED' };

const entries = DEFAULT_CANDIDATE_PROFILE.entries;
assert.deepEqual(entries.map(e => e.candidateId).sort(), Object.keys(READING).sort(), 'every committed entry has a chosen oracle reading');
assert.ok(entries.every(e => e.enabled === false), 'committed entries stay disabled');

const profile = withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, entries.map(e => e.entryId));
const c = cohort();
const tally = Object.fromEntries(entries.map(e => [e.candidateId, { MATCH: 0, EXCLUDED: 0, NO_MATCH: 0, UNRESOLVED: 0 }]));
const disagreements = [];
const stricter = Object.fromEntries(entries.map(e => [e.candidateId, 0]));
c.inputs.forEach((input, i) => {
    const res = evaluateDomainCandidates(castChart(input), { enabled: true, profile });
    assert.equal(res.ok, true, `evaluation failed on cohort chart ${i}`);
    for (const r of res.entries) {
        const expected = ORACLE_TO_PROFILE[evaluateCandidate(c.charts[i], r.candidateId, READING[r.candidateId]).outcome];
        if (r.result === 'MATCH' && expected !== 'MATCH') disagreements.push(`${i} ${r.candidateId}: profile MATCH, oracle ${expected}`);
        if (expected === 'MATCH' && r.result !== 'MATCH') stricter[r.candidateId]++;
        tally[r.candidateId][r.result]++;
    }
});
assert.deepEqual(disagreements, [], 'profile matches where the independent oracle withholds');

// The profile's own tally equals the committed cohortDelta.
for (const e of entries) {
    const t = tally[e.candidateId];
    assert.equal(t.MATCH + t.EXCLUDED + t.UNRESOLVED, e.cohortDelta.positives, `${e.candidateId} positives`);
    assert.equal(t.UNRESOLVED, e.cohortDelta.unresolved, `${e.candidateId} unresolved`);
    assert.equal(t.EXCLUDED, e.cohortDelta.exclusionHits, `${e.candidateId} exclusion hits`);
    assert.equal(t.MATCH, e.cohortDelta.net, `${e.candidateId} net`);
}
console.log(`domainCandidateAgreement passed (${c.inputs.length} charts x ${entries.length} entries; no unsafe MATCH; stricter than the oracle: ${JSON.stringify(stricter)})`);
