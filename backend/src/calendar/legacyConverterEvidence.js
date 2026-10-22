// RESEARCH / INTERNAL ONLY (Calendar V4, OD-CAL-03): the pre-V4 runtime evidence classification, moved here unchanged from
// time/calendarEvidence.js so the opt-in 'legacy-hnd-tables-v1' calendar profile keeps its documented behaviour. No product path
// imports this file; the product rule is time/calendarEvidence.js (B3 convention).
// Evidence classification of a civil viewing date for the lunar-year pointer.
// Source: docs/engineering/TEMPORAL_SOURCE_VALIDATION_V2.md rows TSV-12 .. TSV-17 (independent astronomical oracle).
// V3 evidence (docs/engineering/calendar/VN_HISTORICAL_CALENDAR_V3.md, CONVERTER_AUDIT_V3.md): codes and windows unchanged.
// 1925-01-24: the published Hong Kong Observatory table gives Tết 1925-01-24, against the converter's 01-25; the Vietnamese
// date is still unlocated, so the window stays. Meridians: UTC+7 from 1968 is strongly pinned by the data; UTC+8 for
// 1929-1967 fits moderately, the Beijing-to-UTC+8 switch is only bracketed (1920-11..1933-07), and the China-side change
// years are supported by published sources; before 1929 the fit is weak. The South zone-7 question (1955-07 to
// 1959-12) changes no Tết, so it adds no year window.
// Oracle V3 (docs/engineering/calendar/ORACLE_V3.md): published JPL DE441 instants decide 1916-02-03 and 1954-02-03 in the
// converter's favour (new-moon margin 1 min up to 2025), so those two near-boundary windows are dropped; 2117-2199 stay.
// Runtime constants only; the test cross-checks WINDOW_DATES against the oracle fixture lists. It never imports test files.
// It does not convert dates and never changes the calendar: it only says how far the converter's year identity is trusted.

export const YEAR_BOUNDARY_CONVENTION = 'YEAR_BOUNDARY_TET_VN_CONVENTION';

// Days on which two candidate calendars give different lunar years (or the converter is unexplained / near a boundary).
// Exactly these civil dates; every other date in the same range has one lunar year under every candidate calendar.
export const WINDOW_DATES = Object.freeze({
    '1903-01-28': 'UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS',
    '1935-02-03': 'UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS',
    '1965-02-01': 'UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS',
    '1925-01-24': 'CONVERTER_TET_UNEXPLAINED',
    '1968-01-29': 'NORTH_SOUTH_CALENDAR_YEAR_DIVERGENCE',
    '1969-02-16': 'NORTH_SOUTH_CALENDAR_YEAR_DIVERGENCE',
    '2117-02-01': 'CALENDAR_NEAR_BOUNDARY',
    '2175-01-22': 'CALENDAR_NEAR_BOUNDARY',
    '2179-02-06': 'CALENDAR_NEAR_BOUNDARY',
    '2199-01-26': 'CALENDAR_NEAR_BOUNDARY'
});

// [first ISO date, range convention]; evaluated in descending order of start date.
const RANGES = Object.freeze([
    ['2101-01-01', 'CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED'],
    ['1976-01-01', null],
    ['1968-01-01', 'CALENDAR_NORTH_UTC7_1968_1975'],
    ['1900-01-01', 'CALENDAR_PRE1968_CHINESE_MERIDIAN']
]);

export const isoDate = ({ year, month, day }) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/**
 * Classify a civil date inside the supported input range.
 * Returns { evidence: 'SUPPORTED_WITH_CONVENTION' | 'UNRESOLVED' | 'BLOCKED', reason, conventionReasons } (sorted codes).
 * Strongest status wins (BLOCKED > UNRESOLVED > SUPPORTED_WITH_CONVENTION).
 */
export function classifyLegacyConverterDate(date) {
    const iso = isoDate(date);
    if (iso < '1800-01-01') return { evidence: 'BLOCKED', reason: 'CONVERTER_RANGE_NOT_VALIDATED', conventionReasons: [YEAR_BOUNDARY_CONVENTION] };
    if (iso < '1900-01-01') return { evidence: 'UNRESOLVED', reason: 'VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE', conventionReasons: [YEAR_BOUNDARY_CONVENTION] };
    const range = RANGES.find(([from]) => iso >= from)[1];
    const conventionReasons = [YEAR_BOUNDARY_CONVENTION, ...(range ? [range] : [])].sort();
    const window = WINDOW_DATES[iso];
    if (window) return { evidence: 'UNRESOLVED', reason: window, conventionReasons };
    return { evidence: 'SUPPORTED_WITH_CONVENTION', reason: null, conventionReasons };
}
