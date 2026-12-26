// dai_han_classical wiring in the internal time context. Opt-in only; profile isolation from the modern profile.
// Expected palaces are derived here from the metamorphic relation classical(k) == modern(k+1) and from the
// natal chart's own Mệnh box, not from the classical engine's output.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFortuneTimeContext, timeContextDiagnostics } from '../src/time/timeContext.js';
import { MODERN_MAJOR_PROFILE } from '../src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE } from '../src/time/modernMinor.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';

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
    assert.deepEqual(dto.summary.evidence.dai_han_classical, { evidenceStatus: 'SUPPORTED_WITH_CONVENTION', conventionReasons: ['NATAL_CALENDAR_CERTAINTY_NOT_CHECKED', 'START_AGE_CLASSICAL_IMPLIED', 'START_AGE_FROM_UNVERIFIED_AI_READ'] });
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

// Natal calendar certainty. The chart carries its solar birth date in chart.input, as the real chart pipeline does.
function chartWithInput(day, month, year, gender = 1) {
    const l = solarToLunar(day, month, year);
    const tuviInfo = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, 5, gender, l.isLeapMonth);
    return normalizeChart({ tuviInfo, lunarInfo: l, input: { day, month, year, hour: 10, gender } });
}
const pick = (dto, id) => dto.capabilities[id];

