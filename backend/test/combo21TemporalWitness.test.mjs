// Test-only same-person/date witnesses of current engine geometry.
// These comparisons do not establish historical star, school, source or rule equivalence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { evaluateTieuVanAndLuuTinhOverlay, evaluateDaiVanAndTrangSinhProfile } from '../private/phiTinh/temporalAndThreePlate.js';
import { evaluateCombo21LinhXuongDaVu } from '../private/trungChau60/combo21TemporalPrototype.js';

const birth = Object.freeze({ day: 16, month: 3, year: 1981, hour: 4, gender: 1 });
const sim = Object.freeze({ simulateD7TemporalContext: true, label: 'TEST_ONLY_D7_SIMULATION' });
const dateNumber = ({ year, month, day }) => year * 10000 + month * 100 + day;

// Never manufacture a temporal context from a pre-birth, unresolved, or pre-period date.
function currentEnginePointers(person, viewDate) {
    if (dateNumber(viewDate) < dateNumber(person)) return { ok: false, reason: 'BEFORE_BIRTH' };
    const annual = evaluateTieuVanAndLuuTinhOverlay(person, viewDate);
    if (!annual.ok || annual.status !== 'EVALUATED_INERT_WITHHELD' || annual.ln1Status !== 'SUPPORTED' || !Number.isSafeInteger(annual.nominalAge)) {
        return { ok: false, reason: annual.reasonCode ?? 'ANNUAL_UNRESOLVED' };
    }
    const decade = evaluateDaiVanAndTrangSinhProfile(person, { nominalAge: annual.nominalAge });
    const comparison = decade.requestedAgeComparison;
    if (!decade.ok || comparison?.dv1Status !== 'SUPPORTED_WITH_CONVENTION' || comparison?.dv4Status !== 'branch_placed') {
        return { ok: false, reason: 'DECADE_UNRESOLVED', annual, comparison };
    }
    return { ok: true, annual, comparison, decadeChartDigest: decade.chartDigest };
}

test('same-person dates preserve named competing structural branches without formation conclusions', () => {
    const chart = castLocalChart(birth).normalizedChart;
    const original = structuredClone(chart);
    const stars = (branch) => chart.palaces.find((p) => p.branchId === branch).stars.map((s) => s.starId);
    assert.ok(stars(5).includes('vu_khuc'));
    assert.ok(stars(1).includes('linh_tinh'));
    assert.ok(stars(9).includes('van_xuong'));
    assert.ok(stars(9).includes('da_la'));
    // June 15 avoids contested lunar-year boundaries in these cases. IDs are one-based.
    for (const [year, age, ln1, dv1, dv4] of [
        [2009, 29, 2, 11, 12], [2015, 35, 8, 10, 11],
        [2029, 49, 10, 9, 10], [2030, 50, 11, 9, 10],
    ]) {
        const pointers = currentEnginePointers(birth, { day: 15, month: 6, year });
        assert.equal(pointers.ok, true, String(year));
        assert.equal(pointers.annual.chartDigest, chartDigest(chart));
        assert.equal(pointers.decadeChartDigest, chartDigest(chart));
        assert.equal(pointers.annual.nominalAge, age);
        assert.equal(pointers.annual.ln1BranchId, ln1);
        assert.equal(pointers.comparison.dv1BranchId, dv1);
        assert.equal(pointers.comparison.dv4BranchId, dv4);
        assert.equal(pointers.annual.publication, 'WITHHELD');
        // LN1 -> luuNienBranchId is a hypothetical fixture mapping only; it is
        // not evidence that LN1 corresponds to the classical condition 限至.
        for (const branch of [dv1, dv4]) {
            const r = evaluateCombo21LinhXuongDaVu(chart, { daiVanBranchId: branch, luuNienBranchId: ln1 }, sim);
            assert.equal(r.state, 'UNRESOLVED');
            assert.equal(r.reasonCode, 'SOURCE_AND_TEMPORAL_EVIDENCE_UNRESOLVED');
            assert.equal(r.convergence, null);
            assert.equal(r.temporalArrival, null);
            assert.equal(r.mitigators, null);
            assert.equal(r.warningPreserved, null);
            assert.equal(r.publication, 'WITHHELD');
            assert.equal(r.interpretationAllowed, false);
            assert.equal(r.publicExposure, false);
            assert.equal(r.productionAuthorityGranted, false);
            assert.equal(r.definitePersonalPredictionAllowed, false);
            assert.equal(r.netting, false);
            assert.equal(r.winner, null);
        }
    }
    assert.deepEqual(chart, original);
    assert.equal(evaluateCombo21LinhXuongDaVu(chart).reasonCode, 'D7_NOT_ADOPTED');
});

test('pre-birth, before-period and uncertain viewing dates never create a complete context', () => {
    assert.equal(currentEnginePointers(birth, { day: 15, month: 6, year: 1980 }).reason, 'BEFORE_BIRTH');
    assert.equal(currentEnginePointers(birth, { day: 1, month: 3, year: 1981 }).reason, 'BEFORE_BIRTH');
    const prePeriod = currentEnginePointers(birth, { day: 15, month: 6, year: 1982 });
    assert.equal(prePeriod.reason, 'DECADE_UNRESOLVED');
    assert.equal(prePeriod.annual.nominalAge, 2);
    assert.equal(prePeriod.comparison.dv1BranchId, null);
    assert.equal(prePeriod.comparison.dv4BranchId, null);
    const uncertain = currentEnginePointers({ ...birth, day: 28, month: 3, year: 2000, hour: 14 }, { day: 1, month: 2, year: 2117 });
    assert.equal(uncertain.ok, false);
    assert.equal(uncertain.reason, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
});
