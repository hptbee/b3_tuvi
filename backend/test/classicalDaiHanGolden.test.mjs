// Classical Đại hạn golden cases (Worker F). AI-derived golden cases from the source-rule
// specification; not expert-verified. Expected values come from the fixture only; this test never
// computes a palace itself and imports no B3 time module other than the module under test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/classicalDaiHanGolden.json', import.meta.url), 'utf8'));

// 1. Fixture shape and coverage required by the sprint brief.
assert.equal(fixture.header, 'AI-derived golden cases from the source-rule specification; not expert-verified');
const ids = new Set(fixture.cases.map((c) => c.id));
assert.equal(ids.size, fixture.cases.length, 'case ids are unique');
const byCategory = (cat) => fixture.cases.filter((c) => c.category === cat);
assert.ok(byCategory('a_worker_d_worked_example').length >= 5);
assert.ok(byCategory('c_ming_vol6_start_age_witness').length >= 2);
assert.ok(fixture.charts.length >= 24, 'at least 24 real-engine charts');
const placedCuc = new Set(), cells = new Set(), covers = new Set();
for (const c of byCategory('b_real_engine_chart')) {
    c.covers.forEach((k) => covers.add(k));
    if (c.expected.outcome !== 'placed') continue;
    placedCuc.add(c.input.cucNumber);
    const stemIndex = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'].indexOf(c.input.birthYearStem);
    cells.add(`${stemIndex % 2 === 0 ? 'yang' : 'yin'}:${c.input.gender}`);
}
assert.deepEqual([...placedCuc].sort(), [2, 3, 4, 5, 6]);
assert.equal(cells.size, 4, 'both sexes x both polarities');
for (const key of ['forward_wrap', 'backward_wrap', 'first_period_start', 'period_start', 'period_end', 'last_period_end',
    'before_first_period', 'start_minus_1', 'after_last_period', 'last_end_plus_1', 'leap_day_lt_15', 'leap_day_ge_15'])
    assert.ok(covers.has(key), `coverage ${key}`);
for (const c of fixture.cases) assert.ok(typeof c.derivation === 'string' && c.derivation.length > 20, `${c.id} derivation`);

// 2. Provenance: every real-engine chart still yields the natal facts the cases were derived from.
const chartsById = new Map();
for (const chart of fixture.charts) {
    const { solarYear, solarMonth, solarDay, hour, gender } = chart.birth;
    assert.ok(solarYear >= 1960 && solarYear <= 2199, `${chart.chartId} within OD-CAL-01`);
    const l = solarToLunar(solarDay, solarMonth, solarYear);
    const cast = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth,
        hourBranchIndex(hour), gender, l.isLeapMonth) });
    assert.equal(cast.ok, true, chart.chartId);
    const menh = cast.palaces.filter((p) => p.isMenh);
    assert.equal(menh.length, 1);
    const r = chart.readFromChart;
    assert.deepEqual({ menhBranchId: menh[0].branchId, menhBranchName: menh[0].branchName, cucNumber: cast.cuc.number,
        cucName: cast.cuc.name, yearStem: cast.lunar.canName, yearStemIndex: cast.lunar.canIndex, yearBranch: cast.lunar.chiName,
        lunarYear: cast.lunar.lunarYear, lunarMonth: cast.lunar.lunarMonth, lunarDay: cast.lunar.lunarDay,
        isLeapMonth: cast.lunar.isLeapMonth }, r, `${chart.chartId} natal facts`);
    assert.deepEqual(Object.fromEntries(cast.palaces.map((p) => [p.branchName, p.functionId])), chart.functionByBranch,
        `${chart.chartId} palace functions`);
    chartsById.set(chart.chartId, chart);
}
for (const c of byCategory('b_real_engine_chart')) {
    const r = chartsById.get(c.chartRef).readFromChart;
    assert.deepEqual([c.input.menhBranchId, c.input.cucNumber, c.input.birthYearStem, c.input.gender, c.input.natalLunar],
        [r.menhBranchId, r.cucNumber, r.yearStem, chartsById.get(c.chartRef).birth.gender,
            { lunarMonth: r.lunarMonth, lunarDay: r.lunarDay, isLeapMonth: r.isLeapMonth }], `${c.id} input from chart`);
    if (c.expected.outcome === 'placed')
        assert.equal(chartsById.get(c.chartRef).functionByBranch[c.expected.branch], c.expected.palaceFunctionId, `${c.id} function label`);
}

// 3. The capability under test (Worker E). Missing module => UNKNOWN / INCOMPLETE, never PASS.
let classicalMajorPeriod;
try {
    ({ classicalMajorPeriod } = await import('../src/time/classicalMajor.js'));
} catch (error) {
    throw new Error(`UNKNOWN / INCOMPLETE: module not available: backend/src/time/classicalMajor.js could not be loaded (${error.code || error.message}); ${fixture.cases.length} classical Đại hạn golden cases were not evaluated`);
}
if (typeof classicalMajorPeriod !== 'function')
    throw new Error(`UNKNOWN / INCOMPLETE: module not available: backend/src/time/classicalMajor.js does not export classicalMajorPeriod; ${fixture.cases.length} golden cases were not evaluated`);

const FORWARD = new Set([1, '+1', 'forward']), BACKWARD = new Set([-1, 'backward', 'reverse']);
const absent = (v) => v === null || v === undefined;
let placedStatus = null;
const closedStatuses = new Set();
const failures = [];
for (const c of fixture.cases) {
    try {
        const actual = classicalMajorPeriod(structuredClone(c.input));
        assert.ok(actual && typeof actual === 'object', 'result object');
        assert.ok(typeof actual.status === 'string' && actual.status.length > 0, 'status is a non-empty string');
        const e = c.expected;
        if (e.outcome === 'placed') {
            assert.ok(absent(actual.reason), `reason must be null, got ${actual.reason}`);
            assert.ok(actual.branch === e.branch || actual.branch === e.branchId, `branch ${e.branch}, got ${actual.branch}`);
            assert.ok(actual.palaceId === String(e.branchId) || actual.palaceId === e.palaceFunctionId,
                `palaceId ${e.branchId} / ${e.palaceFunctionId}, got ${actual.palaceId}`);
            assert.equal(actual.periodIndex, e.periodIndex, 'periodIndex');
            assert.equal(actual.startAge, e.startAge, 'startAge');
            assert.equal(actual.endAge, e.endAge, 'endAge');
            assert.ok((e.direction === 'forward' ? FORWARD : BACKWARD).has(actual.direction), `direction ${e.direction}, got ${actual.direction}`);
            placedStatus ??= actual.status;
            assert.equal(actual.status, placedStatus, 'one shared placed status');
        } else {
            assert.equal(actual.reason, e.reason, 'reason');
            assert.ok(absent(actual.branch) && absent(actual.palaceId) && absent(actual.periodIndex), 'closed result carries no placement');
            closedStatuses.add(actual.status);
        }
    } catch (error) {
        failures.push(`${c.id}: ${error.message}`);
    }
}
if (placedStatus !== null && closedStatuses.has(placedStatus)) failures.push(`placed status "${placedStatus}" is also used for a closed result`);
assert.equal(failures.length, 0, `${failures.length} of ${fixture.cases.length} golden cases failed:\n${failures.slice(0, 40).join('\n')}`);

console.log(`classical Đại hạn golden: ${fixture.cases.length} cases (a ${byCategory('a_worker_d_worked_example').length}, b ${byCategory('b_real_engine_chart').length} over ${fixture.charts.length} engine charts, c ${byCategory('c_ming_vol6_start_age_witness').length}); AI-derived, not expert-verified`);
