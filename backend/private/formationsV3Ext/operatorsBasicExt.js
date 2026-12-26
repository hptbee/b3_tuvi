// Extended formation AST leaf operators (EXT-01 Thân target resolution, EXT-02..07, EXT-09)
// and prepared extended chart-fact boundary for private Layer-2 formationsV3Ext research/evaluation.
// Pure structural applicability only: zero file I/O, zero network/process access, zero numeric scoring,
// zero prose/interpretation authority, and strict fail-closed governance locks.
import { types } from 'node:util';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi, wrapIndex } from '../../src/engine/starNames.js';
import {
    prepareFormationChart,
    formationChartRecord
} from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { M, N, U, kleeneOr } from '../../src/knowledge/semantics/formationsV3/status.js';
import { snapshotData, ownData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { D3_PROFILE_ORDER } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { D3_CONTRACT, profilePinsProblem, carriersByProfile } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { resolveExtGates } from './operatorsGatedExt.js';

const TU_HOA_SLOT_SET = new Set(TU_HOA_SLOTS);

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return value;
    if (seen.has(value)) return value;
    seen.add(value);
    if (Object.isFrozen(value)) {
        for (const key of Object.keys(value)) {
            const child = value[key];
            if (child && typeof child === 'object' && !Object.isFrozen(child)) deepFreeze(child, seen);
        }
        return value;
    }
    Object.freeze(value);
    for (const key of Object.keys(value)) {
        deepFreeze(value[key], seen);
    }
    return value;
}

export const DEFAULT_SCHOOL_PROFILE_ID = 'vn-tam-hop-default';

export const KNOWN_SCHOOL_PROFILES_V3_EXT = Object.freeze([
    'vn-tam-hop-default',
    'W1_QUANSHU',
    'T1_TAN_BIEN',
    'TRUNG_CHAU',
    'TRUNG_CHAU_LUC',
    'TRUNG_CHAU_VUONG'
]);

export const FORBIDDEN_SCHOOL_PROFILES_V3_EXT = Object.freeze([
    'MODERN_HEURISTIC_DO_NOT_ADOPT'
]);

export const TARGET_IDS_V3_EXT = Object.freeze([
    ...PALACE_FUNCTION_ORDER,
    'than'
]);

export const BASIC_EXT_LEAF_OPS = Object.freeze([
    'sole_major',
    'co_host_any_palace',
    'birth_stem',
    'birth_time',
    'gender',
    'relative_offset_branch',
    'palace_co_residence'
]);

export const ALLOWED_BASIC_EXT_LEAF_KEYS = deepFreeze({
    sole_major: ['op', 'target', 'starId'],
    co_host_any_palace: ['op', 'starIds', 'quantifier', 'branches', 'allowedBranches'],
    birth_stem: ['op', 'stems', 'mode'],
    birth_time: ['op', 'bucket', 'branches', 'boundaryPolicy'],
    gender: ['op', 'allow'],
    relative_offset_branch: ['op', 'target', 'starIds', 'offset', 'quantifier'],
    palace_co_residence: ['op', 'palaceA', 'palaceB']
});

const KNOWN_SCHOOL_PROFILE_SET = new Set(KNOWN_SCHOOL_PROFILES_V3_EXT);
const FORBIDDEN_SCHOOL_PROFILE_SET = new Set(FORBIDDEN_SCHOOL_PROFILES_V3_EXT);
const TARGET_ID_SET = new Set(TARGET_IDS_V3_EXT);
const BASIC_EXT_OP_SET = new Set(BASIC_EXT_LEAF_OPS);

const ALL_CATALOG_STARS = listCatalogStars();
const MAIN_STAR_IDS = Object.freeze(
    ALL_CATALOG_STARS.filter(star => star.category === 'chinh_tinh').map(star => star.starId)
);
const MAIN_STAR_SET = new Set(MAIN_STAR_IDS);
const STAR_BY_ID = new Map(ALL_CATALOG_STARS.map(star => [star.starId, star]));

const CHI_BRANCH_BY_NORM = new Map();
for (let branchId = 1; branchId <= 12; branchId += 1) {
    CHI_BRANCH_BY_NORM.set(normalizeChi(DIA_CHI[branchId].normalize('NFC')), branchId);
}

const CAN_INDEX_BY_NFC = new Map(
    THIEN_CAN.map((stem, idx) => [stem.normalize('NFC'), idx])
);

const REQUEST_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 32,
    keys: 4096,
    string: 65536,
    allowUndefined: true
});

const NODE_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 512,
    depth: 12,
    keys: 64,
    string: 4096,
    allowUndefined: true
});

const UNSAFE_DATA_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const FORBIDDEN_TEMPORAL_TOKENS = new Set([
    'advice', 'bad', 'confidence', 'fortune', 'good', 'meaning', 'netpolarity',
    'pct', 'percent', 'percentage', 'percentages', 'point', 'points', 'polarity',
    'prob', 'probability', 'prose', 'rank', 'ranking', 'ranks', 'rate', 'rates',
    'rating', 'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength',
    'summary', 'text', 'valence', 'weight', 'weighting', 'weights'
]);

const SPOOFED_AUTHORITY_KEYS = new Set([
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'bookVerified',
    'd1BrightnessActive',
    'd2Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd7Adopted',
    'd7TemporalAdopted',
    'editorialRelease',
    'expertVerified',
    'formulaCheckedAgainstSource',
    'interpretationAllowed',
    'promotedToCatalog',
    'proseAllowed',
    'publication',
    'publicExposure',
    'releasePermission',
    'rights',
    'runtimeActivated',
    'sourceAuthentication',
    'sp01MarkerActive',
    'temporalActivation',
    'temporalRuntimeActivated',
    'trustedD2Adopted',
    'trustedSourceEvidence',
    'yearlyFortuneProseEmitted'
]);

const extRecords = new WeakMap();
const trustedInspectionRecords = new WeakMap();
const trustedCharts = new WeakSet();

const fault = (path, code) => Object.freeze({ path, code });

function splitTokens(key) {
    return String(key)
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
}

function hasForbiddenTemporalOrAuthorityKey(key) {
    if (SPOOFED_AUTHORITY_KEYS.has(key) || UNSAFE_DATA_KEYS.has(key)) return true;
    return splitTokens(key).some(tok => FORBIDDEN_TEMPORAL_TOKENS.has(tok));
}

function sanitizeTemporalValue(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(sanitizeTemporalValue);
    const cleaned = {};
    for (const [key, child] of Object.entries(value)) {
        if (child === undefined || hasForbiddenTemporalOrAuthorityKey(key)) continue;
        cleaned[key] = sanitizeTemporalValue(child);
    }
    return cleaned;
}

function extractTemporalContextFact(rawTemporal) {
    if (rawTemporal === undefined || rawTemporal === null) {
        return { status: 'ABSENT', value: null };
    }
    if (!isPlainRecord(rawTemporal)) {
        return { status: 'INVALID', value: null };
    }
    const cleaned = sanitizeTemporalValue(rawTemporal);
    return {
        status: 'VALID',
        value: deepFreeze({
            ...cleaned,
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            publication: 'WITHHELD',
            interpretationAllowed: false
        })
    };
}

function parseStemIndexAssertion(raw) {
    if (raw === null || raw === undefined) return { present: false };
    if (Number.isInteger(raw) && raw >= 0 && raw < THIEN_CAN.length) {
        return { present: true, valid: true, canIndex: raw, stem: THIEN_CAN[raw] };
    }
    return { present: true, valid: false };
}

function parseStemNameAssertion(raw, { emptyIsAbsent = false } = {}) {
    if (raw === null || raw === undefined) return { present: false };
    if (typeof raw === 'string') {
        const trimmed = raw.trim().normalize('NFC');
        if (trimmed.length === 0) {
            return emptyIsAbsent ? { present: false } : { present: true, valid: false };
        }
        const idx = CAN_INDEX_BY_NFC.get(trimmed);
        if (idx !== undefined) {
            return { present: true, valid: true, canIndex: idx, stem: THIEN_CAN[idx] };
        }
        return { present: true, valid: false };
    }
    return { present: true, valid: false };
}

function parseFlexibleStemAssertion(raw, opts) {
    if (raw === null || raw === undefined) return { present: false };
    if (typeof raw === 'number') return parseStemIndexAssertion(raw);
    return parseStemNameAssertion(raw, opts);
}

