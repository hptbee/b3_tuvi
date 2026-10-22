// dai_han_classical wiring in the internal time context. Opt-in only; profile isolation from the modern profile.
// Expected palaces are derived here from the metamorphic relation classical(k) == modern(k+1) and from the
// natal chart's own Mệnh box, not from the classical engine's output.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFortuneTimeContext, timeContextDiagnostics } from '../src/time/timeContext.js';
import { MODERN_MAJOR_PROFILE } from '../src/time/modernMajor.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';

const TZ = 'Asia/Ho_Chi_Minh', CLASSICAL = 'quanshu-classical-major-v1';
const conv = { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
const opts = (majorPeriod, extra = {}) => ({ view: { year: 2024, timezone: TZ }, conventions: { ...conv }, gender: 1, majorPeriod, ...extra });
const natal = chartForDate(); // 15 Jun 1990, male
const cuc = natal.cuc.number;

test('not applied unless the classical profile is explicitly selected', () => {
    for (const o of [{ view: { year: 2024, timezone: TZ }, conventions: { ...conv } }, opts({ profile: MODERN_MAJOR_PROFILE, nominalAge: 35 }), undefined]) {
        const dto = createFortuneTimeContext(natal, o);
        const c = dto.capabilities.dai_han_classical;
        assert.deepEqual([c.status, c.reason, c.profile, c.branch, c.palaceId], ['NOT_APPLIED', 'NO_EXPLICIT_CLASSICAL_PROFILE', null, null, null]);
        assert.equal(dto.profiles.capabilities.dai_han_classical, null);
        assert.deepEqual(dto.provenance.capabilitySources.dai_han_classical, []);
        assert.equal(dto.structure.positions.some(p => p.capability === 'dai_han_classical'), false);
    }
});

test('classical selection is isolated from the modern capability and vice versa', () => {
    const cl = createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: 35 }));
    assert.equal(cl.capabilities.dai_han_classical.status, 'SUPPORTED');
    assert.equal(cl.capabilities.dai_han_modern.status, 'NOT_APPLIED');
    assert.equal(cl.capabilities.dai_han_modern.reason, 'CLASSICAL_PROFILE_SELECTED');
    assert.equal(cl.capabilities.dai_han_modern.branch, null);
    assert.equal(cl.conventions.profiles.major, CLASSICAL);
    const mo = createFortuneTimeContext(natal, opts({ profile: MODERN_MAJOR_PROFILE, nominalAge: 35 }));
    assert.equal(mo.capabilities.dai_han_modern.status, 'SUPPORTED');
    assert.equal(mo.capabilities.dai_han_classical.status, 'NOT_APPLIED');
    // Other classical profile ids inside the modern validator stay invalid; unknown profile ids are rejected.
    assert.equal(createFortuneTimeContext(natal, opts({ profile: 'quanshu-classical-major-v2', nominalAge: 35 })).status, 'INVALID_INPUT');
    assert.equal(createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: 35, extra: 1 })).status, 'INVALID_INPUT');
    assert.equal(createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: 126 })).status, 'INVALID_INPUT');
});

test('metamorphic: classical(k) palace equals modern(k+1) palace through the context', () => {
    for (const age of [cuc, cuc + 9, cuc + 10, 40, 55, cuc + 99]) {
        const cl = createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: age })).capabilities.dai_han_classical;
        const mo = createFortuneTimeContext(natal, opts({ profile: MODERN_MAJOR_PROFILE, nominalAge: age + 10 })).capabilities.dai_han_modern;
        assert.equal(cl.status, 'SUPPORTED'); assert.equal(mo.status, 'SUPPORTED');
        assert.deepEqual([cl.branch, cl.palaceId, cl.functionId], [mo.branch, mo.palaceId, mo.functionId], String(age));
        assert.equal(cl.profile, CLASSICAL); assert.equal(cl.interpretation, null); assert.equal(cl.publicFortune, false);
    }
    // The twelfth period lands on Mệnh.
    const last = createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: cuc + 110 })).capabilities.dai_han_classical;
    assert.equal(last.functionId, 'menh'); assert.equal(last.palaceId, natal.menhPalaceId);
});

