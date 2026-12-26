// Internal temporal context. Calendar observations and source-scoped placements never grant interpretation.
import { solarToLunar } from '../engine/lunar.js';
import { B3_SUPPORTED_RANGE, convertB3 } from '../calendar/b3Calendar.js';
import { validateChartInput } from '../engine/chartInput.js';
import { THIEN_CAN, DIA_CHI } from '../engine/constants.js';
import { copyData } from '../knowledge/conditional/contract.js';
import { validateMajorPeriod } from './modernMajor.js';
import { classicalMajorCapability, validateClassicalMajorPeriod, CLASSICAL_MAJOR_PROFILE } from './classicalMajor.js';
import { CLASSICAL_MAJOR_COMPONENT_STATUS, CLASSICAL_MAJOR_IMPLEMENTED, CLASSICAL_MAJOR_SPEC_PATH } from '../knowledge/classicalMajorBinding.js';
import { validateMinorPeriod } from './modernMinor.js';
import { mapAnnualStarToPalace } from './thienDuc.js';
import { timeOverlay } from './timeEngine.js';
import { deriveNominalAge, DERIVED_AGE_CONVENTION } from './derivedAge.js';
import { classifyViewDate } from './calendarEvidence.js';
import { luuThaiTuePosition,LUU_THAI_TUE_PROFILE, LUU_THAI_TUE_SOURCES } from './temporalStructure.js';

// Version stays /1: V2 only adds fields and one capability (luu_thai_tue); no existing field changed shape or meaning.
// `revision` lets a consumer detect the additive sections. See docs/engineering/TIME_CONTEXT_V2.md.
export const TIME_CONTEXT_VERSION = 'b3.fortune-time-context/1';
export const TIME_CONTEXT_REVISION = 'time-context-v2-additive';
export const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';
// Calendar V4 (OD-CAL-01): view dates follow the B3 supported range.
export const TIME_CALENDAR_RANGE = Object.freeze({ min: B3_SUPPORTED_RANGE.from, max: B3_SUPPORTED_RANGE.to });
const CAPABILITIES = ['dai_han_label', 'dai_han_modern', 'tieu_han', 'tieu_han_modern', 'luu_nien', 'luu_tinh', 'tu_hoa_han', 'leap_month_fortune', 'thien_duc', 'nguyet_duc', 'luu_thai_tue', 'dai_han_classical'];
// Static per-capability identity. A profile or locator change is a one-line edit here.
// dai_han_classical: profile is reported only when the caller selected it (see closed()); sources carry the spec id and component status codes.
const CLASSICAL_SOURCES = Object.freeze(['classical-dai-han-spec@1.0.0', CLASSICAL_MAJOR_SPEC_PATH,
    ...CLASSICAL_MAJOR_IMPLEMENTED.map(id => `component:${id}:${CLASSICAL_MAJOR_COMPONENT_STATUS[id]}`)]);
const CAPABILITY_META = Object.freeze({ luu_thai_tue: { profile: LUU_THAI_TUE_PROFILE, sources: LUU_THAI_TUE_SOURCES },
    dai_han_classical: { profile: null, sources: CLASSICAL_SOURCES } });
const EVIDENCE_CAPABILITIES = ['luu_thai_tue', 'dai_han_classical'];
const V1_CAPABILITIES = CAPABILITIES.filter(id => !EVIDENCE_CAPABILITIES.includes(id));
const isClassicalPeriod = p => object(p) && p.profile === CLASSICAL_MAJOR_PROFILE;
const validateAnyMajor = p => isClassicalPeriod(p) ? validateClassicalMajorPeriod(p) : validateMajorPeriod(p);
const contexts = new WeakSet();
const inputErrors = new WeakMap();
function rejectInput(code) {
    const error = new Error(code); inputErrors.set(error, code); throw error;
}
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v, allowed) => object(v) && Object.keys(v).every(k => allowed.includes(k));
const year = v => Number.isInteger(v) && v >= 1200 && v <= 2199; // natal lunar year of a supplied chart
const viewYear = v => Number.isInteger(v) && v >= 1960 && v <= 2199; // OD-CAL-01 view range
const present = (v, k) => Object.hasOwn(v, k);
const unique = xs => [...new Set(xs)].sort();
function freeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
    return value;
}
const closed = (status, reason, nativeStatus = null, id = null) => ({ status, nativeStatus, reason, profile: CAPABILITY_META[id]?.profile ?? null,
    sourceId: null, sourcePin: null, nominalAge: null, branch: null, palaceId: null, functionId: null, heavenlyStem: null, mutagens: [], interpretation: null, publicFortune: false,
    ...(EVIDENCE_CAPABILITIES.includes(id) ? { evidenceStatus: status === 'SUPPORTED' ? 'SUPPORTED' : ['INSUFFICIENT_INPUT', 'UNRESOLVED'].includes(status) ? 'UNRESOLVED' : 'BLOCKED', conventionReasons: [] } : {}) });
