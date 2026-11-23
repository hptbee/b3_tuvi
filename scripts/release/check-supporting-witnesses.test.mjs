import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { checkSupportingWitnesses } from './check-supporting-witnesses.mjs';

import { buildSupportingQLiveExpectations, readSupportingQBatches } from './supporting-q-live-expectations.mjs';

test('frozen Supporting-Star witnesses replay through validated chart inputs and published authority', () => {
    const report = checkSupportingWitnesses();
    assert.equal(report.remediated, 419);
    assert.equal(report.newBatch, 99);
    assert.equal(report.legacyRejected, 419);
    assert.equal(report.reproducedFlips.length, 27);
    assert.equal(report.reproducedShifts.length, 3);
    for (const status of ['MATCH', 'NO_MATCH', 'EXCLUDED', 'UNRESOLVED']) {
        assert.ok(report.statuses[status] > 0, `No ${status} witness was exercised`);
    }
    assert.equal(report.qLiveOverrides, 15);
    assert.deepEqual(report.diagnostics, []);
});

test('live Q expectations distinguish an absent host, an absent co-host and an unresolved source', () => {
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const batches = readSupportingQBatches(root);
    const { overrides } = buildSupportingQLiveExpectations(batches);
    const absent = overrides.find(row => row.unitId === 'P2:hoa_tinh:tat_ach:1');
    assert.deepEqual(absent, {
        unitId: 'P2:hoa_tinh:tat_ach:1', control: 'negative', status: 'NO_MATCH',
        reasons: ['HOST_ABSENT:hoa_tinh@tat_ach']
    });
    const cohostAbsent = overrides.find(row => row.unitId === 'P2:thien_su:tat_ach:1');
    assert.deepEqual(cohostAbsent, {
        unitId: 'P2:thien_su:tat_ach:1', control: 'negativeNoKinh', status: 'NO_MATCH',
        reasons: ['HOST_ABSENT:kinh_duong@tat_ach']
    });

    const unit = batches.flatMap(({ batch }) => batch.candidates).find(row => row.unitId === absent.unitId);
    unit.witnesses.engineCastControls.negative.expectedReasons = ['UNRESOLVED_OPERAND'];
    assert.throws(() => buildSupportingQLiveExpectations(batches), /Unsupported active Q control/);
});
