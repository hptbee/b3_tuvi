// node:test for the cohort-A Mệnh decision packet. Positive: the committed packet validates and the gate-closed cell
// scan reproduces on this tree. Negative: each tamper of the packet or of an input is rejected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDecisionPacket, loadInputs, readJson, PACKET, uncovered } from './validate-decision-packet.mjs';
import { scan } from './tools/cell-scan.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const base = readJson(PACKET), inputs = loadInputs(base);
const check = (d, i = inputs) => validateDecisionPacket(d, i);
const rejects = (mutate, pattern, mutateInputs) => {
    const d = clone(base), i = { ...inputs, packets: clone(inputs.packets), simulation: clone(inputs.simulation), cellScan: clone(inputs.cellScan), coverage: clone(inputs.coverage) };
    mutate(d); mutateInputs?.(i);
    const p = check(d, i); assert.ok(p.some((x) => pattern.test(x)), p.join('\n') || 'no problem reported');
};
const unit = (i, pk, id) => i.packets[pk].units.find((u) => u.unitId === id);

test('committed packet validates', () => assert.deepEqual(check(base), []));

test('authority, adoption and release claims are rejected', () => {
    rejects((d) => { d.adopts = true; }, /authority/);
    rejects((d) => { d.releases = ['M3:menh:tham_lang:05a']; }, /authority/);
    rejects((d) => { d.decisionRequests[0].adopted = true; }, /must not be adopted/);
    rejects(() => {}, /adoption records exist/, (i) => { i.adoptionFiles = [...i.adoptionFiles, 'M3-D8A.adoption.json']; });
    rejects((d) => { d.stars[1].status = 'RELEASED'; }, /status/);
});

test('source sweep: an unencoded natal span is detected', () => {
    assert.equal(uncovered('甲乙，丙丁', [{ unitId: 'x', clause: '甲乙' }], []).rest, '丙丁');
    rejects(() => {}, /tham_lang: uncovered lines/, (i) => {
        i.packets.wave2c.units = i.packets.wave2c.units.filter((u) => u.unitId !== 'M3:menh:tham_lang:05a');
    });
    rejects((d) => { d.sourceSweep.entries[0].natalLines.pop(); }, /natal lines/);
    rejects((d) => { d.sourceSweep.entries[1].contextResiduals = []; }, /tham_lang: uncovered lines/);
    rejects((d) => { d.sourceSweep.entries[1].contextResiduals[0].carriedBy.push('M3:menh:tham_lang:09'); }, /does not carry/);
    rejects((d) => { d.sourceSweep.entries[2].temporalLines = [339, 345, 346, 347]; d.sourceSweep.entries[2].headingLines = [331, 344]; }, /notAuthored/);
    rejects(() => {}, /clause not in line/, (i) => { unit(i, 'wave2b', 'M3:menh:that_sat:08a').clause = '辰宮安命六辛生人吉利'; });
});

test('unit facts must match the frozen packets and coverage', () => {
    rejects((d) => { d.stars[0].nearestUnits[0].encodeStatus = 'READY'; }, /encodeStatus/);
    rejects((d) => { d.stars[2].nearestUnits[0].blockers = []; }, /blockers differ/);
    rejects((d) => { d.stars[3].unitCount = 26; }, /unitCount/);
    rejects(() => {}, /verified 1/, (i) => { i.coverage.units.find((u) => u.unitId === 'M3:menh:that_sat:19').closed.verified = true; });
    rejects(() => {}, /READY .* not assessed/, (i) => { unit(i, 'wave2b', 'M3:menh:that_sat:10').encodeStatus = 'READY'; });
});

test('decision unlocks equal the simulation and the frozen witnesses', () => {
    rejects((d) => { d.decisionRequests[0].unlocks.pop(); }, /unlock list differs/);
    rejects((d) => { d.decisionRequests[0].unlocks[0].simulatedVerified = false; }, /simulatedVerified/);
    rejects((d) => { d.decisionRequests[0].unlocks[1].witnesses[0].cast.hour = 9; }, /witness differs/);
    rejects((d) => { d.decisionRequests[1].unlocks[0].witnesses[0].simulatedActual = 'APPLIES'; }, /simulatedActual/);
    rejects(() => {}, /not lifted by/, (i) => { i.simulation.lifted['M3:menh:that_sat:19'] = ['MDC-D8/1#D8-REG']; });
    rejects((d) => { d.decisionRequests[1].statement += ' And S3.'; }, /statement text differs/);
    rejects((d) => { d.decisionRequests[0].ownerInstructionForm = 'ADOPT M3-DFR-D8A/1: S1.'; }, /instruction form/);
    rejects((d) => { d.decisionRequests[2].unlocks[0].simulatedVerified = true; }, /never simulated/);
    rejects((d) => { d.decisionRequests[2].id = 'DR-NEW'; d.stars[0].decisionRequestIds = ['DR-NEW']; }, /differs from its definition/);
});

test('completeness and proposed rulings', () => {
    rejects((d) => { d.stars[3].nearestUnits = d.stars[3].nearestUnits.filter((n) => n.unitId !== 'M3:menh:that_sat:16a'); }, /single-blocker unit M3:menh:that_sat:16a/);
    rejects((d) => { d.decisionRequests.find((r) => r.id === 'DR-A-RULE-E-06B').unlocks[0].witnesses[0].simulatedActual = 'APPLIES'; }, /never simulated/);
    rejects((d) => { d.decisionRequests.find((r) => r.id === 'DR-A-EX-DOMAIN').id = 'DR-B19D19-LAYER'; }, /already defined/);
    rejects((d) => { d.nonJ2Sources.find((s) => s.alsoPinned).alsoPinned.lfSha256 = '0'.repeat(64); }, /text hash/);
});

test('cell scan: polarity disclosure lists every adverse unit left open', () => {
    rejects((d) => { d.cellScanTargets[0].adverseNotDeterminable = ['M3:menh:thien_luong:05b']; }, /adverseNotDeterminable/);
    rejects((d) => { d.cellScanTargets[4].cast.day = 19; }, /cell scan/);
    rejects((d) => { d.cellScanTargets[5].favourableNotDeterminable = []; }, /favourableNotDeterminable/);
    rejects(() => {}, /contentSha256/, (i) => { i.cellScan.scans[0].byResult.UNRESOLVED.pop(); });
});

test('the gate-closed cell scan reproduces on this tree', async () => {
    assert.deepEqual(await scan(base), inputs.cellScan);
});
