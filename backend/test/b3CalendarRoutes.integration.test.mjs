// Calendar V4 over HTTP: range refusal and code on every public chart entry point, the additive `calendar` block, and
// override / uncertain dates through the real routes. Expected dates come from Worker A's independent list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import { expectedOn } from './fixtures/b3Utc7References.mjs';

const EXPECTED = JSON.parse(readFileSync(new URL('../../docs/engineering/calendar/b3-calendar-v1-expected.json', import.meta.url), 'utf8'));
const RANGE_MESSAGE = 'Ngày sinh dương lịch phải từ 01/01/1960 đến 31/12/2199';

const server = await new Promise((resolve) => { const s = createApp({ publicRateLimit: { limit: 100000, windowMs: 60000 } }).listen(0, '127.0.0.1', () => resolve(s)); });
const base = `http://127.0.0.1:${server.address().port}`;
test.after(() => new Promise((resolve) => server.close(resolve)));

const post = async (route, body) => {
    const response = await fetch(base + route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: response.status, json: await response.json() };
};
const birth = (iso, extra = {}) => { const [year, month, day] = iso.split('-').map(Number); return { day, month, year, hour: 8, gender: 1, ...extra }; };
const ROUTES = ['/api/charts/generate', '/api/interpretations/analyze', '/api/interpretations/ask'];
const bodyFor = (route, iso) => (route.endsWith('/ask') ? birth(iso, { questionId: 'why_menh' }) : birth(iso));

test('every public chart entry point refuses dates outside 1960-01-01..2199-12-31 with the range code', async () => {
    for (const route of ROUTES) {
        for (const iso of ['1959-12-31', '1200-01-31', '1900-06-15', '2200-01-01', '2500-12-31']) {
            const r = await post(route, bodyFor(route, iso));
            assert.equal(r.status, 400, `${route} ${iso}`);
            assert.equal(r.json.code, 'DATE_OUT_OF_SUPPORTED_RANGE', `${route} ${iso}`);
            assert.equal('lunarInfo' in r.json, false);
            assert.equal('calendar' in r.json, false);
            if (!route.endsWith('/ask')) {
                assert.equal(r.json.error, RANGE_MESSAGE);
                assert.deepEqual(r.json.details, [RANGE_MESSAGE]);
            } else assert.deepEqual(r.json, { ok: false, error: 'analysis_failed', prose: null, code: 'DATE_OUT_OF_SUPPORTED_RANGE' });
        }
        for (const iso of ['1960-01-01', '2199-12-31']) assert.equal((await post(route, bodyFor(route, iso))).status, 200, `${route} ${iso}`);
    }
});

test('a non-existent date keeps the old error and carries no code; details stay a string array', async () => {
    for (const route of ROUTES) {
        for (const body of [{ ...birth('2000-01-01'), day: 30, month: 2 }, { ...birth('1959-01-01'), day: 31, month: 2 }, { ...birth('2000-01-01'), month: 13 }]) {
            const r = await post(route, route.endsWith('/ask') ? { ...body, questionId: 'why_menh' } : body);
            assert.equal(r.status, 400);
            assert.equal('code' in r.json, false, route);
            if (!route.endsWith('/ask')) { assert.equal(r.json.error, 'Dữ liệu lập lá số không hợp lệ'); assert.ok(r.json.details.every((d) => typeof d === 'string')); }
        }
    }
});

test('L5 rule over HTTP: the range code for any real date outside 1960..2199 (year 0, -5, 20000, 99999), plain invalid for non-safe integers', async () => {
    for (const route of ROUTES) {
        for (const year of [0, -5, 20000, 99999, '99999', '-5']) {
            const r = await post(route, route.endsWith('/ask') ? { ...birth('2000-06-15'), year, questionId: 'why_menh' } : { ...birth('2000-06-15'), year });
            assert.equal(r.status, 400, `${route} ${year}`);
            assert.equal(r.json.code, 'DATE_OUT_OF_SUPPORTED_RANGE', `${route} ${year}`);
        }
        for (const year of [1e308, -1e308, 2 ** 53, '9'.repeat(400), 1.5, 'x']) {
            const r = await post(route, route.endsWith('/ask') ? { ...birth('2000-06-15'), year, questionId: 'why_menh' } : { ...birth('2000-06-15'), year });
            assert.equal(r.status, 400, `${route} ${String(year).slice(0, 8)}`);
            assert.equal('code' in r.json, false, `${route} ${String(year).slice(0, 8)}`);
            if (!route.endsWith('/ask')) assert.ok(Array.isArray(r.json.details) && r.json.details.length >= 1);
        }
    }
    // The generate envelope always has at least one detail.
    const z = await post('/api/charts/generate', { ...birth('2000-06-15'), year: 0 });
    assert.deepEqual(z.json.details, [RANGE_MESSAGE]);
});

