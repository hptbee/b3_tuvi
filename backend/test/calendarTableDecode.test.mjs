// Read-only decoder of the converter's packed year tables (backend/scripts/calendarTableDecode.mjs) vs the
// converter itself (solarToLunar), plus the structural facts of the tables that the audit relies on.
// Audit: docs/engineering/calendar/CONVERTER_AUDIT_V3.md. No astronomy here: that is in the audit's --audit modes.
// Engineering evidence only; nothing here is expert verified, and no expected value is a historical claim.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solarToLunar } from '../src/engine/lunar.js';
import * as D from '../scripts/calendarTableDecode.mjs';

test('decoder reproduces solarToLunar on every converter day 1200-01-31 .. 2199-12-31', async () => {
    const r = await D.verifyRange();
    assert.equal(r.from, '1200-01-31');
    assert.equal(r.to, '2199-12-31');
    assert.equal(r.days, 365206); // converter civil days (Julian before 1582-10-15)
    assert.deepEqual(r.mismatches, []);
});

test('bit layout: offset >> 17, leap length bit 16, months 1..12 in bits 15..4, leap nibble bits 3..0', () => {
    const f = D.splitCode(0x312b54);
    assert.equal(f.tetOffset, 24);
    assert.equal(f.leapLength, 30);
    assert.deepEqual(f.monthLengths, [29, 29, 30, 29, 30, 29, 30, 30, 29, 30, 29, 30]);
    assert.equal(f.leapMonth, 4);
    // A synthetic code: offset 40, leap length 29, only month 1 long, leap month 12.
    const g = D.splitCode((40 << 17) | (0 << 16) | (0x800 << 4) | 12);
    assert.deepEqual([g.tetOffset, g.leapLength, g.monthLengths[0], g.monthLengths[11], g.leapMonth], [40, 29, 30, 29, 12]);
});

test('day count follows the converter: Julian before JDN 2299161, aliasing 1582-10-05..14 onto 10-15..24', () => {
    assert.equal(D.converterJdn(1582, 10, 4), 2299160);
    assert.equal(D.converterJdn(1582, 10, 15), 2299161);
    assert.equal(D.converterJdn(1582, 10, 10), D.converterJdn(1582, 10, 20));
    assert.deepEqual(solarToLunar(10, 10, 1582), solarToLunar(20, 10, 1582));
    assert.equal(D.FIRST_JDN, D.julianJdn(1200, 1, 31));
});

test('1925: Tet 1925-01-25 comes from three coordinated fields in the 1924 and 1925 codes', () => {
    const y1924 = D.yearRow(1924), y1925 = D.yearRow(1925);
    assert.equal(y1924.literal, '0x466d50');
    assert.equal(y1925.literal, '0x312b54');
    assert.equal(y1925.tetGregorian, '1925-01-25');
    assert.equal(y1924.monthLengths[11], 30); // month 12 of 1924: 1924-12-26 .. 1925-01-24
    assert.equal(y1925.monthLengths[0], 29); // month 1 of 1925: 1925-01-25 .. 1925-02-22
    assert.equal(y1924.gapToNextTet, 0);
    // The month-start sequence a Tet of 1925-01-24 needs (bit 4 of 1924 cleared; 1925 offset 23 and month 1 long)
    // is just as continuous and keeps every other month start.
    const alt1924 = D.decodeYear(1924, 0x466d40), alt1925 = D.decodeYear(1925, 0x2fab54);
    assert.equal(alt1925.tet - alt1924.end, 0);
    assert.equal(D.gregorianIso(alt1925.tet), '1925-01-24');
    assert.deepEqual(alt1925.months.slice(1).map(m => m.start), D.decodeYear(1925).months.slice(1).map(m => m.start));
    assert.equal(alt1925.end, D.decodeYear(1925).end);
    assert.equal(0x466d40 ^ 0x466d50, 0x10); // 1924 differs in one bit
    assert.equal((0x2fab54 ^ 0x312b54).toString(2).replace(/0/g, '').length, 5); // 1925 in five bits (offset +1, month 1 short)
});

test('damaged codes: 54 five-digit literals, the 10th..90th entry of TK13..TK18; a lost last digit restores continuity', () => {
    const dmg = D.damagedCodes();
    assert.equal(dmg.length, 54);
    assert.ok(dmg.every(c => c.index % 10 === 9 && c.index < 99 && c.year < 1800 && c.hexDigits === 5));
    assert.equal(D.loadCodes().filter(c => c.year >= 1800 && c.hexDigits !== 6).length, 0);
    const v = D.damagedRepairVerdicts();
    assert.equal(v.filter(r => r.verdict === 'continuous').length, 33);
    assert.equal(v.filter(r => r.verdict === 'needs-leap').length, 21); // gap equals the encoded leap length
    assert.equal(v.filter(r => r.verdict === 'broken').length, 0);
});

test('table junctions: 110 breaks as stored, all from damaged codes except the 1726/1727 pair', () => {
    const gaps = [];
    for (let y = D.FIRST_YEAR; y < D.LAST_YEAR; y++) { const g = D.continuityGap(y); if (g !== 0) gaps.push(y); }
    assert.equal(gaps.length, 110);
    const dmg = new Set(D.damagedCodes().map(c => c.year));
    assert.deepEqual(gaps.filter(y => !dmg.has(y) && !dmg.has(y + 1)), [1726, 1727]);
    assert.equal(D.continuityGap(1726), -29);
    assert.equal(D.continuityGap(1727), 29);
    assert.equal(solarToLunar(9, 2, 1728).lunarDay, 59);
    for (let y = 1800; y < D.LAST_YEAR; y++) assert.equal(D.continuityGap(y), 0, `junction ${y}`);
});

test('leap nibbles 13..15 in 14 damaged years give NaN lunar days for 5,562 converter days', () => {
    const bad = D.loadCodes().filter(c => (c.value & 0xf) > 12).map(c => c.year);
    assert.deepEqual(bad, [1219, 1229, 1289, 1309, 1369, 1379, 1469, 1509, 1529, 1589, 1619, 1629, 1689, 1749]);
    let nan = 0;
    for (let j = D.FIRST_JDN; j <= D.LAST_JDN; j++) if (Number.isNaN(D.lunarDateOfJdn(j).lunarDay)) nan++;
    assert.equal(nan, 5562);
    const probe = solarToLunar(1, 2, 1219);
    assert.ok(Number.isNaN(probe.lunarDay));
    assert.deepEqual([probe.lunarMonth, probe.isLeapMonth], [14, true]);
});
