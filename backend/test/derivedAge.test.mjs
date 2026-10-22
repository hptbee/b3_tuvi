// Opt-in derived tuoi mu (A9-06 / E-A9-04). Expected ages are hand-derived from the published Tet table in
// placementReference.json `tetDates` (2000-02-05, 2020-01-25, 2023-01-22, 2024-02-10, 1985-01-21) and the fact
// that Tet always falls 21 Jan - 20 Feb; never from solarToLunar or the helper itself.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { deriveNominalAge, DERIVED_AGE_CONVENTION } from '../src/time/derivedAge.js';
import { createFortuneTimeContext, timeContextDiagnostics } from '../src/time/timeContext.js';
import { MODERN_MAJOR_PROFILE } from '../src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE } from '../src/time/modernMinor.js';
import { chartForDate, contextOptions } from './fixtures/timeContextChart.mjs';

const TZ = 'Asia/Ho_Chi_Minh';
const tet = JSON.parse(readFileSync(new URL('../src/data/placementReference.json', import.meta.url), 'utf8')).tetDates.cases;
test('independent Tet table contains the dates the expectations rely on', () => {
    for (const [y, m, d] of [[1985, 1, 21], [2000, 2, 5], [2020, 1, 25], [2023, 1, 22], [2024, 2, 10]])
        assert.ok(tet.some(c => c.year === y && c.month === m && c.day === d && c.lunarDay === 1 && c.lunarMonth === 1), `${y}`);
});

test('deriveNominalAge: pure lunar-year arithmetic, range 1..125, null with reason otherwise', () => {
    assert.deepEqual(deriveNominalAge({ natalLunarYear: 2000, viewLunarYear: 2000 }), { age: 1, reason: null });
    assert.deepEqual(deriveNominalAge({ natalLunarYear: 1900, viewLunarYear: 2024 }), { age: 125, reason: null });
    assert.deepEqual(deriveNominalAge({ natalLunarYear: 1899, viewLunarYear: 2024 }), { age: null, reason: 'DERIVED_AGE_OUT_OF_RANGE' });
    assert.deepEqual(deriveNominalAge({ natalLunarYear: 2001, viewLunarYear: 2000 }), { age: null, reason: 'VIEW_YEAR_BEFORE_NATAL_YEAR' });
    for (const bad of [{}, { natalLunarYear: 2000 }, { natalLunarYear: 2000.5, viewLunarYear: 2001 }, { natalLunarYear: 1199, viewLunarYear: 1200 },
        { natalLunarYear: 2000, viewLunarYear: 2200 }, { natalLunarYear: '2000', viewLunarYear: 2001 }])
        assert.deepEqual(deriveNominalAge(bad), { age: null, reason: 'INVALID_LUNAR_YEAR' });
    assert.deepEqual(deriveNominalAge(), { age: null, reason: 'INVALID_LUNAR_YEAR' });
});

