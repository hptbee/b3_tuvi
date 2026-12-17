// @vitest-environment node
import { createRequire } from 'node:module';
import { expect, it } from 'vitest';
import chartRoutes from '../../../../backend/src/routes/chartRoutes.js';
import { BIRTH_HOURS, hourBranch } from './hours.mjs';
import { createChartGeneration } from './generation.mjs';
import { mapChart } from '../../tuvi/chartModel.js';

const express = createRequire(new URL('../../../../backend/package.json', import.meta.url))('express');

it('proves same-civil-date branch equivalence from actual chart API responses', async () => {
  const app = express().use(express.json()).use('/api/charts', chartRoutes);
  const server = await new Promise((resolve) => {
    const socket = app.listen(0, '127.0.0.1', () => resolve(socket));
  });
  const apiBase = `http://127.0.0.1:${server.address().port}`;
  const endpoint = `${apiBase}/api/charts/generate`;
  const generator = createChartGeneration({ apiBase });
  const cast = async (birth) => {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(birth),
    });
    expect(response.status).toBe(200);
    return response.json();
  };
  try {
    const fixtures = [
      [{ year: 1960, month: 1, day: 1, gender: 1 }, false, 'COMPUTED'],
      [{ year: 2023, month: 3, day: 22, gender: -1 }, true, 'COMPUTED'],
      [{ year: 1967, month: 7, day: 7, gender: 1 }, false, 'BOUNDARY_UNCERTAIN'],
      [{ year: 2199, month: 12, day: 31, gender: -1 }, false, 'COMPUTED'],
    ];
    for (const [birth, leap, certainty] of fixtures) {
      const records = new Map();
      for (let hour = 0; hour < 24; hour++) {
        const chart = await cast({ ...birth, hour });
        expect(chart.normalizedChart.input).toEqual({ ...birth, hour, name: '' });
        expect(chart.calendar.convention).toBe('b3-vietnamese-utc7/v1');
        expect(chart.calendar.certainty).toBe(certainty);
        expect(chart.lunarInfo.isLeapMonth).toBe(leap);
        // Compare the complete API envelope after removing the sole reported clock-input field.
        delete chart.normalizedChart.input.hour;
        const branch = hourBranch(hour);
        if (records.has(branch.id)) expect(chart).toEqual(records.get(branch.id));
        else records.set(branch.id, chart);
      }
      expect(records.size).toBe(BIRTH_HOURS.length);
      const results = await generator.generate(birth, BIRTH_HOURS);
      expect(results.map(({ status }) => status)).toEqual(BIRTH_HOURS.map(() => 'success'));
    }
    const midnight = { year: 2023, month: 3, day: 22, gender: -1 };
    const previousDay = await cast({ ...midnight, day: 21, hour: 23 });
    const enteredDay = await cast({ ...midnight, hour: 0 });
    expect(previousDay.lunarInfo).not.toEqual(enteredDay.lunarInfo);
    expect(previousDay.normalizedChart.input.day).toBe(21);
    expect(enteredDay.normalizedChart.input.day).toBe(22);

    const ty = await cast({ year: 1992, month: 6, day: 15, hour: 0, gender: 1 });
    const original = mapChart(ty);
    const stars = Object.values(original.palaces).flatMap(palace => palace.stars);
    expect(stars.filter(star => star.starId)).toHaveLength(97);
    expect(stars.filter(star => star.tuHoa)).toHaveLength(4);
    for (const palace of ty.normalizedChart.palaces) palace.stars.reverse();
    expect(mapChart(ty)).toEqual(original);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