const closedAll = (status, reason) => Object.fromEntries(CAPABILITIES.map(id => [id, closed(status, reason, null, id)]));
// Derived, read-only sections: pure projections of fields already computed (no new calculation).
const evidenceOf = c => ({ evidenceStatus: c.evidenceStatus, conventionReasons: [...c.conventionReasons] });
function seal(dto) {
    const caps = CAPABILITIES.map(id => [id, dto.capabilities[id]]);
    dto.age = { convention: dto.conventions.ageConvention, nominalAge: dto.view.nominalAge, origin: dto.provenance.ageOrigin, derivation: dto.provenance.ageDerivation };
    dto.profiles = { capabilities: Object.fromEntries(caps.map(([id, c]) => [id, c.profile])), majorPeriod: dto.conventions.profiles.major, minorPeriod: dto.conventions.profiles.minor };
    dto.structure = { positions: caps.filter(([, c]) => c.status === 'SUPPORTED' && c.palaceId !== null)
        .map(([id, c]) => ({ capability: id, profile: c.profile, branch: c.branch, palaceId: c.palaceId, functionId: c.functionId })) };
    dto.provenance.capabilitySources = Object.fromEntries(caps.map(([id, c]) => [id,
        [...(id === 'dai_han_classical' && c.profile === null ? [] : CAPABILITY_META[id]?.sources ?? []), ...[c.sourceId, c.sourcePin].filter(v => typeof v === 'string')]]));
    // `supported` is unconditional only; a SUPPORTED result that depends on a named convention is listed separately.
    const conditional = c => c.status === 'SUPPORTED' && c.evidenceStatus === 'SUPPORTED_WITH_CONVENTION';
    dto.summary = { supported: caps.filter(([, c]) => c.status === 'SUPPORTED' && !conditional(c)).map(([id]) => id),
        supportedWithConvention: caps.filter(([, c]) => conditional(c)).map(([id]) => id),
        unresolved: caps.filter(([, c]) => c.status !== 'SUPPORTED').map(([id, c]) => ({ id, status: c.status, reason: c.reason, ...(c.evidenceStatus === undefined ? {} : evidenceOf(c)) })),
        evidence: Object.fromEntries(caps.filter(([, c]) => c.evidenceStatus !== undefined).map(([id, c]) => [id, evidenceOf(c)])) };
    return dto;
}
function finish(dto) { seal(dto); contexts.add(dto); return freeze(dto); }
function empty() {
    return { version: TIME_CONTEXT_VERSION, revision: TIME_CONTEXT_REVISION, status: 'NOT_APPLIED', reasons: [],
        natal: { lunarYear: null, birthYearStem: null, birthYearBranch: null, origin: 'not_available', decadeLabels: 'annotation_only' },
        view: { year: null, date: null, lunarYear: null, nominalAge: null, yearStem: null, yearBranch: null, origin: 'not_available', timezone: null },
        conventions: { ageConvention: null, yearBoundary: null, leapMonth: null, profiles: { major: null, minor: null } },
        derived: { viewLunarCalendar: null, age: null },
        provenance: { suppliedFields: [], derivedFields: [], ageOrigin: 'not_supplied', ageDerivation: 'not_applied',
            exactBirthTime: 'not_inspected', instantTimezoneConversion: 'not_applied' },
        capabilities: closedAll('NOT_APPLIED', 'CONTEXT_NOT_EVALUATED'),
        interpretation: null, publicFortune: false };
}
function invalid(dto, code) {
    dto.status = 'INVALID_INPUT'; dto.reasons = [code];
    dto.capabilities = closedAll('INVALID_INPUT', code);
    return finish(dto);
}

