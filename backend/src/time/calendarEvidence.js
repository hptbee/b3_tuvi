// Evidence classification of a civil viewing date for the lunar-year pointer (Calendar V4).
// Rule (docs/planning/CALENDAR_V4_DAIHAN_PLAN.md section 2.3, owner decisions OD-CAL-01/02/04):
// - 1960-01-01..2199-12-31: SUPPORTED_WITH_CONVENTION under the B3 default convention (b3-vietnamese-utc7/v1), code B3_VIETNAMESE_UTC7_V1.
// - UNRESOLVED only where the lunar YEAR of the date is boundary-uncertain under that convention (the adapter's own
//   lunarYearUncertain set, generated from the oracle; nothing is listed here by hand).
// - Outside the range: BLOCKED (OUTSIDE_PRODUCT_RANGE).
// The historical meridian and North/South windows (1903, 1925, 1935, 1965, 1968, 1969) are no longer runtime rules; they stay as
// documentation (TIME_CONTEXT_V2.md, VN_HISTORICAL_CALENDAR_V3.md) and in the research profiles (calendar/legacyConverterEvidence.js).
// It does not convert dates and never changes the calendar: it only says how far the lunar-year identity is trusted.
import { B3_SUPPORTED_RANGE, isB3LunarYearUncertain } from '../calendar/b3Calendar.js';

export const YEAR_BOUNDARY_CONVENTION = 'YEAR_BOUNDARY_TET_VN_CONVENTION';
export const B3_CONVENTION_REASON = 'B3_VIETNAMESE_UTC7_V1';
export const YEAR_UNCERTAIN_REASON = 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN';
export const OUTSIDE_RANGE_REASON = 'OUTSIDE_PRODUCT_RANGE';
export const FUTURE_DELTA_T_REASON = 'CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED';
const LAST_OBSERVED_DELTA_T_DATE = '2025-12-31';

export const isoDate = ({ year, month, day }) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/**
 * Classify a civil date.
 * Returns { evidence: 'SUPPORTED_WITH_CONVENTION' | 'UNRESOLVED' | 'BLOCKED', reason, conventionReasons } (sorted codes).
 */
export function classifyViewDate(date) {
    const iso = isoDate(date);
    if (iso < B3_SUPPORTED_RANGE.from || iso > B3_SUPPORTED_RANGE.to) return { evidence: 'BLOCKED', reason: OUTSIDE_RANGE_REASON, conventionReasons: [YEAR_BOUNDARY_CONVENTION] };
    // After 2025 the Delta T behind the astronomy is extrapolated, not observed. This makes it visible; it never changes a value.
    const conventionReasons = [B3_CONVENTION_REASON, YEAR_BOUNDARY_CONVENTION, ...(iso > LAST_OBSERVED_DELTA_T_DATE ? [FUTURE_DELTA_T_REASON] : [])].sort();
    if (isB3LunarYearUncertain(date)) return { evidence: 'UNRESOLVED', reason: YEAR_UNCERTAIN_REASON, conventionReasons };
    return { evidence: 'SUPPORTED_WITH_CONVENTION', reason: null, conventionReasons };
}