function extractCalendarCertaintyFact(chart, provenance, birthContext, request) {
    const explicitYearUncertain =
        request?.calendarBoundaryUncertain === true ||
        request?.lunarYearUncertain === true ||
        provenance?.calendarBoundaryUncertain === true ||
        provenance?.lunarYearUncertain === true ||
        birthContext?.calendarBoundaryUncertain === true ||
        birthContext?.lunarYearUncertain === true ||
        chart?.calendarBoundaryUncertain === true ||
        chart?.lunarYearUncertain === true ||
        chart?.lunar?.calendarBoundaryUncertain === true ||
        chart?.lunar?.lunarYearUncertain === true ||
        chart?.lunar?.yearBoundaryUncertain === true;

    if (explicitYearUncertain) {
        return deepFreeze({
            evaluable: false,
            certainty: 'BOUNDARY_UNCERTAIN',
            lunarYearUncertain: true,
            reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        });
    }

    if (chart?.input !== undefined && chart?.input !== null && !isPlainRecord(chart.input)) {
        return deepFreeze({
            evaluable: false,
            certainty: 'NOT_COMPUTED',
            lunarYearUncertain: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED'
        });
    }

    if (isPlainRecord(chart?.input)) {
        const { day, month, year } = chart.input;
        const hasDateInput =
            (day !== undefined && day !== null) ||
            (month !== undefined && month !== null) ||
            (year !== undefined && year !== null);
        if (hasDateInput) {
            if (
                Number.isSafeInteger(year) &&
                Number.isSafeInteger(month) &&
                Number.isSafeInteger(day) &&
                isB3LunarYearUncertain({ year, month, day })
            ) {
                return deepFreeze({
                    evaluable: false,
                    certainty: 'BOUNDARY_UNCERTAIN',
                    lunarYearUncertain: true,
                    reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
                });
            }
            const b3 = convertB3({ year, month, day });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return deepFreeze({
                    evaluable: false,
                    certainty: b3.ok ? b3.calendar.certainty : 'NOT_COMPUTED',
                    lunarYearUncertain: false,
                    reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED'
                });
            }
        }
    }

    if (chart?.calendar !== undefined && chart?.calendar !== null && !isPlainRecord(chart.calendar)) {
        return deepFreeze({
            evaluable: false,
            certainty: 'NOT_COMPUTED',
            lunarYearUncertain: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED'
        });
    }

    if (chart?.calendar?.certainty === 'BOUNDARY_UNCERTAIN') {
        return deepFreeze({
            evaluable: false,
            certainty: 'BOUNDARY_UNCERTAIN',
            lunarYearUncertain: true,
            reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        });
    }

    if (
        (chart?.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED') ||
        (isPlainRecord(chart?.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
        return deepFreeze({
            evaluable: false,
            certainty: 'NOT_COMPUTED',
            lunarYearUncertain: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED'
        });
    }

    return deepFreeze({
        evaluable: true,
        certainty: 'COMPUTED',
        lunarYearUncertain: false,
        reasonCode: null
    });
}

function extractBirthStemFact(chart, provenance, birthContext, request) {
    const chartCanIdx = parseStemIndexAssertion(chart?.lunar?.canIndex);
    const chartCanName = parseStemNameAssertion(chart?.lunar?.canName, { emptyIsAbsent: true });
    const chartCanYear = parseFlexibleStemAssertion(chart?.canYear, { emptyIsAbsent: true });
    const lunarCanYear = parseFlexibleStemAssertion(chart?.lunar?.canYear, { emptyIsAbsent: true });
    const inputCanYear = parseFlexibleStemAssertion(chart?.input?.canYear, { emptyIsAbsent: true });

    const ctxYearStem = parseFlexibleStemAssertion(birthContext?.yearStem);
    const ctxCanYear = parseFlexibleStemAssertion(birthContext?.canYear);
    const ctxCanIdx = parseStemIndexAssertion(birthContext?.canIndex);
    const reqYearStem = parseFlexibleStemAssertion(request?.yearStem);
    const reqCanYear = parseFlexibleStemAssertion(request?.canYear);

    const chartNamedOrCaller = [
        chartCanName, chartCanYear, lunarCanYear, inputCanYear,
        ctxYearStem, ctxCanYear, ctxCanIdx, reqYearStem, reqCanYear
    ].filter(a => a.present);

    const allPresent = [
        ...(chartCanIdx.present ? [chartCanIdx] : []),
        ...chartNamedOrCaller
    ];

    // SEC-F02: cross-check any present stem assertion against convertB3(chart.input).lunar.canIndex
    // whenever solar date input exists (even if chart.lunar.canIndex is absent), blocking forged overrides.
    if (allPresent.length > 0 && isPlainRecord(chart?.input)) {
        const { year, month, day } = chart.input;
        if (Number.isSafeInteger(year) && Number.isSafeInteger(month) && Number.isSafeInteger(day) && !isB3LunarYearUncertain({ year, month, day })) {
            const b3 = convertB3({ year, month, day });
            if (b3.ok && b3.calendar?.certainty === 'COMPUTED' && Number.isInteger(b3.lunar?.canIndex)) {
                allPresent.push(parseStemIndexAssertion(b3.lunar.canIndex));
            }
        }
    }

    const validAssertions = allPresent.filter(a => a.valid);
    const distinctValidIndices = new Set(validAssertions.map(a => a.canIndex));

    // Conflict occurs whenever two valid assertions disagree, OR a valid assertion coexists with
    // a malformed override/label, OR an explicit named/caller stem assertion is malformed while chart facts exist.
    const hasNamedOrCallerInvalid = chartNamedOrCaller.some(a => !a.valid);
    const hasConflict =
        distinctValidIndices.size > 1 ||
        (validAssertions.length > 0 && allPresent.some(a => !a.valid)) ||
        (chartCanIdx.present && hasNamedOrCallerInvalid);

    const calCert = extractCalendarCertaintyFact(chart, provenance, birthContext, request);
    const boundaryUncertain = !calCert.evaluable;

    if (hasConflict) {
        return deepFreeze({
            status: 'CONFLICT',
            stem: null,
            canIndex: null,
            calendarBoundaryUncertain: boundaryUncertain,
            reasonCode: 'BIRTH_STEM_FACT_CONFLICT'
        });
    }

    if (boundaryUncertain) {
        return deepFreeze({
            status: 'UNCERTAIN',
            stem: null,
            canIndex: null,
            calendarBoundaryUncertain: true,
            reasonCode: calCert.reasonCode
        });
    }

    if (validAssertions.length === 0) {
        return deepFreeze({
            status: 'MISSING',
            stem: null,
            canIndex: null,
            calendarBoundaryUncertain: false,
            reasonCode: 'BIRTH_STEM_MISSING'
        });
    }

    const chosen = validAssertions[0];
    return deepFreeze({
        status: 'VALID',
        stem: chosen.stem,
        canIndex: chosen.canIndex,
        calendarBoundaryUncertain: false,
        reasonCode: null
    });
}

function parseChiBranchIndex(raw, { emptyIsAbsent = false } = {}) {
    if (raw === null || raw === undefined) return { present: false };
    if (Number.isInteger(raw) && raw >= 1 && raw <= 12) {
        return { present: true, valid: true, hour: null, hourBranchIndex: raw };
    }
    if (typeof raw === 'string') {
        const trimmed = raw.trim().normalize('NFC');
        if (trimmed.length === 0) {
            return emptyIsAbsent ? { present: false } : { present: true, valid: false };
        }
        const idx = CHI_BRANCH_BY_NORM.get(normalizeChi(trimmed));
        if (idx !== undefined) {
            return { present: true, valid: true, hour: null, hourBranchIndex: idx };
        }
        return { present: true, valid: false };
    }
    return { present: true, valid: false };
}

function parseHourAssertion(raw) {
    if (raw === null || raw === undefined) return { present: false };
    if (Number.isInteger(raw) && raw >= 0 && raw <= 23) {
        return { present: true, valid: true, hour: raw, hourBranchIndex: hourBranchIndex(raw) };
    }
    return { present: true, valid: false };
}

function extractBirthTimeFact(chart, birthContext, request) {
    const assertions = [
        parseHourAssertion(chart?.input?.hour),
        parseChiBranchIndex(chart?.hourBranch, { emptyIsAbsent: true }),
        parseChiBranchIndex(chart?.chiHour, { emptyIsAbsent: true }),
        parseChiBranchIndex(chart?.input?.hourBranch, { emptyIsAbsent: true }),
        parseChiBranchIndex(chart?.input?.chiHour, { emptyIsAbsent: true }),
        parseChiBranchIndex(chart?.lunar?.hourBranch, { emptyIsAbsent: true }),
        parseChiBranchIndex(chart?.lunar?.chiHour, { emptyIsAbsent: true }),
        parseHourAssertion(birthContext?.hour),
        parseChiBranchIndex(birthContext?.hourBranch),
        parseChiBranchIndex(birthContext?.chiHour),
        parseHourAssertion(request?.hour),
        parseChiBranchIndex(request?.hourBranch),
        parseChiBranchIndex(request?.chiHour)
    ].filter(a => a.present);

    const validAssertions = assertions.filter(a => a.valid);
    const distinctBranches = new Set(validAssertions.map(a => a.hourBranchIndex));

    if (distinctBranches.size > 1 || (validAssertions.length > 0 && assertions.some(a => !a.valid))) {
        return deepFreeze({
            status: 'CONFLICT',
            hour: null,
            hourBranchIndex: null,
            hourBranch: null,
            reasonCode: 'BIRTH_TIME_FACT_CONFLICT'
        });
    }

    if (validAssertions.length === 0) {
        return deepFreeze({
            status: 'MISSING',
            hour: null,
            hourBranchIndex: null,
            hourBranch: null,
            reasonCode: 'HOUR_UNKNOWN'
        });
    }

    const hb = validAssertions[0].hourBranchIndex;
    const hourWithVal = validAssertions.find(a => a.hour !== null)?.hour ?? null;
    return deepFreeze({
        status: 'VALID',
        hour: hourWithVal,
        hourBranchIndex: hb,
        hourBranch: DIA_CHI[hb],
        reasonCode: null
    });
}

function parseGenderAssertion(raw, { emptyIsAbsent = false } = {}) {
    if (raw === null || raw === undefined) return { present: false };
    if (emptyIsAbsent && raw === '') return { present: false };
    if (raw === 1 || raw === 'male') {
        return { present: true, valid: true, code: 1, label: 'male' };
    }
    if (raw === -1 || raw === 'female') {
        return { present: true, valid: true, code: -1, label: 'female' };
    }
    return { present: true, valid: false };
}

function extractGenderFact(chart, birthContext, request) {
    const assertions = [
        parseGenderAssertion(chart?.input?.gender, { emptyIsAbsent: true }),
        parseGenderAssertion(chart?.gender, { emptyIsAbsent: true }),
        parseGenderAssertion(birthContext?.gender),
        parseGenderAssertion(request?.gender)
    ].filter(a => a.present);

    const validAssertions = assertions.filter(a => a.valid);
    const distinctCodes = new Set(validAssertions.map(a => a.code));

    if (distinctCodes.size > 1 || (validAssertions.length > 0 && assertions.some(a => !a.valid))) {
        return deepFreeze({
            status: 'CONFLICT',
            code: null,
            label: null,
            reasonCode: 'GENDER_FACT_CONFLICT'
        });
    }

    if (validAssertions.length === 0) {
        return deepFreeze({
            status: 'MISSING',
            code: null,
            label: null,
            reasonCode: 'GENDER_INPUT_MISSING'
        });
    }

    const chosen = validAssertions[0];
    return deepFreeze({
        status: 'VALID',
        code: chosen.code,
        label: chosen.label,
        reasonCode: null
    });
}

function resolveTargetPalaceFromTrustedChart(chart, target) {
    if (typeof target !== 'string' || !TARGET_ID_SET.has(target)) return null;
    const palaces = chart?.palaces;
    if (!Array.isArray(palaces)) return null;
    if (target === 'than') {
        const thans = palaces.filter(p => p && p.isThan === true);
        if (thans.length !== 1) return null;
        if (chart.thanPalaceId != null && String(thans[0].id) !== String(chart.thanPalaceId)) return null;
        return thans[0];
    }
    const matches = palaces.filter(p => p && p.functionId === target);
    if (matches.length !== 1) return null;
    return matches[0];
}

function buildExtFacts(chart, provenance, birthContext, temporalResult, request) {
    const calendarCertainty = extractCalendarCertaintyFact(chart, provenance, birthContext, request);
    const birthStem = extractBirthStemFact(chart, provenance, birthContext, request);
    const birthTime = extractBirthTimeFact(chart, birthContext, request);
    const gender = extractGenderFact(chart, birthContext, request);
    const thanPalace = resolveTargetPalaceFromTrustedChart(chart, 'than');
    return deepFreeze({
        calendarCertainty,
        birthStem,
        birthTime,
        gender,
        thanPalace: thanPalace ?? null,
        thanAnchorReasonCode: thanPalace ? null : 'THAN_ANCHOR_INVALID',
        temporalContext: temporalResult.value,
        temporalContextStatus: temporalResult.status
    });
}

function validateSchoolProfileSelection(requestSnap) {
    const reqHas = Object.hasOwn(requestSnap, 'schoolProfileId') && requestSnap.schoolProfileId !== undefined;
    const provHas = isPlainRecord(requestSnap.provenance)
        && Object.hasOwn(requestSnap.provenance, 'schoolProfileId')
        && requestSnap.provenance.schoolProfileId !== undefined;

    if (!reqHas && !provHas) {
        return { valid: true, schoolProfileId: DEFAULT_SCHOOL_PROFILE_ID };
    }

    const reqProf = reqHas ? requestSnap.schoolProfileId : undefined;
    const provProf = provHas ? requestSnap.provenance.schoolProfileId : undefined;

    if (reqHas && provHas && reqProf !== provProf) {
        return { valid: false, schoolProfileId: null, path: '$.schoolProfileId' };
    }

    const candidate = reqHas ? reqProf : provProf;
    const errPath = reqHas ? '$.schoolProfileId' : '$.provenance.schoolProfileId';
    if (
        typeof candidate !== 'string' ||
        FORBIDDEN_SCHOOL_PROFILE_SET.has(candidate) ||
        !KNOWN_SCHOOL_PROFILE_SET.has(candidate)
    ) {
        return { valid: false, schoolProfileId: null, path: errPath };
    }

    return { valid: true, schoolProfileId: candidate };
}

/**
 * Prepares and validates an extended V3 formation chart handle.
 * Delegates core natal chart invariants to formationsV3 prepareFormationChart so every
 * structural corruption (FACT_CONFLICT, INCOMPLETE_ENGINE_CAST, UNPREPARED_CHART) behaves
 * identically to V1, then validates schoolProfileId and extracts extended chart facts.
 */
export function prepareFormationChartV3Ext(request) {
    const key = Object.freeze({ kind: 'formation-chart-v3-ext' });
    const fail = (errors, schoolProfileId = null) => {
        const frozenErrors = deepFreeze(errors);
        const rec = deepFreeze({
            valid: false,
            errors: frozenErrors,
            v1Handle: null,
            chart: null,
            provenance: null,
            known: () => false,
            markersKnown: false,
            schoolProfileId,
            schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
            extFacts: null,
            temporalContext: null,
            publication: 'WITHHELD',
            interpretationAllowed: false
        });
        extRecords.set(key, rec);
        return deepFreeze({
            valid: false,
            errors: frozenErrors,
            handle: key,
            schoolProfileId,
            publication: 'WITHHELD',
            interpretationAllowed: false
        });
    };

    if (request === undefined) {
        const v1Empty = prepareFormationChart();
        return fail(v1Empty.errors);
    }
    if (!isPlainRecord(request)) {
        return fail([fault('$', 'UNPREPARED_CHART')]);
    }

    // Check provenance descriptor before full snapshot so missing provenance keeps UNPREPARED_CHART
    // even if chart is null, while never invoking any getter or Proxy trap.
    const provProp = ownData(request, 'provenance');
    if (provProp.found && !provProp.data) {
        return fail([fault('$.provenance', 'FACT_CONFLICT')]);
    }

    const snap = snapshotData(request, REQUEST_SNAPSHOT_LIMITS);
    if (!snap.ok) {
        return fail([fault('$', 'FACT_CONFLICT')]);
    }

    const reqVal = snap.value;
    const profileCheck = validateSchoolProfileSelection(reqVal);
    const v1Prepared = prepareFormationChart({
        chart: reqVal.chart,
        provenance: reqVal.provenance
    });

    if (!v1Prepared.valid) {
        const extraErrors = profileCheck.valid
            ? v1Prepared.errors
            : [...v1Prepared.errors, fault(profileCheck.path, 'UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE')];
        return fail(extraErrors, null);
    }

    if (!profileCheck.valid) {
        return fail([fault(profileCheck.path, 'UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE')], null);
    }

    if (reqVal.birthContext !== undefined && reqVal.birthContext !== null && !isPlainRecord(reqVal.birthContext)) {
        return fail([fault('$.birthContext', 'UNPREPARED_CHART')], profileCheck.schoolProfileId);
    }

    const v1Rec = formationChartRecord(v1Prepared.handle);
    if (!v1Rec || !v1Rec.valid) {
        return fail(v1Rec?.errors ?? [fault('$', 'UNPREPARED_CHART')], null);
    }

    // Deep-clone from our plain snapshot to keep complete isolation from V1 and caller references.
    const chartSnap = snapshotData(v1Rec.chart, REQUEST_SNAPSHOT_LIMITS);
    const provSnap = snapshotData(v1Rec.provenance, REQUEST_SNAPSHOT_LIMITS);
    if (!chartSnap.ok || !provSnap.ok) {
        return fail([fault('$', 'FACT_CONFLICT')], null);
    }

    const frozenChart = deepFreeze(chartSnap.value);
    const frozenProvenance = deepFreeze(provSnap.value);
    trustedCharts.add(frozenChart);

    const birthContext = isPlainRecord(reqVal.birthContext) ? reqVal.birthContext : null;
    const temporalResult = extractTemporalContextFact(reqVal.temporalContext);
    const extFacts = buildExtFacts(frozenChart, frozenProvenance, birthContext, temporalResult, reqVal);

    const record = Object.freeze({
        valid: true,
        errors: Object.freeze([]),
        v1Handle: v1Prepared.handle,
        chart: frozenChart,
        provenance: frozenProvenance,
        known: v1Rec.known,
        markersKnown: v1Rec.markersKnown === true,
        schoolProfileId: profileCheck.schoolProfileId,
        schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
        extFacts,
        temporalContext: temporalResult.value,
        publication: 'WITHHELD',
        interpretationAllowed: false
    });
    extRecords.set(key, record);
    trustedInspectionRecords.set(record, record);

    return deepFreeze({
        valid: true,
        errors: [],
        handle: key,
        schoolProfileId: profileCheck.schoolProfileId,
        publication: 'WITHHELD',
        interpretationAllowed: false
    });
}

/**
 * Returns a deep-frozen inspection view of a prepared V3-ext chart handle, or null if invalid/foreign.
 */
export function inspectFormationChartV3Ext(handle) {
    const record = handle && typeof handle === 'object' ? extRecords.get(handle) : null;
    if (!record || !record.valid) return null;
    const view = deepFreeze({
        chart: record.chart,
        provenance: record.provenance,
        schoolProfileId: record.schoolProfileId,
        schoolProfileIsolation: record.schoolProfileIsolation,
        extFacts: record.extFacts,
        temporalContext: record.temporalContext,
        publication: 'WITHHELD',
        interpretationAllowed: false
    });
    trustedInspectionRecords.set(view, record);
    return view;
}

/**
 * Internal state accessor for sibling formationsV3Ext evaluators: returns the frozen record or null.
 */
export function formationChartRecordV3Ext(handle) {
    return handle && typeof handle === 'object' ? extRecords.get(handle) ?? null : null;
}

/**
 * Resolves a target palace across all 12 function palaces plus 'than' (unique isThan === true).
 * Safely handles prepared handles, already-frozen charts, or untrusted chart snapshots without invoking getters/Proxies.
 */
export function resolveTargetPalaceV3Ext(chartOrHandle, target) {
    if (typeof target !== 'string' || !TARGET_ID_SET.has(target)) return null;
    if (!chartOrHandle || typeof chartOrHandle !== 'object' || types.isProxy(chartOrHandle)) return null;

    const extRec = extRecords.get(chartOrHandle) ?? trustedInspectionRecords.get(chartOrHandle);
    if (extRec) {
        if (!extRec.valid) return null;
        return resolveTargetPalaceFromTrustedChart(extRec.chart, target);
    }

    const v1Rec = formationChartRecord(chartOrHandle);
    if (v1Rec) {
        if (!v1Rec.valid) return null;
        const found = resolveTargetPalaceFromTrustedChart(v1Rec.chart, target);
        return found ? deepFreeze(structuredClone(found)) : null;
    }

    if (trustedCharts.has(chartOrHandle)) {
        return resolveTargetPalaceFromTrustedChart(chartOrHandle, target);
    }

    const snap = snapshotData(chartOrHandle, REQUEST_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) return null;
    const found = resolveTargetPalaceFromTrustedChart(snap.value, target);
    return found ? deepFreeze(found) : null;
}

function deriveKnownFn(chart, provenance) {
    const kind = provenance?.kind;
    if (kind === 'ENGINE_CAST') {
        return id => Boolean(chart?.byStarId?.[id]);
    }
    if (kind === 'SYNTHETIC_PARTIAL' && Array.isArray(provenance.castStarIds)) {
        const castSet = new Set(provenance.castStarIds.filter(id => typeof id === 'string'));
        return id => Boolean(chart?.byStarId?.[id]) || castSet.has(id);
    }
    return id => Boolean(chart?.byStarId?.[id]);
}

/**
 * Normalizes `extChartData` passed to leaf evaluators: supports V3-ext handles, V3-ext inspection/record objects,
 * V1 prepareFormationChart handles, V1 formationChartRecord objects, or plain `{ chart, known, provenance, ... }`
 * objects while rejecting Proxies, getters, and FACT_CONFLICT corruptions.
 */
function resolveExtChartContext(extChartData) {
    if (!extChartData || typeof extChartData !== 'object' || types.isProxy(extChartData)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }

    const extRec = extRecords.get(extChartData) ?? trustedInspectionRecords.get(extChartData);
    if (extRec) {
        if (!extRec.valid) {
            return { ok: false, reasonCode: extRec.errors?.[0]?.code ?? 'UNPREPARED_CHART' };
        }
        return {
            ok: true,
            chart: extRec.chart,
            known: extRec.known,
            markersKnown: extRec.markersKnown,
            provenance: extRec.provenance,
            schoolProfileId: extRec.schoolProfileId,
            extFacts: extRec.extFacts
        };
    }

    const v1Rec = formationChartRecord(extChartData);
    if (v1Rec) {
        if (!v1Rec.valid) {
            return { ok: false, reasonCode: v1Rec.errors?.[0]?.code ?? 'UNPREPARED_CHART' };
        }
        const chartSnap = snapshotData(v1Rec.chart, REQUEST_SNAPSHOT_LIMITS);
        const provSnap = snapshotData(v1Rec.provenance, REQUEST_SNAPSHOT_LIMITS);
        if (!chartSnap.ok || !provSnap.ok) {
            return { ok: false, reasonCode: 'FACT_CONFLICT' };
        }
        const frozenChart = deepFreeze(chartSnap.value);
        const frozenProv = deepFreeze(provSnap.value);
        const extFacts = buildExtFacts(frozenChart, frozenProv, null, { status: 'ABSENT', value: null }, null);
        return {
            ok: true,
            chart: frozenChart,
            known: v1Rec.known,
            markersKnown: v1Rec.markersKnown === true,
            provenance: frozenProv,
            schoolProfileId: DEFAULT_SCHOOL_PROFILE_ID,
            extFacts
        };
    }

    if (!isPlainRecord(extChartData)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }

    // Safely inspect own descriptors of raw caller object without triggering getters.
    const ownKeys = Reflect.ownKeys(extChartData);
    for (const k of ownKeys) {
        if (typeof k !== 'string' || UNSAFE_DATA_KEYS.has(k)) {
            return { ok: false, reasonCode: 'FACT_CONFLICT' };
        }
        const desc = Object.getOwnPropertyDescriptor(extChartData, k);
        if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
            return { ok: false, reasonCode: 'FACT_CONFLICT' };
        }
    }

    const kindProp = ownData(extChartData, 'kind');
    if (kindProp.found) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }

    const validFlag = ownData(extChartData, 'valid');
    if (validFlag.found && validFlag.value === false) {
        const errsProp = ownData(extChartData, 'errors');
        const errsSnap = errsProp.found ? snapshotData(errsProp.value, NODE_SNAPSHOT_LIMITS) : { ok: false };
        const firstCode = errsSnap.ok && Array.isArray(errsSnap.value) ? errsSnap.value[0]?.code : null;
        return { ok: false, reasonCode: typeof firstCode === 'string' ? firstCode : 'UNPREPARED_CHART' };
    }

    const chartProp = ownData(extChartData, 'chart');
    if (!chartProp.found || !chartProp.data || !chartProp.value) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }
    const chartSnap = snapshotData(chartProp.value, REQUEST_SNAPSHOT_LIMITS);
    if (!chartSnap.ok || !isPlainRecord(chartSnap.value)) {
        return { ok: false, reasonCode: 'FACT_CONFLICT' };
    }

    const provProp = ownData(extChartData, 'provenance');
    const provSnap = provProp.found && provProp.value !== undefined && provProp.value !== null
        ? snapshotData(provProp.value, NODE_SNAPSHOT_LIMITS)
        : { ok: true, value: null };
    if (!provSnap.ok) {
        return { ok: false, reasonCode: 'FACT_CONFLICT' };
    }

    const ctxProp = ownData(extChartData, 'birthContext');
    const ctxSnap = ctxProp.found && ctxProp.value !== undefined && ctxProp.value !== null
        ? snapshotData(ctxProp.value, NODE_SNAPSHOT_LIMITS)
        : { ok: true, value: null };
    if (!ctxSnap.ok || (ctxSnap.value !== null && !isPlainRecord(ctxSnap.value))) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }

    const schoolProp = ownData(extChartData, 'schoolProfileId');
    if (schoolProp.found && schoolProp.value !== undefined) {
        if (
            typeof schoolProp.value !== 'string' ||
            FORBIDDEN_SCHOOL_PROFILE_SET.has(schoolProp.value) ||
            !KNOWN_SCHOOL_PROFILE_SET.has(schoolProp.value)
        ) {
            return { ok: false, reasonCode: 'UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE' };
        }
    }

    const effectiveProv = isPlainRecord(provSnap.value) && typeof provSnap.value.kind === 'string'
        ? provSnap.value
        : { kind: 'SYNTHETIC_PARTIAL', castStarIds: [] };
    const v1Check = prepareFormationChart({ chart: chartSnap.value, provenance: effectiveProv });
    if (!v1Check.valid) {
        return { ok: false, reasonCode: v1Check.errors[0]?.code ?? 'FACT_CONFLICT' };
    }

    const frozenChart = deepFreeze(chartSnap.value);
    const frozenProv = provSnap.value ? deepFreeze(provSnap.value) : null;

    const knownProp = ownData(extChartData, 'known');
    let knownFn;
    if (knownProp.found && typeof knownProp.value === 'function') {
        const rawKnown = knownProp.value;
        knownFn = id => {
            try { return Boolean(rawKnown(id)); } catch { return false; }
        };
    } else if (isPlainRecord(provSnap.value)) {
        knownFn = deriveKnownFn(frozenChart, frozenProv);
    } else {
        knownFn = formationChartRecord(v1Check.handle).known;
    }

    const tempProp = ownData(extChartData, 'temporalContext');
    const tempSnap = tempProp.found && tempProp.value !== undefined && tempProp.value !== null
        ? snapshotData(tempProp.value, NODE_SNAPSHOT_LIMITS)
        : { ok: true, value: null };
    const temporalResult = tempSnap.ok ? extractTemporalContextFact(tempSnap.value) : { status: 'INVALID', value: null };
    const extFacts = buildExtFacts(frozenChart, frozenProv, ctxSnap.value, temporalResult, null);

    return {
        ok: true,
        chart: frozenChart,
        known: knownFn,
        markersKnown: effectiveProv.kind === 'ENGINE_CAST' || effectiveProv.markersCast === true,
        provenance: frozenProv,
        schoolProfileId: typeof schoolProp.value === 'string' ? schoolProp.value : DEFAULT_SCHOOL_PROFILE_ID,
        extFacts
    };
}

