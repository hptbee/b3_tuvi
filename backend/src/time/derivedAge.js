// Internal opt-in nominal age (tuoi mu) derivation. Provisional Vietnamese convention (A9-06, E-A9-04):
// age = view lunar year - natal lunar year + 1, advancing at Tet. Inputs are lunar years only; a bare
// civil year must never be passed here. Not exposed publicly; no interpretation.
export const DERIVED_AGE_CONVENTION = 'lunar_year_difference_plus_one';
export const DERIVED_AGE_RANGE = Object.freeze({ min: 1, max: 125 });
const lunarYear = v => Number.isInteger(v) && v >= 1200 && v <= 2199;

/** Returns { age, reason }; age is null whenever reason is non-null. */
export function deriveNominalAge({ natalLunarYear, viewLunarYear } = {}) {
    if (!lunarYear(natalLunarYear) || !lunarYear(viewLunarYear)) return { age: null, reason: 'INVALID_LUNAR_YEAR' };
    if (viewLunarYear < natalLunarYear) return { age: null, reason: 'VIEW_YEAR_BEFORE_NATAL_YEAR' };
    const age = viewLunarYear - natalLunarYear + 1;
    if (age < DERIVED_AGE_RANGE.min || age > DERIVED_AGE_RANGE.max) return { age: null, reason: 'DERIVED_AGE_OUT_OF_RANGE' };
    return { age, reason: null };
}
