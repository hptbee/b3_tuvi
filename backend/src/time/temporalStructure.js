// Internal, opt-in temporal STRUCTURE only: the lưu niên Thái Tuế palace (流年 太歲 palace) pointer under the
// 紫微斗數全書 (Ming print + Qing transcription family) reading. Positions only; never prose, never a
// fortune claim. Not called by any route, by timeOverlay or by /analyze. The only caller is the internal opt-in
// createFortuneTimeContext (capability luu_thai_tue), which delegates here and repackages the result.
//
// Rule (registered rows TEMPORAL_MATRIX TC-18/TC-19, T1 agreement TC-20; ruling E-A9-04 item 2, E-A5-02):
// in a year whose branch is X, 太歲 stands in the natal palace whose earthly branch is X
// (IZ3 derived-juan3.txt L149, one worked example: Mệnh at Tí, Thái Tuế reaches Tí; W1-J and IZ3 L176 ff.:
// twelve year-branch headings, each a Tí-year style "year X, Thái Tuế with Tiểu hạn at palace X").
// No lưu-niên Mệnh rotation, no function relabelling,
// no Tứ Hóa, no annual stars. Trung Châu (reported to differ, unverified) is not applied.
import { solarToLunar } from '../engine/lunar.js';
import { validateChartInput } from '../engine/chartInput.js';
import { DIA_CHI } from '../engine/constants.js';
import { copyData } from '../knowledge/conditional/contract.js';
import { mapAnnualStarToPalace } from './thienDuc.js';

export const TEMPORAL_STRUCTURE_VERSION = 'b3.temporal-structure/1';
export const LUU_THAI_TUE_CAPABILITY_ID = 'luu_thai_tue_position_quanshu';
export const LUU_THAI_TUE_PROFILE = 'quanshu-ming-qing-year-branch-palace-v1';
const TIMEZONE = 'Asia/Ho_Chi_Minh';
const YEAR_BOUNDARY = 'lunar_new_year';
const BRANCHES = DIA_CHI.slice(1);

/** Registered locators the rule rests on; a drift test pins each witness line. */
export const LUU_THAI_TUE_SOURCES = Object.freeze([
    'docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md#TC-18',
    'docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md#TC-19',
    'docs/knowledge/research/knowledge-wave-3/temporal/TEMPORAL_MATRIX.md#TC-20',
    'docs/knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json#E-A9-04',
    'docs/knowledge/research/vietnamese-editorial-adjudication-v1/escalations/ESCALATION_RULINGS.json#E-A5-02'
]);

const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (v, allowed) => object(v) && Object.keys(v).every(k => allowed.includes(k));

function freeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
    return value;
}

function result(status, reason, extra = {}) {
    return freeze({
        version: TEMPORAL_STRUCTURE_VERSION, id: LUU_THAI_TUE_CAPABILITY_ID, status, reason,
        profile: LUU_THAI_TUE_PROFILE, sources: [...LUU_THAI_TUE_SOURCES],
        view: { lunarYear: null, yearBranch: null, origin: null },
        branch: null, palaceId: null, functionId: null,
        boundaries: { yearBoundary: YEAR_BOUNDARY, timezone: TIMEZONE, flowYearMenhRotation: 'not_applied',
            schoolVariant: 'trung_chau_not_applied', leapMonth: 'not_relevant_to_year_pointer' },
        publicFortune: false, interpretation: null, interpretationStatus: 'blocked', publicRelease: 'withheld',
        ...extra
    });
}

/**
 * Lưu niên Thái Tuế palace for one viewing year.
 * options: { view: { date?: { day, month, year }, yearBranch?: string, timezone? }, conventions?: { yearBoundary? } }
 * A dated view needs timezone Asia/Ho_Chi_Minh and yearBoundary lunar_new_year (Tết, E-A9-03).
 * A bare civil year is refused: it straddles Tết and does not fix the branch (A9-06 / E-A9-04).
 */