function parseOptions(raw) {
    const opts = copyData(raw, { nodes: 128, depth: 8 });
    if (!keys(opts, ['view', 'conventions', 'gender', 'majorPeriod', 'minorPeriod'])) rejectInput('INVALID_TEMPORAL_OPTIONS');
    const view = opts.view ?? {}, conventions = opts.conventions ?? {};
    if (!keys(view, ['year', 'date', 'nominalAge', 'yearStem', 'yearBranch', 'timezone']) || !keys(conventions, ['ageConvention', 'yearBoundary', 'leapMonth'])) rejectInput('INVALID_TEMPORAL_OPTIONS');
    if (present(opts, 'view') && opts.view === null || present(opts, 'conventions') && opts.conventions === null) rejectInput('INVALID_TEMPORAL_OPTIONS');
    if (present(view, 'year') && !viewYear(view.year)) rejectInput('INVALID_VIEW_YEAR');
    if (present(view, 'nominalAge') && (!Number.isInteger(view.nominalAge) || view.nominalAge < 1 || view.nominalAge > 125)) rejectInput('INVALID_NOMINAL_AGE');
    if (present(view, 'yearStem') && !THIEN_CAN.includes(view.yearStem)) rejectInput('INVALID_VIEW_STEM');
    if (present(view, 'yearBranch') && !DIA_CHI.slice(1).includes(view.yearBranch)) rejectInput('INVALID_VIEW_BRANCH');
    if (present(view, 'timezone') && typeof view.timezone !== 'string') rejectInput('INVALID_TIMEZONE');
    if (Object.values(conventions).some(v => v !== null && typeof v !== 'string')) rejectInput('INVALID_CONVENTION');
    if (present(opts, 'gender') && ![1, -1].includes(opts.gender)) rejectInput('INVALID_GENDER');
    // Opt-in derived age only: a period may omit nominalAge. The strict public validator still runs on the
    // filled shape (placeholder age); the derived age is inserted at the adapter boundary later.
    const deriving = conventions.ageConvention === DERIVED_AGE_CONVENTION;
    const pending = [];
    for (const [field, validate, code] of [['majorPeriod', validateAnyMajor, 'INVALID_MAJOR_PERIOD'], ['minorPeriod', validateMinorPeriod, 'INVALID_MINOR_PERIOD']]) {
        if (!present(opts, field)) continue;
        const p = opts[field];
        if (deriving && object(p) && Object.keys(p).length === 1 && present(p, 'profile')) {
            if (!validate({ ...p, nominalAge: 1 })) rejectInput(code);
            pending.push(field);
        } else if (!validate(p)) rejectInput(code);
    }
    if (present(view, 'date')) {
        const d = view.date;
        if (!keys(d, ['day', 'month', 'year']) || Object.keys(d).length !== 3 || ![d.day, d.month, d.year].every(Number.isInteger) ||
            !validateChartInput({ ...d, hour: 0, gender: 1 }).ok) rejectInput('INVALID_VIEW_DATE');
        if (present(view, 'year') && view.year !== d.year) rejectInput('CONFLICTING_VIEW_YEAR');
    }
    const ages = [view.nominalAge, opts.majorPeriod?.nominalAge, opts.minorPeriod?.nominalAge].filter(v => v !== undefined);
    if (new Set(ages).size > 1) rejectInput('CONFLICTING_EXPLICIT_AGES');
    if (view.yearStem && view.yearBranch && THIEN_CAN.indexOf(view.yearStem) % 2 !== (DIA_CHI.indexOf(view.yearBranch) - 1) % 2) rejectInput('CONFLICTING_VIEW_CAN_CHI');
    // A civil year can intersect two lunar years. Validate supplied identities against
    // both supported endpoints without selecting one or filling any missing fields.
    const civilYear = view.year ?? view.date?.year;
    if (civilYear !== undefined && (view.yearStem || view.yearBranch)) {
        const candidates = [convertB3({ day: 1, month: 1, year: civilYear }), convertB3({ day: 31, month: 12, year: civilYear })].filter(c => c.ok).map(c => c.lunar);
        if (!candidates.some(l => l.lunarYear &&(!view.yearStem || view.yearStem === l.canName) &&
            (!view.yearBranch || view.yearBranch === l.chiName))) rejectInput('CONFLICTING_VIEW_CAN_CHI');
    }
    return { opts, view, conventions, pending };
}

/** Validate only facts used by this time boundary; downstream capabilities retain their additional checks. */
function chartProblem(chart, gender) {
    if (!chart?.ok || !object(chart.lunar)) return 'MISSING_NATAL_FACTS';
    const l = chart.lunar;
    if (l.lunarYear === null || l.lunarYear === undefined) return 'MISSING_NATAL_YEAR';
    if (!year(l.lunarYear) || !Number.isInteger(l.canIndex) || l.canIndex < 0 || l.canIndex > 9 ||
        !Number.isInteger(l.chiIndex) || l.chiIndex < 1 || l.chiIndex > 12 ||
        THIEN_CAN[l.canIndex] !== l.canName || DIA_CHI[l.chiIndex] !== l.chiName) return 'INVALID_NATAL_CAN_CHI';
    // Dec 31 probes the calendar's identity for that lunar year, not the person's birth date or age.
    const probe = solarToLunar(31, 12, l.lunarYear);
    if (probe.lunarYear !== l.lunarYear || probe.canIndex !== l.canIndex || probe.chiIndex !== l.chiIndex) return 'CONFLICTING_NATAL_YEAR';
    if (typeof l.isLeapMonth !== 'boolean') return 'MISSING_NATAL_LEAP_FACT';
    if (mapAnnualStarToPalace({ status: 'branch_placed', branch: l.chiName }, chart).palaceMapping !== 'mapped') return 'INVALID_NATAL_LAYOUT';
    const menh = chart.palaces.filter(p => p.isMenh === true);
    if (menh.length !== 1 || menh[0].functionId !== 'menh' || menh[0].id !== chart.menhPalaceId) return 'INVALID_NATAL_MENH';
    if (gender !== undefined && chart.input?.gender != null && gender !== chart.input.gender) return 'CONFLICTING_GENDER';
    return null;
}

