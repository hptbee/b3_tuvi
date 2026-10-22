import { DIA_CHI } from '../engine/constants.js';
import { CLASSICAL_MAJOR_ALGORITHM as A, CLASSICAL_MAJOR_COMPONENT_STATUS, CLASSICAL_MAJOR_IMPLEMENTED,
    CLASSICAL_MAJOR_PROFILE, verifyClassicalMajorBinding } from '../knowledge/classicalMajorBinding.js';
import { mapAnnualStarToPalace } from './thienDuc.js';
import { trustedInputs } from './modernMajor.js';

export { CLASSICAL_MAJOR_PROFILE };

const isPlain = (value) => !!value && typeof value === 'object' && !Array.isArray(value)
    && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exactKeys = (value, keys) => {
    const own = Reflect.ownKeys(value);
    return own.length === keys.length && keys.every(key => own.includes(key));
};
const deepFreeze = (value) => {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
};
const closed = (status, reason) => Object.freeze({ status, reason });

/** Same option shape as the modern profile: exactly { profile, nominalAge }, plain data, no extras. */
export function validateClassicalMajorPeriod(value) {
    return isPlain(value) && exactKeys(value, ['profile', 'nominalAge']) && value.profile === CLASSICAL_MAJOR_PROFILE
        && Number.isInteger(value.nominalAge) && value.nominalAge >= A.nominalAgeRange.min && value.nominalAge <= A.nominalAgeRange.max;
}

// Test seam: `deps.verifyBinding` replaces the evidence check. Anything but a function is ignored; the default stays the real verifier.
function bindingOk(deps) {
    const verify = typeof deps?.verifyBinding === 'function' ? deps.verifyBinding : verifyClassicalMajorBinding;
    try { return verify()?.ok === true; } catch { return false; }
}

function validNatalLunar(lunar) {
    return isPlain(lunar) && exactKeys(lunar, A.natalLunarFields)
        && Number.isInteger(lunar.lunarMonth) && lunar.lunarMonth >= 1 && lunar.lunarMonth <= 12
        && Number.isInteger(lunar.lunarDay) && lunar.lunarDay >= 1 && lunar.lunarDay <= 30
        && typeof lunar.isLeapMonth === 'boolean';
}

function validInput(input) {
    return isPlain(input) && exactKeys(input, A.inputFields)
        && Number.isInteger(input.menhBranchId) && input.menhBranchId >= 1 && input.menhBranchId <= A.wrap
        && A.cucNumbers.includes(input.cucNumber)
        && (A.yangStems.includes(input.birthYearStem) || A.yinStems.includes(input.birthYearStem))
        && [1, -1].includes(input.gender)
        && Number.isInteger(input.nominalAge) && input.nominalAge >= A.nominalAgeRange.min && input.nominalAge <= A.nominalAgeRange.max
        && validNatalLunar(input.natalLunar);
}

/**
 * Classical (Toàn Thư, literal 安大限訣) Đại hạn palace for one nominal age. Pure, fail-closed, frozen.
 * Never falls back to the modern Mệnh-anchored rule. No decade stem, no decade Tứ Hóa, no prose.
 * gender: 1 male, -1 female (B3 convention). birthYearStem: THIEN_CAN name (Giáp ... Quý).
 */
