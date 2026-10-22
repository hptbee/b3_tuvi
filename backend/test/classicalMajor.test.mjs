import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { DIA_CHI, THIEN_CAN } from '../src/engine/constants.js';
import { modernMajorPeriod, modernMajorCapability, MODERN_MAJOR_PROFILE } from '../src/time/modernMajor.js';
import { classicalMajorPeriod, classicalMajorCapability, validateClassicalMajorPeriod, CLASSICAL_MAJOR_PROFILE as profile } from '../src/time/classicalMajor.js';
import * as binding from '../src/knowledge/classicalMajorBinding.js';

// --- Binding ---------------------------------------------------------------------------------
assert.equal(profile, 'quanshu-classical-major-v1');
assert.deepEqual(binding.verifyClassicalMajorBinding(), { ok: true, reason: null });
const spec = JSON.parse(readFileSync(new URL('../../docs/engineering/time/classical-dai-han-spec.json', import.meta.url), 'utf8'));
assert.deepEqual(binding.CLASSICAL_MAJOR_COMPONENT_STATUS, Object.fromEntries(spec.components.map(c => [c.id, c.status])));
assert.equal(binding.CLASSICAL_MAJOR_COMPONENT_STATUS.decade_stem_and_mutagen, 'MODERN_PRACTICE_ONLY');
assert.equal(binding.CLASSICAL_MAJOR_COMPONENT_STATUS.start_age, 'CLASSICAL_IMPLIED');
assert.ok(!binding.CLASSICAL_MAJOR_IMPLEMENTED.includes('decade_stem_and_mutagen'));
assert.ok(!binding.CLASSICAL_MAJOR_IMPLEMENTED.includes('pre_start_and_child_limit'));
assert.ok(Object.isFrozen(binding.CLASSICAL_MAJOR_ALGORITHM) && Object.isFrozen(binding.CLASSICAL_MAJOR_ALGORITHM.nominalAgeRange));
// Binding fails closed when evidence is altered.
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
assert.equal(binding.verifyStoredClassicalMajorEvidence({ read }).ok, true);
const tamper = (match, mutate) => binding.verifyStoredClassicalMajorEvidence({ read: (p) => (match(p) ? mutate(read(p)) : read(p)) });
assert.equal(tamper(p => p.endsWith('classical-dai-han-spec.json'), t => t.replace('DIRECT_CLASSICAL', 'CLASSICAL_IMPLIED')).ok, false);
assert.equal(tamper(p => p.endsWith('w1_juan3_K.txt'), t => `
${t}`).ok, false);
assert.equal(tamper(p => p.endsWith('derived-juan3.txt'), t => t.split('\n').reverse().join('\n')).ok, false);
assert.equal(binding.verifyStoredClassicalMajorEvidence({ read: () => { throw new Error('io'); } }).ok, false);
assert.equal(binding.verifyStoredClassicalMajorEvidence().ok, false);
// CRLF checkout must not change the verdict.
assert.equal(tamper(() => true, t => t.replace(/\r?\n/g, '\r\n')).ok, true);

// --- Helpers ---------------------------------------------------------------------------------
const lunar = { lunarMonth: 5, lunarDay: 10, isLeapMonth: false };
const base = { menhBranchId: 5, cucNumber: 3, birthYearStem: 'Giáp', gender: 1, nominalAge: 43, natalLunar: lunar };
const isYang = stem => THIEN_CAN.indexOf(stem) % 2 === 0;
const modernBranchForStem = stem => (isYang(stem) ? 'Tí' : 'Sửu'); // same polarity as the stem
const branchId = name => DIA_CHI.indexOf(name);