function summarize(cap) {
    let status;
    if (cap.status === 'branch_placed' && cap.palaceMapping === 'mapped') status = 'SUPPORTED';
    else if (cap.reason === 'invalid_chart' || cap.palaceMapping === 'invalid_chart') status = 'INVALID_INPUT';
    else if (cap.reason?.includes('not_approved')) status = 'BLOCKED_APPROVAL';
    else if (cap.status === 'blocked') status = 'BLOCKED_SOURCE';
    else if (['missing_view_year_branch', 'missing_explicit_profile_and_nominal_age'].includes(cap.reason)) status = 'INSUFFICIENT_INPUT';
    else status = 'NOT_APPLIED';
    return { ...closed(status, cap.reason ?? null, cap.status), profile: cap.profile ?? null, nominalAge: cap.nominalAge ?? null,
        sourceId: cap.sourceId ?? null, sourcePin: cap.sourcePin ?? null,
        branch: cap.branch ?? null, palaceId: cap.palaceId ?? null, functionId: cap.functionId ?? null,
        heavenlyStem: cap.heavenlyStem ?? null,
        mutagens: (cap.mutagens ?? []).map(({ mutagenId, sourceStarId, palaceId, functionId }) => ({ mutagenId, sourceStarId, palaceId, functionId })) };
}

/** luu_thai_tue delegates entirely to luuThaiTuePosition; only its result is repackaged. Only caller-supplied identity is forwarded. */
function thaiTueCapability(chart, view, conventions) {
    const id = 'luu_thai_tue';
    // A bare civil year cannot fix the branch (it straddles Tet); say so instead of the generic missing-identity reason.
    if (view.year !== undefined && !view.date && !view.yearBranch) return { ...closed('INSUFFICIENT_INPUT', 'CIVIL_YEAR_NOT_ACCEPTED', 'INSUFFICIENT_INPUT', id), evidenceStatus: 'BLOCKED' };
    // TSV-06 exception (documented, deliberate): the standalone pointer keeps INVALID_INPUT, but inside the context an
    // INVALID_INPUT capability makes the whole DTO INVALID_INPUT, and a bare view.year is valid input for the sibling
    // capabilities. So the context reports INSUFFICIENT_INPUT (no year identity) with evidenceStatus BLOCKED (TSV-06).
    const pointerView = {};
    for (const k of ['date', 'yearBranch', 'timezone']) if (present(view, k)) pointerView[k] = view[k];
    const pointerConventions = typeof conventions.yearBoundary === 'string' ? { yearBoundary: conventions.yearBoundary } : {};
    const r = luuThaiTuePosition(chart, { view: pointerView, conventions: pointerConventions });
    return { ...closed(r.status, r.reason, r.status, id), profile: r.profile, branch: r.branch, palaceId: r.palaceId, functionId: r.functionId,
        evidenceStatus: r.evidenceStatus, conventionReasons: [...r.conventionReasons] };
}

const NATAL_UNCERTAIN_REASON = 'NATAL_CALENDAR_BOUNDARY_UNCERTAIN';
const NATAL_CONFLICT_REASON = 'CONFLICTING_NATAL_CALENDAR';
/** Natal calendar certainty under the B3 convention, from the chart's own solar date or propagated calendar metadata: COMPUTED, BOUNDARY_UNCERTAIN or NOT_CHECKED. */
function natalCertainty(chart) {
    const i = chart.input;
    const calendarUncertain = object(chart.calendar)
        && (chart.calendar.certainty === 'BOUNDARY_UNCERTAIN' || chart.calendar.lunarYearUncertain === true);
    if (!object(i) || ![i.day, i.month, i.year].every(Number.isInteger)) {
        return calendarUncertain ? 'BOUNDARY_UNCERTAIN' : 'NOT_CHECKED';
    }
    const c = convertB3({ day: i.day, month: i.month, year: i.year });
    if (!c.ok) return calendarUncertain ? 'BOUNDARY_UNCERTAIN' : 'NOT_CHECKED';
    // The chart's own lunar date must be the B3 conversion of its birth date; a chart cast with another converter changes year stem, Mệnh and Cục.
    const l = chart.lunar;
    if (!object(l) || ['lunarYear', 'lunarMonth', 'lunarDay', 'isLeapMonth'].some(k => l[k] !== c.lunar[k])) return 'CONFLICTING';
    return calendarUncertain ? 'BOUNDARY_UNCERTAIN' : c.calendar.certainty;
}