test('age gates: before first period, after last period, missing gender, unspecified age convention', () => {
    const at = age => createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: age })).capabilities.dai_han_classical;
    assert.deepEqual([at(cuc - 1).status, at(cuc - 1).reason], ['NOT_APPLIED', 'before_first_period']);
    assert.deepEqual([at(cuc + 120).status, at(cuc + 120).reason], ['NOT_APPLIED', 'after_last_period']);
    const noGender = createFortuneTimeContext(natal, (() => { const o = opts({ profile: CLASSICAL, nominalAge: 35 }); delete o.gender; return o; })());
    assert.deepEqual([noGender.capabilities.dai_han_classical.status, noGender.capabilities.dai_han_classical.reason], ['INSUFFICIENT_INPUT', 'MISSING_GENDER']);
    const noConv = createFortuneTimeContext(natal, { view: { year: 2024, timezone: TZ }, gender: 1, majorPeriod: { profile: CLASSICAL, nominalAge: 35 } });
    assert.equal(noConv.capabilities.dai_han_classical.status, 'UNSUPPORTED_CONVENTION');
    assert.equal(noConv.capabilities.dai_han_classical.branch, null);
});

test('leap-month natal gate through the context', () => {
    const leap = chartForDate(1, 9, 2006); // lunar leap month 7 (2006)
    assert.equal(leap.lunar.isLeapMonth, true); assert.ok(leap.lunar.lunarDay < 15);
    const dto = createFortuneTimeContext(leap, opts({ profile: CLASSICAL, nominalAge: 30 }));
    const c = dto.capabilities.dai_han_classical;
    assert.deepEqual([c.status, c.reason, c.branch, c.palaceId], ['UNSUPPORTED_CONVENTION', 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT', null, null]);
    assert.ok(dto.summary.unresolved.some(u => u.id === 'dai_han_classical' && u.reason === 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT'));
    // Leap day 15 or later is computed.
    const late = JSON.parse(JSON.stringify(leap)); late.lunar.lunarDay = 15;
    assert.equal(createFortuneTimeContext(late, opts({ profile: CLASSICAL, nominalAge: 30 })).capabilities.dai_han_classical.status, 'SUPPORTED');
    // The modern profile is unaffected by the classical gate.
    assert.equal(createFortuneTimeContext(leap, opts({ profile: MODERN_MAJOR_PROFILE, nominalAge: 30 })).capabilities.dai_han_modern.status, 'SUPPORTED');
});

test('V2 sections: profiles, provenance, structure and summary', () => {
    const dto = createFortuneTimeContext(natal, opts({ profile: CLASSICAL, nominalAge: 35 }));
    assert.equal(dto.profiles.capabilities.dai_han_classical, CLASSICAL);
    assert.equal(dto.profiles.majorPeriod, CLASSICAL);
    const src = dto.provenance.capabilitySources.dai_han_classical;
    assert.ok(src.includes('component:start_age:CLASSICAL_IMPLIED'));
    assert.ok(src.includes('component:direction:DIRECT_CLASSICAL'));
    assert.ok(src.includes('classical-dai-han-spec@1.0.0'));
    assert.equal(src.some(s => /decade_stem|MODERN_PRACTICE_ONLY|UNRESOLVED/.test(s)), false);
    const pos = dto.structure.positions.find(p => p.capability === 'dai_han_classical');
    const c = dto.capabilities.dai_han_classical;
    assert.deepEqual(pos, { capability: 'dai_han_classical', profile: CLASSICAL, branch: c.branch, palaceId: c.palaceId, functionId: c.functionId });
    assert.equal(natal.palaces.find(p => p.id === c.palaceId).branchName, c.branch);
    assert.ok(dto.summary.supportedWithConvention.includes('dai_han_classical'));
    assert.equal(dto.summary.supported.includes('dai_han_classical'), false);
    assert.deepEqual(dto.summary.evidence.dai_han_classical, { evidenceStatus: 'SUPPORTED_WITH_CONVENTION', conventionReasons: ['START_AGE_CLASSICAL_IMPLIED'] });
    assert.equal(dto.summary.unresolved.some(u => u.id === 'dai_han_classical'), false);
    const diag = timeContextDiagnostics(dto);
    assert.equal(diag.capabilities.dai_han_classical.status, 'SUPPORTED');
    assert.equal(JSON.stringify(diag).includes('palaceId'), false);
    assert.ok(Object.isFrozen(dto.capabilities.dai_han_classical));
});

test('calendar origin labels follow the B3 convention', () => {
    const dto = createFortuneTimeContext(natal, { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ }, conventions: { ...conv } });
    assert.equal(dto.view.origin, 'b3_convention');
    assert.equal(dto.derived.viewLunarCalendar.origin, 'b3_convention');
    assert.equal(timeContextDiagnostics(dto).calendarDerivation, 'b3_convention');
    const checked = createFortuneTimeContext(natal, { view: { date: { day: 10, month: 2, year: 2024 }, yearBranch: 'Thìn', timezone: TZ }, conventions: { ...conv } });
    assert.equal(checked.view.origin, 'caller_supplied_checked_against_b3_convention');
    assert.equal(JSON.stringify([dto, checked]).includes('solarToLunar'), false);
});
