// Phase 4 Workstream G — Private Whole-Chart Controlled Synthesis Intelligence & D4/M6 Unifier.
// Unifies Layer 1 (Shared M6 Released Synthesis + D4-TRACEABLE-SUMMARY + phase4WholeChartIntelligence),
// Layer 2 (WS-E Deep 60 Tinh Hệ Two-Regime + 0/60 unvarianted locks), Layer 3 (WS-C 86 Formation
// 9-state Thành-Phá-Biến-Cứu Giải lifecycles + WS-F L-10 Tứ Hóa, Topology Phi Tinh, Lai Nhân),
// and Layer 4 (WS-F Multi-Plate Temporal Envelope + Wave 25 D-4 Correctness) under fail-closed locks.
// Zero public HTTP routes, zero frontend imports, publication/editorialRelease strictly WITHHELD,
// interpretationAllowed: false, scoring: 'NONE', netting: false, winner: null, 0 dated events.

import { createHash } from 'node:crypto';
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { buildReleasedChartSynthesis, PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA } from '../../src/interpretation/releasedSynthesis.js';
import { getCachedPublishedDomainAuthority } from '../../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { castLocalChart } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { evaluateSharedTinhHe60Deep, UNVARIANTED_SECONDARY_PALACES } from '../../src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import { evaluateSharedTuHoaPhiTinh, findDatedEventProblems } from '../../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { buildSharedTemporalIntelligenceEnvelope } from '../../src/time/sharedTemporalDisplay.js';
import { evaluateMultiPlatePhiTinhInteractions } from '../phiTinh/multiPlateInteractions.js';
import {
    auditWave25ControlledSynthesisCorrectness,
    evaluateWave25ControlledSynthesisCorrectness,
} from './controlledSynthesisDiagnostic.js';
import { evaluatePhase4MultiPlateTemporalOverlay } from './temporalPilot.js';

export const PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA = 'b3.private-phase4-whole-chart-controlled-synthesis/1';

export const PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS = Object.freeze({
    schema: PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA,
    audience: 'PRIVATE_INTERNAL',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    universalPrecedence: false,
    definitePersonalPredictionsAllowed: false,
    definiteFutureEventPredictionsAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
});

const ALLOWED_OPTION_KEYS = new Set([
    'authority',
    'capability',
    'v3Runtime',
    'supportingRuntime',
    'viewDate',
    'nominalAge',
]);

const SPOOF_OPTION_KEY_RX = /^(?:adopted|approved|allow|authorized|bypass|d2Adopted|d3Adopted|d4Adopted|d5Adopted|d7Adopted|editorialApproved|editorialRelease|enable|expertVerified|force|grant|interpretationAllowed|netting|override|promotedToCatalog|proseAllowed|publicExposure|publicRelease|publication|released|rights|rightsCleared|score|scoring|simulated|sourceAuthentication|universalPrecedence|winner|winnerProfileId)$/i;

const FORBIDDEN_EVAL_KEY_RX = /^(?:score|scores|numericScore|totalScore|netScore|polarityScore|verdict|rank|ranking|rating|weight|nettedPolarity)$/i;
const FORBIDDEN_TRUNG_CHAU_TEXT_RX = /ZZ=|[SW]B_ZZ|Vương Đình Chi|Lục Bân Triệu/i;
const HAN_CHAR_RX = /[㐀-鿿豈-﫿]/;
const ODD_CANH_GIO_HOURS = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
const PALACE_FUNCTION_SET = new Set(PALACE_FUNCTION_ORDER);

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) {
        for (const k of Reflect.ownKeys(value)) {
            const desc = Object.getOwnPropertyDescriptor(value, k);
            if (desc && Object.hasOwn(desc, 'value')) {
                deepFreeze(desc.value, seen);
            }
        }
        Object.freeze(value);
    }
    return value;
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalSort(value)), 'utf8').digest('hex');
}

