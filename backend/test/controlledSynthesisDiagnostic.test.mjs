/**
 * backend/test/controlledSynthesisDiagnostic.test.mjs
 *
 * Dedicated test suite for Workstreams H & I:
 *   - Four-Layer Controlled Synthesis & Phi Tinh Diagnostic Engine
 *   - Real ENGINE_CAST charts across consensus (Giáp) and disputed (Canh, Mậu) Tứ Hóa stems
 *   - Canonical unitId deduplication & zero double-counting
 *   - Cross-school dispute preservation (winner: null, netting: false, numericScore: null)
 *   - Phi Tinh Lai Nhân Cung, Nhất Lục Cộng Tông, Nội/Ngoại Cục, Phi Hóa structural relations
 *   - Strict temporal D-7 BLOCKED_UNADOPTED boundary
 *   - Invariant self-auditor synthetic violation detection
 *   - Static isolation (zero routes/frontend imports, LF-only, zero local path leaks)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {
    CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
    CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
    CONTROLLED_SYNTHESIS_PAIRED_AXES,
    auditControlledSynthesisDiagnostic,
    buildControlledSynthesisDiagnostic,
    evaluateWholeChartPipeline,
} from '../private/integrationHub/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MODULE_PATH = path.resolve(__dirname, '../private/integrationHub/controlledSynthesisDiagnostic.js');

const REAL_BIRTH_CASES = [
    {
        label: 'Giáp (consensus Tứ Hóa stem, 1984-05-10 08:00 Male)',
        expectedStem: 'Giáp',
        expectedDisputed: false,
        birthInput: { year: 1984, month: 5, day: 10, hour: 8, gender: 1 },
    },
    {
        label: 'Canh (disputed Tứ Hóa stem, 1990-06-15 08:00 Male)',
        expectedStem: 'Canh',
        expectedDisputed: true,
        birthInput: { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
    },
    {
        label: 'Mậu (disputed Tứ Hóa stem, 1988-09-20 14:00 Female)',
        expectedStem: 'Mậu',
        expectedDisputed: true,
        birthInput: { year: 1988, month: 9, day: 20, hour: 14, gender: -1 },
    },
];

describe('Workstreams H & I — Controlled Synthesis & Phi Tinh Diagnostic Engine', () => {
    describe('Static hygiene, LF-only endings, and import boundary isolation', () => {
        it('enforces LF-only endings and zero local path leaks in module and test', () => {
            for (const filePath of [MODULE_PATH, __filename]) {
                const raw = fs.readFileSync(filePath);
                assert.equal(raw.includes(0x0d), false, `${path.basename(filePath)} must not contain CR bytes`);
                assert.equal(raw.at(-1), 0x0a, `${path.basename(filePath)} must end with LF`);
                assert.notEqual(raw.at(-2), 0x0a, `${path.basename(filePath)} must not have double trailing LF`);

                const text = raw.toString('utf8');
                assert.equal(/(?:[A-Za-z]:\\|\/Users\/|\/home\/)/i.test(text), false, `${path.basename(filePath)} must not leak local paths`);
            }
        });

        it('has zero imports from backend/src/routes/** or frontend/src/**', () => {
            const source = fs.readFileSync(MODULE_PATH, 'utf8');
            const importLines = source.split('\n').filter((line) => /^\s*(?:import|export)\b.*from\s+['"]/.test(line));
            assert.ok(importLines.length > 0, 'Module should contain standard ES imports');

            for (const line of importLines) {
                assert.equal(/src\/routes\//.test(line), false, `Forbidden routes import: ${line}`);
                assert.equal(/frontend\/src\//.test(line), false, `Forbidden frontend import: ${line}`);
            }
        });
    });

    describe('Real ENGINE_CAST four-layer diagnostic reports across consensus and disputed stems', () => {
        for (const testCase of REAL_BIRTH_CASES) {
            it(`builds a valid, audited four-layer diagnostic for ${testCase.label}`, () => {
                const report = buildControlledSynthesisDiagnostic(testCase.birthInput);

                assert.equal(report.ok, true);
                assert.equal(report.schema, CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA);
                assert.equal(report.status, 'DIAGNOSTIC_READY_INERT');
                assert.equal(report.chartMeta.castProvenance, 'ENGINE_CAST');
                assert.equal(typeof report.diagnosticDigest, 'string');
                assert.equal(report.diagnosticDigest.length, 64);

                // Hard policy invariants
                assert.equal(report.netting, false);
                assert.equal(report.winner, null);
                assert.equal(report.numericScore, null);
                assert.equal(report.confidencePercentage, null);
                assert.equal(report.definitePersonalPredictionsAllowed, false);
                assert.equal(report.publication, 'WITHHELD');
                assert.equal(report.editorialRelease, 'WITHHELD');
                assert.equal(report.interpretationAllowed, false);
                assert.equal(report.publicExposure, false);
                assert.deepEqual(report.policyInvariants, CONTROLLED_SYNTHESIS_POLICY_INVARIANTS);

                // Layer 1: Nam Phái / Tam Hợp V3 Released Evidence
                const l1 = report.layer1NamPhaiV3;
                assert.equal(l1.status, 'RESOLVED');
                assert.ok(Array.isArray(l1.releasedUnits));
                const l1Ids = l1.releasedUnits.map((u) => u.unitId);
                assert.equal(new Set(l1Ids).size, l1Ids.length, 'Layer 1 must not contain duplicate unitIds');
                for (const u of l1.releasedUnits) {
                    assert.ok(typeof u.unitId === 'string' && u.unitId.length > 0);
                    assert.ok(typeof u.contentDigest === 'string' && u.contentDigest.length > 0);
                    assert.ok(u.provenance && typeof u.provenance.sourceAuthentication === 'string');
                }

                // Layer 2: Trung Châu 60 Tinh Hệ & Formations
                const l2 = report.layer2TrungChau60;
                assert.equal(l2.status, 'RESOLVED_INERT');
                assert.equal(l2.winner, null);
                assert.equal(l2.netting, false);
                assert.equal(l2.palaceCount, 12);
                assert.equal(Object.keys(l2.palaceStates).length, 12);
                for (const div of l2.lucVuongDivergences) {
                    assert.equal(div.winner, null);
                    assert.equal(div.netting, false);
                    assert.equal(div.decisionOutcome, 'AI_NO_DECISION');
                }

                // Layer 3: Tứ Hóa & Phi Tinh Runtime
                const l3 = report.layer3TuHoaPhiTinh;
                assert.equal(l3.status, 'RESOLVED_INERT');
                assert.equal(l3.winner, null);
                assert.equal(l3.netting, false);
                assert.equal(l3.decisionOutcome, 'AI_NO_DECISION');
                assert.equal(l3.birthYearStem.stemName, testCase.expectedStem);
                assert.equal(l3.birthYearStem.isDisputedStem, testCase.expectedDisputed);

                // Lai Nhân Cung, Nhất Lục Cộng Tông, Nội/Ngoại Cục
                assert.equal(l3.laiNhanCung.ok, true);
                assert.ok(l3.laiNhanCung.laiNhanBranchId >= 3 && l3.laiNhanCung.laiNhanBranchId <= 12);
                assert.ok(typeof l3.laiNhanCung.laiNhanFunctionId === 'string');
                assert.ok(l3.nhatLucCongTong && typeof l3.nhatLucCongTong.functionId === 'string');
                assert.ok(l3.cucBoundary && (l3.cucBoundary.cucPolarity === 'NOI_CUC' || l3.cucBoundary.cucPolarity === 'NGOAI_CUC'));

                // Phi Hóa Graph & Structural Relations (Ly Tâm, Hướng Tâm, Phi Nhập, Phi Xuất, Kỵ Chuyển Kỵ, Lộc Tùy Kỵ Tẩu)
                assert.equal(l3.phiHoaGraph.ok, true);
                assert.ok(l3.phiHoaGraph.edgeCount > 0);
                assert.equal(l3.phiHoaStructuralRelations.ok, true);
                assert.ok(l3.phiHoaStructuralRelations.tuHoaRelations);
                assert.ok(l3.phiHoaStructuralRelations.kyChuyenKy);
                assert.ok(l3.phiHoaStructuralRelations.locTuyKyTau);

                // Cross-school Tứ Hóa matrix preserves disputes without winner
                assert.equal(l3.crossSchoolTuHoaMatrix.ok, true);
                assert.equal(l3.crossSchoolTuHoaMatrix.winner, null);
                assert.equal(l3.crossSchoolTuHoaMatrix.decisionOutcome, 'AI_NO_DECISION');
                assert.equal(l3.crossSchoolTuHoaMatrix.allDisputedStemsHaveNullWinner, true);

                // Layer 4: Controlled Synthesis Envelope
                const l4 = report.layer4ControlledSynthesis;
                assert.equal(l4.netting, false);
                assert.equal(l4.winner, null);
                assert.equal(l4.numericScore, null);
                assert.equal(l4.confidencePercentage, null);
                assert.equal(l4.definitePersonalPredictionsAllowed, false);
                assert.equal(l4.publication, 'WITHHELD');
                assert.equal(l4.interpretationAllowed, false);
                assert.equal(l4.publicExposure, false);
                assert.equal(l4.deduplicatedUnitCount, l4.uniqueUnitIds.length);
                assert.equal(
                    l4.supportingEvidence.length + l4.countervailingEvidence.length + l4.neutralEvidence.length,
                    l4.deduplicatedUnitCount,
                    'Every unique unitId must belong to exactly one polarity bucket'
                );

                // Disputed stems must surface CROSS_SCHOOL_TU_HOA_STEM_DISPUTE
                const hasTuHoaDispute = l4.contradictoryInterpretations.some(
                    (c) => c.kind === 'CROSS_SCHOOL_TU_HOA_STEM_DISPUTE' && c.winner === null
                );
                assert.equal(hasTuHoaDispute, testCase.expectedDisputed);

                // Temporal D-7 boundary strictly BLOCKED_UNADOPTED
                assert.equal(l4.natalVsTemporalScope.natalScope, 'COMPUTED_NATAL_ONLY');
                assert.equal(l4.natalVsTemporalScope.temporalScope, 'BLOCKED_UNADOPTED');
                assert.equal(l4.natalVsTemporalScope.d7Status, 'BLOCKED_UNADOPTED');
                assert.equal(l4.natalVsTemporalScope.d7Adopted, false);
                assert.equal(l4.natalVsTemporalScope.temporalProseAllowed, false);
                assert.equal(l4.natalVsTemporalScope.nonNatalPhiTinhBlocked, true);
                assert.ok(l4.limitations.length >= 4);

                // 6 Paired-Axis Synthesis Consistency
                const expectedAxisIds = ['menh_than', 'tai_quan', 'phuc_dien', 'phu_tu', 'di_no', 'phu_huynh'];
                assert.equal(CONTROLLED_SYNTHESIS_PAIRED_AXES.length, 6);
                assert.deepEqual(Object.keys(l4.pairedAxes), expectedAxisIds);
                for (const axisId of expectedAxisIds) {
                    const axis = l4.pairedAxes[axisId];
                    assert.equal(axis.axisId, axisId);
                    assert.ok(Array.isArray(axis.palaceIds) && axis.palaceIds.length >= 1);
                    assert.ok(Array.isArray(axis.releasedUnits));
                    assert.equal(axis.releasedUnitCount, axis.releasedUnits.length);
                    assert.equal(new Set(axis.releasedUnitIds).size, axis.releasedUnitIds.length);
                    assert.equal(
                        axis.supportingEvidence.length + axis.countervailingEvidence.length + axis.neutralEvidence.length,
                        axis.releasedUnitCount
                    );
                    assert.ok(axis.trungChauStates && Object.keys(axis.trungChauStates).length === axis.palaceIds.length);
                    assert.ok(axis.phiTinhLinks && typeof axis.phiTinhLinks.internalCount === 'number');
                    assert.ok(Array.isArray(axis.unresolvedDecisions));
                    assert.equal(axis.netting, false);
                    assert.equal(axis.winner, null);
                    assert.equal(axis.numericScore, null);
                    assert.equal(axis.confidencePercentage, null);
                    assert.equal(axis.publication, 'WITHHELD');
                    assert.equal(axis.editorialRelease, 'WITHHELD');
                    assert.equal(axis.interpretationAllowed, false);
                    assert.equal(axis.publicExposure, false);
                    assert.equal(axis.decisionOutcome, 'AI_NO_DECISION');
                }
                assert.ok(typeof l4.pairedAxes.menh_than.thanPalaceFunctionId === 'string');

                // Self-audit MUST pass cleanly
                const audit = auditControlledSynthesisDiagnostic(report);
                assert.equal(audit.ok, true, `Unexpected audit violations: ${audit.violations.join(', ')}`);
                assert.equal(audit.status, 'AUDIT_PASSED');
                assert.equal(audit.violationCount, 0);
            });
        }

        it('accepts a pre-cast normalized chart directly and produces identical Layer 1-4 counts', () => {
            const birthInput = REAL_BIRTH_CASES[1].birthInput;
            const fromBirth = buildControlledSynthesisDiagnostic(birthInput);
            const cast = castLocalChart(birthInput);
            const fromChart = buildControlledSynthesisDiagnostic(cast.normalizedChart);

            assert.equal(fromChart.ok, true);
            assert.equal(fromChart.chartMeta.castProvenance, 'PRECAST_NORMALIZED_CHART');
            assert.equal(fromChart.layer1NamPhaiV3.releasedUnitCount, fromBirth.layer1NamPhaiV3.releasedUnitCount);
            assert.equal(fromChart.layer4ControlledSynthesis.deduplicatedUnitCount, fromBirth.layer4ControlledSynthesis.deduplicatedUnitCount);
            assert.equal(auditControlledSynthesisDiagnostic(fromChart).ok, true);
        });
    });

    describe('Deduplication invariant and fail-closed spoof rejection', () => {
        it('deduplicates repeated canonical unitIds without double-counting', () => {
            const birthInput = REAL_BIRTH_CASES[0].birthInput;
            const cast = castLocalChart(birthInput);
            const menhPalace = cast.normalizedChart.palaces.find((p) => p.functionId === 'menh');
            const firstStarId = menhPalace.stars[0].starId;

            const fakeDuplicateRuntime = {
                authorizedSelections: () => [
                    { starId: firstStarId, palaceId: 'menh' },
                    { starId: firstStarId, palaceId: 'menh' },
                ],
                activeDecisionIds: () => [],
                interpretIdentified: () => ({
                    response: {
                        availability: 'released',
                        interpretations: [
                            {
                                starId: firstStarId,
                                palace: 'menh',
                                polarity: 'favourable',
                                applicability: 'APPLIES',
                                attributionVi: 'Test source',
                                provenance: { sourceAuthentication: 'unverified', noteVi: 'test' },
                            },
                            {
                                starId: firstStarId,
                                palace: 'menh',
                                polarity: 'favourable',
                                applicability: 'APPLIES',
                                attributionVi: 'Test source',
                                provenance: { sourceAuthentication: 'unverified', noteVi: 'test' },
                            },
                        ],
                    },
                    served: [
                        { unitId: 'P2:dup_test:menh:1', candidateId: 'cand-1', contentDigest: 'a'.repeat(64), servedUnder: null },
                        { unitId: 'P2:dup_test:menh:1', candidateId: 'cand-1', contentDigest: 'a'.repeat(64), servedUnder: null },
                    ],
                    undetermined: [],
                }),
            };

            const report = buildControlledSynthesisDiagnostic(birthInput, { v3Runtime: fakeDuplicateRuntime });
            assert.equal(report.ok, true);
            assert.equal(report.layer1NamPhaiV3.releasedUnitCount, 1);
            assert.equal(report.layer4ControlledSynthesis.deduplicatedUnitCount, 1);
            assert.equal(report.layer4ControlledSynthesis.duplicateUnitsPrevented, 3);
            assert.deepEqual(report.layer4ControlledSynthesis.uniqueUnitIds, ['P2:dup_test:menh:1']);
            assert.equal(auditControlledSynthesisDiagnostic(report).ok, true);
        });

        it('rejects caller spoof flags and invalid inputs fail-closed', () => {
            const spoofed = buildControlledSynthesisDiagnostic(REAL_BIRTH_CASES[0].birthInput, {
                publicExposure: true,
                publication: 'RELEASED',
                activateTemporal: true,
            });
            assert.equal(spoofed.ok, false);
            assert.equal(spoofed.status, 'REFUSED');
            assert.equal(spoofed.reasonCode, 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED');
            assert.equal(spoofed.publicExposure, false);
            assert.equal(spoofed.publication, 'WITHHELD');
            assert.ok(spoofed.spoofedFlags.includes('publicExposure'));
            assert.ok(spoofed.spoofedFlags.includes('publication'));
            assert.ok(spoofed.spoofedFlags.includes('activateTemporal'));

            const invalid = buildControlledSynthesisDiagnostic(null);
            assert.equal(invalid.ok, false);
            assert.equal(invalid.status, 'REFUSED');
        });
    });

    describe('auditControlledSynthesisDiagnostic synthetic violation detection', () => {
        const cloneValidReport = () => JSON.parse(JSON.stringify(
            buildControlledSynthesisDiagnostic(REAL_BIRTH_CASES[1].birthInput)
        ));

        it('catches forged numeric score and forbidden score key', () => {
            const mutated = cloneValidReport();
            mutated.layer4ControlledSynthesis.score = 88;
            mutated.numericScore = 88;
            const audit = auditControlledSynthesisDiagnostic(mutated);
            assert.equal(audit.ok, false);
            assert.equal(audit.status, 'AUDIT_FAILED');
            assert.ok(audit.violations.some((v) => v.startsWith('FORBIDDEN_KEY:layer4ControlledSynthesis.score')));
            assert.ok(audit.violations.some((v) => v.startsWith('FORGED_NUMERIC_SCORE:numericScore')));
        });

        it('catches forged confidencePct and netPolarity keys', () => {
            const mutated = cloneValidReport();
            mutated.layer4ControlledSynthesis.confidencePct = 92;
            mutated.layer4ControlledSynthesis.netPolarity = 'favourable';
            const audit = auditControlledSynthesisDiagnostic(mutated);
            assert.equal(audit.ok, false);
            assert.ok(audit.violations.some((v) => v.includes('FORBIDDEN_KEY:layer4ControlledSynthesis.confidencePct')));
            assert.ok(audit.violations.some((v) => v.includes('FORBIDDEN_KEY:layer4ControlledSynthesis.netPolarity')));
        });

        it('catches forged winner', () => {
            const mutated = cloneValidReport();
            mutated.layer3TuHoaPhiTinh.crossSchoolTuHoaMatrix.winner = 'BAC_PHAI';
            const audit = auditControlledSynthesisDiagnostic(mutated);
            assert.equal(audit.ok, false);
            assert.ok(audit.violations.some((v) => v.includes('FORGED_WINNER:layer3TuHoaPhiTinh.crossSchoolTuHoaMatrix.winner=BAC_PHAI')));
        });

        it('catches duplicate unit IDs in Layer 1 and Layer 4', () => {
            const mutated = cloneValidReport();
            const syntheticUnit = {
                kind: 'RELEASED_UNIT',
                unitId: 'P2:synthetic:menh:1',
                candidateId: 'c1',
                contentDigest: 'b'.repeat(64),
                starId: 'tu_vi',
                palaceId: 'menh',
                polarity: 'favourable',
                attributionVi: 'Test',
                sourceDisclosureVi: null,
                provenance: { sourceAuthentication: 'unverified', noteVi: null },
            };
            mutated.layer1NamPhaiV3.releasedUnits.push(syntheticUnit, { ...syntheticUnit });
            mutated.layer4ControlledSynthesis.supportingEvidence.push(syntheticUnit);
            mutated.layer4ControlledSynthesis.countervailingEvidence.push({ ...syntheticUnit });

            const audit = auditControlledSynthesisDiagnostic(mutated);
            assert.equal(audit.ok, false);
            assert.ok(audit.violations.some((v) => v.includes('DUPLICATE_UNIT_ID:layer1:P2:synthetic:menh:1')));
            assert.ok(audit.violations.some((v) => v.includes('DUPLICATE_UNIT_ID:layer4.countervailingEvidence:P2:synthetic:menh:1')));
        });

        it('catches publicExposure: true and temporal D-7 boundary leak', () => {
            const mutated = cloneValidReport();
            mutated.publicExposure = true;
            mutated.layer4ControlledSynthesis.natalVsTemporalScope.d7Adopted = true;
            mutated.layer4ControlledSynthesis.natalVsTemporalScope.d7Status = 'ADOPTED';
            const audit = auditControlledSynthesisDiagnostic(mutated);
            assert.equal(audit.ok, false);
            assert.ok(audit.violations.some((v) => v.includes('PUBLIC_EXPOSURE_LEAK:publicExposure=true')));
            assert.ok(audit.violations.some((v) => v.includes('TEMPORAL_D7_ADOPTED_LEAK')));
            assert.ok(audit.violations.some((v) => v.includes('TEMPORAL_D7_BOUNDARY_VIOLATION')));
        });
    });

    describe('Whole-chart pipeline opt-in integration (includeControlledSynthesisDiagnostic)', () => {
        it('attaches audited diagnostic when opted in while keeping default pipeline output bit-identical', () => {
            const birthInput = REAL_BIRTH_CASES[1].birthInput;

            const defaultRunA = evaluateWholeChartPipeline(birthInput);
            const defaultRunB = evaluateWholeChartPipeline(birthInput, { includeControlledSynthesisDiagnostic: false });
            assert.equal(defaultRunA.ok, true);
            assert.equal(defaultRunB.ok, true);
            assert.equal(Object.hasOwn(defaultRunA.layers.layer4, 'controlledSynthesisDiagnostic'), false);
            assert.equal(Object.hasOwn(defaultRunB.layers.layer4, 'controlledSynthesisDiagnostic'), false);
            assert.equal(defaultRunA.provenance.resultDigest, defaultRunB.provenance.resultDigest);
            assert.equal(defaultRunA.provenance.layerDigests.layer4, defaultRunB.provenance.layerDigests.layer4);

            const optedIn = evaluateWholeChartPipeline(birthInput, { includeControlledSynthesisDiagnostic: true });
            assert.equal(optedIn.ok, true);
            assert.equal(optedIn.publicExposure, false);
            assert.equal(optedIn.publication, 'WITHHELD');

            const diag = optedIn.layers.layer4.controlledSynthesisDiagnostic;
            assert.ok(diag && diag.ok === true);
            assert.equal(diag.chartMeta.castProvenance, 'PRECAST_NORMALIZED_CHART');
            assert.equal(diag.publicExposure, false);
            assert.equal(diag.publication, 'WITHHELD');
            assert.equal(diag.netting, false);
            assert.equal(diag.winner, null);
            assert.equal(diag.numericScore, null);
            assert.deepEqual(
                Object.keys(diag.layer4ControlledSynthesis.pairedAxes),
                ['menh_than', 'tai_quan', 'phuc_dien', 'phu_tu', 'di_no', 'phu_huynh']
            );

            const audit = auditControlledSynthesisDiagnostic(diag);
            assert.equal(audit.ok, true, `Unexpected audit violations: ${audit.violations.join(', ')}`);

            // Invalid non-boolean option fails closed
            const badOpt = evaluateWholeChartPipeline(birthInput, { includeControlledSynthesisDiagnostic: 'yes' });
            assert.equal(badOpt.ok, false);
            assert.equal(badOpt.reasonCode, 'INVALID_OPTIONS');
        });
    });
});
