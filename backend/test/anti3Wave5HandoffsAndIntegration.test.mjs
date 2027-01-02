// Wave 5 Actionable Integration Handoffs & Cross-Module Verification Suite (Anti 3 W5-8).
// Verifies:
// 1. All 3 Wave 5 handoff markdown files exist, are non-empty, carry required governance notices
//    (publication: "WITHHELD", sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED", expertVerified: false),
//    reference Anti 3 Wave 5 PRs (#760, #761, #764, #765, #767) and Anti 1 / Anti 2 Wave 5 modules,
//    and have 100% valid relative markdown links.
// 2. End-to-end cross-module integration across Anti 3's wholeChartPipeline.js (#760),
//    fdP328Pilot.js (#764), m6EvidenceBridge.js (#767), temporalPilot.js (#765),
//    crossSchoolVerifier.js (#761), Anti 1's p3FormationPilotReadiness.js (#773) and
//    releasedSynthesis.js (#768), and Anti 2's supportingBridge/index.js (#763) on a shared real B3
//    natal chart (castLocalChart), confirming consistent chartDigest, zero natal occupancy mutation,
//    and strict WITHHELD governance locks.

import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {
    PILOT_CANDIDATE_ID,
    PILOT_DEFINITION_ID,
    EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
    EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
    PILOT_WITNESS_SPECS,
    REQUIRED_PILOT_SERVED_UNDER_KEYS,
    buildP3PilotReviewBundle,
    evaluateP3PilotRuntimeGate,
    simulateP3PilotReleaseEligibility,
    verifyP3PilotCandidatePackage,
    verifyP3PilotStructuralWitnesses,
} from '../src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
import { AI_RUBRIC_VERSION, DIMENSIONS } from '../src/knowledge/stars/aiReleasePolicy.js';
import {
    buildControlledM6SynthesisReadiness,
    buildReleasedSynthesis,
} from '../src/interpretation/releasedSynthesis.js';

import {
    FOUR_LAYER_PIPELINE_VERSION,
    FOUR_LAYER_GOVERNANCE_LOCKS,
    runFourLayerChartPipeline,
    evaluateFourLayerNormalizedChart,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
    FD_P3_28_PILOT_VERSION,
    FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
    FD_P3_28_EXPECTED_PASSAGE_DIGEST,
    FD_P3_28_PILOT_GOVERNANCE_LOCKS,
    FD_P3_28_PILOT_WITNESSES,
    inspectFdP328PilotArtifacts,
    evaluateFdP328OnChart,
} from '../private/integrationHub/fdP328Pilot.js';
import {
    M6_EVIDENCE_BRIDGE_VERSION,
    M6_BRIDGE_GOVERNANCE_LOCKS,
    REQUIRED_LINKAGE_DIMENSIONS,
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridge,
    verifyM6EnvelopeIsolation,
    propagateUnknowns,
} from '../private/integrationHub/m6EvidenceBridge.js';
import {
    TEMPORAL_PILOT_VERSION,
    TEMPORAL_PILOT_GOVERNANCE_LOCKS,
    evaluateTemporalPilotOnChart,
} from '../private/integrationHub/temporalPilot.js';
import {
    CROSS_SCHOOL_VERIFIER_VERSION,
    FOUR_SCHOOL_IDS,
    verifyCrossSchoolChart,
    auditCrossSchoolCatalogDisputes,
} from '../private/integrationHub/crossSchoolVerifier.js';
import {
    SUPPORTING_BRIDGE_VERSION,
    SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
    FOUR_SYNTHESIS_PALACES,
    resolveBridgeAuthority,
    evaluateSupportingTrungChauContext,
    buildFourPalaceSupportingEvidence,
    runOfflineSupportingCrossEngineComparison,
} from '../private/supportingBridge/index.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const HANDOFF_DIR = path.join(REPO_ROOT, 'docs/engineering/wave5-integration-handoffs');

