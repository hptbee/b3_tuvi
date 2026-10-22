import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFortuneTimeContext, timeContextDiagnostics, TIME_CONTEXT_VERSION } from '../src/time/timeContext.js';
import { MODERN_MAJOR_PROFILE } from '../src/time/modernMajor.js';
import { chartForDate, contextOptions } from './fixtures/timeContextChart.mjs';

const chart = chartForDate();
test('deterministic DTO preserves explicit age and never derives age from year', () => {
    const options = contextOptions(); options.view.nominalAge = 70;
    const before = JSON.stringify({ chart, options });
    const a = createFortuneTimeContext(chart, options), b = createFortuneTimeContext(chart, options);
    assert.equal(a.version, TIME_CONTEXT_VERSION); assert.equal(a.status, 'SUPPORTED');
    assert.equal(JSON.stringify(a), JSON.stringify(b)); assert.deepEqual(a, JSON.parse(JSON.stringify(a)));
    assert.equal(a.view.nominalAge, 70); assert.equal(a.derived.age, null);
    assert.equal(a.provenance.ageOrigin, 'view.nominalAge'); assert.equal(a.provenance.ageDerivation, 'not_applied');
    assert.equal(a.natal.lunarYear, 1990); assert.equal(a.view.year, 2024);
    assert.equal(a.view.yearBranch, null); assert.equal(a.derived.viewLunarCalendar, null);
    assert.equal(a.capabilities.dai_han_modern.status, 'NOT_APPLIED'); assert.equal(a.conventions.profiles.major, null);
    assert.equal(JSON.stringify({ chart, options }), before); assert.throws(() => { a.view.nominalAge = 1; });
});

test('absence and unsupported conventions never become a default', () => {
    const empty = createFortuneTimeContext(chart);
    assert.equal(empty.view.year, null); assert.equal(empty.view.timezone, null);
    assert.ok(empty.reasons.includes('MISSING_VIEW_YEAR')); assert.equal(empty.conventions.ageConvention, null);
    for (const field of ['ageConvention', 'yearBoundary', 'leapMonth']) {
        const options = contextOptions(); options.conventions[field] = 'unknown';
        assert.equal(createFortuneTimeContext(chart, options).status, 'UNSUPPORTED_CONVENTION');
    }
    const options = contextOptions(); options.view.timezone = 'UTC';
    assert.equal(createFortuneTimeContext(chart, options).status, 'UNSUPPORTED_CONVENTION');
    options.view.timezone = 'Asia/Saigon';
    assert.equal(createFortuneTimeContext(chart, options).derived.viewLunarCalendar, null);
    const bare = createFortuneTimeContext(chart, { view: { year: 2024, nominalAge: 12, timezone: 'Asia/Ho_Chi_Minh' } });
    assert.ok(bare.reasons.includes('AGE_CONVENTION_UNSPECIFIED'));
    assert.ok(bare.reasons.includes('YEAR_BOUNDARY_UNSPECIFIED'));
});

const calendarCases = [
    [9, 2, 2024, 2023, 'Quý', 'Mão', false], [10, 2, 2024, 2024, 'Giáp', 'Thìn', false],
    [1, 1, 2024, 2023, 'Quý', 'Mão', false], [31, 12, 2024, 2024, 'Giáp', 'Thìn', false],
    [21, 3, 2023, 2023, 'Quý', 'Mão', false], [22, 3, 2023, 2023, 'Quý', 'Mão', true],
    [20, 4, 2023, 2023, 'Quý', 'Mão', false], [29, 2, 2024, 2024, 'Giáp', 'Thìn', false]
];
for (const [day, month, year, lunarYear, yearStem, yearBranch, isLeapMonth] of calendarCases) test(`calendar observation ${year}-${month}-${day}`, () => {
    const options = contextOptions(); options.view = { date: { day, month, year }, timezone: 'Asia/Ho_Chi_Minh' };
    const dto = createFortuneTimeContext(chart, options);
    assert.equal(dto.status, 'SUPPORTED'); assert.equal(dto.view.year, year);
    assert.deepEqual(dto.derived.viewLunarCalendar, { lunarYear, yearStem, yearBranch, isLeapMonth, origin: 'b3_convention' });
    assert.equal(dto.view.nominalAge, null); assert.equal(dto.derived.age, null);
    assert.equal(timeContextDiagnostics(dto).calendarDerivation, 'b3_convention');
    assert.ok(dto.provenance.derivedFields.includes('view.yearBranch'));
    assert.equal(dto.capabilities.leap_month_fortune.status, isLeapMonth ? 'UNSUPPORTED_CONVENTION' : 'NOT_APPLIED');
    assert.equal(dto.capabilities.leap_month_fortune.interpretation, null);
});