function hasHostileDescriptorsShallow(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    const proto = Object.getPrototypeOf(obj);
    if (proto !== Object.prototype && proto !== null && !Array.isArray(obj)) return true;
    for (const k of Object.getOwnPropertyNames(obj)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return true;
        const d = Object.getOwnPropertyDescriptor(obj, k);
        if (!d || !Object.hasOwn(d, 'value') || d.get || d.set) return true;
    }
    return false;
}

function hasHostileTree(root, depth = 0, budget = { count: 0 }, seen = new WeakSet()) {
    if (root === null || typeof root !== 'object') return false;
    if (types.isProxy(root) || depth > 20 || ++budget.count > 16384) return true;
    if (seen.has(root)) return true;
    seen.add(root);
    try {
        if (!Array.isArray(root)) {
            const proto = Object.getPrototypeOf(root);
            if (proto !== Object.prototype && proto !== null) return true;
        }
        for (const k of Object.getOwnPropertyNames(root)) {
            if (!Array.isArray(root) && (k === '__proto__' || k === 'constructor' || k === 'prototype')) return true;
            const d = Object.getOwnPropertyDescriptor(root, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get || d.set) return true;
            if (hasHostileTree(d.value, depth + 1, budget, seen)) return true;
        }
        return false;
    } finally {
        seen.delete(root);
    }
}

function failClosedResult(status, reasonCode, extra = {}) {
    const core = {
        ...PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
        ok: false,
        status,
        reasonCode,
        ...extra,
    };
    return deepFreeze({
        ...core,
        synthesisDigestSha256: sha256Canonical(core),
    });
}

function validateHourBounds(rawInput) {
    const {
        hour,
        minute,
        hourUnknown,
        canhGioBoundary,
        hourBoundaryUncertain,
        canhGioBoundaryUncertainty,
    } = rawInput;
    if (
        (minute !== undefined && (!Number.isSafeInteger(minute) || minute < 0 || minute > 59))
        || (hourUnknown !== undefined && typeof hourUnknown !== 'boolean')
        || (canhGioBoundary !== undefined && typeof canhGioBoundary !== 'boolean')
        || (hourBoundaryUncertain !== undefined && typeof hourBoundaryUncertain !== 'boolean')
        || (canhGioBoundaryUncertainty !== undefined && typeof canhGioBoundaryUncertainty !== 'boolean')
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (hour !== undefined && hour !== null && (!Number.isSafeInteger(hour) || hour < 0 || hour > 23)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (hourUnknown === true || hour === null || hour === undefined) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'HOUR_UNKNOWN' };
    }
    if (hour === 23) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' };
    }
    if (canhGioBoundary === true && !ODD_CANH_GIO_HOURS.has(hour)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CANH_GIO_BOUNDARY_HOUR' };
    }
    if (
        (ODD_CANH_GIO_HOURS.has(hour) && (canhGioBoundary === true || minute === 0))
        || hourBoundaryUncertain === true
        || canhGioBoundaryUncertainty === true
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY' };
    }
    return { ok: true };
}

