// Wave 6 WS-F M6/M7 Product Integration test suite.
// Verifies buildReleasedChartSynthesis on real server-cast charts, M7 Layer 3 temporalBoundary disclosure,
// M6 fourLayerIsolation summary invariants, and attachVerifiedStructuralDiagnostics compatibility and
// adversarial prose/score stripping with Anti 3's buildFourLayerEvidenceEnvelope.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
    buildReleasedSynthesis,
    buildReleasedChartSynthesis,
    buildControlledM6SynthesisReadiness,
    buildTemporalBoundaryDisclosure,
    buildFourLayerIsolationSummary,
    attachVerifiedStructuralDiagnostics,
    TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA,
    FOUR_LAYER_ISOLATION_SCHEMA,
    VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA,
    RELEASED_SYNTHESIS_SCHEMA,
} from '../src/interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { unitIdOf } from '../src/knowledge/v3Release/v3Content.js';
import {
    buildFourLayerEvidenceEnvelope,
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridge,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/m6EvidenceBridge.js';

const BIRTH_CHART_A = Object.freeze({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 });
const BIRTH_CHART_B = Object.freeze({ day: 3, month: 11, year: 1992, hour: 0, gender: -1 });

function computeZiweiChart(birthInput) {
    const cast = normalizedChartCastOf({ ...birthInput, name: '' });
    assert.ok(cast?.chart?.ok, 'Expected real server-cast chart to succeed');
    return cast.chart;
}

const artifactText = fs.readFileSync(
    new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url),
    'utf8',
);
const committedReleasedCandidates = JSON.parse(artifactText).candidates.filter((c) => c.publication === 'released');

function makeRuntimeForChart(chart, { activeDecisions = ['MDC-D8/1#D8-REG', 'MDC-P2BR/1#P2-BR'] } = {}) {
    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const quanPalace = chart.palaces.find((p) => p.functionId === 'quan_loc');
    const taiPalace = chart.palaces.find((p) => p.functionId === 'tai_bach');
    const menhStar = menhPalace.stars.find((s) => s.category === 'chinh_tinh') ?? menhPalace.stars[0];
    const quanStar = quanPalace.stars.find((s) => s.category === 'chinh_tinh') ?? quanPalace.stars[0];
    const taiStar = taiPalace.stars.find((s) => s.category === 'chinh_tinh') ?? taiPalace.stars[0];

    const c0 = committedReleasedCandidates[0];
    const c1 = committedReleasedCandidates[1];
    const c2 = committedReleasedCandidates[2];

    const byPalace = {
        menh: [{
            starId: menhStar.starId,
            unitId: unitIdOf(c0.candidateId),
            candidateId: c0.candidateId,
            contentDigest: c0.contentDigest,
            polarity: 'favourable',
            attributionVi: c0.publicContent.attributionVi,
            sourceDisclosureVi: c0.publicContent.sourceDisclosureVi,
            servedUnder: ['MDC-D8/1#D8-REG'],
        }],
        quan_loc: [{
            starId: quanStar.starId,
            unitId: unitIdOf(c1.candidateId),
            candidateId: c1.candidateId,
            contentDigest: c1.contentDigest,
            polarity: 'unfavourable',
            attributionVi: c1.publicContent.attributionVi,
            sourceDisclosureVi: c1.publicContent.sourceDisclosureVi,
            servedUnder: ['MDC-P2BR/1#P2-BR'],
        }],
        tai_bach: [{
            starId: taiStar.starId,
            unitId: unitIdOf(c2.candidateId),
            candidateId: c2.candidateId,
            contentDigest: c2.contentDigest,
            polarity: 'mixed',
            attributionVi: c2.publicContent.attributionVi,
            sourceDisclosureVi: c2.publicContent.sourceDisclosureVi,
            servedUnder: null,
        }],
    };

    const selections = Object.entries(byPalace).flatMap(([palaceId, items]) =>
        items.map((item) => ({ starId: item.starId, palaceId }))
    );

    return {
        expectedUnitIds: [unitIdOf(c0.candidateId), unitIdOf(c1.candidateId), unitIdOf(c2.candidateId)],
        runtime: {
            activeDecisionIds: () => (activeDecisions === null ? null : [...activeDecisions]),
            authorizedSelections: () => selections,
            interpretIdentified(_input, selection) {
                const items = (byPalace[selection.palaceId] ?? []).filter((x) => x.starId === selection.starId);
                if (!items.length) {
                    return {
                        response: { availability: 'no_applicable', interpretations: [] },
                        served: [],
                        undetermined: [],
                        traceStatus: 'COMPLETE',
                    };
                }
                return {
                    response: {
                        availability: 'released',
                        interpretations: items.map((s) => ({
                            starId: s.starId,
                            palace: selection.palaceId,
                            cohostStarIds: [],
                            polarity: s.polarity,
                            paragraphs: [`Luận giải nguyên văn đã phát hành cho ${s.unitId}.`],
                            applicability: 'APPLIES',
                            attributionVi: s.attributionVi,
                            sourceDisclosureVi: s.sourceDisclosureVi,
                        })),
                    },
                    served: items.map((s) => ({
                        unitId: s.unitId,
                        candidateId: s.candidateId,
                        contentDigest: s.contentDigest,
                        servedUnder: s.servedUnder,
                    })),
                    undetermined: [],
                    traceStatus: 'COMPLETE',
                };
            },
        },
    };
}