export function classicalMajorPeriod(input, deps = {}) {
    if (!validInput(input)) return closed('BLOCKED', 'INVALID_INPUT');
    if (!bindingOk(deps)) return closed('BLOCKED', 'BINDING_NOT_VERIFIED');
    const { menhBranchId, cucNumber, birthYearStem, gender, nominalAge, natalLunar } = input;
    if (natalLunar.isLeapMonth && natalLunar.lunarDay < A.leapDayThreshold) return closed('BLOCKED', 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');
    const periodIndex = Math.floor((nominalAge - cucNumber) / A.yearsPerPeriod);
    if (periodIndex < 0) return closed('NOT_APPLIED', 'before_first_period');
    if (periodIndex >= A.periodCount) return closed('NOT_APPLIED', 'after_last_period');
    const yang = A.yangStems.includes(birthYearStem);
    const direction = (gender === 1) === yang ? A.forwardDirection : A.reverseDirection;
    const zeroBased = (((menhBranchId - 1 + direction * (periodIndex + 1)) % A.wrap) + A.wrap) % A.wrap;
    const startAge = cucNumber + A.yearsPerPeriod * periodIndex;
    return deepFreeze({
        status: 'SUPPORTED_WITH_CONVENTION',
        profile: CLASSICAL_MAJOR_PROFILE,
        componentStatus: Object.fromEntries(CLASSICAL_MAJOR_IMPLEMENTED.map(id => [id, CLASSICAL_MAJOR_COMPONENT_STATUS[id]])),
        periodIndex,
        branch: DIA_CHI[zeroBased + 1],
        palaceId: String(zeroBased + 1),
        startAge,
        endAge: startAge + A.rangeEndOffset,
        direction,
        interpretation: null,
        publicFortune: false
    });
}

function capabilityClosed(extra) {
    return Object.freeze({ id: 'dai_han_classical', profile: null, nominalAge: null,
        branch: null, palaceMapping: 'not_applied', palaceId: null, functionId: null, functionLabel: null,
        periodIndex: null, startAge: null, endAge: null, direction: null, componentStatus: null,
        publicFortune: false, interpretation: null, interpretationStatus: 'blocked',
        schoolMixing: 'none_no_modern_fallback', ...extra });
}

/**
 * Opt-in capability projection onto a natal chart. Requires an explicit
 * options.majorPeriod = { profile: 'quanshu-classical-major-v1', nominalAge } and options.gender (1 | -1).
 * Anything else is NOT_APPLIED; it never reuses the modern profile.
 */
export function classicalMajorCapability(chart, options = {}, deps = {}) {
    if (!isPlain(options) || !Object.hasOwn(options, 'majorPeriod'))
        return capabilityClosed({ status: 'NOT_APPLIED', reason: 'missing_explicit_profile_and_nominal_age' });
    if (!validateClassicalMajorPeriod(options.majorPeriod)) return capabilityClosed({ status: 'NOT_APPLIED', reason: 'invalid_major_period' });
    const { profile, nominalAge } = options.majorPeriod;
    const requested = { profile, nominalAge };
    if (!bindingOk(deps)) return capabilityClosed({ ...requested, status: 'BLOCKED', reason: 'classical_profile_not_approved' });
    const base = trustedInputs(chart, options.gender);
    const lunar = chart?.lunar;
    if (!base || typeof lunar?.canName !== 'string') return capabilityClosed({ ...requested, status: 'BLOCKED', reason: 'INVALID_INPUT', palaceMapping: 'invalid_chart' });
    const period = classicalMajorPeriod({ menhBranchId: base.menhBranchId, cucNumber: base.cucNumber, birthYearStem: lunar.canName,
        gender: base.gender, nominalAge,
        natalLunar: { lunarMonth: lunar.lunarMonth, lunarDay: lunar.lunarDay, isLeapMonth: lunar.isLeapMonth } }, deps);
    if (period.status !== 'SUPPORTED_WITH_CONVENTION') return capabilityClosed({ ...requested, status: period.status, reason: period.reason });
    const mapped = mapAnnualStarToPalace({ status: 'branch_placed', branch: period.branch }, chart);
    if (mapped.palaceMapping !== 'mapped' || mapped.palaceId !== period.palaceId)
        return capabilityClosed({ ...requested, status: 'BLOCKED', reason: 'INVALID_INPUT', palaceMapping: 'invalid_chart' });
    return capabilityClosed({ ...requested, status: period.status, reason: null, branch: period.branch, palaceMapping: 'mapped',
        palaceId: mapped.palaceId, functionId: mapped.functionId, functionLabel: mapped.functionLabel,
        periodIndex: period.periodIndex, startAge: period.startAge, endAge: period.endAge, direction: period.direction,
        componentStatus: period.componentStatus });
}