test('the range code does not depend on other input faults and details lists every fault', async () => {
    const r = await post('/api/charts/generate', { ...birth('1950-05-05'), hour: 24 });
    assert.equal(r.status, 400); assert.equal(r.json.code, 'DATE_OUT_OF_SUPPORTED_RANGE');
    assert.equal(r.json.details.length, 2);
});

test('chart response: additive calendar block on a plain date, an override date and an uncertain date', async () => {
    const plain = await post('/api/charts/generate', birth('1990-06-15'));
    assert.equal(plain.status, 200);
    assert.deepEqual(plain.json.calendar, { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null });
    assert.deepEqual(Object.keys(plain.json).sort(), ['calendar', 'lunarInfo', 'normalizedChart', 'tuviInfo']);

    const span = EXPECTED.differingSpans[0];
    const first = await post('/api/charts/generate', birth(span.from));
    assert.equal(first.json.calendar.certainty, 'COMPUTED');
    for (const k of ['lunarYear', 'lunarMonth', 'isLeapMonth', 'lunarDay']) assert.equal(first.json.lunarInfo[k], span.b3.first[k], k);
    assert.equal(first.json.normalizedChart.ok, true);

    const uncertain = EXPECTED.uncertainSpans[0];
    const u = await post('/api/charts/generate', birth(uncertain.from));
    assert.deepEqual(u.json.calendar, { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: uncertain.reason });
    assert.equal(u.status, 200);
});

test('chart casting follows the B3 lunar date on an override date and legacy outside it', async () => {
    const span = EXPECTED.differingSpans[0];
    const day = await post('/api/interpretations/analyze', birth(span.from));
    assert.equal(day.status, 200);
    assert.equal(day.json.calendar.certainty, 'COMPUTED');
    const chart = await post('/api/charts/generate', birth(span.from));
    // The B3 lunar day 1 of month 4 differs from the legacy day 30 of month 3: the chart's month-dependent placement uses month 4.
    assert.equal(chart.json.tuviInfo.anSaoMonth, span.b3.first.lunarMonth);
});

