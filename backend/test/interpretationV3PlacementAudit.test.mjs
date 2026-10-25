// Reference Chart 001: RULE_DERIVED_ORACLE under documented placement conventions.
// Expected positions are hand derived below, never produced by calculateTuVi or its tables.
// Thiên Phủ's mirror is a documented standard-practice assumption, not independently
// established by the retained classical verse. H-P0-1 therefore remains PARTIAL.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { branchIndexRelations } from '../src/engine/palaceRelation.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { expectedOn } from './fixtures/b3Utc7References.mjs';

const baseline = JSON.parse(readFileSync(new URL('./fixtures/reference-chart-001.baseline.json', import.meta.url), 'utf8'));
const input = baseline.input;
const conversion = convertB3(input);
const l = conversion.lunar;
const tv = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth);
const chart = normalizeChart({ tuviInfo: tv, lunarInfo: l, input });
const stars = chart.palaces.flatMap(p => p.stars);

test('calendar independently assembled from published DE441 agrees with the reference lunar operands', () => {
    const independent = expectedOn('1993-03-10');
    assert.equal(independent.certainty, 'DECIDED');
    assert.deepEqual(independent.lunar, { day: 18, month: 2, year: 1993, leap: false });
    assert.deepEqual({ day: l.lunarDay, month: l.lunarMonth, year: l.lunarYear, leap: l.isLeapMonth }, independent.lunar);
    assert.deepEqual({ day: baseline.calculation.lunar.lunarDay, month: baseline.calculation.lunar.lunarMonth,
        year: baseline.calculation.lunar.lunarYear, leap: baseline.calculation.lunar.isLeapMonth }, independent.lunar);
});

test('Mệnh and Thân: month two starts at Mão; six whole-branch steps backward/forward both reach Dậu', () => {
    // CALCULATION_AUDIT.md P-1: Dần is month one, Mão month two; Tí is hour one,
    // Ngọ hour seven. Mão -> Dần -> Sửu -> Tí -> Hợi -> Tuất -> Dậu (Mệnh);
    // Mão -> Thìn -> Tị -> Ngọ -> Mùi -> Thân -> Dậu (Thân).
    assert.equal(hourBranchIndex(12), 7);
    assert.equal(chart.menhPalaceId, '10');
    assert.equal(chart.thanPalaceId, '10');
    assert.equal(baseline.calculation.menhPalaceId, '10');
    assert.equal(baseline.calculation.thanPalaceId, '10');
});

test('Cục: Quý starts Giáp Dần; the Mệnh stem is Tân, and Tân Dậu Nạp Âm is Thạch Lựu Mộc', () => {
    // CALCULATION_AUDIT.md P-3/P-4: Giáp Dần, Ất Mão, Bính Thìn, Đinh Tị,
    // Mậu Ngọ, Kỷ Mùi, Canh Thân, Tân Dậu. Thạch Lựu Mộc -> Mộc tam cục.
    const menh = chart.palaces.find(p => p.isMenh);
    assert.equal(menh.fullCanChi, 'T.Dậu');
    assert.deepEqual(chart.cuc, { name: 'Mộc tam cục', number: 3 });
    assert.deepEqual(baseline.calculation.cuc, { name: 'Mộc tam cục', number: 3 });
});

test('fourteen major positions: literal reference derivation under the documented two-ring rule', () => {
    // Day 18 / Cục 3 = 6, remainder 0: Dần(1), Mão(2), Thìn(3), Tị(4), Ngọ(5), Mùi(6).
    // Tử Vi at Mùi. Retained placement verses give its series offsets 0,-1,-3,-4,-5,-8.
    // Standard-practice mirror assumption places Phủ at Dậu; Phủ verse offsets 0,1,2,3,4,5,6,10.
    // Do not read backend/src/data/{tuviRing,phuRing}.json to create these expectations.
    const expected = { tu_vi: 8, thien_co: 7, thai_duong: 5, vu_khuc: 4, thien_dong: 3, liem_trinh: 12,
        thien_phu: 10, thai_am: 11, tham_lang: 12, cu_mon: 1, thien_tuong: 2, thien_luong: 3, that_sat: 4, pha_quan: 8 };
    assert.equal(stars.filter(s => s.list === 'major').length, 14);
    for (const [id, branch] of Object.entries(expected)) {
        assert.deepEqual(stars.filter(s => s.starId === id).map(s => Number(s.palaceId)), [branch], id);
        assert.deepEqual(baseline.calculation.palaces.filter(p => p.stars.some(s => s.starId === id)).map(p => p.branchId), [branch], `${id} stored BASELINE`);
    }
});

test('Quý Tứ Hóa: independent literal school row attaches to independently derived target positions', () => {
    // Existing TU_HOA_VARIANT_MATRIX.json Quý row: 祿破、權巨、科陰、忌貪.
    // This is configuration/source-comparative conformance, not a human-authenticated source.
    const expected = [ ['hoa_loc', 'pha_quan', 8], ['hoa_quyen', 'cu_mon', 1],
        ['hoa_khoa', 'thai_am', 11], ['hoa_ky', 'tham_lang', 12] ];
    assert.equal(chart.schoolId, 'vn-tam-hop-default');
    for (const [hoa, source, branch] of expected) {
        const actual = stars.filter(s => s.starId === hoa);
        assert.equal(actual.length, 1);
        assert.equal(Number(actual[0].palaceId), branch);
        assert.equal(actual[0].association.sourceStarId, source);
        assert.equal(actual[0].association.status, 'same_palace');
    }
});

test('palace geometry: literal element triads, opposite pairs, adjacency and six nhị-hợp pairs', () => {
    const triads = [[1, 5, 9], [2, 6, 10], [3, 7, 11], [4, 8, 12]];
    const opposite = [[1, 7], [2, 8], [3, 9], [4, 10], [5, 11], [6, 12]];
    const pairs = [[1, 2], [3, 12], [4, 11], [5, 10], [6, 9], [7, 8]];
    for (let branch = 1; branch <= 12; branch++) {
        const rel = branchIndexRelations(branch);
        assert.deepEqual([branch, ...rel.tamHop].sort((a, b) => a - b), triads.find(g => g.includes(branch)));
        assert.ok(opposite.some(pair => pair.includes(branch) && pair.includes(rel.xungChieu)));
        assert.ok(pairs.some(pair => pair.includes(branch) && pair.includes(rel.nhiHop)));
        assert.ok(rel.giap.every(b => Math.abs(b - branch) === 1 || Math.abs(b - branch) === 11));
        assert.equal(new Set([branch, ...rel.tamHop, rel.xungChieu]).size, 4);
    }
});

test('audit A-11 qualification: an internal Thiên Lương/Nô Bộc host claim applies outside the three-star contextual profile', () => {
    const analysis = interpretChart(chart);
    assert.equal(analysis.ok, true);
    const noBoc = analysis.statements.find(s => s.functionId === 'no_boc' && !s.thanOverlay);
    const claim = noBoc.claimApplicability.find(c => c.claimId === 'interp-quanshu-no-boc-thien-luong-host');
    assert.equal(claim?.eligible, true);
    assert.equal(noBoc.prose, null);
    assert.equal(noBoc.publicInterpretationReleased, false);
});