const HANDOFF_FILES = Object.freeze([
    {
        name: 'README.md',
        absPath: path.join(HANDOFF_DIR, 'README.md'),
        requiredTokens: [
            'WITHHELD',
            'UNRESOLVED',
            'expertVerified: false',
            '#760',
            '#761',
            '#764',
            '#765',
            '#767',
            'wholeChartPipeline.js',
            'crossSchoolVerifier.js',
            'fdP328Pilot.js',
            'temporalPilot.js',
            'm6EvidenceBridge.js',
            'supportingBridge/index.js',
            'releasedSynthesis.js',
        ],
    },
    {
        name: 'HANDOFF_ANTI_1_WAVE5.md',
        absPath: path.join(HANDOFF_DIR, 'HANDOFF_ANTI_1_WAVE5.md'),
        requiredTokens: [
            'publication: "WITHHELD"',
            'sourceAuthentication: "UNRESOLVED"',
            'rights: "UNRESOLVED"',
            'expertVerified: false',
            '#760',
            '#761',
            '#762',
            '#764',
            '#765',
            '#767',
            '#768',
            '#773',
            '#774',
            'wholeChartPipeline.js',
            'fdP328Pilot.js',
            'm6EvidenceBridge.js',
            'temporalPilot.js',
            'crossSchoolVerifier.js',
            'p3FormationPilotReadiness.js',
            'releasedSynthesis.js',
            'releasedSynthesisSections.js',
            'OWNER_WAVE5_DECISION_PACKAGE.md',
            'Q-BR-01A',
            'FD-P3-28',
            'P3C-28-02',
            '3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd',
            '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d',
            'MDC-D2/1',
            'MDC-D4/1#D4-A',
            'MDC-D7/1#D7-LN1',
            'TU_HOA_DECADAL_OUT_OF_SCOPE',
            'releasedEditorialEnvelope',
            'experimentalStructuralEnvelope',
        ],
    },
    {
        name: 'HANDOFF_ANTI_2_WAVE5.md',
        absPath: path.join(HANDOFF_DIR, 'HANDOFF_ANTI_2_WAVE5.md'),
        requiredTokens: [
            'publication: "WITHHELD"',
            'sourceAuthentication: "UNRESOLVED"',
            'rights: "UNRESOLVED"',
            'expertVerified: false',
            '#760',
            '#761',
            '#763',
            '#764',
            '#765',
            '#766',
            '#767',
            '#769',
            '#770',
            '#771',
            '#772',
            'supportingBridge/index.js',
            'wholeChartPipeline.js',
            'crossSchoolVerifier.js',
            'm6EvidenceBridge.js',
            'compareSupportingPlacementsBySchool',
            'supBr.js',
            'starStatus.json',
            'van_khuc',
            'kinh_duong',
            'da_la',
            'OD-SUP-ALL-01',
            'MDC-SUPCTX/1',
            'MDC-SUPBR/1',
            'MDC-SUPGRP/1',
            'MDC-SUPSET/1',
            'SUP-EXT-BLOCKERS',
        ],
    },
]);

function canonicalize(value) {
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value !== null && typeof value === 'object') {
        const out = {};
        for (const k of Object.keys(value).sort()) {
            if (value[k] !== undefined) out[k] = canonicalize(value[k]);
        }
        return out;
    }
    return value;
}

function hashCanonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalize(value)), 'utf8').digest('hex');
}

describe('Anti 3 Wave 5 — Handoff Documentation & Governance Verification', () => {
    it('verifies all 3 Wave 5 handoff markdown files exist, are non-empty, and contain required governance & PR tokens', () => {
        for (const spec of HANDOFF_FILES) {
            assert.equal(existsSync(spec.absPath), true, `Expected handoff file to exist: ${spec.absPath}`);
            const content = readFileSync(spec.absPath, 'utf8');
            assert.ok(content.trim().length > 2000, `Expected ${spec.name} to be substantive (>2KB)`);

            for (const token of spec.requiredTokens) {
                assert.ok(
                    content.includes(token),
                    `Expected ${spec.name} to contain required token: ${token}`,
                );
            }
        }
    });

    it('verifies every relative markdown link in docs/engineering/wave5-integration-handoffs/*.md resolves to an existing path', () => {
        const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;
        for (const spec of HANDOFF_FILES) {
            const content = readFileSync(spec.absPath, 'utf8');
            let match;
            let checkedCount = 0;
            while ((match = linkRegex.exec(content)) !== null) {
                const rawTarget = match[1].trim();
                if (
                    rawTarget.startsWith('http://') ||
                    rawTarget.startsWith('https://') ||
                    rawTarget.startsWith('#') ||
                    rawTarget.startsWith('mailto:')
                ) {
                    continue;
                }
                const cleanTarget = rawTarget.split('#')[0].split('?')[0];
                if (!cleanTarget) continue;
                const resolvedPath = path.resolve(path.dirname(spec.absPath), cleanTarget);
                assert.equal(
                    existsSync(resolvedPath),
                    true,
                    `Broken relative link in ${spec.name}: "${rawTarget}" -> ${resolvedPath}`,
                );
                checkedCount += 1;
            }
            assert.ok(checkedCount >= 10, `Expected at least 10 relative links verified in ${spec.name}`);
        }
    });
});

