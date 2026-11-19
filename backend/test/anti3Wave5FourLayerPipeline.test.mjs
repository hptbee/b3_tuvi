// Comprehensive Wave 5 Four-Layer Real-Chart Integration Pipeline test suite.
// Validates Layer 1..4 execution across real B3 charts, multiple school profiles, all 8 required output fields,
// CLOSED_DEFAULT / createInertSimulationToken / createSimulatedAdoption authority gates, spoof rejection,
// zero natal occupancy mutation, deep-freeze, and determinism.

import test from 'node:test';
import assert from 'node:assert/strict';

import {
    FOUR_LAYER_PIPELINE_VERSION,
    FOUR_LAYER_GOVERNANCE_LOCKS,
    runFourLayerChartPipeline,
    evaluateFourLayerNormalizedChart,
    createInertSimulationToken,
    isInertSimulationToken,
} from '../private/integrationHub/wholeChartPipeline.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';

const deepFrozen = (v, seen = new WeakSet()) => {
    if (v === null || typeof v !== 'object' || seen.has(v)) return true;
    seen.add(v);
    return Object.isFrozen(v) && Object.values(v).every((child) => deepFrozen(child, seen));
};

const REAL_CHART_COHORT = Object.freeze([
    { label: '1984-GiapTy', input: Object.freeze({ year: 1984, month: 4, day: 18, hour: 1, gender: 1 }), expectedMenhId: '4', expectedThanId: '6', expectedCucNum: 6 },
    { label: '1988-MauThin', input: Object.freeze({ year: 1988, month: 6, day: 7, hour: 6, gender: 1 }), expectedMenhId: '3', expectedThanId: '9', expectedCucNum: 2 },
    { label: '1990-CanhNgo-Gender0', input: Object.freeze({ year: 1990, month: 5, day: 29, hour: 12, gender: 0 }), expectedMenhId: '1', expectedThanId: '1', expectedCucNum: 6 },
    { label: '1991-TanMui', input: Object.freeze({ year: 1991, month: 8, day: 15, hour: 18, gender: 1 }), expectedMenhId: '12', expectedThanId: '6', expectedCucNum: 3 },
    { label: '1992-NhamThan', input: Object.freeze({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }), expectedMenhId: '12', expectedThanId: '12', expectedCucNum: 4 },
    { label: '1996-BinhTy', input: Object.freeze({ year: 1996, month: 2, day: 19, hour: 9, gender: -1 }), expectedMenhId: '10', expectedThanId: '8', expectedCucNum: 6 },
]);

const REQUIRED_SCHOOL_PROFILES = Object.freeze([
    'vn-tam-hop-default',
    'trung-chau-luc-ban-trieu',
    'trung-chau-vuong-dinh-chi',
    'bac-phai-phi-tinh',
]);

test('1: FOUR_LAYER_PIPELINE_VERSION and FOUR_LAYER_GOVERNANCE_LOCKS are exported and strictly deep-frozen', () => {
    assert.equal(FOUR_LAYER_PIPELINE_VERSION, 'b3.private-four-layer-chart-pipeline/1');
    assert.equal(deepFrozen(FOUR_LAYER_GOVERNANCE_LOCKS), true);
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.publicExposure, false);
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.numericScoring, 'FORBIDDEN');
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.polarityNetting, 'FORBIDDEN');
    assert.equal(FOUR_LAYER_GOVERNANCE_LOCKS.predictiveClaims, 'FORBIDDEN');
});

