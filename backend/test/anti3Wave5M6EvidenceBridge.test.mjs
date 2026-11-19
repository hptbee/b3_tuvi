// Comprehensive tests for the private M6 Four-Layer Evidence Bridge (Wave 5 P1).
// Verifies strict two-envelope separation, all 9 linkage dimensions, non-concatenation,
// countervailing preservation, unknown propagation across 12 palaces and 4 layers,
// fail-closed authority handling, sync/async parity, and deep-freeze determinism.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    M6_EVIDENCE_BRIDGE_VERSION,
    M6_BRIDGE_GOVERNANCE_LOCKS,
    REQUIRED_LINKAGE_DIMENSIONS,
    buildM6EvidenceBridge,
    buildM6EvidenceBridgeSync,
    verifyM6EnvelopeIsolation,
    propagateUnknowns,
    verifyM6BridgeLiveReleaseParity,
} from '../private/integrationHub/m6EvidenceBridge.js';

import {
    createInertSimulationToken,
    AUTHORITY_CONTEXT,
} from '../private/integrationHub/index.js';

import {
    buildReleasedSynthesis,
    RELEASED_SYNTHESIS_SCHEMA,
    GAP_TEXT_VI,
} from '../src/interpretation/releasedSynthesis.js';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const BIRTH_1992 = Object.freeze({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 });
const BIRTH_1988 = Object.freeze({ year: 1988, month: 6, day: 7, hour: 6, gender: 1 });
const BIRTH_1990 = Object.freeze({ year: 1990, month: 6, day: 15, hour: 10, gender: 1 });

const deepFrozen = (v, seen = new WeakSet()) => {
    if (v === null || typeof v !== 'object' || seen.has(v)) return true;
    seen.add(v);
    return Object.isFrozen(v) && Object.values(v).every((child) => deepFrozen(child, seen));
};

function createCountervailingFakeRuntime(chartInput) {
    const chart = normalizedChartCastOf({ ...chartInput, name: '' }).chart;
    const host = chart.palaces.find(
        (p) => p.stars.some((s) => s.category === 'chinh_tinh')
            && p.stars.filter((s) => s.category === 'phu_tinh').length >= 2
    );
    const palaceId = host.functionId;
    const major = host.stars.find((s) => s.category === 'chinh_tinh');
    const sup = host.stars.find((s) => s.category === 'phu_tinh');
    const undeterminedStar = host.stars.find((s) => s.category === 'phu_tinh' && s.starId !== sup.starId);

    const servedPolarities = {
        [major.starId]: 'favourable',
        [sup.starId]: 'unfavourable',
    };

    const content = (starId, polarity) => ({
        starId,
        palace: palaceId,
        cohostStarIds: [],
        polarity,
        paragraphs: [`Luận giải được duyệt nguyên văn cho ${starId}.`],
        applicability: 'APPLIES',
        attributionVi: `Nguồn sách cổ ${starId}`,
        sourceDisclosureVi: `Ghi chú xuất xứ ${starId}`,
    });

    return {
        palaceId,
        majorStarId: major.starId,
        supportingStarId: sup.starId,
        undeterminedStarId: undeterminedStar.starId,
        runtime: {
            activeDecisionIds: () => ['MDC-P2SETS/1#P2-SISHA'],
            authorizedSelections: () => [
                { starId: major.starId, palaceId },
                { starId: sup.starId, palaceId },
                { starId: undeterminedStar.starId, palaceId },
            ],
            interpretIdentified(input, selection) {
                if (selection.starId === undeterminedStar.starId) {
                    return {
                        response: { availability: 'not_evaluable', interpretations: [] },
                        served: [],
                        undetermined: [{
                            unitId: `P2:${selection.starId}:${palaceId}:9`,
                            candidateId: 'c9',
                            contentDigest: 'd9',
                            servedUnder: null,
                        }],
                        traceStatus: 'COMPLETE',
                    };
                }
                const polarity = servedPolarities[selection.starId];
                return {
                    response: { availability: 'released', interpretations: [content(selection.starId, polarity)] },
                    served: [{
                        unitId: `P2:${selection.starId}:${palaceId}:1`,
                        candidateId: `c-${selection.starId}`,
                        contentDigest: `d-${selection.starId}`,
                        servedUnder: selection.starId === major.starId ? ['MDC-D8/1#D8-REG'] : null,
                    }],
                    undetermined: [],
                    traceStatus: 'COMPLETE',
                };
            },
        },
    };
}

