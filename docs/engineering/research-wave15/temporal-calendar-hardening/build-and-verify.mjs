#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Wave 15 Workstream B (P0):
 * Temporal & Calendar Edge Cases Hardening Report (`temporal-calendar-hardening.v1.json`).
 *
 * Modes:
 *   node docs/engineering/research-wave15/temporal-calendar-hardening/build-and-verify.mjs
 *     -> Generates/updates `temporal-calendar-hardening.v1.json` deterministically (LF-only).
 *   node docs/engineering/research-wave15/temporal-calendar-hardening/build-and-verify.mjs --check
 *     -> Recomputes and verifies byte-for-byte LF-only equality with `temporal-calendar-hardening.v1.json`.
 *
 * Strictly INERT & PRIVATE: never mutates `backend/src/**`, authority pins, or release ledgers.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    convertB3,
    isB3LunarYearUncertain,
    b3LunarYearUncertainDates,
} from '../../../../backend/src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { auditTemporalThreePlateOutput } from '../../../../backend/private/phiTinh/temporalAndThreePlate.js';

import {
    TEMPORAL_PILOT_VERSION,
    evaluateTemporalPilotOnChart,
    verifyM7TemporalAuthorityAndConventions,
    evaluateM7TemporalVerification,
} from '../../../../backend/private/integrationHub/temporalPilot.js';
import {
    FOUR_LAYER_PIPELINE_VERSION,
    runFourLayerChartPipeline,
    evaluateFourLayerNormalizedChart,
    evaluateWholeChartPipeline,
    verifyWholeChartPipelineCompleteness,
} from '../../../../backend/private/integrationHub/wholeChartPipeline.js';
import {
    M6_EVIDENCE_BRIDGE_VERSION,
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridge,
} from '../../../../backend/private/integrationHub/m6EvidenceBridge.js';
import { verifyAnti1CalendarPatch } from '../anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const REPORT_PATH = path.join(__dirname, 'temporal-calendar-hardening.v1.json');
export const REPORT_SCHEMA = 'b3.wave15-temporal-calendar-hardening-report/1';

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return crypto
        .createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function walkJsFiles(dirPath) {
    if (!fs.existsSync(dirPath)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') continue;
        const full = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            out.push(...walkJsFiles(full));
        } else if (entry.isFile() && /\.(?:m?js|cjs|jsx|ts|tsx)$/.test(entry.name)) {
            out.push(full);
        }
    }
    return out.sort();
}

function runPublicIsolationScan() {
    const targets = [
        ...walkJsFiles(path.join(REPO_ROOT, 'backend', 'src')),
        ...walkJsFiles(path.join(REPO_ROOT, 'frontend', 'src')),
    ];
    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;
    const violations = [];
    for (const filePath of targets) {
        const text = fs.readFileSync(filePath, 'utf8');
        if (privateImportRx.test(text)) {
            violations.push(path.relative(REPO_ROOT, filePath).replace(/\\/g, '/'));
        }
    }
    return {
        scannedFileCount: targets.length,
        privateImportViolationCount: violations.length,
        violations,
        isolated: violations.length === 0,
    };
}

