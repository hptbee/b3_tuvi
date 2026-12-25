import { describe, expect, test } from 'vitest';
import { compareCharts, foldSearch, normalizeComparisonChart, PALACE_FUNCTIONS } from './structure.mjs';
import { comparisonExportDocument } from './export.mjs';
import { buildScenarios } from './hours.mjs';

const star = (starId, canonicalName, category = 'chinh_tinh') => ({ starId, canonicalName, category });
const tuVi = star('tu_vi', 'Tử Vi');
const vanXuong = star('van_xuong', 'Văn Xương', 'phu_tinh');

function response(rotation = 0) {
  return {
    privateNotes: 'private',
    calendar: { certainty: 'COMPUTED', convention: 'b3-vietnamese-utc7/v1' },
    normalizedChart: {
      ok: true, input: { name: 'private name' }, menhPalaceId: String(1 + rotation), thanPalaceId: String(3 + rotation),
      cuc: { name: 'Thủy nhị cục', number: 2 }, lunar: { isLeapMonth: false },
      palaces: PALACE_FUNCTIONS.map(({ id }, index) => ({
        functionId: id, branchId: ((index + rotation) % 12) + 1,
        isTuan: index === 2, isTriet: index === 4,
        stars: index === 0 ? [tuVi, vanXuong] : [],
      })),
    },
  };
}
const asCandidate = (id, payload) => ({ id, label: id, chart: normalizeComparisonChart(payload) });

describe('structural birth-hour comparison', () => {
  test('aligns functions and physical branches separately and compares stable star identities', () => {
    const a = response();
    const b = response(1);
    b.normalizedChart.palaces[0].stars = [vanXuong];
    b.normalizedChart.palaces[11].stars = [tuVi];
    const comparison = compareCharts([asCandidate('a', a), asCandidate('b', b)]);
    expect(comparison.functions[0].values.map((p) => p.branchId)).toEqual([1, 2]);
    expect(comparison.branches[0].values.map((p) => p.functionId)).toEqual(['menh', 'huynh_de']);
    expect(comparison.stars.find((row) => row.starId === 'tu_vi')).toMatchObject({
      positionChanged: false, functionChanged: true, common: true,
    });
    expect(comparison.stars.find((row) => row.starId === 'van_xuong')).toMatchObject({
      positionChanged: true, functionChanged: false,
    });
    expect(comparison.overview.find(({ id }) => id === 'tuanBranches').values).toEqual([[3], [4]]);
    expect(comparison.overview.find(({ id }) => id === 'trietBranches').values).toEqual([[5], [6]]);
    expect(comparison.overview.find(({ id }) => id === 'thanBranch').values).toEqual([3, 4]);
    expect(normalizeComparisonChart(b).facts.menhNoMajor).toBe(true);
    expect(comparison.summary.some(({ text }) => text.includes('giữ nguyên vị trí địa chi'))).toBe(true);
  });

  test('ignores order and exact duplicate star representations and leaves input untouched', () => {
    const a = response();
    const b = structuredClone(a);
    b.normalizedChart.palaces[0].stars.reverse();
    b.normalizedChart.palaces[0].stars.push(structuredClone(tuVi));
    b.normalizedChart.palaces.reverse();
    const original = JSON.stringify(b);
    const comparison = compareCharts([asCandidate('a', a), asCandidate('b', b)]);
    expect(comparison.functions.every(({ status }) => status === 'shared')).toBe(true);
    expect(comparison.stars.every(({ common, changed }) => common && !changed)).toBe(true);
    expect(comparison.summary).toEqual([]);
    expect(JSON.stringify(b)).toBe(original);
  });

  test('marks absence only when the chart is complete and the star is unambiguous', () => {
    const a = response();
    const missing = response();
    missing.normalizedChart.palaces[0].stars = [];
    const unknown = response();
    delete unknown.normalizedChart.palaces[0].stars;
    const duplicatePosition = response();
    duplicatePosition.normalizedChart.palaces[1].stars = [tuVi];
    const malformed = response();
    malformed.normalizedChart.palaces.push(malformed.normalizedChart.palaces[0]);
    const rows = compareCharts([a, missing, unknown, duplicatePosition, malformed].map((payload, index) => asCandidate(index, payload))).stars;
    expect(rows.find((row) => row.starId === 'tu_vi').presence).toEqual(['present', 'absent', 'unknown', 'unknown', 'unknown']);
    expect(normalizeComparisonChart(malformed).facts.menhBranch).toBeNull();
    expect(normalizeComparisonChart(null).facts.menhNoMajor).toBeNull();
  });

  test('folds accents and exports only selected structural rows with opt-in notes', () => {
    expect(foldSearch('  Địa Kiếp  ')).toBe('dia kiep');
    expect(foldSearch('TỬ VI')).toBe(foldSearch('tu vi'));
    const [hoi, ty] = buildScenarios({ mode: 'range', start: 22, end: 23 });
    const comparison = compareCharts([asCandidate(hoi.id, response()), asCandidate(ty.id, response(1))]);
    const notes = { hoi: 'Private note', other: 'Outside selection' };
    const alternatives = [{ scenario: hoi, chart: response() }, { scenario: ty }, { id: 'other', calculationHour: 5 }];
    const options = { comparison, alternatives, notes, generatedAt: '2026-12-17T10:00:00Z' };
    const basic = comparisonExportDocument(options);
    expect(basic).toMatchObject({ approvedInterpretation: false, prose: null });
    expect(basic.candidates).toMatchObject([
      { id: 'hoi', clockHour: 22, selectedClockHours: [22], calculationClockHour: 21, range: '22:00–22:59' },
      { id: 'ty', clockHour: 23, selectedClockHours: [23], calculationClockHour: 0, range: '23:00–23:59' },
    ]);
    expect(JSON.stringify(basic)).not.toContain('Private note');
    expect(JSON.stringify(basic)).not.toContain('private name');
    const withNotes = comparisonExportDocument({ ...options, includeNotes: true });
    expect(withNotes.candidates[0].note).toBe('Private note');
    expect(JSON.stringify(withNotes)).not.toContain('Outside selection');
  });

  test('aligns calendarCertainty with lunarInfo/calendar yearCertainty UNCERTAIN while keeping BOUNDARY_UNCERTAIN and null distinct', () => {
    const lunarYearUncertain = response();
    lunarYearUncertain.lunarInfo = { yearCertainty: 'UNCERTAIN' };
    expect(normalizeComparisonChart(lunarYearUncertain).facts.calendarCertainty).toBe('YEAR_UNCERTAIN');

    const calYearUncertain = response();
    calYearUncertain.calendar.yearCertainty = 'UNCERTAIN';
    expect(normalizeComparisonChart(calYearUncertain).facts.calendarCertainty).toBe('YEAR_UNCERTAIN');

    const boundaryUncertain = response();
    boundaryUncertain.calendar.certainty = 'BOUNDARY_UNCERTAIN';
    boundaryUncertain.lunarInfo = { yearCertainty: 'UNCERTAIN' };
    expect(normalizeComparisonChart(boundaryUncertain).facts.calendarCertainty).toBe('BOUNDARY_UNCERTAIN');

    const missingCalendar = response();
    delete missingCalendar.calendar;
    expect(normalizeComparisonChart(missingCalendar).facts.calendarCertainty).toBeNull();
  });
});
