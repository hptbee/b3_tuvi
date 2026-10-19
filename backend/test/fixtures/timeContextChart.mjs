// Engineering calendar/chart observations only; not fortune formula goldens or expert verification.
import { solarToLunar } from '../../src/engine/lunar.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
export function chartForDate(day = 15, month = 6, year = 1990, gender = 1) {
    const lunarInfo = solarToLunar(day, month, year);
    const tuviInfo = calculateTuVi(lunarInfo.canIndex, lunarInfo.chiIndex, lunarInfo.lunarDay, lunarInfo.lunarMonth, 5, gender, lunarInfo.isLeapMonth);
    return normalizeChart({ tuviInfo, lunarInfo, input: { gender } });
}
export const contextOptions = () => ({ view: { year: 2024, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' } });