test('1. buildReleasedChartSynthesis assembles sections, evidenceUnits, temporalBoundary, and fourLayerIsolation on real server-cast charts', async () => {
    const chartA = computeZiweiChart(BIRTH_CHART_A);
    const { runtime, expectedUnitIds } = makeRuntimeForChart(chartA);

    const syn = buildReleasedChartSynthesis(chartA, { runtime });
    assert.equal(syn.ok, true);
    assert.equal(syn.schema, RELEASED_SYNTHESIS_SCHEMA);
    assert.equal(syn.publication, 'WITHHELD');
    assert.equal(Object.isFrozen(syn), true);

    // Sections contract
    assert.ok(syn.sections);
    assert.ok(syn.sections.menhThanCuc);
    assert.ok(syn.sections.phucTaiQuan);
    assert.ok(syn.sections.tamPhuongTuChinh);
    assert.ok(syn.sections.formationLinkage);
    assert.ok(syn.sections.evidenceAttribution);
    assert.ok(syn.sections.unresolvedDisclosures);
    assert.equal(syn.sections.menhThanCuc.governsIsNeverOccupies, true);

    // Evidence units contract
    assert.equal(Array.isArray(syn.evidenceUnits), true);
    assert.equal(syn.evidenceUnits.length, 3);
    assert.deepEqual(
        syn.evidenceUnits.map((u) => u.unitId).sort(),
        [...expectedUnitIds].sort(),
    );

    // Parity with async buildReleasedSynthesis and buildControlledM6SynthesisReadiness
    const asyncSyn = await buildReleasedSynthesis(BIRTH_CHART_A, { runtime });
    const syncAfterWarmSyn = buildReleasedChartSynthesis(chartA, { runtime });
    assert.equal(syncAfterWarmSyn.synthesisDigest, asyncSyn.synthesisDigest);
    assert.deepEqual(syncAfterWarmSyn, asyncSyn);
    assert.deepEqual(buildControlledM6SynthesisReadiness(syn), syn.wave5ControlledSynthesis);

    // Also works with the live defaultV3Release runtime on real server-cast chart B
    const chartB = computeZiweiChart(BIRTH_CHART_B);
    const liveSyn = buildReleasedChartSynthesis(chartB, { runtime: defaultV3Release });
    assert.equal(liveSyn.ok, true);
    assert.ok(liveSyn.evidenceUnits.length > 0, 'live V3 runtime serves released contextual units on real chart');
    assert.equal(liveSyn.fourLayerIsolation.layer2ReleasedUnits.releasedUnitCount, liveSyn.evidenceUnits.length);
    assert.deepEqual(
        liveSyn.fourLayerIsolation.layer2ReleasedUnits.citedUnitIds,
        liveSyn.evidenceUnits.map((u) => u.unitId),
    );
});

