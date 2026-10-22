import test from 'node:test';
import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { deriveNominalAge } from '../src/time/derivedAge.js';
import { calendarCases, calendarSource } from './fixtures/independentContracts.mjs';

const freeze = v => {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(freeze); }
    return v;
};
const branches = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const functions = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const majors = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'].sort();

test('published HKO calendar cells: limited Hong Kong comparator, not universal Vietnam oracle', () => {
    for (const [solar, lunar] of calendarCases) {
        const l = solarToLunar(...solar);
        assert.deepEqual([l.lunarDay, l.lunarMonth, l.lunarYear, l.isLeapMonth], lunar, `${calendarSource}: ${solar.join('/')}`);
    }
});

test('seed 0xb3c0ffee: 1600 charts spanning 1800–2199; cardinality, purity, defaults and serialization', () => {
    // SELF_CONSISTENCY_ONLY except literal star/palace cardinality contracts.
    let state = 0xb3c0ffee;
    const next = max => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) % max; };
    const stems = new Set(), hours = new Set(), months = new Set();
    let samples = 0;
    for (let year = 1800; year <= 2199; year++) for (let n = 0; n < 4; n++) {
        const input = freeze({ year, month: 1 + next(12), day: 1 + next(28), hour: next(24), gender: next(2) ? 1 : -1 });
        const detail = `seed=0xb3c0ffee ${JSON.stringify(input)}`;
        // Calendar V4: the public birth gate starts at 1960-01-01. The engine invariants below still run on every sampled year.
        assert.equal(validateChartInput(input).ok, year >= 1960, detail);
        if (year < 1960) assert.equal(validateChartInput(input).code, 'DATE_OUT_OF_SUPPORTED_RANGE', detail);
        const l = freeze(solarToLunar(input.day, input.month, input.year));
        const hour = hourBranchIndex(input.hour);
        stems.add(l.canIndex); hours.add(hour); months.add(l.lunarMonth);
        const args = [l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hour, input.gender, l.isLeapMonth];
        const school = freeze(structuredClone(DEFAULT_SCHOOL));
        const tv = freeze(calculateTuVi(...args, school));
        assert.deepEqual(calculateTuVi(...args), tv, detail);
        assert.deepEqual(calculateTuVi(...args, school), tv, detail);
        assert.deepEqual(school, DEFAULT_SCHOOL, detail);
        const source = freeze({ input, lunarInfo: l, tuviInfo: tv });
        const before = JSON.stringify(source);
        const chart = normalizeChart(source);
        assert.equal(chart.ok, true, detail);
        assert.equal(chart.palaces.length, 12, detail);
        assert.deepEqual(chart.palaces.map(p => p.id).sort((a, b) => +a - +b), Array.from({ length: 12 }, (_, i) => String(i + 1)), detail);
        assert.deepEqual(chart.palaces.map(p => p.functionId).sort(), [...functions].sort(), detail);
        for (const p of chart.palaces) {
            assert.equal(p.id, String(p.branchId), detail);
            assert.equal(p.branchName, branches[p.branchId - 1], detail);
            assert.equal(p.functionStatus, 'known', detail);
        }
        assert.equal(chart.palaces.filter(p => p.isThan).length, 1, detail);
        const stars = chart.palaces.flatMap(p => p.stars);
        assert.deepEqual(stars.filter(s => s.list === 'major').map(s => s.starId).sort(), majors, detail);
        for (const id of ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']) {
            const hoa = stars.filter(s => s.starId === id);
            assert.equal(hoa.length, 1, detail);
            assert.equal(hoa[0].association.status, 'same_palace', detail);
            assert.ok(stars.some(s => s.starId === hoa[0].association.sourceStarId && s.palaceId === hoa[0].palaceId), detail);
        }
        assert.deepEqual(normalizeChart(source), chart, detail);
        assert.deepEqual(JSON.parse(JSON.stringify(chart)), chart, detail);
        assert.equal(JSON.stringify(source), before, detail);
        samples++;
    }
    assert.equal(samples, 1600);
    assert.deepEqual([stems.size, hours.size, months.size], [10, 12, 12]);
});

test('public validator rejects impossible dates, malformed hours and unsupported genders without mutation', () => {
    const valid = { day: 29, month: 2, year: 2000, hour: 23, gender: -1 };
    assert.equal(validateChartInput(valid).ok, true);
    for (const delta of [{ year: 1900 }, { year: 2100 }, { day: 0 }, { month: 13 }, { hour: -1 },
        { hour: 24 }, { hour: 0.5 }, { hour: NaN }, { hour: Infinity }, { gender: 0 }, { gender: 2 }, { day: null }]) {
        const input = freeze({ ...valid, ...delta }), before = structuredClone(input);
        assert.equal(validateChartInput(input).ok, false, JSON.stringify(delta));
        assert.deepEqual(input, before);
    }
});

test('rule-derived age: every valid difference, translation and invalid boundaries', () => {
    // RULE_DERIVED_ORACLE: natal year is age 1; increment once each lunar year.
    for (const natal of [1800, 1900, 2000, 2075]) {
        let expected = 1;
        for (let view = natal; view <= natal + 124; view++, expected++) {
            assert.deepEqual(deriveNominalAge(freeze({ natalLunarYear: natal, viewLunarYear: view })), { age: expected, reason: null });
            if (view < 2199) assert.deepEqual(deriveNominalAge({ natalLunarYear: natal + 1, viewLunarYear: view + 1 }), { age: expected, reason: null });
        }
    }
    assert.deepEqual(deriveNominalAge({ natalLunarYear: 2000, viewLunarYear: 2125 }), { age: null, reason: 'DERIVED_AGE_OUT_OF_RANGE' });
    assert.deepEqual(deriveNominalAge({ natalLunarYear: 2000, viewLunarYear: 1999 }), { age: null, reason: 'VIEW_YEAR_BEFORE_NATAL_YEAR' });
    for (const value of [1199, 2200, 2000.5, '2000', null, NaN, Infinity])
        for (const input of [{ natalLunarYear: value, viewLunarYear: 2000 }, { natalLunarYear: 2000, viewLunarYear: value }])
            assert.deepEqual(deriveNominalAge(input), { age: null, reason: 'INVALID_LUNAR_YEAR' });
});