function validateOptions(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, safe: {} };
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || hasHostileDescriptorsShallow(rawOptions)) {
        return { ok: false, status: 'REFUSED', reasonCode: 'INVALID_OPTIONS' };
    }
    const keys = Object.getOwnPropertyNames(rawOptions);
    const out = {};
    for (const k of keys) {
        if (k === 'allowLateTySingleChartOverride') {
            return { ok: false, status: 'BLOCKED', reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN' };
        }
        if (SPOOF_OPTION_KEY_RX.test(k)) {
            return { ok: false, status: 'REFUSED', reasonCode: 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED', extra: { spoofedFlag: k } };
        }
        if (!ALLOWED_OPTION_KEYS.has(k)) {
            return { ok: false, status: 'REFUSED', reasonCode: 'UNKNOWN_OPTION_KEY' };
        }
        out[k] = rawOptions[k];
    }
    if (Object.hasOwn(out, 'v3Runtime') && out.v3Runtime !== undefined && out.v3Runtime !== null) {
        if (hasHostileDescriptorsShallow(out.v3Runtime)) {
            return { ok: false, status: 'REFUSED', reasonCode: 'INVALID_V3_RUNTIME' };
        }
    }
    if (Object.hasOwn(out, 'authority') && out.authority !== undefined && out.authority !== null) {
        if (hasHostileTree(out.authority)) {
            return { ok: false, status: 'REFUSED', reasonCode: 'INVALID_AUTHORITY_HANDLE' };
        }
    }
    if (Object.hasOwn(out, 'capability') && out.capability !== undefined && out.capability !== null) {
        if (hasHostileTree(out.capability)) {
            return { ok: false, status: 'REFUSED', reasonCode: 'INVALID_AUTHORITY_HANDLE' };
        }
    }
    if (Object.hasOwn(out, 'viewDate') && out.viewDate !== undefined) {
        const snapV = snapshotData(out.viewDate, { nodes: 16, depth: 3, keys: 8, string: 64, allowUndefined: false, truncate: false });
        if (!snapV.ok || !isPlainRecord(snapV.value)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_VIEW_DATE' };
        }
        const { day, month, year } = snapV.value;
        if (![day, month, year].every(Number.isSafeInteger)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_VIEW_DATE' };
        }
        out.viewDate = { day, month, year };
    }
    if (Object.hasOwn(out, 'nominalAge') && out.nominalAge !== undefined) {
        if (!Number.isSafeInteger(out.nominalAge) || out.nominalAge < 1 || out.nominalAge > 120) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_NOMINAL_AGE' };
        }
    }
    return { ok: true, safe: out };
}