function safePath(path) {
    return typeof path === 'string' && path.length > 0 ? path : '$';
}

function leafResult(status, target, { matched = [], missing = [], blocked = [], reasonCode } = {}) {
    const out = {
        status,
        target: target ?? null,
        matched,
        missing,
        blocked
    };
    if (reasonCode !== undefined) {
        out.reasonCode = reasonCode;
    }
    return deepFreeze(out);
}

function blockedLeafResult(target, pathStr, operand, reasonCode) {
    return leafResult(U, target, {
        blocked: [{ leafPath: pathStr, operand: String(operand), reasonCode }],
        reasonCode
    });
}

function missingTargetResult(target, pathStr) {
    if (target === 'than') {
        return leafResult(U, 'than', {
            missing: [
                { leafPath: pathStr, operand: 'than', reasonCode: 'THAN_ANCHOR_INVALID' },
                { leafPath: pathStr, operand: 'than', reasonCode: 'FUNCTION_PALACE_UNKNOWN' }
            ],
            reasonCode: 'THAN_ANCHOR_INVALID'
        });
    }
    return leafResult(U, target, {
        missing: [{ leafPath: pathStr, operand: target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
        reasonCode: 'FUNCTION_PALACE_UNKNOWN'
    });
}

function snapshotLeafNode(node, expectedOp) {
    const snap = snapshotData(node, NODE_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, operand: expectedOp, reasonCode: 'INVALID_LEAF', target: null };
    }
    const clean = snap.value;
    const rawTarget = typeof clean.target === 'string' && TARGET_ID_SET.has(clean.target) ? clean.target : null;
    if (clean.op !== undefined && clean.op !== expectedOp) {
        return { ok: false, operand: String(clean.op), reasonCode: 'INVALID_LEAF', target: rawTarget };
    }
    const allowed = ALLOWED_BASIC_EXT_LEAF_KEYS[expectedOp];
    for (const k of Object.keys(clean)) {
        if (!allowed.includes(k)) {
            return { ok: false, operand: k, reasonCode: 'INVALID_LEAF_KEY', target: rawTarget };
        }
    }
    return { ok: true, node: clean, target: rawTarget };
}

function placedAtBranches(chart, starId) {
    return (chart.byStarId?.[starId] ?? []).map(hit => Number(hit.palaceId));
}

function resolveTuHoaSlotCarrier(huaSlot, ctx, pathStr, resolvedGates) {
    if (resolvedGates.d3TuHoaActive !== true) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'BLOCKED_OPERAND:tu_hoa', contractId: D3_CONTRACT },
            reasonCode: 'BLOCKED_OPERAND:tu_hoa',
        };
    }
    const pinProblem = profilePinsProblem();
    if (pinProblem !== null) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: pinProblem, contractId: D3_CONTRACT },
            reasonCode: pinProblem,
        };
    }
    const stemFact = ctx?.extFacts?.birthStem;
    if (!stemFact || stemFact.status !== 'VALID' || !Number.isInteger(stemFact.canIndex)) {
        const rc = stemFact?.reasonCode ?? 'BIRTH_STEM_MISSING';
        if (rc === 'BIRTH_STEM_MISSING') {
            return {
                ok: false,
                missing: { leafPath: pathStr, operand: huaSlot, reasonCode: rc },
                reasonCode: rc,
            };
        }
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: rc, contractId: D3_CONTRACT },
            reasonCode: rc,
        };
    }
    const stemIndex = stemFact.canIndex;
    if (resolvedGates.probeVerified === true && resolvedGates.tuHoaProfileId !== null) {
        if (!TU_HOA_PROFILE_IDS.includes(resolvedGates.tuHoaProfileId)) {
            return {
                ok: false,
                blocked: { leafPath: pathStr, operand: resolvedGates.tuHoaProfileId, reasonCode: 'TU_HOA_PROFILE_UNKNOWN', contractId: D3_CONTRACT },
                reasonCode: 'TU_HOA_PROFILE_UNKNOWN',
            };
        }
        return { ok: true, carrierId: tuHoaCarrier(resolvedGates.tuHoaProfileId, stemIndex, huaSlot) };
    }
    let byProfile;
    try {
        byProfile = carriersByProfile(stemIndex, huaSlot);
    } catch {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'TU_HOA_UNASSIGNED_CELL', contractId: D3_CONTRACT },
            reasonCode: 'TU_HOA_UNASSIGNED_CELL',
        };
    }
    const profileCarriers = D3_PROFILE_ORDER.map(pid => byProfile[pid]);
    if (profileCarriers.some(cid => typeof cid !== 'string' || cid.length === 0)) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'TU_HOA_UNASSIGNED_CELL', contractId: D3_CONTRACT },
            reasonCode: 'TU_HOA_UNASSIGNED_CELL',
        };
    }
    const distinctCarriers = [...new Set(profileCarriers)];
    if (distinctCarriers.length > 1) {
        return {
            ok: false,
            blocked: { leafPath: pathStr, operand: huaSlot, reasonCode: 'TU_HOA_PROFILE_DEPENDENT', contractId: D3_CONTRACT },
            reasonCode: 'TU_HOA_PROFILE_DEPENDENT',
        };
    }
    return { ok: true, carrierId: distinctCarriers[0] };
}