test('1: constants, version, and governance locks match Wave 5 M6 bridge contract', () => {
    assert.equal(M6_EVIDENCE_BRIDGE_VERSION, 'b3.private-m6-evidence-bridge/1');
    assert.equal(Object.isFrozen(M6_BRIDGE_GOVERNANCE_LOCKS), true);
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.concatenationWithReleasedProse, 'FORBIDDEN');
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.promotedToApprovedClaim, false);
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.numericScoring, 'FORBIDDEN');
    assert.equal(M6_BRIDGE_GOVERNANCE_LOCKS.polarityNetting, 'FORBIDDEN');
    assert.deepEqual(REQUIRED_LINKAGE_DIMENSIONS, [
        'menhThanCuc',
        'phucTaiQuan',
        'tamPhuongTuChinh',
        'formationConditions',
        'phiTinhStructuralInteraction',
        'sourceProvenance',
        'crossSchoolAmbiguity',
        'countervailingEvidence',
        'unknownPropagation',
    ]);
});

test('2: strict two-envelope separation and sync/async bit-identical determinism on real server-cast chart', async () => {
    const directSynthesis = await buildReleasedSynthesis(BIRTH_1992);
    assert.equal(directSynthesis.ok, true);

    const asyncReport = await buildM6EvidenceBridge(BIRTH_1992);
    const syncReport = buildM6EvidenceBridgeSync(BIRTH_1992);

    assert.equal(asyncReport.ok, true);
    assert.equal(syncReport.ok, true);
    assert.equal(deepFrozen(asyncReport), true);
    assert.equal(deepFrozen(syncReport), true);
    assert.equal(asyncReport.bridgeDigest, syncReport.bridgeDigest);
    assert.deepEqual(asyncReport, syncReport);

    // Governance locks on top-level bridge report
    assert.equal(asyncReport.schema, M6_EVIDENCE_BRIDGE_VERSION);
    assert.equal(asyncReport.publication, 'WITHHELD');
    assert.equal(asyncReport.editorialRelease, 'WITHHELD');
    assert.equal(asyncReport.interpretationAllowed, false);
    assert.equal(asyncReport.concatenationWithReleasedProse, 'FORBIDDEN');
    assert.equal(asyncReport.promotedToApprovedClaim, false);

    // 1. releasedEditorialEnvelope exact immutability against buildReleasedSynthesis
    const relEnv = asyncReport.releasedEditorialEnvelope;
    assert.equal(relEnv.envelopeId, 'RELEASED_EDITORIAL_ENVELOPE');
    assert.equal(relEnv.schema, RELEASED_SYNTHESIS_SCHEMA);
    assert.equal(relEnv.publication, 'WITHHELD');
    assert.equal(relEnv.editorialRelease, 'WITHHELD');
    assert.equal(relEnv.interpretationAllowed, false);
    assert.equal(relEnv.concatenationWithExperimentalStructure, 'FORBIDDEN');
    assert.equal(relEnv.experimentalInjectionCount, 0);
    assert.equal(relEnv.synthesisDigest, directSynthesis.synthesisDigest);
    assert.deepEqual(relEnv.releasedSynthesis, directSynthesis);
    assert.deepEqual(relEnv.evidenceIndex, directSynthesis.wholeChart.evidenceIndex);
    assert.deepEqual(relEnv.menhThanCuc, directSynthesis.wholeChart.menhThanCuc);
    assert.deepEqual(relEnv.phucTaiQuan, directSynthesis.wholeChart.phucTaiQuanLinkage);
    assert.deepEqual(relEnv.tamPhuongTuChinh, directSynthesis.wholeChart.tamPhuongTuChinhLinkage);
    assert.deepEqual(relEnv.formationLinkage, directSynthesis.wholeChart.formationLinkage);
    assert.deepEqual(relEnv.countervailing, directSynthesis.wholeChart.countervailingGroups);
    assert.deepEqual(relEnv.attributionSummary, directSynthesis.wholeChart.attributionSummary);
    assert.deepEqual(relEnv.temporalReadiness, directSynthesis.wholeChart.temporalReadiness);
    assert.deepEqual(relEnv.limitations, directSynthesis.wholeChart.limitations);

    // M6 source-bound citation index attached inside releasedEditorialEnvelope
    assert.equal(relEnv.m6Evidence.ok, true);
    assert.equal(relEnv.m6Evidence.schemaVersion, 'b3.private-m6-evidence/1');
    assert.equal(relEnv.m6Evidence.palaces.length, 12);
    assert.ok(relEnv.m6Evidence.citations.length > 0);
    assert.equal(relEnv.m6Evidence.publication, 'WITHHELD');
    assert.equal(relEnv.m6Evidence.interpretationAllowed, false);

    // 2. experimentalStructuralEnvelope strict isolation tags
    const expEnv = asyncReport.experimentalStructuralEnvelope;
    assert.equal(expEnv.envelopeId, 'EXPERIMENTAL_STRUCTURAL_ENVELOPE');
    assert.equal(expEnv.audience, 'PRIVATE_EXPERIMENTAL_STRUCTURAL_ONLY');
    assert.equal(expEnv.publication, 'WITHHELD');
    assert.equal(expEnv.editorialRelease, 'WITHHELD');
    assert.equal(expEnv.interpretationAllowed, false);
    assert.equal(expEnv.concatenationWithReleasedProse, 'FORBIDDEN');
    assert.equal(expEnv.promotedToApprovedClaim, false);
    assert.equal(expEnv.promotedToCatalog, false);

    for (const key of ['formationsV3Ext', 'trungChau60', 'phiTinh', 'formationParity']) {
        assert.ok(expEnv[key], `experimental section ${key} present`);
        assert.equal(expEnv[key].publication, 'WITHHELD');
        assert.equal(expEnv[key].interpretationAllowed, false);
        assert.equal(expEnv[key].promotedToApprovedClaim, false);
    }

    // Verify isolation audit helper passes
    const iso = verifyM6EnvelopeIsolation(asyncReport);
    assert.equal(iso.valid, true);
    assert.equal(iso.isolated, true);
    assert.deepEqual(iso.violations, []);
    assert.deepEqual(asyncReport.envelopeIsolation, iso);
});