describe('Anti 3 Wave 5 — Cross-Module Shared-Chart Integration (Anti 3 <-> Anti 1 <-> Anti 2)', () => {
    // Shared real B3 natal birth input: Positive Witness 1 for FD-P3-28 (Nhâm Dần year, Tham Lang + Kình Dương at Tý Mệnh)
    const SHARED_BIRTH_INPUT = Object.freeze({
        year: 1962,
        month: 9,
        day: 15,
        hour: 18,
        gender: 1,
    });

    const SHARED_TEMPORAL_QUERY = Object.freeze({
        viewDate: { day: 1, month: 6, year: 2026 },
        queryYear: 2026,
        nominalAge: 65,
    });

    it('executes wholeChartPipeline, fdP328Pilot, m6EvidenceBridge, temporalPilot, crossSchoolVerifier, p3FormationPilotReadiness, and supportingBridge on the same real chart with consistent chartDigest and zero mutation', async () => {
        const castResult = castLocalChart(SHARED_BIRTH_INPUT);
        const chart = castResult.normalizedChart;
        assert.equal(chart.ok, true, 'Expected castLocalChart(SHARED_BIRTH_INPUT).normalizedChart.ok === true');
        const beforeChartHash = hashCanonical(chart);

        // 1. Anti 3 wholeChartPipeline.js (#760)
        const pipelineFromInput = runFourLayerChartPipeline(SHARED_BIRTH_INPUT);
        const pipelineFromChart = evaluateFourLayerNormalizedChart(chart);
        assert.equal(pipelineFromInput.ok, true);
        assert.equal(pipelineFromChart.ok, true);
        assert.equal(pipelineFromInput.version, FOUR_LAYER_PIPELINE_VERSION);
        assert.equal(pipelineFromInput.publication, 'WITHHELD');
        assert.equal(pipelineFromInput.editorialRelease, 'WITHHELD');
        assert.equal(pipelineFromInput.interpretationAllowed, false);
        assert.equal(pipelineFromInput.publicExposure, false);
        assert.equal(pipelineFromInput.layers.layer1.chartDigest, pipelineFromChart.layers.layer1.chartDigest);

        const canonicalChartDigest = pipelineFromInput.layers.layer1.chartDigest;
        assert.match(canonicalChartDigest, /^[0-9a-f]{64}$/);

        // 2. Anti 3 fdP328Pilot.js (#764) <-> Anti 1 p3FormationPilotReadiness.js (#773)
        assert.equal(
            FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
            EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
            'Anti 3 and Anti 1 must pin the exact same FD-P3-28 definitionDigestV1',
        );
        assert.equal(
            FD_P3_28_EXPECTED_PASSAGE_DIGEST,
            EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
            'Anti 3 and Anti 1 must pin the exact same phu-giai/84 passageDigest',
        );

        const fdArtifacts = inspectFdP328PilotArtifacts();
        assert.equal(fdArtifacts.ok, true);
        assert.equal(fdArtifacts.version, FD_P3_28_PILOT_VERSION);
        assert.equal(fdArtifacts.definitionVerification.definitionId, PILOT_DEFINITION_ID);
        assert.equal(fdArtifacts.candidateInspection.candidateId, PILOT_CANDIDATE_ID);
        assert.equal(fdArtifacts.publication, 'WITHHELD');
        assert.equal(fdArtifacts.editorialRelease, 'WITHHELD');
        assert.equal(fdArtifacts.interpretationAllowed, false);
        assert.equal(fdArtifacts.sourceVerification.expertVerified, false);

        const fdOnInput = evaluateFdP328OnChart(SHARED_BIRTH_INPUT);
        const fdOnChart = evaluateFdP328OnChart(chart);
        assert.equal(fdOnInput.ok, true);
        assert.equal(fdOnChart.ok, true);
        assert.equal(fdOnInput.resultDigest, fdOnChart.resultDigest);
        assert.equal(fdOnChart.structuralStatus, 'APPLIES');
        assert.equal(fdOnChart.publication, 'WITHHELD');
        assert.equal(fdOnChart.interpretationAllowed, false);

        const anti1RuntimeGate = evaluateP3PilotRuntimeGate({ repoRoot: REPO_ROOT });
        assert.equal(anti1RuntimeGate.publication, 'WITHHELD');
        assert.equal(anti1RuntimeGate.interpretationAllowed, false);
        const anti1Witnesses = verifyP3PilotStructuralWitnesses({ repoRoot: REPO_ROOT });
        assert.equal(anti1Witnesses.ok, true);
        assert.equal(anti1Witnesses.valid, true);

        const anti1PkgCheck = verifyP3PilotCandidatePackage({ repoRoot: REPO_ROOT });
        assert.equal(anti1PkgCheck.ok, true);
        assert.equal(anti1PkgCheck.valid, true);
        assert.equal(anti1PkgCheck.status, 'VERIFIED_PRE_ADOPTION_READY');
        assert.equal(anti1PkgCheck.definitionDigest, FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);

        const reviewBundle = buildP3PilotReviewBundle({ repoRoot: REPO_ROOT });
        assert.equal(reviewBundle.ok, true);
        assert.equal(reviewBundle.contentDigest, '2169f40d6a235e0ff9f9df8edbda37e1a8653641f55617eb82ca33ff77bdbfa2');
        assert.equal(reviewBundle.bundleDigest, '573ba9d47b4ef266526507e0d407d53bca6351d54baf2d75b01fd88e09706512');

        const simulatedApprovedReview = {
            decision: 'approved',
            reviewedDigest: reviewBundle.contentDigest,
            rubricVersion: AI_RUBRIC_VERSION,
            dimensions: Object.fromEntries(DIMENSIONS.map((d) => [d, { verdict: 'PASS', findings: [] }])),
        };

        // Cross-run all 4 Anti 1 witnesses through Anti 3 evaluateFdP328OnChart
        for (const spec of PILOT_WITNESS_SPECS) {
            const anti3Res = evaluateFdP328OnChart(spec.birthInput);
            assert.equal(anti3Res.ok, true, `Anti 3 evaluateFdP328OnChart failed on Anti 1 witness ${spec.witnessId}`);
            assert.equal(anti3Res.structuralStatus, spec.expectedFormationStatus, `Structural parity mismatch on ${spec.witnessId}`);
            assert.equal(anti3Res.d2Policy.status, spec.expectedD2InertStatus, `Inert D-2 parity mismatch on ${spec.witnessId}`);
            assert.equal(anti3Res.publication, 'WITHHELD');
            assert.equal(anti3Res.interpretationAllowed, false);
        }

        // Cross-run all 6 Anti 3 witnesses through Anti 1 simulateP3PilotReleaseEligibility
        for (const w of [...FD_P3_28_PILOT_WITNESSES.positive, ...FD_P3_28_PILOT_WITNESSES.negative]) {
            const anti1Sim = simulateP3PilotReleaseEligibility({
                repoRoot: REPO_ROOT,
                simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
                simulatedReview: simulatedApprovedReview,
                birthInput: w.input,
            });
            assert.equal(anti1Sim.ok, true, `Anti 1 simulateP3PilotReleaseEligibility failed on Anti 3 witness ${w.witnessId}`);
            assert.equal(anti1Sim.chartStatus, w.expectedStatus, `Chart status parity mismatch on ${w.witnessId}`);
            assert.equal(anti1Sim.availability, w.expectedStatus === 'APPLIES' ? 'released' : 'no_applicable');
        }

        // 3. Anti 3 m6EvidenceBridge.js (#767) <-> Anti 1 releasedSynthesis.js (#768)
        const asyncBridge = await buildM6EvidenceBridge(SHARED_BIRTH_INPUT);
        const syncBridge = buildM6EvidenceBridgeSync(SHARED_BIRTH_INPUT);
        assert.equal(syncBridge.ok, true);
        assert.equal(asyncBridge.ok, true);
        assert.equal(syncBridge.schema, M6_EVIDENCE_BRIDGE_VERSION);
        assert.equal(asyncBridge.schema, M6_EVIDENCE_BRIDGE_VERSION);
        assert.match(syncBridge.bridgeDigest, /^[0-9a-f]{64}$/);
        assert.match(asyncBridge.bridgeDigest, /^[0-9a-f]{64}$/);
        assert.equal(syncBridge.bridgeDigest, asyncBridge.bridgeDigest);
        assert.deepEqual(syncBridge.input, asyncBridge.input);
        assert.equal(syncBridge.publication, 'WITHHELD');
        assert.equal(syncBridge.editorialRelease, 'WITHHELD');
        assert.equal(syncBridge.interpretationAllowed, false);

        for (const dimKey of REQUIRED_LINKAGE_DIMENSIONS) {
            assert.ok(syncBridge.linkageDimensions[dimKey], `Missing linkage dimension: ${dimKey}`);
        }

        const isolationCheck = verifyM6EnvelopeIsolation(asyncBridge);
        assert.equal(isolationCheck.valid, true);
        assert.equal(isolationCheck.isolated, true);
        assert.deepEqual(isolationCheck.violations, []);
        assert.equal(asyncBridge.releasedEditorialEnvelope.experimentalInjectionCount, 0);
        assert.equal(asyncBridge.experimentalStructuralEnvelope.publication, 'WITHHELD');

        const unknowns = propagateUnknowns(syncBridge);
        assert.equal(unknowns.ok, true);

        const anti1Readiness = buildControlledM6SynthesisReadiness(chart);
        const anti1ReleasedSyn = await buildReleasedSynthesis(SHARED_BIRTH_INPUT);
        assert.equal(anti1Readiness.publication, 'WITHHELD');
        assert.equal(anti1ReleasedSyn.publication, 'WITHHELD');

        // 4. Anti 3 temporalPilot.js (#765)
        const temporalReport = evaluateTemporalPilotOnChart(SHARED_BIRTH_INPUT, SHARED_TEMPORAL_QUERY);
        assert.equal(temporalReport.ok, true);
        assert.equal(temporalReport.schemaVersion, TEMPORAL_PILOT_VERSION);
        assert.equal(temporalReport.publication, 'WITHHELD');
        assert.equal(temporalReport.editorialRelease, 'WITHHELD');
        assert.equal(temporalReport.interpretationAllowed, false);
        assert.equal(temporalReport.sourceAuthentication, 'UNRESOLVED');
        assert.equal(temporalReport.rights, 'UNRESOLVED');
        assert.equal(temporalReport.expertVerified, false);
        assert.equal(temporalReport.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');

        // 5. Anti 3 crossSchoolVerifier.js (#761)
        const crossSchoolReport = verifyCrossSchoolChart(chart);
        assert.equal(crossSchoolReport.ok, true);
        assert.equal(crossSchoolReport.schemaVersion, CROSS_SCHOOL_VERIFIER_VERSION);
        assert.equal(crossSchoolReport.doctrinalSelection, 'NONE');
        assert.equal(crossSchoolReport.selectedSchool, null);
        assert.equal(crossSchoolReport.publication, 'WITHHELD');
        assert.equal(crossSchoolReport.interpretationAllowed, false);
        assert.equal(crossSchoolReport.governance.publication, 'WITHHELD');
        assert.equal(crossSchoolReport.governance.editorialRelease, 'WITHHELD');

        const catalogAudit = auditCrossSchoolCatalogDisputes();
        assert.equal(catalogAudit.ok, true);
        assert.equal(catalogAudit.nineConflictGroups.length, 9);
        assert.equal(catalogAudit.unreachableProofCount, 10);

        // 6. Anti 2 supportingBridge/index.js (#763) on the exact same natal chart
        const bridgeAuth = resolveBridgeAuthority();
        assert.equal(bridgeAuth.ok, true);
        assert.equal(bridgeAuth.publication, 'WITHHELD');
        assert.equal(bridgeAuth.interpretationAllowed, false);

        const supTcContext = evaluateSupportingTrungChauContext(chart);
        assert.equal(supTcContext.ok, true);
        assert.equal(supTcContext.publication, 'WITHHELD');
        assert.equal(supTcContext.interpretationAllowed, false);
        assert.equal(supTcContext.palaces.length, 12);

        const sampleUnit = {
            unitId: 'P2:loc_ton:menh:1',
            starId: 'loc_ton',
            palace: 'menh',
            requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE'],
            predicate: { op: 'star_present', target: 'menh', starId: 'loc_ton' },
        };
        const supFourPalace = buildFourPalaceSupportingEvidence(chart, [sampleUnit]);
        assert.equal(supFourPalace.ok, true);
        assert.deepEqual(Object.keys(supFourPalace.palaces), [...FOUR_SYNTHESIS_PALACES]);
        assert.equal(supFourPalace.publication, 'WITHHELD');
        assert.equal(supFourPalace.editorialRelease, 'WITHHELD');
        assert.equal(supFourPalace.interpretationAllowed, false);

        const supOfflineComp = runOfflineSupportingCrossEngineComparison(chart, [sampleUnit]);
        assert.equal(supOfflineComp.ok, true);
        assert.equal(supOfflineComp.publication, 'WITHHELD');
        assert.equal(supOfflineComp.editorialRelease, 'WITHHELD');
        assert.equal(supOfflineComp.interpretationAllowed, false);

        // 7. Verify caller chart was never mutated across all 6 modules
        const afterChartHash = hashCanonical(chart);
        assert.equal(
            afterChartHash,
            beforeChartHash,
            'Shared natal chart object must remain 100% unmutated across all Wave 5 modules',
        );

        // 8. Verify exported governance lock objects
        for (const locks of [
            FOUR_LAYER_GOVERNANCE_LOCKS,
            FD_P3_28_PILOT_GOVERNANCE_LOCKS,
            M6_BRIDGE_GOVERNANCE_LOCKS,
            TEMPORAL_PILOT_GOVERNANCE_LOCKS,
            SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        ]) {
            assert.equal(locks.publication, 'WITHHELD');
            assert.equal(locks.editorialRelease, 'WITHHELD');
            assert.equal(locks.interpretationAllowed, false);
        }
    });

    it('Wave 6 WS-12: verifies all Wave 6 verifiers and 106-entry Golden Corpus exports via integrationHub/index.js barrel on the shared chart', async () => {
        const hub = await import('../private/integrationHub/index.js');

        // 1. Pipeline completeness (WS-01)
        const pipeAudit = hub.verifyWholeChartPipelineCompleteness(SHARED_BIRTH_INPUT);
        assert.equal(pipeAudit.ok, true);
        assert.equal(pipeAudit.publication, 'WITHHELD');
        assert.equal(pipeAudit.interpretationAllowed, false);

        // 2. FD-P3-28 Public-Private Parity (WS-04)
        const fdParity = hub.verifyFdP328PublicPrivateParity();
        assert.equal(fdParity.ok, true);
        assert.equal(fdParity.publication, 'WITHHELD');
        assert.equal(fdParity.interpretationAllowed, false);

        // 3. M7 Temporal Authority & Conventions (WS-08)
        const m7Audit = hub.verifyM7TemporalAuthorityAndConventions(SHARED_BIRTH_INPUT, SHARED_TEMPORAL_QUERY);
        assert.equal(m7Audit.ok, true);
        assert.equal(m7Audit.publication, 'WITHHELD');
        assert.equal(m7Audit.interpretationAllowed, false);

        // 4. Supporting Structural Witnesses & 14-Batch Parity (WS-06)
        const supCat = hub.verifySupportingStructuralWitnessCatalog();
        assert.equal(supCat.ok, true);
        assert.equal(supCat.publication, 'WITHHELD');
        assert.equal(supCat.interpretationAllowed, false);

        const supBatches = hub.verifySupportingWave5BatchesStructuralParity();
        assert.equal(supBatches.ok, true);
        assert.equal(supBatches.batchCount, 14);
        assert.equal(supBatches.totalCohorts, 105);
        assert.equal(supBatches.distinctCellCount, 100);
        assert.equal(supBatches.publication, 'WITHHELD');

        // 5. M6 Live Release Parity (WS-07)
        const m6Parity = hub.verifyM6BridgeLiveReleaseParity([SHARED_BIRTH_INPUT]);
        assert.equal(m6Parity.ok, true);
        assert.equal(m6Parity.liveV3ReleaseArtifact.totalRegisteredUnits, LIVE.registered);
        assert.equal(m6Parity.liveV3ReleaseArtifact.releasedUnitCount, LIVE.released);
        assert.equal(m6Parity.liveV3ReleaseArtifact.withheldUnitCount, LIVE.withheld);
        assert.equal(m6Parity.liveV3ReleaseArtifact.distinctReleasedCellCount, 1096);
        assert.equal(m6Parity.publication, 'WITHHELD');

        // 6. 106-Entry Golden Corpus (WS-09)
        const corpus = hub.getGoldenChartCorpus();
        assert.equal(corpus.totalEntries, 106);
        assert.equal(corpus.entries.length, 106);
    });
});

