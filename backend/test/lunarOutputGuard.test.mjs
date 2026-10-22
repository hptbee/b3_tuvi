// Converter output guard (CONVERTER_AUDIT_V3 CA-11/CA-12). Full scan of the input range 1200-01-31..2199-12-31:
// - the guard accepts exactly what the previous check accepted from 1800 on (no valid chart changes);
// - before 1800 it additionally refuses the converter results with a lunar day 31-59, which the previous check let
//   through to the chart engine;
// - both public entry points (POST /api/charts/generate and the /analyze request handler) refuse them.
import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { isUsableLunarDate } from '../src/engine/chartInput.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { analyzeChartRequest } from '../src/interpretation/analyze.js';
import { createApp } from '../src/app.js';

const oldCheck = l => Boolean(l.lunarDay && l.lunarMonth && l.lunarYear);
const d = new Date(Date.UTC(1200, 0, 31));
const end = Date.UTC(2199, 11, 31);
let days = 0, newlyRefused = 0, firstNew = null, lastNew = null;
const changedFrom1800 = [];
while (d.getTime() <= end) {
    const [day, month, year] = [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()];
    const l = solarToLunar(day, month, year);
    const was = oldCheck(l), now = isUsableLunarDate(l);
    days++;
    assert.ok(!(now && !was), `${year}-${month}-${day}: guard accepts what the old check refused`);
    if (was && !now) {
        newlyRefused++;
        const iso = d.toISOString().slice(0, 10);
        firstNew ??= iso; lastNew = iso;
        assert.ok(l.lunarDay > 30 || l.lunarMonth > 12 || l.lunarDay < 1, `${iso}: refused only for a malformed lunar value`);
        if (year >= 1800) changedFrom1800.push(iso);
    }
    d.setUTCDate(d.getUTCDate() + 1);
}
assert.deepEqual(changedFrom1800, [], 'no accepted date changes from 1800 on');
assert.equal(newlyRefused, 438, 'the 438 pre-1800 days with lunar day 31-59 (audit CA-12)');
assert.ok(lastNew < '1800-01-01', `last newly refused date ${lastNew} is before 1800`);

// Public path (Calendar V4): the malformed pre-1800 converter days are now outside the supported birth range (1960..2199), so the
// input gate refuses them before conversion with the range code; the converter's malformed value is never used. The convertB3
// adapter refuses them too.
const RANGE_MESSAGE = 'Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199';
const bad = { day: 21, month: 1, year: 1210, hour: 6, gender: 1 };
assert.equal(solarToLunar(21, 1, 1210).lunarDay, 31, 'fixture date still malformed in the converter');
assert.deepEqual(convertB3({ day: 21, month: 1, year: 1210 }), { ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' });
const r = analyzeChartRequest(bad);
assert.equal(r.status, 400);
assert.equal(r.body.error, RANGE_MESSAGE);
assert.equal(r.body.code, 'DATE_OUT_OF_SUPPORTED_RANGE');
assert.notEqual(analyzeChartRequest({ day: 15, month: 6, year: 1990, hour: 6, gender: 1 }).status, 400, 'a valid date still analyses');

// Public path: POST /api/charts/generate refuses the same date with 400 and accepts a valid one.
const server = await new Promise(resolve => { const s = createApp().listen(0, '127.0.0.1', () => resolve(s)); });
try {
    const url = `http://127.0.0.1:${server.address().port}/api/charts/generate`;
    const post = body => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const refused = await post(bad);
    assert.equal(refused.status, 400);
    const refusedBody = await refused.json();
    assert.equal(refusedBody.error, RANGE_MESSAGE);
    assert.equal(refusedBody.code, 'DATE_OUT_OF_SUPPORTED_RANGE');
    assert.equal(Object.hasOwn(refusedBody, 'lunarInfo'), false);
    assert.equal((await post({ day: 15, month: 6, year: 1990, hour: 6, gender: 1 })).status, 200, 'a valid date still generates');
} finally { await new Promise(r => server.close(r)); }

// Guard shape.
for (const v of [null, {}, { lunarDay: 0, lunarMonth: 1, lunarYear: 1 }, { lunarDay: 1.5, lunarMonth: 1, lunarYear: 1 },
    { lunarDay: 1, lunarMonth: 13, lunarYear: 1 }, { lunarDay: NaN, lunarMonth: 1, lunarYear: 1 }, { lunarDay: 1, lunarMonth: 1, lunarYear: 0 }]) {
    assert.equal(isUsableLunarDate(v), false, JSON.stringify(v));
}
assert.equal(isUsableLunarDate({ lunarDay: 30, lunarMonth: 12, lunarYear: 1900 }), true);
console.log(`lunarOutputGuard passed (${days} days scanned; ${newlyRefused} newly refused, ${firstNew}..${lastNew}; none from 1800)`);