const derivedOptions = (day, month, year, extra = {}) => ({ view: { date: { day, month, year }, timezone: TZ },
    conventions: { ageConvention: DERIVED_AGE_CONVENTION, yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' }, ...extra });
const charts = new Map();
const natal = (d, m, y) => { const k = `${y}-${m}-${d}`; if (!charts.has(k)) charts.set(k, chartForDate(d, m, y)); return charts.get(k); };

// [natal (d,m,y), view (d,m,y), expected age, why]
const cases = [
    [[5, 2, 2000], [10, 2, 2024], 25, 'natal on Tet 2000 (lunar 2000), view on Tet 2024'],
    [[5, 2, 2000], [9, 2, 2024], 24, 'view day before Tet 2024 is lunar 2023'],
    [[4, 2, 2000], [10, 2, 2024], 26, 'natal day before Tet 2000 is lunar 1999'],
    [[4, 2, 2000], [9, 2, 2024], 25, 'both before Tet'],
    [[5, 2, 2000], [31, 12, 2000], 1, 'same lunar year (Tet 2001 is after 21 Jan)'],
    [[5, 2, 2000], [5, 2, 2000], 1, 'view on birth day'],
    [[5, 2, 2000], [15, 1, 2024], 24, 'early January view is previous lunar year'],
    [[15, 6, 2020], [21, 1, 2023], 3, 'leap-month-4 2020 birth; view day before Tet 2023'],
    [[15, 6, 2020], [22, 1, 2023], 4, 'leap-month birth; view on Tet 2023'],
    [[15, 6, 2020], [4, 4, 2023], 4, 'view inside leap month 2 of 2023: leap does not change the count'],
    [[21, 1, 1985], [15, 6, 2109], 125, 'upper edge'],
    [[20, 1, 1985], [15, 6, 2108], 125, 'natal day before Tet 1985 is lunar 1984; upper edge']
];
test('context derives tuoi mu from the dated view across Tet boundaries', () => {
    for (const [n, v, age, why] of cases) {
        const ctx = createFortuneTimeContext(natal(...n), derivedOptions(...v));
        assert.equal(ctx.derived.age, age, why);
        assert.equal(ctx.provenance.ageDerivation, DERIVED_AGE_CONVENTION, why);
        assert.ok(ctx.provenance.derivedFields.includes('derived.age'), why);
        assert.equal(ctx.view.nominalAge, null, why);
        assert.equal(ctx.status, 'SUPPORTED', why);
        assert.equal(ctx.publicFortune, false); assert.equal(ctx.interpretation, null);
        const diag = timeContextDiagnostics(ctx);
        assert.equal(diag.ageDerivation, DERIVED_AGE_CONVENTION);
        assert.ok(!JSON.stringify(diag).includes(String(age)) || age < 10, 'diagnostics never carry the age');
        assert.ok(!JSON.stringify(diag).includes(String(v[2])), 'diagnostics never carry years');
    }
});

test('out of range and bare civil view year: no age, explicit reason', () => {
    const out = createFortuneTimeContext(natal(21, 1, 1985), derivedOptions(15, 6, 2110));
    assert.equal(out.derived.age, null); assert.ok(out.reasons.includes('DERIVED_AGE_OUT_OF_RANGE'));
    assert.equal(out.provenance.ageDerivation, 'not_applied');
    const bare = createFortuneTimeContext(natal(5, 2, 2000), { view: { year: 2024, timezone: TZ },
        conventions: { ageConvention: DERIVED_AGE_CONVENTION, yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' } });
    assert.equal(bare.status, 'INVALID_INPUT'); assert.deepEqual(bare.reasons, ['DERIVED_AGE_REQUIRES_VIEW_DATE']);
    assert.equal(bare.derived.age, null);
    const before = createFortuneTimeContext(natal(15, 6, 2020), derivedOptions(15, 6, 2019));
    assert.equal(before.status, 'INVALID_INPUT'); assert.equal(before.derived.age, null);
    const noBoundary = derivedOptions(10, 2, 2024); delete noBoundary.conventions.yearBoundary;
    const nb = createFortuneTimeContext(natal(5, 2, 2000), noBoundary);
    assert.equal(nb.derived.age, null); assert.ok(nb.reasons.includes('DERIVED_AGE_REQUIRES_LUNAR_VIEW_YEAR'));
});

test('explicit ages: equal accepted, conflicting rejected', () => {
    const c = natal(5, 2, 2000);
    const same = derivedOptions(10, 2, 2024); same.view.nominalAge = 25;
    assert.equal(createFortuneTimeContext(c, same).derived.age, 25);
    const diff = derivedOptions(10, 2, 2024); diff.view.nominalAge = 26;
    assert.deepEqual(createFortuneTimeContext(c, diff).reasons, ['CONFLICTING_EXPLICIT_AGES']);
    const diffMajor = derivedOptions(10, 2, 2024, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 24 } });
    assert.deepEqual(createFortuneTimeContext(c, diffMajor).reasons, ['CONFLICTING_EXPLICIT_AGES']);
});

test('derived age feeds periods exactly like the explicit-age path; validators stay strict', () => {
    const c = natal(5, 2, 2000);
    const derived = createFortuneTimeContext(c, derivedOptions(10, 2, 2024, { gender: 1,
        majorPeriod: { profile: MODERN_MAJOR_PROFILE }, minorPeriod: { profile: MODERN_MINOR_PROFILE } }));
    const explicit = createFortuneTimeContext(c, { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ },
        conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' }, gender: 1,
        majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 25 }, minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 25 } });
    assert.equal(derived.derived.age, 25);
    assert.deepEqual(derived.capabilities.dai_han_modern, explicit.capabilities.dai_han_modern);
    assert.deepEqual(derived.capabilities.tieu_han_modern, explicit.capabilities.tieu_han_modern);
    assert.equal(derived.capabilities.dai_han_modern.nominalAge, 25);
    // Profile without age is accepted only under the derived convention.
    const strict = createFortuneTimeContext(c, { ...derivedOptions(10, 2, 2024), conventions: { ageConvention: 'caller_supplied_nominal_age',
        yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' }, gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE } });
    assert.deepEqual(strict.reasons, ['INVALID_MAJOR_PERIOD']);
    const extra = createFortuneTimeContext(c, derivedOptions(10, 2, 2024, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, extra: 1 } }));
    assert.deepEqual(extra.reasons, ['INVALID_MAJOR_PERIOD']);
    const outOfRange = createFortuneTimeContext(natal(21, 1, 1985), derivedOptions(15, 6, 2110, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE } }));
    assert.equal(outOfRange.capabilities.dai_han_modern.status, 'UNSUPPORTED_CONVENTION');
    assert.equal(outOfRange.capabilities.dai_han_modern.reason, 'DERIVED_AGE_OUT_OF_RANGE');
});

