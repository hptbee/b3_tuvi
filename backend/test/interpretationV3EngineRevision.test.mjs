import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareV3Chart, inspectV3Chart, V3_ENGINE_REVISIONS } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';

const input = { day: 1, month: 1, year: 2000, hour: 12, gender: 1 };
const { normalizedChart } = castLocalChart(input);
const ref = (over = {}) => ({ ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour), ...over });
const codes = r => r.errors.map(({ code }) => code);

test('real cast with its actual engine revision prepares and the cast profile cannot drift from the table', () => {
    const r = prepareV3Chart(normalizedChart, ref());
    assert.equal(r.valid, true);
    assert.equal(inspectV3Chart(r.handle).chartRef.engineVersion, 'b3-normalized-natal-v1');
    assert.ok(Object.hasOwn(V3_ENGINE_REVISIONS, LOCAL_PROFILE.engineVersion));
    assert.equal(V3_ENGINE_REVISIONS[LOCAL_PROFILE.engineVersion].chartVersion, normalizedChart.version);
});

test('plausible relabelled engine revisions fail closed with exactly PROFILE_MISMATCH', () => {
    for (const engineVersion of ['b3-normalized-natal-v2', 'b3-normalized-natal-v0', 'B3-NORMALIZED-NATAL-V1', 'b3-normalized-natal-v1 ', 'SYN.engine', 'UNVERIFIED_HISTORICAL_SNAPSHOT']) {
        const r = prepareV3Chart(normalizedChart, ref({ engineVersion }));
        assert.equal(r.valid, false, engineVersion);
        assert.deepEqual(codes(r), ['PROFILE_MISMATCH'], engineVersion);
        assert.equal(r.handle, null);
        assert.equal(inspectV3Chart(r.handle), null);
    }
});

test('non-string and prototype-key engine labels are rejected', () => {
    for (const engineVersion of [1, null, {}, ['b3-normalized-natal-v1'], '__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
        const r = prepareV3Chart(normalizedChart, ref({ engineVersion }));
        assert.equal(r.valid, false, String(engineVersion));
        assert.ok(codes(r).includes('PROFILE_MISMATCH'), String(engineVersion));
        assert.equal(r.handle, null);
    }
});

test('correct label with a changed normalized chart format version is stale and rejected', () => {
    for (const version of [2, 0, '1', undefined]) {
        const chart = structuredClone(normalizedChart);
        if (version === undefined) delete chart.version; else chart.version = version;
        const r = prepareV3Chart(chart, ref());
        assert.equal(r.valid, false, String(version));
        assert.deepEqual(codes(r), ['PROFILE_MISMATCH'], String(version));
        assert.equal(r.handle, null);
    }
});

test('engine revision table is frozen', () => {
    assert.ok(Object.isFrozen(V3_ENGINE_REVISIONS));
    for (const entry of Object.values(V3_ENGINE_REVISIONS)) assert.ok(Object.isFrozen(entry));
    assert.throws(() => { V3_ENGINE_REVISIONS['b3-normalized-natal-v2'] = { chartVersion: 1 }; }, TypeError);
});
