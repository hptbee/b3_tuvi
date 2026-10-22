// Cross-check: the internal candidate profile (Semantic Engine evaluator, Worker B) against the independent literal
// oracle over raw chart boxes (Worker E), chart by chart on the fixed 1152-chart cohort. Each committed entry is
// compared with the oracle reading Worker A's evaluation chose. Neither side's expected values come from the other's
// code: B reads normalized charts through condition.js, E reads raw `calculateTuVi` boxes by function label.
import assert from 'node:assert/strict';
import { DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, withEnabledEntries } from '../src/knowledge/semantics/candidateProfile.js';
import { cohort, evaluateCandidate } from '../scripts/domainCandidateOracle.mjs';
import { castChart } from '../scripts/semanticDiagnosticsReport.mjs';

// Reading per candidate as decided in docs/engineering/semantic-engine/domain-candidates/EVALUATION.md.
const READING = {
    'DE-P2-01': 'packet_with_thien_khong',
    'DE-P2-02': 'packet_host_exclusion',
    'DE-P2-03': 'packet_host_exclusion',
    'DE-P2-04': 'packet_no_exclusion',
    'DE-P2-06': 'packet_six_adverse_fail_closed',
    'DE-P2-07': 'errata_e1_six_adverse_fail_closed'
};
const ORACLE_TO_PROFILE = { POSITIVE: 'MATCH', EXCLUDED: 'EXCLUDED', NEGATIVE: 'NO_MATCH' };

const entries = DEFAULT_CANDIDATE_PROFILE.entries;
assert.deepEqual(entries.map(e => e.candidateId).sort(), Object.keys(READING).sort(), 'every committed entry has a chosen oracle reading');
assert.ok(entries.every(e => e.enabled === false), 'committed entries stay disabled');

const profile = withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, entries.map(e => e.entryId));
const c = cohort();
const tally = Object.fromEntries(entries.map(e => [e.candidateId, { MATCH: 0, EXCLUDED: 0, NO_MATCH: 0 }]));
const disagreements = [];
c.inputs.forEach((input, i) => {
    const res = evaluateDomainCandidates(castChart(input), { enabled: true, profile });
    assert.equal(res.ok, true, `evaluation failed on cohort chart ${i}`);
    for (const r of res.entries) {
        const expected = ORACLE_TO_PROFILE[evaluateCandidate(c.charts[i], r.candidateId, READING[r.candidateId]).outcome];
        if (r.result !== expected) disagreements.push(`${i} ${r.candidateId}: profile ${r.result}, oracle ${expected}`);
        else tally[r.candidateId][r.result]++;
    }
});
assert.deepEqual(disagreements, [], 'profile and independent oracle disagree');

// Both sides also agree with the committed cohortDelta.
for (const e of entries) {
    const t = tally[e.candidateId];
    assert.equal(t.MATCH + t.EXCLUDED, e.cohortDelta.positives, `${e.candidateId} positives`);
    assert.equal(t.EXCLUDED, e.cohortDelta.exclusionHits, `${e.candidateId} exclusion hits`);
    assert.equal(t.MATCH, e.cohortDelta.net, `${e.candidateId} net`);
}
console.log(`domainCandidateAgreement passed (${c.inputs.length} charts x ${entries.length} entries, 0 disagreements)`);
