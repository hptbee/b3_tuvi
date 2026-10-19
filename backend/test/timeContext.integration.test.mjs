import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';
import { timeOverlay } from '../src/time/timeEngine.js';
import { modernMajorCapability, MODERN_MAJOR_PROFILE, MODERN_MAJOR_STEM_PROFILE, MODERN_MAJOR_MUTAGEN_PROFILE } from '../src/time/modernMajor.js';
import { modernMinorCapability, MODERN_MINOR_PROFILE } from '../src/time/modernMinor.js';
import { analyzeChartRequest } from '../src/interpretation/analyze.js';
import { chartForDate, contextOptions } from './fixtures/timeContextChart.mjs';

test('all existing modern major profiles and minor delegate without changing placement outputs', () => {
    const fixtures = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/fortune/modern-decadal/fixtures.json', import.meta.url))).fixtures;
    let comparisons = 0;
    for (const fixture of fixtures) {
        const birth = fixture.input, lunarInfo = solarToLunar(birth.day, birth.month, birth.year);
        const chart = normalizeChart({ lunarInfo, input: { gender: birth.gender }, tuviInfo: calculateTuVi(lunarInfo.canIndex, lunarInfo.chiIndex,
            lunarInfo.lunarDay, lunarInfo.lunarMonth, hourBranchIndex(birth.hour), birth.gender, lunarInfo.isLeapMonth) });
        const before = JSON.stringify(chart);
        for (const profile of [MODERN_MAJOR_PROFILE, MODERN_MAJOR_STEM_PROFILE, MODERN_MAJOR_MUTAGEN_PROFILE]) {
            for (const nominalAge of [1, 2, 6, 12, 120, 125]) {
                const options = contextOptions(); options.gender = birth.gender; options.majorPeriod = { profile, nominalAge };
                options.view.year = Math.max(2024, birth.year);
                const native = modernMajorCapability(chart, { gender: birth.gender, majorPeriod: options.majorPeriod });
                const result = createFortuneTimeContext(chart, options);
                assert.equal(result.status, 'SUPPORTED');
                const actual = result.capabilities.dai_han_modern;
                assert.equal(actual.nativeStatus, native.status);
                for (const key of ['branch', 'palaceId', 'functionId', 'profile', 'nominalAge', 'sourceId', 'sourcePin']) assert.equal(actual[key], native[key]);
                assert.equal(actual.heavenlyStem, native.heavenlyStem ?? null);
                assert.deepEqual(actual.mutagens, (native.mutagens ?? []).map(({ mutagenId, sourceStarId, palaceId, functionId }) => ({ mutagenId, sourceStarId, palaceId, functionId })));
                assert.equal(actual.interpretation, null); assert.equal(actual.publicFortune, false);
                if (nominalAge <= 120) {
                    options.minorPeriod = { profile: MODERN_MINOR_PROFILE, nominalAge };
                    const minor = modernMinorCapability(chart, { gender: birth.gender, minorPeriod: options.minorPeriod });
                    const combined = createFortuneTimeContext(chart, options);
                    assert.equal(combined.capabilities.tieu_han_modern.nativeStatus, minor.status);
                    for (const key of ['branch', 'palaceId', 'functionId', 'profile', 'nominalAge', 'sourceId', 'sourcePin']) assert.equal(combined.capabilities.tieu_han_modern[key], minor[key]);
                    assert.deepEqual(combined.capabilities.dai_han_modern, actual);
                    comparisons++;
                }
                comparisons++;
            }
        }
        assert.equal(JSON.stringify(chart), before);
    }
    assert.equal(comparisons, fixtures.length * 33);
    console.log(`time context compatibility: ${fixtures.length} source-comparative natal fixtures, ${comparisons} native capability comparisons`);
});

