// Regression for the withholding leak (review H1): for every near event of the oracle that no published DE441 instant decides,
// move that single event across local midnight and rebuild the calendar. Every civil day whose lunar date changes must be
// withheld (UNRESOLVED or BLOCKED, lunar null) by every profile whose range holds it, including the days of converter-sourced
// segments. Engineering evidence only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getProfile, convertWithProfile } from '../src/calendar/calendarProfiles.js';
import * as O from './fixtures/independentLunisolar.mjs';
import { classifiedEvents, minutesFromLocalMidnight } from '../scripts/buildCalendarProfiles.mjs';

const MERIDIANS = {
    utc7: { offset: () => 7, ids: ['astro-utc7-v1'] },
    utc8: { offset: () => 8, ids: ['astro-utc8-v1'] },
    hmer: { offset: O.historicalMeridianHours, ids: ['astro-hmer-v1', 'vn-reference-v1', 'vn-historical-experimental-v1'] }
};
const jdOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return O.dayNumber(y, m, d); };
const YEAR_DAYS = 365.25;

/** Sorted [start, lunarYear, month, leap] for every month of a built calendar. */
const monthList = (cal) => cal.years.flatMap((y) => y.months.map((m) => [m.start, y.lunarYear, m.month, m.leap ? 1 : 0])).sort((a, b) => a[0] - b[0]);
const tupleAt = (months, jd) => {
    let lo = 0, hi = months.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (months[mid][0] <= jd) lo = mid + 1; else hi = mid; }
    const m = months[lo - 1];
    return m ? `${m[1]}|${m[2]}|${m[3]}|${jd - m[0] + 1}` : null;
};

/** Move one event to the other side of its local midnight (a flip of its civil day). */
function flipped(ev, offset) {
    const local = ev.ut + 0.5 + (typeof offset === 'function' ? offset(ev.ut) : offset) / 24, frac = local - Math.floor(local);
    const dist = Math.min(frac, 1 - frac) * 1440;
    const shiftDays = (frac < 0.5 ? -1 : 1) * (2 * dist + 0.2) / 1440;
    return { ...ev, ut: ev.ut + shiftDays };
}

for (const [name, { offset, ids }] of Object.entries(MERIDIANS)) {
    test(`no day that depends on an undecided near event is asserted (${ids.join(', ')})`, () => {
        const profiles = ids.map((id) => getProfile(id));
        const from = profiles.map((p) => p.range.from).sort()[0], to = profiles.map((p) => p.range.to).sort().at(-1);
        const firstYear = Number(from.slice(0, 4)) - 2, lastYear = Number(to.slice(0, 4)) + 2;
        const { events, info } = classifiedEvents(O.computeEvents(firstYear, lastYear), offset);
        const targets = [...events.newMoons, ...events.terms].filter((ev) => ['ORACLE_NEAR', 'UNDECIDED'].includes(info.get(ev).state)
            && O.isoOf(Math.floor(ev.ut + 0.5)) >= `${Number(from.slice(0, 4)) - 1}` && O.isoOf(Math.floor(ev.ut + 0.5)) <= `${Number(to.slice(0, 4)) + 1}-12-31`);
        assert.ok(targets.length > 30, `${name}: ${targets.length} undecided near events`);
        let checkedDays = 0, uncertainDays = 0, outside = 0;
        for (const ev of targets) {
            const y = Math.floor(2000 + (ev.ut - 2451545) / YEAR_DAYS);
            const within = (e) => Math.abs(e.ut - ev.ut) < 4 * YEAR_DAYS;
            const nominal = { newMoons: events.newMoons.filter(within), terms: events.terms.filter(within) };
            const variant = { newMoons: nominal.newMoons.map((e) => (e === ev ? flipped(e, offset) : e)), terms: nominal.terms.map((e) => (e === ev ? flipped(e, offset) : e)) };
            const a = monthList(O.buildCalendar(y - 1, y + 1, { offset, events: nominal })), b = monthList(O.buildCalendar(y - 1, y + 1, { offset, events: variant }));
            const centre = Math.floor(ev.ut + 0.5);
            for (let jd = centre - 200; jd <= centre + 200; jd++) {
                const ta = tupleAt(a, jd), tb = tupleAt(b, jd);
                if (ta === null || tb === null || ta === tb) continue;
                uncertainDays++;
                const d = O.dayNumberToDate(jd), iso = O.isoOf(jd);
                for (const p of profiles) {
                    if (iso < p.range.from || iso > p.range.to) { outside++; continue; }
                    const r = convertWithProfile(p.profileId, d);
                    assert.equal(r.lunar, null, `${p.profileId} asserts ${iso} (${r.status}) although moving the ${ev.kind} ${ev.deg ?? ''} at ${O.jdToIsoMinute(ev.ut)} changes its lunar date (${ta} -> ${tb})`);
                    checkedDays++;
                }
            }
            assert.ok(minutesFromLocalMidnight(ev.ut, offset) < O.MARGINS.v3.newMoon(2100) + 1 || ev.kind === 'zhongqi');
        }
        assert.ok(uncertainDays > 50 && checkedDays > 50, `${name}: ${uncertainDays} uncertain days, ${checkedDays} checked, ${outside} outside the profile ranges`);
    });
}

test('the dates named by the review (H1): still-undecided ones are withheld, DE441-decided ones are asserted with the decided value', () => {
    const w = (id, iso) => { const [year, month, day] = iso.split('-').map(Number); return convertWithProfile(id, { year, month, day }); };
    // Undecided under the V3 margins: the day before Tet (and the alternative Tet day) must not carry a value.
    for (const [id, iso] of [['astro-utc8-v1', '2030-02-02'], ['astro-utc8-v1', '2030-02-03'], ['vn-historical-experimental-v1', '2179-02-06'],
        ['vn-historical-experimental-v1', '2179-02-07'], ['vn-historical-experimental-v1', '2175-01-22'], ['vn-historical-experimental-v1', '2175-01-23']]) {
        const r = w(id, iso);
        assert.equal(r.status, 'UNRESOLVED', `${id} ${iso}`);
        assert.equal(r.lunar, null);
    }
    // Decided by a published DE441 instant (BOUNDARY_DECISIONS): the day before Tet is 30/12 of the old year, no window.
    for (const [id, iso, year] of [['vn-historical-experimental-v1', '2117-02-01', 2116], ['vn-historical-experimental-v1', '1893-02-16', 1892],
        ['vn-historical-experimental-v1', '1808-01-27', 1807], ['astro-utc8-v1', '1916-02-03', 1915]]) {
        const r = w(id, iso);
        assert.ok(r.lunar, `${id} ${iso}: ${r.status} ${r.reason}`);
        assert.deepEqual([r.lunar.lunarYear, r.lunar.lunarMonth], [year, 12], `${id} ${iso}`);
    }
});