test('2. buildTemporalBoundaryDisclosure and buildFourLayerIsolationSummary enforce M6/M7 four-layer invariants across unadopted and adopted authority states', () => {
    const chartA = computeZiweiChart(BIRTH_CHART_A);
    const { runtime, expectedUnitIds } = makeRuntimeForChart(chartA);
    const syn = buildReleasedChartSynthesis(chartA, { runtime });

    // Temporal Boundary Gate invariants on synthesis response and sections.unresolvedDisclosures
    const tb = syn.temporalBoundary;
    assert.ok(tb);
    assert.deepEqual(syn.sections.unresolvedDisclosures.temporalBoundary, tb);
    assert.deepEqual(syn.wholeChart.temporalBoundary, tb);
    assert.equal(tb.schema, TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA);
    assert.equal(tb.schema, 'b3.m7-temporal-boundary-disclosure/1');
    assert.equal(tb.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(tb.d7Adopted, false);
    assert.equal(tb.temporalProseAllowed, false);
    assert.deepEqual(tb.activeCapabilities, ['PURE_STRUCTURAL_LIMIT_ANCHORS_ONLY']);
    assert.deepEqual(tb.withheldCapabilities, [
        'DAI_HAN_PROSE',
        'TIEU_HAN_PROSE',
        'LUU_NIEN_PROSE',
        'TEMPORAL_EVENT_PREDICTION',
    ]);
    assert.equal(typeof tb.disclosureVi, 'string');
    assert.ok(tb.disclosureVi.includes('tầng vận hạn') && !tb.disclosureVi.includes('MDC-D7/1'));
    assert.equal(/[㐀-鿿豈-﫿]/.test(tb.disclosureVi), false, 'disclosureVi must be pure Vietnamese without Han characters');

    // Even when MDC-D7/1#D7-LN1 is in activeAuthorityKeys, temporalProseAllowed remains false
    const tbAdopted = buildTemporalBoundaryDisclosure({
        activeAuthorityKeys: new Set(['MDC-D7/1#D7-LN1']),
    });
    assert.equal(tbAdopted.d7Adopted, true);
    assert.equal(tbAdopted.temporalProseAllowed, false);

    // Four-Layer Isolation Summary invariants (default unadopted D-2 / D-4 / D-7)
    const iso = syn.fourLayerIsolation;
    assert.ok(iso);
    assert.deepEqual(syn.wholeChart.fourLayerIsolation, iso);
    assert.equal(iso.schema, FOUR_LAYER_ISOLATION_SCHEMA);
    assert.equal(iso.schema, 'b3.m6-four-layer-isolation/1');

    assert.deepEqual(iso.layer1NatalFoundation, {
        status: 'ACTIVE',
        menhAvailable: true,
        thanAvailable: true,
    });

    assert.equal(iso.layer2ReleasedUnits.status, 'ACTIVE');
    assert.equal(iso.layer2ReleasedUnits.releasedUnitCount, 3);
    assert.deepEqual([...iso.layer2ReleasedUnits.citedUnitIds].sort(), [...expectedUnitIds].sort());
    assert.equal(iso.layer2ReleasedUnits.polarityNetting, 'FORBIDDEN');
    assert.equal(iso.layer2ReleasedUnits.numericScoring, 'FORBIDDEN');

    assert.deepEqual(iso.layer3FormationsAndTemporal, {
        formationsStatus: 'WITHHELD_PENDING_MDC_D2_1',
        temporalStatus: 'WITHHELD_PENDING_MDC_D7_1',
        releasedFormationCount: 0,
        releasedTemporalCount: 0,
    });

    assert.deepEqual(iso.layer4CrossSchoolExperimental, {
        status: 'ISOLATED_NON_PUBLIC',
        d4Adopted: false,
        phiTinhServed: false,
        trungChau60Served: false,
        publicProseAllowed: false,
    });

    // When D-2, D-4, D-7 authority keys are active, Layer 3 reports AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS
    // and Layer 4 reports d4Adopted: true while keeping phiTinhServed, trungChau60Served, publicProseAllowed false
    const isoAdopted = buildFourLayerIsolationSummary({
        sections: syn.sections,
        evidenceUnits: syn.evidenceUnits,
        activeAuthorityKeys: new Set([
            'MDC-D2/1#D2-STRUCT',
            'MDC-D2/1#D2-DIGEST',
            'MDC-D2/1#D2-UNIT',
            'MDC-D7/1#D7-LN1',
            'MDC-D4/1#D4-A',
        ]),
    });
    assert.deepEqual(isoAdopted.layer3FormationsAndTemporal, {
        formationsStatus: 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS',
        temporalStatus: 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS',
        releasedFormationCount: 0,
        releasedTemporalCount: 0,
    });
    assert.deepEqual(isoAdopted.layer4CrossSchoolExperimental, {
        status: 'ISOLATED_NON_PUBLIC',
        d4Adopted: true,
        phiTinhServed: false,
        trungChau60Served: false,
        publicProseAllowed: false,
    });
});

test('3. attachVerifiedStructuralDiagnostics integrates with Anti 3 buildFourLayerEvidenceEnvelope and strips adversarial prose and numeric scores without altering public sections', async () => {
    const chartA = computeZiweiChart(BIRTH_CHART_A);
    const { runtime } = makeRuntimeForChart(chartA);
    const syn = buildReleasedChartSynthesis(chartA, { runtime });

    // Build genuine 4-layer structural evidence envelope from Anti 3's m6EvidenceBridge
    const genuineEnvelope = buildFourLayerEvidenceEnvelope(BIRTH_CHART_A, { v3Runtime: runtime });
    assert.equal(genuineEnvelope.ok, true);
    assert.equal(verifyM6EnvelopeIsolation(genuineEnvelope).valid, true);
    assert.equal(genuineEnvelope.bridgeDigest, buildM6EvidenceBridgeSync(BIRTH_CHART_A, { v3Runtime: runtime }).bridgeDigest);
    assert.equal(genuineEnvelope.bridgeDigest, (await buildM6EvidenceBridge(BIRTH_CHART_A, { v3Runtime: runtime })).bridgeDigest);

    // Attach genuine structural envelope to synthesis
    const withGenuineDiag = attachVerifiedStructuralDiagnostics(syn, genuineEnvelope);
    assert.equal(Object.isFrozen(withGenuineDiag), true);
    assert.equal(withGenuineDiag.diagnosticsOnly, true);
    assert.equal(withGenuineDiag.publicProseInjected, false);
    assert.equal(withGenuineDiag.structuralDiagnostics.schema, VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA);
    assert.equal(withGenuineDiag.structuralDiagnostics.diagnosticsOnly, true);
    assert.equal(withGenuineDiag.structuralDiagnostics.publicProseInjected, false);
    assert.equal(withGenuineDiag.structuralDiagnostics.numericScoringInjected, false);
    assert.equal(withGenuineDiag.structuralDiagnostics.sectionsAltered, false);
    assert.equal(withGenuineDiag.structuralDiagnostics.evidenceUnitsAltered, false);
    assert.equal(withGenuineDiag.structuralDiagnostics.envelopeIsolationVerified, true);
    assert.equal(withGenuineDiag.structuralDiagnostics.bridgeDigest, genuineEnvelope.bridgeDigest);

    // Public/editorial sections and evidenceUnits are 100% unaltered
    assert.deepEqual(withGenuineDiag.sections, syn.sections);
    assert.deepEqual(withGenuineDiag.evidenceUnits, syn.evidenceUnits);
    assert.deepEqual(withGenuineDiag.palaces, syn.palaces);
    assert.deepEqual(withGenuineDiag.wholeChart, syn.wholeChart);
    assert.deepEqual(withGenuineDiag.temporalBoundary, syn.temporalBoundary);
    assert.deepEqual(withGenuineDiag.fourLayerIsolation, syn.fourLayerIsolation);

    // Adversarial envelope attempting to inject prose and numeric scores at multiple depths
    const adversarialEnvelope = {
        ...JSON.parse(JSON.stringify(genuineEnvelope)),
        paragraphs: ['INJECTED_TOP_LEVEL_PARAGRAPH'],
        summaryVi: 'INJECTED_SUMMARY_VI_TEXT',
        prose: 'INJECTED_PROSE_BLOCK',
        interpretation: 'INJECTED_INTERPRETATION_CLAIM',
        editorial: { FakeEditorialApproval: 'INJECTED_EDITORIAL_TEXT' },
        score: 99,
        numericScore: 88,
        verdict: 'FAVOURABLE_WINNER',
        rank: 1,
        experimentalStructuralEnvelope: {
            ...JSON.parse(JSON.stringify(genuineEnvelope.experimentalStructuralEnvelope)),
            phiTinh: {
                ...JSON.parse(JSON.stringify(genuineEnvelope.experimentalStructuralEnvelope.phiTinh)),
                paragraphs: ['INJECTED_PHI_TINH_PROSE'],
                summaryVi: 'INJECTED_PHI_TINH_SUMMARY',
                score: 42,
            },
            trungChau60: {
                ...JSON.parse(JSON.stringify(genuineEnvelope.experimentalStructuralEnvelope.trungChau60)),
                prose: 'INJECTED_TRUNG_CHAU_PROSE',
                interpretation: 'INJECTED_TRUNG_CHAU_INTERPRETATION',
                totalScore: -15,
            },
        },
    };

    const withAdversarialDiag = attachVerifiedStructuralDiagnostics(syn, adversarialEnvelope);
    assert.equal(Object.isFrozen(withAdversarialDiag), true);
    assert.equal(withAdversarialDiag.diagnosticsOnly, true);
    assert.equal(withAdversarialDiag.publicProseInjected, false);
    assert.equal(withAdversarialDiag.structuralDiagnostics.diagnosticsOnly, true);
    assert.equal(withAdversarialDiag.structuralDiagnostics.publicProseInjected, false);
    assert.equal(withAdversarialDiag.structuralDiagnostics.numericScoringInjected, false);
    assert.equal(withAdversarialDiag.structuralDiagnostics.sanitization.proseInjectionDetected, true);
    assert.equal(withAdversarialDiag.structuralDiagnostics.sanitization.scoreInjectionDetected, true);
    assert.ok(withAdversarialDiag.structuralDiagnostics.sanitization.strippedProseCount >= 7);
    assert.ok(withAdversarialDiag.structuralDiagnostics.sanitization.strippedScoreCount >= 5);
    assert.equal(withAdversarialDiag.structuralDiagnostics.sanitization.status, 'SANITIZED_INJECTION_STRIPPED');

    // Sections and evidenceUnits remain completely untouched
    assert.deepEqual(withAdversarialDiag.sections, syn.sections);
    assert.deepEqual(withAdversarialDiag.evidenceUnits, syn.evidenceUnits);

    // None of the injected strings or forbidden score/verdict/rank keys appear anywhere in the output
    const serialized = JSON.stringify(withAdversarialDiag);
    for (const forbiddenToken of [
        'INJECTED_TOP_LEVEL_PARAGRAPH',
        'INJECTED_SUMMARY_VI_TEXT',
        'INJECTED_PROSE_BLOCK',
        'INJECTED_INTERPRETATION_CLAIM',
        'INJECTED_EDITORIAL_TEXT',
        'INJECTED_PHI_TINH_PROSE',
        'INJECTED_PHI_TINH_SUMMARY',
        'INJECTED_TRUNG_CHAU_PROSE',
        'INJECTED_TRUNG_CHAU_INTERPRETATION',
        'FAVOURABLE_WINNER',
    ]) {
        assert.equal(serialized.includes(forbiddenToken), false, `Leaked forbidden token: ${forbiddenToken}`);
    }
    assert.equal(/"score"|"verdict"|"rank"/.test(serialized), false);
    assert.equal(
        /"paragraphs"|"summaryVi"|"prose"|"editorial"/.test(JSON.stringify(withAdversarialDiag.structuralDiagnostics)),
        false,
        'structuralDiagnostics must strip all prose keys',
    );
});

test('4. Public/private boundary: releasedSynthesis.js and releasedSynthesisSections.js never import backend/private/', () => {
    const synSrc = fs.readFileSync(
        fileURLToPath(new URL('../src/interpretation/releasedSynthesis.js', import.meta.url)),
        'utf8',
    );
    const secSrc = fs.readFileSync(
        fileURLToPath(new URL('../src/interpretation/releasedSynthesisSections.js', import.meta.url)),
        'utf8',
    );
    assert.equal(/private\//.test(synSrc), false, 'releasedSynthesis.js must never import backend/private/');
    assert.equal(/private\//.test(secSrc), false, 'releasedSynthesisSections.js must never import backend/private/');
});
