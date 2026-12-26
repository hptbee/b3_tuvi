// [Anti3][Integration] Wave 25 Cohort 4 Integration Hardening, Cache & Context Lifecycle,
// M6/M7 Consistency, Cumulative Witnesses (#989 62 + #1001 18 + Anti 2), Hostile Security QA,
// Public/Private HTTP Isolation, and Readiness Handoffs Test Suite (Workstreams F, G, H).
// Zero wall-clock flakiness: performance/benchmark runs live inside build-and-verify.mjs only.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { createInertSpecProbeToken } from '../private/formationsV3Ext/index.js';
import * as integrationHub from '../private/integrationHub/index.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
    auditM6M7ConsistencyOnChartAsync,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    createTemporalEvalContext,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateDaiVanAndTrangSinhProfileWithContext,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTieuVanAndLuuTinhOverlayWithContext,
    evaluateTrungChauThreePlateOverlay,
    evaluateTrungChauThreePlateOverlayWithContext,
    getContextNatalRecord,
    getContextTemporalEvaluation,
} from '../private/phiTinh/index.js';
import {
    REQUIRED_WAVE24_BARREL_EXPORTS,
    checkFileLfAndPathHygiene,
    collectForbiddenEvaluativeKeys,
    exactAnd,
    runLiveHttpIsolationGuard,
    runStaticIsolationScan,
    sha256Canonical,
} from '../../docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs';
import {
    ANTI1_HANDOFF_PATH,
    ARTIFACT_PATH,
    ARTIFACT_SCHEMA,
    EXPECTED_WAVE25_PINS,
    READINESS_MATRIX_PATH,
    README_PATH,
    RELATIVE_PATHS,
    REPO_ROOT,
    REQUIRED_WAVE25_BARREL_EXPORTS,
    buildWave25IntegrationAndReadinessArtifact,
} from '../../docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs';
import { verifyHistoricalJsonDigest } from '../../scripts/qa/liveReleaseInvariants.mjs';

const __filename = fileURLToPath(import.meta.url);
const SAMPLE_BIRTH = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const SAMPLE_BIRTH_B = Object.freeze({ day: 15, month: 6, year: 1991, hour: 8, gender: 1 });
const SAMPLE_VIEW_DATE = Object.freeze({ day: 15, month: 6, year: 2026 });
const SAMPLE_VIEW_DATE_B = Object.freeze({ day: 1, month: 6, year: 2027 });