function evalStarsQuantifiedInBranches(branches, starIds, quantifier, ctx, target, pathStr, gates = undefined) {
    const { chart, known } = ctx;
    const resolvedGates = resolveExtGates(gates);
    const rows = starIds.map(starId => {
        if (TU_HOA_SLOT_SET.has(starId)) {
            const carrierRes = resolveTuHoaSlotCarrier(starId, ctx, pathStr, resolvedGates);
            if (!carrierRes.ok) {
                return {
                    starId,
                    carrierId: null,
                    hit: false,
                    hitBranch: null,
                    isKnown: false,
                    blocked: carrierRes.blocked ?? null,
                    missing: carrierRes.missing ?? null,
                    reasonCode: carrierRes.reasonCode,
                };
            }
            const carrierId = carrierRes.carrierId;
            const hits = placedAtBranches(chart, carrierId).filter(b => branches.includes(b));
            const carrierKnown = known(carrierId);
            return {
                starId,
                carrierId,
                hit: hits.length > 0,
                hitBranch: hits[0] ?? null,
                isKnown: carrierKnown,
                blocked: null,
                missing: !hits.length && !carrierKnown
                    ? { leafPath: pathStr, operand: carrierId, reasonCode: 'STAR_PLACEMENT_MISSING' }
                    : null,
                reasonCode: !hits.length && !carrierKnown ? 'STAR_PLACEMENT_MISSING' : null,
            };
        }
        const hits = placedAtBranches(chart, starId).filter(b => branches.includes(b));
        const starKnown = known(starId);
        return {
            starId,
            carrierId: null,
            hit: hits.length > 0,
            hitBranch: hits[0] ?? null,
            isKnown: starKnown,
            blocked: null,
            missing: !hits.length && !starKnown
                ? { leafPath: pathStr, operand: starId, reasonCode: 'STAR_PLACEMENT_MISSING' }
                : null,
            reasonCode: !hits.length && !starKnown ? 'STAR_PLACEMENT_MISSING' : null,
        };
    });

    const matched = rows
        .filter(r => r.hit)
        .map(r => ({
            leafPath: pathStr,
            starId: r.carrierId ?? r.starId,
            ...(r.carrierId ? { huaId: r.starId, carrierId: r.carrierId } : {}),
            palaceId: String(r.hitBranch),
            branchId: r.hitBranch,
        }));
    const unresolvedRows = rows.filter(r => !r.hit && !r.isKnown);
    const blocked = unresolvedRows.map(r => r.blocked).filter(Boolean);
    const missing = unresolvedRows.map(r => r.missing).filter(Boolean);

    let status;
    if (quantifier === 'any') {
        status = rows.some(r => r.hit) ? M : unresolvedRows.length > 0 ? U : N;
    } else {
        status = rows.some(r => !r.hit && r.isKnown) ? N : unresolvedRows.length > 0 ? U : M;
    }

    const primaryReason = status === U
        ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'UNRESOLVED')
        : undefined;

    return leafResult(status, target, {
        matched: status === M ? matched : [],
        missing: status === U ? missing : [],
        blocked: status === U ? blocked : [],
        reasonCode: primaryReason,
    });
}

