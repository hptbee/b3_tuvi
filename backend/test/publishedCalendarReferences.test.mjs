// Published calendar references vs the production converter (solarToLunar, called as a black box; lunar.js was not read).
// Offline: every expected value is a hand transcription in fixtures/publishedCalendarReferences.mjs.
// Disagreements are not hidden: the observed set must equal PINNED_DISAGREEMENTS exactly.
// Evidence and verdicts: docs/engineering/calendar/VN_HISTORICAL_CALENDAR_V3.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solarToLunar } from '../src/engine/lunar.js';
import * as R from './fixtures/publishedCalendarReferences.mjs';

const DAY = 86400000;
const parse = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso = t => new Date(t).toISOString().slice(0, 10);
const convert = isoDate => { const d = new Date(parse(isoDate)); return solarToLunar(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()); };
const sameLunar = (got, want) => got.lunarYear === want.year && got.lunarMonth === want.month && got.lunarDay === want.day
    && Boolean(got.isLeapMonth) === want.leap;
const show = l => `${l.lunarDay}/${l.lunarMonth}${l.isLeapMonth ? 'L' : ''} y${l.lunarYear}`;

const hkoRows = R.hkoMonthStartRows();
const allDated = [...hkoRows, ...R.DATE_STATEMENTS];
const pinnedIds = R.PINNED_DISAGREEMENTS.map(p => p.id).sort();
const summary = {};

