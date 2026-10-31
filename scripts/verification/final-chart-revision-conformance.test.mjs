// Engineering regression: a real current-engine cast cannot claim a different engine revision.
// The changed chartRef below is synthetic provenance metadata, not a second chart or domain oracle.
// This standalone conformance probe passes now that the production fix has landed; it stays standalone and is not part of the backend suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareV3Chart } from '../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { hourBranchIndex } from '../../backend/src/engine/hourBranch.js';

test('real engine cast rejects a mismatched chartRef engine revision', () => {
    const cast = { day: 1, month: 1, year: 2000, hour: 12, gender: 1 };
    const { normalizedChart } = castLocalChart(cast);
    const chartRef = { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) };
    assert.equal(prepareV3Chart(normalizedChart, chartRef).valid, true, 'real cast with its actual engine revision prepares');

    const mislabeled = prepareV3Chart(normalizedChart, { ...chartRef, engineVersion: 'b3-normalized-natal-v2' });
    assert.equal(mislabeled.valid, false, 'the same chart cannot be relabeled as a different engine revision');
    assert.deepEqual(mislabeled.errors.map(({ code }) => code), ['PROFILE_MISMATCH']);
    assert.equal(mislabeled.handle, null);
});