describe('Anti 3 Wave 25 Cohort 4 — Integration Hardening, Cache Lifecycle & Readiness (F, G, H)', () => {
    it('F01–F03: enforces ALLOWED_BRIDGE_OPTION_KEYS, fail-closed malformed releasedSynthesis, single-pass diag+axes, and 93+13 barrel exports', () => {
        for (const [cohort, names] of Object.entries(REQUIRED_WAVE24_BARREL_EXPORTS)) {
            for (const sym of names) {
                assert.equal(Object.hasOwn(integrationHub, sym) && integrationHub[sym] !== undefined, true, `Missing W24 [${cohort}]: ${sym}`);
            }
        }
        for (const sym of REQUIRED_WAVE25_BARREL_EXPORTS) {
            assert.equal(Object.hasOwn(integrationHub, sym) && integrationHub[sym] !== undefined, true, `Missing W25: ${sym}`);
        }

        // m6EvidenceBridge: unknown option rejected fail-closed; spoof flag still captured; malformed releasedSynthesis never throws
        const badOpt = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { unexpectedBridgeOpt: true });
        assert.equal(badOpt.ok, false);
        assert.equal(badOpt.reasonCode, 'INVALID_OPTIONS');
        assert.equal(badOpt.publication, 'WITHHELD');

        const spoofOpt = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { approvedForInterpretation: true });
        assert.equal(spoofOpt.publication, 'WITHHELD');
        assert.equal(spoofOpt.interpretationAllowed, false);
        assert.ok(spoofOpt.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'));
        assert.ok(spoofOpt.spoofedFlags.includes('approvedForInterpretation'));

        for (const badSyn of [
            { ok: true },
            { ok: true, schema: 'b3.private-released-synthesis/1' },
            { ok: true, schema: 'b3.private-released-synthesis/1', wholeChart: {} },
            { ok: true, schema: 'b3.private-released-synthesis/1', wholeChart: { evidenceIndex: [] }, palaces: [] },
        ]) {
            const refused = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { releasedSynthesis: badSyn });
            assert.equal(refused.ok, false);
            assert.equal(refused.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
            assert.equal(refused.publication, 'WITHHELD');
            assert.equal(refused.interpretationAllowed, false);
        }

        // Semi-valid releasedSynthesis payloads with malformed array elements or nested fields fail closed cleanly
        const baseBridge = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH);
        assert.equal(baseBridge.ok, true);
        const validSyn = baseBridge.releasedEditorialEnvelope.releasedSynthesis;
        const mutators = [
            (s) => { s.evidenceUnits = 'not-an-array'; },
            (s) => { s.evidenceUnits = [null]; },
            (s) => { s.wholeChart.evidenceIndex = ['bad-element']; },
            (s) => { s.wholeChart.phucTaiQuanLinkage.palaces = [123]; },
            (s) => { s.wholeChart.formationLinkage.items = [null]; },
            (s) => { s.wholeChart.countervailingGroups = ['bad-group']; },
            (s) => { s.palaces[0].gaps = ['bad-gap']; },
            (s) => { s.palaces[0].groups.unresolved = [null]; },
            (s) => { s.palaces[0].evidence = [42]; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.geometry.giap = 'menh'; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.geometry.giap = [123]; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.countervailingPolarity = { countervailingPairs: 'bad' }; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.countervailingPolarity = { countervailingPairs: [null] }; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.countervailingPolarity = { polaritiesPresent: 123 }; },
        ];
        for (const mutate of mutators) {
            const crafted = structuredClone(validSyn);
            mutate(crafted);
            const refused = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { releasedSynthesis: crafted });
            assert.equal(refused.ok, false);
            assert.equal(refused.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
            assert.equal(refused.publication, 'WITHHELD');
            assert.equal(refused.interpretationAllowed, false);
        }

        // wholeChartPipeline: default-off bit-identical; non-boolean opt-in fail-closed; diag+axes single evaluation parity
        const defA = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        const defFalse = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeWave24Reconciliation: false,
            includeTemporalWpqContracts: false,
            includeControlledSynthesisAxes: false,
            includeControlledSynthesisDiagnostic: false,
            includeMultiPlateDiagnostic: false,
        });
        assert.equal(defA.ok, true);
        assert.equal(isDeepStrictEqual(defA, defFalse), true);

        for (const badOpts of [
            { includeWave24Reconciliation: 'true' },
            { includeTemporalWpqContracts: 1 },
            { includeControlledSynthesisAxes: null },
            { includeControlledSynthesisDiagnostic: 'yes' },
            { includeMultiPlateDiagnostic: {} },
        ]) {
            const r = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, badOpts);
            assert.equal(r.ok, false);
            assert.equal(r.reasonCode, 'INVALID_OPTIONS');
        }

        const axesOnly = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeControlledSynthesisAxes: true,
        });
        const diagOnly = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeControlledSynthesisDiagnostic: true,
        });
        const both = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeControlledSynthesisDiagnostic: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(both.ok, true);
        assert.equal(
            both.layers.layer4.controlledSynthesisAxes.axesDigestSha256,
            diagOnly.layers.layer4.controlledSynthesisDiagnostic.layer4ControlledSynthesis.contractSynthesisAxes.axesDigestSha256
        );
        assert.equal(
            isDeepStrictEqual(both.layers.layer4.controlledSynthesisAxes, axesOnly.layers.layer4.controlledSynthesisAxes),
            true
        );

        const axesUndef = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: undefined,
            includeControlledSynthesisAxes: true,
        });
        const bothUndef = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: undefined,
            includeControlledSynthesisDiagnostic: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(bothUndef.ok, true);
        assert.equal(
            isDeepStrictEqual(bothUndef.layers.layer4.controlledSynthesisAxes, axesUndef.layers.layer4.controlledSynthesisAxes),
            true
        );

        const axesRt = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: defaultV3Release,
            includeControlledSynthesisAxes: true,
        });
        const bothRt = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: defaultV3Release,
            includeControlledSynthesisDiagnostic: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(
            isDeepStrictEqual(bothRt.layers.layer4.controlledSynthesisAxes, axesRt.layers.layer4.controlledSynthesisAxes),
            true
        );
    });

    it('F04 & F06: verifies #983/#976 cache & context lifecycle across years, profiles, mutations, nested inputs, and concurrent Promise.all', async () => {
        const baseline = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        const nestedBirth = integrationHub.evaluateWholeChartPipeline({ birthInput: { ...SAMPLE_BIRTH } }, { viewDate: SAMPLE_VIEW_DATE });
        const nestedChart = integrationHub.evaluateWholeChartPipeline(
            { normalizedChart: castLocalChart(SAMPLE_BIRTH).normalizedChart },
            { viewDate: SAMPLE_VIEW_DATE }
        );
        assert.equal(isDeepStrictEqual(nestedBirth, baseline), true);
        assert.equal(isDeepStrictEqual(nestedChart, baseline), true);

        const mutBirth = { ...SAMPLE_BIRTH };
        const mutDate = { day: 16, month: 2, year: 2026 };
        const ctx = createTemporalEvalContext();
        const t1 = evaluateTieuVanAndLuuTinhOverlayWithContext(mutBirth, mutDate, undefined, ctx);
        const rec1 = getContextNatalRecord(mutBirth, ctx);
        mutDate.day = 17;
        const t2 = evaluateTieuVanAndLuuTinhOverlayWithContext(mutBirth, mutDate, undefined, ctx);
        mutBirth.year = SAMPLE_BIRTH_B.year;
        const rec2 = getContextNatalRecord(mutBirth, ctx);
        const t3 = evaluateTrungChauThreePlateOverlayWithContext(mutBirth, mutDate, undefined, ctx);

        assert.equal(t1.viewingLunarYear, 2025);
        assert.equal(t2.viewingLunarYear, 2026);
        assert.equal(isDeepStrictEqual(t2, evaluateTieuVanAndLuuTinhOverlay(SAMPLE_BIRTH, { day: 17, month: 2, year: 2026 })), true);
        assert.equal(isDeepStrictEqual(t3, evaluateTrungChauThreePlateOverlay(SAMPLE_BIRTH_B, { day: 17, month: 2, year: 2026 })), true);
        assert.notEqual(rec1.digest, rec2.digest);
        assert.equal(
            isDeepStrictEqual(
                evaluateDaiVanAndTrangSinhProfileWithContext(SAMPLE_BIRTH, undefined, ctx),
                evaluateDaiVanAndTrangSinhProfile(SAMPLE_BIRTH)
            ),
            true
        );
        assert.ok(getContextTemporalEvaluation(ctx, { day: 17, month: 2, year: 2026 })?.ev);

        const [pA, pB, bA, bB, aA, aB] = await Promise.all([
            Promise.resolve().then(() => integrationHub.evaluateWholeChartPipeline({ ...SAMPLE_BIRTH }, { viewDate: { ...SAMPLE_VIEW_DATE }, includeWave24Reconciliation: true })),
            Promise.resolve().then(() => integrationHub.evaluateWholeChartPipeline({ ...SAMPLE_BIRTH_B }, { viewDate: { ...SAMPLE_VIEW_DATE_B }, includeControlledSynthesisAxes: true })),
            integrationHub.buildM6EvidenceBridge({ ...SAMPLE_BIRTH }),
            integrationHub.buildM6EvidenceBridge({ ...SAMPLE_BIRTH_B }),
            auditM6M7ConsistencyOnChartAsync({ ...SAMPLE_BIRTH }, { viewDate: { ...SAMPLE_VIEW_DATE } }),
            auditM6M7ConsistencyOnChartAsync({ ...SAMPLE_BIRTH_B }, { viewDate: { ...SAMPLE_VIEW_DATE_B } }),
        ]);
        assert.equal(isDeepStrictEqual(pA, integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE, includeWave24Reconciliation: true })), true);
        assert.equal(isDeepStrictEqual(pB, integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH_B, { viewDate: SAMPLE_VIEW_DATE_B, includeControlledSynthesisAxes: true })), true);
        assert.equal(isDeepStrictEqual(bA, integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH)), true);
        assert.equal(isDeepStrictEqual(bB, integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH_B)), true);
        assert.equal(aA.ok && aB.ok, true);
    });

    it('G03–G08: verifies M6/M7 0/0/0 gaps, 62+18+Anti2 witnesses, boundary cases, hostile inputs, HTTP isolation, and Wave 25 artifact parity', async () => {
        const cohortAudit = auditM6M7CohortConsistency(DEFAULT_WAVE12_AUDIT_COHORT);
        assert.equal(cohortAudit.ok, true);
        assert.equal(cohortAudit.summary.cohortSize, 7);
        assert.equal(cohortAudit.summary.privateGapCount, 0);
        assert.equal(cohortAudit.summary.anti1SharedRuntimeGapCount, 0);
        assert.equal(cohortAudit.summary.totalInvariantViolations, 0);

        const staticScan = runStaticIsolationScan(REPO_ROOT);
        assert.equal(staticScan.passed, true);
        const httpGuard = await runLiveHttpIsolationGuard(REPO_ROOT);
        assert.equal(httpGuard.passed, true);

        const existingOnDisk = JSON.parse(fs.readFileSync(ARTIFACT_PATH, 'utf8'));
        const artifact = await buildWave25IntegrationAndReadinessArtifact({
            recordedBenchmark: existingOnDisk.sections.F05_benchmark7Chart.measuredRun,
        });
        assert.equal(artifact.schema, ARTIFACT_SCHEMA);
        assert.equal(artifact.allChecksPassed, true);
        assert.equal(artifact.publication, 'WITHHELD');
        assert.equal(artifact.editorialRelease, 'WITHHELD');
        assert.equal(artifact.interpretationAllowed, false);
        assert.equal(artifact.publicExposure, false);
        assert.equal(artifact.scoring, 'NONE');
        assert.equal(artifact.netting, false);
        assert.equal(artifact.winnerProfileId, null);
        assert.equal(artifact.d2Adopted, false);
        assert.equal(artifact.d4Adopted, false);
        assert.equal(artifact.d5Adopted, false);
        assert.equal(artifact.d7Adopted, false);
        assert.deepEqual(artifact.pinnedUpstreamDigests, EXPECTED_WAVE25_PINS);

        for (const [secName, sec] of Object.entries(artifact.sections)) {
            assert.equal(sec.passed, true, `Expected section ${secName} to pass`);
            if (sec.checks) {
                assert.equal(sec.passed, exactAnd(sec.checks), `Non-exact-AND on ${secName}`);
            }
        }

        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.wave23PassedCount, 62);
        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.wave24_1001PassedCount, 18);
        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.anti2GoldenAdditionsPassedCount, 10);
        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.goldenCorpusTotalCount, 106);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.formationsTotal, 63);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.laiNhanCount, 120);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.tuHoaTotalSlots, 400);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.tuHoaAttestedCount, 381);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.tuHoaUnresolvedCount, 19);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.wanli1607TotalRecords, 44);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.synthesisAxesCount, 7);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.synthesisRulesCount, 18);
        assert.equal(artifact.sections.G08_hostileInputsAndHttpIsolation.trapHits, 0);
        assert.equal(artifact.sections.G08_hostileInputsAndHttpIsolation.getterHits, 0);

        // Verify live artifact SHA & zero forbidden keys / dated events / local path leaks
        const { artifactSha256, ...bodyWithoutDigest } = artifact;
        assert.deepEqual(collectForbiddenEvaluativeKeys(bodyWithoutDigest), []);
        assert.deepEqual(datedEventProblems(bodyWithoutDigest), []);
        assert.equal(sha256Canonical(bodyWithoutDigest), artifactSha256);
        assert.equal(verifyHistoricalJsonDigest(artifact, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);

        // Verify committed historical Wave 25 JSON keeps its self-digest, governance locks, and zero forbidden keys
        // without forcing deepEqual against live recomputation when unrelated files or reviewed V3 units advance.
        assert.equal(existingOnDisk.schema, ARTIFACT_SCHEMA);
        assert.equal(existingOnDisk.allChecksPassed, true);
        assert.equal(existingOnDisk.publication, 'WITHHELD');
        assert.equal(existingOnDisk.editorialRelease, 'WITHHELD');
        assert.equal(existingOnDisk.interpretationAllowed, false);
        assert.equal(existingOnDisk.publicExposure, false);
        assert.equal(verifyHistoricalJsonDigest(existingOnDisk, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);
        const { artifactSha256: _diskDigest, ...existingBody } = existingOnDisk;
        assert.deepEqual(collectForbiddenEvaluativeKeys(existingBody), []);
        assert.deepEqual(datedEventProblems(existingBody), []);

        // Verify all owned files are LF-only, zero path leaks, and strictly <4500L
        for (const p of [
            path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'),
            __filename,
            ARTIFACT_PATH,
            README_PATH,
            ANTI1_HANDOFF_PATH,
            READINESS_MATRIX_PATH,
            path.join(REPO_ROOT, 'docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs'),
        ]) {
            const h = checkFileLfAndPathHygiene(p);
            assert.equal(h.passed, true, `Hygiene failed for ${path.basename(p)}: ${JSON.stringify(h)}`);
            const lineCount = fs.readFileSync(p, 'utf8').split('\n').length - 1;
            assert.ok(lineCount > 0 && lineCount < 4500, `Line cap check failed for ${path.basename(p)}: ${lineCount}`);
        }

        // Verify Wave 25 Cohort 1..3 + Anti 2 handoff files exist on disk
        for (const rel of Object.values(RELATIVE_PATHS)) {
            assert.equal(fs.existsSync(path.join(REPO_ROOT, rel)), true, `Missing referenced file: ${rel}`);
        }
        // Verify combo_22 probe-gated vs closed-default boundary
        const probeD3 = createInertSpecProbeToken({ d3TuHoaActive: true });
        const c22Chart = castLocalChart({ day: 14, month: 3, year: 1975, hour: 22, gender: 1 }).normalizedChart;
        assert.equal(integrationHub.evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart).state, 'UNRESOLVED');
        assert.equal(integrationHub.evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart, { probeToken: probeD3 }).state, 'THANH_CACH');
    });
});