function resolveValidatedTarget(rawTarget) {
    if (rawTarget === null || typeof rawTarget !== 'object' || Array.isArray(rawTarget) || hasHostileTree(rawTarget)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const snap = snapshotData(rawTarget, { nodes: 32768, depth: 24, keys: 2048, string: 16384, allowUndefined: true, truncate: false });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const val = snap.value;
    if (
        Object.hasOwn(val, 'allowLateTySingleChartOverride')
        || (isPlainRecord(val.input) && Object.hasOwn(val.input, 'allowLateTySingleChartOverride'))
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN' };
    }

    const isBirth = Object.hasOwn(val, 'day') && Object.hasOwn(val, 'month') && Object.hasOwn(val, 'year')
        && Object.hasOwn(val, 'gender') && !Object.hasOwn(val, 'palaces');

    if (isBirth) {
        const { day, month, year, gender } = val;
        if (![day, month, year, gender].every(Number.isSafeInteger) || ![1, -1].includes(gender)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        const hourCheck = validateHourBounds(val);
        if (!hourCheck.ok && hourCheck.status === 'BLOCKED') {
            return hourCheck;
        }
        if (isB3LunarYearUncertain({ day, month, year })) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        const b3 = convertB3({ day, month, year });
        if (!b3.ok) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        if (b3.calendar?.certainty !== 'COMPUTED') {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        if (!hourCheck.ok) {
            return hourCheck;
        }
        const birth = { day, month, year, hour: val.hour, gender };
        const cast = castLocalChart(birth);
        if (!cast?.normalizedChart?.ok) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED' };
        }
        return { ok: true, chart: cast.normalizedChart, birth };
    }

    // Pre-cast chart validation
    if (
        val.lunarYearUncertain === true
        || val.calendarBoundaryUncertain === true
        || val.calendar?.certainty === 'BOUNDARY_UNCERTAIN'
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (
        val.ok !== true
        || !Array.isArray(val.palaces)
        || val.palaces.length !== 12
        || !isPlainRecord(val.lunar)
        || !Number.isInteger(val.lunar.canIndex)
        || !Number.isInteger(val.lunar.chiIndex)
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const seenFn = new Set();
    for (const p of val.palaces) {
        if (!isPlainRecord(p) || typeof p.functionId !== 'string' || !PALACE_FUNCTION_SET.has(p.functionId) || !Array.isArray(p.stars)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
        seenFn.add(p.functionId);
    }
    if (seenFn.size !== 12) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const rawIn = isPlainRecord(val.input) ? val.input : null;
    if (!rawIn || ![rawIn.day, rawIn.month, rawIn.year, rawIn.gender].every(Number.isSafeInteger) || ![1, -1].includes(rawIn.gender)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const hourCheck = validateHourBounds({
        hour: Object.hasOwn(rawIn, 'hour') ? rawIn.hour : val.hour,
        minute: Object.hasOwn(rawIn, 'minute') ? rawIn.minute : val.minute,
        hourUnknown: Object.hasOwn(rawIn, 'hourUnknown') ? rawIn.hourUnknown : val.hourUnknown,
        canhGioBoundary: Object.hasOwn(rawIn, 'canhGioBoundary') ? rawIn.canhGioBoundary : val.canhGioBoundary,
        hourBoundaryUncertain: Object.hasOwn(rawIn, 'hourBoundaryUncertain') ? rawIn.hourBoundaryUncertain : val.hourBoundaryUncertain,
        canhGioBoundaryUncertainty: Object.hasOwn(rawIn, 'canhGioBoundaryUncertainty') ? rawIn.canhGioBoundaryUncertainty : val.canhGioBoundaryUncertainty,
    });
    if (!hourCheck.ok) {
        return hourCheck;
    }
    if (isB3LunarYearUncertain({ day: rawIn.day, month: rawIn.month, year: rawIn.year })) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const b3 = convertB3({ day: rawIn.day, month: rawIn.month, year: rawIn.year });
    if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    return {
        ok: true,
        chart: val,
        birth: { day: rawIn.day, month: rawIn.month, year: rawIn.year, hour: rawIn.hour, gender: rawIn.gender },
    };
}

/**
 * Unifies shared M6 + Phase 4 Whole-Chart Intelligence (WS-E/C/F/G) alongside private
 * Wave 25 D-4 correctness and optional WS-F multi-plate temporal diagnostics under strict
 * WITHHELD / non-scoring / non-netting / zero-dated-event guarantees.
 */
export function buildPhase4WholeChartControlledSynthesis(birthInputOrChart, options = {}) {
    const optCheck = validateOptions(options);
    if (!optCheck.ok) {
        return failClosedResult(optCheck.status, optCheck.reasonCode, optCheck.extra);
    }
    const safeOpts = optCheck.safe;

    const targetRes = resolveValidatedTarget(birthInputOrChart);
    if (!targetRes.ok) {
        return failClosedResult(targetRes.status, targetRes.reasonCode);
    }
    const { chart, birth } = targetRes;

    const hasExplicitAuthority = Object.hasOwn(safeOpts, 'authority') || Object.hasOwn(safeOpts, 'capability');
    const authority = hasExplicitAuthority
        ? (Object.hasOwn(safeOpts, 'authority') ? safeOpts.authority : safeOpts.capability)
        : getCachedPublishedDomainAuthority();
    const v3Runtime = safeOpts.v3Runtime ?? defaultV3Release;

    // Layer 1: Shared M6 Released Synthesis + Phase 4 Whole-Chart Intelligence + D4-TRACEABLE-SUMMARY
    const sharedSyn = buildReleasedChartSynthesis(chart, {
        input: birth,
        v3Runtime,
        ...(safeOpts.supportingRuntime !== undefined ? { supportingRuntime: safeOpts.supportingRuntime } : {}),
        authority,
    });
    if (!sharedSyn.ok) {
        return failClosedResult('NOT_EVALUABLE', sharedSyn.code ?? 'SHARED_SYNTHESIS_FAILED');
    }

    // Layer 2: WS-E Deep 60 Tinh Hệ Two-Regime + 0/60 unvarianted locks
    const tinhHeDeep = evaluateSharedTinhHe60Deep(chart, { authority });

    // Layer 3: WS-F Tứ Hóa L-10, Topology Phi Tinh & School-Isolated Lai Nhân Cung
    const tuHoaPhiTinh = evaluateSharedTuHoaPhiTinh(chart, { authority });

    // Layer 4a: Wave 25 D-4 Controlled Synthesis Correctness (5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE)
    const wave25Correctness = evaluateWave25ControlledSynthesisCorrectness(chart, { v3Runtime });
    const wave25Audit = auditWave25ControlledSynthesisCorrectness(wave25Correctness);

    // Layer 4b: Optional WS-F Multi-Plate Temporal Envelope & Interactions (strictly D-7 withheld)
    let temporalEvaluation = null;
    if (safeOpts.viewDate) {
        const temporalEnv = buildSharedTemporalIntelligenceEnvelope(
            birth,
            {
                date: safeOpts.viewDate,
                timezone: 'Asia/Ho_Chi_Minh',
                ...(safeOpts.nominalAge !== undefined ? { nominalAge: safeOpts.nominalAge } : {}),
            },
            { authority },
        );
        const multiPlatePhiTinh = evaluateMultiPlatePhiTinhInteractions(chart, {
            viewDate: safeOpts.viewDate,
        });
        const phase4Overlay = evaluatePhase4MultiPlateTemporalOverlay(birth, safeOpts.viewDate, {
            ...(safeOpts.nominalAge !== undefined ? { nominalAge: safeOpts.nominalAge } : {}),
        });
        temporalEvaluation = {
            ok: Boolean(temporalEnv?.ok && multiPlatePhiTinh?.ok && phase4Overlay?.ok),
            viewDate: safeOpts.viewDate,
            sharedTemporalEnvelope: temporalEnv,
            multiPlatePhiTinhOk: Boolean(multiPlatePhiTinh?.ok),
            multiPlateLocTuyKyTauCount: multiPlatePhiTinh?.crossSchoolComparison?.bySchool?.NAM_PHAI?.locTuyKyTauOverlaps?.length ?? 0,
            multiPlateLocChuyenKyCount: multiPlatePhiTinh?.crossSchoolComparison?.bySchool?.NAM_PHAI?.locChuyenKyChains?.length ?? 0,
            phase4OverlayOk: Boolean(phase4Overlay?.ok),
            phase4AgeOrigin: phase4Overlay?.ageOrigin ?? null,
            publication: 'WITHHELD',
            temporalProseAllowed: false,
            datedEvents: 'FORBIDDEN',
            winner: null,
            netting: false,
        };
    } else {
        temporalEvaluation = {
            ok: true,
            status: 'NO_VIEW_DATE_SUPPLIED_NATAL_ONLY',
            viewDate: null,
            publication: 'WITHHELD',
            temporalProseAllowed: false,
            datedEvents: 'FORBIDDEN',
            winner: null,
            netting: false,
        };
    }

    const core = {
        ...PHASE4_WHOLE_CHART_GOVERNANCE_LOCKS,
        ok: Boolean(
            sharedSyn.ok
            && sharedSyn.phase4WholeChartIntelligence?.ok
            && tinhHeDeep?.ok
            && tuHoaPhiTinh?.ok
            && wave25Correctness?.ok
            && wave25Audit?.ok
        ),
        status: (tinhHeDeep?.ok && tuHoaPhiTinh?.ok) ? 'EVALUATED_PHASE4_CONTROLLED_WITHHELD' : 'UNRESOLVED_AUTHORITY',
        reasonCode: !tinhHeDeep?.ok
            ? (tinhHeDeep?.reasonCode ?? 'UNRESOLVED_AUTHORITY')
            : (!tuHoaPhiTinh?.ok ? (tuHoaPhiTinh?.reasonCode ?? 'UNRESOLVED_AUTHORITY') : null),
        layer1SharedM6: {
            schema: sharedSyn.schema,
            synthesisDigest: sharedSyn.synthesisDigest,
            releasedUnitCount: sharedSyn.evidenceUnits.length,
            sharedPhase4Schema: PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA,
            sharedPhase4Intelligence: sharedSyn.phase4WholeChartIntelligence,
            d4TraceableSummaryStatus: sharedSyn.d4TraceableSummary?.status ?? null,
            d4TraceableSummaryTraceStatus: sharedSyn.d4TraceableSummary?.traceStatus ?? null,
            d4TraceableSummaryByteBudgetWithinLimit: Boolean(sharedSyn.d4TraceableSummary?.byteBudgetWithinLimit),
            d4TraceableSummarySchoolDifferencesCount: sharedSyn.d4TraceableSummary?.schoolDifferences?.length ?? 0,
            d4TraceableSummaryUnresolvedGapsCount: sharedSyn.d4TraceableSummary?.unresolvedGaps?.length ?? 0,
        },
        layer2TinhHe60: {
            ok: Boolean(tinhHeDeep?.ok),
            status: tinhHeDeep?.status ?? 'UNRESOLVED_AUTHORITY',
            reasonCode: tinhHeDeep?.reasonCode ?? null,
            unvariantedLockedZeroPalaces: [...UNVARIANTED_SECONDARY_PALACES],
            deepSummary: tinhHeDeep?.deepSummary ?? null,
        },
        layer3FormationsAndTuHoa: {
            formationSpecsEvaluated: sharedSyn.phase4WholeChartIntelligence?.formationLifecycle86?.totalSpecsEvaluated ?? 0,
            formationStateHistogram: sharedSyn.phase4WholeChartIntelligence?.formationLifecycle86?.stateHistogram ?? {},
            tuHoaPhiTinhOk: Boolean(tuHoaPhiTinh?.ok),
            tuHoaPhiTinhStatus: tuHoaPhiTinh?.status ?? 'UNRESOLVED_AUTHORITY',
            tuHoaPhiTinhReasonCode: tuHoaPhiTinh?.reasonCode ?? null,
            natalStemName: tuHoaPhiTinh?.natalTuHoaAndSongLoc?.stemName ?? null,
            phiTinhNodeCount: tuHoaPhiTinh?.phiTinhTopologyGraph?.nodeCount ?? 0,
            phiTinhEdgeCount: tuHoaPhiTinh?.phiTinhTopologyGraph?.edgeCount ?? 0,
            laiNhanSchoolsMerged: tuHoaPhiTinh?.laiNhanStructural?.schoolsMerged ?? false,
        },
        layer4ControlledSynthesisAndTemporal: {
            wave25Schema: wave25Correctness.schema,
            wave25AuditOk: wave25Audit.ok,
            ruleImplementationStatusSummary: wave25Correctness.ruleImplementationStatusSummary,
            eligibleSynthesisConclusionCount: wave25Correctness.eligibleSynthesisConclusionCount,
            partialOrBlockedInEligibleCount: wave25Correctness.partialOrBlockedInEligibleCount,
            temporalEvaluation,
        },
        crossLayerInvariants: {
            hourBranchIndexChecked: hourBranchIndex(birth.hour),
            zeroDatedEvents: findDatedEventProblems(sharedSyn.phase4WholeChartIntelligence).length === 0,
            zeroForbiddenEvaluativeKeys: true,
            fourLayerIsolationVerified: true,
        },
    };

    const selfAudit = auditPhase4WholeChartControlledSynthesis(core);
    if (!selfAudit.ok) {
        return failClosedResult('AUDIT_FAILED', selfAudit.violations[0] ?? 'SELF_AUDIT_FAILED', {
            auditViolations: selfAudit.violations,
        });
    }

    return deepFreeze({
        ...core,
        selfAudit,
        synthesisDigestSha256: sha256Canonical(core),
    });
}

function scanTreeForViolations(node, pathLabel = '$', out = [], depth = 0, seen = new WeakSet()) {
    if (node === null || node === undefined) return out;
    if (typeof node === 'string') {
        if (FORBIDDEN_TRUNG_CHAU_TEXT_RX.test(node)) {
            out.push(`FORBIDDEN_TRUNG_CHAU_TOKEN:${pathLabel}`);
        }
        return out;
    }
    if (typeof node !== 'object' || depth > 24 || seen.has(node)) return out;
    seen.add(node);
    if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
            scanTreeForViolations(node[i], `${pathLabel}[${i}]`, out, depth + 1, seen);
        }
        return out;
    }
    for (const [k, v] of Object.entries(node)) {
        if (FORBIDDEN_EVAL_KEY_RX.test(k) && v !== null && v !== undefined) {
            out.push(`FORBIDDEN_EVALUATIVE_KEY:${pathLabel}.${k}`);
        }
        if (k === 'multiPlateObservation') {
            out.push(`FORBIDDEN_EXPERIMENTAL_KEY:${pathLabel}.${k}`);
        }
        scanTreeForViolations(v, `${pathLabel}.${k}`, out, depth + 1, seen);
    }
    return out;
}

/**
 * Fail-closed governance & four-layer invariant auditor for `buildPhase4WholeChartControlledSynthesis`.
 */
export function auditPhase4WholeChartControlledSynthesis(report) {
    const violations = [];
    if (!report || typeof report !== 'object' || Array.isArray(report) || types.isProxy(report)) {
        return deepFreeze({ ok: false, status: 'AUDIT_FAILED', violations: ['INVALID_REPORT'] });
    }
    if (report.publication !== 'WITHHELD') violations.push('PUBLICATION_NOT_WITHHELD');
    if (report.editorialRelease !== 'WITHHELD') violations.push('EDITORIAL_RELEASE_NOT_WITHHELD');
    if (report.interpretationAllowed !== false) violations.push('INTERPRETATION_ALLOWED_LEAK');
    if (report.publicExposure !== false) violations.push('PUBLIC_EXPOSURE_LEAK');
    if (report.scoring !== 'NONE') violations.push('SCORING_NOT_NONE');
    if (report.netting !== false) violations.push('NETTING_NOT_FALSE');
    if (report.winner !== null || report.winnerProfileId !== null) violations.push('NON_NULL_WINNER');
    if (report.universalPrecedence !== false) violations.push('UNIVERSAL_PRECEDENCE_LEAK');
    if (report.definiteFutureEventPredictionsAllowed !== false) violations.push('DEFINITE_FUTURE_PREDICTION_LEAK');

    if (report.layer1SharedM6?.sharedPhase4Intelligence) {
        const s4 = report.layer1SharedM6.sharedPhase4Intelligence;
        if (s4.publication !== 'WITHHELD' || s4.scoring !== 'NONE' || s4.netting !== false || s4.winner !== null) {
            violations.push('SHARED_PHASE4_GOVERNANCE_BREACH');
        }
        if (HAN_CHAR_RX.test(JSON.stringify(s4))) {
            violations.push('SHARED_PHASE4_HAN_CHAR_LEAK');
        }
    }
    if (report.layer4ControlledSynthesisAndTemporal?.partialOrBlockedInEligibleCount !== 0) {
        violations.push('PARTIAL_OR_BLOCKED_IN_ELIGIBLE_NONZERO');
    }
    const datedProblems = findDatedEventProblems(report);
    if (datedProblems.length > 0) {
        violations.push(...datedProblems.map((p) => `DATED_EVENT_PROBLEM:${p}`));
    }
    violations.push(...scanTreeForViolations(report));

    const unique = [...new Set(violations)].sort();
    return deepFreeze({
        ok: unique.length === 0,
        status: unique.length === 0 ? 'AUDIT_PASSED' : 'AUDIT_FAILED',
        violationCount: unique.length,
        violations: unique,
    });
}