test('fixture integrity: sources carry URL, access date, an allowed level; quotes stay short; no AI recall or computed values', () => {
    for (const [key, s] of Object.entries(R.SOURCES)) {
        assert.match(s.url, /^https:\/\//, key);
        assert.equal(s.accessed, R.ACCESS_DATE, key);
        assert.ok(R.LEVELS.includes(s.level), `${key} level ${s.level}`);
        assert.ok(R.CALENDARS.includes(s.calendar), key);
        assert.ok(s.quote.trim().split(/\s+/).length <= 15, `${key} quote over 15 words`);
        assert.ok(s.title && s.statement, key);
    }
    for (const r of [...allDated, ...R.RELATIVE_TET_STATEMENTS]) {
        assert.ok(R.SOURCES[r.source], r.id ?? r.lunarYear);
        assert.ok(R.LEVELS.includes(r.level));
        assert.notEqual(r.level, 'AI_RECALL');
        assert.notEqual(r.level, 'COMPUTED_ASTRONOMY');
    }
    assert.equal(new Set(allDated.map(r => r.id)).size, allDated.length, 'reference ids are unique');
    for (const p of R.PINNED_DISAGREEMENTS) {
        assert.ok(allDated.some(r => r.id === p.id), `pinned ${p.id} names a reference`);
        assert.ok(['EXPECTED_MERIDIAN_DIFFERENCE', 'UNEXPLAINED_PRE_1968'].includes(p.class), p.id);
        assert.ok(p.reason.length > 20, p.id);
    }
});

test('HKO transcription is internally consistent (guards copying errors): months last 29 or 30 days, labels advance by one or repeat once', () => {
    const years = Object.keys(R.HKO_MONTH_STARTS).map(Number);
    for (const year of years) {
        const rows = hkoRows.filter(r => r.solar.startsWith(`${year}-`));
        assert.ok(rows.length === 12 || rows.length === 13, `${year}: ${rows.length} rows`);
        for (let i = 1; i < rows.length; i++) {
            const gap = (parse(rows[i].solar) - parse(rows[i - 1].solar)) / DAY;
            assert.ok(gap === 29 || gap === 30, `${rows[i].id}: gap ${gap}`);
            const a = rows[i - 1].lunar, b = rows[i].lunar;
            if (b.leap) assert.equal(b.month, a.month, `${rows[i].id}: repeated label`);
            else assert.equal(b.month, (a.month % 12) + 1, `${rows[i].id}: label advances`);
        }
        assert.ok(rows.filter(r => r.lunar.leap).length <= 1, `${year}: at most one leap month`);
    }
    // Contiguous years: the first row of 1925 is 29 days after the last row of 1924 (Giáp Tý month 12 has 29 days).
    assert.equal((parse('1925-01-24') - parse('1924-12-26')) / DAY, 29);
    summary.hkoYears = years.length;
    summary.hkoRows = hkoRows.length;
});

test('published dated references: every disagreement with solarToLunar is pinned with a reason, and every pin is observed', () => {
    const observed = [];
    let agree = 0;
    for (const r of allDated) {
        const got = convert(r.solar);
        if (sameLunar(got, r.lunar)) agree++;
        else observed.push({ id: r.id, got: show(got) });
    }
    assert.deepEqual(observed.map(o => o.id).sort(), pinnedIds,
        `unpinned or stale disagreements:\n${observed.map(o => `${o.id} converter ${o.got}`).join('\n')}`);
    // Vietnamese-calendar statements (independent and same-lineage) all agree; only Chinese-calendar rows are pinned.
    for (const p of R.PINNED_DISAGREEMENTS) assert.equal(allDated.find(r => r.id === p.id).calendar, 'CHINESE', p.id);
    summary.datedReferences = allDated.length;
    summary.agreements = agree;
    summary.pinned = observed.length;
});

test('pinned disagreements: the two pre-1968 ones are the only unexplained rows; Chinese rows 1914-1967 otherwise agree (H-MER)', () => {
    const unexplained = R.PINNED_DISAGREEMENTS.filter(p => p.class === 'UNEXPLAINED_PRE_1968').map(p => p.id);
    assert.deepEqual(unexplained, ['HKO:1906-04-24', 'HKO:1925-01-24']);
    const pre1968 = hkoRows.filter(r => r.solar < '1968-01-01');
    const window1914 = pre1968.filter(r => r.solar >= '1914-01-01');
    const failing = window1914.filter(r => !sameLunar(convert(r.solar), r.lunar)).map(r => r.id);
    assert.deepEqual(failing, ['HKO:1925-01-24']);
    // The 1914-1928 Beijing-mean-time cases named by ytliu0 and the near-boundary leap years agree with the published table.
    for (const id of ['HKO:1914-11-17', 'HKO:1916-02-03', 'HKO:1920-11-10', 'HKO:1917-03-23', 'HKO:1922-06-25', 'HKO:1954-02-03']) {
        const r = hkoRows.find(x => x.id === id);
        assert.ok(r && sameLunar(convert(r.solar), r.lunar), id);
    }
    // 1925: the converter keeps 1925-01-24 in Giáp Tý; the Chinese table starts Ất Sửu that day.
    const l = convert('1925-01-24');
    assert.deepEqual([l.lunarYear, l.lunarMonth, l.lunarDay], [1924, 12, 30]);
    summary.hkoPre1968 = pre1968.length;
    summary.hko1914to1967Agreeing = window1914.length - failing.length;
});

test('Nhân Dân 2006 relative Tết statements hold against the converter, with Chinese Tết taken from the transcribed HKO rows', () => {
    const hkoTet = year => hkoRows.find(r => r.lunar.year === year && r.lunar.month === 1 && !r.lunar.leap && r.solar.startsWith(`${year}-`));
    const priorMonthStart = row => {
        const i = hkoRows.indexOf(row);
        assert.ok(i > 0 && hkoRows[i - 1].solar.slice(0, 4) === row.solar.slice(0, 4), `previous month of ${row.id} transcribed`);
        return hkoRows[i - 1].solar;
    };
    for (const s of R.RELATIVE_TET_STATEMENTS) {
        const cn = hkoTet(s.lunarYear);
        assert.ok(cn, `HKO Tết ${s.lunarYear} transcribed`);
        const vn = s.relation === 'ONE_DAY_BEFORE_CHINESE' ? iso(parse(cn.solar) - DAY) : priorMonthStart(cn);
        const l = convert(vn);
        assert.deepEqual([l.lunarYear, l.lunarMonth, l.lunarDay, Boolean(l.isLeapMonth)], [s.lunarYear, 1, 1, false], `${s.lunarYear} Tết ${vn}`);
        const before = convert(iso(parse(vn) - DAY));
        assert.equal(before.lunarYear, s.lunarYear - 1, `${s.lunarYear}: day before Tết is in the old year`);
    }
    summary.relativeStatements = R.RELATIVE_TET_STATEMENTS.length;
});

test('counts by independence level (same-lineage rows are reported, never counted as independent support)', () => {
    const byLevel = {};
    for (const r of [...allDated, ...R.RELATIVE_TET_STATEMENTS]) byLevel[r.level] = (byLevel[r.level] ?? 0) + 1;
    assert.deepEqual(byLevel, { PUBLISHED_REFERENCE: 271, PUBLISHED_SECONDARY: 17, SAME_LINEAGE_AS_CONVERTER: 5 });
    summary.byLevel = byLevel;
    console.log('published calendar references', JSON.stringify(summary));
});