function validateStarIdsList(starIds) {
    if (!Array.isArray(starIds) || starIds.length < 1 || starIds.length > 16) {
        return { ok: false, operand: 'starIds', reasonCode: 'INVALID_STAR_LIST' };
    }
    for (const sid of starIds) {
        if (typeof sid !== 'string' || !STAR_BY_ID.has(sid)) {
            return { ok: false, operand: String(sid), reasonCode: 'UNKNOWN_STAR' };
        }
    }
    return { ok: true };
}

function validateBranchNamesList(branches) {
    if (!Array.isArray(branches) || branches.length === 0) {
        return { ok: false, operand: 'branches', reasonCode: 'INVALID_BRANCHES' };
    }
    const normalized = [];
    for (const b of branches) {
        if (typeof b !== 'string' || b.trim().length === 0) {
            return { ok: false, operand: String(b), reasonCode: 'UNKNOWN_BRANCH' };
        }
        const norm = normalizeChi(b.trim().normalize('NFC'));
        if (!CHI_BRANCH_BY_NORM.has(norm)) {
            return { ok: false, operand: b, reasonCode: 'UNKNOWN_BRANCH' };
        }
        normalized.push(norm);
    }
    return { ok: true, normalized };
}

/**
 * EXT-02 `sole_major`: checks target palace hosts exactly 1 major star equal to `node.starId`.
 */