// --- Metamorphic relation: classical(k) == modern(k + 1); classical(11) == Mệnh ---------------
let compared = 0;
for (let menhBranchId = 1; menhBranchId <= 12; menhBranchId++) for (const cucNumber of [2, 3, 4, 5, 6])
    for (const birthYearStem of THIEN_CAN) for (const gender of [1, -1]) for (let nominalAge = 1; nominalAge <= 125; nominalAge++) {
        const c = classicalMajorPeriod({ menhBranchId, cucNumber, birthYearStem, gender, nominalAge, natalLunar: lunar });
        const index = Math.floor((nominalAge - cucNumber) / 10);
        if (index < 0) { assert.deepEqual(c, { status: 'NOT_APPLIED', reason: 'before_first_period' }); continue; }
        if (index > 11) { assert.deepEqual(c, { status: 'NOT_APPLIED', reason: 'after_last_period' }); continue; }
        assert.equal(c.status, 'SUPPORTED_WITH_CONVENTION');
        assert.equal(c.periodIndex, index);
        assert.equal(c.startAge, cucNumber + 10 * index); assert.equal(c.endAge, c.startAge + 9);
        assert.ok(nominalAge >= c.startAge && nominalAge <= c.endAge);
        assert.equal(c.palaceId, String(branchId(c.branch)));
        // Direction is derived independently here from stem parity and sex.
        assert.equal(c.direction, isYang(birthYearStem) === (gender === 1) ? 1 : -1);
        if (index === 11) assert.equal(branchId(c.branch), menhBranchId);
        else {
            const m = modernMajorPeriod({ menhBranchId, cucNumber, birthYearBranch: modernBranchForStem(birthYearStem), gender, nominalAge: nominalAge + 10 });
            assert.equal(m.decadeIndex, index + 1);
            assert.equal(c.branch, m.branch);
        }
        // Classical never equals the modern palace at the same age (anchor differs by one step).
        const sameAge = modernMajorPeriod({ menhBranchId, cucNumber, birthYearBranch: modernBranchForStem(birthYearStem), gender, nominalAge });
        assert.notEqual(c.branch, sameAge.branch);
        compared++;
    }
assert.ok(compared > 100000);

// --- Result shape and anchors ----------------------------------------------------------------
const forward = classicalMajorPeriod({ ...base, nominalAge: base.cucNumber });
assert.equal(forward.branch, DIA_CHI[6]); // Mệnh Thìn(5) forward -> first period is Mệnh + 1
const backward = classicalMajorPeriod({ ...base, gender: -1, nominalAge: base.cucNumber });
assert.equal(backward.branch, DIA_CHI[4]); // yang female backward -> Mệnh - 1
assert.equal(forward.profile, profile); assert.equal(forward.interpretation, null); assert.equal(forward.publicFortune, false);
assert.deepEqual(Object.keys(forward).sort(), ['branch', 'componentStatus', 'direction', 'endAge', 'interpretation', 'palaceId',
    'periodIndex', 'profile', 'publicFortune', 'startAge', 'status']);
assert.equal(forward.componentStatus.start_age, 'CLASSICAL_IMPLIED');
assert.ok(!('decade_stem_and_mutagen' in forward.componentStatus));
assert.ok(!('heavenlyStem' in forward) && !('mutagens' in forward));
assert.ok(Object.isFrozen(forward) && Object.isFrozen(forward.componentStatus));
// Wrap-around on both ends.
assert.equal(classicalMajorPeriod({ ...base, menhBranchId: 12, nominalAge: 3 }).branch, DIA_CHI[1]);
assert.equal(classicalMajorPeriod({ ...base, menhBranchId: 1, gender: -1, nominalAge: 3 }).branch, DIA_CHI[12]);

// --- Bounds ----------------------------------------------------------------------------------
assert.deepEqual(classicalMajorPeriod({ ...base, nominalAge: 2 }), { status: 'NOT_APPLIED', reason: 'before_first_period' });
assert.deepEqual(classicalMajorPeriod({ ...base, nominalAge: 123 }), { status: 'NOT_APPLIED', reason: 'after_last_period' });
assert.equal(classicalMajorPeriod({ ...base, nominalAge: 122 }).periodIndex, 11);
assert.equal(classicalMajorPeriod({ ...base, nominalAge: 1 }).reason, 'before_first_period');

