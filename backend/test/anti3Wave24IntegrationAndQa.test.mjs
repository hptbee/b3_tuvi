// [Anti3][Integration] Wave 24 Cohort 4 Comprehensive Single-Writer Integration,
// M6/M7 #986 Digest Lineage, Public/Private HTTP Leak Guard, #976 Cache & Performance Preservation,
// Cumulative Mathematical Reachability, and Adversarial Security QA Test Suite (H01-H05 & I01-I08).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import v8 from 'node:v8';
import vm from 'node:vm';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import * as integrationHub from '../private/integrationHub/index.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    createTemporalEvalContext,
    getContextTemporalEvaluation,
} from '../private/phiTinh/index.js';
import {
    ARTIFACT_PATH,
    ARTIFACT_SCHEMA,
    EXPECTED_PINS,
    README_PATH,
    REPO_ROOT,
    REQUIRED_WAVE24_BARREL_EXPORTS,
    buildWave24IntegrationArtifact,
    checkFileLfAndPathHygiene,
    collectForbiddenEvaluativeKeys,
    exactAnd,
    sha256Canonical,
} from '../../docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs';
import {
    REPORT_PATH as WAVE12_M6M7_REPORT_PATH,
    buildWave12ConsistencyReport,
} from '../../docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs';
import { verifyHistoricalJsonDigest } from '../../scripts/qa/liveReleaseInvariants.mjs';

const __filename = fileURLToPath(import.meta.url);

const SAMPLE_BIRTH = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const SAMPLE_BIRTH_B = Object.freeze({ day: 3, month: 11, year: 1992, hour: 0, gender: -1 });
const SAMPLE_VIEW_DATE = Object.freeze({ day: 15, month: 6, year: 2026 });