export function evaluateSoleMajorLeaf(node, extChartData, path = '$') {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'sole_major');
    if (!snap.ok) return blockedLeafResult(snap.target, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    if (typeof clean.target !== 'string' || !TARGET_ID_SET.has(clean.target)) {
        return blockedLeafResult(null, pathStr, clean.target ?? 'target', 'INVALID_TARGET');
    }
    if (typeof clean.starId !== 'string' || !STAR_BY_ID.has(clean.starId)) {
        return blockedLeafResult(clean.target, pathStr, clean.starId ?? 'starId', 'UNKNOWN_STAR');
    }
    if (!MAIN_STAR_SET.has(clean.starId)) {
        return blockedLeafResult(clean.target, pathStr, clean.starId, 'INVALID_MAJOR_STAR');
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(clean.target, pathStr, 'chart', ctx.reasonCode);
    if (ctx.extFacts.calendarCertainty.evaluable === false) {
        return blockedLeafResult(clean.target, pathStr, 'calendar', ctx.extFacts.calendarCertainty.reasonCode);
    }

    const palace = resolveTargetPalaceFromTrustedChart(ctx.chart, clean.target);
    if (!palace) return missingTargetResult(clean.target, pathStr);

    const majors = (palace.stars ?? []).filter(s => s.list === 'major' || s.category === 'chinh_tinh');
    if (majors.some(s => s.starId !== clean.starId)) {
        return leafResult(N, clean.target);
    }
    if (majors.length === 1 && majors[0].starId === clean.starId) {
        if (MAIN_STAR_IDS.every(ctx.known)) {
            return leafResult(M, clean.target, {
                matched: [{ leafPath: pathStr, starId: clean.starId, palaceId: palace.id, branchId: palace.branchId }]
            });
        }
        return leafResult(U, clean.target, {
            missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }],
            reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE'
        });
    }
    if (ctx.known(clean.starId)) {
        return leafResult(N, clean.target);
    }
    return leafResult(U, clean.target, {
        missing: [{ leafPath: pathStr, operand: clean.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
        reasonCode: 'STAR_PLACEMENT_MISSING'
    });
}

/**
 * EXT-03 `co_host_any_palace`: checks whether any candidate palace (all 12 or `branches`/`allowedBranches`)
 * simultaneously hosts all `node.starIds` with Kleene 3-valued tracking.
 */
export function evaluateCoHostAnyPalaceLeaf(node, extChartData, path = '$', gates = undefined) {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'co_host_any_palace');
    if (!snap.ok) return blockedLeafResult(null, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    const starCheck = validateStarIdsList(clean.starIds);
    if (!starCheck.ok) return blockedLeafResult(null, pathStr, starCheck.operand, starCheck.reasonCode);

    const quantifier = clean.quantifier ?? 'all';
    if (quantifier !== 'all' && quantifier !== 'any') {
        return blockedLeafResult(null, pathStr, String(clean.quantifier), 'INVALID_LEAF');
    }

    if (clean.branches !== undefined && clean.allowedBranches !== undefined) {
        const bA = JSON.stringify(clean.branches);
        const bB = JSON.stringify(clean.allowedBranches);
        if (bA !== bB) {
            return blockedLeafResult(null, pathStr, 'allowedBranches', 'INVALID_BRANCHES');
        }
    }

    const rawBranches = clean.branches !== undefined ? clean.branches : clean.allowedBranches;
    let branchFilter = null;
    if (rawBranches !== undefined) {
        const bCheck = validateBranchNamesList(rawBranches);
        if (!bCheck.ok) return blockedLeafResult(null, pathStr, bCheck.operand, bCheck.reasonCode);
        branchFilter = bCheck.normalized;
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(null, pathStr, 'chart', ctx.reasonCode);
    if (ctx.extFacts.calendarCertainty.evaluable === false) {
        return blockedLeafResult(null, pathStr, 'calendar', ctx.extFacts.calendarCertainty.reasonCode);
    }

    const candidates = (ctx.chart.palaces ?? []).filter(
        p => !branchFilter || branchFilter.includes(normalizeChi(p.branchName.normalize('NFC')))
    );
    if (candidates.length === 0) return leafResult(N, null);

    const perPalace = candidates.map(p => {
        const bId = Number(p.branchId);
        return evalStarsQuantifiedInBranches([bId], clean.starIds, quantifier, ctx, null, `${pathStr}@${p.id}`, gates);
    });
    const status = kleeneOr(perPalace.map(r => r.status));
    const unresolvedList = status === U ? perPalace.filter(r => r.status === U) : [];
    const blocked = unresolvedList.flatMap(r => r.blocked ?? []).slice(0, clean.starIds.length);
    const missing = unresolvedList.flatMap(r => r.missing ?? []).slice(0, clean.starIds.length);
    const reasonCode = status === U
        ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? unresolvedList[0]?.reasonCode ?? 'STAR_PLACEMENT_MISSING')
        : undefined;
    return leafResult(status, null, {
        matched: status === M ? perPalace.filter(r => r.status === M).flatMap(r => r.matched) : [],
        missing,
        blocked,
        reasonCode,
    });
}

/**
 * EXT-04 `birth_stem`: evaluates natal lunar year stem membership (`mode: 'include' | 'exclude'`).
 */
export function evaluateBirthStemLeaf(node, extChartData, path = '$') {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'birth_stem');
    if (!snap.ok) return blockedLeafResult(null, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    if (
        !Array.isArray(clean.stems) ||
        clean.stems.length === 0 ||
        !clean.stems.every(s => typeof s === 'string' && CAN_INDEX_BY_NFC.has(s.normalize('NFC')))
    ) {
        return blockedLeafResult(null, pathStr, 'stems', 'INVALID_STEMS');
    }
    if (clean.mode !== 'include' && clean.mode !== 'exclude') {
        return blockedLeafResult(null, pathStr, String(clean.mode ?? 'mode'), 'INVALID_MODE');
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(null, pathStr, 'chart', ctx.reasonCode);

    const bs = ctx.extFacts.birthStem;
    if (bs.status === 'CONFLICT') {
        return leafResult(U, null, {
            blocked: [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: 'BIRTH_STEM_FACT_CONFLICT' }],
            reasonCode: 'BIRTH_STEM_FACT_CONFLICT'
        });
    }
    if (bs.status === 'UNCERTAIN') {
        const uncCode = bs.reasonCode ?? 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
        return leafResult(U, null, {
            missing: [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: uncCode }],
            reasonCode: uncCode
        });
    }
    if (bs.status !== 'VALID' || !bs.stem) {
        return leafResult(U, null, {
            missing: [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: 'BIRTH_STEM_MISSING' }],
            reasonCode: 'BIRTH_STEM_MISSING'
        });
    }

    const canonicalStem = bs.stem;
    const normalizedSet = clean.stems.map(s => THIEN_CAN[CAN_INDEX_BY_NFC.get(s.normalize('NFC'))]);
    const inSet = normalizedSet.includes(canonicalStem);
    const pass = clean.mode === 'exclude' ? !inSet : inSet;
    return leafResult(
        pass ? M : N,
        null,
        pass ? { matched: [{ leafPath: pathStr, stem: canonicalStem }] } : {}
    );
}