test('supported minimum/maximum dates and natal lunar-year rollover', () => {
    // Calendar V4 (OD-CAL-01): the supported view range is 1960-01-01..2199-12-31 (was 1200-01-31..2199-12-31).
    for (const [day, month, year] of [[1, 1, 1960], [31, 12, 2199]]) {
        const options = contextOptions(); options.view = { date: { day, month, year }, timezone: 'Asia/Ho_Chi_Minh' };
        assert.equal(createFortuneTimeContext(chartForDate(31, 1, 1200), options).status, 'SUPPORTED');
    }
    const birth = chartForDate(9, 2, 2024), options = contextOptions();
    options.view.date = { day: 10, month: 2, year: 2024 };
    const result = createFortuneTimeContext(birth, options);
    assert.equal(result.natal.lunarYear, 2023); assert.equal(result.derived.viewLunarCalendar.lunarYear, 2024);
    assert.equal(result.provenance.exactBirthTime, 'not_inspected');
});

const badOptions = [
    null, [], { view: null }, { conventions: null }, { view: { year: '2024' } }, { view: { year: 1199 } }, { view: { year: 2200 } },
    { view: { year: NaN } }, { view: { nominalAge: true } }, { view: { nominalAge: 0 } }, { view: { nominalAge: 126 } },
    { view: { nominalAge: 1.5 } }, { view: { yearBranch: 'Tý' } }, { view: { yearStem: 'unknown' } },
    { view: { yearStem: 'Giáp', yearBranch: 'Sửu' } }, { view: { timezone: 7 } }, { conventions: { ageConvention: true } },
    { view: { date: '2024-02-10T00:00:00Z' } }, { view: { date: { day: 29, month: 2, year: 2023 } } },
    { view: { date: { day: 30, month: 1, year: 1200 } } }, { view: { date: { day: 1, month: 1, year: 2200 } } },
    { view: { date: { day: 31, month: 1, year: 1200 } } }, { view: { date: { day: 31, month: 12, year: 1959 } } }, { view: { year: 1959 } }, { view: { year: 1200 } },
    { view: { year: 2024, date: { day: 1, month: 1, year: 2023 } } }, { gender: '1' },
    { majorPeriod: { profile: 'unknown', nominalAge: 12 } }, { minorPeriod: { profile: 'unknown', nominalAge: 12 } },
    { view: { nominalAge: 10 }, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 11 } },
    { majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 12, approved: true } },
    { view: { year: 1980 } }, { approved: true }, { view: { date: { day: 1, month: 1, year: 2024, hour: 23 } } }
];
badOptions.forEach((options, i) => test(`strict invalid input ${i + 1}`, () => {
    const dto = createFortuneTimeContext(chart, options);
    assert.equal(dto.status, 'INVALID_INPUT'); assert.equal(dto.interpretation, null);
    assert.ok(Object.values(dto.capabilities).every(c => c.status === 'INVALID_INPUT' && c.branch === null));
}));

test('safe diagnostics omit values, personal fields, paths and forged context fields', () => {
    const c = structuredClone(chart); c.input.name = 'PRIVATE-NAME'; c.input.day = 15; c.input.hour = 23;
    const options = contextOptions(); options.view.nominalAge = 77;
    const context = createFortuneTimeContext(c, options), diagnostic = timeContextDiagnostics(context);
    const text = JSON.stringify(diagnostic);
    for (const secret of ['PRIVATE-NAME', '1990', '2024', '77', 'docs/', 'hour', 'name']) assert.ok(!text.includes(secret));
    assert.equal(context.provenance.exactBirthTime, 'not_inspected');
    assert.ok(diagnostic.suppliedFields.includes('view.nominalAge'));
    assert.equal(diagnostic.calendarDerivation, 'not_applied');
    assert.equal(diagnostic.capabilities.luu_nien.required, 'source_scoped_formula_evidence');
    assert.deepEqual(timeContextDiagnostics({ ...context, reasons: ['PRIVATE-NAME'] }).reasons, ['UNTRUSTED_CONTEXT']);
    assert.ok(JSON.stringify(context).length < 15000);
    assert.equal(text, JSON.stringify(timeContextDiagnostics(context)));
});

