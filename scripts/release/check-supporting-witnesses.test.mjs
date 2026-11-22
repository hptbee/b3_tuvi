import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkSupportingWitnesses } from './check-supporting-witnesses.mjs';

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
    // The frozen Q manifest uses a unit-level live label even for negative
    // controls. Keep those discrepancies visible and reject all other drift.
    assert.equal(report.diagnostics.length, 15);
    assert.ok(report.diagnostics.every(row =>
        row.code === 'LIVE_STATUS' && row.expected === 'UNRESOLVED' && row.actual === 'NO_MATCH'));
    const absent = report.diagnostics.find(row => row.unitId === 'P2:hoa_tinh:tat_ach:1' && row.control === 'negative');
    assert.deepEqual(absent.input, { day: 1, month: 1, year: 1978, hour: 0, gender: 1 });
    assert.ok(absent.reasons.includes('HOST_ABSENT:hoa_tinh@tat_ach'));

});
