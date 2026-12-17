import { describe, expect, it } from 'vitest';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { BIRTH_HOURS, buildScenarios, hourBranch, validateComparisonBirth } from './hours.mjs';

describe('birth-hour alternatives', () => {
  it('matches every engine clock-hour mapping and Tý civil-day endpoints', () => {
    expect(BIRTH_HOURS).toHaveLength(12);
    for (let hour = 0; hour < 24; hour++) {
      expect(hourBranch(hour)).toBe(BIRTH_HOURS[hourBranchIndex(hour) - 1]);
    }
    expect(hourBranch(23)).toBe(hourBranch(0));
    expect(hourBranch(23).range).toBe('23:00–00:59');
    expect(hourBranch('0')).toBeNull();
    expect(hourBranch(24)).toBeNull();
  });

  it('includes intersected branches, deduplicating wrapped Tý and repeated selections', () => {
    expect(buildScenarios({ mode: 'range', start: 22, end: 2 }).map(({ label }) => label)).toEqual(['Hợi', 'Tý', 'Sửu']);
    expect(buildScenarios({ mode: 'range', start: 23, end: 0 }).map(({ label }) => label)).toEqual(['Tý']);
    expect(buildScenarios({ mode: 'range', start: 0, end: 23 })).toHaveLength(12);
    expect(buildScenarios({ mode: 'range', start: 0, end: 1 }).map(({ label }) => label)).toEqual(['Tý', 'Sửu']);
    expect(buildScenarios({ mode: 'specific', selected: ['dan', 'dan', 'suu'] }).map(({ label }) => label)).toEqual(['Sửu', 'Dần']);
    expect(() => buildScenarios({ mode: 'specific', selected: ['ty', 'ty'] })).toThrow('ít nhất hai');
    expect(() => buildScenarios({ mode: 'range', start: '', end: 0 })).toThrow();
  });

  it('retains exactly the selected clock hours in all 576 possible ranges', () => {
    for (let start = 0; start < 24; start++) {
      for (let end = 0; end < 24; end++) {
        const scenarios = buildScenarios({ mode: 'range', start, end });
        const selected = Array.from({ length: (end - start + 24) % 24 + 1 }, (_, offset) => (start + offset) % 24);
        expect(scenarios.flatMap(item => item.selectedClockHours).sort((a, b) => a - b)).toEqual(selected.sort((a, b) => a - b));
        for (const scenario of scenarios) {
          expect(scenario.selectedClockHours.every(hour => hourBranch(hour).id === scenario.id)).toBe(true);
        }
      }
    }
    expect(buildScenarios({ mode: 'range', start: 22, end: 23 }).map(({ selectedRange, calculationHour }) =>
      [selectedRange, calculationHour])).toEqual([['22:00–22:59', 21], ['23:00–23:59', 0]]);
    expect(buildScenarios({ mode: 'range', start: 8, end: 9 }).map(({ selectedRange }) => selectedRange))
      .toEqual(['08:00–08:59', '09:00–09:59']);
  });

  it('uses the current Gregorian and gender contract', () => {
    expect(validateComparisonBirth({ year: 1960, month: 1, day: 1, gender: 1 })).toBeNull();
    expect(validateComparisonBirth({ year: 2199, month: 12, day: 31, gender: -1 })).toBeNull();
    expect(validateComparisonBirth({ year: 2000, month: 2, day: 29, gender: 1 })).toBeNull();
    expect(validateComparisonBirth({ year: 2100, month: 2, day: 29, gender: -1 }).field).toBe('day');
    expect(validateComparisonBirth({ year: 1959, month: 12, day: 31, gender: 1 }).field).toBe('year');
    expect(validateComparisonBirth({ year: 2200, month: 1, day: 1, gender: 1 }).field).toBe('year');
    expect(validateComparisonBirth({ year: 1990, month: 1, day: 1, gender: 0 }).field).toBe('gender');
  });
});