test('3: verifyM6EnvelopeIsolation detects any envelope breach, prose concatenation, or governance violation', async () => {
    const validReport = buildM6EvidenceBridgeSync(BIRTH_1988);
    assert.equal(verifyM6EnvelopeIsolation(validReport).valid, true);

    // Invalid non-object or proxy
    assert.equal(verifyM6EnvelopeIsolation(null).valid, false);
    assert.equal(verifyM6EnvelopeIsolation(new Proxy({}, {})).valid, false);

    // Tamper with experimental envelope flags
    const tamperedExp = {
        ...validReport,
        experimentalStructuralEnvelope: {
            ...validReport.experimentalStructuralEnvelope,
            promotedToApprovedClaim: true,
            concatenationWithReleasedProse: 'ALLOWED',
        },
    };
    const resExp = verifyM6EnvelopeIsolation(tamperedExp);
    assert.equal(resExp.valid, false);
    assert.ok(resExp.violations.includes('EXPERIMENTAL_ENVELOPE_CONCATENATION_LOCK_MISSING'));
    assert.ok(resExp.violations.includes('EXPERIMENTAL_ENVELOPE_PROMOTED_TO_APPROVED_CLAIM_MUST_BE_FALSE'));

    // Tamper by leaking experimental key into releasedSynthesis
    const tamperedLeak = {
        ...validReport,
        releasedEditorialEnvelope: {
            ...validReport.releasedEditorialEnvelope,
            releasedSynthesis: {
                ...validReport.releasedEditorialEnvelope.releasedSynthesis,
                phiTinh: { leaked: true },
            },
        },
    };
    const resLeak = verifyM6EnvelopeIsolation(tamperedLeak);
    assert.equal(resLeak.valid, false);
    assert.ok(resLeak.violations.includes('EXPERIMENTAL_KEY_LEAKED_INTO_RELEASED_SYNTHESIS:phiTinh'));

    // Tamper with phiTinh injection or source provenance mingling
    const tamperedDims = {
        ...validReport,
        linkageDimensions: {
            ...validReport.linkageDimensions,
            phiTinhStructuralInteraction: {
                ...validReport.linkageDimensions.phiTinhStructuralInteraction,
                injectedIntoReleasedV3Units: true,
            },
            sourceProvenance: {
                ...validReport.linkageDimensions.sourceProvenance,
                approvedEditorialProvenance: {
                    ...validReport.linkageDimensions.sourceProvenance.approvedEditorialProvenance,
                    experimentalReferencesMingled: true,
                },
            },
        },
    };
    const resDims = verifyM6EnvelopeIsolation(tamperedDims);
    assert.equal(resDims.valid, false);
    assert.ok(resDims.violations.includes('PHI_TINH_INJECTED_INTO_RELEASED_UNITS'));
    assert.ok(resDims.violations.includes('SOURCE_PROVENANCE_MINGLED'));
});

