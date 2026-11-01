// node:test for the Mệnh next-cohort assessment. Positive: the committed file validates. Negative: each tamper is rejected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAssessment, loadInputs, readJson, ASSESSMENT } from './validate-assessment.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const base = readJson(ASSESSMENT), inputs = loadInputs(base);
const rejects = (mutate, pattern) => { const a = clone(base); mutate(a); const p = validateAssessment(a, inputs); assert.ok(p.some((x) => pattern.test(x)), p.join('\n') || 'no problem reported'); };

test('committed assessment validates', () => assert.deepEqual(validateAssessment(base, inputs), []));

test('baseline matches the coverage observation', () => {
    assert.equal(inputs.coverage.units.filter((u) => u.closed.verified).length, 17);
    rejects((a) => { a.verifiedBaseline.verified = 18; }, /baseline/);
    rejects((a) => { a.verifiedBaseline.newlyVerifiedByThisPacket = 1; }, /verifies nothing/);
});

test('authority and adoption claims are rejected', () => {
    rejects((a) => { a.adopts = true; }, /authority/);
    rejects((a) => { a.decisionRequests[0].adopted = true; }, /must not be adopted/);
    rejects((a) => { a.candidates[0].researchOnlyUnlock = true; }, /research-only/);
});

test('unit facts must match the frozen packets', () => {
    rejects((a) => { a.candidates[0].encodeStatus = 'READY'; }, /encodeStatus/);
    rejects((a) => { a.candidates[0].blockers = []; }, /blockers differ/);
    rejects((a) => { a.candidates[1].packet = 'wave2b'; }, /not in wave2b/);
    rejects((a) => { a.researchOpenNotCheap[0].encodeStatus = 'READY'; }, /encodeStatus/);
});

test('B19D19 must still be open and carried by the unit', () => {
    rejects((a) => { a.candidates[0].disposition.expected = 'RESOLVED'; }, /disposition B19D19/);
    const i = clone(inputs); i.dispositions.dispositions.find((d) => d.dispositionId === 'B19D19').disposition = 'RESOLVED';
    assert.ok(validateAssessment(base, i).some((x) => /disposition B19D19/.test(x)));
});

test('partial units: the peer relation and blockers are checked', () => {
    rejects((a) => { a.candidates[1].peer.unitId = 'P2M3:pha_quan:menh:02'; }, /peer relation/);
    rejects((a) => { a.candidates[3].peer.peerEffect = 'SHOWN_TOGETHER'; }, /peer relation/);
    rejects((a) => { a.candidates[2].peer.peerBlockers = []; }, /peer blockers/);
});

test('decision unlock lists equal the simulation exactly', () => {
    rejects((a) => { a.decisionUnlocks['D8A-SOLO (M3-DFR-D8A/1 S1+S2)'].pop(); }, /D8A-SOLO .* differs|incomplete/);
    rejects((a) => { a.decisionUnlocks['D8-REG (M3-DFR-D8/1 S1+S2)'].push('M3:menh:thai_am:02'); }, /D8-REG .* differs/);
    rejects((a) => { delete a.decisionUnlocks['D8-L-AGREE/2 (M3-DFR-D8/1 S3)']; }, /incomplete/);
});

test('screen completeness, blocker class, withheld reason and single live peer are enforced', () => {
    rejects((a) => { a.researchOpenNotCheap.pop(); }, /screen incomplete: missing/);
    rejects((a) => { a.candidates.splice(4, 1); a.candidates.forEach((c, i) => { c.rank = i + 1; }); }, /screen incomplete/);
    rejects((a) => { a.candidates[0].blockerClass = 'OTHER'; }, /unknown blockerClass/);
    rejects((a) => { a.candidates[4].withheldReason = 'x'; }, /withheld reason/);
    rejects((a) => { a.researchOpenNotCheap[0].blockers = []; }, /blockers differ/);
    const i = clone(inputs); i.packets.wave1a.relations.push({ left: 'P2M3:pha_quan:menh:23', right: 'P2M3:pha_quan:menh:02', peerEffect: 'LIVE_PEER' });
    assert.ok(validateAssessment(base, i).some((x) => /live peers are/.test(x)));
});

test('cheapest-unlock references must name a decision request', () => {
    rejects((a) => { a.candidates[2].cheapestUnlock = ['OR D-8a ADD together with DR-NOPE-1']; }, /unknown request DR-NOPE-1/);
    rejects((a) => { a.candidates[0].cheapestUnlock = ['DR-NOPE']; }, /unknown request/);
    rejects((a) => { a.decisionRequests[0].unlocks = ['M3:menh:thien_dong:11']; }, /unlocks unknown/);
});
