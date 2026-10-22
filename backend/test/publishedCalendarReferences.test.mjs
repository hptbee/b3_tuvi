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
const ytliuRows = R.ytliuMonthStartRows();
const allDated = [...hkoRows, ...ytliuRows, ...R.DATE_STATEMENTS, ...R.REGIONAL_DATE_STATEMENTS];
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
        assert.ok(['EXPECTED_MERIDIAN_DIFFERENCE', 'UNEXPLAINED_PRE_1968', 'VAN_TOAN_PERIOD', 'PERPETUAL_CALENDAR_VALUE',
            'SOUTH_REGIONAL_CALENDAR'].includes(p.class), p.id);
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

test('ytliu0 transcription is internally consistent and matches every overlapping HKO row (two independent publications)', () => {
    const skipped = new Set(R.YTLIU_UNSTABLE_READS.filter(u => u.kept === null).map(u => u.year));
    assert.deepEqual([...skipped], [1837]);
    const isLeapYear = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    for (let i = 1; i < ytliuRows.length; i++) {
        const gap = (parse(ytliuRows[i].solar) - parse(ytliuRows[i - 1].solar)) / DAY;
        const acrossSkip = skipped.has(ytliuRows[i].lunar.year) && gap === 59;
        assert.ok(gap === 29 || gap === 30 || acrossSkip, `${ytliuRows[i].id}: gap ${gap}`);
    }
    // Year length (last element) chains each month 1 to the next year's month 1.
    const rows = R.YTLIU_ROWS.map(l => l.split(','));
    for (let i = 0; i + 1 < rows.length; i++) {
        const [y, m1] = [Number(rows[i][0]), Number(rows[i][1])];
        assert.equal(Number(rows[i + 1][1]) + (isLeapYear(y) ? 366 : 365) - m1, Number(rows[i][15]), `year length ${y}`);
    }
    assert.deepEqual([rows[0][0], rows.at(-1)[0], rows.length], ['1800', '1967', 168]);
    // Every HKO row of lunar years up to 1967 appears, identical, in the ytliu0 data.
    const byDate = new Map(ytliuRows.map(r => [r.solar, r]));
    const overlap = hkoRows.filter(r => r.lunar.year <= 1967);
    for (const h of overlap) assert.deepEqual(byDate.get(h.solar)?.lunar, h.lunar, h.id);
    summary.ytliuRows = ytliuRows.length;
    summary.ytliuHkoOverlap = overlap.length;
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
    // Vietnamese (North / unified) statements, independent and same-lineage, all agree; only Chinese-calendar rows and the
    // South's 1968 Tết are pinned.
    for (const p of R.PINNED_DISAGREEMENTS) {
        const cal = allDated.find(r => r.id === p.id).calendar;
        assert.equal(cal, p.class === 'SOUTH_REGIONAL_CALENDAR' ? 'VIETNAMESE_SOUTH' : 'CHINESE', p.id);
    }
    summary.datedReferences = allDated.length;
    summary.agreements = agree;
    summary.pinned = observed.length;
});

test('Qing/Republic reconstruction: 1813-1967 agrees except 1890 (Perpetual Calendar value), 1906 and 1925; 1800-1812 differs only as pinned', () => {
    const range = (a, b) => ytliuRows.filter(r => r.lunar.year >= a && r.lunar.year <= b);
    const failing = rows => rows.filter(r => !sameLunar(convert(r.solar), r.lunar)).map(r => r.id);
    const [vanToan, qing, modern] = [range(1800, 1812), range(1813, 1912), range(1913, 1967)];
    assert.deepEqual(failing(qing), ['YTLIU-DATA:1890-08-16', 'YTLIU-DATA:1906-04-24']);
    assert.deepEqual(failing(modern), ['YTLIU-DATA:1925-01-24']);
    assert.deepEqual(failing(vanToan), R.PINNED_DISAGREEMENTS.filter(p => p.class === 'VAN_TOAN_PERIOD').map(p => p.id));
    // The five "later-day" converter rows of V2 (converter one day after astronomy) are the Qing calendar's own dates.
    for (const d of ['1817-10-11', '1820-12-06', '1849-09-17', '1856-11-28', '1880-11-03']) {
        const r = ytliuRows.find(x => x.solar === d);
        assert.ok(r && sameLunar(convert(d), r.lunar), d);
    }
    summary.ytliu = { '1800-1812': [vanToan.length - failing(vanToan).length, vanToan.length],
        '1813-1912': [qing.length - 2, qing.length], '1913-1967': [modern.length - 1, modern.length] };
});

test('pinned disagreements: 1906 and 1925 are the only unexplained rows; Chinese rows 1914-1967 otherwise agree (H-MER)', () => {
    const unexplained = R.PINNED_DISAGREEMENTS.filter(p => p.class === 'UNEXPLAINED_PRE_1968').map(p => p.id);
    assert.deepEqual(unexplained, ['HKO:1906-04-24', 'HKO:1925-01-24', 'YTLIU-DATA:1906-04-24', 'YTLIU-DATA:1925-01-24']);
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
    assert.deepEqual(byLevel, { PUBLISHED_REFERENCE: 271, PUBLISHED_SECONDARY: 19 + ytliuRows.length, SAME_LINEAGE_AS_CONVERTER: 5 });
    assert.equal(ytliuRows.length, 2077);
    summary.byLevel = byLevel;
    console.log('published calendar references', JSON.stringify(summary));
});