export async function buildWave15TemporalCalendarReport() {
    // ---- Section 1: Defect 1 — Future lunar-year & month-level uncertain temporal evaluation ----
    const yearUncertainIsos = b3LunarYearUncertainDates();
    const yearUncertainCases = yearUncertainIsos.map((iso) => {
        const [year, month, day] = iso.split('-').map(Number);
        const viewDate = { day: 15, month: 6, year: Math.min(2199, year + 33) };
        const pilot = evaluateTemporalPilotOnChart({ day, month, year, hour: 12, gender: 1 }, { viewDate });
        const m7Explicit = verifyM7TemporalAuthorityAndConventions(
            { day, month, year, hour: 12, gender: 1 },
            { viewDate },
        );
        const m7Default = evaluateM7TemporalVerification({ day, month, year, hour: 12, gender: -1 });

        const pilotOk = pilot.ok === false
            && pilot.status === 'UNRESOLVED'
            && pilot.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
            && pilot.publication === 'WITHHELD'
            && pilot.interpretationAllowed === false
            && pilot.calendarUncertainty?.conventionResolvedSilently === false
            && datedEventProblems(pilot).length === 0
            && auditTemporalThreePlateOutput(pilot).ok === true;

        const m7Ok = m7Explicit.ok === false
            && m7Explicit.status === 'UNRESOLVED'
            && m7Explicit.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
            && m7Default.ok === false
            && m7Default.status === 'UNRESOLVED'
            && m7Default.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
            && datedEventProblems(m7Explicit).length === 0
            && datedEventProblems(m7Default).length === 0
            && auditTemporalThreePlateOutput(m7Explicit).ok === true
            && auditTemporalThreePlateOutput(m7Default).ok === true;

        return {
            dateFields: { year, month, day },
            pilotStatus: pilot.status,
            pilotReasonCode: pilot.reasonCode,
            m7Status: m7Default.status,
            m7ReasonCode: m7Default.reasonCode,
            datedEventProblemsCount:
                datedEventProblems(pilot).length
                + datedEventProblems(m7Explicit).length
                + datedEventProblems(m7Default).length,
            outputAuditPassed:
                auditTemporalThreePlateOutput(pilot).ok
                && auditTemporalThreePlateOutput(m7Explicit).ok
                && auditTemporalThreePlateOutput(m7Default).ok,
            passed: pilotOk && m7Ok,
        };
    });

    const hostileGetterBirth = { day: 15, month: 6, hour: 12, gender: 1 };
    Object.defineProperty(hostileGetterBirth, 'year', {
        enumerable: true,
        get() {
            throw new Error('HOSTILE_YEAR_GETTER_MUST_NOT_EXECUTE');
        },
    });
    const m7HostileBirthRes = evaluateM7TemporalVerification(hostileGetterBirth);
    const hostileBirthGetterRejected = m7HostileBirthRes.ok === false
        && m7HostileBirthRes.status === 'BLOCKED'
        && m7HostileBirthRes.reasonCode === 'INVALID_CHART_INPUT'
        && datedEventProblems(m7HostileBirthRes).length === 0;

    const monthUncBirth = { day: 7, month: 7, year: 1967, hour: 12, gender: 1 };
    const monthUncPilot = evaluateTemporalPilotOnChart(monthUncBirth, { viewDate: { day: 15, month: 6, year: 2026 } });
    const monthUncM7 = evaluateM7TemporalVerification(monthUncBirth);
    const monthUncViewPilot = evaluateTemporalPilotOnChart(
        { day: 15, month: 6, year: 1960, hour: 10, gender: 1 },
        { viewDate: { day: 7, month: 7, year: 1967 } },
    );
    const yearUncViewPilot = evaluateTemporalPilotOnChart(
        { day: 15, month: 6, year: 1990, hour: 10, gender: 1 },
        { viewDate: { day: 1, month: 2, year: 2117 } },
    );

    const monthUncNatalPassed = monthUncPilot.ok === false
        && monthUncPilot.status === 'UNRESOLVED'
        && monthUncPilot.reasonCode === 'NOT_EVALUABLE_CALENDAR'
        && monthUncM7.ok === false
        && monthUncM7.status === 'UNRESOLVED'
        && monthUncM7.reasonCode === 'NOT_EVALUABLE_CALENDAR'
        && datedEventProblems(monthUncPilot).length === 0
        && datedEventProblems(monthUncM7).length === 0
        && auditTemporalThreePlateOutput(monthUncPilot).ok === true;

    const monthUncViewPassed = monthUncViewPilot.ok === false
        && monthUncViewPilot.status === 'UNRESOLVED'
        && monthUncViewPilot.reasonCode === 'NOT_EVALUABLE_CALENDAR'
        && datedEventProblems(monthUncViewPilot).length === 0
        && auditTemporalThreePlateOutput(monthUncViewPilot).ok === true;

    const yearUncViewPassed = yearUncViewPilot.status === 'UNRESOLVED'
        && yearUncViewPilot.reasonCode === 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        && yearUncViewPilot.luuNienPointer?.luuThaiTueLayerResolution === 'NOT_EVALUABLE'
        && yearUncViewPilot.profileTransformations?.inertThreePlateOverlay === null
        && datedEventProblems(yearUncViewPilot).length === 0
        && auditTemporalThreePlateOutput(yearUncViewPilot).ok === true;

    const defect1Passed = yearUncertainCases.length > 0
        && yearUncertainCases.every((c) => c.passed)
        && hostileBirthGetterRejected
        && monthUncNatalPassed
        && monthUncViewPassed
        && yearUncViewPassed;

    // ---- Section 2: Defect 2 — Future birth years & temporal query age/year bounds ----
    const futureDefaultCases = [
        { year: 2040, month: 6, day: 15, hour: 12, gender: 1 },
        { year: 2099, month: 6, day: 15, hour: 12, gender: -1 },
        { year: 2190, month: 6, day: 15, hour: 6, gender: 1 },
    ].map((birth) => {
        const pipe = runFourLayerChartPipeline(birth);
        const comp = verifyWholeChartPipelineCompleteness(birth);
        const m7 = evaluateM7TemporalVerification(birth);
        const passed = pipe.ok === true
            && pipe.status === 'EVALUATED_WITHHELD'
            && pipe.reasonCode === null
            && pipe.layers.layer3.temporalPointers.trungChauThreePlate?.ok === true
            && comp.ok === true
            && m7.ok === true
            && datedEventProblems(pipe).length === 0
            && datedEventProblems(m7).length === 0;
        return {
            birthDateFields: { year: birth.year, month: birth.month, day: birth.day },
            cucNumber: pipe.layers?.layer1?.menhThanCuc?.cuc?.number ?? null,
            pipelineOk: pipe.ok,
            pipelineStatus: pipe.status,
            pipelineReasonCode: pipe.reasonCode,
            threePlateOk: Boolean(pipe.layers?.layer3?.temporalPointers?.trungChauThreePlate?.ok),
            completenessOk: comp.ok,
            m7DefaultOk: m7.ok,
            passed,
        };
    });

    const birth2040 = { day: 15, month: 6, year: 2040, hour: 12, gender: 1 };
    const precedesQuery2026 = runFourLayerChartPipeline(birth2040, { queryYear: 2026 });
    const precedesView2026 = runFourLayerChartPipeline(birth2040, { viewDate: { day: 15, month: 6, year: 2026 } });
    const preDaiVanAge2 = runFourLayerChartPipeline(birth2040, { age: 2 });
    const preDaiVanYear2041 = runFourLayerChartPipeline(birth2040, { queryYear: 2041 });
    const ceiling2199 = runFourLayerChartPipeline({ day: 15, month: 6, year: 2199, hour: 12, gender: 1 });

    const precedesBirthRejected = precedesQuery2026.ok === false
        && precedesQuery2026.status === 'NOT_EVALUABLE'
        && precedesQuery2026.reasonCode === 'TEMPORAL_QUERY_PRECEDES_BIRTH'
        && precedesView2026.ok === false
        && precedesView2026.reasonCode === 'TEMPORAL_QUERY_PRECEDES_BIRTH';

    const preDaiVanRejected = preDaiVanAge2.ok === false
        && preDaiVanAge2.status === 'NOT_EVALUABLE'
        && preDaiVanAge2.reasonCode === 'AGE_BEFORE_DAI_VAN_START'
        && preDaiVanYear2041.ok === false
        && preDaiVanYear2041.reasonCode === 'AGE_BEFORE_DAI_VAN_START'
        && ceiling2199.ok === false
        && ceiling2199.reasonCode === 'AGE_BEFORE_DAI_VAN_START';

    const queryYearViewDateMismatch = runFourLayerChartPipeline(birth2040, {
        viewDate: { day: 15, month: 6, year: 2050 },
        queryYear: 2051,
    });
    const queryYearViewDateMismatchRejected = queryYearViewDateMismatch.ok === false
        && queryYearViewDateMismatch.status === 'NOT_EVALUABLE'
        && queryYearViewDateMismatch.reasonCode === 'QUERY_YEAR_VIEW_DATE_MISMATCH';

    const zeroNullReasonOnFailure = [
        precedesQuery2026,
        precedesView2026,
        preDaiVanAge2,
        preDaiVanYear2041,
        ceiling2199,
        queryYearViewDateMismatch,
    ].every((r) => r.ok === false && typeof r.reasonCode === 'string' && r.status !== 'EVALUATED_WITHHELD');

    const defect2Passed = futureDefaultCases.length > 0
        && futureDefaultCases.every((c) => c.passed)
        && precedesBirthRejected
        && preDaiVanRejected
        && queryYearViewDateMismatchRejected
        && zeroNullReasonOnFailure;

    // ---- Section 3: Defect 3 — Calendar certainty parity + M6 { v3Runtime: null } + Anti 1 patch ----
    const computed1990 = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
    const yearUnc2117 = { day: 1, month: 2, year: 2117, hour: 12, gender: 1 };

    const wcpMonthUnc = evaluateWholeChartPipeline(castLocalChart(monthUncBirth).normalizedChart);
    const wcpYearUnc = evaluateWholeChartPipeline(castLocalChart(yearUnc2117).normalizedChart);
    const m6MonthUncSync = buildM6EvidenceBridgeSync(monthUncBirth);
    const m6MonthUncAsync = await buildM6EvidenceBridge(monthUncBirth);
    const m6YearUncSync = buildM6EvidenceBridgeSync(yearUnc2117);
    const m6YearUncAsync = await buildM6EvidenceBridge(yearUnc2117);

    const validBridge = buildM6EvidenceBridgeSync(computed1990);
    const bypassAttempt = buildM6EvidenceBridgeSync(monthUncBirth, {
        releasedSynthesis: {
            schema: validBridge.releasedEditorialEnvelope.schema,
            ok: true,
            palaces: [],
            wholeChart: {},
            sections: {},
            evidenceUnits: [],
            temporalBoundary: {},
            fourLayerIsolation: {},
        },
    });

    const m6NullSync = buildM6EvidenceBridgeSync(computed1990, { v3Runtime: null });
    const m6DefaultAsync = await buildM6EvidenceBridge(computed1990);
    const m6NullAsync = await buildM6EvidenceBridge(computed1990, { v3Runtime: null });

    const privateParityPassed = wcpMonthUnc.ok === false
        && wcpMonthUnc.status === 'UNRESOLVED'
        && wcpMonthUnc.reasonCode === 'NOT_EVALUABLE_CALENDAR'
        && wcpYearUnc.ok === false
        && wcpYearUnc.status === 'UNRESOLVED'
        && wcpYearUnc.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        && m6MonthUncSync.ok === false
        && m6MonthUncSync.code === 'NOT_EVALUABLE_CALENDAR'
        && m6MonthUncAsync.ok === false
        && m6MonthUncAsync.code === 'NOT_EVALUABLE_CALENDAR'
        && m6YearUncSync.ok === false
        && m6YearUncSync.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        && m6YearUncAsync.ok === false
        && m6YearUncAsync.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
        && bypassAttempt.ok === false
        && bypassAttempt.code === 'NOT_EVALUABLE_CALENDAR';

    const v3RuntimeNullParityPassed = m6NullSync.ok === true
        && m6NullAsync.ok === true
        && m6NullSync.liveV3AuthoritySync.syncStatus === 'SYNCED_WITH_VERIFIED_LIVE_V3_RUNTIME'
        && m6NullAsync.liveV3AuthoritySync.syncStatus === 'SYNCED_WITH_VERIFIED_LIVE_V3_RUNTIME'
        && m6NullSync.bridgeDigest === validBridge.bridgeDigest
        && m6NullAsync.bridgeDigest === m6DefaultAsync.bridgeDigest
        && m6NullSync.bridgeDigest === m6NullAsync.bridgeDigest;

    const malformedCalChart = structuredClone(castLocalChart(computed1990).normalizedChart);
    malformedCalChart.calendar = 'BOUNDARY_UNCERTAIN';
    const malformedCalRes = evaluateFourLayerNormalizedChart(malformedCalChart);
    const nonPlainCalendarRejected = malformedCalRes.ok === false
        && malformedCalRes.status === 'NOT_EVALUABLE'
        && malformedCalRes.reasonCode === 'NOT_EVALUABLE_CALENDAR';

    const anti1PatchCheck = verifyAnti1CalendarPatch();
    const defect3Passed = privateParityPassed
        && nonPlainCalendarRejected
        && v3RuntimeNullParityPassed
        && anti1PatchCheck.ok;

    // ---- Section 4: Boundary Dates Matrix ----
    const view2026 = { day: 15, month: 6, year: 2026 };
    const leapDay3 = evaluateTemporalPilotOnChart({ day: 25, month: 6, year: 1990, hour: 12, gender: -1 }, { viewDate: view2026 });
    const leapDay14 = evaluateTemporalPilotOnChart({ day: 6, month: 7, year: 1990, hour: 12, gender: -1 }, { viewDate: view2026 });
    const leapDay15 = evaluateTemporalPilotOnChart({ day: 7, month: 7, year: 1990, hour: 12, gender: -1 }, { viewDate: view2026 });
    const leapDay18 = evaluateTemporalPilotOnChart({ day: 10, month: 7, year: 1990, hour: 12, gender: -1 }, { viewDate: view2026 });

    const leapSplitVerified = leapDay3.ok === true
        && leapDay14.ok === true
        && leapDay15.ok === true
        && leapDay18.ok === true
        && leapDay3.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'UNSUPPORTED_CONVENTION'
        && leapDay14.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'UNSUPPORTED_CONVENTION'
        && leapDay15.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'COMPUTED'
        && leapDay18.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.canonicalCalculationStatus === 'COMPUTED';

    const lateTiVerified = hourBranchIndex(23) === 1
        && hourBranchIndex(0) === 1
        && evaluateTemporalPilotOnChart({ day: 15, month: 6, year: 1990, hour: 23, gender: 1 }, { viewDate: view2026 }).ok === true
        && evaluateTemporalPilotOnChart({ day: 15, month: 6, year: 1990, hour: '23:30', gender: 1 }, { viewDate: view2026 }).ok === false;

    const preTetConv = convertB3({ day: 16, month: 2, year: 2026 });
    const tetConv = convertB3({ day: 17, month: 2, year: 2026 });
    const tetBoundaryVerified = preTetConv.lunar.lunarYear === 2025
        && tetConv.lunar.lunarYear === 2026
        && runFourLayerChartPipeline({ day: 16, month: 2, year: 2026, hour: 8, gender: 1 }).ok === true
        && runFourLayerChartPipeline({ day: 17, month: 2, year: 2026, hour: 8, gender: 1 }).ok === true;

    const utc1984Pilot = evaluateTemporalPilotOnChart({ day: 15, month: 6, year: 1984, hour: 6, gender: 1 }, { viewDate: view2026 });
    const utc1984Verified = utc1984Pilot.ok === true
        && utc1984Pilot.natalAnchor.calendarBoundaryCertainty.utc7VsUtc8Sensitivity.natalYearIs1984SensitiveYear === true
        && utc1984Pilot.natalAnchor.calendarBoundaryCertainty.utc7VsUtc8Sensitivity.civilDaysDiverged1984 === 69
        && datedEventProblems(utc1984Pilot).length === 0;

    const hourUnknownVerified = evaluateTemporalPilotOnChart({ day: 15, month: 6, year: 1990, hour: 'HOUR_UNKNOWN', gender: 1 }, { viewDate: view2026 }).ok === false
        && runFourLayerChartPipeline({ day: 15, month: 6, year: 1990, hour: null, gender: 1 }).ok === false
        && buildM6EvidenceBridgeSync({ day: 15, month: 6, year: 1990, gender: 1 }).ok === false;

    const boundaryMatrixPassed = leapSplitVerified
        && lateTiVerified
        && tetBoundaryVerified
        && utc1984Verified
        && hourUnknownVerified;

    // ---- Section 5: Governance, Hold Preservation & Public Isolation ----
    const isolation = runPublicIsolationScan();
    const holdsPreserved = validBridge.liveV3AuthoritySync.d2Activated === false
        && validBridge.liveV3AuthoritySync.d4Activated === false
        && validBridge.liveV3AuthoritySync.d5Activated === false
        && validBridge.liveV3AuthoritySync.d7Activated === false
        && validBridge.publication === 'WITHHELD'
        && validBridge.interpretationAllowed === false;

    const allGatesPassed = defect1Passed
        && defect2Passed
        && defect3Passed
        && boundaryMatrixPassed
        && isolation.isolated
        && holdsPreserved;

    const body = {
        schema: REPORT_SCHEMA,
        wave: 'anti3-wave15-workstream-b',
        versions: {
            temporalPilot: TEMPORAL_PILOT_VERSION,
            wholeChartPipeline: FOUR_LAYER_PIPELINE_VERSION,
            m6EvidenceBridge: M6_EVIDENCE_BRIDGE_VERSION,
        },
        governanceLocks: {
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            d2Activated: false,
            d4Activated: false,
            d5Activated: false,
            d7Activated: false,
            conventionResolvedSilently: false,
            datedEvents: 'FORBIDDEN',
        },
        summary: {
            ok: allGatesPassed,
            defect1TemporalCalendarUncertaintyPassed: defect1Passed,
            defect2FutureBirthAndQueryBoundsPassed: defect2Passed,
            defect3CrossLayerCalendarParityAndAnti1PatchPassed: defect3Passed,
            boundaryDatesMatrixPassed: boundaryMatrixPassed,
            publicPrivateIsolationPassed: isolation.isolated,
            allGovernanceHoldsPreserved: holdsPreserved,
        },
        defect1TemporalPilotAndM7: {
            passed: defect1Passed,
            lunarYearUncertainDatesTested: yearUncertainCases.length,
            lunarYearUncertainCases: yearUncertainCases,
            hostileBirthGetterRejected,
            monthLevelUncertainNatalPassed: monthUncNatalPassed,
            monthLevelUncertainViewPassed: monthUncViewPassed,
            yearLevelUncertainViewOnComputedNatalPassed: yearUncViewPassed,
        },
        defect2WholeChartFutureAndBounds: {
            passed: defect2Passed,
            futureDefaultBirthCases: futureDefaultCases,
            precedesBirthRejectedWithExplicitCode: precedesBirthRejected,
            preDaiVanRejectedWithExplicitCode: preDaiVanRejected,
            queryYearViewDateMismatchRejected,
            zeroNullReasonCodeOnFailure: zeroNullReasonOnFailure,
        },
        defect3CalendarParityAndHandoff: {
            passed: defect3Passed,
            privateLayerCalendarCertaintyParityPassed: privateParityPassed,
            nonPlainCalendarRejected,
            m6V3RuntimeNullParityPassed: v3RuntimeNullParityPassed,
            anti1HandoffPatchVerification: {
                ok: anti1PatchCheck.ok,
                patchPath: anti1PatchCheck.patchPath,
                targets: anti1PatchCheck.targets,
                gitApplyClean: anti1PatchCheck.gitApplyClean,
                zeroHoldActivationVerified: anti1PatchCheck.zeroHoldActivationVerified,
                lfOnlyVerified: anti1PatchCheck.lfOnlyVerified,
            },
        },
        boundaryDatesMatrix: {
            passed: boundaryMatrixPassed,
            leapMonthDays1To14Vs15To30Verified: leapSplitVerified,
            lateTiKeepSolarDateAndNonIntegerRejectionVerified: lateTiVerified,
            preTetVsTet2026Verified: tetBoundaryVerified,
            utc7VsUtc8Year1984DisclosureVerified: utc1984Verified,
            missingBirthTimeHourUnknownRejected: hourUnknownVerified,
        },
        publicIsolation: isolation,
    };

    const reportDigest = sha256Canonical(body);
    return {
        ...body,
        reportDigest,
    };
}