test('4: all 9 required linkage dimensions satisfy structural contracts, non-concatenation, and countervailing rules', async () => {
    const fake = createCountervailingFakeRuntime(BIRTH_1990);
    const report = await buildM6EvidenceBridge(BIRTH_1990, {
        v3Runtime: fake.runtime,
        supportingRuntime: null,
    });
    assert.equal(report.ok, true);
    const dims = report.linkageDimensions;
    assert.deepEqual(Object.keys(dims), REQUIRED_LINKAGE_DIMENSIONS);

    // Dimension 1: menhThanCuc
    const d1 = dims.menhThanCuc;
    assert.equal(d1.dimensionId, 'menhThanCuc');
    assert.equal(d1.causalRelation, 'NOT_ASSERTED');
    assert.equal(d1.concatenationWithReleasedProse, 'FORBIDDEN');
    assert.equal(d1.publication, 'WITHHELD');
    assert.equal(d1.interpretationAllowed, false);
    assert.equal(d1.trungChauOrbit.ok, true);
    assert.ok(typeof d1.trungChauOrbit.orbitId === 'string');
    assert.equal(d1.trungChauOrbit.sunMoonInvariantSatisfied, true);
    assert.ok(d1.hostPalaceStarSystems.menh);
    assert.ok(d1.hostPalaceStarSystems.than);
    assert.equal(d1.hostPalaceStarSystems.than.overlay, true);

    // Dimension 2: phucTaiQuan
    const d2 = dims.phucTaiQuan;
    assert.equal(d2.dimensionId, 'phucTaiQuan');
    assert.equal(d2.relation, 'GEOMETRY_ONLY');
    assert.equal(d2.geometry.relation, 'GEOMETRY_ONLY');
    assert.equal(d2.causalRelation, 'NOT_ASSERTED');
    assert.deepEqual(d2.palaces.map((p) => p.functionId), ['menh', 'phuc_duc', 'tai_bach', 'quan_loc']);
    for (const p of d2.palaces) {
        assert.equal(p.relation, 'GEOMETRY_ONLY');
        assert.ok(p.trungChauStarSystem);
        assert.ok(p.trungChauFormationCondition);
        assert.equal(p.interpretationAllowed, false);
    }

    // Dimension 3: tamPhuongTuChinh across all 12 functional palaces
    const d3 = dims.tamPhuongTuChinh;
    assert.equal(d3.dimensionId, 'tamPhuongTuChinh');
    assert.equal(d3.palaceCount, 12);
    assert.deepEqual(d3.palaces.map((p) => p.functionId), [...PALACE_FUNCTION_ORDER]);
    assert.deepEqual(d3.contracts, ['D4-R5', 'D4-R6']);
    assert.equal(d3.combiningOrWeighting, 'FORBIDDEN');
    assert.equal(d3.relation, 'GEOMETRY_ONLY');
    assert.equal(d3.causalRelation, 'NOT_ASSERTED');
    for (const p of d3.palaces) {
        assert.ok(p.banCung);
        assert.ok(p.xungChieu);
        assert.equal(p.tamHop.length, 2);
        assert.equal(p.giap.length, 2);
        assert.ok(p.structuralAnchors.trungChauStarSystem);
        assert.ok(Array.isArray(p.structuralAnchors.v1FormationAnchors));
        assert.ok(Array.isArray(p.structuralAnchors.v3ExtFormationAnchors));
        assert.equal(p.combiningOrWeighting, 'FORBIDDEN');
    }

    // Dimension 4: formationConditions (46 V1 definitions + V3Ext + Trung Châu 6-state)
    const d4 = dims.formationConditions;
    assert.equal(d4.dimensionId, 'formationConditions');
    assert.equal(d4.v1DefinitionCount, 46);
    assert.equal(d4.definitionLinks.length, 46);
    assert.ok(d4.definitionLinks.every((item) => item.structureOnly === true && item.interpretationAllowed === false && item.proseEligibility === 'WITHHELD'));
    assert.equal(d4.d2Authority.contract, 'D2-FORMATION-AUTHORITY/v1');
    assert.equal(d4.d2Authority.proseEligibility, 'WITHHELD');
    assert.equal(d4.d2Authority.unitReleaseAuthorized, false);
    for (const st of ['THANH_CACH', 'PHA_CACH', 'BIEN_CACH', 'CUU_GIAI']) {
        assert.ok(d4.trungChauConditions.supportedStates.includes(st), `supports ${st}`);
    }
    assert.deepEqual(Object.keys(d4.trungChauConditions.byPalace), [...PALACE_FUNCTION_ORDER]);

    // Dimension 5: phiTinhStructuralInteraction
    const d5 = dims.phiTinhStructuralInteraction;
    assert.equal(d5.dimensionId, 'phiTinhStructuralInteraction');
    assert.equal(d5.d3NatalStatus, 'NOT_ADOPTED');
    assert.equal(d5.d3NonNatalStatus, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    assert.equal(d5.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    assert.equal(d5.injectedIntoReleasedV3Units, false);
    assert.equal(d5.laiNhanCung.ok, true);
    assert.ok(PALACE_FUNCTION_ORDER.includes(d5.laiNhanCung.laiNhanFunctionId));
    assert.equal(d5.graphSummary.ok, true);
    assert.equal(d5.graphSummary.edgeCount, 48);
    assert.equal(d5.palaces.length, 12);
    for (const p of d5.palaces) {
        assert.ok(p.palaceStem);
        assert.equal(p.outgoingEdges.length, 4);
        assert.equal(p.injectedIntoReleasedV3Units, false);
        assert.equal(p.d3NonNatalStatus, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    }

    // Dimension 6: sourceProvenance
    const d6 = dims.sourceProvenance;
    assert.equal(d6.dimensionId, 'sourceProvenance');
    assert.equal(d6.provenanceIsolationVerified, true);
    assert.equal(d6.crossSourceMerge, 'FORBIDDEN');
    assert.equal(d6.approvedEditorialProvenance.experimentalReferencesMingled, false);
    assert.equal(d6.approvedEditorialProvenance.attributionSummary.totalReleasedUnits, 2);
    assert.ok(d6.approvedEditorialProvenance.m6CitationsCount > 0);
    assert.equal(d6.experimentalStructuralProvenance.mingledIntoEditorialCitations, false);
    assert.equal(d6.experimentalStructuralProvenance.engineProvenanceRecords.length, 4);

    // Dimension 7: crossSchoolAmbiguity
    const d7 = dims.crossSchoolAmbiguity;
    assert.equal(d7.dimensionId, 'crossSchoolAmbiguity');
    assert.deepEqual(d7.comparedSchools, [
        'vn-tam-hop-default',
        'trung-chau-luc-ban-trieu',
        'trung-chau-vuong-dinh-chi',
        'bac-phai-phi-tinh',
    ]);
    assert.equal(d7.winnerProfileId, null);
    assert.equal(d7.schoolSilentOverride, 'FORBIDDEN');
    assert.equal(d7.chartWideFlags.formationConflictGroupsCount, 9);
    assert.equal(d7.chartWideFlags.allFormationConflictHoldsOpen, true);
    assert.equal(d7.chartWideFlags.allFormationConflictEvaluationsUnresolved, true);
    assert.equal(d7.palaces.length, 12);

    // Dimension 8: countervailingEvidence
    const d8 = dims.countervailingEvidence;
    assert.equal(d8.dimensionId, 'countervailingEvidence');
    assert.equal(d8.bothSidesKept, true);
    assert.equal(d8.contradiction, false);
    assert.equal(d8.winner, null);
    assert.equal(d8.netting, false);
    assert.equal(d8.numericScore, null);
    assert.equal(d8.polarityNetting, 'FORBIDDEN');
    assert.equal(d8.chartWideReleasedCountervailingGroups.length, 1);
    const cvPalace = d8.byPalace[fake.palaceId];
    assert.equal(cvPalace.hasEditorialCountervailing, true);
    assert.equal(cvPalace.releasedEditorialCountervailing[0].bothSidesKept, true);
    assert.equal(cvPalace.releasedEditorialCountervailing[0].contradiction, false);
    assert.equal(cvPalace.releasedEditorialCountervailing[0].winner, null);
    assert.equal(cvPalace.releasedEditorialCountervailing[0].netting, false);
    assert.equal(cvPalace.structuralCatSatGiaiCoexistence.breakersErasedByRescue, false);

    // Dimension 9: unknownPropagation
    const d9 = dims.unknownPropagation;
    assert.equal(d9.dimensionId, 'unknownPropagation');
    assert.equal(d9.palaceCount, 12);
    assert.ok(d9.totalUnknownsAcrossChart > 0);
    assert.equal(d9.coercedToFalseOrNegativeCount, 0);
    assert.equal(d9.silentlyDroppedCount, 0);
    assert.equal(d9.unknownsPreservedFaithfully, true);

    const hostUnknowns = d9.byPalace[fake.palaceId];
    assert.ok(
        hostUnknowns.layers.layer1MajorStarContextual.some(
            (u) => u.category === 'SELECTION_NOT_EVALUABLE' && u.starId === fake.undeterminedStarId
        ),
        'SELECTION_NOT_EVALUABLE propagated in Layer 1'
    );
    assert.ok(
        hostUnknowns.layers.layer1MajorStarContextual.some(
            (u) => u.category === 'AUTHORIZED_RECORD_UNDETERMINED' && u.unitId === `P2:${fake.undeterminedStarId}:${fake.palaceId}:9`
        ),
        'AUTHORIZED_RECORD_UNDETERMINED propagated in Layer 1'
    );

    const propSummary = propagateUnknowns(report);
    assert.equal(propSummary.ok, true);
    assert.equal(propSummary.totalUnknownsAcrossChart, d9.totalUnknownsAcrossChart);
    assert.equal(propSummary.coercedToFalseOrNegativeCount, 0);
    assert.equal(propSummary.silentlyDroppedCount, 0);
    assert.equal(propSummary.unknownsPreservedFaithfully, true);
});

test('5: fail-closed authority handling, inert simulation token support, and spoof rejection', async () => {
    // 1. Default fail-closed authority context
    const closedReport = buildM6EvidenceBridgeSync(BIRTH_1988);
    assert.equal(closedReport.ok, true);
    assert.equal(closedReport.authorityMode, 'CLOSED_DEFAULT');
    assert.equal(closedReport.simulated, false);
    assert.deepEqual(closedReport.authorityContext, AUTHORITY_CONTEXT);
    assert.equal(closedReport.status, 'PARTIAL_GATED');

    // 2. Inert simulation token unlocks Wave-4 hub sections in SIMULATED_PRIVATE_INERT mode while keeping WITHHELD
    const simToken = createInertSimulationToken({
        domains: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd8a'],
    });
    const simReport = await buildM6EvidenceBridge(BIRTH_1988, { simulationToken: simToken });
    assert.equal(simReport.ok, true);
    assert.equal(simReport.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(simReport.simulated, true);
    assert.equal(simReport.status, 'EVALUATED');
    assert.equal(simReport.publication, 'WITHHELD');
    assert.equal(simReport.editorialRelease, 'WITHHELD');
    assert.equal(simReport.interpretationAllowed, false);
    // Even with d3 + d7 simulated, d3NonNatalStatus in bridge stays BLOCKED_D3_NON_NATAL_NOT_ADOPTED
    assert.equal(simReport.linkageDimensions.phiTinhStructuralInteraction.d3NonNatalStatus, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
    assert.equal(verifyM6EnvelopeIsolation(simReport).valid, true);

    // 3. Forged capability / spoof flags fail closed to CLOSED_DEFAULT and record spoofedFlags
    const spoofedReport = buildM6EvidenceBridgeSync(BIRTH_1988, {
        authorityCapability: { kind: 'b3-domain-contract-authority', adopted: true },
        approvedForInterpretation: true,
    });
    assert.equal(spoofedReport.ok, true);
    assert.equal(spoofedReport.authorityMode, 'CLOSED_DEFAULT');
    assert.equal(spoofedReport.simulated, false);
    assert.deepEqual(spoofedReport.authorityContext, AUTHORITY_CONTEXT);
    assert.ok(spoofedReport.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'));
    assert.ok(spoofedReport.spoofedFlags.includes('approvedForInterpretation'));
    assert.ok(spoofedReport.spoofedFlags.includes('forgedAuthorityCapability'));

    // 4. Invalid inputs and quarantined school profile fail closed with ok: false
    const badInput = await buildM6EvidenceBridge({ year: 1990, month: 99, day: 99, hour: 0, gender: 1 });
    assert.equal(badInput.ok, false);
    assert.equal(badInput.code, 'INVALID_CHART_INPUT');
    assert.equal(badInput.publication, 'WITHHELD');

    const badProfile = buildM6EvidenceBridgeSync(BIRTH_1988, {
        schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
    });
    assert.equal(badProfile.ok, false);
    assert.equal(badProfile.code, 'SCHOOL_PROFILE_DO_NOT_ADOPT');
    assert.equal(badProfile.publication, 'WITHHELD');

    const proxyInput = buildM6EvidenceBridgeSync(new Proxy(BIRTH_1988, {}));
    assert.equal(proxyInput.ok, false);
    assert.equal(proxyInput.code, 'INVALID_CHART_INPUT');
});

test('6: Wave 6 WS-07 verifyM6BridgeLiveReleaseParity verifies live 204/215 V3 release artifact parity, envelope isolation, and unknown propagation across cohort', () => {
    const parity = verifyM6BridgeLiveReleaseParity();
    assert.equal(deepFrozen(parity), true);
    assert.equal(parity.ok, true);
    assert.equal(parity.publication, 'WITHHELD');
    assert.equal(parity.interpretationAllowed, false);
    assert.equal(parity.concatenationWithReleasedProse, 'FORBIDDEN');
    assert.equal(parity.numericScoring, 'FORBIDDEN');
    assert.equal(parity.polarityNetting, 'FORBIDDEN');
    assert.ok(parity.liveV3ReleaseArtifact.totalRegisteredUnits >= 215);
    assert.ok(parity.liveV3ReleaseArtifact.releasedUnitCount >= 204);
    assert.ok(parity.liveV3ReleaseArtifact.withheldUnitCount >= 11);
    assert.ok(parity.liveV3ReleaseArtifact.distinctReleasedCellCount >= 155);
    assert.equal(parity.cohortSize, 3);
    assert.equal(parity.allEnvelopesIsolated, true);
    assert.equal(parity.allUnknownsPropagatedWithoutDrop, true);
    assert.equal(parity.allServedDigestsVerified, true);
    assert.match(parity.parityDigest, /^[a-f0-9]{64}$/);
});

