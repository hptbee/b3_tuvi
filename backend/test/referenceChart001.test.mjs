import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { branchIndexRelations } from '../src/engine/palaceRelation.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { expectedOn } from './fixtures/b3Utc7References.mjs';
import { COUNTEREXAMPLES } from './fixtures/reference-chart-001.cohort.mjs';

const baseline = JSON.parse(readFileSync(new URL('./fixtures/reference-chart-001.baseline.json', import.meta.url), 'utf8'));
const INPUTS = [baseline.input, ...COUNTEREXAMPLES.map(c => c.input)];
// Literal catalog contracts, independent of the placement function under test.
const MAJORS = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'].sort();
const FUNCTIONS = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'].sort();
const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const cast = (input, extra = {}) => {
    assert.equal(validateChartInput(input).ok, true);
    const conversion = convertB3(input);
    assert.equal(conversion.ok, true);
    const l = conversion.lunar;
    const tv = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth);
    return normalizeChart({ input, lunarInfo: l, tuviInfo: tv, ...extra });
};

test('Reference 001 is explicitly an engine BASELINE with exactly the requested empty-name input', () => {
    assert.equal(baseline.schema, 'b3.reference-chart/1');
    assert.equal(baseline.evidence, 'BASELINE');
    assert.match(baseline.capturedFromSha, /^[a-f0-9]{40}$/);
    assert.deepEqual(baseline.input, { name: '', day: 10, month: 3, year: 1993, hour: 12, gender: 1 });
});

test('seven reachable inputs agree with existing independently assembled published DE441 UTC+7 dates', () => {
    for (const input of INPUTS) {
        const iso = `${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')}`;
        // This oracle imports no runtime engine. Shared astronomy/convention is disclosed in the audit;
        // it verifies calendar conformance, never star placement, source authenticity or life outcomes.
        const expected = expectedOn(iso);
        assert.equal(expected.certainty, 'DECIDED', iso);
        const l = convertB3(input).lunar;
        assert.deepEqual({ day: l.lunarDay, month: l.lunarMonth, year: l.lunarYear, leap: l.isLeapMonth }, expected.lunar, iso);
    }
});

test('bounded seven-chart cohort: deterministic, serializable, complete palace and major-star identities', () => {
    for (const input of INPUTS) {
        const chart = cast(Object.freeze(input));
        assert.equal(chart.ok, true);
        assert.deepEqual(cast(input), chart, 'SELF_CONSISTENCY_ONLY: deterministic casting');
        assert.deepEqual(JSON.parse(JSON.stringify(chart)), chart);
        assert.equal(chart.schoolId, 'vn-tam-hop-default');
        assert.equal(chart.palaces.length, 12);
        assert.deepEqual(chart.palaces.map(p => p.functionId).sort(), FUNCTIONS);
        assert.deepEqual(chart.palaces.map(p => p.branchId), Array.from({ length: 12 }, (_, i) => i + 1));
        assert.deepEqual(chart.palaces.map(p => p.branchName), BRANCHES);
        assert.equal(chart.palaces.filter(p => p.isMenh).length, 1);
        assert.equal(chart.palaces.filter(p => p.isThan).length, 1, 'Thân overlays a function palace');
        const stars = chart.palaces.flatMap(p => p.stars);
        assert.deepEqual(stars.filter(s => s.list === 'major').map(s => s.starId).sort(), MAJORS);
        assert.deepEqual(stars.filter(s => MAJORS.includes(s.starId)).map(s => s.starId).sort(), MAJORS,
            'major identities must not be duplicated in a supporting-star list');
        assert.equal(new Set(stars.map(s => s.instanceId)).size, stars.length);
        assert.deepEqual(chart.unknownStars, []);
        for (const p of chart.palaces) for (const s of p.stars) {
            assert.ok(getStarById(s.starId), s.displayName);
            assert.equal(s.palaceId, p.id);
        }
    }
});

test('branch geometry agrees with the literal twelve-position circle and remains reciprocal', () => {
    // [tam-hop partners, opposite, adjacent partners], not engine-generated expected values.
    const geometry = [
        [[5, 9], 7, [12, 2]], [[6, 10], 8, [1, 3]], [[7, 11], 9, [2, 4]], [[8, 12], 10, [3, 5]],
        [[9, 1], 11, [4, 6]], [[10, 2], 12, [5, 7]], [[11, 3], 1, [6, 8]], [[12, 4], 2, [7, 9]],
        [[1, 5], 3, [8, 10]], [[2, 6], 4, [9, 11]], [[3, 7], 5, [10, 12]], [[4, 8], 6, [11, 1]]
    ];
    for (const [i, [tam, opposite, adjacent]] of geometry.entries()) {
        const r = branchIndexRelations(i + 1);
        assert.deepEqual([r.tamHop, r.xungChieu, r.giap], [tam, opposite, adjacent]);
        assert.equal(branchIndexRelations(opposite).xungChieu, i + 1);
        assert.ok(tam.every(id => branchIndexRelations(id).tamHop.includes(i + 1)));
        assert.ok(adjacent.every(id => branchIndexRelations(id).giap.includes(i + 1)));
        assert.equal(new Set(r.tamPhuongTuChinh).size, 4);
    }
});

test('Quý default-school Tứ Hóa uses the four literal configured targets exactly once', () => {
    // CONFIGURATION_CONFORMANCE: documented project table, not independently authenticated classical truth.
    // Quý row: docs/knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json.
    const expected = { hoa_loc: 'pha_quan', hoa_quyen: 'cu_mon', hoa_khoa: 'thai_am', hoa_ky: 'tham_lang' };
    assert.equal(DEFAULT_SCHOOL.id, 'vn-tam-hop-default');
    for (const input of INPUTS.filter(i => i.year === 1993)) {
        const chart = cast(input), stars = chart.palaces.flatMap(p => p.stars);
        assert.equal(chart.lunar.canName, 'Quý');
        for (const [hoa, target] of Object.entries(expected)) {
            const matches = stars.filter(s => s.starId === hoa);
            assert.equal(matches.length, 1);
            assert.equal(matches[0].association.sourceStarId, target);
            assert.equal(matches[0].association.status, 'same_palace');
            assert.ok(stars.some(s => s.starId === target && s.palaceId === matches[0].palaceId));
        }
    }
});

test('11:00 and 12:00 are Ngọ; adjacent whole-hour boundaries are Tị and Mùi', () => {
    assert.deepEqual([10, 11, 12, 13].map(hourBranchIndex), [6, 7, 7, 8]);
    const a = cast({ ...baseline.input, hour: 11 }), b = cast(baseline.input);
    assert.deepEqual({ ...a, input: null }, { ...b, input: null });
    assert.notEqual(cast({ ...baseline.input, hour: 13 }).menhPalaceId, b.menhPalaceId);
});

test('display selection and expansion are not operands of chart normalization', () => {
    const plain = cast(baseline.input);
    const displayed = cast(baseline.input, { selectedStarId: 'tu_vi', selectedPalace: 'quan_loc', viewMode: 'reading', expanded: true });
    assert.deepEqual(displayed, plain);
});