test('unsafe properties cannot execute or grant approval', () => {
    let invoked = false;
    const raw = { get view() { invoked = true; return {}; } };
    assert.equal(createFortuneTimeContext(chart, raw).status, 'INVALID_INPUT'); assert.equal(invoked, false);
    for (const unsafe of [Object.assign(Object.create({ approved: true }), contextOptions()), JSON.parse('{"__proto__":{"approved":true}}'), { view: new Date() }]) {
        assert.equal(createFortuneTimeContext(chart, unsafe).status, 'INVALID_INPUT');
    }
    const cyclic = {}; cyclic.view = cyclic;
    assert.equal(createFortuneTimeContext(chart, cyclic).status, 'INVALID_INPUT');
});

test('missing and contradictory natal identity/layout never becomes a placement', () => {
    for (const mutation of [
        c => { c.lunar.canName = 'wrong'; }, c => { c.lunar.chiName = 'wrong'; }, c => { c.lunar.lunarYear++; },
        c => { c.palaces[0].branchId = 13; }, c => { c.palaces[1].functionId = c.palaces[0].functionId; },
        c => { c.menhPalaceId = '99'; }, c => { c.input.gender = -1; }, c => { c.cuc.number = 7; }
    ]) {
        const c = structuredClone(chart); mutation(c);
        const options = contextOptions(); options.gender = 1; options.majorPeriod = { profile: MODERN_MAJOR_PROFILE, nominalAge: 12 };
        const result = createFortuneTimeContext(c, options);
        assert.equal(result.status, 'INVALID_INPUT'); assert.ok(Object.values(result.capabilities).every(cap => cap.branch === null));
    }
    const c = structuredClone(chart); delete c.lunar.lunarYear;
    assert.equal(createFortuneTimeContext(c, contextOptions()).status, 'INSUFFICIENT_INPUT');
    assert.equal(createFortuneTimeContext({}, contextOptions()).status, 'INSUFFICIENT_INPUT');
});


test('hostile thrown values cannot leak into diagnostics or escape the error boundary', () => {
    for (const thrown of [new Error('INVALID_PRIVATE-NAME-1990-06-15'), null, 'PRIVATE-NAME',
        new Proxy({}, { get() { throw null; } })]) {
        const options = new Proxy({}, { getPrototypeOf() { throw thrown; } });
        const dto = createFortuneTimeContext(chart, options);
        assert.equal(dto.status, 'INVALID_INPUT');
        assert.deepEqual(dto.reasons, ['INVALID_TEMPORAL_OPTIONS']);
        assert.ok(!JSON.stringify(timeContextDiagnostics(dto)).includes('PRIVATE-NAME'));
    }
});

test('civil year validates possible explicit Can Chi without choosing a lunar year', () => {
    for (const [yearStem, yearBranch] of [['Quý', 'Mão'], ['Giáp', 'Thìn']]) {
        const options = contextOptions(); Object.assign(options.view, { yearStem, yearBranch });
        const dto = createFortuneTimeContext(chart, options);
        assert.equal(dto.status, 'SUPPORTED'); assert.equal(dto.derived.viewLunarCalendar, null);
        assert.deepEqual(dto.provenance.derivedFields, []);
        assert.equal(dto.view.yearBranch, yearBranch);
    }
    for (const identity of [{ yearBranch: 'Tí' }, { yearStem: 'Canh' }, { yearStem: 'Giáp', yearBranch: 'Mão' }]) {
        const options = contextOptions(); Object.assign(options.view, identity);
        const dto = createFortuneTimeContext(chart, options);
        assert.equal(dto.status, 'INVALID_INPUT'); assert.deepEqual(dto.reasons, ['CONFLICTING_VIEW_CAN_CHI']);
        assert.ok(Object.values(dto.capabilities).every(c => c.branch === null));
    }
});