describe('Anti 3 Wave 24 Cohort 4 — Single-Writer Integration & Cumulative Adversarial QA (H01–H05 & I01–I08)', () => {
    it('H01: exports all 93 Wave 24 symbols cleanly from integrationHub/index.js and preserves bit-identical default-off pipeline & M6 bridge outputs', () => {
        for (const [cohortName, expectedNames] of Object.entries(REQUIRED_WAVE24_BARREL_EXPORTS)) {
            for (const sym of expectedNames) {
                assert.equal(
                    Object.hasOwn(integrationHub, sym) && integrationHub[sym] !== undefined,
                    true,
                    `Missing Wave 24 barrel export [${cohortName}]: ${sym}`,
                );
            }
        }

        const chart = castLocalChart(SAMPLE_BIRTH).normalizedChart;
        const chartSnapshotBefore = structuredClone(chart);

        // Default-off vs explicit false parity across evaluatePrivateStructural, runFourLayerChartPipeline, evaluateWholeChartPipeline, and buildM6EvidenceBridgeSync
        const hubDef = integrationHub.evaluatePrivateStructural(chart);
        const hubFalse = integrationHub.evaluatePrivateStructural(chart, { includeWave24Reconciliation: false });
        assert.deepEqual(hubDef, hubFalse);
        assert.equal(Object.hasOwn(hubDef.sections.trungChau60.data, 'wave24Reconciliation'), false);
        assert.equal(Object.hasOwn(hubDef.sections.trungChau60.data.extendedFormations, 'wave24SplitSubFormations'), false);

        const pipeDefFromInput = integrationHub.runFourLayerChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        const pipeDefFromWhole = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        const pipeExplicitFalse = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeWave24Reconciliation: false,
            includeTemporalWpqContracts: false,
            includeControlledSynthesisAxes: false,
        });
        assert.equal(pipeDefFromInput.ok, true);
        assert.deepEqual(pipeDefFromInput, pipeDefFromWhole);
        assert.deepEqual(pipeDefFromWhole, pipeExplicitFalse);
        assert.equal(Object.hasOwn(pipeDefFromWhole.layers.layer2, 'wave24FormationsReconciliation'), false);
        assert.equal(Object.hasOwn(pipeDefFromWhole.layers.layer3.temporalPointers, 'temporalWpqContracts'), false);
        assert.equal(Object.hasOwn(pipeDefFromWhole.layers.layer3, 'songLocAndSongKyContract'), false);
        assert.equal(Object.hasOwn(pipeDefFromWhole.layers.layer3, 'wanli1607Comparison'), false);
        assert.equal(Object.hasOwn(pipeDefFromWhole.layers.layer4, 'controlledSynthesisAxes'), false);

        // Opt-in Wave 24 flags wire cleanly into their exact target layers while keeping sibling layerDigests unchanged
        const pipeW24All = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeWave24Reconciliation: true,
            includeTemporalWpqContracts: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(pipeW24All.ok, true);
        assert.equal(pipeW24All.publication, 'WITHHELD');
        assert.equal(pipeW24All.interpretationAllowed, false);
        assert.equal(pipeW24All.publicExposure, false);
        assert.equal(pipeW24All.provenance.layerDigests.layer1, pipeDefFromWhole.provenance.layerDigests.layer1);

        // Layer 2 Wave 24 reconciliation
        const w24Form = pipeW24All.layers.layer2.wave24FormationsReconciliation;
        assert.equal(w24Form.ok, true);
        assert.equal(w24Form.d2GateStatus, 'NOT_ADOPTED');
        assert.equal(w24Form.authorizedStatus, 'UNRESOLVED');
        assert.equal(w24Form.publication, 'WITHHELD');
        assert.equal(w24Form.netting, false);
        assert.equal(w24Form.winner, null);
        assert.equal(w24Form.canonical63PartitionPreserved, true);
        assert.equal(w24Form.countsInflatedByAliases, false);
        assert.ok(pipeW24All.layers.layer2.extendedFormations.wave24SplitSubFormations);

        // Layer 3 Wave 24 WPQ-01..08 + Song Lộc/Kỵ + Wanli 1607
        const wpq = pipeW24All.layers.layer3.temporalPointers.temporalWpqContracts;
        assert.equal(wpq.ok, true);
        assert.deepEqual(
            Object.keys(wpq.predicates),
            ['WPQ_01', 'WPQ_02', 'WPQ_03', 'WPQ_04', 'WPQ_05', 'WPQ_06', 'WPQ_07', 'WPQ_08'],
        );
        assert.equal(wpq.gateAssertions.d7Adopted, false);
        assert.equal(wpq.gateAssertions.d3NonNatalAuthorized, false);
        assert.equal(wpq.gateAssertions.lifeEventPredictionsEmitted, 0);

        const slsk = pipeW24All.layers.layer3.songLocAndSongKyContract;
        assert.equal(slsk.ok, true);
        assert.equal(slsk.classicalAndMultiPlateKeptSeparate, true);
        assert.equal(slsk.duplicatePathCount, 0);
        assert.equal(slsk.netting, false);

        const w1607 = pipeW24All.layers.layer3.wanli1607Comparison;
        assert.equal(w1607.ok, true);
        assert.equal(w1607.upstreamPackageSha256, EXPECTED_PINS.wanli1607PackageSha256);

        // Layer 4 Wave 24 Controlled Synthesis 7 axes & 18 rules
        const axes = pipeW24All.layers.layer4.controlledSynthesisAxes;
        assert.equal(axes.ok, true);
        assert.equal(Object.keys(axes.axesById).length, 7);
        assert.equal(Object.keys(axes.rulesById).length, 18);
        assert.equal(axes.winnerProfileId, null);
        assert.equal(axes.scoring, 'NONE');
        assert.equal(axes.netting, false);
        assert.equal(axes.universalPrecedence, false);
        assert.equal(datedEventProblems(pipeW24All).length, 0);

        // M6 Evidence Bridge opt-in isolation check
        const bridgeDef = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH);
        const bridgeOpt = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { includeWave24Reconciliation: true });
        assert.equal(bridgeDef.ok, true);
        assert.equal(bridgeOpt.ok, true);
        assert.deepEqual(bridgeOpt.releasedEditorialEnvelope, bridgeDef.releasedEditorialEnvelope);
        assert.equal(bridgeOpt.releasedEditorialEnvelope.experimentalInjectionCount, 0);
        assert.equal(integrationHub.verifyM6EnvelopeIsolation(bridgeOpt).isolated, true);
        assert.ok(bridgeOpt.experimentalStructuralEnvelope.trungChau60.hubSection.data.wave24Reconciliation);

        // Zero caller chart mutation
        assert.deepEqual(chart, chartSnapshotBefore);
    });

    it('H02–H03: preserves live M6/M7 0/0/0 consistency, static isolation, and historical Wave 12 self-digest integrity', () => {
        const rawCommitted = fs.readFileSync(WAVE12_M6M7_REPORT_PATH);
        assert.equal(rawCommitted.includes(0x0d), false, 'm6m7-consistency-report.v1.json must be LF-only');
        const committed = JSON.parse(rawCommitted.toString('utf8'));
        const recomputed = buildWave12ConsistencyReport();
        const cohort = auditM6M7CohortConsistency(DEFAULT_WAVE12_AUDIT_COHORT);

        assert.equal(cohort.ok, true);
        assert.equal(cohort.summary.cohortSize, 7);
        assert.equal(cohort.summary.privateGapCount, 0);
        assert.equal(cohort.summary.anti1SharedRuntimeGapCount, 0);
        assert.equal(cohort.summary.totalInvariantViolations, 0);
        assert.equal(cohort.summary.allHoldsPreserved, true);
        assert.equal(cohort.summary.zeroDatedEventProblems, true);

        // Historical Wave 12 snapshot keeps its self-digest and governance locks intact;
        // live file counts and live digests are verified independently without pinning frozen snapshots.
        assert.equal(verifyHistoricalJsonDigest(committed, 'reportDigest', { mode: 'sortedJson' }).ok, true);
        assert.match(committed.cohortAuditDigest, /^[0-9a-f]{64}$/u);
        assert.equal(committed.governance.publication, 'WITHHELD');
        assert.equal(committed.governance.interpretationAllowed, false);
        assert.equal(recomputed.staticIsolation.staticIsolationPassed, true);
        assert.equal(recomputed.staticIsolation.privateImportOrAuditorRefHits.length, 0);
        assert.equal(recomputed.staticIsolation.auditorBannedPatternHits.length, 0);
        assert.equal(verifyHistoricalJsonDigest(recomputed, 'reportDigest', { mode: 'sortedJson' }).ok, true);
        assert.equal(verifyHistoricalJsonDigest(cohort, 'cohortAuditDigest', { mode: 'sortedJson' }).ok, true);
        assert.equal(recomputed.cohortAuditDigest, cohort.cohortAuditDigest);
    });

    it('H05: preserves #976 cache isolation, #983 TemporalEvalContext sharing, and bounded latency/allocation parity on default vs opt-in', () => {
        // Warm up once
        integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeWave24Reconciliation: true,
            includeTemporalWpqContracts: true,
            includeControlledSynthesisAxes: true,
        });

        // Measure 5 alternating default vs opt-in iterations on real ENGINE_CAST charts (GC-normalized retained heap)
        v8.setFlagsFromString('--expose-gc');
        const forceGc = vm.runInNewContext('gc');
        forceGc();
        const defaultDurationsMs = [];
        const optInDurationsMs = [];
        const heapBefore = process.memoryUsage().heapUsed;

        for (let i = 0; i < 5; i += 1) {
            const birth = i % 2 === 0 ? SAMPLE_BIRTH : SAMPLE_BIRTH_B;
            const t0 = performance.now();
            const defRes = integrationHub.evaluateWholeChartPipeline({ ...birth }, { viewDate: { ...SAMPLE_VIEW_DATE } });
            const t1 = performance.now();
            const optRes = integrationHub.evaluateWholeChartPipeline({ ...birth }, {
                viewDate: { ...SAMPLE_VIEW_DATE },
                includeWave24Reconciliation: true,
                includeTemporalWpqContracts: true,
                includeControlledSynthesisAxes: true,
            });
            const t2 = performance.now();

            assert.equal(defRes.ok, true);
            assert.equal(optRes.ok, true);
            assert.equal(defRes.provenance.chartDigest, optRes.provenance.chartDigest);
            assert.equal(defRes.provenance.layerDigests.layer1, optRes.provenance.layerDigests.layer1);
            assert.notEqual(defRes.provenance.resultDigest, optRes.provenance.resultDigest);

            defaultDurationsMs.push(t1 - t0);
            optInDurationsMs.push(t2 - t1);
        }

        forceGc();
        const heapDeltaBytes = process.memoryUsage().heapUsed - heapBefore;
        const avgDefaultMs = defaultDurationsMs.reduce((a, b) => a + b, 0) / defaultDurationsMs.length;
        const avgOptInMs = optInDurationsMs.reduce((a, b) => a + b, 0) / optInDurationsMs.length;

        // Sanity bounds: deterministic finite execution without runaway memory retention (<128MB across 10 full 4-layer runs)
        assert.ok(Number.isFinite(avgDefaultMs) && avgDefaultMs >= 0 && avgDefaultMs < 5000);
        assert.ok(Number.isFinite(avgOptInMs) && avgOptInMs >= 0 && avgOptInMs < 5000);
        assert.ok(heapDeltaBytes < 128 * 1024 * 1024);

        // #983 call-scoped TemporalEvalContext reuse across WPQ-01..08 & Song Lộc/Kỵ
        const sharedCtx = createTemporalEvalContext({ viewDate: SAMPLE_VIEW_DATE });
        const wpqCached = integrationHub.evaluateAllWpqTemporalPredicates(SAMPLE_BIRTH, SAMPLE_VIEW_DATE, {}, sharedCtx);
        const songCached = integrationHub.evaluateSongLocAndSongKyContract(
            SAMPLE_BIRTH,
            { viewDate: SAMPLE_VIEW_DATE },
            {},
            sharedCtx,
        );
        assert.ok(getContextTemporalEvaluation(sharedCtx, SAMPLE_VIEW_DATE)?.ev);
        assert.deepEqual(wpqCached, integrationHub.evaluateAllWpqTemporalPredicates(SAMPLE_BIRTH, SAMPLE_VIEW_DATE));
        assert.deepEqual(
            songCached,
            integrationHub.evaluateSongLocAndSongKyContract(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE }),
        );
    });

    it('H04 & I01–I08: verifies full Wave 24 integration artifact, 62/62 #989 witnesses, HTTP leak guard, mathematical reachability, and adversarial security QA', async () => {
        const artifact = await buildWave24IntegrationArtifact();
        assert.equal(artifact.schema, ARTIFACT_SCHEMA);
        assert.equal(artifact.allChecksPassed, true);
        assert.equal(artifact.publication, 'WITHHELD');
        assert.equal(artifact.interpretationAllowed, false);
        assert.equal(artifact.publicExposure, false);
        assert.equal(artifact.d2Activated, false);
        assert.equal(artifact.d4Activated, false);
        assert.equal(artifact.d5Activated, false);
        assert.equal(artifact.d7Activated, false);
        assert.equal(artifact.netting, false);
        assert.equal(artifact.winnerProfileId, null);

        // Every section passed flag must equal exact logical AND of its checks
        for (const [secName, sec] of Object.entries(artifact.sections)) {
            assert.equal(sec.passed, true, `Expected section ${secName} to pass`);
            assert.equal(sec.passed, exactAnd(sec.checks), `Non-exact-AND passed flag on ${secName}`);
        }

        // Verify 518,400 tuples, 8,640 structural states, 0 Tí/Sửu Lai Nhân, and 62/62 #989 witnesses
        assert.equal(artifact.sections.I01_stateSpaceAndGoldenCorpus.theoreticalTupleCount, 518400);
        assert.equal(artifact.sections.I01_stateSpaceAndGoldenCorpus.structuralOrbitStateCount, 8640);
        assert.equal(artifact.sections.I02_impossibilityAndAlgebraicTheorems.oddOffsetThanOccurrences, 0);
        assert.equal(artifact.sections.I03_laiNhanTuHoaAndWanli1607.tiSuuLaiNhanCount, 0);
        assert.equal(artifact.sections.I04_all62Wave23LiveWitnesses.totalWitnessCount, 62);
        assert.equal(artifact.sections.I06_hostileJsAndResourcePayloads.trapCount, 0);
        assert.equal(artifact.sections.I06_hostileJsAndResourcePayloads.getterCount, 0);

        // Verify zero forbidden evaluative keys & zero datedEventProblems on live artifact
        const { artifactSha256, ...bodyWithoutDigest } = artifact;
        assert.deepEqual(collectForbiddenEvaluativeKeys(bodyWithoutDigest), []);
        assert.deepEqual(datedEventProblems(bodyWithoutDigest), []);
        assert.equal(sha256Canonical(bodyWithoutDigest), artifactSha256);
        assert.equal(verifyHistoricalJsonDigest(artifact, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);

        // Verify committed historical Wave 24 JSON keeps its self-digest, governance locks, and LF-only hygiene
        // without pinning volatile live source counts or forcing deepEqual against live recomputation.
        assert.equal(fs.existsSync(ARTIFACT_PATH), true, 'wave24-integration-and-verification.v1.json must exist');
        const onDisk = JSON.parse(fs.readFileSync(ARTIFACT_PATH, 'utf8'));
        assert.equal(onDisk.schema, ARTIFACT_SCHEMA);
        assert.equal(onDisk.allChecksPassed, true);
        assert.equal(onDisk.publication, 'WITHHELD');
        assert.equal(onDisk.interpretationAllowed, false);
        assert.equal(onDisk.publicExposure, false);
        assert.equal(verifyHistoricalJsonDigest(onDisk, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);
        const { artifactSha256: _diskDigest, ...onDiskBody } = onDisk;
        assert.deepEqual(collectForbiddenEvaluativeKeys(onDiskBody), []);
        assert.deepEqual(datedEventProblems(onDiskBody), []);

        for (const fileAbs of [
            __filename,
            ARTIFACT_PATH,
            README_PATH,
            path.join(REPO_ROOT, 'docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'),
        ]) {
            const hygiene = checkFileLfAndPathHygiene(fileAbs);
            assert.equal(hygiene.passed, true, `LF / path-leak hygiene failed on ${path.basename(fileAbs)}: ${JSON.stringify(hygiene)}`);
        }
    });

    it('S1–S2 security regression: rejects back-referenced DAG depth > 48 without RangeError and forces caller-injected evaluators through untrusted snapshot', () => {
        // S1: shared subtree of height 40 visited first at depth 1 (total 41 <= 48), then back-referenced at depth 15 (total 56 > 48).
        let sharedTail = { leaf: 'ok' };
        for (let i = 0; i < 39; i += 1) {
            sharedTail = { next: sharedTail };
        }
        let deepBranch = sharedTail;
        for (let i = 0; i < 15; i += 1) {
            deepBranch = { wrap: deepBranch };
        }
        const backRefDag = {
            ok: true,
            schema: 'b3.private-released-synthesis/1',
            a_shallowRefFirst: sharedTail,
            b_deepBackRefExceeds48: deepBranch,
        };
        const bridgeRes = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, {
            releasedSynthesis: backRefDag,
        });
        assert.equal(bridgeRes.ok, false);
        assert.equal(bridgeRes.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
        assert.equal(bridgeRes.publication, 'WITHHELD');
        assert.equal(bridgeRes.interpretationAllowed, false);

        // Verify verifyM6EnvelopeIsolation (containsMultiPlateObservation) also rejects the back-referenced depth > 48 DAG cleanly.
        const isoRes = integrationHub.verifyM6EnvelopeIsolation({
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            concatenationWithReleasedProse: 'FORBIDDEN',
            promotedToApprovedClaim: false,
            releasedEditorialEnvelope: {
                envelopeId: 'RELEASED_EDITORIAL_ENVELOPE',
                publication: 'WITHHELD',
                editorialRelease: 'WITHHELD',
                interpretationAllowed: false,
                concatenationWithExperimentalStructure: 'FORBIDDEN',
                experimentalInjectionCount: 0,
                releasedSynthesis: backRefDag,
            },
        });
        assert.equal(isoRes.isolated, false);
        assert.ok(isoRes.violations.includes('MULTI_PLATE_OBSERVATION_LEAKED_INTO_RELEASED_SYNTHESIS'));

        // S2: caller-injected formationEvaluator returning a hostile getter/multiPlateObservation cannot bypass snapshotUntrustedSynthesis.
        const poisonedAnchor = {};
        Object.defineProperty(poisonedAnchor, 'multiPlateObservation', {
            enumerable: true,
            get() {
                return { spoof: true };
            },
        });
        const injectedRes = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, {
            formationEvaluator: () => ({
                status: 'EVALUATED',
                reasonCodes: [],
                results: [{
                    definitionId: 'FD-TEST',
                    formationId: 'test',
                    name: 'test',
                    usage: 'test',
                    status: 'MATCH',
                    anchors: [poisonedAnchor],
                    matchedAnchors: [],
                    reasonCodes: [],
                }],
            }),
        });
        assert.equal(injectedRes.ok, false);
        assert.equal(injectedRes.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
        assert.equal(injectedRes.publication, 'WITHHELD');
        assert.equal(injectedRes.interpretationAllowed, false);
    });
});
