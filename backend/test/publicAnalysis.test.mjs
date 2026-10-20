import assert from 'node:assert/strict';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
const secret = 'WITHHELD-PRIVATE-CLAIM';
const statement = {
    statementId: 'palace:menh', palaceId: '1', functionId: 'menh', topic: 'menh',
    thanOverlay: false, schoolId: 'test', stars: [], coLocatedStarIds: [],
    markers: { tuan: true, triet: false }, relations: { tamHop: [5, 9], xungChieu: 7 },
    formulaEvaluations: [], runtimeMatchStatus: 'not_matched', formationConditions: 'unknown', breakingConditions: 'not_implemented',
    claimIds: [secret], claimApplicability: [{ claimId: secret, eligible: true }],
    sourceReferences: [{ claimId: secret, section: secret }], supportingEvidence: [secret], contradictoryEvidence: [secret],
    ruleEvidence: [{ claimId: secret }], availabilityStatus: 'eligible_claims_present',
    limitations: [secret], internalProse: secret, prose: secret, futurePrivateField: secret
};
const internal = { ok: true, usage: 'structured_analysis', schoolId: 'test', statements: [statement],
    chartSource: 'server', palaceFunctions: ['menh'], palaceCount: 12, time: { interpretation: null },
    wholeChart: { secret }, preview: secret };
const before = JSON.stringify(internal);
const result = publicAnalysis(internal);
assert(!JSON.stringify(result).includes(secret));
assert.equal(result.statements[0].availabilityStatus, 'insufficient_evidence');
assert.deepEqual(result.statements[0].stars, statement.stars);
assert.deepEqual(result.statements[0].markers, statement.markers);
assert.equal(result.wholeChart.topics[0].availabilityStatus, 'insufficient_evidence');
const changedClaims = structuredClone(internal);
Object.assign(changedClaims.statements[0], { claimIds: [], claimApplicability: [], sourceReferences: [], supportingEvidence: [], contradictoryEvidence: [], availabilityStatus: 'contradiction', internalProse: null, limitations: ['different-private-reason'] });
assert.deepEqual(publicAnalysis(changedClaims), result, 'claim presence and private decisions do not affect public content');
assert.equal(JSON.stringify(internal), before, 'projection never edits internal research output');
console.log('Public analysis allowlist, independent availability, future-field denial and immutability passed');
