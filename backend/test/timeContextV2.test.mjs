// Time Context V2 (additive sections + luu_thai_tue capability). Structural only; no fortune text.
// Expectations come from input definitions, not from the code under test:
//  - year branch: the Vietnamese Tet dates written out below plus the fixed sexagenary rule (year - 4) mod 12;
//  - palace: the natal chart box whose branchName equals that branch, read directly from chart.palaces.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createFortuneTimeContext, timeContextDiagnostics, TIME_CONTEXT_VERSION, TIME_CONTEXT_REVISION, TIME_CALENDAR_RANGE } from '../src/time/timeContext.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';

const TZ = 'Asia/Ho_Chi_Minh';
const ORDER = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const PROFILE = 'quanshu-ming-qing-year-branch-palace-v1';
const branchOfYear = y => ORDER[(((y - 4) % 12) + 12) % 12];
const conv = { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
const dated = (day, month, year, extra = {}) => ({ view: { date: { day, month, year }, timezone: TZ, ...extra }, conventions: { ...conv } });
const boxOf = (chart, branch) => chart.palaces.find(p => p.branchName === branch);
// Natal fixtures: A born on Tet 1968 (Thân year, lunar 1/1 per the Tet table 1968-01-29), default natal 1990-06-15.
const natal90 = chartForDate();
const natalTet68 = chartForDate(29, 1, 1968);

function assertPointer(dto, chart, branch, lunarYear) {
    const cap = dto.capabilities.luu_thai_tue, box = boxOf(chart, branch);
    assert.equal(cap.status, 'SUPPORTED'); assert.equal(cap.reason, null);
    assert.equal(cap.profile, PROFILE); assert.equal(cap.branch, branch);
    assert.equal(cap.palaceId, box.id); assert.equal(cap.functionId, box.functionId);
    assert.equal(cap.interpretation, null); assert.equal(cap.publicFortune, false);
    assert.equal(dto.view.lunarYear, lunarYear); assert.equal(dto.view.yearBranch, branch);
}
function assertClosedPointer(dto, status, reason) {
    const cap = dto.capabilities.luu_thai_tue;
    assert.deepEqual([cap.status, cap.reason], [status, reason]);
    assert.deepEqual([cap.branch, cap.palaceId, cap.functionId, cap.interpretation, cap.publicFortune], [null, null, null, null, false]);
    assert.equal(cap.profile, PROFILE); // profile identity is kept on refusals
    assert.ok(dto.summary.unresolved.some(u => u.id === 'luu_thai_tue' && u.status === status && u.reason === reason));
    assert.equal(dto.summary.supported.includes('luu_thai_tue'), false);
    assert.equal(dto.structure.positions.some(p => p.capability === 'luu_thai_tue'), false);
}

test('luu_thai_tue is the natal palace whose branch equals the viewing lunar-year branch', () => {
    // 10 Feb 2024 is Tet 2024 (Giap Thin); 9 Feb 2024 is still 2023 (Mao).
    const a = createFortuneTimeContext(natal90, dated(10, 2, 2024)), b = createFortuneTimeContext(natal90, dated(9, 2, 2024));
    assert.equal(a.status, 'SUPPORTED'); assertPointer(a, natal90, 'Thìn', 2024); assertPointer(b, natal90, 'Mão', 2023);
    assert.notEqual(a.capabilities.luu_thai_tue.palaceId, b.capabilities.luu_thai_tue.palaceId);
    // 12-year sweep from mid-year dates: branches follow the sexagenary succession.
    for (let y = 2024; y <= 2035; y++) assertPointer(createFortuneTimeContext(natal90, dated(1, 7, y)), natal90, branchOfYear(y), y);
});

test('explicit sections: natal, view, age, profiles, structure, provenance, summary', () => {
    const dto = createFortuneTimeContext(natal90, dated(10, 2, 2024, { nominalAge: 35 }));
    assert.deepEqual([dto.version, dto.revision], [TIME_CONTEXT_VERSION, TIME_CONTEXT_REVISION]);
    assert.equal(TIME_CONTEXT_VERSION, 'b3.fortune-time-context/1'); // additive: version unchanged
    // natal section: Canh Ngo 1990 (1990 - 4 = 1986, 1986 mod 12 = 6 -> Ngo)
    assert.deepEqual([dto.natal.lunarYear, dto.natal.birthYearStem, dto.natal.birthYearBranch, dto.natal.origin], [1990, 'Canh', 'Ngọ', 'existing_normalized_chart']);
    // view section
    assert.deepEqual(dto.view.date, { day: 10, month: 2, year: 2024 });
    assert.deepEqual([dto.view.lunarYear, dto.view.yearStem, dto.view.yearBranch, dto.view.origin, dto.view.timezone], [2024, 'Giáp', 'Thìn', 'b3_convention', TZ]);
    // age convention section
    assert.deepEqual(dto.age, { convention: 'caller_supplied_nominal_age', nominalAge: 35, origin: 'view.nominalAge', derivation: 'not_applied' });
    // profiles per capability
    assert.equal(dto.profiles.capabilities.luu_thai_tue, PROFILE);
    assert.equal(dto.profiles.capabilities.luu_nien, null);
    // structure: only supported positioned capabilities, projected from the capability entries
    const ids = dto.structure.positions.map(p => p.capability);
    assert.ok(ids.includes('luu_thai_tue'));
    const pos = dto.structure.positions.find(p => p.capability === 'luu_thai_tue');
    assert.deepEqual(pos, { capability: 'luu_thai_tue', profile: PROFILE, branch: 'Thìn', palaceId: boxOf(natal90, 'Thìn').id, functionId: boxOf(natal90, 'Thìn').functionId });
    // provenance: registered locators as ids/paths only, files exist
    const sources = dto.provenance.capabilitySources.luu_thai_tue;
    assert.ok(sources.length >= 5 && sources.some(s => s.endsWith('TEMPORAL_MATRIX.md#TC-18')) && sources.some(s => s.endsWith('#E-A9-04')));
    for (const s of sources) assert.ok(existsSync(fileURLToPath(new URL('../../' + s.split('#')[0], import.meta.url))), s);
    assert.deepEqual(dto.provenance.capabilitySources.luu_nien, []);
    // summary: supported vs unresolved partition all capabilities
    const all = Object.keys(dto.capabilities).sort();
    assert.deepEqual([...dto.summary.supported, ...dto.summary.supportedWithConvention, ...dto.summary.unresolved.map(u => u.id)].sort(), all);
    assert.ok(dto.summary.supportedWithConvention.includes('luu_thai_tue') && !dto.summary.supported.includes('luu_thai_tue'));
    for (const id of ['luu_nien', 'luu_tinh', 'tu_hoa_han', 'tieu_han']) {
        assert.equal(dto.capabilities[id].status, 'BLOCKED_SOURCE');
        assert.ok(dto.summary.unresolved.some(u => u.id === id && u.status === 'BLOCKED_SOURCE'));
    }
    // closed contract: no interpretation, frozen, JSON-safe, diagnostics cover the capability
    for (const cap of Object.values(dto.capabilities)) assert.deepEqual([cap.interpretation, cap.publicFortune], [null, false]);
    assert.ok(Object.isFrozen(dto.summary) && Object.isFrozen(dto.structure.positions));
    assert.deepEqual(dto, JSON.parse(JSON.stringify(dto)));
    assert.equal(JSON.stringify(dto).includes('functionLabel'), false);
    assert.deepEqual(timeContextDiagnostics(dto).capabilities.luu_thai_tue, { status: 'SUPPORTED', reason: null, required: null });
});

test('view date outside the supported converter range is an explicit status, never a computed value', () => {
    assert.deepEqual([TIME_CALENDAR_RANGE.min, TIME_CALENDAR_RANGE.max], ['1960-01-01', '2199-12-31']); // Calendar V4 (OD-CAL-01)
    for (const [d, m, y] of [[1, 1, 2200], [1, 1, 3000], [30, 1, 1200], [1, 1, 1199], [31, 1, 1200], [31, 12, 1959], [1, 1, 1900]]) {
        const dto = createFortuneTimeContext(natal90, dated(d, m, y));
        assert.equal(dto.status, 'INVALID_INPUT');
        assertClosedPointer(dto, 'INVALID_INPUT', dto.reasons[0]);
        assert.equal(dto.view.lunarYear, null);
    }
    // The last supported day converts and carries a value (2199 = 2199 - 4 = 2195, 2195 mod 12 = 11 -> Hoi).
    assertPointer(createFortuneTimeContext(natal90, dated(31, 12, 2199)), natal90, 'Hợi', 2199);
    // Even with an explicit branch, an out-of-range date is not repaired by it.
    assertClosedPointer(createFortuneTimeContext(natal90, dated(1, 1, 2200, { yearBranch: 'Tí' })), 'INVALID_INPUT', 'INVALID_VIEW_DATE');
});

test('bare civil year is refused for the pointer; an explicit branch is the only way without a date', () => {
    const bare = createFortuneTimeContext(natal90, { view: { year: 2024, timezone: TZ }, conventions: { ...conv } });
    assertClosedPointer(bare, 'INSUFFICIENT_INPUT', 'CIVIL_YEAR_NOT_ACCEPTED');
    assert.equal(bare.view.lunarYear, null);
    const withBranch = createFortuneTimeContext(natal90, { view: { year: 2024, yearBranch: 'Thìn', timezone: TZ }, conventions: { ...conv } });
    assertPointer({ ...withBranch, view: { ...withBranch.view, lunarYear: null } }, natal90, 'Thìn', null);
    assert.equal(withBranch.view.origin, 'caller_supplied');
    assertClosedPointer(createFortuneTimeContext(natal90), 'INSUFFICIENT_INPUT', 'MISSING_VIEW_YEAR_IDENTITY');
});

test('view in the natal lunar year, before it, and birth on Tet day', () => {
    // Natal A is born on Tet 1968 (1968-01-29 is lunar 1/1, Tet table), natal lunar year 1968 (Than).
    assert.equal(natalTet68.lunar.lunarYear, 1968);
    const sameYear = createFortuneTimeContext(natalTet68, dated(1, 6, 1968));
    assert.equal(sameYear.status, 'SUPPORTED'); assertPointer(sameYear, natalTet68, 'Thân', 1968);
    // On the birth/Tet day itself the year is already 1968.
    // Calendar V4: 1968-01-29 is a SUPPORTED date under the B3 UTC+7 convention (the North/South divergence is a historical note),
    // so natal A's own Tet day already carries lunar year 1968 (Than).
    assertPointer(createFortuneTimeContext(natalTet68, dated(29, 1, 1968)), natalTet68, 'Thân', 1968);
    const natalTet85 = chartForDate(21, 1, 1985);
    assert.equal(natalTet85.lunar.lunarYear, 1985);
    const tetDay = createFortuneTimeContext(natalTet85, dated(21, 1, 1985));
    assert.equal(tetDay.status, 'SUPPORTED'); assertPointer(tetDay, natalTet85, 'Sửu', 1985);
    assertClosedPointer(createFortuneTimeContext(natalTet85, dated(20, 1, 1985)), 'INVALID_INPUT', 'VIEW_DATE_BEFORE_NATAL_YEAR');
    // The day before Tet is still lunar 1967: before the natal lunar year, refused.
    const before = createFortuneTimeContext(natalTet68, dated(28, 1, 1968));
    assert.equal(before.status, 'INVALID_INPUT');
    assertClosedPointer(before, 'INVALID_INPUT', 'VIEW_DATE_BEFORE_NATAL_YEAR');
    // A much earlier date is refused: 1950 is now outside the product range (INVALID_VIEW_DATE, Calendar V4); an in-range date
    // before the natal year (1970 for a 1985 natal) is refused by the natal-year guard.
    assertClosedPointer(createFortuneTimeContext(natalTet68, dated(1, 6, 1950)), 'INVALID_INPUT', 'INVALID_VIEW_DATE');
    assertClosedPointer(createFortuneTimeContext(natalTet85, dated(1, 6, 1970)), 'INVALID_INPUT', 'VIEW_YEAR_BEFORE_NATAL_YEAR'); // the earlier year-level guard
    // A bare view year before the natal year is refused at context level.
    // (the original 1950 probe is now below the 1960 view-year range -> INVALID_VIEW_YEAR; 1965 keeps the natal-year check covered.)
    assertClosedPointer(createFortuneTimeContext(natalTet68, { view: { year: 1950, timezone: TZ }, conventions: { ...conv } }), 'INVALID_INPUT', 'INVALID_VIEW_YEAR');
    assertClosedPointer(createFortuneTimeContext(natalTet68, { view: { year: 1965, timezone: TZ }, conventions: { ...conv } }), 'INVALID_INPUT', 'VIEW_YEAR_BEFORE_NATAL_YEAR');
});

test('a view date inside a leap month does not change the pointer; leap-month fortune stays unsupported', () => {
    // 2023 has a leap month 2 (4 Apr 2023 lies in it); 1 Mar 2023 is in the ordinary month 2. Both: lunar 2023, Mao.
    const leap = createFortuneTimeContext(natal90, dated(4, 4, 2023)), plain = createFortuneTimeContext(natal90, dated(1, 3, 2023));
    assert.equal(leap.derived.viewLunarCalendar.isLeapMonth, true); assert.equal(plain.derived.viewLunarCalendar.isLeapMonth, false);
    assertPointer(leap, natal90, 'Mão', 2023); assertPointer(plain, natal90, 'Mão', 2023);
    assert.deepEqual(leap.capabilities.luu_thai_tue, plain.capabilities.luu_thai_tue);
    assert.deepEqual([leap.capabilities.leap_month_fortune.status, leap.capabilities.leap_month_fortune.reason], ['UNSUPPORTED_CONVENTION', 'NO_APPROVED_LEAP_MONTH_FORTUNE']);
    assert.ok(leap.summary.unresolved.some(u => u.id === 'leap_month_fortune'));
});

test('conflicting yearBranch and date is refused without a value', () => {
    const dto = createFortuneTimeContext(natal90, dated(10, 2, 2024, { yearBranch: 'Mão' }));
    assert.equal(dto.status, 'INVALID_INPUT'); assert.deepEqual(dto.reasons, ['CONFLICTING_VIEW_CAN_CHI']);
    assertClosedPointer(dto, 'INVALID_INPUT', 'CONFLICTING_VIEW_CAN_CHI');
    // A matching branch is accepted and its origin says it was checked, not derived alone.
    const ok = createFortuneTimeContext(natal90, dated(10, 2, 2024, { yearBranch: 'Thìn' }));
    assertPointer(ok, natal90, 'Thìn', 2024); assert.equal(ok.view.origin, 'caller_supplied_checked_against_b3_convention');
});

test('timezone and yearBoundary not supplied or unsupported: explicit status, no pointer value', () => {
    const noTz = dated(10, 2, 2024); delete noTz.view.timezone;
    const noBoundary = dated(10, 2, 2024); delete noBoundary.conventions.yearBoundary;
    const utc = dated(10, 2, 2024, { timezone: 'UTC' });
    const badBoundary = dated(10, 2, 2024); badBoundary.conventions.yearBoundary = 'solar_new_year';
    const cases = [[noTz, 'TIMEZONE_UNSPECIFIED'], [noBoundary, 'YEAR_BOUNDARY_UNSPECIFIED'], [utc, 'UNSUPPORTED_TIMEZONE'], [badBoundary, 'UNSUPPORTED_YEAR_BOUNDARY']];
    for (const [options, reason] of cases) {
        const dto = createFortuneTimeContext(natal90, options);
        assert.equal(dto.status, 'UNSUPPORTED_CONVENTION'); assert.ok(dto.reasons.includes(reason), reason);
        assertClosedPointer(dto, 'UNSUPPORTED_CONVENTION', reason);
        assert.equal(dto.view.lunarYear, null); // the context does not derive a lunar year either
    }
});

test('what stays blocked stays blocked, and unsupported options never enter the pointer', () => {
    const dto = createFortuneTimeContext(natal90, dated(10, 2, 2024));
    for (const id of ['luu_nien', 'luu_tinh', 'tu_hoa_han', 'tieu_han']) assert.equal(dto.capabilities[id].status, 'BLOCKED_SOURCE', id);
    assert.deepEqual([dto.capabilities.dai_han_label.status, dto.capabilities.dai_han_label.reason], ['NOT_APPLIED', 'NATAL_LABEL_IS_NOT_FORTUNE']);
    // Unknown option keys are still rejected by the context validator, so they cannot reach the pointer.
    const bad = createFortuneTimeContext(natal90, { ...dated(10, 2, 2024), approved: true });
    assert.equal(bad.status, 'INVALID_INPUT');
    assertClosedPointer(bad, 'INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS');
    // Same natal chart, same view: deterministic and input-immutable.
    const before = JSON.stringify(natal90);
    assert.equal(JSON.stringify(createFortuneTimeContext(natal90, dated(10, 2, 2024))), JSON.stringify(dto));
    assert.equal(JSON.stringify(natal90), before);
});