/**
 * EXT-05 `birth_time`: evaluates birth hour branch against `branches` or `bucket` (`DAY` | `NIGHT`)
 * under `boundaryPolicy: 'MAO_THAN_CIVIL' | 'DN_AGREE_STRICT'`.
 */
export function evaluateBirthTimeLeaf(node, extChartData, path = '$') {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'birth_time');
    if (!snap.ok) return blockedLeafResult(null, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    if (clean.bucket === undefined && clean.branches === undefined) {
        return blockedLeafResult(null, pathStr, 'birth_time', 'INVALID_BIRTH_TIME');
    }
    if (clean.bucket !== undefined && clean.bucket !== 'DAY' && clean.bucket !== 'NIGHT') {
        return blockedLeafResult(null, pathStr, String(clean.bucket), 'INVALID_BUCKET');
    }
    if (
        clean.boundaryPolicy !== undefined &&
        clean.boundaryPolicy !== 'MAO_THAN_CIVIL' &&
        clean.boundaryPolicy !== 'DN_AGREE_STRICT'
    ) {
        return blockedLeafResult(null, pathStr, String(clean.boundaryPolicy), 'INVALID_POLICY');
    }

    let normalizedBranches = null;
    if (clean.branches !== undefined) {
        const bCheck = validateBranchNamesList(clean.branches);
        if (!bCheck.ok) return blockedLeafResult(null, pathStr, bCheck.operand, bCheck.reasonCode);
        normalizedBranches = bCheck.normalized;
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(null, pathStr, 'chart', ctx.reasonCode);
    if (ctx.extFacts.calendarCertainty.evaluable === false) {
        return blockedLeafResult(null, pathStr, 'calendar', ctx.extFacts.calendarCertainty.reasonCode);
    }

    const bt = ctx.extFacts.birthTime;
    if (bt.status === 'CONFLICT') {
        return leafResult(U, null, {
            blocked: [{ leafPath: pathStr, operand: 'birth_time', reasonCode: 'BIRTH_TIME_FACT_CONFLICT' }],
            reasonCode: 'BIRTH_TIME_FACT_CONFLICT'
        });
    }
    if (bt.status !== 'VALID' || !Number.isInteger(bt.hourBranchIndex)) {
        return leafResult(U, null, {
            missing: [{ leafPath: pathStr, operand: 'birth_time', reasonCode: 'HOUR_UNKNOWN' }],
            reasonCode: 'HOUR_UNKNOWN'
        });
    }

    const hb = bt.hourBranchIndex;
    const hbName = bt.hourBranch;

    if (normalizedBranches !== null) {
        const branchHit = normalizedBranches.includes(normalizeChi(hbName));
        if (clean.bucket === undefined) {
            return leafResult(
                branchHit ? M : N,
                null,
                branchHit ? { matched: [{ leafPath: pathStr, hourBranch: hbName }] } : {}
            );
        }
        if (!branchHit) {
            return leafResult(N, null);
        }
    }

    const policy = clean.boundaryPolicy ?? 'MAO_THAN_CIVIL';
    if (policy === 'DN_AGREE_STRICT') {
        // Under DN-AGREE/1, only Tý (1 -> NIGHT) and Ngọ (7 -> DAY) decide; all other 10 branches
        // (including Mão=4 and Dậu=10 twilight boundaries) fail closed with DN_BOUNDARY_OPEN.
        if (hb !== 1 && hb !== 7) {
            return leafResult(U, null, {
                blocked: [{ leafPath: pathStr, operand: hbName, reasonCode: 'DN_BOUNDARY_OPEN' }],
                reasonCode: 'DN_BOUNDARY_OPEN'
            });
        }
        const actual = hb === 7 ? 'DAY' : 'NIGHT';
        const hit = actual === clean.bucket;
        return leafResult(
            hit ? M : N,
            null,
            hit ? { matched: [{ leafPath: pathStr, bucket: actual, hourBranch: hbName }] } : {}
        );
    }

    const actual = hb >= 4 && hb <= 9 ? 'DAY' : 'NIGHT';
    const hit = actual === clean.bucket;
    return leafResult(
        hit ? M : N,
        null,
        hit ? { matched: [{ leafPath: pathStr, bucket: actual, hourBranch: hbName }] } : {}
    );
}

/**
 * EXT-06 `gender`: evaluates natal gender (`allow: 'male' | 'female'`).
 */
export function evaluateGenderLeaf(node, extChartData, path = '$') {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'gender');
    if (!snap.ok) return blockedLeafResult(null, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    if (clean.allow !== 'male' && clean.allow !== 'female') {
        return blockedLeafResult(null, pathStr, String(clean.allow ?? 'allow'), 'INVALID_GENDER');
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(null, pathStr, 'chart', ctx.reasonCode);
    if (ctx.extFacts.calendarCertainty.evaluable === false) {
        return blockedLeafResult(null, pathStr, 'calendar', ctx.extFacts.calendarCertainty.reasonCode);
    }

    const gf = ctx.extFacts.gender;
    if (gf.status === 'CONFLICT') {
        return leafResult(U, null, {
            blocked: [{ leafPath: pathStr, operand: 'gender', reasonCode: 'GENDER_FACT_CONFLICT' }],
            reasonCode: 'GENDER_FACT_CONFLICT'
        });
    }
    if (gf.status !== 'VALID' || (gf.code !== 1 && gf.code !== -1)) {
        return leafResult(U, null, {
            missing: [{ leafPath: pathStr, operand: 'gender', reasonCode: 'GENDER_INPUT_MISSING' }],
            reasonCode: 'GENDER_INPUT_MISSING'
        });
    }

    const expected = clean.allow === 'male' ? 1 : -1;
    const hit = gf.code === expected;
    return leafResult(
        hit ? M : N,
        null,
        hit ? { matched: [{ leafPath: pathStr, gender: gf.code }] } : {}
    );
}

/**
 * EXT-07 `relative_offset_branch`: checks `starIds` on `wrapIndex(Number(palace.branchId) + node.offset)`
 * for integer `offset` in `-11..11` with Kleene 3-valued tracking.
 */
export function evaluateRelativeOffsetBranchLeaf(node, extChartData, path = '$', gates = undefined) {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'relative_offset_branch');
    if (!snap.ok) return blockedLeafResult(snap.target, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    if (typeof clean.target !== 'string' || !TARGET_ID_SET.has(clean.target)) {
        return blockedLeafResult(null, pathStr, clean.target ?? 'target', 'INVALID_TARGET');
    }
    if (!Number.isInteger(clean.offset) || clean.offset < -11 || clean.offset > 11) {
        return blockedLeafResult(clean.target, pathStr, String(clean.offset), 'INVALID_OFFSET');
    }
    const starCheck = validateStarIdsList(clean.starIds);
    if (!starCheck.ok) return blockedLeafResult(clean.target, pathStr, starCheck.operand, starCheck.reasonCode);

    const quantifier = clean.quantifier ?? (clean.starIds.length > 1 ? 'any' : 'all');
    if (quantifier !== 'all' && quantifier !== 'any') {
        return blockedLeafResult(clean.target, pathStr, String(clean.quantifier), 'INVALID_LEAF');
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(clean.target, pathStr, 'chart', ctx.reasonCode);
    if (ctx.extFacts.calendarCertainty.evaluable === false) {
        return blockedLeafResult(clean.target, pathStr, 'calendar', ctx.extFacts.calendarCertainty.reasonCode);
    }

    const palace = resolveTargetPalaceFromTrustedChart(ctx.chart, clean.target);
    if (!palace) return missingTargetResult(clean.target, pathStr);

    const targetBranch = wrapIndex(Number(palace.branchId) + clean.offset);
    return evalStarsQuantifiedInBranches([targetBranch], clean.starIds, quantifier, ctx, clean.target, pathStr, gates);
}

/**
 * EXT-09 `palace_co_residence`: compares the resolved branch of `palaceA` vs `palaceB`
 * (e.g. `'than'` vs `'menh'` / `'quan_loc'`), failing closed to UNRESOLVED if either cannot be uniquely resolved.
 */
export function evaluatePalaceCoResidenceLeaf(node, extChartData, path = '$') {
    const pathStr = safePath(path);
    const snap = snapshotLeafNode(node, 'palace_co_residence');
    if (!snap.ok) return blockedLeafResult(null, pathStr, snap.operand, snap.reasonCode);
    const clean = snap.node;

    if (
        typeof clean.palaceA !== 'string' ||
        typeof clean.palaceB !== 'string' ||
        !TARGET_ID_SET.has(clean.palaceA) ||
        !TARGET_ID_SET.has(clean.palaceB)
    ) {
        return blockedLeafResult(null, pathStr, 'palace_co_residence', 'INVALID_TARGET');
    }

    const ctx = resolveExtChartContext(extChartData);
    if (!ctx.ok) return blockedLeafResult(clean.palaceA, pathStr, 'chart', ctx.reasonCode);
    if (ctx.extFacts.calendarCertainty.evaluable === false) {
        return blockedLeafResult(clean.palaceA, pathStr, 'calendar', ctx.extFacts.calendarCertainty.reasonCode);
    }

    const pA = resolveTargetPalaceFromTrustedChart(ctx.chart, clean.palaceA);
    const pB = resolveTargetPalaceFromTrustedChart(ctx.chart, clean.palaceB);
    if (!pA || !pB) {
        const missingTargets = [];
        if (!pA) missingTargets.push(clean.palaceA);
        if (!pB && clean.palaceB !== clean.palaceA) missingTargets.push(clean.palaceB);

        const missingEntries = [];
        for (const mt of missingTargets) {
            if (mt === 'than') {
                missingEntries.push({ leafPath: pathStr, operand: 'than', reasonCode: 'THAN_ANCHOR_INVALID' });
                missingEntries.push({ leafPath: pathStr, operand: 'than', reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
            } else {
                missingEntries.push({ leafPath: pathStr, operand: mt, reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
            }
        }
        const primaryMissing = !pA ? clean.palaceA : clean.palaceB;
        const primaryCode = primaryMissing === 'than' ? 'THAN_ANCHOR_INVALID' : 'FUNCTION_PALACE_UNKNOWN';
        return leafResult(U, primaryMissing, {
            missing: missingEntries,
            reasonCode: primaryCode
        });
    }

    const same = Number(pA.branchId) === Number(pB.branchId);
    return leafResult(
        same ? M : N,
        clean.palaceA,
        same ? { matched: [{ leafPath: pathStr, palaceA: clean.palaceA, palaceB: clean.palaceB, branchId: Number(pA.branchId) }] } : {}
    );
}

/**
 * Pure dispatcher routing all 7 basic V3-ext leaf operators (`EXT-02..07`, `EXT-09`).
 */
export function evaluateBasicExtLeaf(node, extChartData, path = '$', gates = undefined) {
    const pathStr = safePath(path);
    const snap = snapshotData(node, NODE_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return blockedLeafResult(null, pathStr, 'node', 'INVALID_LEAF');
    }
    const clean = snap.value;
    const rawTarget = typeof clean.target === 'string' && TARGET_ID_SET.has(clean.target) ? clean.target : null;
    if (typeof clean.op !== 'string' || !BASIC_EXT_OP_SET.has(clean.op)) {
        return blockedLeafResult(rawTarget, pathStr, String(clean.op ?? 'op'), 'INVALID_LEAF');
    }

    switch (clean.op) {
        case 'sole_major':
            return evaluateSoleMajorLeaf(clean, extChartData, pathStr);
        case 'co_host_any_palace':
            return evaluateCoHostAnyPalaceLeaf(clean, extChartData, pathStr, gates);
        case 'birth_stem':
            return evaluateBirthStemLeaf(clean, extChartData, pathStr);
        case 'birth_time':
            return evaluateBirthTimeLeaf(clean, extChartData, pathStr);
        case 'gender':
            return evaluateGenderLeaf(clean, extChartData, pathStr);
        case 'relative_offset_branch':
            return evaluateRelativeOffsetBranchLeaf(clean, extChartData, pathStr, gates);
        case 'palace_co_residence':
            return evaluatePalaceCoResidenceLeaf(clean, extChartData, pathStr);
        default:
            return blockedLeafResult(rawTarget, pathStr, String(clean.op), 'INVALID_LEAF');
    }
}
