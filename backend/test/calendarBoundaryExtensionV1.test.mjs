import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { localDay } from './fixtures/calendarUtc7.mjs';
import { blocks, vietnameseDates } from './fixtures/calendarBoundaryV1.mjs';

const dayMs = 86400000;
const at = ms => { const d = new Date(ms); return solarToLunar(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()); };
let checks = 0;
for (const block of blocks) for (let i = 0; i < block.instants.length; i++) {
    const day = localDay(block.instants[i], 7), detail = `${block.source} ${block.instants[i]}`;
    assert.equal(new Date(day).toISOString().slice(0, 10), block.localDates[i], detail);
    assert.equal(at(day).lunarDay, 1, detail);
    assert.equal(at(day + dayMs).lunarDay, 2, detail);
    checks += 2;
    if (i > 0) {
        assert.equal((day - localDay(block.instants[i - 1], 7)) / dayMs, block.lengths[i - 1], detail);
        assert.equal(at(day - dayMs).lunarDay, block.lengths[i - 1], detail);
        checks++;
    }
}
assert.equal(checks, 16);
const divergence = '2030-02-02T16:07:00Z';
assert.equal(localDay(divergence, 8) - localDay(divergence, 7), dayMs);
assert.equal(at(localDay(divergence, 8)).lunarDay, 2);
for (const row of vietnameseDates) {
    const l = solarToLunar(...row.solar);
    assert.deepEqual([l.lunarDay, l.lunarMonth, l.lunarYear], row.lunar, row.source);
}
console.log('Semantic V1 calendar: 16 new UTC+7 adjacent-day expectations; one +8 disagreement; two exact Vietnamese event-date oracles');