test('2: full 4-layer execution across real B3 charts and all 4 required school profiles with all 8 required output fields', () => {
    for (const fixture of REAL_CHART_COHORT) {
        for (const schoolProfileId of REQUIRED_SCHOOL_PROFILES) {
            const report = runFourLayerChartPipeline(fixture.input, {
                schoolProfileId,
                queryYear: fixture.input.year + 10,
                age: 11,
            });

            assert.equal(report.ok, true, `${fixture.label} [${schoolProfileId}] ok`);
            assert.equal(report.version, FOUR_LAYER_PIPELINE_VERSION);
            assert.equal(report.publication, 'WITHHELD');
            assert.equal(report.editorialRelease, 'WITHHELD');
            assert.equal(report.interpretationAllowed, false);
            assert.equal(report.publicExposure, false);
            assert.equal(report.numericScoring, 'FORBIDDEN');
            assert.equal(report.polarityNetting, 'FORBIDDEN');
            assert.equal(report.predictiveClaims, 'FORBIDDEN');
            assert.equal(deepFrozen(report), true, `${fixture.label} [${schoolProfileId}] deepFrozen`);

            // Layer 1 verification
            const { layer1, layer2, layer3, layer4 } = report.layers;
            assert.ok(layer1 && layer1.ok, 'layer1 ok');
            assert.equal(layer1.menhThanCuc.menhPalaceId, fixture.expectedMenhId);
            assert.equal(layer1.menhThanCuc.menhFunctionId, 'menh');
            assert.equal(layer1.menhThanCuc.thanPalaceId, fixture.expectedThanId);
            assert.equal(layer1.menhThanCuc.cuc.number, fixture.expectedCucNum);
            assert.equal(layer1.palaces.length, 12);
            assert.deepEqual(
                layer1.palaces.map((p) => p.functionId).sort(),
                [...PALACE_FUNCTION_ORDER].sort()
            );
            for (const p of layer1.palaces) {
                assert.equal(p.occupiedOnly, true);
                assert.ok(Array.isArray(p.chinh_tinh));
                assert.ok(Array.isArray(p.phu_tinh));
                assert.ok(Array.isArray(p.tu_hoa));
                assert.equal(p.vcdStatus.isVcd, p.chinh_tinh.length === 0);
                assert.equal(p.vcdStatus.d5BorrowingApplied, false);
                assert.equal(p.geometry.banCung.branchId, p.branchId);
                assert.equal(p.geometry.tamHop.length, 2);
                assert.equal(p.geometry.tamPhuongTuChinh.length, 4);
                assert.equal(p.geometry.giapCung.length, 2);
            }

            // Layer 2 verification
            assert.ok(layer2 && layer2.ok, 'layer2 ok');
            assert.equal(layer2.trungChau60.orbit.ok, true);
            assert.equal(layer2.trungChau60.starSystems.ok, true);
            assert.equal(
                layer2.trungChau60.activeVariant,
                schoolProfileId === 'trung-chau-vuong-dinh-chi' ? 'VUONG_DINH_CHI' : 'LUC_BAN_TRIEU'
            );
            assert.equal(layer2.trungChau60.vcdVirtual.authorizedStatus, 'UNRESOLVED');
            assert.equal(layer2.trungChau60.vcdVirtual.reasonCode, 'D5_NOT_ADOPTED');
            assert.equal(layer2.d2Authority.authorizedStatus, 'UNRESOLVED');
            assert.equal(layer2.d2Authority.reasonCode, 'D2_NOT_ADOPTED');
            assert.equal(layer2.d2Authority.traceClassification, 'UNADOPTED_STRUCTURAL_TRACE_ONLY');
            assert.equal(layer2.formationsAst.v1BatchValid, true);
            assert.equal(layer2.formationsAst.v3ExtBatchValid, true);
            assert.equal(layer2.formationsAst.structuralEvaluationTrace.traceTag, 'UNADOPTED_STRUCTURAL_TRACE_ONLY');
            assert.ok(layer2.formationsAst.structuralEvaluationTrace.entries.length > 0);
            for (const entry of layer2.formationsAst.structuralEvaluationTrace.entries) {
                assert.equal(entry.authorizedStatus, 'UNRESOLVED');
                assert.ok(entry.reasonCodes.includes('D2_NOT_ADOPTED'));
                assert.equal(entry.publication, 'WITHHELD');
                assert.equal(entry.interpretationAllowed, false);
            }

            // Layer 3 verification
            assert.ok(layer3 && layer3.ok, 'layer3 ok');
            assert.equal(layer3.palaceStems.ok, true);
            assert.equal(layer3.palaceStems.palaces.length, 12);
            assert.equal(layer3.laiNhanCung.ok, true);
            assert.equal(layer3.natalTuHoaCarriers.length, 4);
            assert.equal(layer3.authorityGates.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');
            assert.equal(layer3.authorityGates.d7ContractKey, 'MDC-D7/1#D7-LN1');
            assert.equal(layer3.phiHoa.graph.ok, true);
            assert.equal(layer3.phiHoa.structuralRelations.ok, true);
            assert.equal(layer3.phiHoa.tuHoaRelations.ok, true);
            assert.equal(layer3.phiHoa.locTuyKyTau.ok, true);
            assert.ok(layer3.temporalPointers.daiVanAndTrangSinh?.ok);
            assert.ok(layer3.temporalPointers.tieuVanAndLuuTinh?.ok);
            assert.ok(layer3.temporalPointers.trungChauThreePlate?.ok);

            // Layer 4 & all 8 required top-level output fields verification
            assert.ok(layer4 && layer4.ok, 'layer4 ok');

            // Field 1: chartAndProfileIdentity
            assert.equal(typeof report.chartAndProfileIdentity.chartDigest, 'string');
            assert.equal(report.chartAndProfileIdentity.chartDigest.length, 64);
            assert.deepEqual(report.chartAndProfileIdentity.profile, LOCAL_PROFILE);
            assert.equal(report.chartAndProfileIdentity.schoolProfileId, schoolProfileId);
            assert.equal(report.chartAndProfileIdentity.authorityMode, 'CLOSED_DEFAULT');
            assert.equal(report.chartAndProfileIdentity.simulated, false);
            assert.equal(report.chartAndProfileIdentity.menhPalaceId, fixture.expectedMenhId);
            assert.equal(report.chartAndProfileIdentity.thanPalaceId, fixture.expectedThanId);
            assert.equal(report.chartAndProfileIdentity.cuc.number, fixture.expectedCucNum);

            // Field 2: participatingStarsAndPalaces
            assert.equal(report.participatingStarsAndPalaces.occupiedOnly, true);
            assert.equal(report.participatingStarsAndPalaces.governsIsNeverOccupies, true);
            assert.equal(report.participatingStarsAndPalaces.byPalace.length, 12);
            assert.equal(report.participatingStarsAndPalaces.chartWide.chinhTinh.length, 14);
            assert.equal(report.participatingStarsAndPalaces.chartWide.tuHoa.length, 4);

            // Field 3: matchedFormationsAndPredicates
            assert.ok(Array.isArray(report.matchedFormationsAndPredicates));
            assert.ok(report.matchedFormationsAndPredicates.length >= 14);
            for (const f of report.matchedFormationsAndPredicates) {
                assert.equal(typeof f.definitionId, 'string');
                assert.equal(typeof f.formationId, 'string');
                assert.ok(Array.isArray(f.anchors));
                assert.ok(Array.isArray(f.matchedAnchors));
                assert.equal(typeof f.predicateSummary.readingCount, 'number');
                assert.equal(f.authorizedStatus, 'UNRESOLVED');
                assert.equal(typeof f.structuralStatus, 'string');
                assert.equal(f.d2GateStatus, 'NOT_ADOPTED');
            }

            // Field 4: countervailingConditionsAndBreakers
            assert.equal(report.countervailingConditionsAndBreakers.netting, false);
            assert.equal(report.countervailingConditionsAndBreakers.winner, null);
            assert.ok(Array.isArray(report.countervailingConditionsAndBreakers.breakerHits));
            assert.ok(Array.isArray(report.countervailingConditionsAndBreakers.cuuGiaiRescues));
            assert.ok(Array.isArray(report.countervailingConditionsAndBreakers.trungChauBreakers));
            assert.ok(Array.isArray(report.countervailingConditionsAndBreakers.trungChauRescues));
            assert.equal(report.countervailingConditionsAndBreakers.oppositePolarityCoexistence.netting, false);
            assert.equal(report.countervailingConditionsAndBreakers.oppositePolarityCoexistence.winner, null);

            // Field 5: schoolSpecificDisagreements
            assert.equal(report.schoolSpecificDisagreements.winnerSelected, null);
            assert.equal(report.schoolSpecificDisagreements.netting, false);
            assert.ok(report.schoolSpecificDisagreements.tuHoa);
            assert.ok(report.schoolSpecificDisagreements.brightness);
            assert.ok(report.schoolSpecificDisagreements.formations);
            assert.ok(report.schoolSpecificDisagreements.vcdAndTuanTriet);
            assert.ok(report.schoolSpecificDisagreements.supportingPlacements);
            assert.ok(report.schoolSpecificDisagreements.temporalRules);
            assert.ok(report.schoolSpecificDisagreements.lucVuongVariants?.menh);

            // Field 6: sourceAndDecisionReferences
            assert.ok(Array.isArray(report.sourceAndDecisionReferences.sources));
            assert.ok(report.sourceAndDecisionReferences.sources.length >= 10);
            for (const src of report.sourceAndDecisionReferences.sources) {
                assert.equal(typeof src.sourceId, 'string');
                assert.equal(typeof src.editionId, 'string');
                assert.equal(typeof src.locator, 'string');
                assert.equal(typeof src.passageDigest, 'string');
            }
            const decisionContractIds = report.sourceAndDecisionReferences.decisions.map((d) => d.contractId);
            for (const expectedContract of ['MDC-D1-D6/1', 'MDC-D2/1', 'MDC-D3/1', 'MDC-D4/1', 'MDC-D5/1', 'MDC-D7/1', 'SP-01']) {
                assert.ok(decisionContractIds.includes(expectedContract), `missing ${expectedContract}`);
            }

            // Field 7: missingPrerequisites
            assert.ok(Array.isArray(report.missingPrerequisites));
            for (const expectedMissing of [
                'D1_NOT_ADOPTED',
                'D2_NOT_ADOPTED',
                'D3_NATAL_NOT_ADOPTED',
                'D3_NON_NATAL_NOT_ADOPTED',
                'D4_NOT_ADOPTED',
                'D5_NOT_ADOPTED',
                'D7_NOT_ADOPTED',
                'SP01_NOT_ADOPTED',
            ]) {
                assert.ok(report.missingPrerequisites.includes(expectedMissing), `expected ${expectedMissing}`);
            }

            // Field 8: unresolvedAndWithheldStatus
            assert.equal(report.unresolvedAndWithheldStatus.publication, 'WITHHELD');
            assert.equal(report.unresolvedAndWithheldStatus.editorialRelease, 'WITHHELD');
            assert.equal(report.unresolvedAndWithheldStatus.interpretationAllowed, false);
            assert.ok(report.unresolvedAndWithheldStatus.unresolvedCount > 0);
            assert.ok(report.unresolvedAndWithheldStatus.withheldReasons.length > 0);
        }
    }
});

test('3: authority verification — CLOSED_DEFAULT vs createInertSimulationToken vs createSimulatedAdoption', () => {
    const birthInput = { year: 1988, month: 6, day: 7, hour: 6, gender: 1 };

    // 3a: CLOSED_DEFAULT
    const closedReport = runFourLayerChartPipeline(birthInput);
    assert.equal(closedReport.authorityMode, 'CLOSED_DEFAULT');
    assert.equal(closedReport.simulated, false);
    assert.equal(closedReport.layers.layer2.d2Authority.d2GateStatus, 'NOT_ADOPTED');
    assert.equal(closedReport.layers.layer2.d2Authority.authorizedStatus, 'UNRESOLVED');
    assert.equal(closedReport.layers.layer2.trungChau60.vcdVirtual.authorizedStatus, 'UNRESOLVED');

    // 3b: createInertSimulationToken with D-2, D-3 natal, D-5, D-7
    const simToken = createInertSimulationToken({
        domains: ['D-2', 'D3-NATAL', 'D-5', 'D-7'],
    });
    assert.equal(isInertSimulationToken(simToken), true);
    const tokenReport = runFourLayerChartPipeline(birthInput, { simulationToken: simToken });
    assert.equal(tokenReport.ok, true);
    assert.equal(tokenReport.authorityMode, 'SIMULATED_PRIVATE_INERT');
    assert.equal(tokenReport.simulated, true);
    assert.equal(tokenReport.publication, 'WITHHELD');
    assert.equal(tokenReport.interpretationAllowed, false);
    assert.equal(tokenReport.authorityContext.d2Struct, 'SIMULATED_INERT');
    assert.equal(tokenReport.authorityContext.d3Natal, 'SIMULATED_INERT');
    assert.equal(tokenReport.authorityContext.d3NonNatal, 'NOT_ADOPTED');
    assert.equal(tokenReport.authorityContext.d5, 'SIMULATED_INERT');
    assert.equal(tokenReport.authorityContext.d7, 'SIMULATED_INERT');
    assert.equal(tokenReport.layers.layer2.d2Authority.d2GateStatus, 'SIMULATED_INERT');
    assert.equal(tokenReport.layers.layer2.d2Authority.authorizedStatus, 'SIMULATED_INERT');
    assert.equal(tokenReport.layers.layer2.trungChau60.vcdVirtual.authorizedStatus, 'SIMULATED_INERT');
    assert.ok(tokenReport.layers.layer2.trungChau60.vcdVirtual.virtualComparison !== null);
    assert.ok(!tokenReport.missingPrerequisites.includes('D2_NOT_ADOPTED'));
    assert.ok(!tokenReport.missingPrerequisites.includes('D5_NOT_ADOPTED'));
    assert.ok(tokenReport.missingPrerequisites.includes('D3_NON_NATAL_NOT_ADOPTED'));

    // 3c: createSimulatedAdoption from domainContracts/simulation.js
    const simCap = createSimulatedAdoption({
        decisions: [DK.D1, DK.L10, DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.D4_A, DK.D7_LN1],
        profileApproval: true,
    });
    const capReport = runFourLayerChartPipeline(birthInput, { simulationCapability: simCap });
    assert.equal(capReport.ok, true);
    assert.equal(capReport.authorityMode, 'SIMULATED_ADOPTION_TEST_ONLY');
    assert.equal(capReport.simulated, true);
    assert.equal(capReport.publication, 'WITHHELD');
    assert.equal(capReport.interpretationAllowed, false);
    assert.equal(capReport.authorityContext.d1, 'SIMULATED_INERT');
    assert.equal(capReport.authorityContext.d2Struct, 'SIMULATED_INERT');
    assert.equal(capReport.authorityContext.d3Natal, 'SIMULATED_INERT');
    assert.equal(capReport.authorityContext.d3NonNatal, 'NOT_ADOPTED');
    assert.equal(capReport.authorityContext.d4, 'SIMULATED_INERT');
    assert.equal(capReport.authorityContext.d7, 'SIMULATED_INERT');
    assert.equal(capReport.layers.layer2.d2Authority.d2GateStatus, 'SIMULATED_INERT');
    assert.equal(capReport.layers.layer2.formationsAst.extGates.authoritySource, 'CLOSED_DEFAULT');
    assert.equal(capReport.layers.layer2.formationsAst.extGates.interpretationAllowed, false);
});

test('4: rejection of spoofed caller flags, forged capabilities, Proxies, getters, and quarantined school profile', () => {
    const birthInput = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 };
    const castChart = castLocalChart(birthInput).normalizedChart;

    // Spoofed boolean flags in options
    const spoofedOptsReport = evaluateFourLayerNormalizedChart(castChart, {
        d2Adopted: true,
        interpretationAllowed: true,
        publication: 'RELEASED',
    });
    assert.equal(spoofedOptsReport.ok, false);
    assert.equal(spoofedOptsReport.status, 'NOT_EVALUABLE');
    assert.equal(spoofedOptsReport.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED');
    assert.ok(spoofedOptsReport.spoofedFlags.includes('d2Adopted'));
    assert.ok(spoofedOptsReport.spoofedFlags.includes('interpretationAllowed'));
    assert.equal(spoofedOptsReport.publication, 'WITHHELD');
    assert.equal(spoofedOptsReport.interpretationAllowed, false);

    // Forged authorityCapability object
    const forgedCapReport = evaluateFourLayerNormalizedChart(castChart, {
        authorityCapability: {
            kind: 'b3-domain-contract-authority',
            mode: 'OWNER_ADOPTION',
            adopted: true,
        },
    });
    assert.equal(forgedCapReport.ok, false);
    assert.equal(forgedCapReport.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED');
    assert.ok(forgedCapReport.spoofedFlags.includes('forgedAuthorityCapability'));

    // Forged simulation token
    const forgedTokenReport = evaluateFourLayerNormalizedChart(castChart, {
        simulationToken: {
            __inertSimulationToken: true,
            domains: ['d2', 'd5'],
        },
    });
    assert.equal(forgedTokenReport.ok, false);
    assert.equal(forgedTokenReport.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED');
    assert.ok(forgedTokenReport.spoofedFlags.includes('forgedSimulationToken'));

    // Spoofed flag injected inside chart object
    const spoofedChart = { ...structuredClone(castChart), d5Adopted: true };
    const spoofedChartReport = evaluateFourLayerNormalizedChart(spoofedChart);
    assert.equal(spoofedChartReport.ok, false);
    assert.equal(spoofedChartReport.reasonCode, 'CALLER_AUTHORITY_CLAIM_REJECTED');
    assert.ok(spoofedChartReport.spoofedFlags.includes('d5Adopted'));

    // Hostile Proxy as chart or options
    const proxyChart = new Proxy(castChart, {
        get() {
            throw new Error('PROXY_TRAP_SHOULD_NOT_FIRE');
        },
    });
    const proxyChartReport = evaluateFourLayerNormalizedChart(proxyChart);
    assert.equal(proxyChartReport.ok, false);
    assert.equal(proxyChartReport.reasonCode, 'INVALID_CHART');

    const proxyOpts = new Proxy({}, {
        get() {
            throw new Error('PROXY_OPT_TRAP_SHOULD_NOT_FIRE');
        },
    });
    const proxyOptsReport = evaluateFourLayerNormalizedChart(castChart, proxyOpts);
    assert.equal(proxyOptsReport.ok, false);
    assert.equal(proxyOptsReport.reasonCode, 'INVALID_OPTIONS');

    // Hostile getter on options
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'schoolProfileId', {
        enumerable: true,
        get() {
            throw new Error('GETTER_SHOULD_NOT_EXECUTE');
        },
    });
    const getterOptsReport = evaluateFourLayerNormalizedChart(castChart, getterOpts);
    assert.equal(getterOptsReport.ok, false);
    assert.equal(getterOptsReport.reasonCode, 'INVALID_OPTIONS');

    // Quarantined school profile MODERN_HEURISTIC_DO_NOT_ADOPT
    const quarantinedReport = evaluateFourLayerNormalizedChart(castChart, {
        schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
    });
    assert.equal(quarantinedReport.ok, false);
    assert.equal(quarantinedReport.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');
});

test('5: zero mutation of natal chart occupancy (palace.stars), deep-freeze, and determinism', () => {
    const birthInput = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 };
    const castChart = castLocalChart(birthInput).normalizedChart;
    const beforeClone = structuredClone(castChart);

    const simToken = createInertSimulationToken({ domains: ['d1', 'd2', 'd3Natal', 'd4', 'd5', 'd7'] });
    const run1 = evaluateFourLayerNormalizedChart(castChart, {
        schoolProfileId: 'trung-chau-vuong-dinh-chi',
        simulationToken: simToken,
        queryYear: 2024,
        age: 41,
    });
    const run2 = evaluateFourLayerNormalizedChart(castChart, {
        schoolProfileId: 'trung-chau-vuong-dinh-chi',
        simulationToken: simToken,
        queryYear: 2024,
        age: 41,
    });

    // Natal chart occupancy untouched
    assert.deepEqual(castChart, beforeClone, 'caller chart and palace.stars must never be mutated');
    for (let i = 0; i < 12; i += 1) {
        assert.deepEqual(castChart.palaces[i].stars, beforeClone.palaces[i].stars);
    }

    // VCD palaces in Layer 1 and Layer 4 remain empty of major stars even when D-5 simulation token is active
    const vcdPalacesL1 = run1.layers.layer1.palaces.filter((p) => p.vcdStatus.isVcd);
    assert.ok(vcdPalacesL1.length > 0, '1984 chart has VCD palaces');
    for (const vp of vcdPalacesL1) {
        assert.equal(vp.chinh_tinh.length, 0);
        assert.equal(vp.vcdStatus.d5BorrowingApplied, false);
    }

    // Determinism & deep-freeze
    assert.equal(deepFrozen(run1), true);
    assert.equal(deepFrozen(run2), true);
    assert.equal(run1.provenance.resultDigest, run2.provenance.resultDigest);
    assert.deepEqual(run1, run2);
});

test('6: Wave 6 WS-01 verifyWholeChartPipelineCompleteness and integrationHub barrel exports', async () => {
    const hub = await import('../private/integrationHub/index.js');
    assert.equal(typeof hub.verifyWholeChartPipelineCompleteness, 'function');
    assert.equal(typeof hub.evaluateWholeChartPipeline, 'function');
    assert.equal(typeof hub.verifyCrossSchoolChart, 'function');
    assert.equal(typeof hub.evaluateFdP328OnChart, 'function');
    assert.equal(typeof hub.evaluateTemporalPilotOnChart, 'function');
    assert.equal(typeof hub.buildM6EvidenceBridgeSync, 'function');
    assert.equal(typeof hub.verifyGoldenChartCorpus, 'function');
    assert.deepEqual(hub.CANONICAL_12_FUNCTIONAL_PALACES.length, 12);
    assert.deepEqual(
        hub.AUTHORITY_CONTEXT.inactiveSupportingContracts,
        ['MDC-SUPCTX', 'MDC-SUPBR', 'MDC-SUPGRP', 'MDC-SUPSET']
    );

    const supToken = hub.createInertSimulationToken({
        unlockedDomains: ['MDC-SUPCTX', 'MDC-SUPBR', 'MDC-SUPGRP', 'MDC-SUPSET'],
    });
    assert.equal(hub.isInertSimulationToken(supToken), true);
    assert.ok(supToken.unlockedDecisionKeys.length > 0, 'MDC-SUP* simulation token unlocks supporting keys in inert mode');

    const audit = hub.verifyWholeChartPipelineCompleteness(REAL_CHART_COHORT[0].input);
    assert.equal(audit.ok, true);
    assert.equal(audit.complete, true);
    assert.equal(audit.valid, true);
    assert.equal(audit.status, 'COMPLETE_WITHHELD');
    assert.equal(audit.publicExposure, false);
    assert.equal(audit.interpretationAllowed, false);
    assert.equal(audit.publication, 'WITHHELD');
    assert.equal(audit.editorialRelease, 'WITHHELD');
    assert.equal(audit.schoolId, 'vn-tam-hop-default');
    assert.equal(audit.silentDropCount, 0);
    assert.equal(audit.palacesAudit.ok, true);
    assert.equal(audit.palacesAudit.palaceCount, 12);
    assert.equal(audit.palacesAudit.bijectiveBranchToPalaceMapping, true);
    assert.equal(audit.menhThanCucAudit.ok, true);
    assert.equal(audit.layer1StarsAudit.ok, true);
    assert.equal(audit.layer1StarsAudit.all14ChinhTinhPlaced, true);
    assert.equal(audit.layer2Audit.ok, true);
    assert.equal(audit.layer2Audit.all12PalacesAssignedToSys01To60, true);
    assert.equal(audit.schoolInvarianceAudit.ok, true);
    assert.equal(deepFrozen(audit), true);
});