test('age-only profiles need no calendar-derived age or viewing year; missing convention/gender stays blocked', () => {
    const chart = chartForDate(), options = contextOptions();
    options.gender = 1; options.majorPeriod = { profile: MODERN_MAJOR_PROFILE, nominalAge: 12 };
    delete options.view.year;
    let dto = createFortuneTimeContext(chart, options);
    assert.equal(dto.status, 'INSUFFICIENT_INPUT'); assert.ok(dto.reasons.includes('MISSING_VIEW_YEAR'));
    assert.equal(dto.capabilities.dai_han_modern.status, 'SUPPORTED');
    assert.equal(dto.view.nominalAge, 12); assert.equal(dto.provenance.ageOrigin, 'majorPeriod.nominalAge');
    delete options.conventions.ageConvention;
    dto = createFortuneTimeContext(chart, options);
    assert.equal(dto.capabilities.dai_han_modern.status, 'UNSUPPORTED_CONVENTION'); assert.equal(dto.capabilities.dai_han_modern.branch, null);
    options.conventions.ageConvention = 'caller_supplied_nominal_age'; delete options.gender;
    dto = createFortuneTimeContext(chart, options);
    assert.equal(dto.capabilities.dai_han_modern.status, 'INSUFFICIENT_INPUT');
    assert.equal(dto.capabilities.dai_han_modern.reason, 'MISSING_GENDER');
});

test('viewing dates affect calendar and annual branch context, never natal year or supplied-age periods', () => {
    const chart = chartForDate(), a = contextOptions(), b = contextOptions();
    a.view.date = { day: 9, month: 2, year: 2024 }; b.view.date = { day: 10, month: 2, year: 2024 };
    for (const options of [a, b]) {
        options.gender = 1; options.minorPeriod = { profile: MODERN_MINOR_PROFILE, nominalAge: 23 };
    }
    const before = createFortuneTimeContext(chart, a), after = createFortuneTimeContext(chart, b);
    assert.deepEqual(before.natal, after.natal);
    assert.deepEqual(before.capabilities.tieu_han_modern, after.capabilities.tieu_han_modern);
    assert.notEqual(before.derived.viewLunarCalendar.lunarYear, after.derived.viewLunarCalendar.lunarYear);
    assert.notEqual(before.capabilities.thien_duc.branch, after.capabilities.thien_duc.branch);
    assert.equal(before.view.nominalAge, 23); assert.equal(after.derived.age, null);
    const conflicting = contextOptions(); conflicting.view.date = b.view.date; conflicting.view.yearBranch = 'Mão';
    assert.equal(createFortuneTimeContext(chart, conflicting).status, 'INVALID_INPUT');
});

test('natal labels and all unsupported fortune calculations remain separate from approval', () => {
    const chart = chartForDate(), options = contextOptions(); options.view.yearBranch = 'Thìn';
    const before = timeOverlay(chart), dto = createFortuneTimeContext(chart, options);
    assert.equal(dto.natal.decadeLabels, 'annotation_only'); assert.equal(dto.capabilities.dai_han_label.status, 'NOT_APPLIED');
    for (const id of ['tieu_han', 'luu_nien', 'luu_tinh', 'tu_hoa_han']) assert.equal(dto.capabilities[id].status, 'BLOCKED_SOURCE');
    assert.ok(Object.values(dto.capabilities).every(c => c.interpretation === null && c.publicFortune === false));
    chart.palaces[0].daiHan = 999;
    assert.deepEqual(createFortuneTimeContext(chart, options), dto);
    chart.palaces[0].daiHan = before.natalDecadeLabels[0].daiHan;
    assert.deepEqual(timeOverlay(chart), before);
});

test('public interpretation responses and chart input/output remain unchanged', () => {
    const input = { day: 15, month: 6, year: 1990, hour: 8, gender: 1,
        majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 12 }, minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 12 } };
    const before = analyzeChartRequest(input), chart = chartForDate();
    const rawBefore = JSON.stringify(chart);
    assert.equal(before.status, 200);
    createFortuneTimeContext(chart, contextOptions());
    assert.equal(JSON.stringify(chart), rawBefore); assert.deepEqual(analyzeChartRequest(input), before);
    assert.equal(Object.hasOwn(before.body.time, 'version'), false);
    assert.equal(before.body.time.interpretation, null);
    assert.equal(analyzeChartRequest({ ...input, majorPeriod: { profile: 'unknown', nominalAge: 12 } }).status, 400);
});
