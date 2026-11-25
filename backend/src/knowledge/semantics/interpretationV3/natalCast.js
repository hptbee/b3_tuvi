// Canonical engine-only natal casting, shared by private preview and P2 verification.
import { convertB3, isB3LunarYearUncertain } from '../../../calendar/b3Calendar.js';
import { calculateTuVi } from '../../../engine/tuviRules.mjs';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { validateChartInput } from '../../../engine/chartInput.js';
import { DEFAULT_SCHOOL } from '../../../engine/schoolProfile.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';

export const LOCAL_PROFILE = Object.freeze({ engineVersion: 'b3-normalized-natal-v1', schoolId: DEFAULT_SCHOOL.id,
    calendarConvention: 'b3-vietnamese-utc7/v1', brightnessProfile: null, tuHoaTable: 'RUNTIME_ENGINE', chuMenhBy: 'yearChi' });
export function castLocalChart(input) {
    const parsed = validateChartInput(input); if (!parsed.ok) throw Error('INVALID_BIRTH_INPUT');
    const { day, month, year, hour, gender } = parsed.value, conversion = convertB3({day,month,year});
    if (!conversion.ok) throw Error('INVALID_CALENDAR_INPUT');
    const l = conversion.lunar;
    const tuviInfo = calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,hourBranchIndex(hour),gender,l.isLeapMonth);
    const normalized = normalizeChart({tuviInfo,lunarInfo:l,input:{name:'',day,month,year,hour,gender}});
    const calendar = { ...conversion.calendar, lunarYearUncertain: isB3LunarYearUncertain({ day, month, year }) };
    return { lunarInfo:l, calendar:conversion.calendar, tuviInfo,
        normalizedChart: normalized.ok ? { ...normalized, calendar } : normalized };
}