test('/analyze carries the three-field calendar block; /ask has none; no research locator is exposed', async () => {
    const analysis = await post('/api/interpretations/analyze', birth('1967-07-07'));
    assert.equal(analysis.status, 200);
    assert.deepEqual(analysis.json.calendar, { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' });
    const ask = await post('/api/interpretations/ask', { ...birth('1967-07-07'), questionId: 'why_menh' });
    assert.equal(ask.status, 200);
    assert.equal('calendar' in ask.json, false);
    for (const r of [analysis, await post('/api/charts/generate', birth('1967-07-07'))]) {
        const text = JSON.stringify(r.json.calendar);
        assert.doesNotMatch(text, /docs\/|backend\/|\.json|\.mjs|oracle|DE441|override|profile|legacy/i);
    }
});

test('the response is deterministic and stateless across calendar cases', async () => {
    for (const iso of ['1965-02-01', '2117-02-01']) {
        const a = await post('/api/charts/generate', birth(iso)), b = await post('/api/charts/generate', birth(iso));
        assert.deepEqual(a.json, b.json);
    }
});


const generate = '/api/charts/generate';

function assertOracleCalendar(chart, iso) {
    const { lunar, certainty } = expectedOn(iso);
    const { lunarInfo, normalizedChart, calendar } = chart;
    const expectedDate = {
        lunarYear: lunar.year, lunarMonth: lunar.month, lunarDay: lunar.day, isLeapMonth: lunar.leap
    };
    for (const [field, value] of Object.entries(expectedDate)) {
        assert.equal(lunarInfo[field], value, `${iso} response ${field}`);
        assert.equal(normalizedChart.lunar[field], value, `${iso} cast ${field}`);
    }
    assert.deepEqual(calendar, certainty === 'UNDECIDED'
        ? { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }
        : { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null }, iso);
}

function assertStarBranches(chart, expected, label) {
    for (const [starId, branch] of Object.entries(expected)) {
        const branches = chart.palaces.flatMap(palace =>
            palace.stars.filter(star => star.starId === starId).map(() => palace.branchId));
        assert.deepEqual(branches, [branch], `${label} ${starId}`);
    }
}

test('published astronomy and documented placement rules reach the public chart at civil, lunar and leap-month boundaries', async () => {
    // Lunar dates come from the DE441 oracle. Placement months and year identities below are derived
    // from ENGINE_CALENDAR_CONVENTIONS.md sections 1 and 3, not from the route or legacy converter.
    const cases = [
        { iso: '1965-01-31', hour: 23, gender: 1, placementMonth: 12, yearIdentity: ['Giáp', 'Thìn'] },
        { iso: '1965-02-01', hour: 0, gender: 1, placementMonth: 1, yearIdentity: ['Ất', 'Tị'] },
        { iso: '1985-03-06', hour: 23, gender: -1, placementMonth: 2, yearIdentity: ['Ất', 'Sửu'] },
        { iso: '1985-04-03', hour: 23, gender: -1, placementMonth: 2, yearIdentity: ['Ất', 'Sửu'] },
        { iso: '1985-04-04', hour: 0, gender: -1, placementMonth: 3, yearIdentity: ['Ất', 'Sửu'] },
        { iso: '1985-04-20', hour: 0, gender: 1, placementMonth: 3, yearIdentity: ['Ất', 'Sửu'] },
        { iso: '2000-02-29', hour: 23, gender: 1, placementMonth: 1, yearIdentity: ['Canh', 'Thìn'] },
        { iso: '2054-05-07', hour: 23, gender: 1, placementMonth: 3, yearIdentity: ['Giáp', 'Tuất'] },
        { iso: '2054-05-08', hour: 0, gender: 1, placementMonth: 4, yearIdentity: ['Giáp', 'Tuất'] }
    ];
    // CALCULATION_AUDIT.md P-1 and S-5. Tí leaves Mệnh and Thân at the branch for the placement month.
    // Tả Phù walks forward from Thìn and Hữu Bật backwards from Tuất, starting at month 1.
    const monthBranches = {
        1: { menhThan: 3, ta_phu: 5, huu_bat: 11 },
        2: { menhThan: 4, ta_phu: 6, huu_bat: 10 },
        3: { menhThan: 5, ta_phu: 7, huu_bat: 9 },
        4: { menhThan: 6, ta_phu: 8, huu_bat: 8 },
        12: { menhThan: 2, ta_phu: 4, huu_bat: 12 }
    };
    for (const { iso, hour, gender, placementMonth, yearIdentity } of cases) {
        const { status, json } = await post(generate, birth(iso, { hour, gender }));
        assert.equal(status, 200, iso);
        assertOracleCalendar(json, iso);
        assert.deepEqual([json.lunarInfo.canName, json.lunarInfo.chiName], yearIdentity, iso);
        assert.equal(json.tuviInfo.anSaoMonth, placementMonth, iso);
        const { menhThan, ...stars } = monthBranches[placementMonth];
        assert.deepEqual([json.tuviInfo.menh, json.tuviInfo.than], [menhThan, menhThan], iso);
        assertStarBranches(json.normalizedChart, stars, iso);
    }
});

test('every clock hour maps to its documented Tí-to-Hợi branch on the same leap-month civil date', async () => {
    const iso = '1985-04-04';
    // Hours in branch order. The 23:00 and 00:00 requests deliberately share the same civil date.
    const hoursByBranch = [[0, 23], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10],
        [11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22]];
    // CALCULATION_AUDIT.md S-6. In Tí, Văn Xương starts at Tuất and Văn Khúc starts at Thìn.
    const xuong = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 12];
    const khuc = [5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4];
    for (const [index, hours] of hoursByBranch.entries()) {
        const charts = [];
        for (const hour of hours) {
            const { status, json } = await post(generate, birth(iso, { hour, gender: -1 }));
            assert.equal(status, 200, `hour ${hour}`);
            assertOracleCalendar(json, iso);
            assert.equal(json.normalizedChart.input.hour, hour);
            assert.equal(json.tuviInfo.anSaoMonth, 3);
            assertStarBranches(json.normalizedChart, { van_xuong: xuong[index], van_khuc: khuc[index] }, `hour ${hour}`);
            charts.push(json.tuviInfo);
        }
        assert.deepEqual(charts[0], charts[1], `placement agrees within branch ${index + 1}`);
    }
    for (const hour of [-1, 23.5, 24]) assert.equal((await post(generate, birth(iso, { hour }))).status, 400, `hour ${hour}`);
    assert.equal((await post(generate, birth('2100-02-29'))).status, 400, '2100 is not a Gregorian leap year');
});