test('natal date certainty: uncertain natal date leaves both Đại hạn capabilities UNRESOLVED', () => {
    // 2117-02-01 and 2031-05-20 are BOUNDARY_UNCERTAIN under the B3 convention (checked here independently of the context).
    for (const [d, m, y] of [[1, 2, 2117], [20, 5, 2031]]) {
        assert.equal(convertB3({ day: d, month: m, year: y }).calendar.certainty, 'BOUNDARY_UNCERTAIN');
        const chart = chartWithInput(d, m, y);
        const view = { view: { year: y + 40, timezone: TZ }, conventions: { ...conv }, gender: 1 };
        const cl = createFortuneTimeContext(chart, { ...view, majorPeriod: { profile: CLASSICAL, nominalAge: 40 } });
        const c = pick(cl, 'dai_han_classical');
        assert.deepEqual([c.status, c.reason, c.branch, c.palaceId], ['UNRESOLVED', 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN', null, null], `${y}`);
        assert.ok(cl.summary.unresolved.some(u => u.id === 'dai_han_classical' && u.reason === 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN'));
        assert.equal(cl.summary.supportedWithConvention.includes('dai_han_classical'), false);
        assert.equal(cl.structure.positions.some(p => p.capability === 'dai_han_classical'), false);
        const mo = createFortuneTimeContext(chart, { ...view, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 40 } });
        const m2 = pick(mo, 'dai_han_modern');
        assert.deepEqual([m2.status, m2.reason, m2.branch, m2.palaceId, m2.profile], ['UNRESOLVED', 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN', null, null, MODERN_MAJOR_PROFILE]);
    }
});

test('natal date certainty: COMPUTED control is supported and unchanged; absent date is flagged, not blocked', () => {
    const chart = chartWithInput(15, 6, 1990);
    assert.equal(convertB3({ day: 15, month: 6, year: 1990 }).calendar.certainty, 'COMPUTED');
    const args = { view: { year: 2024, timezone: TZ }, conventions: { ...conv }, gender: 1 };
    const cl = pick(createFortuneTimeContext(chart, { ...args, majorPeriod: { profile: CLASSICAL, nominalAge: 35 } }), 'dai_han_classical');
    assert.equal(cl.status, 'SUPPORTED');
    assert.deepEqual(cl.conventionReasons, ['START_AGE_CLASSICAL_IMPLIED', 'START_AGE_FROM_UNVERIFIED_AI_READ']);
    assert.equal(pick(createFortuneTimeContext(chart, { ...args, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 35 } }), 'dai_han_modern').status, 'SUPPORTED');
    // Same chart without the solar date: same status and palace, plus the not-checked reason.
    const bare = JSON.parse(JSON.stringify(chart)); bare.input.day = bare.input.month = bare.input.year = null;
    const nc = pick(createFortuneTimeContext(bare, { ...args, majorPeriod: { profile: CLASSICAL, nominalAge: 35 } }), 'dai_han_classical');
    assert.equal(nc.status, 'SUPPORTED'); assert.equal(nc.palaceId, cl.palaceId);
    assert.deepEqual(nc.conventionReasons, ['NATAL_CALENDAR_CERTAINTY_NOT_CHECKED', 'START_AGE_CLASSICAL_IMPLIED', 'START_AGE_FROM_UNVERIFIED_AI_READ']);
});

test('natal chart whose lunar date conflicts with the B3 conversion of its birth date', () => {
    // 1965-02-01 cast with the legacy converter: lunar year 1964 (Giáp); B3 gives 1965 (Ất), so polarity and direction would flip.
    const legacy = chartWithInput(1, 2, 1965);
    assert.equal(legacy.lunar.lunarYear, 1964); assert.equal(convertB3({ day: 1, month: 2, year: 1965 }).lunar.lunarYear, 1965);
    const base = { view: { date: { day: 10, month: 2, year: 2024 }, timezone: TZ }, conventions: { ...conv }, gender: 1 };
    const cl = createFortuneTimeContext(legacy, { ...base, majorPeriod: { profile: CLASSICAL, nominalAge: 40 } });
    assert.equal(cl.status, 'INVALID_INPUT'); assert.deepEqual(cl.reasons, ['CONFLICTING_NATAL_CALENDAR']);
    assert.equal(cl.capabilities.dai_han_classical.status, 'INVALID_INPUT');
    assert.equal(cl.capabilities.dai_han_classical.palaceId, null);
    // Modern profile: UNRESOLVED, not INVALID_INPUT, so the context survives; the unrequested classical capability stays NOT_APPLIED.
    const mo = createFortuneTimeContext(legacy, { ...base, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 40 } });
    assert.notEqual(mo.status, 'INVALID_INPUT');
    assert.deepEqual([pick(mo, 'dai_han_modern').status, pick(mo, 'dai_han_modern').reason, pick(mo, 'dai_han_modern').branch], ['UNRESOLVED', 'CONFLICTING_NATAL_CALENDAR', null]);
    assert.equal(pick(mo, 'dai_han_classical').status, 'NOT_APPLIED');
    assert.deepEqual([pick(mo, 'luu_thai_tue').status, pick(mo, 'luu_thai_tue').reason, pick(mo, 'luu_thai_tue').palaceId], ['UNRESOLVED', 'CONFLICTING_NATAL_CALENDAR', null]);
    // A chart that agrees with B3 (control) keeps both supported.
    const ok = chartWithInput(15, 6, 1990);
    const good = createFortuneTimeContext(ok, { ...base, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 40 } });
    assert.equal(pick(good, 'dai_han_modern').status, 'SUPPORTED'); assert.equal(pick(good, 'luu_thai_tue').status, 'SUPPORTED');
});

test('a classical majorPeriod is never handed to timeOverlay (modern native result is the no-period baseline)', () => {
    const args = { view: { year: 2024, timezone: TZ }, conventions: { ...conv }, gender: 1 };
    const baseline = createFortuneTimeContext(natal, args).capabilities.dai_han_modern;
    const cl = createFortuneTimeContext(natal, { ...args, majorPeriod: { profile: CLASSICAL, nominalAge: 35 } }).capabilities.dai_han_modern;
    assert.equal(baseline.nativeStatus, 'not_applied');
    assert.equal(cl.nativeStatus, baseline.nativeStatus);
    // timeOverlay saw no majorPeriod: its own reason is the no-period one, not 'invalid_major_period'.
    assert.equal(cl.nativeReason, 'missing_explicit_profile_and_nominal_age');
    assert.deepEqual([cl.profile, cl.nominalAge, cl.branch, cl.palaceId], [null, null, null, null]);
    assert.equal(cl.reason, 'CLASSICAL_PROFILE_SELECTED');
});

test('natal-layout closure: tieu_han_modern, thien_duc, nguyet_duc on CONFLICTING; period capabilities on BOUNDARY_UNCERTAIN', () => {
    const view = { date: { day: 10, month: 2, year: 2124 }, timezone: TZ };
    const req = (chart, extra) => createFortuneTimeContext(chart, { view, conventions: { ...conv }, gender: 1, minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 30 }, ...extra });
    const control = req(chartWithInput(15, 6, 1990), { majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 30 } });
    for (const id of ['dai_han_modern', 'tieu_han_modern', 'thien_duc', 'nguyet_duc', 'luu_thai_tue']) assert.equal(pick(control, id).status, 'SUPPORTED', id);
    // Legacy-cast 1965-02-01: chart lunar year 1964, B3 1965.
    const conflict = req(chartWithInput(1, 2, 1965), { majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 30 } });
    assert.notEqual(conflict.status, 'INVALID_INPUT');
    for (const id of ['dai_han_modern', 'tieu_han_modern', 'thien_duc', 'nguyet_duc', 'luu_thai_tue']) {
        const c = pick(conflict, id);
        assert.deepEqual([c.status, c.reason, c.branch, c.palaceId], ['UNRESOLVED', 'CONFLICTING_NATAL_CALENDAR', null, null], id);
        assert.equal(conflict.structure.positions.some(p => p.capability === id), false, id);
    }
    // Boundary-uncertain natal date (2117-02-01): period capabilities close; the year-keyed thien_duc / nguyet_duc are not period capabilities.
    assert.equal(convertB3({ day: 1, month: 2, year: 2117 }).calendar.certainty, 'BOUNDARY_UNCERTAIN');
    const uncertain = req(chartWithInput(1, 2, 2117), { view: { date: { day: 10, month: 2, year: 2150 }, timezone: TZ }, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 30 } });
    for (const id of ['dai_han_modern', 'tieu_han_modern']) {
        const c = pick(uncertain, id);
        assert.deepEqual([c.status, c.reason, c.branch, c.palaceId], ['UNRESOLVED', 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN', null, null], id);
    }
    assert.equal(pick(uncertain, 'thien_duc').status, 'SUPPORTED');
    assert.equal(pick(uncertain, 'thien_duc').functionId, null);
    assert.equal(pick(uncertain, 'thien_duc').reason, 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN');
    assert.equal(pick(uncertain, 'nguyet_duc').status, 'SUPPORTED');
    assert.equal(pick(uncertain, 'nguyet_duc').functionId, null);
    assert.equal(pick(uncertain, 'nguyet_duc').reason, 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN');
    assert.equal(pick(uncertain, 'luu_thai_tue').status, 'SUPPORTED');
    assert.equal(pick(uncertain, 'luu_thai_tue').functionId, null);
    assert.ok(pick(uncertain, 'luu_thai_tue').conventionReasons.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN'));

    // Inputless chart carrying propagated calendar.certainty === 'BOUNDARY_UNCERTAIN' also fails closed via natalCertainty().
    const propagated = structuredClone(chartWithInput(7, 7, 1967));
    propagated.input.day = propagated.input.month = propagated.input.year = null;
    propagated.calendar = { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', lunarYearUncertain: false };
    const propDto = req(propagated, { view: { date: { day: 15, month: 6, year: 2026 }, timezone: TZ }, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 30 } });
    assert.equal(pick(propDto, 'dai_han_modern').status, 'UNRESOLVED');
    assert.equal(pick(propDto, 'dai_han_modern').reason, 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN');
    assert.equal(pick(propDto, 'thien_duc').functionId, null);
    assert.equal(pick(propDto, 'nguyet_duc').functionId, null);
    assert.equal(pick(propDto, 'luu_thai_tue').functionId, null);
    assert.ok(pick(propDto, 'luu_thai_tue').conventionReasons.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN'));
});