export function luuThaiTuePosition(normalizedChart, rawOptions = {}) {
    let opts;
    try { opts = copyData(rawOptions, { nodes: 64, depth: 4 }); } catch { return result('INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS'); }
    if (!onlyKeys(opts, ['view', 'conventions'])) return result('INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS');
    const view = opts.view ?? {}, conventions = opts.conventions ?? {};
    if (object(view) && Object.hasOwn(view, 'year')) return result('INVALID_INPUT', 'CIVIL_YEAR_NOT_ACCEPTED');
    if (!onlyKeys(view, ['date', 'yearBranch', 'timezone']) || !onlyKeys(conventions, ['yearBoundary'])) return result('INVALID_INPUT', 'INVALID_TEMPORAL_OPTIONS');
    const hasDate = Object.hasOwn(view, 'date'), hasBranch = Object.hasOwn(view, 'yearBranch');
    if (hasBranch && !BRANCHES.includes(view.yearBranch)) return result('INVALID_INPUT', 'INVALID_VIEW_BRANCH');
    if (hasDate) {
        const d = view.date;
        if (!onlyKeys(d, ['day', 'month', 'year']) || Object.keys(d).length !== 3 || ![d.day, d.month, d.year].every(Number.isInteger)
            || !validateChartInput({ ...d, hour: 0, gender: 1 }).ok || (d.year === 1200 && d.month === 1 && d.day < 31)) return result('INVALID_INPUT', 'INVALID_VIEW_DATE');
    }
    if (Object.hasOwn(view, 'timezone') && view.timezone !== TIMEZONE) return result('UNSUPPORTED_CONVENTION', 'UNSUPPORTED_TIMEZONE');
    if (Object.hasOwn(conventions, 'yearBoundary') && conventions.yearBoundary !== YEAR_BOUNDARY) return result('UNSUPPORTED_CONVENTION', 'UNSUPPORTED_YEAR_BOUNDARY');
    if (!hasDate && !hasBranch) return result('INSUFFICIENT_INPUT', 'MISSING_VIEW_YEAR_IDENTITY');

    let lunarYear = null, yearBranch = view.yearBranch ?? null, origin = 'caller_supplied_branch';
    if (hasDate) {
        if (view.timezone !== TIMEZONE) return result('UNSUPPORTED_CONVENTION', 'TIMEZONE_UNSPECIFIED');
        if (conventions.yearBoundary !== YEAR_BOUNDARY) return result('UNSUPPORTED_CONVENTION', 'YEAR_BOUNDARY_UNSPECIFIED');
        const lunar = solarToLunar(view.date.day, view.date.month, view.date.year);
        if (!lunar.lunarDay || !lunar.lunarMonth || !lunar.lunarYear || DIA_CHI[lunar.chiIndex] !== lunar.chiName) return result('INVALID_INPUT', 'VIEW_DATE_OUTSIDE_CALENDAR');
        if (hasBranch && view.yearBranch !== lunar.chiName) return result('INVALID_INPUT', 'CONFLICTING_VIEW_BRANCH');
        lunarYear = lunar.lunarYear; yearBranch = lunar.chiName; origin = 'solarToLunar';
    }
    const viewFacts = { view: { lunarYear, yearBranch, origin } };

    let chart;
    try { chart = copyData(normalizedChart, { nodes: 12000, depth: 16 }); } catch { return result('INVALID_INPUT', 'INVALID_NATAL_DATA', viewFacts); }
    const mapped = mapAnnualStarToPalace({ status: 'branch_placed', branch: yearBranch }, chart);
    if (mapped.palaceMapping !== 'mapped') return result('INVALID_INPUT', 'INVALID_NATAL_LAYOUT', viewFacts);
    if (lunarYear !== null) {
        // Same guard as createFortuneTimeContext: a dated view before the natal lunar year has no flowing year.
        if (!Number.isInteger(chart.lunar?.lunarYear)) return result('INVALID_INPUT', 'INVALID_NATAL_LAYOUT', viewFacts);
        if (lunarYear < chart.lunar.lunarYear) return result('INVALID_INPUT', 'VIEW_DATE_BEFORE_NATAL_YEAR', viewFacts);
    }
    return result('SUPPORTED', null, { ...viewFacts, branch: yearBranch, palaceId: mapped.palaceId, functionId: mapped.functionId });
}