/** Opt-in classical Đại hạn: runs only for majorPeriod.profile === quanshu-classical-major-v1; never falls back to or from the modern profile. */
function classicalCapability(chart, opts, selected, ageGate, natalCert) {
    const id = 'dai_han_classical';
    if (!selected) return closed('NOT_APPLIED', 'NO_EXPLICIT_CLASSICAL_PROFILE', null, id);
    const requested = { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: opts.majorPeriod.nominalAge };
    const withEvidence = (status, reason, native, extra = {}) => ({ ...closed(status, reason, native, id), ...requested,
        evidenceStatus: status === 'SUPPORTED' ? 'SUPPORTED_WITH_CONVENTION' : status === 'NOT_APPLIED' ? 'BLOCKED' : 'UNRESOLVED', ...extra });
    if (ageGate) return withEvidence('UNSUPPORTED_CONVENTION', ageGate, null);
    if (opts.gender === undefined) return withEvidence('INSUFFICIENT_INPUT', 'MISSING_GENDER', null);
    if (natalCert === 'CONFLICTING') return withEvidence('INVALID_INPUT', NATAL_CONFLICT_REASON, null);
    if (natalCert === 'BOUNDARY_UNCERTAIN') return withEvidence('UNRESOLVED', NATAL_UNCERTAIN_REASON, null);
    const r = classicalMajorCapability(chart, { gender: opts.gender, majorPeriod: opts.majorPeriod });
    if (r.status === 'SUPPORTED_WITH_CONVENTION') return withEvidence('SUPPORTED', null, r.status, { branch: r.branch, palaceId: r.palaceId, functionId: r.functionId,
        sourceId: 'classical-dai-han-spec', sourcePin: '1.0.0', conventionReasons: ['START_AGE_CLASSICAL_IMPLIED', 'START_AGE_FROM_UNVERIFIED_AI_READ', ...(natalCert === 'NOT_CHECKED' ? ['NATAL_CALENDAR_CERTAINTY_NOT_CHECKED'] : [])].sort() });
    if (r.reason === 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT') return withEvidence('UNSUPPORTED_CONVENTION', r.reason, r.status);
    if (r.status === 'NOT_APPLIED') return withEvidence('NOT_APPLIED', r.reason, r.status);
    if (r.reason === 'classical_profile_not_approved') return withEvidence('BLOCKED_APPROVAL', r.reason, r.status);
    return withEvidence('INSUFFICIENT_INPUT', 'MISSING_NATAL_FACTS', r.status);
}

/** Opt-in internal adapter. Existing timeOverlay and public routes never call this automatically. */
export function createFortuneTimeContext(normalizedChart, rawOptions = {}) {
    const dto = empty();
    let parsed, chart;
    try { parsed = parseOptions(rawOptions); }
    catch (error) {
        const code = inputErrors.get(error) ?? 'INVALID_TEMPORAL_OPTIONS';
        return invalid(dto, code);
    }
    try { chart = copyData(normalizedChart, { nodes: 12000, depth: 16 }); }
    catch { return invalid(dto, 'INVALID_NATAL_DATA'); }
    const { opts, view, conventions, pending } = parsed;
    const deriving = conventions.ageConvention === DERIVED_AGE_CONVENTION;
    const problem = chartProblem(chart, opts.gender);
    if (problem) {
        if (!problem.startsWith('MISSING_')) return invalid(dto, problem);
        dto.status = 'INSUFFICIENT_INPUT'; dto.reasons = [problem];
        dto.capabilities = closedAll('INSUFFICIENT_INPUT', problem);
        return finish(dto);
    }
    dto.natal = { ...dto.natal, lunarYear: chart.lunar.lunarYear, birthYearStem: chart.lunar.canName, birthYearBranch: chart.lunar.chiName, origin: 'existing_normalized_chart' };
    dto.view = { year: view.year ?? view.date?.year ?? null, date: view.date ? { ...view.date } : null, lunarYear: null,
        nominalAge: view.nominalAge ?? opts.majorPeriod?.nominalAge ?? opts.minorPeriod?.nominalAge ?? null,
        yearStem: view.yearStem ?? null, yearBranch: view.yearBranch ?? null,
        origin: view.yearBranch || view.yearStem ? 'caller_supplied' : 'not_available', timezone: view.timezone ?? null };
    dto.conventions = { ageConvention: conventions.ageConvention ?? null, yearBoundary: conventions.yearBoundary ?? null, leapMonth: conventions.leapMonth ?? null,
        profiles: { major: opts.majorPeriod?.profile ?? null, minor: opts.minorPeriod?.profile ?? null } };
    dto.provenance.suppliedFields = unique([
        ...Object.keys(view).map(k => `view.${k}`), ...Object.keys(conventions).map(k => `conventions.${k}`),
        ...['gender', 'majorPeriod', 'minorPeriod'].filter(k => present(opts, k))
    ]);
    dto.provenance.ageOrigin = present(view, 'nominalAge') ? 'view.nominalAge' : opts.majorPeriod ? 'majorPeriod.nominalAge' : opts.minorPeriod ? 'minorPeriod.nominalAge' : 'not_supplied';
    if (dto.view.year !== null && dto.view.year < chart.lunar.lunarYear) return invalid(dto, 'VIEW_YEAR_BEFORE_NATAL_YEAR');
    // A9-06: a derived age needs a dated view; a bare civil view.year is never turned into an age.
    if (deriving && !view.date) return invalid(dto, 'DERIVED_AGE_REQUIRES_VIEW_DATE');
    const conventionReasons = [];
    const timezoneOK = view.timezone === VIETNAM_TIMEZONE;
    if (!timezoneOK) conventionReasons.push(view.timezone === undefined ? 'TIMEZONE_UNSPECIFIED' : 'UNSUPPORTED_TIMEZONE');
    if (conventions.ageConvention != null && !['caller_supplied_nominal_age', DERIVED_AGE_CONVENTION].includes(conventions.ageConvention)) conventionReasons.push('UNSUPPORTED_AGE_CONVENTION');
    if (dto.view.nominalAge !== null && !conventions.ageConvention) conventionReasons.push('AGE_CONVENTION_UNSPECIFIED');
    if (conventions.yearBoundary != null && conventions.yearBoundary !== 'lunar_new_year') conventionReasons.push('UNSUPPORTED_YEAR_BOUNDARY');
    if (dto.view.year !== null && !conventions.yearBoundary) conventionReasons.push('YEAR_BOUNDARY_UNSPECIFIED');
    if (conventions.leapMonth != null && conventions.leapMonth !== 'not_applied') conventionReasons.push('UNSUPPORTED_LEAP_MONTH_CONVENTION');
    let dateWindow = null;
    if (view.date && timezoneOK && conventions.yearBoundary === 'lunar_new_year') {
        const conversion = convertB3(view.date);
        if (!conversion.ok) return invalid(dto, 'VIEW_DATE_OUTSIDE_CALENDAR');
        const lunar = conversion.lunar;
        if (lunar.lunarYear < chart.lunar.lunarYear) return invalid(dto, 'VIEW_DATE_BEFORE_NATAL_YEAR');
        const cls = classifyViewDate(view.date);
        if (cls.evidence !== 'SUPPORTED_WITH_CONVENTION') {
            // The date does not fix the lunar year (window date, 1800-1899 or pre-1800). Report no year-derived view field and
            // do not compare caller identities against the converter's candidate year; year-keyed capabilities close below.
            dateWindow = cls;
            dto.view.yearStem = null; dto.view.yearBranch = null; dto.view.origin = 'not_available';
        } else {
            if (view.yearStem && view.yearStem !== lunar.canName || view.yearBranch && view.yearBranch !== lunar.chiName) return invalid(dto, 'CONFLICTING_VIEW_CAN_CHI');
            dto.derived.viewLunarCalendar = { lunarYear: lunar.lunarYear, yearStem: lunar.canName, yearBranch: lunar.chiName, isLeapMonth: lunar.isLeapMonth, origin: 'b3_convention' };
            dto.view.origin = view.yearStem || view.yearBranch ? 'caller_supplied_checked_against_b3_convention' : 'b3_convention';
            dto.view.yearStem ??= lunar.canName; dto.view.yearBranch ??= lunar.chiName; dto.view.lunarYear = lunar.lunarYear;
            dto.provenance.derivedFields = ['derived.viewLunarCalendar', ...(!view.yearStem ? ['view.yearStem'] : []), ...(!view.yearBranch ? ['view.yearBranch'] : [])].sort();
        }
    }
    let derivedAgeReason = null;
    if (deriving) {
        // A derived age is keyed to the view lunar year, so it closes when the date does not fix that year.
        if (!dto.derived.viewLunarCalendar) derivedAgeReason = dateWindow ? dateWindow.reason : 'DERIVED_AGE_REQUIRES_LUNAR_VIEW_YEAR';
        else {
            const { age, reason } = deriveNominalAge({ natalLunarYear: chart.lunar.lunarYear, viewLunarYear: dto.derived.viewLunarCalendar.lunarYear });
            derivedAgeReason = reason;
            if (age !== null) {
                if (dto.view.nominalAge !== null && dto.view.nominalAge !== age) return invalid(dto, 'CONFLICTING_EXPLICIT_AGES');
                dto.derived.age = age; dto.provenance.ageDerivation = DERIVED_AGE_CONVENTION;
                dto.provenance.derivedFields = unique([...dto.provenance.derivedFields, 'derived.age']);
                for (const field of pending) opts[field] = { ...opts[field], nominalAge: age };
            }
        }
    }
    const ageGate = !timezoneOK ? conventionReasons.find(r => r.includes('TIMEZONE')) :
        derivedAgeReason ? derivedAgeReason :
        !['caller_supplied_nominal_age', DERIVED_AGE_CONVENTION].includes(conventions.ageConvention) ? (conventions.ageConvention ? 'UNSUPPORTED_AGE_CONVENTION' : 'AGE_CONVENTION_UNSPECIFIED') :
            conventionReasons.find(r => ['UNSUPPORTED_YEAR_BOUNDARY', 'UNSUPPORTED_LEAP_MONTH_CONVENTION'].includes(r));
    const nativeOptions = { ...(opts.gender === undefined ? {} : { gender: opts.gender }),
        ...(timezoneOK && dto.view.yearBranch ? { viewYearBranch: dto.view.yearBranch } : {}) };
    const classical = isClassicalPeriod(opts.majorPeriod);
    for (const field of ['majorPeriod', 'minorPeriod']) if (opts[field] && !(field === 'majorPeriod' && classical) && !ageGate && opts.gender !== undefined) nativeOptions[field] = opts[field];
    const overlay = timeOverlay(chart, nativeOptions);
    for (const id of V1_CAPABILITIES) dto.capabilities[id] = summarize(overlay.capabilities[id]);
    dto.capabilities.dai_han_label = closed('NOT_APPLIED', 'NATAL_LABEL_IS_NOT_FORTUNE', overlay.capabilities.dai_han_label.status);
    for (const [field, id] of [['majorPeriod', 'dai_han_modern'], ['minorPeriod', 'tieu_han_modern']]) {
        if (field === 'majorPeriod' && classical) dto.capabilities[id] = { ...closed('NOT_APPLIED', 'CLASSICAL_PROFILE_SELECTED', overlay.capabilities[id].status), nativeReason: overlay.capabilities[id].reason ?? null }; // proves the classical period never reached timeOverlay
        else if (!opts[field]) dto.capabilities[id] = closed('NOT_APPLIED', 'NO_EXPLICIT_PERIOD', overlay.capabilities[id].status);
        else if (ageGate || opts.gender === undefined) dto.capabilities[id] = { ...closed(ageGate ? 'UNSUPPORTED_CONVENTION' : 'INSUFFICIENT_INPUT', ageGate ?? 'MISSING_GENDER', overlay.capabilities[id].status), profile: opts[field].profile, nominalAge: opts[field].nominalAge };
    }
    const natalCert = natalCertainty(chart);
    dto.capabilities.dai_han_classical = classicalCapability(chart, opts, classical, ageGate, natalCert);
    // The natal Mệnh, Cục and year stem depend on the natal lunar date: an uncertain natal date cannot support a period.
    if (dateWindow) {
        // Every capability keyed to the view year closes with the date's own status and reason; none is computed from the converter's year.
        for (const id of ['thien_duc', 'nguyet_duc']) dto.capabilities[id] = closed(dateWindow.evidence === 'BLOCKED' ? 'BLOCKED_SOURCE' : 'UNRESOLVED', dateWindow.reason, overlay.capabilities[id].status, id);
    }
    // Natal-layout closure. A chart whose lunar date conflicts with the B3 conversion of its birth date (CONFLICTING) closes every capability that
    // yields a palace from the natal layout; a boundary-uncertain natal date closes the period capabilities (Mệnh, Cục and year stem can change).
    // Closure is UNRESOLVED, never INVALID_INPUT (which would invalidate the whole context), and only for results that would be SUPPORTED.
    // The requested classical profile is the exception (INVALID_INPUT on CONFLICTING, handled in classicalCapability).
    const closeFor = natalCert === 'CONFLICTING' ? ['dai_han_modern', 'tieu_han_modern', 'thien_duc', 'nguyet_duc']
        : natalCert === 'BOUNDARY_UNCERTAIN' ? ['dai_han_modern', 'tieu_han_modern'] : [];
    for (const id of closeFor) {
        const c = dto.capabilities[id];
        if (c.status !== 'SUPPORTED') continue;
        dto.capabilities[id] = { ...closed('UNRESOLVED', natalCert === 'CONFLICTING' ? NATAL_CONFLICT_REASON : NATAL_UNCERTAIN_REASON, c.nativeStatus, id),
            profile: c.profile, nominalAge: c.nominalAge };
    }
    if (natalCert === 'BOUNDARY_UNCERTAIN') {
        // Year-keyed annual stars keep their viewing-year branch placement, while their uncertain natal function mapping fails closed.
        for (const id of ['thien_duc', 'nguyet_duc']) {
            const c = dto.capabilities[id];
            if (c.status !== 'SUPPORTED') continue;
            dto.capabilities[id] = { ...c, functionId: null, reason: NATAL_UNCERTAIN_REASON };
        }
    }
    // One policy per DTO: when the sibling year-keyed capabilities are closed by the context gating (for example no
    // timezone), a branch-only pointer must not stay SUPPORTED. It takes the sibling's status and reason. The standalone
    // luuThaiTuePosition keeps TSV-05 (a caller-supplied branch needs no calendar).
    const thaiTue = thaiTueCapability(chart, view, conventions), sibling = dto.capabilities.thien_duc;
    dto.capabilities.luu_thai_tue = thaiTue.status === 'SUPPORTED' && sibling.status !== 'SUPPORTED'
        ? closed(sibling.status, sibling.reason, thaiTue.nativeStatus, 'luu_thai_tue') : thaiTue;
    if (natalCert === 'CONFLICTING' && dto.capabilities.luu_thai_tue.status === 'SUPPORTED')
        dto.capabilities.luu_thai_tue = closed('UNRESOLVED', NATAL_CONFLICT_REASON, dto.capabilities.luu_thai_tue.nativeStatus, 'luu_thai_tue');
    else if (natalCert === 'BOUNDARY_UNCERTAIN' && dto.capabilities.luu_thai_tue.status === 'SUPPORTED') {
        const cur = dto.capabilities.luu_thai_tue;
        dto.capabilities.luu_thai_tue = {
            ...cur,
            functionId: null,
            evidenceStatus: 'SUPPORTED_WITH_CONVENTION',
            conventionReasons: unique([...(cur.conventionReasons ?? []), NATAL_UNCERTAIN_REASON]),
        };
    }
    if (dto.derived.viewLunarCalendar?.isLeapMonth) dto.capabilities.leap_month_fortune = closed('UNSUPPORTED_CONVENTION', 'NO_APPROVED_LEAP_MONTH_FORTUNE');
    dto.reasons = unique([...conventionReasons, ...(derivedAgeReason ? [derivedAgeReason] : []), ...(dto.view.year === null ? ['MISSING_VIEW_YEAR'] : []),
        ...(opts.gender === undefined && (opts.majorPeriod || opts.minorPeriod) ? ['MISSING_GENDER'] : [])]);
    dto.status = conventionReasons.length ? 'UNSUPPORTED_CONVENTION' : dto.reasons.length ? 'INSUFFICIENT_INPUT' : 'SUPPORTED';
    if (dto.capabilities.dai_han_classical.reason === NATAL_CONFLICT_REASON) return invalid(dto, NATAL_CONFLICT_REASON);
    if (Object.values(dto.capabilities).some(c => c.status === 'INVALID_INPUT')) return invalid(dto, 'INVALID_CAPABILITY_CHART_FACTS');
    return finish(dto);
}

/** Safe logging view: presence/provenance/status only; never natal/view years, age, dates, gender or paths. */
export function timeContextDiagnostics(dto) {
    if (!contexts.has(dto)) return { version: TIME_CONTEXT_VERSION, status: 'INVALID_INPUT', reasons: ['UNTRUSTED_CONTEXT'] };
    return { version: dto.version, status: dto.status, reasons: [...dto.reasons], suppliedFields: [...dto.provenance.suppliedFields],
        derivedFields: [...dto.provenance.derivedFields], profiles: { ...dto.conventions.profiles },
        capabilities: Object.fromEntries(CAPABILITIES.map(id => {
            const cap = dto.capabilities[id];
            const required = cap.reason === 'CONVERTER_RANGE_NOT_VALIDATED' ? 'calendar_range_validation' : ({ BLOCKED_SOURCE: 'source_scoped_formula_evidence', BLOCKED_APPROVAL: 'valid_existing_source_approval_binding',
                UNSUPPORTED_CONVENTION: 'explicit_supported_convention', INSUFFICIENT_INPUT: 'explicit_required_inputs', UNRESOLVED: 'owner_calendar_decision_or_unambiguous_view_date', INVALID_INPUT: 'consistent_valid_inputs' })[cap.status] ?? null;
            return [id, { status: cap.status, reason: cap.reason, required }];
        })),
        calendarDerivation: dto.derived.viewLunarCalendar ? 'b3_convention' : 'not_applied',
        ageDerivation: dto.provenance.ageDerivation, interpretation: null, interpretationPermission: 'separate_approval_required', publicRelease: 'withheld' };
}
