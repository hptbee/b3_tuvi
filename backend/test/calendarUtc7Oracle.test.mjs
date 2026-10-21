import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { newMoons, localDay, sources } from './fixtures/calendarUtc7.mjs';

const dayMs = 86400000;
const convert = ms => { const d = new Date(ms); return solarToLunar(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()); };
let cases = 0, divergent = 0;
for (const [year, instants] of Object.entries(newMoons)) {
    let previous;
    for (const instant of instants) {
        const utc = `${year}-${instant}:00Z`, day = localDay(utc, 7);
        const detail = `${sources[year]} ${utc} UTC+7`;
        assert.equal(convert(day).lunarDay, 1, detail);
        assert.equal(convert(day + dayMs).lunarDay, 2, detail);
        cases += 2;
        if (previous !== undefined) {
            const length = (day - previous) / dayMs;
            assert.ok([29, 30].includes(length), detail);
            assert.equal(convert(day - dayMs).lunarDay, length, detail);
            cases++;
        }
        if (day !== localDay(utc, 8)) {
            divergent++;
            // A UTC+8 conversion would start the month the following civil day.
            assert.equal(localDay(utc, 8), day + dayMs, detail);
            assert.equal(convert(localDay(utc, 8)).lunarDay, 2, detail);
        }
        previous = day;
    }
}
assert.equal(cases, 70);
assert.equal(divergent, 1); // 2007-02-17T16:14Z; other selected starts share a civil day at +7/+8.
// RULE_DERIVED_ORACLE: integer UTC offset rolls across Gregorian year/leap day.
assert.equal(new Date(localDay('2023-12-31T18:00:00Z', 7)).toISOString(), '2024-01-01T00:00:00.000Z');
assert.equal(new Date(localDay('2024-02-28T18:00:00Z', 7)).toISOString(), '2024-02-29T00:00:00.000Z');
console.log(`UTC+7 published-astronomy oracle: ${cases} adjacent-day checks, ${divergent} UTC+8-disagreeing starts`);