// SHA-256 of JSON [dto, diagnostics] captured from the unchanged pre-change timeContext.js (main 785fe34).
test('default convention output is byte-identical to before the opt-in convention', () => {
    const chart = chartForDate();
    const conv = { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
    const samples = [
        ['empty', {}, '332206ea6ada257819eac09da9a01fe7f68cb10ba0834e826418c7ba2775918f'],
        ['yearOnly', contextOptions(), 'a173c4a3d5969a11a9fe75109aa64d450d6acc0086e62e39e648268dce6b977b'],
        ['explicitAge', { ...contextOptions(), view: { year: 2024, nominalAge: 35, timezone: TZ } }, 'c8a6083482ca31c44eb7422c4fe09f6b9cf92cde38c67bcfa3e0e43798589c11'],
        ['datedMajor', { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ }, conventions: conv, gender: 1,
            majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 35 } }, '0767c40c52ef6453d3d186ff5b95ec3d6f209e7163500e43a2c6e65e4d41591a'],
        ['datedBeforeTet', { view: { date: { day: 9, month: 2, year: 2024 }, timezone: TZ }, conventions: conv }, '2fba216b8dff41ed36226851fec5fb2e57fffd91f30332eb6b2a81bcf07c3a2f'],
        ['noConvention', { view: { date: { day: 4, month: 4, year: 2023 }, nominalAge: 34, timezone: TZ } }, 'fe6fa4a1181e8db334d24c103c43c60ccb917e178758f6f7c0c499071ed5d08f'],
        ['majorMissingAge', { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ }, conventions: conv, gender: 1,
            majorPeriod: { profile: MODERN_MAJOR_PROFILE } }, '0044910a39fb1139fab1bbb5fcf04023f3f885993a7f33bbd39d79289ef79592']
    ];
    // Time Context V2 is additive: project the DTO back to its V1 shape (drop the V2 sections, fields and the
    // luu_thai_tue capability) so these V1 hashes still prove that no V1 field changed.
    // Calendar V4 adds the opt-in dai_han_classical capability and renames the derivation label 'solarToLunar' to
    // 'b3_convention' (view dates now go through convertB3); both are mapped back so the V1 hashes stay meaningful.
    const relabel = v => JSON.parse(JSON.stringify(v).replaceAll('"b3_convention"', '"solarToLunar"'));
    const v1 = d => {
        const { revision, age, profiles, structure, summary, ...rest } = d;
        const { capabilitySources, ...provenance } = rest.provenance;
        const { date, lunarYear, origin, ...view } = rest.view;
        const { luu_thai_tue, dai_han_classical, ...capabilities } = rest.capabilities;
        return relabel({ ...rest, provenance, view, capabilities });
    };
    const v1Diagnostics = g => { const { luu_thai_tue, dai_han_classical, ...capabilities } = g.capabilities; return relabel({ ...g, capabilities }); };
    for (const [name, opts, hash] of samples) {
        const d = createFortuneTimeContext(chart, opts);
        assert.equal(createHash('sha256').update(JSON.stringify([v1(d), v1Diagnostics(timeContextDiagnostics(d))])).digest('hex'), hash, name);
        assert.equal(d.derived.age, null, name);
    }
});