async function main() {
    const checkOnly = process.argv.includes('--check');
    const computed = await buildWave15TemporalCalendarReport();
    if (!computed.summary.ok) {
        console.error('Wave 15 temporal & calendar hardening report failed internal gate checks:', computed.summary);
        process.exit(1);
    }

    const serialized = `${JSON.stringify(computed, null, 2)}\n`.replaceAll('\r\n', '\n');

    if (checkOnly) {
        if (!fs.existsSync(REPORT_PATH)) {
            console.error(`MISSING_COMMITTED_REPORT: ${REPORT_PATH}`);
            process.exit(1);
        }
        const existingRaw = fs.readFileSync(REPORT_PATH, 'utf8');
        if (existingRaw.includes('\r')) {
            console.error(`CRLF_DETECTED_IN_COMMITTED_REPORT: ${REPORT_PATH}`);
            process.exit(1);
        }
        if (existingRaw !== serialized) {
            console.error(`DRIFT_DETECTED: ${REPORT_PATH} does not match recomputed Wave 15 hardening report.`);
            process.exit(1);
        }
        console.log(
            `Wave 15 temporal & calendar hardening report CHECK PASSED `
            + `(all 3 defects remediated, boundary matrix verified, Anti 1 patch clean, digest=${computed.reportDigest.slice(0, 16)}...)`
        );
        return;
    }

    fs.writeFileSync(REPORT_PATH, serialized, 'utf8');
    console.log(
        `Wave 15 temporal & calendar hardening report WRITTEN to ${path.relative(REPO_ROOT, REPORT_PATH)} `
        + `(digest=${computed.reportDigest.slice(0, 16)}...)`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