// --- Leap-month gate -------------------------------------------------------------------------
for (const lunarDay of [1, 14]) for (const nominalAge of [1, 43, 200 /* gate precedes age checks only for valid ages */].filter(a => a <= 125))
    assert.deepEqual(classicalMajorPeriod({ ...base, nominalAge, natalLunar: { lunarMonth: 5, lunarDay, isLeapMonth: true } }),
        { status: 'BLOCKED', reason: 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT' });
for (const lunarDay of [15, 30]) assert.equal(classicalMajorPeriod({ ...base, natalLunar: { lunarMonth: 5, lunarDay, isLeapMonth: true } }).status, 'SUPPORTED_WITH_CONVENTION');
assert.equal(classicalMajorPeriod({ ...base, natalLunar: { lunarMonth: 5, lunarDay: 1, isLeapMonth: false } }).status, 'SUPPORTED_WITH_CONVENTION');

// --- Strict-input negatives ------------------------------------------------------------------
const invalid = { status: 'BLOCKED', reason: 'INVALID_INPUT' };
const bad = [{ menhBranchId: 0 }, { menhBranchId: 13 }, { menhBranchId: 1.5 }, { menhBranchId: '5' }, { cucNumber: 1 }, { cucNumber: 7 },
    { cucNumber: '3' }, { birthYearStem: 'Tí' }, { birthYearStem: 'Giap' }, { birthYearStem: 0 }, { birthYearStem: null }, { gender: 0 },
    { gender: 'male' }, { gender: 2 }, { nominalAge: 0 }, { nominalAge: -1 }, { nominalAge: 126 }, { nominalAge: 1.5 }, { nominalAge: '43' },
    { nominalAge: NaN }, { nominalAge: Infinity }, { nominalAge: undefined }, { natalLunar: null }, { natalLunar: [] }, { natalLunar: {} },
    { natalLunar: { ...lunar, extra: 1 } }, { natalLunar: { ...lunar, isLeapMonth: 0 } }, { natalLunar: { ...lunar, isLeapMonth: null } },
    { natalLunar: { ...lunar, lunarMonth: 13 } }, { natalLunar: { ...lunar, lunarMonth: 0 } }, { natalLunar: { ...lunar, lunarDay: 31 } },
    { natalLunar: { ...lunar, lunarDay: 0 } }, { natalLunar: { ...lunar, lunarDay: '10' } }];
for (const patch of bad) assert.deepEqual(classicalMajorPeriod({ ...base, ...patch }), invalid, JSON.stringify(patch));
for (const input of [undefined, null, [], 'x', 1, {}, { ...base, extra: true }, { ...base, birthYearBranch: 'Tí' }, Object.assign(Object.create({ ...base }), {})]) assert.deepEqual(classicalMajorPeriod(input), invalid);
for (const key of Object.keys(base)) { const { [key]: _, ...rest } = base; assert.deepEqual(classicalMajorPeriod(rest), invalid, key); }
const hidden = { ...base }; Object.defineProperty(hidden, Symbol('s'), { value: 1 }); assert.deepEqual(classicalMajorPeriod(hidden), invalid);
const hiddenString = { ...base }; Object.defineProperty(hiddenString, 'h', { value: 1 }); assert.deepEqual(classicalMajorPeriod(hiddenString), invalid);
// No modern-style input is accepted (no implicit school mixing).
assert.deepEqual(classicalMajorPeriod({ menhBranchId: 5, cucNumber: 3, birthYearBranch: 'Tí', gender: 1, nominalAge: 43 }), invalid);

// --- validateClassicalMajorPeriod ------------------------------------------------------------
assert.equal(validateClassicalMajorPeriod({ profile, nominalAge: 1 }), true);
assert.equal(validateClassicalMajorPeriod(Object.assign(Object.create(null), { profile, nominalAge: 125 })), true);
for (const v of [null, undefined, [], {}, { profile }, { nominalAge: 1 }, { profile: MODERN_MAJOR_PROFILE, nominalAge: 1 }, { profile: 'other', nominalAge: 1 },
    { profile, nominalAge: 0 }, { profile, nominalAge: 126 }, { profile, nominalAge: 1.5 }, { profile, nominalAge: '1' }, { profile, nominalAge: 1, x: 1 },
    Object.assign(Object.create({ profile }), { nominalAge: 1 })]) assert.equal(validateClassicalMajorPeriod(v), false);

// --- Capability on real natal charts ---------------------------------------------------------
function chartFor(input) {
    const l = solarToLunar(input.day, input.month, input.year);
    return normalizeChart({ lunarInfo: l, input: {}, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth,
        hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
}
const births = [{ day: 15, month: 3, year: 1990, hour: 10 }, { day: 2, month: 9, year: 1984, hour: 23 }, { day: 28, month: 12, year: 1995, hour: 5 },
    { day: 8, month: 6, year: 1987, hour: 14 }, { day: 21, month: 1, year: 1993, hour: 0 }];
for (const birth of births) for (const gender of [1, -1]) {
    const chart = chartFor({ ...birth, gender }), snapshot = JSON.stringify(chart);
    for (const nominalAge of [1, chart.cuc.number, chart.cuc.number + 9, 30, 55, chart.cuc.number + 119, chart.cuc.number + 120, 125]) {
        const options = { gender, majorPeriod: { profile, nominalAge } };
        const c = classicalMajorCapability(chart, options);
        assert.equal(c.id, 'dai_han_classical'); assert.equal(c.publicFortune, false); assert.equal(c.interpretation, null);
        assert.equal(c.schoolMixing, 'none_no_modern_fallback');
        if (chart.lunar.isLeapMonth && chart.lunar.lunarDay < 15) { assert.equal(c.status, 'BLOCKED'); assert.equal(c.reason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT'); continue; }
        const index = Math.floor((nominalAge - chart.cuc.number) / 10);
        if (index < 0) { assert.equal(c.status, 'NOT_APPLIED'); assert.equal(c.reason, 'before_first_period'); assert.equal(c.branch, null); continue; }
        if (index > 11) { assert.equal(c.reason, 'after_last_period'); assert.equal(c.palaceId, null); continue; }
        assert.equal(c.status, 'SUPPORTED_WITH_CONVENTION'); assert.equal(c.palaceMapping, 'mapped');
        // Metamorphic against the modern capability on the same chart: classical(k) == modern(k + 1).
        if (index < 11) {
            const m = modernMajorCapability(chart, { gender, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: nominalAge + 10 } });
            assert.equal(m.branch, c.branch); assert.equal(m.palaceId, c.palaceId); assert.equal(m.functionId, c.functionId);
        } else assert.equal(c.functionId, 'menh');
        assert.ok(Object.isFrozen(c));
    }
    assert.equal(JSON.stringify(chart), snapshot);
}

// --- Capability fail-closed ------------------------------------------------------------------
const chart = chartFor({ ...births[0], gender: 1 });
const ok = { gender: 1, majorPeriod: { profile, nominalAge: 30 } };
assert.equal(classicalMajorCapability(chart, ok).status, 'SUPPORTED_WITH_CONVENTION');
for (const [options, reason] of [[undefined, 'missing_explicit_profile_and_nominal_age'], [{}, 'missing_explicit_profile_and_nominal_age'],
    [{ gender: 1 }, 'missing_explicit_profile_and_nominal_age'], [null, 'missing_explicit_profile_and_nominal_age'],
    [{ gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 30 } }, 'invalid_major_period'],
    [{ gender: 1, majorPeriod: { nominalAge: 30 } }, 'invalid_major_period'], [{ gender: 1, majorPeriod: { profile } }, 'invalid_major_period'],
    [{ gender: 1, majorPeriod: { profile, nominalAge: 126 } }, 'invalid_major_period'], [{ gender: 1, majorPeriod: { profile, nominalAge: 30, x: 1 } }, 'invalid_major_period']]) {
    const c = classicalMajorCapability(chart, options);
    assert.equal(c.status, 'NOT_APPLIED', JSON.stringify(options)); assert.equal(c.reason, reason); assert.equal(c.branch, null);
}
// Modern option shape never activates the classical capability, and vice versa.
assert.equal(classicalMajorCapability(chart, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 30 } }).branch, null);
assert.equal(modernMajorCapability(chart, ok).status, 'not_applied');
const corruptions = [c => { c.input.gender = -1; }, c => { c.ok = false; }, c => { c.schoolId = 'other'; }, c => { delete c.lunar; },
    c => { c.lunar.canName = null; }, c => { c.lunar.canIndex = 10; }, c => { c.cuc.number = 7; }, c => { c.palaces.pop(); }, c => { c.lunar.isLeapMonth = null; },
    c => { c.lunar.lunarDay = 0; }, c => { c.lunar.lunarMonth = 13; }];
for (const corrupt of corruptions) {
    const copy = JSON.parse(JSON.stringify(chart)); corrupt(copy);
    const c = classicalMajorCapability(copy, { gender: 1, majorPeriod: { profile, nominalAge: 30 } });
    assert.equal(c.status, 'BLOCKED'); assert.equal(c.branch, null); assert.equal(c.palaceId, null); assert.equal(c.interpretation, null);
}
for (const gender of [undefined, 0, 'male', null, 2]) assert.equal(classicalMajorCapability(chart, { gender, majorPeriod: { profile, nominalAge: 30 } }).status, 'BLOCKED');
for (const nonChart of [null, undefined, 5, {}, []]) assert.equal(classicalMajorCapability(nonChart, ok).status, 'BLOCKED');
// Leap gate through the capability: a natal chart marked as leap-month day < 15 is refused, day >= 15 is not.
for (const [lunarDay, expected] of [[1, 'BLOCKED'], [14, 'BLOCKED'], [15, 'SUPPORTED_WITH_CONVENTION']]) {
    const copy = JSON.parse(JSON.stringify(chart)); copy.lunar.isLeapMonth = true; copy.lunar.lunarDay = lunarDay;
    const c = classicalMajorCapability(copy, ok);
    assert.equal(c.status, expected);
    if (expected === 'BLOCKED') assert.equal(c.reason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');
}
// --- Binding-failure paths via the verifier seam ---------------------------------------------
const notOk = { verifyBinding: () => ({ ok: false, reason: 'x' }) };
assert.deepEqual(classicalMajorPeriod(base, notOk), { status: 'BLOCKED', reason: 'BINDING_NOT_VERIFIED' });
for (const bad of [() => { throw new Error('io'); }, () => null, () => ({ ok: 'yes' }), () => ({})]) assert.deepEqual(classicalMajorPeriod(base, { verifyBinding: bad }), { status: 'BLOCKED', reason: 'BINDING_NOT_VERIFIED' });
assert.equal(classicalMajorPeriod(base, { verifyBinding: () => ({ ok: true }) }).status, 'SUPPORTED_WITH_CONVENTION');
// A non-function seam is ignored and the real verifier still runs.
assert.equal(classicalMajorPeriod(base, { verifyBinding: 'ok' }).status, 'SUPPORTED_WITH_CONVENTION');
{
    const c = classicalMajorCapability(chart, ok, notOk);
    assert.deepEqual([c.status, c.reason, c.branch, c.palaceId], ['BLOCKED', 'classical_profile_not_approved', null, null]);
    assert.equal(classicalMajorCapability(chart, ok, { verifyBinding: () => { throw new Error('x'); } }).reason, 'classical_profile_not_approved');
    // Invalid options still win over a failing binding (no binding work for unselected profiles).
    assert.equal(classicalMajorCapability(chart, {}, notOk).status, 'NOT_APPLIED');
}
// The natal leap behaviour is asserted by behaviour, not by a source line number.
assert.ok(!binding.CLASSICAL_MAJOR_REPO_LOCATORS.some(l => l.path.startsWith('backend/')));
console.log('classicalMajor tests passed');
