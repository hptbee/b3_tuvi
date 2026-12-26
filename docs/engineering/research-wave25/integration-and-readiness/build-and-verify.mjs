#!/usr/bin/env node
/**
 * Deterministic generator & verifier for Anti 3 Wave 25 Cohort 4 (`[Anti3][Integration]`):
 * Workstreams F (`F01-F06`), G (`G01-G10`), and H (`H01-H05`) — Integration Hub Hardening,
 * Cache & Context Lifecycle, 7-Chart Benchmark, Semantic vs Provenance Drift Boundary,
 * Cumulative Verification (62 #989 + 18 #1001 + Anti 2 witnesses), Hostile Payloads,
 * Public/Private HTTP Isolation, and Cross-Anti Readiness/Test Registration Handoffs.
 *
 * Modes:
 *   node --v8-pool-size=1 docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs
 *     -> Generates/updates `wave25-integration-and-readiness.v1.json` (LF-only, <4500L).
 *   node --v8-pool-size=1 docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs --check
 *     -> Recomputes all deterministic checks and verifies parity against the committed JSON (exit 0).
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import {
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../../../../backend/src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

import { SEXAGENARY_TOTAL_STATES } from '../../../../backend/private/formationParity/index.js';
import { createInertSpecProbeToken } from '../../../../backend/private/formationsV3Ext/index.js';
import * as integrationHub from '../../../../backend/private/integrationHub/index.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
    auditM6M7ConsistencyOnChartAsync,
} from '../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    EXTENDED_TU_HOA_PROFILES,
    UNATTESTED_FOLK_TU_HOA_SWAPS,
    createTemporalEvalContext,
    enumerateAll120LaiNhanStates,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateDaiVanAndTrangSinhProfileWithContext,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTieuVanAndLuuTinhOverlayWithContext,
    evaluateTrungChauThreePlateOverlay,
    evaluateTrungChauThreePlateOverlayWithContext,
    getContextNatalRecord,
    getContextTemporalEvaluation,
    inspectCrossSchoolTuHoaStemMatrix,
} from '../../../../backend/private/phiTinh/index.js';
import {
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    SIXTY_STAR_SYSTEM_IDS,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
    verifyTrungChau63CatalogDisposition,
} from '../../../../backend/private/trungChau60/index.js';
import {
    REQUIRED_WAVE24_BARREL_EXPORTS,
    checkFileLfAndPathHygiene,
    collectForbiddenEvaluativeKeys,
    exactAnd,
    runLiveHttpIsolationGuard,
    runStaticIsolationScan,
    sha256Canonical,
} from '../../research-wave24/integration-and-verification/build-and-verify.mjs';
import {
    REPORT_PATH as WAVE12_M6M7_REPORT_PATH,
    buildWave12ConsistencyReport,
} from '../../research-wave12/m6m7-private-consistency/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const ARTIFACT_PATH = path.join(__dirname, 'wave25-integration-and-readiness.v1.json');
export const README_PATH = path.join(__dirname, 'README.md');
export const ANTI1_HANDOFF_PATH = path.join(__dirname, 'ANTI1_TEST_REGISTRATION_HANDOFF.md');
export const READINESS_MATRIX_PATH = path.join(__dirname, 'ADVANCED_ENGINE_READINESS_MATRIX.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs');
export const ARTIFACT_SCHEMA = 'b3.research-wave25.integration-and-readiness/1';

export const RELATIVE_PATHS = Object.freeze({
    wave23Handoff: 'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json',
    wave24Evidence1001: 'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/wave24-advanced-evidence-and-witnesses.v1.json',
    wave25Anti2Validation: 'docs/engineering/release-preparation/advanced-wave25-anti3-validation/wave25-anti3-evidence-validation.v1.json',
    wave25Cohort1: 'docs/engineering/research-wave25/d3-gates-and-formation-parity/wave25-d3-gates-formation-audit.v1.json',
    wave25Cohort2: 'docs/engineering/research-wave25/tuhoa-phitinh-temporal/wave25-tuhoa-phitinh-temporal-audit.v1.json',
    wave25Cohort3: 'docs/engineering/research-wave25/controlled-synthesis-correctness/wave25-controlled-synthesis-correctness.v1.json',
    wave12M6M7Report: 'docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json',
});

export const EXPECTED_WAVE25_PINS = Object.freeze({
    wave23HandoffPackageSha256: '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545',
    wave24Evidence1001PackageSha256: 'd00c9191e8dd5ebb64a5e903f8b4f00790377d795bf5f09e6954d6f88a6bb17b',
    wave25Anti2ValidationPackageSha256: 'ec57484d6d50297ed74cd6f23a9bc9af29b44de48250fc950282f4ab1270165e',
    wave25Cohort1PackageSha256: '510f85197410af64928ed97335673eb2513619f2e10e9a549eb827d6d308e00c',
    wave25Cohort2ArtifactSha256: 'd871aac35733a5a35cf8f04339079b5fea5269aa75a09320079ec5a64ec3a650',
    wave25Cohort3ArtifactSha256: 'ecde4b67b913fc661d5155df6c6c825a55208cede87f02062cc3a827888a6abc',
    wanli1607PackageSha256: 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1',
});

export const REQUIRED_WAVE25_BARREL_EXPORTS = Object.freeze([
    'WAVE25_COMBO01_BREAKER_AST',
    'evaluateWave25Combo01TuPhu',
    'WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001',
    'evaluateWave25TemporalTransitBoundaries',
    'getContextNatalRecord',
    'WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA',
    'WAVE24_EVIDENCE_1001_PIN',
    'CONTROLLED_SYNTHESIS_DISPOSITION_TYPES',
    'PARTIAL_AND_BLOCKED_REMAINING_GATES',
    'evaluateWave25ControlledSynthesisCorrectness',
    'evaluateWave25PartialRuleStructuralPortion',
    'runWave25AdversarialClaimDedupChecks',
    'auditWave25ControlledSynthesisCorrectness',
]);

function roundMs(n) {
    return Math.round(n * 1000) / 1000;
}

export function runSevenChartBenchmark({ warmup = true } = {}) {
    const viewDate = Object.freeze({ day: 15, month: 6, year: 2026 });
    const fullOptInFlags = Object.freeze({
        viewDate,
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
        includeControlledSynthesisDiagnostic: true,
    });
    if (warmup) {
        const warmInput = DEFAULT_WAVE12_AUDIT_COHORT[0].input;
        integrationHub.evaluateWholeChartPipeline(warmInput, { viewDate });
        integrationHub.evaluateWholeChartPipeline(warmInput, fullOptInFlags);
    }

    const defaultMsList = [];
    const optInMsList = [];
    const cohortDigests = [];

    const heapBefore = process.memoryUsage().heapUsed;
    for (let i = 0; i < DEFAULT_WAVE12_AUDIT_COHORT.length; i += 1) {
        const entry = DEFAULT_WAVE12_AUDIT_COHORT[i];
        const t0 = performance.now();
        const defRes = integrationHub.evaluateWholeChartPipeline({ ...entry.input }, { viewDate: { ...viewDate } });
        const t1 = performance.now();
        const optRes = integrationHub.evaluateWholeChartPipeline({ ...entry.input }, {
            ...fullOptInFlags,
            viewDate: { ...viewDate },
        });
        const t2 = performance.now();

        if (!defRes.ok || !optRes.ok) {
            throw new Error(`BENCHMARK_7CHART_EVAL_FAILED:${entry.caseId}`);
        }
        defaultMsList.push(roundMs(t1 - t0));
        optInMsList.push(roundMs(t2 - t1));
        cohortDigests.push({
            caseId: entry.caseId,
            chartDigest: defRes.provenance.chartDigest,
            defaultOffResultDigest: defRes.provenance.resultDigest,
            allOptInResultDigest: optRes.provenance.resultDigest,
            layer1DigestInvariant: defRes.provenance.layerDigests.layer1 === optRes.provenance.layerDigests.layer1,
        });
    }
    const heapAfter = process.memoryUsage().heapUsed;
    const summarize = (arr) => {
        const totalMs = roundMs(arr.reduce((a, b) => a + b, 0));
        const avgMsPerChart = roundMs(totalMs / arr.length);
        const minMs = roundMs(Math.min(...arr));
        const maxMs = roundMs(Math.max(...arr));
        return { chartCount: arr.length, totalMs, avgMsPerChart, minMs, maxMs };
    };

    const cpus = os.cpus();
    return {
        methodology: 'PR_976_SEQUENTIAL_7_CHART_DEFAULT_OFF_VS_FULL_OPT_IN',
        cohortId: 'DEFAULT_WAVE12_AUDIT_COHORT_7',
        nonGatingObservationalBenchmark: true,
        defaultOffSummary: summarize(defaultMsList),
        allOptInSummary: summarize(optInMsList),
        heapDeltaBytesObserved: heapAfter - heapBefore,
        environment: {
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            cpuModel: cpus?.[0]?.model ?? 'unknown',
            logicalCoreCount: cpus?.length ?? 0,
        },
        caveats: [
            'Small-sample n=7 single-process sequential Node run after 1 warmup pair; observational telemetry only, never a flaky wall-clock test assertion.',
            'Windows/V8 GC pauses, CPU turbo/thermal state, and background host activity shift individual chart timings across runs.',
            'Default-off vs all-opt-in delta reflects Layer 2 Wave-24 reconciliation, Layer 3 WPQ/Song-Loc-Ky/Wanli-1607, and Layer 4 Controlled Synthesis Diagnostic + Axes.',
        ],
        cohortDigests,
    };
}

export async function buildWave25IntegrationAndReadinessArtifact({
    recordedBenchmark = null,
} = {}) {
    // ---- F01-F03: Integration Hub Fixes & Barrel Exports ----
    const missingWave24ByGroup = {};
    for (const [groupKey, names] of Object.entries(REQUIRED_WAVE24_BARREL_EXPORTS)) {
        missingWave24ByGroup[groupKey] = names.filter(
            (n) => !Object.hasOwn(integrationHub, n) || integrationHub[n] === undefined
        );
    }
    const wave24ExportCount = Object.values(REQUIRED_WAVE24_BARREL_EXPORTS).reduce((s, a) => s + a.length, 0);
    const missingWave24Count = Object.values(missingWave24ByGroup).reduce((s, a) => s + a.length, 0);
    const missingWave25Exports = REQUIRED_WAVE25_BARREL_EXPORTS.filter(
        (n) => !Object.hasOwn(integrationHub, n) || integrationHub[n] === undefined
    );

    const sampleBirth = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
    const sampleViewDate = Object.freeze({ day: 15, month: 6, year: 2026 });
    const sampleChart = castLocalChart(sampleBirth).normalizedChart;

    const pipeDefault = integrationHub.evaluateWholeChartPipeline(sampleBirth, { viewDate: sampleViewDate });
    const pipeExplicitFalse = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeWave24Reconciliation: false,
        includeTemporalWpqContracts: false,
        includeControlledSynthesisAxes: false,
        includeControlledSynthesisDiagnostic: false,
        includeMultiPlateDiagnostic: false,
    });
    const pipeAxesOnly = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeControlledSynthesisAxes: true,
    });
    const pipeDiagOnly = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeControlledSynthesisDiagnostic: true,
    });
    const pipeBoth = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        includeControlledSynthesisDiagnostic: true,
        includeControlledSynthesisAxes: true,
    });
    const pipeBothWithExplicitRt = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        v3Runtime: defaultV3Release,
        includeControlledSynthesisDiagnostic: true,
        includeControlledSynthesisAxes: true,
    });
    const pipeAxesWithExplicitRt = integrationHub.evaluateWholeChartPipeline(sampleBirth, {
        viewDate: sampleViewDate,
        v3Runtime: defaultV3Release,
        includeControlledSynthesisAxes: true,
    });

    const bridgeUnknownOpt = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { unknownBridgeOpt: 123 });
    const bridgeSpoofOpt = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { approvedForInterpretation: true });
    const bridgeMissingWholeChart = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, {
        releasedSynthesis: { ok: true },
    });
    const bridgeMissingPalaces = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, {
        releasedSynthesis: { ok: true, schema: 'b3.private-released-synthesis/1', wholeChart: {} },
    });
    const bridgeInvalidBoolFlag = integrationHub.buildM6EvidenceBridgeSync(sampleBirth, {
        includeWave24Reconciliation: 'true',
    });

    const invalidPipelineOptFlags = [
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeWave24Reconciliation: 1 }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeTemporalWpqContracts: 'yes' }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeControlledSynthesisAxes: null }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeControlledSynthesisDiagnostic: {} }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { includeMultiPlateDiagnostic: [] }).reasonCode === 'INVALID_OPTIONS',
        integrationHub.evaluatePrivateStructural(sampleChart, { includeWave24Reconciliation: 'true' }).reasonCode === 'INVALID_OPTIONS',
    ];

    const f01ToF03Checks = {
        all93Wave24ExportsPreserved: wave24ExportCount === 93 && missingWave24Count === 0,
        all13Wave25ExportsExposed: missingWave25Exports.length === 0,
        m6BridgeAllowedOptionKeysEnforced:
            bridgeUnknownOpt.ok === false
            && bridgeUnknownOpt.reasonCode === 'INVALID_OPTIONS'
            && bridgeInvalidBoolFlag.ok === false
            && bridgeInvalidBoolFlag.reasonCode === 'INVALID_OPTIONS'
            && bridgeSpoofOpt.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED')
            && bridgeSpoofOpt.spoofedFlags.includes('approvedForInterpretation'),
        m6BridgeMalformedReleasedSynthesisFailsClosedWithoutThrow:
            bridgeMissingWholeChart.ok === false
            && bridgeMissingWholeChart.reasonCode === 'RELEASED_SYNTHESIS_ISOLATION_FAILED'
            && bridgeMissingPalaces.ok === false
            && bridgeMissingPalaces.reasonCode === 'RELEASED_SYNTHESIS_ISOLATION_FAILED',
        pipelineDefaultOffBitIdenticalToExplicitFalse:
            pipeDefault.ok === true && isDeepStrictEqual(pipeDefault, pipeExplicitFalse),
        pipelineNonBooleanOptInFlagsRejectedFailClosed: invalidPipelineOptFlags.every(Boolean),
        pipelineDiagAndAxesSingleEvaluationParity:
            pipeBoth.ok === true
            && pipeBoth.layers.layer4.controlledSynthesisAxes.axesDigestSha256
                === pipeAxesOnly.layers.layer4.controlledSynthesisAxes.axesDigestSha256
            && pipeBoth.layers.layer4.controlledSynthesisAxes.axesDigestSha256
                === pipeDiagOnly.layers.layer4.controlledSynthesisDiagnostic.layer4ControlledSynthesis.contractSynthesisAxes.axesDigestSha256
            && isDeepStrictEqual(
                pipeBoth.layers.layer4.controlledSynthesisAxes,
                pipeAxesOnly.layers.layer4.controlledSynthesisAxes
            )
            && isDeepStrictEqual(
                pipeBothWithExplicitRt.layers.layer4.controlledSynthesisAxes,
                pipeAxesWithExplicitRt.layers.layer4.controlledSynthesisAxes
            ),
    };

    // ---- F04: Cache & Context Lifecycle ----
    const birthB = Object.freeze({ day: 15, month: 6, year: 1991, hour: 8, gender: 1 });
    const viewB = Object.freeze({ day: 1, month: 6, year: 2027 });

    const altRuns = [
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { viewDate: sampleViewDate, schoolProfileId: 'trung-chau-luc-ban-trieu' }),
        integrationHub.evaluateWholeChartPipeline(birthB, { viewDate: viewB, schoolProfileId: 'trung-chau-vuong-dinh-chi', includeControlledSynthesisAxes: true }),
        integrationHub.evaluateWholeChartPipeline({ ...sampleBirth }, { viewDate: { ...sampleViewDate }, schoolProfileId: 'trung-chau-luc-ban-trieu' }),
        integrationHub.evaluateWholeChartPipeline({ ...birthB }, { viewDate: { ...viewB }, schoolProfileId: 'trung-chau-vuong-dinh-chi', includeControlledSynthesisAxes: true }),
    ];
    const nestedInputRun = integrationHub.evaluateWholeChartPipeline({ birthInput: { ...sampleBirth } }, { viewDate: sampleViewDate });
    const nestedChartRun = integrationHub.evaluateWholeChartPipeline({ normalizedChart: castLocalChart(sampleBirth).normalizedChart }, { viewDate: sampleViewDate });

    const mutBirth = { ...sampleBirth };
    const mutDate = { day: 16, month: 2, year: 2026 };
    const temporalCtx = createTemporalEvalContext();
    const tPreTet = evaluateTieuVanAndLuuTinhOverlayWithContext(mutBirth, mutDate, undefined, temporalCtx);
    const natalRecA = getContextNatalRecord(mutBirth, temporalCtx);
    mutDate.day = 17;
    const tOnTet = evaluateTieuVanAndLuuTinhOverlayWithContext(mutBirth, mutDate, undefined, temporalCtx);
    mutBirth.year = birthB.year;
    const natalRecB = getContextNatalRecord(mutBirth, temporalCtx);
    const tMutBirth = evaluateTrungChauThreePlateOverlayWithContext(mutBirth, mutDate, undefined, temporalCtx);

    const [parP1, parP2, parB1, parB2, parAudit1, parAudit2] = await Promise.all([
        Promise.resolve().then(() => integrationHub.evaluateWholeChartPipeline({ ...sampleBirth }, { viewDate: { ...sampleViewDate }, includeWave24Reconciliation: true })),
        Promise.resolve().then(() => integrationHub.evaluateWholeChartPipeline({ ...birthB }, { viewDate: { ...viewB }, includeTemporalWpqContracts: true })),
        integrationHub.buildM6EvidenceBridge({ ...sampleBirth }),
        integrationHub.buildM6EvidenceBridge({ ...birthB }),
        auditM6M7ConsistencyOnChartAsync({ ...sampleBirth }, { viewDate: { ...sampleViewDate } }),
        auditM6M7ConsistencyOnChartAsync({ ...birthB }, { viewDate: { ...viewB } }),
    ]);

    const f04Checks = {
        alternatingYearProfileAndOptInZeroCrossContamination:
            isDeepStrictEqual(altRuns[0], altRuns[2])
            && isDeepStrictEqual(altRuns[1], altRuns[3])
            && altRuns[0].provenance.resultDigest !== altRuns[1].provenance.resultDigest,
        nestedInputAndNormalizedChartMatchDirectCast:
            isDeepStrictEqual(nestedInputRun, pipeDefault)
            && isDeepStrictEqual(nestedChartRun, pipeDefault),
        inPlaceMutationInvalidatesContextAndNatalCacheCleanly:
            tPreTet.viewingLunarYear === 2025
            && tOnTet.viewingLunarYear === 2026
            && isDeepStrictEqual(tOnTet, evaluateTieuVanAndLuuTinhOverlay(sampleBirth, { day: 17, month: 2, year: 2026 }))
            && isDeepStrictEqual(tMutBirth, evaluateTrungChauThreePlateOverlay(birthB, { day: 17, month: 2, year: 2026 }))
            && natalRecA?.digest !== natalRecB?.digest
            && isDeepStrictEqual(evaluateDaiVanAndTrangSinhProfileWithContext(sampleBirth, undefined, temporalCtx), evaluateDaiVanAndTrangSinhProfile(sampleBirth))
            && Boolean(getContextTemporalEvaluation(temporalCtx, { day: 17, month: 2, year: 2026 })?.ev),
        concurrentPromiseAllMatchesSequential:
            isDeepStrictEqual(parP1, integrationHub.evaluateWholeChartPipeline(sampleBirth, { viewDate: sampleViewDate, includeWave24Reconciliation: true }))
            && isDeepStrictEqual(parP2, integrationHub.evaluateWholeChartPipeline(birthB, { viewDate: viewB, includeTemporalWpqContracts: true }))
            && isDeepStrictEqual(parB1, integrationHub.buildM6EvidenceBridgeSync(sampleBirth))
            && isDeepStrictEqual(parB2, integrationHub.buildM6EvidenceBridgeSync(birthB))
            && parAudit1.ok === true && parAudit2.ok === true,
    };

    // ---- F05 & F06: 7-Chart Benchmark & Semantic Digest vs Provenance Drift Boundary ----
    const liveBenchmark = runSevenChartBenchmark({ warmup: true });
    const benchmarkRecord = recordedBenchmark ?? liveBenchmark;
    const f05Checks = {
        sevenChartCohortExecutedCleanly:
            liveBenchmark.cohortDigests.length === 7
            && liveBenchmark.defaultOffSummary.chartCount === 7
            && liveBenchmark.allOptInSummary.chartCount === 7,
        benchmarkDigestsDeterministicAcrossRuns:
            isDeepStrictEqual(liveBenchmark.cohortDigests, benchmarkRecord.cohortDigests),
    };

    const committedWave12 = JSON.parse(fs.readFileSync(WAVE12_M6M7_REPORT_PATH, 'utf8'));
    const recomputedWave12 = buildWave12ConsistencyReport();
    const cohortAudit7 = auditM6M7CohortConsistency(DEFAULT_WAVE12_AUDIT_COHORT);
    const f06DriftNote = {
        semanticDigestsUnchangedAcrossCohort: cohortAudit7.ok === true && cohortAudit7.summary.privateGapCount === 0,
        m6m7ProvenanceReportDriftedAfterAnti1SrcEdits:
            committedWave12.reportDigest !== recomputedWave12.reportDigest,
        committedWave12ReportDigest: committedWave12.reportDigest,
        recomputedWave12ReportDigest: recomputedWave12.reportDigest,
        committedWave12SoftwareLfSha256: committedWave12.software?.lfSha256 ?? null,
        recomputedWave12SoftwareLfSha256: recomputedWave12.software?.lfSha256 ?? null,
        reason: 'fingerprint.js hashes backend/src/** plus 4 manifest/script extras (never frontend/src/**), while m6m7-private-consistency/build-and-verify.mjs leaves software.lfSha256 null because it does not invoke fingerprint.js directly; Anti 1 PR #1018 already refreshed m6m7-consistency-report.v1.json to 4a422de8... (0 drift on main), whereas backend/test/anti3Wave24IntegrationAndQa.test.mjs:171 still pins the pre-#1018 #986 digest b6fc7454...',
        unmodifiedGovernanceBoundary: 'm6m7-consistency-report.v1.json, runTests.mjs, and TEST_FIXTURES.md stay untouched in this Anti 3 integration branch.',
    };

    // ---- G03: M6/M7 Consistency Audit (0/0/0 Gaps) ----
    const g03Checks = {
        m6m7CohortSize7ZeroGaps:
            cohortAudit7.ok === true
            && cohortAudit7.summary.cohortSize === 7
            && cohortAudit7.summary.privateGapCount === 0
            && cohortAudit7.summary.anti1SharedRuntimeGapCount === 0
            && cohortAudit7.summary.totalInvariantViolations === 0
            && cohortAudit7.summary.allHoldsPreserved === true
            && cohortAudit7.summary.zeroDatedEventProblems === true,
        semanticVsProvenanceDriftDocumentedWithoutTouchingTestFixtures:
            f06DriftNote.semanticDigestsUnchangedAcrossCohort === true,
    };

    // ---- G04-G05: Cumulative Live Witnesses (#989 62, #1001 18, Anti 2, Boundary Charts) ----
    const wave23Doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RELATIVE_PATHS.wave23Handoff), 'utf8'));
    const wave24_1001Doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RELATIVE_PATHS.wave24Evidence1001), 'utf8'));
    const wave25Anti2Doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RELATIVE_PATHS.wave25Anti2Validation), 'utf8'));
    const cohort1Doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RELATIVE_PATHS.wave25Cohort1), 'utf8'));
    const cohort2Doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RELATIVE_PATHS.wave25Cohort2), 'utf8'));
    const cohort3Doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, RELATIVE_PATHS.wave25Cohort3), 'utf8'));

    const d01Witnesses = wave23Doc.workstreamD01_formationImplementationReadiness.actionableFormationSpecs.flatMap((s) => s.liveWitnesses);
    const d02Groups = wave23Doc.workstreamD02_tuHoaPhiTinhKhamThienContracts.discriminatingLiveWitnesses;
    const d02Witnesses = [
        ...d02Groups.phiTinhAndLaiNhanWitnesses6,
        ...d02Groups.disputedStemD3AndGraphWitnesses5,
        ...d02Groups.temporalAndGateWitnesses6,
    ];
    const d03Witnesses = wave23Doc.workstreamD03_controlledSynthesisContracts.axisContracts7.flatMap((a) => a.liveCastLocalChartWitnesses);

    let w23Passed = 0;
    for (const w of d01Witnesses) {
        const r = w.input ?? w.birthInput;
        const c = castLocalChart({ day: r.day, month: r.month, year: r.year, hour: r.hour, gender: r.gender === 0 ? -1 : r.gender }).normalizedChart;
        const res = integrationHub.evaluateAllWave24ReconciledFormations(c);
        if (c.ok && res.ok && res.publication === 'WITHHELD') w23Passed += 1;
    }
    for (const w of d02Witnesses) {
        const r = w.input ?? w.birthInput;
        const c = castLocalChart({ day: r.day, month: r.month, year: r.year, hour: r.hour, gender: r.gender === 0 ? -1 : r.gender }).normalizedChart;
        const song = integrationHub.evaluateNatalStaticSongLocAndKyAntecedents(c);
        const wanli = integrationHub.compareChartAgainstWanli1607Provenance(c);
        if (c.ok && song.ok && wanli.ok && song.netting === false) w23Passed += 1;
    }
    for (const w of d03Witnesses) {
        const r = w.input ?? w.birthInput;
        const res = integrationHub.evaluateControlledSynthesisAxes({ day: r.day, month: r.month, year: r.year, hour: r.hour, gender: r.gender === 0 ? -1 : r.gender });
        if (res.ok && res.publication === 'WITHHELD' && res.winnerProfileId === null && res.netting === false) w23Passed += 1;
    }

    const w24Rules18 = wave24_1001Doc.workstreamD06_D08_sevenAxis18RuleSynthesisAudit.naturalGroupings3.flatMap(
        (g) => g.axes.flatMap((ax) => ax.auditedRules)
    );
    let w24_1001Passed = 0;
    for (const entry of w24Rules18) {
        const r = entry.discriminatingWitness.snapshot.input;
        const res = integrationHub.evaluateWave25ControlledSynthesisCorrectness(
            { day: r.day, month: r.month, year: r.year, hour: r.hour, gender: r.gender === 0 ? -1 : r.gender },
            { v3Runtime: defaultV3Release }
        );
        if (res.ok && res.claimedActivatedCount === 0 && res.partialOrBlockedInEligibleCount === 0) {
            w24_1001Passed += 1;
        }
    }

    // Anti 2 Wave 25 witnesses + post-PR-#1009 remediated boundary assertions
    const c22Input = wave25Anti2Doc.workstreamE01_combo22D3BypassAudit.witnessSnapshot.input;
    const c22Chart = castLocalChart(c22Input).normalizedChart;
    const c22ClosedPipe = integrationHub.evaluateWholeChartPipeline(c22Input, { includeWave24Reconciliation: true });
    const c22ReconClosed = integrationHub.evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart);

    const c01HoaLinhInput = wave25Anti2Doc.workstreamE03_E04_formationsAndCatalog63Audit.combo01Audit.hoaLinhWitness.snapshot.input;
    const c01HoaLinhChart = castLocalChart(c01HoaLinhInput).normalizedChart;
    const probeD3All = createInertSpecProbeToken({ d1BrightnessActive: true, d3TuHoaActive: true, sp01MarkerActive: true });
    const c01Wave25Linh = integrationHub.evaluateWave25Combo01TuPhu(c01HoaLinhChart, { probeToken: probeD3All });

    const anti2Additions10 = wave25Anti2Doc.workstreamE08_E10_synthesisAndGoldenHandoff.goldenCorpusAndHandoff.wave25CompactNonDuplicateAdditions10;
    let anti2AdditionsPassed = 0;
    for (const item of anti2Additions10) {
        const pipe = integrationHub.evaluateWholeChartPipeline(item.liveSnapshot.input, {
            includeWave24Reconciliation: true,
            includeTemporalWpqContracts: true,
            includeControlledSynthesisAxes: true,
        });
        const isLeapDay15 =
            item.liveSnapshot?.lunarDate?.isLeapMonth === true
            && item.liveSnapshot?.lunarDate?.lunarDay === 15;
        const expectedOutcomeOk = isLeapDay15
            ? (
                pipe.ok === false
                && pipe.reasonCode === 'LEAP_MONTH_DAY15_SPLIT_CONFLICT'
                && pipe.layers?.layer3?.temporalPointers?.temporalWpqContracts?.ok === true
                && pipe.layers?.layer3?.songLocAndSongKyContract?.reasonCode === 'LEAP_MONTH_DAY15_SPLIT_CONFLICT'
            )
            : pipe.ok === true;
        if (
            expectedOutcomeOk
            && pipe.publication === 'WITHHELD'
            && pipe.provenance?.chartDigest === item.liveSnapshot.chartDigest
        ) {
            anti2AdditionsPassed += 1;
        }
    }

    const dqLeap15 = integrationHub.evaluateDauQuanAndLeapBoundaryContract({ day: 5, month: 4, year: 2023, hour: 10, gender: 1 }, sampleViewDate);
    const pipe2117 = integrationHub.evaluateWholeChartPipeline({ day: 1, month: 2, year: 2117, hour: 12, gender: 1 }, {
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
    });
    const goldenRes = integrationHub.verifyGoldenChartCorpus();

    const g04G05Checks = {
        allWave25CohortPinsIntact:
            wave23Doc.packageSha256 === EXPECTED_WAVE25_PINS.wave23HandoffPackageSha256
            && wave24_1001Doc.packageSha256 === EXPECTED_WAVE25_PINS.wave24Evidence1001PackageSha256
            && wave25Anti2Doc.packageSha256 === EXPECTED_WAVE25_PINS.wave25Anti2ValidationPackageSha256
            && cohort1Doc.packageSha256 === EXPECTED_WAVE25_PINS.wave25Cohort1PackageSha256
            && cohort2Doc.artifactSha256 === EXPECTED_WAVE25_PINS.wave25Cohort2ArtifactSha256
            && cohort3Doc.artifactSha256 === EXPECTED_WAVE25_PINS.wave25Cohort3ArtifactSha256,
        all62Wave23LiveWitnessesPass: w23Passed === 62,
        all18Wave24_1001WitnessesPass: w24_1001Passed === 18,
        anti2GoldenAdditions10Verified: anti2Additions10.length === 10 && anti2AdditionsPassed === 10,
        goldenCorpus106Verified: goldenRes.ok === true && goldenRes.totalEntriesEvaluated === 106,
        boundaryCombo22D3ClosedDefaultEnforced:
            c22ReconClosed.state === 'UNRESOLVED'
            && c22ClosedPipe.layers.layer2.wave24FormationsReconciliation.workstreamC.C02_combo_22.state === 'UNRESOLVED',
        boundaryCombo01HoaLinhEnforcedInWave25:
            c01Wave25Linh.state === 'PHA_CACH_BROKEN'
            && c01Wave25Linh.matchedBreakerStars.includes('linh_tinh'),
        boundaryDauQuanLeap15And2117UncertainVerified:
            dqLeap15.ok === true
            && dqLeap15.leapAndBoundaryContract.classicalMajorLeapGateStatus === 'SUPPORTED_WITH_CONVENTION'
            && pipe2117.ok === false
            && pipe2117.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
    };

    // ---- G06-G07: Catalog-vs-Executable Regression (63, 120, 400, 44, 7/18) ----
    const disp63 = verifyTrungChau63CatalogDisposition();
    const laiNhan120 = enumerateAll120LaiNhanStates();
    const tuHoa400 = inspectCrossSchoolTuHoaStemMatrix();
    let tuHoaAttested = 0;
    let tuHoaUnresolved = 0;
    for (const stemEntry of tuHoa400.stems) {
        for (const slotEntry of stemEntry.slots) {
            for (const pid of tuHoa400.profileIds) {
                if (slotEntry.carriersByProfile[pid] === 'UNRESOLVED_OR_GATED') tuHoaUnresolved += 1;
                else tuHoaAttested += 1;
            }
        }
    }
    const wanli44 = integrationHub.inspectWanli1607HistoricalMatrix();
    const synth25 = integrationHub.evaluateWave25ControlledSynthesisCorrectness(sampleBirth, { v3Runtime: defaultV3Release });

    const g06G07Checks = {
        formations63PartitionExact58Integrated1Gated4Deprecated:
            disp63.ok === true
            && disp63.totalReconciled === 63
            && EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalUniqueModeledCount === 58
            && disp63.countsByCategory.TEMPORALLY_DEPENDENT_D7 === 1
            && disp63.countsByCategory.CATALOG_REMAPPED_OR_DEPRECATED === 4,
        laiNhan120StatesZeroTiSuu:
            laiNhan120.length === 120 && laiNhan120.every((s) => s.laiNhanBranchId >= 3 && s.laiNhanBranchId <= 12),
        tuHoa400Slots381Attested19Unresolved:
            tuHoaAttested === 381 && tuHoaUnresolved === 19 && UNATTESTED_FOLK_TU_HOA_SWAPS.length === 9 && tuHoa400.winnerProfileId === null,
        wanli44Records6_10_23_5:
            wanli44.ok === true
            && wanli44.totalRecords === 44
            && wanli44.dispositionCounts.CONDITIONAL_EQUIVALENCE === 6
            && wanli44.dispositionCounts.NAME_COLLISION === 10
            && wanli44.dispositionCounts.PLACEMENT_CONFLICT === 23
            && wanli44.dispositionCounts.PALACE_SCOPE_CONFLICT === 5,
        synthesis7Axes18Rules5Implemented8Partial5Blocked:
            synth25.ok === true
            && Object.keys(synth25.ruleDispositionsById).length === 18
            && synth25.ruleImplementationStatusSummary.IMPLEMENTED === 5
            && synth25.ruleImplementationStatusSummary.PARTIAL === 8
            && synth25.ruleImplementationStatusSummary.BLOCKED_BY_GATE === 5
            && synth25.partialOrBlockedInEligibleCount === 0
            && synth25.claimedActivatedCount === 0,
    };

    // ---- G08: Hostile Inputs & Live HTTP Public/Private Isolation ----
    let trapHits = 0;
    let getterHits = 0;
    const trapProxy = (t = {}) => new Proxy(t, {
        get() { trapHits += 1; throw new Error('PROXY_GET'); },
        ownKeys() { trapHits += 1; throw new Error('PROXY_OWNKEYS'); },
        getOwnPropertyDescriptor() { trapHits += 1; throw new Error('PROXY_DESC'); },
    });
    const getterBirth = { day: 15, month: 6, year: 1990, hour: 8 };
    Object.defineProperty(getterBirth, 'gender', {
        enumerable: true,
        get() { getterHits += 1; throw new Error('GETTER_GENDER'); },
    });
    const cyclicObj = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    cyclicObj.self = cyclicObj;
    const protoPollute = JSON.parse('{"day":15,"month":6,"year":1990,"hour":8,"gender":1,"__proto__":{"w25Polluted":true}}');
    let deepCursor = {};
    const deepRoot = deepCursor;
    for (let i = 0; i < 60; i += 1) {
        deepCursor.next = {};
        deepCursor = deepCursor.next;
    }

    const hostileOutputs = [
        integrationHub.evaluateWholeChartPipeline(trapProxy(sampleBirth)),
        integrationHub.evaluateWholeChartPipeline(getterBirth),
        integrationHub.evaluateWholeChartPipeline(cyclicObj),
        integrationHub.evaluateWholeChartPipeline(protoPollute),
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { schoolProfileId: 'UNKNOWN_PROFILE_XYZ' }),
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { viewDate: { day: 1, month: 2, year: 2117 } }),
        integrationHub.evaluateWholeChartPipeline(sampleBirth, { queryYear: 2027, viewDate: sampleViewDate }),
        integrationHub.evaluateWholeChartPipeline(deepRoot),
        integrationHub.buildM6EvidenceBridgeSync(trapProxy(sampleBirth)),
        integrationHub.buildM6EvidenceBridgeSync(getterBirth),
        integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { releasedSynthesis: { ok: true } }),
        integrationHub.buildM6EvidenceBridgeSync(sampleBirth, { unexpectedFlag: true }),
        integrationHub.evaluateWave25Combo01TuPhu(trapProxy(sampleChart)),
        integrationHub.evaluateWave25TemporalTransitBoundaries(trapProxy(sampleBirth), sampleViewDate),
        integrationHub.evaluateWave25ControlledSynthesisCorrectness(trapProxy(sampleBirth)),
    ];

    const staticIsolation = runStaticIsolationScan(REPO_ROOT);
    const httpIsolation = await runLiveHttpIsolationGuard(REPO_ROOT);
    const liveActive = activeDecisions();
    const g08Checks = {
        allHostilePayloadsFailedClosedWithWithheldLock:
            hostileOutputs.every((r) => r && r.ok === false && r.publication === 'WITHHELD' && r.interpretationAllowed === false),
        zeroProxyTrapsAndZeroGettersExecuted: trapHits === 0 && getterHits === 0,
        objectPrototypeUnpolluted: Object.prototype.w25Polluted === undefined,
        staticIsolationPassed: staticIsolation.passed === true,
        liveHttpIsolationPassed: httpIsolation.passed === true,
        domainHoldsD2D3NonNatalD4D5D7StrictlyInactive:
            !liveActive.has(DK.D2_STRUCT)
            && !liveActive.has(DK.D4_A)
            && !liveActive.has('MDC-D4/1#D4-SYN')
            && !liveActive.has('MDC-D5/1#D5-VCD')
            && !liveActive.has(DK.D7_LN1),
    };

    // ---- H01-H05: File Hygiene, Line Caps & Cross-Anti Handoff Readiness ----
    const ownedPaths = [
        path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'),
        path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'),
        TEST_PATH,
        README_PATH,
        ANTI1_HANDOFF_PATH,
        READINESS_MATRIX_PATH,
        __filename,
    ];
    const fileHygiene = ownedPaths.map((p) => {
        const h = checkFileLfAndPathHygiene(p);
        const lineCount = h.exists ? fs.readFileSync(p, 'utf8').split('\n').length - 1 : 0;
        return {
            file: path.relative(REPO_ROOT, p).replace(/\\/g, '/'),
            passed: h.passed,
            under4500Lines: lineCount > 0 && lineCount < 4500,
        };
    });
    const docLinkCheck = (mdPath) => {
        if (!fs.existsSync(mdPath)) return ['MISSING_MD'];
        const probs = checkMarkdownFile(mdPath, REPO_ROOT);
        return probs.filter(
            (b) => !(
                !fs.existsSync(ARTIFACT_PATH)
                && typeof b === 'object'
                && b !== null
                && b.raw === './wave25-integration-and-readiness.v1.json'
            )
        );
    };
    const h01ToH05Checks = {
        allOwnedFilesLfOnlyZeroLeaksUnder4500Lines: fileHygiene.every((f) => f.passed && f.under4500Lines),
        allOwnedMarkdownLinksValid: [README_PATH, ANTI1_HANDOFF_PATH, READINESS_MATRIX_PATH].every(
            (p) => docLinkCheck(p).length === 0
        ),
        canonical12PalacesAnd518400AlgebraIntact:
            PALACE_FUNCTION_ORDER.length === 12
            && SEXAGENARY_TOTAL_STATES === 518400
            && TRUNG_CHAU_ORBITS.length === 6
            && SIXTY_STAR_SYSTEM_IDS.length === 60
            && TWELVE_VCD_AXIS_IDS.length === 12,
    };

    const sections = {
        F01_F03_integrationHubFixesAndBarrel: {
            checks: f01ToF03Checks,
            wave24ExportCount,
            wave25AddedExportCount: REQUIRED_WAVE25_BARREL_EXPORTS.length,
            passed: exactAnd(f01ToF03Checks),
        },
        F04_cacheAndContextLifecycle: {
            checks: f04Checks,
            passed: exactAnd(f04Checks),
        },
        F05_benchmark7Chart: {
            checks: f05Checks,
            measuredRun: benchmarkRecord,
            passed: exactAnd(f05Checks),
        },
        F06_semanticDigestVsProvenanceDriftBoundary: {
            driftAnalysis: f06DriftNote,
            passed: f06DriftNote.semanticDigestsUnchangedAcrossCohort === true,
        },
        G03_m6m7AuditAndStructuralConsistency: {
            checks: g03Checks,
            cohortSize: cohortAudit7.summary.cohortSize,
            privateGapCount: cohortAudit7.summary.privateGapCount,
            anti1SharedRuntimeGapCount: cohortAudit7.summary.anti1SharedRuntimeGapCount,
            totalInvariantViolations: cohortAudit7.summary.totalInvariantViolations,
            passed: exactAnd(g03Checks),
        },
        G04_G05_liveWitnessesAndBoundaryCharts: {
            checks: g04G05Checks,
            wave23PassedCount: w23Passed,
            wave24_1001PassedCount: w24_1001Passed,
            anti2GoldenAdditionsPassedCount: anti2AdditionsPassed,
            goldenCorpusTotalCount: goldenRes.totalEntriesEvaluated,
            passed: exactAnd(g04G05Checks),
        },
        G06_G07_catalogAndExecutableRegression: {
            checks: g06G07Checks,
            formationsTotal: disp63.totalReconciled,
            laiNhanCount: laiNhan120.length,
            tuHoaTotalSlots: tuHoaAttested + tuHoaUnresolved,
            tuHoaAttestedCount: tuHoaAttested,
            tuHoaUnresolvedCount: tuHoaUnresolved,
            wanli1607TotalRecords: wanli44.totalRecords,
            synthesisAxesCount: 7,
            synthesisRulesCount: 18,
            passed: exactAnd(g06G07Checks),
        },
        G08_hostileInputsAndHttpIsolation: {
            checks: g08Checks,
            hostilePayloadCount: hostileOutputs.length,
            trapHits,
            getterHits,
            passed: exactAnd(g08Checks),
        },
        H01_H05_artifactHygieneAndCrossAntiHandoffs: {
            checks: h01ToH05Checks,
            fileHygiene,
            passed: exactAnd(h01ToH05Checks),
        },
    };

    const allChecksPassed = exactAnd(
        Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.passed]))
    );

    const body = {
        schema: ARTIFACT_SCHEMA,
        wave: 'WAVE_25',
        cohort: 'COHORT_4_INTEGRATION_AND_READINESS',
        status: 'INERT',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        httpRoutes: false,
        promotedToCatalog: false,
        runtimeActivated: false,
        d2Adopted: false,
        d3NatalAdoptedInPrivateHub: false,
        d3NonNatalAdopted: false,
        d4Adopted: false,
        d5Adopted: false,
        d7Adopted: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
        winnerProfileId: null,
        universalPrecedence: false,
        definiteFutureEventPredictionsAllowed: false,
        decisionOutcome: 'AI_NO_DECISION',
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        expertVerified: false,
        allChecksPassed,
        pinnedUpstreamDigests: EXPECTED_WAVE25_PINS,
        sections,
    };

    const forbidden = collectForbiddenEvaluativeKeys(body);
    if (forbidden.length > 0) {
        throw new Error(`FORBIDDEN_EVALUATIVE_KEYS:${forbidden.join(',')}`);
    }
    const dated = datedEventProblems(body);
    if (dated.length > 0) {
        throw new Error(`DATED_EVENT_PROBLEMS:${dated.join(',')}`);
    }
    if (!allChecksPassed) {
        const failed = Object.entries(sections)
            .filter(([, s]) => !s.passed)
            .map(([k]) => k);
        throw new Error(`WAVE25_INTEGRATION_READINESS_FAILED:${failed.join(',')}`);
    }

    const artifactSha256 = sha256Canonical(body);
    return { ...body, artifactSha256 };
}

async function main() {
    const checkMode = process.argv.includes('--check');
    let recordedBenchmark = null;
    if (checkMode && fs.existsSync(ARTIFACT_PATH)) {
        const existingJson = JSON.parse(fs.readFileSync(ARTIFACT_PATH, 'utf8'));
        recordedBenchmark = existingJson?.sections?.F05_benchmark7Chart?.measuredRun ?? null;
    }

    const artifact = await buildWave25IntegrationAndReadinessArtifact({ recordedBenchmark });
    const serialized = `${JSON.stringify(artifact, null, 2)}\n`;

    if (checkMode) {
        if (!fs.existsSync(ARTIFACT_PATH)) {
            console.error(`Missing Wave 25 integration artifact: ${ARTIFACT_PATH}`);
            process.exit(1);
        }
        const rawBuf = fs.readFileSync(ARTIFACT_PATH);
        if (rawBuf.includes(0x0d)) {
            console.error(`CRLF detected in ${ARTIFACT_PATH}`);
            process.exit(1);
        }
        const existing = rawBuf.toString('utf8');
        if (existing !== serialized) {
            console.error('Wave 25 integration & readiness artifact DRIFT detected. Re-run without --check to regenerate.');
            process.exit(1);
        }
        console.log(
            `Wave 25 integration & readiness CHECK PASSED (allChecksPassed=${artifact.allChecksPassed}, `
            + `62/62 #989 + 18/18 #1001 + 0/0/0 M6/M7 gaps, sha256=${artifact.artifactSha256})`
        );
        return;
    }

    fs.mkdirSync(path.dirname(ARTIFACT_PATH), { recursive: true });
    fs.writeFileSync(ARTIFACT_PATH, serialized, 'utf8');
    console.log(
        `Generated ${path.relative(REPO_ROOT, ARTIFACT_PATH).replace(/\\/g, '/')} `
        + `(allChecksPassed=${artifact.allChecksPassed}, sha256=${artifact.artifactSha256})`
    );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
